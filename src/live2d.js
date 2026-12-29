/** Host-side Live2D asset service: model validation, safe routes, Core cache and texture downsampling. */
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileExists } from './files.js';
import { expandHome } from './settings.js';

export const LIVE2D_MODEL_FILE = '大肥鱼.model3.json';
const LIVE2D_PREVIEW_FILE = '大肥鱼.png';
export const LIVE2D_CORE_URL = 'https://cubism.live2d.com/sdk-web/cubismcore/live2dcubismcore.min.js';
export const LIVE2D_TEXTURE_CAPS = Object.freeze([1024, 2048]);
export const LIVE2D_EXPRESSIONS = Object.freeze([
  ['body_1', '体型1.exp3.json'], ['body_2', '体型2.exp3.json'], ['fang', '兔牙.exp3.json'], ['lean_forward', '前倾.exp3.json'],
  ['loading', '加载.exp3.json'], ['glasses_monocle', '单片眼镜.exp3.json'], ['dizzy', '圈圈眼.exp3.json'], ['tail_off', '尾巴开关.exp3.json'],
  ['smug_eyes', '屑屑眼.exp3.json'], ['sweat', '流冷汗.exp3.json'], ['tears', '流泪.exp3.json'], ['love_eyes', '爱心眼.exp3.json'],
  ['finger_close', '竖食指关.exp3.json'], ['finger_open', '竖食指开.exp3.json'], ['chest_cloth', '胸口衣服.exp3.json'], ['shoes_off', '脱鞋.exp3.json'],
  ['blush', '脸红.exp3.json'], ['skirt_switch', '裙子切换.exp3.json'], ['basin', '钢盆.exp3.json'], ['glasses_black', '黑框眼镜.exp3.json'],
  ['black_face', '黑脸.exp3.json'], ['body_default', '默认体型.exp3.json'], ['squeeze_eyes', '＞＜.exp3.json'],
]);
export const LIVE2D_MOTIONS = Object.freeze([
  ['Ambient', ['IDLE.motion3.json']],
  ['HandOpen', ['默认手切举手.motion3.json']], ['HandClose', ['举手切默认手.motion3.json']],
  ['FingerOpen', ['竖手指切出来动画.motion3.json']], ['FingerClose', ['竖手指切回默认.motion3.json']],
  ['GrassOpen', ['狗尾草切换出来.motion3.json']], ['GrassClose', ['狗尾草切回默认手.motion3.json']],
  ['Special', ['脱捕.motion3.json']],
]);

export function normalizeLive2DModelDir(input) {
  const raw = String(input ?? '').trim(); if (!raw) return '';
  return path.resolve(expandHome(raw));
}

/** True only when target is inside root (case-insensitive on Windows). */
export function isPathInside(root, target) {
  const base = path.resolve(root); const full = path.resolve(target);
  const rel = path.relative(base, full);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return false;
  return true;
}

export function buildMergedModel3(raw, expressionFiles = null, motionFiles = null) {
  const model = JSON.parse(JSON.stringify(raw || {}));
  model.FileReferences = model.FileReferences && typeof model.FileReferences === 'object' ? model.FileReferences : {};
  const refs = model.FileReferences;
  const hasExpression = name => !expressionFiles || expressionFiles.has(name);
  const hasMotion = name => !motionFiles || motionFiles.has(name);
  refs.Expressions = LIVE2D_EXPRESSIONS.filter(([, file]) => hasExpression(file)).map(([name, file]) => ({ Name: name, File: 'Exp3/' + file }));
  if (!refs.Expressions.length) delete refs.Expressions;
  const motions = {};
  for (const [group, files] of LIVE2D_MOTIONS) {
    const present = files.filter(hasMotion);
    if (present.length) motions[group] = present.map(file => ({ File: 'Animation/' + file }));
  }
  if (Object.keys(motions).length) refs.Motions = motions;
  const groups = Array.isArray(model.Groups) ? model.Groups.filter(group => group && group.Name !== 'LipSync') : [];
  if (!groups.some(group => group && group.Name === 'EyeBlink')) groups.push({ Target: 'Parameter', Name: 'EyeBlink', Ids: ['ParamEyeROpen', 'ParamEyeLOpen'] });
  groups.push({ Target: 'Parameter', Name: 'LipSync', Ids: ['ParamMouthOpenY'] });
  model.Groups = groups;
  return model;
}

function jsonResponse(res, value, { status = 200, cache = 'no-store' } = {}) {
  const data = Buffer.from(JSON.stringify(value), 'utf8');
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'content-length': data.length, 'cache-control': cache });
  res.end(data);
}

async function readJson(file) { return JSON.parse(await fs.readFile(file, 'utf8')); }

export class Live2DHostService {
  constructor({ dataDir, pluginRoot, getSettings, fetchImpl, logger } = {}) {
    this.dataDir = dataDir; this.pluginRoot = pluginRoot; this.getSettings = getSettings || (() => ({}));
    this.fetchImpl = fetchImpl || (typeof fetch === 'function' ? fetch : null);
    this.logger = logger || (() => {});
    this.cacheDir = path.join(dataDir, 'live2d-cache');
    this.coreFile = path.join(this.cacheDir, 'core', 'live2dcubismcore.min.js');
    this.coreJob = null; this.textureJobs = new Map(); this.metaKey = ''; this.meta = null;
  }

  configuredModelDir() { return normalizeLive2DModelDir(this.getSettings()?.live2d?.modelDir); }

  async resolveModel() {
    const dir = this.configuredModelDir();
    if (!dir) throw new Error('还没有配置 Live2D 模型目录');
    const model3Path = path.join(dir, LIVE2D_MODEL_FILE);
    if (!(await fileExists(model3Path))) throw new Error('模型目录里没有找到 ' + LIVE2D_MODEL_FILE);
    const modelStat = await fs.stat(model3Path);
    const key = dir + '|' + modelStat.mtimeMs + '|' + modelStat.size + '|v3';
    if (this.meta && this.metaKey === key) return this.meta;
    const raw = await readJson(model3Path);
    const refs = raw && raw.FileReferences || {};
    const textures = Array.isArray(refs.Textures) ? refs.Textures.map(String) : [];
    if (!textures.length) throw new Error('模型没有引用任何纹理');
    const expressionDir = path.join(dir, 'Exp3'); const motionDir = path.join(dir, 'Animation');
    let expressionFiles = new Set(); let motionFiles = new Set();
    try { expressionFiles = new Set(await fs.readdir(expressionDir)); } catch {}
    try { motionFiles = new Set(await fs.readdir(motionDir)); } catch {}
    const hash = crypto.createHash('sha1'); hash.update('wvc-live2d-v3');
    const inputFiles = [LIVE2D_MODEL_FILE, String(refs.Moc || ''), String(refs.Physics || ''), String(refs.DisplayInfo || ''), ...textures];
    for (const rel of inputFiles.filter(Boolean)) {
      const full = path.resolve(dir, rel);
      if (!isPathInside(dir, full)) throw new Error('模型引用了目录外的文件');
      let stat; try { stat = await fs.stat(full); } catch { throw new Error('模型缺少文件：' + rel); }
      hash.update(rel).update(String(stat.size)).update(String(stat.mtimeMs));
    }
    const extraFiles = [...expressionFiles].map(file => 'Exp3/' + file).concat([...motionFiles].map(file => 'Animation/' + file));
    for (const rel of extraFiles.sort()) {
      const full = path.resolve(dir, rel);
      if (!isPathInside(dir, full)) continue;
      try { const stat = await fs.stat(full); hash.update(rel).update(String(stat.size)).update(String(stat.mtimeMs)); } catch {}
    }
    const fingerprint = hash.digest('hex').slice(0, 16);
    const texturesByName = new Map(); for (const rel of textures) texturesByName.set(path.basename(rel), rel);
    this.meta = { dir, model3Path, raw, textures, texturesByName, expressionFiles, motionFiles, fingerprint, merged: buildMergedModel3(raw, expressionFiles, motionFiles) };
    this.metaKey = key;
    return this.meta;
  }

  async ensureCore() {
    if (await fileExists(this.coreFile)) {
      const bytes = await fs.readFile(this.coreFile);
      if (bytes.length > 20000 && bytes.includes('Live2DCubismCore')) return bytes;
    }
    if (this.coreJob) return this.coreJob;
    this.coreJob = (async () => {
      if (!this.fetchImpl) throw new Error('当前环境没有可用的网络下载能力');
      const controller = new AbortController(); const timer = setTimeout(() => controller.abort(new Error('下载超时')), 45000); if (timer.unref) timer.unref();
      try {
        const response = await this.fetchImpl(LIVE2D_CORE_URL, { headers: { 'user-agent': 'whale-voice-call/0.1' }, signal: controller.signal });
        if (!response.ok) throw new Error('Live2D Core 下载失败：HTTP ' + response.status);
        const text = await response.text();
        if (!text || text.length < 20000 || !text.includes('Live2DCubismCore')) throw new Error('下载到的 Live2D Core 内容不正确');
        await fs.mkdir(path.dirname(this.coreFile), { recursive: true });
        const tmp = this.coreFile + '.tmp-' + process.pid; await fs.writeFile(tmp, text, 'utf8'); await fs.rename(tmp, this.coreFile);
        return Buffer.from(text, 'utf8');
      } finally { clearTimeout(timer); }
    })().finally(() => { this.coreJob = null; });
    return this.coreJob;
  }

  async ensureTextures(cap, model = null) {
    const numericCap = Number(cap); if (!LIVE2D_TEXTURE_CAPS.includes(numericCap)) throw new Error('不支持的纹理档位');
    model = model || await this.resolveModel();
    const dir = path.join(this.cacheDir, model.fingerprint, String(numericCap));
    const expected = model.textures.map(rel => path.join(dir, path.basename(rel)));
    let ready = true;
    for (const file of expected) { if (!(await fileExists(file))) { ready = false; break; } }
    if (ready) return dir;
    const jobKey = model.fingerprint + '|' + numericCap;
    if (this.textureJobs.has(jobKey)) return this.textureJobs.get(jobKey);
    const job = (async () => {
      let sharp; try { sharp = (await import('sharp')).default; } catch (error) { throw new Error('sharp 图像库不可用：' + (error.message || String(error))); }
      await fs.mkdir(dir, { recursive: true });
      for (const rel of model.textures) {
        const src = path.resolve(model.dir, rel); if (!isPathInside(model.dir, src)) throw new Error('纹理路径不在模型目录内');
        const dest = path.join(dir, path.basename(rel));
        if (await fileExists(dest)) continue;
        const tmp = dest + '.tmp-' + process.pid + '-' + Math.random().toString(16).slice(2);
        try {
          await sharp(src, { sequentialRead: true }).rotate().resize({ width: numericCap, height: numericCap, fit: 'inside', withoutEnlargement: true }).png({ compressionLevel: 9, adaptiveFiltering: true }).toFile(tmp);
          await fs.rename(tmp, dest);
        } catch (error) { try { await fs.rm(tmp, { force: true }); } catch {} throw new Error('纹理降采样失败（' + rel + '）：' + (error.message || String(error))); }
      }
      return dir;
    })().finally(() => { this.textureJobs.delete(jobKey); });
    this.textureJobs.set(jobKey, job);
    return job;
  }

  async stageAssets(model = null) {
    model = model || await this.resolveModel();
    const expressions = {};
    for (const [name, file] of LIVE2D_EXPRESSIONS) {
      try {
        const value = await readJson(path.join(model.dir, 'Exp3', file));
        expressions[name] = (Array.isArray(value.Parameters) ? value.Parameters : []).filter(item => item && typeof item.Id === 'string' && Number.isFinite(Number(item.Value))).map(item => ({ Id: item.Id, Value: Number(item.Value), Blend: String(item.Blend || 'Add') }));
      } catch {}
    }
    const motions = {}; for (const [group, files] of LIVE2D_MOTIONS) motions[group] = files.filter(file => model.motionFiles.has(file));
    return { v: 1, expressions, motions, lipSyncId: 'ParamMouthOpenY', eyeBlinkIds: ['ParamEyeROpen', 'ParamEyeLOpen'] };
  }

  async status() {
    try {
      const model = await this.resolveModel();
      return { available: true, modelDir: model.dir, fingerprint: model.fingerprint, textures: model.textures.length, coreCached: await fileExists(this.coreFile), caps: [...LIVE2D_TEXTURE_CAPS] };
    } catch (error) { return { available: false, modelDir: this.configuredModelDir(), error: error && error.message || String(error), coreCached: await fileExists(this.coreFile).catch(() => false), caps: [...LIVE2D_TEXTURE_CAPS] }; }
  }

  async handleGet(rel, url, res) {
    try {
      if (rel === 'live2d/vendor.js') {
        const bytes = await fs.readFile(path.join(this.pluginRoot, 'vendor', 'live2d-vendor.js'));
        res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8', 'content-length': bytes.length, 'cache-control': 'private, max-age=604800' }); res.end(bytes); return;
      }
      if (rel === 'live2d/core.js') {
        const bytes = await this.ensureCore();
        res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8', 'content-length': bytes.length, 'cache-control': 'private, max-age=604800' }); res.end(bytes); return;
      }
      if (rel === 'live2d/model3') {
        const model = await this.resolveModel();
        jsonResponse(res, model.merged); return;
      }
      if (rel === 'live2d/stage') {
        jsonResponse(res, await this.stageAssets()); return;
      }
      if (rel === 'live2d/warm') {
        const model = await this.resolveModel(); const cap = Number(url.searchParams.get('cap')) || 2048;
        await this.ensureTextures(cap, model);
        jsonResponse(res, { ok: true, cap, fingerprint: model.fingerprint, textures: model.textures.length }); return;
      }
      if (rel === 'live2d/preview') {
        const model = await this.resolveModel();
        const bytes = await fs.readFile(path.join(model.dir, LIVE2D_PREVIEW_FILE));
        res.writeHead(200, { 'content-type': 'image/png', 'content-length': bytes.length, 'cache-control': 'private, max-age=86400' }); res.end(bytes); return;
      }
      if (rel === 'live2d/texture') {
        const model = await this.resolveModel(); const cap = Number(url.searchParams.get('cap')); const file = url.searchParams.get('file') || '';
        const original = model.texturesByName.get(path.basename(file)); if (!original || !file) throw new Error('没有这张纹理');
        const dir = await this.ensureTextures(cap, model);
        const bytes = await fs.readFile(path.join(dir, path.basename(original)));
        res.writeHead(200, { 'content-type': 'image/png', 'content-length': bytes.length, 'cache-control': 'private, max-age=31536000, immutable', 'etag': '"' + model.fingerprint + '-' + cap + '-' + path.basename(original) + '"' }); res.end(bytes); return;
      }
      if (rel === 'live2d/file') {
        const model = await this.resolveModel(); const requested = String(url.searchParams.get('path') || '');
        if (!requested || requested.includes('\0')) throw new Error('文件路径不正确');
        if (!/\.(json|moc3)$/i.test(requested)) throw new Error('只允许读取模型 JSON 与 moc3 文件');
        const full = path.resolve(model.dir, requested); if (!isPathInside(model.dir, full)) throw new Error('文件路径不在模型目录内');
        const bytes = await fs.readFile(full);
        const type = /\.json$/i.test(full) ? 'application/json; charset=utf-8' : 'application/octet-stream';
        res.writeHead(200, { 'content-type': type, 'content-length': bytes.length, 'cache-control': 'private, max-age=86400' }); res.end(bytes); return;
      }
      jsonResponse(res, { ok: false, error: { code: 'NOT_FOUND', message: '没有这个 Live2D 资源' } }, { status: 404 });
    } catch (error) {
      const message = error && error.message || String(error);
      this.logger('live2d GET failed: ' + rel + ' — ' + message);
      try { jsonResponse(res, { ok: false, error: { code: 'LIVE2D_FAILED', message } }, { status: 500 }); } catch { try { res.end(); } catch {} }
    }
  }
}
