/** Persistent plugin settings: validation, defaults and path resolution. */
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import { LANGUAGE_CODES, VOICE_IDS } from './languages.js';
import { DEFAULT_PERSONA_PROMPT } from './default-persona.js';
import { CARD_STYLE_IDS, DEFAULT_CARD_STYLE, normalizeCardStyle } from './card-styles.js';
import { FILE_READ_MODES, DEFAULT_FILE_READ_MODE } from './file-access.js';

export { DEFAULT_PERSONA_PROMPT };
export class SettingsError extends Error {
  constructor(message) { super(message); this.name = 'SettingsError'; }
}
export const PERSONA_FIELDS = [
  { key: 'prompt', label: '人设提示词', max: 12000 },
];
export const DEFAULT_PERSONA = Object.freeze({ prompt: DEFAULT_PERSONA_PROMPT, colloquial: true });
export const HANGUP_SOUND_IDS = Object.freeze(['wood', 'glass']);
export const DEFAULT_LIVE2D = Object.freeze({ enabled: true, mobileEnabled: true });

export function defaultMemoryPath(dataDir) { return path.join(dataDir, 'memory.md'); }

export function defaultSettings(dataDir) {
  return {
    sessionId: '',
    language: 'auto',
    voice: 'stella',
    allowSearch: true,
    fileReadMode: DEFAULT_FILE_READ_MODE,
    fileReadFolder: '',
    callMode: 'auto',
    nickname: '',
    hideTranscriptInCall: false,
    interceptNotifications: true,
    hangupSound: 'wood',
    persona: { ...DEFAULT_PERSONA },
    memoryPath: defaultMemoryPath(dataDir),
    cards: { enabled: true, style: DEFAULT_CARD_STYLE },
    live2d: { ...DEFAULT_LIVE2D },
  };
}

export function expandHome(input) {
  const s = String(input ?? '').trim();
  if (s === '~') return os.homedir();
  if (s.startsWith('~/') || s.startsWith('~\\')) return path.join(os.homedir(), s.slice(2));
  return s;
}

export function resolveMemoryPath(input, dataDir) {
  const expanded = expandHome(input);
  if (!expanded) throw new SettingsError('记忆文件路径不能为空');
  if (expanded.includes('\0')) throw new SettingsError('记忆文件路径包含非法字符');
  const resolved = path.isAbsolute(expanded) ? path.normalize(expanded) : path.resolve(dataDir, expanded);
  if (!/\.(md|markdown|txt)$/i.test(resolved)) throw new SettingsError('记忆文件请使用 .md、.markdown 或 .txt 后缀');
  return resolved;
}
export function resolveFileReadFolder(input) {
  const expanded = expandHome(input);
  if (!expanded) return '';
  if (expanded.includes('\0')) throw new SettingsError('指定文件夹路径包含非法字符');
  if (!path.isAbsolute(expanded)) throw new SettingsError('指定文件夹请填写绝对路径（可以使用 ~ 开头）');
  return path.normalize(expanded);
}

function text(value, name, max) {
  if (typeof value !== 'string') throw new SettingsError(`${name} 必须是文字`);
  if (value.length > max) throw new SettingsError(`${name} 过长，最多 ${max} 个字符`);
  return value;
}
function bool(value, name) {
  if (typeof value !== 'boolean') throw new SettingsError(`${name} 必须是开或关`);
  return value;
}

/** Merge a partial save into current settings. Throws SettingsError with a user-readable reason. */
export function mergeSettings(current, patch, dataDir) {
  if (patch === null || typeof patch !== 'object' || Array.isArray(patch)) throw new SettingsError('设置内容格式不正确');
  const oldPersona = current && current.persona && typeof current.persona === 'object' ? current.persona : {};
  const oldLive2d = current && current.live2d && typeof current.live2d === 'object' && !Array.isArray(current.live2d) ? current.live2d : {};
  const base = {
    ...defaultSettings(dataDir), ...current,
      persona: {
        prompt: typeof oldPersona.prompt === 'string' ? oldPersona.prompt : DEFAULT_PERSONA_PROMPT,
        colloquial: typeof oldPersona.colloquial === 'boolean' ? oldPersona.colloquial : DEFAULT_PERSONA.colloquial,
      },
    cards: {
      enabled: typeof current?.cards?.enabled === 'boolean' ? current.cards.enabled : true,
      style: normalizeCardStyle(current?.cards?.style),
    },
    live2d: {
      enabled: typeof oldLive2d.enabled === 'boolean' ? oldLive2d.enabled : DEFAULT_LIVE2D.enabled,
      mobileEnabled: typeof oldLive2d.mobileEnabled === 'boolean' ? oldLive2d.mobileEnabled : DEFAULT_LIVE2D.mobileEnabled,
    },
  };
  const next = { ...base };
  if ('sessionId' in patch) next.sessionId = text(patch.sessionId ?? '', '通话会话', 240).trim();
  if ('language' in patch) {
    if (!LANGUAGE_CODES.includes(patch.language)) throw new SettingsError('不支持所选输出语言');
    next.language = patch.language;
  }
  if ('voice' in patch) {
    if (!VOICE_IDS.includes(patch.voice)) throw new SettingsError('不支持所选的合成音色');
    next.voice = patch.voice;
  }
  if ('allowSearch' in patch) next.allowSearch = bool(patch.allowSearch, '允许联网搜索');
  const fileReadTouched = 'fileReadMode' in patch || 'fileReadFolder' in patch;
  if ('fileReadMode' in patch) {
    if (!FILE_READ_MODES.includes(patch.fileReadMode)) throw new SettingsError('文件读取权限只能是禁止、仅工作区、指定文件夹或完全允许');
    next.fileReadMode = patch.fileReadMode;
  }
  if ('fileReadFolder' in patch) next.fileReadFolder = resolveFileReadFolder(patch.fileReadFolder);
  if ('callMode' in patch) {
    if (!['auto', 'tap'].includes(patch.callMode)) throw new SettingsError('通话模式只能是自动免提或点按说话');
    next.callMode = patch.callMode;
  }
  if ('nickname' in patch) next.nickname = text(patch.nickname ?? '', 'TA 怎么称呼你', 40).trim();
  if ('hideTranscriptInCall' in patch) next.hideTranscriptInCall = bool(patch.hideTranscriptInCall, '通话中隐藏说话内容');
  if ('interceptNotifications' in patch) next.interceptNotifications = bool(patch.interceptNotifications, '拦截其它插件的弹窗提醒');
  if ('hangupSound' in patch) {
    if (!HANGUP_SOUND_IDS.includes(patch.hangupSound)) throw new SettingsError('不支持所选的挂断音');
    next.hangupSound = patch.hangupSound;
  }
  if ('persona' in patch) {
    if (patch.persona === null || typeof patch.persona !== 'object' || Array.isArray(patch.persona)) throw new SettingsError('人设内容格式不正确');
    const persona = { prompt: base.persona.prompt, colloquial: base.persona.colloquial };
    for (const field of PERSONA_FIELDS) if (field.key in patch.persona) persona[field.key] = text(patch.persona[field.key] ?? '', field.label, field.max).trimEnd();
    if ('colloquial' in patch.persona) persona.colloquial = bool(patch.persona.colloquial, '像人类一样说口语化的短句');
    next.persona = persona;
  }
  if ('memoryPath' in patch) next.memoryPath = resolveMemoryPath(patch.memoryPath, dataDir);
  if ('cards' in patch) {
    if (patch.cards === null || typeof patch.cards !== 'object' || Array.isArray(patch.cards)) throw new SettingsError('卡片设置格式不正确');
    if ('enabled' in patch.cards) next.cards = { ...base.cards, enabled: bool(patch.cards.enabled, '每日卡片开关') };
    if ('style' in patch.cards) {
      if (!CARD_STYLE_IDS.includes(patch.cards.style)) throw new SettingsError('不支持所选的卡片风格');
      next.cards = { ...next.cards, style: patch.cards.style };
    }
  }
  if ('live2d' in patch) {
    if (patch.live2d === null || typeof patch.live2d !== 'object' || Array.isArray(patch.live2d)) throw new SettingsError('Live2D 设置格式不正确');
    const live2d = { ...base.live2d };
    if ('enabled' in patch.live2d) live2d.enabled = bool(patch.live2d.enabled, 'Live2D 角色开关');
    if ('mobileEnabled' in patch.live2d) live2d.mobileEnabled = bool(patch.live2d.mobileEnabled, '手机 Live2D 开关');
    next.live2d = live2d;
  }
  // Always normalize a persisted/previous path, so a moved DSH_HOME still gets a usable default.
  if (!next.memoryPath) next.memoryPath = defaultMemoryPath(dataDir);
  next.memoryPath = resolveMemoryPath(next.memoryPath, dataDir);
  if (!FILE_READ_MODES.includes(next.fileReadMode)) next.fileReadMode = DEFAULT_FILE_READ_MODE;
  try { next.fileReadFolder = resolveFileReadFolder(next.fileReadFolder); } catch { next.fileReadFolder = ''; }
  if (fileReadTouched && next.fileReadMode === 'folder') {
    if (!next.fileReadFolder) throw new SettingsError('选择“指定文件夹”时，请填写文件夹路径');
    let stat = null;
    try { stat = fs.statSync(next.fileReadFolder); } catch { stat = null; }
    if (!stat || !stat.isDirectory()) throw new SettingsError('指定的文件夹不存在或不是文件夹：' + next.fileReadFolder);
  }
  return next;
}

export function publicSettings(settings) {
  return JSON.parse(JSON.stringify(settings));
}
