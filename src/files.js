/** Small atomic file helpers and a promise queue owned by the plugin. */
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

export async function ensureDir(dir) { await fs.mkdir(dir, { recursive: true }); }

export async function readJsonFile(file, fallback) {
  try { return JSON.parse(await fs.readFile(file, 'utf8')); } catch (error) {
    if (error?.code === 'ENOENT') return structuredClone(fallback);
    const wrapped = new Error('读取数据文件失败：' + error.message); wrapped.cause = error; throw wrapped;
  }
}

async function atomicReplace(target, data, encoding) {
  await ensureDir(path.dirname(target));
  const temp = target + '.' + process.pid + '.' + Date.now() + '.' + crypto.randomUUID() + '.tmp';
  await fs.writeFile(temp, data, encoding);
  try { await fs.rename(temp, target); }
  catch (error) {
    try { await fs.copyFile(temp, target); await fs.rm(temp, { force: true }); }
    catch { await fs.rm(temp, { force: true }).catch(() => {}); throw error; }
  }
}
export async function writeJsonAtomic(file, value) { await atomicReplace(file, JSON.stringify(value, null, 2) + '\n', 'utf8'); }
export async function writeTextAtomic(file, value) { await atomicReplace(file, String(value ?? ''), 'utf8'); }
export async function writeBytesAtomic(file, bytes) { await atomicReplace(file, bytes); }
export async function readTextLimited(file, maxBytes = 262144) {
  const st = await fs.stat(file);
  if (!st.isFile()) throw new Error('所选路径不是文件');
  if (st.size > maxBytes) throw new Error(`文件超过 ${Math.round(maxBytes / 1024)} KiB，请缩小后再读取`);
  return fs.readFile(file, 'utf8');
}
export async function fileExists(file) { try { await fs.access(file); return true; } catch { return false; } }
export function sha256(text) { return crypto.createHash('sha256').update(String(text ?? ''), 'utf8').digest('hex'); }
export function newId(prefix = 'call') { return prefix + '_' + Date.now().toString(36) + '_' + crypto.randomBytes(4).toString('hex'); }

export class SerialQueue {
  constructor() { this.tail = Promise.resolve(); }
  run(task) {
    const next = this.tail.then(task, task);
    this.tail = next.then(() => undefined, () => undefined);
    return next;
  }
}
