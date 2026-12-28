#!/usr/bin/env node
/**
 * Builds the offline browser vendor for whale-voice-call's Live2D runtime.
 *
 *   node scripts/build-live2d-vendor.mjs
 *
 * Input : src/live2d-vendor-entry.js
 * Output: vendor/live2d-vendor.js   (single-file IIFE, minified, es2020, browser)
 * Global: window.__wvcLive2DVendor  (assigned by the entry itself)
 *
 * The bundle contains pixi.js, @pixi/sound and untitled-pixi-live2d-engine/cubism.
 * It does NOT contain Live2D Cubism Core (window.Live2DCubismCore must be loaded
 * first) and does NOT contain any Live2D model files.
 *
 * The script is deterministic and safe to re-run; it fails loudly if the
 * installed dependency versions differ from the pinned versions in package.json.
 */
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import { mkdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

/** Exact runtime versions baked into vendor/live2d-vendor.js. */
const RUNTIME_PINS = {
  'pixi.js': '8.19.0',
  '@pixi/sound': '6.2.0',
  'untitled-pixi-live2d-engine': '1.5.3',
};

const ENTRY = path.join(root, 'src', 'live2d-vendor-entry.js');
const OUTFILE = path.join(root, 'vendor', 'live2d-vendor.js');
const ENGINE_ESM = path.join(root, 'node_modules', 'untitled-pixi-live2d-engine', 'dist', 'cubism.es.js');

function readJson(file) {
  return JSON.parse(readFileSync(file, 'utf8'));
}

function fail(message) {
  console.error('[build-live2d-vendor] ERROR: ' + message);
  process.exit(1);
}

function formatBytes(n) {
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return (n / 1024).toFixed(2) + ' KiB';
  return (n / 1024 / 1024).toFixed(3) + ' MiB';
}

// --- 1. Verify pinned versions (package.json + installed node_modules) ------
const projectPkg = readJson(path.join(root, 'package.json'));
for (const [name, version] of Object.entries(RUNTIME_PINS)) {
  const declared = projectPkg.devDependencies?.[name];
  if (declared !== version) {
    fail(`package.json devDependencies["${name}"] must be exactly "${version}" (found ${JSON.stringify(declared)}).`);
  }
  const installedPath = path.join(root, 'node_modules', name, 'package.json');
  let installed;
  try {
    installed = readJson(installedPath).version;
  } catch {
    fail(`${name} is not installed. Run pnpm install first.`);
  }
  if (installed !== version) {
    fail(`${name} installed version is ${installed}, expected ${version}. Run pnpm install.`);
  }
}
let esbuildVersion;
try {
  esbuildVersion = readJson(path.join(root, 'node_modules', 'esbuild', 'package.json')).version;
} catch {
  fail('esbuild is not installed. Run pnpm install first.');
}

if (!projectPkg.files?.includes('vendor')) {
  console.warn('[build-live2d-vendor] WARN: package.json "files" does not include "vendor".');
}

// --- 2. Bundle -------------------------------------------------------------
mkdirSync(path.dirname(OUTFILE), { recursive: true });

const VERSIONS = { ...RUNTIME_PINS, esbuild: esbuildVersion };
const banner =
  '/*! whale-voice-call Live2D vendor runtime | ' +
  'pixi.js@8.19.0 + @pixi/sound@6.2.0 + untitled-pixi-live2d-engine@1.5.3 (cubism entry) | ' +
  'Live2D Cubism Core is NOT bundled (load window.Live2DCubismCore first) | see NOTICE.md */';

const result = await build({
  absWorkingDir: root,
  entryPoints: [ENTRY],
  outfile: OUTFILE,
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: 'es2020',
  minify: true,
  legalComments: 'eof',
  charset: 'ascii',
  write: true,
  metafile: true,
  logLevel: 'warning',
  banner: { js: banner },
  define: {
    __WVC_VENDOR_VERSIONS__: JSON.stringify(VERSIONS),
  },
});

// --- 3. Report sizes & hashes ---------------------------------------------
const code = readFileSync(OUTFILE, 'utf8');
const bytes = statSync(OUTFILE).size;
const gzip = gzipSync(Buffer.from(code, 'utf8'), { level: 9 });
const sha256 = createHash('sha256').update(code, 'utf8').digest('hex');

// --- 4. Verify that every engine export is present in the bundle -----------
const engineDist = readFileSync(ENGINE_ESM, 'utf8');
const exportStart = engineDist.lastIndexOf('export {');
const exportEnd = engineDist.indexOf('};', exportStart);
if (exportStart === -1 || exportEnd === -1) fail('Could not locate the export list in the engine build.');
const exportLines = engineDist.slice(exportStart + 'export {'.length, exportEnd).split(',');
const engineExports = exportLines
  .map((line) => line.trim())
  .filter(Boolean)
  .map((line) => {
    const parts = line.split(/\s+as\s+/);
    return (parts[1] ?? parts[0]).trim();
  });
if (engineExports.length < 30) fail('Unexpectedly few engine exports parsed: ' + engineExports.length);

const missing = engineExports.filter((name) => !code.includes(name));
if (missing.length) fail('Bundle is missing engine exports: ' + missing.join(', '));
for (const required of ['PIXI', 'pixiSound', 'sound', '__wvcLive2DVendor']) {
  if (!code.includes(required)) fail('Bundle is missing expected symbol: ' + required);
}

// The Core's emscripten glue passes ccall names as string literals; the engine
// only calls methods on the global Live2DCubismCore object, so these must be absent.
for (const needle of ['"csmGetVersion"', "'csmGetVersion'", 'initializeAmountOfMemory\":', 'WebAssembly.instantiate']) {
  if (code.includes(needle)) fail('Bundle appears to contain Live2D Cubism Core code (found ' + needle + ').');
}

// --- 4b. Smoke-load the produced IIFE in a Node vm with minimal browser stubs ----
// This proves the bundle evaluates, assigns window.__wvcLive2DVendor and exposes
// the expected symbols. It does NOT initialise a renderer or load a model (that
// needs a real browser/WebGL context and Live2D Cubism Core).
function smokeLoadInVm(bundleSource) {
  const noop = () => {};
  const fakeEl = () => ({
    style: {}, dataset: {}, classList: { add: noop, remove: noop, contains: () => false },
    getContext: () => null, setAttribute: noop, removeAttribute: noop, appendChild: noop,
    addEventListener: noop, removeEventListener: noop,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }),
    canPlayType: () => '', play: async () => {}, pause: noop, load: noop,
    currentTime: 0, duration: 0, volume: 1, muted: false, paused: true, readyState: 0, crossOrigin: null, src: '',
  });
  const sandbox = {
    console, setTimeout, clearTimeout, setInterval, clearInterval, queueMicrotask,
    URL, URLSearchParams, TextEncoder, TextDecoder, atob, btoa, performance,
    requestAnimationFrame: (cb) => setTimeout(() => cb(0), 0), cancelAnimationFrame: (id) => clearTimeout(id),
    navigator: { userAgent: 'wvc-vendor-smoke', maxTouchPoints: 0, language: 'en' },
    location: { href: 'http://localhost/', protocol: 'http:', host: 'localhost', hostname: 'localhost', port: '', pathname: '/', search: '', hash: '' },
    document: {
      createElement: () => fakeEl(), createElementNS: () => fakeEl(),
      addEventListener: noop, removeEventListener: noop, hidden: false, visibilityState: 'visible',
      documentElement: { style: {} }, body: { appendChild: noop, removeChild: noop }, head: { appendChild: noop },
      fonts: { add: noop, load: async () => [] }, querySelector: () => null,
    },
    // Minimal Live2D Cubism Core stand-in: the engine only checks that the global exists at load.
    Live2DCubismCore: {
      Version: { csmGetVersion: () => 0, csmGetLatestMocVersion: () => 0 },
      Logging: { csmSetLogFunction: noop },
      Memory: { initializeAmountOfMemory: noop },
      Utils: {},
    },
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  sandbox.top = sandbox;
  sandbox.parent = sandbox;
  sandbox.globalThis = sandbox;
  const context = vm.createContext(sandbox);
  vm.runInContext(bundleSource, context, { filename: 'vendor/live2d-vendor.js', timeout: 30000 });
  const vendor = sandbox.window.__wvcLive2DVendor;
  if (!vendor) throw new Error('window.__wvcLive2DVendor was not assigned');
  if (sandbox.__wvcLive2DVendor !== vendor) throw new Error('globalThis.__wvcLive2DVendor differs from window.__wvcLive2DVendor');
  const required = [
    ...engineExports,
    'PIXI', 'pixiSound', 'sound', 'vendor',
  ];
  const missingAtRuntime = required.filter((name) => !(name in vendor));
  if (missingAtRuntime.length) throw new Error('Missing runtime symbols: ' + missingAtRuntime.join(', '));
  if (typeof vendor.Live2DModel.from !== 'function') throw new Error('Live2DModel.from is not a function');
  if (typeof vendor.Live2DModel.prototype.motionLastFrame !== 'function') throw new Error('Live2DModel#motionLastFrame missing');
  if (typeof vendor.Live2DModel.prototype.parallelLastFrame !== 'function') throw new Error('Live2DModel#parallelLastFrame missing');
  if (typeof vendor.configureCubismSDK !== 'function') throw new Error('configureCubismSDK missing');
  if (typeof vendor.CubismFramework.getIdManager !== 'function') throw new Error('CubismFramework.getIdManager missing');
  if (vendor.PIXI.VERSION !== '8.19.0') throw new Error('Unexpected PIXI.VERSION: ' + vendor.PIXI.VERSION);
  if (vendor.VERSION !== '1.5.3') throw new Error('Unexpected engine VERSION: ' + vendor.VERSION);
  if (typeof vendor.sound?.add !== 'function') throw new Error('@pixi/sound library was not bundled/exposed');
  return Object.keys(vendor).length;
}

let vmKeyCount = 0;
try {
  vmKeyCount = smokeLoadInVm(code);
} catch (e) {
  fail('VM smoke-load failed: ' + (e && e.message ? e.message : String(e)));
}

// --- 5. List bundled packages from the metafile ----------------------------
const bundledPackages = new Set();
for (const input of Object.keys(result.metafile.inputs)) {
  const normalized = input.replace(/\\/g, '/');
  const match = normalized.match(/node_modules\/(?:\.pnpm\/[^/]+\/node_modules\/)?((?:@[^/]+\/)?[^/]+)\//);
  if (match) bundledPackages.add(match[1]);
}
const localInputs = Object.keys(result.metafile.inputs)
  .map((p) => p.replace(/\\/g, '/'))
  .filter((p) => !p.includes('node_modules/'));

console.log('[build-live2d-vendor] built ' + path.relative(root, OUTFILE).replace(/\\/g, '/'));
console.log('  size      : ' + formatBytes(bytes) + ' (' + bytes + ' bytes)');
console.log('  gzip -9   : ' + formatBytes(gzip.length) + ' (' + gzip.length + ' bytes)');
console.log('  sha256    : ' + sha256);
console.log('  versions  : ' + Object.entries(VERSIONS).map(([n, v]) => n + '@' + v).join(', '));
console.log('  engine exports verified: ' + engineExports.length + ' (static) / ' + vmKeyCount + ' runtime keys (vm smoke OK)');
console.log('  local inputs : ' + localInputs.join(', '));
console.log('  bundled pkgs : ' + [...bundledPackages].sort().join(', '));