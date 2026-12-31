/** Read-only file access policy: four user modes, secure path resolution and symlink-aware boundaries. */
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';

export const FILE_READ_MODES = Object.freeze(['deny', 'workspace', 'folder', 'all']);
export const DEFAULT_FILE_READ_MODE = 'workspace';
export const FILE_READ_TOOL = 'read';
export const LIST_DIR_TOOL = 'list_dir';

export function isFileReadMode(value) { return typeof value === 'string' && FILE_READ_MODES.includes(value); }
/** Unknown/legacy values default to the safe workspace mode; anything unrecognized at runtime is treated as deny. */
export function effectiveFileReadMode(value) {
  if (value === undefined || value === null || value === '') return DEFAULT_FILE_READ_MODE;
  return isFileReadMode(value) ? value : 'deny';
}
export function fileReadAvailable(mode) { return effectiveFileReadMode(mode) !== 'deny'; }

export function expandTilde(input) {
  const s = String(input ?? '').trim();
  if (s === '~') return os.homedir();
  if (s.startsWith('~/') || s.startsWith('~\\')) return path.join(os.homedir(), s.slice(2));
  return s;
}

function canonicalCase(value, platform) {
  const resolved = path.resolve(value);
  return platform === 'win32' || platform === 'darwin' ? resolved.toLowerCase() : resolved;
}

/** True when target is the root itself or a descendant of root (lexical containment, resolved paths). */
export function isPathInside(root, target, platform = process.platform) {
  if (!root || !target) return false;
  const r = canonicalCase(root, platform);
  const t = canonicalCase(target, platform);
  if (r === t) return true;
  const rel = path.relative(r, t);
  return Boolean(rel) && rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel);
}

/** Resolve symlinks on the longest existing prefix; append the still-missing suffix. Returns '' when resolution cannot be trusted. */
export function realPathForAccess(target, fsImpl = fs) {
  let current = path.resolve(target);
  const missing = [];
  const realpath = fsImpl.realpathSync && (fsImpl.realpathSync.native || fsImpl.realpathSync);
  if (typeof realpath !== 'function') return '';
  for (let i = 0; i < 512; i++) {
    try {
      const real = realpath(current);
      if (typeof real !== 'string' || !real) return '';
      return missing.length ? path.join(real, ...missing.reverse()) : real;
    } catch (error) {
      const code = error && error.code;
      if (code !== 'ENOENT' && code !== 'ENOTDIR') return '';
      const parent = path.dirname(current);
      if (parent === current) return path.resolve(target);
      missing.push(path.basename(current));
      current = parent;
    }
  }
  return '';
}

/**
 * Decide whether one read-tool path is allowed. The check uses the real path of the longest existing
 * ancestor so `..` segments and symlinks inside an allowed root cannot escape it. Never mutates anything.
 */
export function checkFileReadAccess({ mode, folder = '', workspaceRoot = '', filePath, cwd = '', platform = process.platform, fsImpl = fs } = {}) {
  const effective = effectiveFileReadMode(mode);
  if (effective === 'deny') return { allowed: false, reason: 'disabled', message: 'During this live voice call, reading files is disabled by the user. Do not try to read files.' };
  const raw = typeof filePath === 'string' ? filePath.trim() : '';
  if (!raw) return { allowed: false, reason: 'invalid', message: 'The read tool needs a non-empty file_path.' };
  if (raw.includes('\0')) return { allowed: false, reason: 'invalid', message: 'The file path contains an invalid character.' };
  const expanded = expandTilde(raw);
  const base = cwd || workspaceRoot || '';
  if (!path.isAbsolute(expanded) && !base) return { allowed: false, reason: 'invalid', message: 'The file path must be absolute because the session working directory is unknown.' };
  const target = path.resolve(base || process.cwd(), expanded);
  if (effective === 'all') return { allowed: true, resolved: target };
  const root = effective === 'workspace' ? workspaceRoot : folder;
  const label = effective === 'workspace' ? 'current workspace' : 'allowed folder';
  if (typeof root !== 'string' || !root.trim() || !path.isAbsolute(root)) {
    return { allowed: false, reason: 'boundary', message: 'Read access is limited to the ' + label + ', but that location is not configured, so reading is blocked.' };
  }
  let stat = null;
  try { stat = fsImpl.statSync(root); } catch { stat = null; }
  if (!stat || !stat.isDirectory()) return { allowed: false, reason: 'boundary', message: 'The ' + label + ' does not exist as a folder, so reading is blocked.' };
  const realRoot = realPathForAccess(root, fsImpl);
  const realTarget = realPathForAccess(target, fsImpl);
  if (!realRoot || !realTarget || !isPathInside(realRoot, realTarget, platform)) {
    return { allowed: false, reason: 'outside', message: 'The requested file is outside the ' + label + '. Read-only file access does not allow that path.' };
  }
  return { allowed: true, resolved: target };
}
