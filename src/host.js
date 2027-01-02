/** Host service for Whale Voice Call: persistent settings, calls, memory, routes and cards. */
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs/promises';
import { readFileSync, readdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { randomUUID, createHash } from 'node:crypto';
import tls from 'node:tls';
import net from 'node:net';
import { LANGUAGES, VOICES, cleanSpeechText, splitSpeechSegments, auditLanguage } from './languages.js';
import { defaultSettings, mergeSettings, SettingsError, resolveMemoryPath, publicSettings, DEFAULT_PERSONA_PROMPT } from './settings.js';
import { defaultMemoryTemplate, mergeAutoEntries, parseMemoryUpdates, extractAutoEntries, normalizeMemoryLayout, extractMemoryTiers, detailsForDate, dailySummariesForMonth, applyDailyCompression, applyMonthlyCompression, parseDailyCompression, parseMonthlyCompression } from './memory.js';
import { TIME_ZONE, dateKeyOf, timeOf, nextCardTime, scheduledAtForDate, aggregateDay, buildCardData, renderCardSvg, renderCardPng, formatDuration, CARD_STYLES, normalizeCardStyle, sampleCardData } from './cards.js';
import { buildCallPrompt, buildIdentityPrompt, buildMemoryPrompt, buildTextModePrompt, buildCallStartedNotice, buildCallEndedNotice, buildSilenceCue, buildSilenceDecisionPrompt, buildRewritePrompt, buildMemoryUpdatePrompt, buildDiaryPrompt, buildPostCallFollowupDecisionPrompt, buildPostCallFollowupCue, buildDailyMemoryCompressionPrompt, buildMonthlyMemoryCompressionPrompt, SILENCE_KINDS } from './prompt.js';
import { parseStageMarker, inferStage, parseSilenceDecision, createStageMarkerFilter, stripStageMarkers } from './stage.js';
import { ensureDir, readJsonFile, writeJsonAtomic, writeTextAtomic, writeBytesAtomic, readTextLimited, sha256, newId, SerialQueue } from './files.js';
import { pcm16ToWav, decodeBase64Pcm, pcmBytesToMs, STT_SAMPLE_RATE } from './audio.js';
import { checkCallTool, visibleSearchAllowList, visibleToolAllowList, SEARCH_TOOL_NAMES } from './tool-policy.js';
import { fileReadAvailable, checkFileReadAccess, LIST_DIR_TOOL } from './file-access.js';
import { Live2DHostService } from './live2d.js';
import { createSelfSignedCertificate, validateLocalCertificate } from './local-cert.js';

export const API_PREFIX = '/whale-voice-call/api';
const MAX_HTTP_BODY = 16 * 1024 * 1024;
const MAX_MEMORY_UI_BYTES = 262144;
const UPDATE_PROBE_TIMEOUT_MS = 3500;
const UPDATE_CHECK_TIMEOUT_MS = 15000;
const UPDATE_JOB_ACTIVE = new Set(['starting', 'checking', 'removing', 'installing', 'restoring', 'confirming']);
const UPDATE_JOB_TERMINAL = new Set(['success', 'failure']);
const PUBLIC_UPDATE_REGISTRIES = Object.freeze(['https://registry.npmjs.org/', 'https://registry.npmmirror.com/']);
const PURGE_REPO = 'kingcharleslzy-ai/dsh-purge';
const PURGE_PACKAGE = 'dsh-purge-community';
const PURGE_CONFIRM_TEXT = '我清楚我在做什么';
const PURGE_MIRRORS = Object.freeze(['https://gh-proxy.com/', 'https://ghproxy.net/', 'https://ghfast.top/']);
const STT_PROVIDER = 'sensevoice-local';
const LIST_DIR_MAX_ENTRIES = 200;
const TTS_PROVIDER = 'deepseek-tts';
export const MODE_PRESET = 'whale-voice-call';
export const MODE_PRESET_NAME = '鲸语来电';
const FALLBACK_SPEECH = {
  zh: '抱歉，我刚才没组织好这句话，可以再说一次吗？',
  yue: '唔好意思，我啱啱未组织好，可以再讲一次吗？',
  en: 'Sorry, I lost my train of thought for a second. Could you say that again?',
  ja: 'ごめんなさい、今うまく言葉にできませんでした。もう一度言ってもらえますか？',
  ko: '죄송해요, 방금 말을 잘 정리하지 못했어요. 다시 한번 말씀해 주실래요?',
  ms: 'Maaf, saya hilang kata sebentar tadi. Boleh ulang sekali lagi?',
  ar: 'عذراً، تشتتت أفكاري للحظة. هل يمكنك أن تعيد ما قلته؟',
  id: 'Maaf, tadi saya kehilangan kata-kata. Bisa diulangi sekali lagi?',
  th: 'ขอโทษนะ เมื่อกี้ฉันเรียบเรียงคำพูดไม่ทัน ช่วยพูดอีกครั้งได้ไหม',
  vi: 'Xin lỗi, lúc nãy tôi chưa kịp sắp xếp lời nói. Bạn có thể nói lại một lần nữa không?',
};

export class AppError extends Error {
  constructor(code, message, extra) { super(message); this.name = 'AppError'; this.code = code; if (extra !== undefined) this.extra = extra; }
}

function mapLimit(items, limit, task) {
  return new Promise((resolve, reject) => {
    const out = new Array(items.length); let next = 0, active = 0, failed = false;
    if (items.length === 0) return resolve(out);
    const launch = () => {
      while (!failed && active < limit && next < items.length) {
        const i = next++; active++;
        Promise.resolve().then(() => task(items[i], i)).then(value => { out[i] = value; active--; if (next >= items.length && active === 0) resolve(out); else launch(); }, error => { failed = true; reject(error); });
      }
    };
    launch();
  });
}

export function titleFromProjection(value) {
  if (typeof value === 'string') return value.trim();
  if (value && typeof value.title === 'string') return value.title.trim();
  return '';
}
export function modelFromProjection(value) {
  if (!value || typeof value !== 'object') return null;
  for (const candidate of [value.next, value.lastUsed, value.selection, value]) {
    if (candidate && typeof candidate.provider === 'string' && typeof candidate.model === 'string') return { provider: candidate.provider, model: candidate.model };
  }
  return null;
}
function disposeLease(lease) {
  try { if (lease && typeof lease[Symbol.dispose] === 'function') lease[Symbol.dispose](); else if (lease && typeof lease.dispose === 'function') lease.dispose(); } catch {}
}
function messageText(message) {
  const content = Array.isArray(message?.content) ? message.content : [];
  return content.filter(block => block && block.type === 'text' && typeof block.text === 'string').map(block => block.text).join('').trim();
}
function stampOf(ms) { return dateKeyOf(ms) + ' ' + timeOf(ms); }
function normalizeRegistryUrl(value) {
  try {
    const parsed = new URL(String(value || ''));
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
    if (!parsed.pathname.endsWith('/')) parsed.pathname += '/';
    return parsed.href;
  } catch { return ''; }
}
function memoryStampOf(ms = Date.now()) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ms));
  const get = type => (parts.find(part => part.type === type) || {}).value || '';
  return get('year') + '-' + get('month') + '-' + get('day') + ' ' + get('hour') + ':' + get('minute') + ':' + get('second');
}
function friendlyTurnError(kind) {
  if (kind === 'aborted' || kind === 'interrupted') return '回答被中断了，请再说一次。';
  if (kind === 'blocked') return '这一轮被当前会话设置挡住了，换一种说法再试试。';
  if (kind === 'max-tokens') return '回答太长被截断了，请让我短一点再说。';
  return '模型这次没有顺利回答，请稍后再说一次。';
}
/** Only an explicit JSON true sends a post-call message; unclear answers stay silent. */
export function parseSendDecision(raw) {
  const text = String(raw ?? '').trim(); if (!text) return false;
  const candidates = [text];
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i); if (fenced) candidates.unshift(fenced[1].trim());
  const brace = text.match(/\{[\s\S]*\}/); if (brace) candidates.unshift(brace[0]);
  for (const candidate of candidates) {
    try { const parsed = JSON.parse(candidate); if (parsed && typeof parsed === 'object' && Object.prototype.hasOwnProperty.call(parsed, 'send')) return parsed.send === true; } catch {}
  }
  return false;
}
function readBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = []; let done = false;
    req.on('data', chunk => { if (done) return; size += chunk.length; if (size > maxBytes) { done = true; reject(new AppError('BODY_TOO_LARGE', '请求内容太大，无法处理。')); try { req.destroy(); } catch {} return; } chunks.push(chunk); });
    req.on('end', () => { if (done) return; done = true; resolve(Buffer.concat(chunks)); });
    req.on('error', error => { if (done) return; done = true; reject(error); });
  });
}
function sendJson(res, status, value) {
  const data = Buffer.from(JSON.stringify(value), 'utf8');
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'content-length': data.length, 'cache-control': 'no-store' });
  res.end(data);
}

/** Keep only the documented, JSON-safe preparation fields for the settings UI. */
function publicPreparation(raw) {
  if (!raw || typeof raw !== 'object') return { phase: 'ready', steps: [] };
  const prep = { phase: typeof raw.phase === 'string' ? raw.phase : 'failed', steps: [] };
  for (const key of ['step', 'resource', 'completedBytes', 'totalBytes', 'startedAt', 'message', 'reason']) {
    if (raw[key] !== undefined) prep[key] = raw[key];
  }
  if (raw.download && typeof raw.download === 'object') {
    const download = {};
    for (const key of ['resource', 'source', 'reason', 'code', 'status']) {
      if (raw.download[key] !== undefined) download[key] = raw.download[key];
    }
    prep.download = download;
  }
  if (Array.isArray(raw.steps)) {
    prep.steps = raw.steps.filter(step => step && typeof step === 'object' && typeof step.kind === 'string').map(step => {
      const out = { kind: step.kind, status: typeof step.status === 'string' ? step.status : 'pending' };
      if (step.startedAt !== undefined) out.startedAt = step.startedAt;
      return out;
    });
  }
  return prep;
}

function parseSemver(value) { const m = String(value || '').trim().replace(/^v/i, '').match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?/); if (!m) return null; return { major: Number(m[1]), minor: Number(m[2]), patch: Number(m[3]), pre: m[4] || '' }; }
function compareSemver(a, b) { const x = parseSemver(a), y = parseSemver(b); if (!x || !y) return 0; for (const key of ['major', 'minor', 'patch']) { if (x[key] !== y[key]) return x[key] > y[key] ? 1 : -1; } if (x.pre === y.pre) return 0; if (!x.pre) return 1; if (!y.pre) return -1; return x.pre > y.pre ? 1 : -1; }
export { compareSemver };
function estimateSpeechBytes(text, sampleRate) {
  const value = String(text || '');
  const cjk = (value.match(/[\u3400-\u9fff\u3040-\u30ff\uac00-\ud7af]/g) || []).length;
  const latinWords = (value.replace(/[\u3400-\u9fff\u3040-\u30ff\uac00-\ud7af]/g, ' ').match(/[A-Za-z0-9]+/g) || []).length;
  const others = value.replace(/[\u3400-\u9fff\u3040-\u30ff\uac00-\ud7afA-Za-z0-9\s]/g, '').length;
  const seconds = Math.max(0.7, cjk / 4.6 + latinWords / 2.7 + others * 0.05);
  return Math.max(48000, Math.round(seconds * (Number(sampleRate) || 24000) * 2));
}

export class VoiceCallHost {
  constructor(ctx, options = {}) {
    this.ctx = ctx;
    this.options = options;
    const home = process.env.DSH_HOME || path.join(os.homedir(), '.dsh');
    this.dataDir = options.dataDir || path.join(home, 'whale-voice-call');
    this.dshHome = options.dshHome || home;
    this.pluginRoot = options.pluginRoot || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
    this.profileDir = options.profileDir !== undefined ? options.profileDir : (process.env.DSH_PROFILE_DIR || (process.env.DSH_PROFILE ? path.join(home, 'profiles', process.env.DSH_PROFILE) : ''));
    this.phoneHttpsServer = null; this.phoneHttpsUrl = ''; this.phoneHttpsPromise = null;
    this.live2d = new Live2DHostService({
      dataDir: this.dataDir, pluginRoot: this.pluginRoot, getSettings: () => this.state.settings,
      fetchImpl: options.fetchImpl, logger: (message) => this.warn(message),
    });
    this.cardsDir = path.join(this.dataDir, 'cards');
    this.stateFile = path.join(this.dataDir, 'state.json');
    this.stateQueue = new SerialQueue();
    this.memoryFileQueue = new SerialQueue();
    this.memoryReadQueue = new SerialQueue();
    this.memoryQueue = new SerialQueue();
    this.cardQueue = new SerialQueue();
    this.cardTimer = null;
    this.memoryConsolidationTimer = null;
    this.consolidatingMemory = null;
    this.postCallFollowup = null;
    this.closed = false;
    this.disposedCleanup = null;
    this.activeCall = null;
    this.memoryCache = { path: '', content: '', exists: false };
    this.modeAgents = new Map();
    this.modeTurns = new Map();
    this.modeEventDisposers = [];
    this.updateJob = null;
    this.updateJobPromise = null;
    this.updateRestoreChecked = false;
    this.updateStateFile = path.join(this.dataDir, 'update-state.json');
    this.updateEventDisposers = [];
    this.purgeJob = null;
    this.purgeJobPromise = null;
    this.purgeDownloadDir = path.join(this.dataDir, 'downloads');
    this.state = this.emptyState();
    this.ready = this.init();
    this.ready.catch(() => undefined);
  }

  emptyState() { return { version: 1, settings: null, calls: {}, cards: {}, dialogues: [], deletedCards: {}, memoryUndo: null, personaUndo: null, lastSessionsRefreshAt: 0 }; }
  warn(...args) { try { console.warn('[whale-voice-call]', ...args); } catch {} }

  async init() {
    await ensureDir(this.dataDir); await ensureDir(this.cardsDir);
    let raw;
    try { raw = await readJsonFile(this.stateFile, this.emptyState()); }
    catch (error) {
      this.warn('state file could not be read; preserving a corrupt copy', error.message);
      try { await fs.rename(this.stateFile, this.stateFile + '.corrupt-' + Date.now()); } catch {}
      raw = this.emptyState();
    }
    const rawUndo = raw && raw.personaUndo;
    const personaUndo = rawUndo && typeof rawUndo === 'object' && typeof rawUndo.prompt === 'string'
      ? { prompt: rawUndo.prompt, used: rawUndo.used === true, at: Number(rawUndo.at) || 0 }
      : null;
    const rawDialogues = raw && Array.isArray(raw.dialogues) ? raw.dialogues : [];
    const dialogues = rawDialogues.filter(entry => entry && typeof entry === 'object' && typeof entry.text === 'string' && Number.isFinite(Number(entry.at)) && (entry.role === 'user' || entry.role === 'assistant'))
      .map(entry => ({ id: typeof entry.id === 'string' && entry.id ? entry.id : newId('dlg'), sessionId: String(entry.sessionId || ''), role: entry.role, text: String(entry.text), at: Number(entry.at), model: entry.model && typeof entry.model === 'object' ? { provider: String(entry.model.provider || ''), model: String(entry.model.model || '') } : null })).slice(-6000);
    const deletedCards = {};
    const rawDeleted = raw && raw.deletedCards && typeof raw.deletedCards === 'object' ? raw.deletedCards : {};
    for (const [date, value] of Object.entries(rawDeleted)) { if (/^\d{4}-\d{2}-\d{2}$/.test(date)) deletedCards[date] = { deletedAt: Number(value && value.deletedAt) || 0 }; }
    this.state = { version: 1, settings: raw && raw.settings || null, calls: raw && raw.calls && typeof raw.calls === 'object' ? raw.calls : {}, cards: raw && raw.cards && typeof raw.cards === 'object' ? raw.cards : {}, dialogues, deletedCards, memoryUndo: raw && raw.memoryUndo || null, personaUndo, lastSessionsRefreshAt: Number(raw && raw.lastSessionsRefreshAt) || 0 };
    let settings;
    try { settings = mergeSettings(defaultSettings(this.dataDir), this.state.settings || {}, this.dataDir); }
    catch (error) { this.warn('stored settings were invalid; restoring defaults', error.message); settings = defaultSettings(this.dataDir); }
    this.state.settings = settings;
    let changed = false;
    for (const call of Object.values(this.state.calls)) {
      if (call && call.status === 'active') {
        const end = Number(call.lastActivityAt || call.startedAt || Date.now());
        call.endedAt = end; call.durationMs = Math.max(0, end - Number(call.startedAt || end)); call.status = 'ended'; changed = true;
      }
    }
    if (changed) await this.persistState();
    await this.refreshMemoryCache({ createDefault: true });
    await this.migrateMemoryLayout();
    this.installModeRuntime();
    this.installUpdateRuntime();
    if (this.options.enablePhoneHttps) this.phoneHttpsPromise = this.startPhoneHttpsPortal().catch(error => { this.warn('phone HTTPS portal unavailable', error.message); return ''; });
    if (!this.options.disableScheduler) {
      this.scheduleNextCardTimer();
      this.scheduleNextMemoryTimer();
      setImmediate(() => { this.generateDueCards(Date.now(), 'startup').catch(error => this.warn('startup card catch-up failed', error.message)); });
      setImmediate(() => { this.consolidateMemory(Date.now(), { reason: 'startup' }).catch(error => this.warn('startup memory consolidation failed', error.message)); });
    }
  }

  dispose() {
    this.closed = true; this.clearCardTimer(); this.clearMemoryConsolidationTimer();
    if (this.phoneHttpsServer) { try { this.phoneHttpsServer.close(); } catch {} this.phoneHttpsServer = null; }
    this.cancelPostCallFollowup('dispose');
    this.disposeModeRuntime();
    for (const dispose of this.updateEventDisposers) { try { if (typeof dispose === 'function') dispose(); else if (dispose && typeof dispose.dispose === 'function') dispose.dispose(); } catch {} }
    this.updateEventDisposers = [];
    const call = this.activeCall;
    if (call) {
      try { call.pendingTurn?.abort(new AppError('CALL_ENDED', '通话已结束。')); } catch {}
      try { call.scope?.agent?.cancel({ kind: 'user' }); } catch {}
      this.disposeCallScope(call);
      this.activeCall = null;
    }
  }

  async persistState() {
    return this.stateQueue.run(async () => { await ensureDir(this.dataDir); await writeJsonAtomic(this.stateFile, this.state); });
  }

  serializeCall(call) {
    return {
      id: call.id, sessionId: call.sessionId, sessionTitle: call.sessionTitle, model: { provider: call.model.provider, model: call.model.model },
      startedAt: call.startedAt, lastActivityAt: call.lastActivityAt, endedAt: call.endedAt || null, durationMs: call.durationMs || 0, status: call.status,
      lastUserSpeechAt: call.lastUserSpeechAt || call.startedAt || null,
      transcript: (Array.isArray(call.transcript) ? call.transcript : []).map(entry => ({ role: entry.role, text: entry.text, at: entry.at })),
      lastMemoryUpdate: call.lastMemoryUpdate || null,
    };
  }
  syncCallState(call) { this.state.calls[call.id] = this.serializeCall(call); }
  publicCall(call) {
    const base = this.serializeCall(call);
    return { ...base, searchAvailable: call.searchAvailable === true, memoryPending: call.pendingTurn !== null || call.memoryPending === true };
  }

  memorySummary() {
    const p = this.state.settings.memoryPath;
    return { path: p, exists: this.memoryCache.path === p ? this.memoryCache.exists : false, bytes: this.memoryCache.path === p ? Buffer.byteLength(this.memoryCache.content, 'utf8') : 0, autoEntries: this.memoryCache.path === p ? extractAutoEntries(this.memoryCache.content).length : 0, undoAvailable: Boolean(this.state.memoryUndo) };
  }

  presetService() {
    try { return typeof this.ctx.get === 'function' ? this.ctx.get('agentPresets') : this.ctx.agentPresets; }
    catch { return undefined; }
  }
  /** All session modes currently available on this DSH install (including legacy and plugin presets), excluding this plugin. */
  async availableModes() {
    const presets = this.presetService();
    if (!presets || typeof presets.list !== 'function') return [];
    let rows = [];
    try { rows = await presets.list(); } catch (error) { this.warn('preset list failed', error.message); return []; }
    let defaultId = '';
    try { if (typeof presets.defaultId === 'string') defaultId = presets.defaultId; } catch {}
    return (Array.isArray(rows) ? rows : [])
      .filter(row => row && typeof row.id === 'string' && row.id && row.id !== MODE_PRESET && !row.broken)
      .map(row => ({ id: row.id, name: typeof row.name === 'string' ? row.name : '', description: typeof row.description === 'string' ? row.description : '', isDefault: row.id === defaultId }));
  }
  /** Pick the highest reasoning level a model advertises; prefer Max, then High, else the last available level. */
  async reasoningEffortForRestore(provider, model, currentEffort = '') {
    let resolved = false;
    try {
      const llm = typeof this.ctx.get === 'function' ? this.ctx.get('llm') : this.ctx.llm;
      if (llm && typeof llm.resolveModelInfo === 'function') {
        const info = await llm.resolveModelInfo(provider, model);
        const reasons = info && info.reasoning && Array.isArray(info.reasoning.efforts) ? info.reasoning.efforts : [];
        const ids = reasons.map(item => typeof item === 'string' ? item : item && item.id).filter(id => typeof id === 'string' && id);
        resolved = true;
        if (ids.includes('max')) return 'max';
        if (ids.includes('high')) return 'high';
        const nonOff = ids.filter(id => id !== 'off');
        if (nonOff.length) return nonOff[nonOff.length - 1];
        if (ids.includes('off')) return 'off';
        return '';
      }
    } catch (error) { this.warn('could not read model reasoning levels for restored mode', error.message); }
    if (!resolved && currentEffort && currentEffort !== 'off') return currentEffort;
    return resolved ? '' : 'max';
  }
  workspaceService() {
    try { return typeof this.ctx.get === 'function' ? this.ctx.get('workspaceRegistry') : this.ctx.workspaceRegistry; }
    catch { return undefined; }
  }
  async live2dStatus() {
    return this.live2d.status();
  }
  isModeAgent(agent) {
    if (!agent) return false;
    const presets = this.presetService();
    try {
      if (presets && typeof presets.presetForSession === 'function') {
        const recorded = presets.presetForSession(agent.session);
        if (recorded === MODE_PRESET) return true;
        if (recorded !== null && recorded !== undefined) return false;
      }
      return Boolean(presets && typeof presets.composedPreset === 'function' && presets.composedPreset(agent.ctx) === MODE_PRESET);
    } catch { return false; }
  }
  isModeSessionViaPreset(session) {
    const presets = this.presetService();
    try { return Boolean(presets && typeof presets.presetForSession === 'function' && presets.presetForSession(session) === MODE_PRESET); }
    catch { return false; }
  }
  isModeSession(session) {
    const sessionId = session && (session.id || (session.header && session.header.id));
    if (!sessionId) return false;
    if (this.isModeSessionViaPreset(session)) return true;
    let agent; try { agent = this.ctx.agents && this.ctx.agents.get(sessionId); } catch {}
    return Boolean(agent && this.isModeAgent(agent));
  }
  /** Stable identity: always returned for a Whale Voice Call agent, including mid-call. */
  identityPromptFor(agent) {
    return buildIdentityPrompt({ settings: this.state.settings });
  }
  memoryPromptFor(agent) {
    return buildMemoryPrompt({ memoryText: this.memoryCache.path === this.state.settings.memoryPath ? this.memoryCache.content : '' });
  }
  /** Mode-only rules; empty while a live call is running so only the rules section swaps. */
  modePromptFor(agent) {
    if (this.activeCall && this.activeCall.sessionId === agent.id) return '';
    let model = '';
    try { model = (agent.model && typeof agent.model.current === 'function' && agent.model.current() || {}).model || ''; } catch {}
    return buildTextModePrompt({ settings: this.state.settings, now: Date.now(), modelLabel: model, workspaceRoot: this.workspaceRootFor(agent) });
  }
  /** Current workspace directory for an agent, used as the read-only boundary in workspace mode. */
  workspaceRootFor(agent) {
    let wd = null;
    try { wd = typeof this.ctx.get === 'function' ? this.ctx.get('workingDirectory') : this.ctx.workingDirectory; } catch {}
    let fromService = '';
    try {
      if (wd && typeof wd.get === 'function' && agent && agent.session) {
        const current = wd.get(agent.session);
        if (typeof current === 'string' && current.trim()) fromService = current;
      }
    } catch {}
    if (fromService) return fromService;
    try {
      const headerCwd = agent && agent.session && ((agent.session.header && agent.session.header.cwd) || agent.session.cwd);
      if (typeof headerCwd === 'string' && headerCwd.trim()) return headerCwd;
    } catch {}
    try { if (wd && typeof wd.defaultDirectory === 'string' && wd.defaultDirectory.trim()) return wd.defaultDirectory; } catch {}
    return '';
  }
  fileAccessFor(agent) {
    const workspaceRoot = this.workspaceRootFor(agent);
    return { mode: this.state.settings.fileReadMode, folder: this.state.settings.fileReadFolder || '', workspaceRoot, cwd: workspaceRoot };
  }
  /** Build the companion system prompt. Kept separate so a call can freeze one snapshot. */
  buildCompanionPrompt(agent) {
    const parts = [this.identityPromptFor(agent), '', this.memoryPromptFor(agent)];
    const mode = this.modePromptFor(agent);
    if (mode) parts.push('', mode);
    return parts.join('\n');
  }
  /** One complete system-prompt section for this preset: it replaces DSH's generic agent/tool scaffolding. */
  companionPromptFor(agent) {
    const call = this.activeCall;
    // Memory updates during a call must not make DSH append another full ~3k-token system prompt every few turns.
    if (call && call.sessionId === agent.id && typeof call.frozenPrompt === 'string') return call.frozenPrompt;
    return this.buildCompanionPrompt(agent);
  }
  /** Whale Voice Call mode always runs with thinking disabled. */
  forceModeReasoning(agent) {
    if (!agent || agent.disposed) return false;
    let current = null;
    try { current = agent.model && typeof agent.model.current === 'function' ? agent.model.current() : null; } catch {}
    if (!current || typeof current.provider !== 'string' || typeof current.model !== 'string') return false;
    if (current.reasoningEffort === 'off') return false;
    try {
      if (typeof agent.model.select !== 'function') return false;
      agent.model.select({ ...current, reasoningEffort: 'off' });
      return true;
    } catch (error) { this.warn('could not fix Whale Voice Call reasoningEffort to off', error.message); return false; }
  }
  ensureModeAgent(agent) {
    if (!agent || agent.disposed) return;
    const existing = this.modeAgents.get(agent.id);
    if (existing && existing.agent === agent) return;
    if (existing) this.dropModeAgent(agent.id);
    if (!this.isModeAgent(agent)) return;
    const entry = { agent, disposePrompt: null, disposeReasoningGuard: null, disposeGuard: null, disposeRestrict: null, disposeListTool: null };
    try {
      const systemPrompt = agent.ctx && agent.ctx.systemPrompt;
      if (systemPrompt && typeof systemPrompt.section === 'function') {
        entry.disposePrompt = systemPrompt.section({ name: 'whale-voice-call:companion', order: 0, complete: true, text: () => this.companionPromptFor(agent) });
      }
    } catch (error) { this.warn('mode prompt could not be installed', error.message); }
    try {
      const tools = agent.ctx && agent.ctx.tools;
      if (tools) this.installModeTools(agent, entry, tools);
    } catch (error) { this.warn('mode tool guard could not be installed', error.message); }
    try {
      if (agent.ctx && typeof agent.ctx.on === 'function') {
        entry.disposeReasoningGuard = agent.ctx.on('agent/pre-step', (payload, next) => {
          const selection = payload && payload.modelSelection;
          if (selection && typeof selection === 'object' && selection.reasoningEffort !== 'off') {
            this.forceModeReasoning(agent);
            return { kind: 'reject' };
          }
          return next();
        }, { prepend: true });
      }
    } catch (error) { this.warn('mode reasoning guard could not be installed', error.message); }
    this.forceModeReasoning(agent);
    this.modeAgents.set(agent.id, entry);
  }
  /** Read-only directory listing tool registered only on a whale-mode agent scope. */
  buildListDirTool(agent) {
    const host = this;
    const signalOf = (exec) => exec && exec.signal;
    const checkAbort = (signal) => { if (!signal || !signal.aborted) return; if (typeof signal.throwIfAborted === 'function') signal.throwIfAborted(); const error = new Error('list_dir was aborted'); error.name = 'AbortError'; throw error; };
    const maxEntries = LIST_DIR_MAX_ENTRIES;
    return {
      name: LIST_DIR_TOOL,
      description: 'List file and directory names under a directory allowed by the current read-only file access setting. Returns names and types only; it never reads file contents and never modifies anything. Symlinks are listed but never followed.',
      parameters: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'Directory to list. Absolute path, or relative to the session working directory or workspace root. Defaults to the allowed workspace root, or to the allowed folder in folder mode.' },
          depth: { type: 'integer', description: 'Directory depth to list: 1 = direct children only (default), 2 = one nested level, 3 = two nested levels.' },
          includeHidden: { type: 'boolean', description: 'Include dotfiles and dot-directories. Defaults to false.' },
        },
        additionalProperties: false,
      },
      output: {
        schema: {
          type: 'object',
          properties: {
            path: { type: 'string' },
            entries: { type: 'array', items: { type: 'object', properties: { path: { type: 'string' }, type: { type: 'string', enum: ['file', 'directory', 'symlink', 'other'] } }, required: ['path', 'type'], additionalProperties: false } },
            truncated: { type: 'boolean' },
          },
          required: ['path', 'entries', 'truncated'],
          additionalProperties: false,
        },
        render: (_args, value) => {
          const lines = ['Directory: ' + value.path, 'Entries: ' + value.entries.length + (value.truncated ? ' (truncated at ' + maxEntries + ')' : '')];
          if (!value.entries.length) lines.push('(empty)');
          for (const entry of value.entries) lines.push((entry.type === 'directory' ? '[dir] ' : entry.type === 'file' ? '[file] ' : '[' + entry.type + '] ') + entry.path);
          if (value.truncated) lines.push('Output truncated at ' + maxEntries + ' entries; list a subdirectory to see more.');
          return [{ type: 'text', text: lines.join('\n') }];
        },
      },
      async execute(args, exec) {
        const raw = args && typeof args === 'object' && !Array.isArray(args) ? args : {};
        const signal = signalOf(exec);
        checkAbort(signal);
        if (raw.path !== undefined && typeof raw.path !== 'string') throw new Error('list_dir path must be a string.');
        if (raw.depth !== undefined && (!Number.isInteger(raw.depth) || raw.depth < 1 || raw.depth > 3)) throw new Error('list_dir depth must be an integer from 1 to 3.');
        if (raw.includeHidden !== undefined && typeof raw.includeHidden !== 'boolean') throw new Error('list_dir includeHidden must be a boolean.');
        const access = host.fileAccessFor(agent);
        const base = access.cwd || access.workspaceRoot || '';
        const defaultPath = access.mode === 'folder' ? (access.folder || base) : (access.workspaceRoot || base || access.folder || '');
        const requested = raw.path !== undefined && raw.path.trim() ? raw.path.trim() : defaultPath;
        if (!requested) throw new Error('list_dir needs a path because the allowed location is not configured.');
        const verdict = checkFileReadAccess({ mode: access.mode, folder: access.folder || '', workspaceRoot: access.workspaceRoot || '', filePath: requested, cwd: base });
        if (!verdict.allowed) throw new Error(verdict.message);
        const root = verdict.resolved;
        let stat; try { stat = await fs.stat(root); } catch (error) { throw new Error(error && error.code === 'ENOENT' ? 'Directory not found: ' + root : 'Could not open directory: ' + (error && error.message || error)); }
        if (!stat.isDirectory()) throw new Error('The path is not a directory: ' + root);
        const depth = raw.depth === undefined ? 1 : raw.depth;
        const includeHidden = raw.includeHidden === true;
        const entries = []; let truncated = false;
        const queue = [{ dir: root, level: 1 }];
        while (queue.length && !truncated) {
          const current = queue.shift();
          checkAbort(signal);
          let dirents;
          try { dirents = await fs.readdir(current.dir, { withFileTypes: true }); }
          catch (error) { if (current.level === 1) throw new Error('Could not list directory: ' + (error && error.message || error)); continue; }
          dirents.sort((a, b) => Number(b.isDirectory()) - Number(a.isDirectory()) || a.name.localeCompare(b.name));
          for (const dirent of dirents) {
            checkAbort(signal);
            if (!includeHidden && dirent.name.startsWith('.')) continue;
            if (entries.length >= maxEntries) { truncated = true; break; }
            const child = path.join(current.dir, dirent.name);
            const type = dirent.isDirectory() ? 'directory' : dirent.isFile() ? 'file' : dirent.isSymbolicLink() ? 'symlink' : 'other';
            entries.push({ path: path.relative(root, child).split(path.sep).join('/'), type });
            if (type === 'directory' && current.level < depth) {
              const childAccess = checkFileReadAccess({ mode: access.mode, folder: access.folder || '', workspaceRoot: access.workspaceRoot || '', filePath: child, cwd: base });
              if (childAccess.allowed) queue.push({ dir: child, level: current.level + 1 });
            }
          }
        }
        return { path: root, entries, truncated };
      },
    };
  }
  /** (Re)install the visible tool list and monotonic guard for a text-mode agent. */
  installModeTools(agent, entry, tools) {
    try { if (typeof entry.disposeRestrict === 'function') entry.disposeRestrict(); } catch {}
    try { if (typeof entry.disposeGuard === 'function') entry.disposeGuard(); } catch {}
    try { if (typeof entry.disposeListTool === 'function') entry.disposeListTool(); } catch {}
    entry.disposeRestrict = null; entry.disposeGuard = null; entry.disposeListTool = null;
    const names = visibleToolAllowList(name => { try { return Boolean(tools.getRegistration(name, agent)); } catch { return false; } }, { includeRead: fileReadAvailable(this.state.settings.fileReadMode) });
    if (typeof tools.restrict === 'function') {
      try { entry.disposeRestrict = tools.restrict({ allow: names }); } catch (error) { this.warn('mode tool restriction could not be installed', error.message); }
    }
    if (typeof tools.guard === 'function') {
      entry.disposeGuard = tools.guard((exec) => checkCallTool({ name: exec.name, args: exec.arguments, allowSearch: this.state.settings.allowSearch === true, fileAccess: this.fileAccessFor(agent) }));
    }
    if (fileReadAvailable(this.state.settings.fileReadMode) && typeof tools.register === 'function') {
      try { entry.disposeListTool = tools.register(this.buildListDirTool(agent)); } catch (error) { this.warn('list_dir tool could not be registered', error.message); }
    }
  }
  dropModeAgent(id) {
    const entry = this.modeAgents.get(id); if (!entry) return;
    this.modeAgents.delete(id);
    for (const key of ['disposePrompt', 'disposeReasoningGuard', 'disposeRestrict', 'disposeGuard', 'disposeListTool']) {
      const dispose = entry[key];
      try { if (typeof dispose === 'function') dispose(); else if (dispose && typeof dispose.dispose === 'function') dispose.dispose(); } catch (error) { this.warn('mode cleanup warning', error.message); }
    }
    this.modeTurns.delete(id);
  }
  disposeModeRuntime() {
    for (const dispose of this.modeEventDisposers) {
      try { if (typeof dispose === 'function') dispose(); else if (dispose && typeof dispose.dispose === 'function') dispose.dispose(); } catch {}
    }
    this.modeEventDisposers = [];
    for (const id of [...this.modeAgents.keys()]) this.dropModeAgent(id);
    this.modeTurns.clear();
  }
  installModeRuntime() {
    if (this.closed || this.modeEventDisposers.length) return;
    try {
      if (typeof this.ctx.on === 'function') {
        this.modeEventDisposers.push(this.ctx.on('agent/created', ({ agent }) => { this.ensureModeAgent(agent); }));
        this.modeEventDisposers.push(this.ctx.on('agent/disposed', ({ agent }) => { this.dropModeAgent(agent.id); }));
        this.modeEventDisposers.push(this.ctx.on('session/event', (session, event) => { this.onModeSessionEvent(session, event); }));
        try { this.modeEventDisposers.push(this.ctx.on('llm/stream', (options, next) => this.handleCallLlmStream(options, next))); } catch {}
        try { this.modeEventDisposers.push(this.ctx.on('llm/stream', (options, next) => this.handleStageMarkerStream(options, next))); } catch {}
      }
      const current = this.ctx.agents && typeof this.ctx.agents.list === 'function' ? this.ctx.agents.list() : [];
      for (const agent of current) this.ensureModeAgent(agent);
    } catch (error) { this.warn('mode runtime could not be installed', error.message); }
  }
  messageTextForFastPath(message) {
    try {
      const content = message && message.content;
      if (typeof content === 'string') return content;
      if (Array.isArray(content)) return content.map(block => block && block.type === 'text' ? String(block.text || '') : '').join('');
    } catch {}
    return '';
  }
  /**
   * Keep call requests cache-friendly: drop superseded complete system prompts, keep the latest call rules,
   * and only batch-trim when the conversation grows past the hard limit. The session log stays untouched.
   */
  handleCallLlmStream(options, next) {
    const call = this.activeCall;
    if (!call || !options || options.sessionId !== call.sessionId || !Array.isArray(options.messages)) return next();
    if (this._callContextRequests && this._callContextRequests.has(options)) return next();
    const messages = options.messages;
    let ruleIndex = -1;
    for (let i = messages.length - 1; i >= 0; i--) {
      const item = messages[i];
      if (item && item.role === 'user' && this.messageTextForFastPath(item).includes('LIVE VOICE CALL')) { ruleIndex = i; break; }
    }
    if (ruleIndex < 0) return next();
    // A complete replacement prompt supersedes earlier complete system prompts. Keeping all of them used to send
    // dozens of copies (~3k tokens each) after every memory update. Preserve developer instructions and other system notes.
    let lastCompleteSystem = -1;
    for (let i = 0; i < messages.length; i++) {
      const item = messages[i];
      if (item && item.role === 'system' && this.messageTextForFastPath(item).includes('complete system prompt replaces all earlier system-prompt sections')) lastCompleteSystem = i;
    }
    const nonSystem = [];
    for (let i = 0; i < messages.length; i++) {
      const item = messages[i];
      if (item && item.role !== 'system' && item.role !== 'developer') nonSystem.push(i);
    }
    // Sliding to the latest 50 messages on every turn changed the prompt prefix after 25 turns and made
    // DeepSeek cache hits collapse. Keep the full call (30 minutes is ~170 messages) and batch-trim rarely.
    const CALL_CONTEXT_HARD_LIMIT = 200;
    const CALL_CONTEXT_KEEP = 140;
    let keep = nonSystem;
    if (nonSystem.length > CALL_CONTEXT_HARD_LIMIT) {
      keep = nonSystem.slice(-CALL_CONTEXT_KEEP);
      if (!keep.includes(ruleIndex)) keep = [ruleIndex, ...nonSystem.slice(-(CALL_CONTEXT_KEEP - 1))];
    }
    const selected = new Set(keep);
    const slimMessages = [];
    for (let i = 0; i < messages.length; i++) {
      const item = messages[i];
      if (!item) continue;
      if (item.role === 'system') {
        if (lastCompleteSystem >= 0 && i !== lastCompleteSystem) {
          const text = this.messageTextForFastPath(item);
          if (text.includes('From this point onward') && (text.includes('system prompt') || text.includes('system-prompt'))) continue;
        }
        slimMessages.push(item);
        continue;
      }
      if (item.role === 'developer' || selected.has(i)) slimMessages.push(item);
    }
    const slim = Object.assign({}, options, { messages: slimMessages });
    if (!this._callContextRequests) this._callContextRequests = new WeakSet();
    this._callContextRequests.add(slim);
    const stream = this.ctx.llm.stream(slim); const self = this;
    return (async function* () {
      for await (const chunk of stream) {
        if (chunk && chunk.type === 'text-delta' && typeof chunk.text === 'string' && chunk.text.length) {
          const active = self.activeCall;
          if (active && active.id === call.id) {
            if (!active.generation) active.generation = { llmChars: 0, ttsBytes: 0, ttsExpectedBytes: 0, updatedAt: Date.now() };
            active.generation.llmChars += chunk.text.length; active.generation.updatedAt = Date.now();
          }
        }
        yield chunk;
      }
    })();
  }
  /** Strip legacy hidden stage markers from whale-mode reply streams before they reach the session UI or storage. */
  handleStageMarkerStream(options, next) {
    if (!options || !Array.isArray(options.messages)) return next();
    if (options.purpose !== undefined) return next();
    const isWhalePrompt = (text) => typeof text === 'string' && (text.includes('WHALE VOICE CALL — WHO YOU ARE') || text.includes('WHALE VOICE CALL — STABLE IDENTITY'));
    let isWhale = isWhalePrompt(options.system);
    if (!isWhale) for (const item of options.messages) {
      if (!item || typeof item !== 'object') continue;
      if (isWhalePrompt(this.messageTextForFastPath(item))) { isWhale = true; break; }
    }
    if (!isWhale) return next();
    const stream = next();
    if (!stream || typeof stream[Symbol.asyncIterator] !== 'function') return stream;
    return this.filterStageMarkerStream(stream);
  }
  filterStageMarkerStream(stream) {
    return (async function* filterStageMarkerChunks() {
      const filters = new Map();
      for await (const chunk of stream) {
        if (chunk && chunk.type === 'text-delta' && typeof chunk.text === 'string') {
          const index = Number.isInteger(chunk.index) ? chunk.index : 0;
          let filter = filters.get(index); if (!filter) { filter = createStageMarkerFilter(); filters.set(index, filter); }
          const out = filter.push(chunk.text);
          if (out) yield Object.assign({}, chunk, { text: out });
          continue;
        }
        if (chunk && chunk.type === 'block-end' && chunk.block && chunk.block.type === 'text' && typeof chunk.block.text === 'string') {
          const index = Number.isInteger(chunk.index) ? chunk.index : 0;
          const filter = filters.get(index); if (filter) { const leftover = filter.finish(); filters.delete(index); if (leftover) yield { type: 'text-delta', index, text: leftover }; }
          yield Object.assign({}, chunk, { block: Object.assign({}, chunk.block, { text: stripStageMarkers(chunk.block.text) }) });
          continue;
        }
        yield chunk;
      }
      for (const [index, filter] of filters) {
        const leftover = filter.finish(); if (leftover) yield { type: 'text-delta', index, text: leftover };
      }
    })();
  }
  recordDialogue(sessionId, role, text, at, model) {
    const clean = String(text ?? '').trim(); if (!clean) return null;
    const entry = { id: newId('dlg'), sessionId, role: role === 'assistant' ? 'assistant' : 'user', text: clean, at: Number(at) || Date.now(), model: model ? { provider: String(model.provider || ''), model: String(model.model || '') } : null };
    if (!Array.isArray(this.state.dialogues)) this.state.dialogues = [];
    this.state.dialogues.push(entry);
    if (this.state.dialogues.length > 6000) this.state.dialogues = this.state.dialogues.slice(-6000);
    return entry;
  }
  onModeSessionEvent(session, event) {
    if (!session || !event) return;
    const sessionId = session.id || (session.header && session.header.id);
    if (!sessionId) return;
    if (event.type === 'agent-preset/selected') {
      let agent; try { agent = this.ctx.agents && this.ctx.agents.get(sessionId); } catch {}
      if (event.data && event.data.agentPreset === MODE_PRESET) { if (agent) this.ensureModeAgent(agent); }
      else this.dropModeAgent(sessionId);
      return;
    }
    if (event.type === 'model/selection') {
      if (this.isModeSession(session) && this.modeAgents.has(sessionId)) {
        let agent; try { agent = this.ctx.agents && this.ctx.agents.get(sessionId); } catch {}
        if (agent) queueMicrotask(() => { try { this.forceModeReasoning(agent); } catch (error) { this.warn('mode reasoning correction failed', error.message); } });
      }
      return;
    }
    const rawTime = Number(event.time);
    const eventTime = Number.isFinite(rawTime) && rawTime > 100000000000 ? rawTime : Date.now();
    if (event.type === 'user/message') {
      const message = event.data || {};
      const kind = message.source && message.source.kind;
      if (kind === 'user') this.cancelPostCallFollowup('user-message', sessionId);
      const pendingJob = this.postCallFollowup;
      if (pendingJob && pendingJob.sessionId === sessionId && message.id && pendingJob.messageId === message.id) pendingJob.consumed = true;
    }
    if (!['turn/start', 'user/message', 'assistant/message', 'turn/end'].includes(event.type)) return;
    if (!this.isModeSession(session)) { this.modeTurns.delete(sessionId); return; }
    if (event.type === 'turn/start') {
      this.modeTurns.set(sessionId, { turn: event.data && event.data.turn, userTexts: [], assistantTexts: [], model: null, followupTurn: false });
      return;
    }
    const state = this.modeTurns.get(sessionId);
    if (!state) return;
    if (event.type === 'user/message') {
      const message = event.data || {};
      if (message.source && message.source.kind !== 'user') {
        if (message.source.kind === 'whale-voice-call' && message.source.event === 'post-call-followup') state.followupTurn = true;
        return;
      }
      const text = messageText(message);
      if (text) state.userTexts.push({ text, at: eventTime });
      return;
    }
    if (event.type === 'assistant/message') {
      if (!event.data || (event.data.turn !== undefined && event.data.turn !== state.turn)) return;
      const message = event.data.message || {};
      const text = messageText(message);
      if (text) {
        state.assistantTexts.push({ text, at: eventTime });
        const source = message.source;
        if (source && typeof source.provider === 'string' && typeof source.model === 'string') state.model = { provider: source.provider, model: source.model };
      }
      return;
    }
    if (event.type === 'turn/end') {
      if (event.data && event.data.turn !== undefined && event.data.turn !== state.turn) { this.modeTurns.delete(sessionId); return; }
      this.modeTurns.delete(sessionId);
      const job = this.postCallFollowup;
      const jobDone = Boolean(job && job.sessionId === sessionId && job.consumed);
      if (jobDone && !job.finished) job.finished = true;
      const clearJob = () => { if (jobDone && this.postCallFollowup === job) this.postCallFollowup = null; };
      if (!event.data || !event.data.reason || event.data.reason.kind !== 'completed') { clearJob(); return; }
      if (this.activeCall && this.activeCall.sessionId === sessionId) { clearJob(); return; }
      let model = state.model;
      if (!model) {
        try { const agent = this.ctx.agents && this.ctx.agents.get(sessionId); const selected = agent && agent.model && typeof agent.model.current === 'function' ? agent.model.current() : null; if (selected) model = { provider: selected.provider, model: selected.model }; } catch {}
      }
      const entryModel = model ? { provider: model.provider, model: model.model } : null;
      const realUser = state.userTexts.length > 0;
      if (realUser || state.followupTurn) {
        let changed = false;
        for (const item of state.userTexts) { if (this.recordDialogue(sessionId, 'user', item.text, item.at, entryModel)) changed = true; }
        for (const item of state.assistantTexts) { if (this.recordDialogue(sessionId, 'assistant', item.text, item.at, entryModel)) changed = true; }
        if (changed) {
          this.persistState().catch(error => this.warn('state write after dialogue failed', error.message));
          if (!this.options.disableScheduler) setImmediate(() => { this.generateDueCards(Date.now(), 'dialogue-end').catch(error => this.warn('post-dialogue card refresh failed', error.message)); });
        }
      }
      if (!state.userTexts.length || !state.assistantTexts.length) { clearJob(); return; }
      if (!model) { clearJob(); return; }
      const target = { id: 'mode:' + sessionId, model, lastMemoryUpdate: null };
      const userText = state.userTexts.map(item => item.text).join('\n');
      const assistantText = state.assistantTexts.map(item => item.text).join('\n');
      this.memoryQueue.run(() => this.updateMemoryFromTurn(target, userText, assistantText)).catch(error => this.warn('mode memory update failed', error.message));
      clearJob();
    }
  }
  isAgentIdle(agent) {
    if (!agent) return false;
    if (agent.status && agent.status !== 'idle') return false;
    try { if (this.ctx.agents && typeof this.ctx.agents.turnBoundaryOf === 'function' && this.ctx.agents.turnBoundaryOf(agent.session).openTurnStartSeq !== null) return false; } catch {}
    try { const inbox = agent.inbox; if (inbox && ((inbox.nextTurn && inbox.nextTurn.length) || (inbox.nextStep && inbox.nextStep.length))) return false; } catch {}
    return true;
  }
  async ensureSessionMode(sessionId) {
    const presets = this.presetService();
    if (!presets || typeof presets.select !== 'function' || !this.ctx.sessionController || typeof this.ctx.sessionController.resolveAgent !== 'function') return null;
    const resolved = await this.ctx.sessionController.resolveAgent(sessionId);
    if (resolved.error) throw new AppError('SESSION_RESUME_FAILED', '无法打开所选会话：' + (resolved.error.message || '未知原因'));
    const agent = resolved.agent;
    const recorded = typeof presets.presetForSession === 'function' ? presets.presetForSession(agent.session) : null;
    if (recorded === MODE_PRESET) { this.ensureModeAgent(agent); return agent; }
    if (recorded === null) {
      try { if (typeof presets.composedPreset === 'function' && presets.composedPreset(agent.ctx) === MODE_PRESET) { this.ensureModeAgent(agent); return agent; } } catch {}
    }
    try {
      await presets.select(agent, MODE_PRESET);
      this.ensureModeAgent(agent);
      return agent;
    } catch (error) {
      const code = error && error.code;
      const locked = code === 'agent-preset/locked' || /already started|agent-preset\/locked/i.test(String(error && error.message || error));
      if (!locked) {
        if (code === 'agent-preset/not-found') throw new AppError('PRESET_NOT_FOUND', '“鲸语来电”预设还没有加载成功，请重新启用插件或重启 DSH 后再试。');
        throw new AppError('PRESET_SWITCH_FAILED', '切换“鲸语来电”预设失败：' + (error && error.message || String(error)));
      }
      if (this.activeCall && this.activeCall.sessionId === sessionId) throw new AppError('CALL_ACTIVE', '通话中不能切换会话模式，请先挂断。');
      if (!this.isAgentIdle(agent)) throw new AppError('SESSION_BUSY', '这个会话正在运行，请等它空闲后再保存并切换模式。');
      if (typeof presets.recompose !== 'function') throw new AppError('PRESET_LOCKED', '这个会话已经开始过对话，当前 DSH 不允许中途切换预设，也不能调用强制切换接口。请点“新建会话”创建鲸语来电会话。');
      try {
        await presets.recompose(agent.ctx, MODE_PRESET);
        agent.session.append('agent-preset/selected', { agentPreset: MODE_PRESET });
      } catch (forceError) {
        try { if (recorded) await presets.recompose(agent.ctx, recorded); } catch {}
        throw new AppError('PRESET_SWITCH_FAILED', '无法把已开始的会话切换到“鲸语来电”：' + (forceError && forceError.message || String(forceError)) + '。请点“新建会话”。');
      }
      this.ensureModeAgent(agent);
      return agent;
    }
  }
  /**
   * Restore one started Whale Voice Call session to another available mode, remove our reasoning/tool/prompt lock,
   * and reset the reasoning level to the highest level the model supports (Max for DeepSeek).
   */
  async restoreMode(payload = {}) {
    await this.ready;
    const sessionId = String(payload.sessionId || '').trim();
    const targetPresetRaw = String(payload.agentPreset || '').trim();
    if (!sessionId) throw new AppError('NO_SESSION', '请选择要恢复的鲸语来电会话。');
    if (!targetPresetRaw) throw new AppError('NO_TARGET_PRESET', '请选择要恢复到的会话模式。');
    if (this.activeCall && this.activeCall.sessionId === sessionId) throw new AppError('CALL_ACTIVE', '这个会话正在通话中，请先挂断后再恢复模式。');
    const presets = this.presetService();
    if (!presets || typeof presets.select !== 'function' || !this.ctx.sessionController || typeof this.ctx.sessionController.resolveAgent !== 'function') {
      throw new AppError('PRESET_UNAVAILABLE', '当前 DSH 没有提供会话模式服务，无法恢复模式。');
    }
    let rows = [];
    if (typeof presets.list === 'function') {
      try { rows = await presets.list(); } catch (error) { throw new AppError('PRESET_LIST_FAILED', '读取可用会话模式失败：' + (error && error.message || String(error))); }
    }
    const targetRow = (Array.isArray(rows) ? rows : []).find(row => row && row.id === targetPresetRaw);
    if (!targetRow) throw new AppError('PRESET_NOT_FOUND', '要恢复到的模式不存在或还没有加载：“' + targetPresetRaw + '”。');
    if (targetRow.broken) throw new AppError('PRESET_BROKEN', '要恢复到的模式加载失败，暂时不能切换：' + targetRow.broken);
    const targetPreset = targetRow.id;
    if (targetPreset === MODE_PRESET) throw new AppError('SAME_PRESET', '请选择鲸语来电以外的会话模式进行恢复。');
    let resolved;
    try { resolved = await this.ctx.sessionController.resolveAgent(sessionId); }
    catch (error) { throw new AppError('SESSION_RESUME_FAILED', '无法打开所选会话：' + (error && error.message || '未知原因')); }
    if (!resolved || resolved.error) throw new AppError('SESSION_RESUME_FAILED', '无法打开所选会话：' + (resolved && resolved.error && (resolved.error.message || resolved.error) || '未知原因'));
    const agent = resolved.agent;
    if (!agent) throw new AppError('SESSION_RESUME_FAILED', '无法打开所选会话。');
    if (!this.isAgentIdle(agent)) throw new AppError('SESSION_BUSY', '这个会话正在运行，请等它空闲后再恢复模式。');
    const recorded = typeof presets.presetForSession === 'function' ? presets.presetForSession(agent.session) : null;
    let composed = null; try { if (typeof presets.composedPreset === 'function') composed = presets.composedPreset(agent.ctx); } catch {}
    if (recorded !== MODE_PRESET && composed !== MODE_PRESET) throw new AppError('NOT_MODE_SESSION', '这个会话当前不是鲸语来电模式，无需恢复。');
    const previous = recorded === MODE_PRESET ? MODE_PRESET : (composed || recorded || '');
    if (this.postCallFollowup && this.postCallFollowup.sessionId === sessionId) this.cancelPostCallFollowup('mode-restore', sessionId);
    const hadModeAgent = this.modeAgents.has(sessionId);
    let finalPreset = targetPreset; let via = ''; let switched = false;
    try {
      finalPreset = await presets.select(agent, targetPreset);
      switched = true; via = 'select';
    } catch (error) {
      const code = error && error.code;
      const locked = code === 'agent-preset/locked' || /already started|agent-preset\/locked/i.test(String(error && error.message || error));
      if (!locked) {
        if (code === 'agent-preset/not-found') throw new AppError('PRESET_NOT_FOUND', '要恢复到的模式不存在或还没有加载：“' + targetPreset + '”。');
        throw new AppError('PRESET_SWITCH_FAILED', '恢复模式失败：' + (error && error.message || String(error)));
      }
      try {
        // DSH locks select() once a session has started. Rebind the live Agent to the target preset revision directly,
        // mirroring select()'s post-mount work (tools/change + recorded agent-preset/selected event).
        if (typeof presets.mount === 'function') {
          const mounted = await presets.mount(agent.ctx, targetPreset);
          if (mounted && typeof mounted.id === 'string' && mounted.id) finalPreset = mounted.id;
          via = 'mount';
        } else if (typeof presets.recompose === 'function') {
          const recomposed = await presets.recompose(agent.ctx, targetPreset);
          if (recomposed && typeof recomposed === 'object' && typeof recomposed.id === 'string') finalPreset = recomposed.id;
          else if (typeof recomposed === 'string' && recomposed) finalPreset = recomposed;
          via = 'recompose';
        } else {
          throw new Error('当前 DSH 没有提供已开始会话的预设切换接口');
        }
        // Remove our runtime before writing the selected preset so no queued model/selection event re-locks reasoning.
        this.dropModeAgent(sessionId);
        try { if (typeof this.ctx.emit === 'function') this.ctx.emit('tools/change'); } catch (error) { this.warn('tools/change after mode restore failed', error.message); }
        agent.session.append('agent-preset/selected', { agentPreset: finalPreset });
        switched = true;
      } catch (forceError) {
        try {
          if (typeof presets.mount === 'function' && composed && composed !== finalPreset) await presets.mount(agent.ctx, composed);
          else if (typeof presets.recompose === 'function' && composed) await presets.recompose(agent.ctx, composed);
        } catch (rollbackError) { this.warn('mode preset rollback failed', rollbackError.message); }
        if (hadModeAgent) { try { this.ensureModeAgent(agent); } catch {} }
        throw new AppError('PRESET_SWITCH_FAILED', '恢复模式失败：' + (forceError && forceError.message || String(forceError)));
      }
    }
    if (!switched) throw new AppError('PRESET_SWITCH_FAILED', '恢复模式失败。');
    // Always retire our mode prompt, tool restrictions and reasoning guard for this session.
    this.dropModeAgent(sessionId);
    let effort = ''; let current = null;
    try { current = agent.model && typeof agent.model.current === 'function' ? agent.model.current() : null; } catch (error) { this.warn('could not read session model after mode restore', error.message); }
    if (current && typeof current.provider === 'string' && typeof current.model === 'string') {
      effort = await this.reasoningEffortForRestore(current.provider, current.model, current.reasoningEffort);
      try {
        if (agent.model && typeof agent.model.select === 'function') {
          const next = { provider: current.provider, model: current.model };
          if (effort) next.reasoningEffort = effort;
          agent.model.select(next);
        }
      } catch (error) { this.warn('could not reset the reasoning level after restoring mode', error.message); }
    }
    if (this.postCallFollowup && this.postCallFollowup.sessionId === sessionId) this.cancelPostCallFollowup('mode-restore', sessionId);
    return { ok: true, sessionId, fromPreset: previous || MODE_PRESET, preset: finalPreset, reasoningEffort: effort, reasoningUnlocked: true, via };
  }
  speechStatus() {
    try {
      const snap = this.ctx.speechToText.snapshot();
      const p = snap.providers.find(item => item.id === STT_PROVIDER) || snap.providers[0];
      if (!p) return { ready: false, provider: STT_PROVIDER, name: 'SenseVoice', location: 'host-local', phase: 'missing', languages: [], message: '没有找到本地语音识别服务', preparation: { phase: 'missing', steps: [] }, downloadSources: [] };
      const preparation = publicPreparation(p.preparation);
      const phase = preparation.phase;
      return { ready: ['ready', 'standby', 'waking'].includes(phase), provider: p.id, name: p.name || 'SenseVoice', location: p.location, phase, languages: [...(p.languages || [])], message: phase === 'failed' ? (preparation.message || '本地识别服务准备失败') : '', preparation, downloadSources: [...(p.downloadSources || [])], setupEstimate: p.setupEstimate || null };
    } catch (error) { return { ready: false, provider: STT_PROVIDER, name: 'SenseVoice', phase: 'failed', languages: [], message: '读取本地语音识别状态失败', preparation: { phase: 'failed', steps: [], message: '读取本地语音识别状态失败' }, downloadSources: [] }; }
  }
  ttsStatus() {
    try {
      const snap = this.ctx.textToSpeech.snapshot();
      const p = snap.providers.find(item => item.id === TTS_PROVIDER) || snap.providers.find(item => item.id === snap.selected) || snap.providers[0];
      if (!p) return { ready: false, phase: 'missing', message: '没有找到 DeepSeek 云端语音合成服务' };
      const phase = p.availability?.phase || 'ready';
      return { ready: phase === 'ready', provider: p.id, phase, reason: p.availability?.reason || '', message: phase === 'failed' ? (p.availability?.message || '合成服务不可用') : '', voices: [...(p.voices || [])], voice: p.voice, sampleRate: p.audio?.sampleRate || 24000, maxCharacters: p.maxCharacters || 5000 };
    } catch (error) { return { ready: false, phase: 'failed', message: error.message }; }
  }

  async inspectSession(sessionId) {
    const id = String(sessionId || '').trim();
    if (!id) throw new AppError('NO_SESSION', '请先在设置里选定一个通话会话。');
    let obs;
    try { obs = await this.ctx.sessionQuery.observeSession(id); }
    catch (error) { if (error && (error.code === 'SESSION_QUERY_SESSION_NOT_FOUND' || /not found/i.test(String(error.message)))) throw new AppError('SESSION_NOT_FOUND', '所选会话不存在或已经无法读取。'); throw new AppError('SESSION_READ_FAILED', '读取所选会话失败：' + (error.message || String(error))); }
    try {
      const header = obs.header || {};
      if (header.origin === 'subagent' || header.origin === 'side') throw new AppError('SESSION_NOT_ALLOWED', '请选择一个普通对话会话，不要选子代理或旁支会话。');
      const values = obs.projections?.values || {};
      const fallback = typeof this.ctx.agentDefaultModel?.currentSelection === 'function' ? this.ctx.agentDefaultModel.currentSelection() : null;
      const model = modelFromProjection(values.modelSelection) || (fallback && modelFromProjection(fallback)) || null;
      return { id, title: titleFromProjection(values.title) || '未命名会话', model, modelIsDefault: !modelFromProjection(values.modelSelection), preset: typeof values.agentPreset === 'string' ? values.agentPreset : (header.agentPreset || ''), presetSelectable: values.agentPresetSelectable !== false, origin: header.origin, live: false, running: false };
    } finally { disposeLease(obs); }
  }
  async listSessionsForUi() {
    let base = [];
    try {
      const response = await this.ctx.sessionController.list({}, AbortSignal.timeout(15000));
      base = (response.items || []).filter(item => item.origin !== 'subagent' && item.origin !== 'side').sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).slice(0, 80).map(item => ({ id: item.sessionId, updatedAt: item.updatedAt || 0, summary: item }));
    } catch (error) {
      this.warn('sessionController.list failed; trying sessionQuery', error.message);
      try {
        const records = await this.ctx.sessionQuery.listSessions();
        base = records.filter(record => record.header.origin !== 'subagent' && record.header.origin !== 'side').sort((a, b) => (b.header.createdAt || 0) - (a.header.createdAt || 0)).slice(0, 80).map(record => ({ id: record.header.id, updatedAt: record.header.createdAt || 0, summary: null }));
      } catch (fallbackError) { throw new AppError('SESSION_LIST_FAILED', '读取会话列表失败：' + fallbackError.message); }
    }
    const detailed = await mapLimit(base, 4, async entry => {
      try { const info = await this.inspectSession(entry.id); const summary = entry.summary; return { ...info, updatedAt: Math.max(entry.updatedAt || 0, info.updatedAt || 0), live: summary ? Boolean(summary.agentAvailable) : info.live, running: summary ? Boolean(summary.running) : info.running }; }
      catch { return null; }
    });
    return detailed.filter(Boolean).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  }

  pocketSettings() {
    try { const raw = JSON.parse(readFileSync(path.join(this.dshHome, 'dsh-pocket', 'settings.json'), 'utf8')); return raw && typeof raw === 'object' ? raw : {}; } catch { return {}; }
  }
  dshPocketAccessInfo() {
    const settings = this.pocketSettings();
    const lanEnabled = settings.lanEnabled !== false;
    const lanAuthEnabled = settings.lanAuthEnabled !== false;
    const tunnelMode = settings.tunnelMode === 'named' ? 'named' : 'quick';
    const tunnelHostname = typeof settings.tunnelHostname === 'string' ? settings.tunnelHostname : '';
    let tunnelAuto = false;
    try { readFileSync(path.join(this.dshHome, 'dsh-pocket', 'tunnel-auto.json'), 'utf8'); tunnelAuto = true; } catch {}
    const publicUrl = tunnelAuto && tunnelMode === 'named' && tunnelHostname ? 'https://' + tunnelHostname : '';
    return { lanEnabled, lanAuthEnabled, tunnelMode, tunnelHostname, publicEnabled: tunnelAuto, publicUrl };
  }
  phoneAccessStatus() {
    const downloadUrl = 'https://github.com/shaobeichen/dsh-pocket/releases/latest';
    const httpsUrl = this.phoneHttpsUrl || '';
    const port = this.pocketPort();
    const ip = this.phoneLanIp();
    const lanUrl = ip ? `http://${ip}:${port}` : '';
    const access = this.dshPocketAccessInfo();
    const candidates = [];
    if (this.profileDir) candidates.push(this.profileDir);
    else {
      const profilesRoot = path.join(this.dshHome, 'profiles');
      try { for (const name of readdirSync(profilesRoot)) candidates.push(path.join(profilesRoot, name)); } catch {}
    }
    for (const dir of candidates) {
      try {
        const pkg = JSON.parse(readFileSync(path.join(dir, 'node_modules', 'dsh-pocket', 'package.json'), 'utf8'));
        if (pkg && pkg.name === 'dsh-pocket') return { installed: true, version: String(pkg.version || ''), downloadUrl, httpsUrl, lanUrl, port, ...access };
      } catch {}
    }
    return { installed: false, version: '', downloadUrl, httpsUrl, lanUrl, port, ...access };
  }
  phoneLanIp() {
    const scored = [];
    for (const [name, addresses] of Object.entries(os.networkInterfaces())) {
      for (const address of addresses || []) {
        if (!address || address.family !== 'IPv4' || address.internal || !address.address) continue;
        const ip = address.address; if (!/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip)) continue;
        let score = /^192\.168\./.test(ip) ? 2 : 1;
        if (/^(en\d+|eth\d+|enp\d|eno\d|ens\d|wl|bond)|wi-?fi|wlan|wireless|以太|ethernet/i.test(name)) score += 3;
        if (/^(docker|br-|veth|virbr|tun\d|tap\d|utun|wg\d|ppp|zt|tailscale)|radmin|virtual|vethernet|docker|wsl|tailscale|zerotier|loopback|meta|vmware|vbox|bridge/i.test(name)) score -= 5;
        scored.push({ ip, score });
      }
    }
    scored.sort((a, b) => b.score - a.score); return scored.length ? scored[0].ip : '';
  }
  pocketPort() {
    const configured = Number(this.options.pocketPort);
    if (Number.isInteger(configured) && configured >= 1 && configured <= 65535) return configured;
    try {
      const settings = JSON.parse(readFileSync(path.join(this.dshHome, 'dsh-pocket', 'settings.json'), 'utf8'));
      const port = Number(settings && settings.proxyPort);
      if (Number.isInteger(port) && port >= 1 && port <= 65535) return port;
    } catch {}
    return 3081;
  }
  async ensurePhoneCertificate(ip) {
    const metaFile = path.join(this.dataDir, 'phone-access-https.json');
    const legacyPfxFile = path.join(this.dataDir, 'phone-access-https.pfx');
    let meta = null;
    try { meta = JSON.parse(await fs.readFile(metaFile, 'utf8')); } catch {}
    if (meta && meta.ip === ip && Number(meta.createdAt) > Date.now() - 330 * 86400000) {
      if (meta.passphrase) {
        try { const stats = await fs.stat(legacyPfxFile); if (stats.size > 0) return { ...meta, pfxFile: legacyPfxFile }; } catch {}
      } else {
        const keyFile = path.join(this.dataDir, path.basename(String(meta.keyFile || 'phone-access-https.key')));
        const certFile = path.join(this.dataDir, path.basename(String(meta.certFile || 'phone-access-https.crt')));
        try {
          const keyPem = await fs.readFile(keyFile, 'utf8');
          const certPem = await fs.readFile(certFile, 'utf8');
          if (validateLocalCertificate({ certPem, keyPem, ip })) return { ...meta, keyFile, certFile };
        } catch {}
      }
    }
    await ensureDir(this.dataDir);
    const generated = createSelfSignedCertificate(ip);
    const keyFile = path.join(this.dataDir, 'phone-access-https.key');
    const certFile = path.join(this.dataDir, 'phone-access-https.crt');
    await writeTextAtomic(keyFile, generated.keyPem);
    try { await fs.chmod(keyFile, 0o600); } catch {}
    await writeTextAtomic(certFile, generated.certPem);
    const next = { ip, createdAt: generated.createdAt, keyFile: path.basename(keyFile), certFile: path.basename(certFile) };
    await writeJsonAtomic(metaFile, next);
    try { await fs.rm(legacyPfxFile, { force: true }); } catch {}
    return { ...next, keyFile, certFile };
  }
  async startPhoneHttpsPortal() {
    if (!this.options.enablePhoneHttps) return '';
    if (this.phoneHttpsServer) return this.phoneHttpsUrl;
    if (!this.phoneAccessStatus().installed) return '';
    const ip = this.phoneLanIp(); if (!ip) return '';
    let cert; try { cert = await this.ensurePhoneCertificate(ip); } catch (error) { this.warn('phone HTTPS certificate unavailable:', error.message); return ''; }
    let secureOptions;
    try {
      secureOptions = cert.pfxFile
        ? { pfx: await fs.readFile(cert.pfxFile), passphrase: cert.passphrase }
        : { key: await fs.readFile(cert.keyFile), cert: await fs.readFile(cert.certFile) };
    } catch (error) { this.warn('phone HTTPS certificate unreadable:', error.message); return ''; }
    const startPort = Number(this.options.phoneHttpsPort) || 3443; const pocketPort = this.pocketPort();
    for (let port = startPort; port < startPort + 12; port++) {
      const server = tls.createServer(secureOptions, (tlsSocket) => {
        const upstream = net.connect(pocketPort, '127.0.0.1');
        upstream.on('error', () => { try { tlsSocket.destroy(); } catch {} });
        tlsSocket.on('error', () => { try { upstream.destroy(); } catch {} });
        tlsSocket.pipe(upstream); upstream.pipe(tlsSocket);
      });
      server.on('tlsClientError', () => {});
      try {
        await new Promise((resolve, reject) => { const onError = error => { server.off('listening', onListening); reject(error); }; const onListening = () => { server.off('error', onError); resolve(); }; server.once('error', onError); server.once('listening', onListening); server.listen(port, ip); });
        server.on('error', error => this.warn('phone HTTPS portal error:', error.message));
        this.phoneHttpsServer = server; this.phoneHttpsUrl = `https://${ip}:${port}`;
        this.warn('phone HTTPS portal ready at', this.phoneHttpsUrl);
        return this.phoneHttpsUrl;
      } catch (error) { try { server.close(); } catch {} if (!error || error.code !== 'EADDRINUSE') { this.warn('phone HTTPS portal failed:', error && error.message || error); break; } }
    }
    return '';
  }
  async installPhoneAccess() {
    await this.ready;
    const current = this.phoneAccessStatus();
    if (current.installed) return { ...current, alreadyInstalled: true };
    let pm = null; try { pm = typeof this.ctx.get === 'function' ? this.ctx.get('pluginManager') : this.ctx.pluginManager; } catch {}
    if (!pm || typeof pm.installBundle !== 'function') return { ...current, fallbackUrl: current.downloadUrl };
    let result;
    try { result = await pm.installBundle('dsh-pocket@latest', { enabled: true }); }
    catch (error) { throw new AppError('PHONE_ACCESS_INSTALL_FAILED', '下载 dsh-pocket 失败：' + (error && error.message || String(error))); }
    if (result && result.application === 'failed') throw new AppError('PHONE_ACCESS_INSTALL_FAILED', '下载 dsh-pocket 失败：' + (result.error && result.error.message || '插件安装失败'));
    const status = this.phoneAccessStatus();
    if (this.options.enablePhoneHttps && !this.phoneHttpsServer) { this.phoneHttpsPromise = this.startPhoneHttpsPortal().catch(() => ''); try { await this.phoneHttpsPromise; } catch {} }
    const latest = this.phoneAccessStatus();
    return { ...latest, application: result && result.application || '', restartRequired: Boolean(result && result.application === 'restart-required') };
  }
  chatOptimizeStatus() {
    const candidates = [];
    if (this.profileDir) candidates.push(this.profileDir);
    else {
      const profilesRoot = path.join(this.dshHome, 'profiles');
      try { for (const name of readdirSync(profilesRoot)) candidates.push(path.join(profilesRoot, name)); } catch {}
    }
    for (const dir of candidates) {
      for (const name of [PURGE_PACKAGE, 'dsh-purge']) {
        try {
          const pkg = JSON.parse(readFileSync(path.join(dir, 'node_modules', name, 'package.json'), 'utf8'));
          if (pkg && typeof pkg.name === 'string' && /^dsh-purge(?:-community)?$/.test(pkg.name)) return { installed: true, version: String(pkg.version || ''), packageName: pkg.name, job: this.publicPurgeJob() };
        } catch {}
      }
    }
    return { installed: false, version: '', packageName: '', job: this.publicPurgeJob() };
  }
  publicPurgeJob(job = this.purgeJob) {
    if (!job) return null;
    return { id: job.id, phase: job.phase, version: job.version || '', source: job.source || '', url: job.url || '', installedVersion: job.installedVersion || '', restartRequired: job.restartRequired === true, active: ['resolving', 'downloading', 'installing'].includes(job.phase), startedAt: job.startedAt, updatedAt: job.updatedAt || job.startedAt, finishedAt: job.finishedAt || null, error: job.error || '' };
  }
  setPurgeJobPhase(job, phase) { if (!job || ['success', 'failure'].includes(job.phase)) return; job.phase = phase; job.updatedAt = Date.now(); }
  finishPurgeJob(job, phase, fields = {}) {
    if (!job || this.closed) return;
    job.phase = phase; job.finishedAt = Date.now(); job.updatedAt = job.finishedAt;
    if (fields.error !== undefined) job.error = fields.error;
    if (fields.installedVersion !== undefined) job.installedVersion = fields.installedVersion;
    if (fields.restartRequired !== undefined) job.restartRequired = fields.restartRequired === true;
  }
  async probePurgeUrl(url, { headers = {}, timeoutMs = 3000 } = {}) {
    const fetchImpl = this.options.fetchImpl || globalThis.fetch;
    if (typeof fetchImpl !== 'function') return { ok: false, latencyMs: 0, size: 0 };
    const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), Math.max(100, timeoutMs)); if (timer && typeof timer.unref === 'function') timer.unref();
    const started = Date.now();
    try {
      const res = await fetchImpl(url, { method: 'HEAD', headers: { 'user-agent': 'Mozilla/5.0 (compatible; whale-voice-call)', ...headers }, redirect: 'follow', signal: controller.signal });
      let size = 0;
      try { const raw = res && res.headers && typeof res.headers.get === 'function' ? res.headers.get('content-length') : ''; if (raw) size = Number(raw) || 0; } catch {}
      return { ok: Boolean(res && res.ok), latencyMs: Date.now() - started, size };
    } catch { return { ok: false, latencyMs: Date.now() - started, size: 0 }; } finally { clearTimeout(timer); }
  }
  async downloadPurgeBytes(url, { headers = {}, timeoutMs = 45000 } = {}) {
    const fetchImpl = this.options.fetchImpl || globalThis.fetch;
    if (typeof fetchImpl !== 'function') throw new Error('下载功能不可用');
    const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), Math.max(100, timeoutMs)); if (timer && typeof timer.unref === 'function') timer.unref();
    try {
      const res = await fetchImpl(url, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; whale-voice-call)', ...headers }, redirect: 'follow', signal: controller.signal });
      if (!res || !res.ok) throw new Error('HTTP ' + (res && res.status || 0));
      if (typeof res.arrayBuffer === 'function') { const buffer = Buffer.from(await res.arrayBuffer()); if (!buffer.length) throw new Error('下载内容为空'); return buffer; }
      if (typeof res.json === 'function') throw new Error('下载内容不是文件');
      throw new Error('下载响应无法读取');
    } finally { clearTimeout(timer); }
  }
  async runPurgeInstallJob(job, pm) {
    let downloadedFile = '';
    try {
      const release = await this.fetchWithTimeout('https://api.github.com/repos/' + PURGE_REPO + '/releases/latest', 8000);
      if (!release || typeof release.tag_name !== 'string') throw new Error('无法获取 dsh-purge 最新版本信息');
      const version = String(release.tag_name).replace(/^v/i, '');
      const assets = Array.isArray(release.assets) ? release.assets : [];
      const tgzAssets = assets.filter(asset => asset && typeof asset.browser_download_url === 'string' && /\.tgz(?:\?|$)/i.test(String(asset.name || asset.browser_download_url)));
      const asset = tgzAssets.find(item => /^dsh-purge-community-\d/i.test(String(item.name || ''))) || tgzAssets[0];
      if (!asset) throw new Error('dsh-purge 发布页没有可用的 tgz 安装包');
      job.version = version; job.updatedAt = Date.now();
      const digest = typeof asset.digest === 'string' && /^sha256:[0-9a-f]{64}$/i.test(asset.digest) ? asset.digest.slice(7).toLowerCase() : '';
      const candidates = [];
      const add = (url, source) => { if (url && !candidates.some(item => item.url === url)) candidates.push({ url, source }); };
      add(asset.browser_download_url, 'official');
      for (const mirror of PURGE_MIRRORS) add(mirror + asset.browser_download_url, 'mirror');
      if (asset.url && typeof asset.url === 'string') add(asset.url, 'api');
      const probes = await Promise.all(candidates.map(async (candidate) => Object.assign({}, candidate, await this.probePurgeUrl(candidate.url, { headers: candidate.source === 'api' ? { accept: 'application/octet-stream' } : {}, timeoutMs: 3500 }))));
      const expectedSize = Number(asset.size) || 0;
      const healthy = probes.filter(item => item.ok && (!expectedSize || !item.size || item.size === expectedSize)).sort((a, b) => a.latencyMs - b.latencyMs);
      const order = [...healthy, ...probes.filter(item => !healthy.includes(item))];
      const downloadDir = path.resolve(this.purgeDownloadDir);
      await ensureDir(downloadDir);
      downloadedFile = path.join(downloadDir, 'dsh-purge-community-' + version.replace(/[^\w.-]/g, '_') + '.tgz');
      let lastError = null; let saved = false;
      for (const candidate of order) {
        try {
          this.setPurgeJobPhase(job, 'downloading');
          const bytes = await this.downloadPurgeBytes(candidate.url, { headers: candidate.source === 'api' ? { accept: 'application/octet-stream' } : {}, timeoutMs: 45000 });
          if (digest) { const actual = createHash('sha256').update(bytes).digest('hex'); if (actual !== digest) throw new Error('SHA-256 校验失败'); }
          await writeBytesAtomic(downloadedFile, bytes);
          job.source = candidate.source === 'api' ? 'official' : candidate.source; job.url = candidate.url; job.downloadedBytes = bytes.length; job.digestVerified = Boolean(digest); job.updatedAt = Date.now();
          saved = true; break;
        } catch (error) { lastError = error; try { await fs.rm(downloadedFile, { force: true }); } catch {} }
      }
      if (!saved) throw new Error('下载 dsh-purge 失败：' + (lastError && lastError.message || '所有下载渠道均不可用'));
      this.setPurgeJobPhase(job, 'installing');
      let registry = '';
      try { const picked = await this.selectUpdateRegistry(await this.updateRegistryCandidates(pm), { timeoutMs: this.updateProbeTimeout() }); if (picked) registry = picked.registry; } catch {}
      let result;
      try { result = await pm.installBundle(downloadedFile, { enabled: true, ...(registry ? { registry } : {}) }); }
      catch (error) { throw new Error('安装 dsh-purge 失败：' + (error && error.message || String(error))); }
      const application = result && result.application;
      if (application === 'failed' || application === 'cancelled') throw new Error('安装 dsh-purge 失败：' + (result.error && (result.error.message || result.error.diagnostic) || application || '未知错误'));
      const status = this.chatOptimizeStatus();
      if (!status.installed) throw new Error('dsh-purge 安装后仍未在 profile 中检测到，请查看 DSH 插件日志。');
      this.finishPurgeJob(job, 'success', { installedVersion: status.version || version, restartRequired: application === 'restart-required' });
      return result;
    } catch (error) {
      this.finishPurgeJob(job, 'failure', { error: error && error.message || String(error) });
      return { ok: false, error: error && error.message || String(error) };
    } finally {
      if (downloadedFile) { try { await fs.rm(downloadedFile, { force: true }); } catch {} }
    }
  }
  async installChatOptimize(payload = {}) {
    await this.ready;
    if (String(payload.confirmText || '').trim() !== PURGE_CONFIRM_TEXT) throw new AppError('PURGE_CONFIRM_REQUIRED', '请在下方输入“我清楚我在做什么”后再确认下载。');
    const installed = this.chatOptimizeStatus();
    if (installed.installed) return { accepted: true, alreadyInstalled: true, job: null, status: installed };
    const pm = this.pluginManagerService();
    if (!pm || typeof pm.installBundle !== 'function') throw new AppError('PURGE_INSTALL_UNAVAILABLE', '当前 DSH 插件管理接口不可用，无法自动安装 dsh-purge。');
    if (this.purgeJob && ['resolving', 'downloading', 'installing'].includes(this.purgeJob.phase)) return { accepted: true, reused: true, job: this.publicPurgeJob() };
    const job = { id: newId('purge'), phase: 'resolving', version: '', source: '', url: '', installedVersion: '', restartRequired: false, startedAt: Date.now(), updatedAt: Date.now(), finishedAt: null, error: '' };
    this.purgeJob = job;
    this.purgeJobPromise = this.runPurgeInstallJob(job, pm).catch(error => { this.finishPurgeJob(job, 'failure', { error: error && error.message || String(error) }); });
    return { accepted: true, job: this.publicPurgeJob(job) };
  }
  async deployStatus() {
    await this.ready;
    return { speech: this.speechStatus(), tts: this.ttsStatus(), phoneAccess: this.phoneAccessStatus(), now: Date.now(), lastSessionsRefreshAt: this.state.lastSessionsRefreshAt };
  }

  async deployStart() {
    await this.ready;
    let snap;
    try { snap = this.ctx.speechToText.snapshot(); }
    catch { throw new AppError('DEPLOY_UNAVAILABLE', '读取本地语音识别服务失败，请确认 DSH 的语音输入组件已启用。'); }
    const p = (snap.providers || []).find(item => item.id === STT_PROVIDER);
    if (!p) throw new AppError('DEPLOY_UNAVAILABLE', '没有找到本地语音识别服务 SenseVoice，请确认 DSH 的语音输入组件已启用。');
    const phase = p.preparation?.phase || 'ready';
    if (['ready', 'standby', 'waking'].includes(phase)) return { started: false, alreadyReady: true, ...(await this.deployStatus()) };
    if (['downloading', 'checking', 'loading', 'waking', 'cancelling'].includes(phase)) return { started: false, alreadyReady: false, ...(await this.deployStatus()) };
    if (phase === 'unavailable') throw new AppError('DEPLOY_UNAVAILABLE', '本地语音识别当前不可用，请先在 DSH 的语音输入设置里确认 SenseVoice 已启用。');
    try {
      if (typeof this.ctx.speechToText.prepare !== 'function') throw new Error('prepare unavailable');
      this.ctx.speechToText.prepare(STT_PROVIDER);
    } catch {
      throw new AppError('DEPLOY_FAILED', '无法启动本地语音模型部署，请确认 DSH 的语音输入组件已启用且支持准备模型。');
    }
    await new Promise(resolve => setImmediate(resolve));
    return { started: true, alreadyReady: false, ...(await this.deployStatus()) };
  }

  async refreshMemoryCache({ createDefault = false } = {}) {
    return this.memoryReadQueue.run(async () => {
      const file = this.state.settings.memoryPath;
      let content = '', exists = false;
      try {
        const st = await fs.stat(file); if (!st.isFile()) throw new Error('所选记忆路径不是文件');
        exists = true;
        if (st.size > 512 * 1024) { const handle = await fs.open(file, 'r'); try { const buf = Buffer.alloc(65536); const { bytesRead } = await handle.read(buf, 0, buf.length, 0); content = buf.subarray(0, bytesRead).toString('utf8'); } finally { await handle.close(); } }
        else content = await fs.readFile(file, 'utf8');
      } catch (error) {
        if (error && error.code === 'ENOENT') { exists = false; if (createDefault) { content = defaultMemoryTemplate(); try { await ensureDir(path.dirname(file)); await writeTextAtomic(file, content); exists = true; } catch (writeError) { this.warn('default memory file could not be created', writeError.message); } } }
        else { this.warn('memory file could not be read', error.message); content = ''; }
      }
      this.memoryCache = { path: file, content, exists };
    });
  }

  async readMemoryForUpdate(file) {
    try { return await fs.readFile(file, 'utf8'); }
    catch (error) { if (error && error.code === 'ENOENT') return ''; throw error; }
  }

  async migrateMemoryLayout() {
    const file = this.state.settings.memoryPath;
    if (!file) return { migrated: false };
    try {
      return await this.memoryFileQueue.run(async () => {
        let current = '';
        try { current = await this.readMemoryForUpdate(file); } catch { return { migrated: false }; }
        if (!current) return { migrated: false };
        const normalized = normalizeMemoryLayout(current);
        if (!normalized.changed) return { migrated: false };
        try { await fs.copyFile(file, file + '.before-memory-v2.bak'); } catch {}
        await ensureDir(path.dirname(file)); await writeTextAtomic(file, normalized.content);
        if (this.state.settings.memoryPath === file) this.memoryCache = { path: file, content: normalized.content, exists: true };
        return { migrated: true };
      });
    } catch (error) { this.warn('memory layout migration failed', error.message); return { migrated: false }; }
  }

  memoryConsolidationModel(explicit) {
    const direct = modelFromProjection(explicit);
    if (direct) return direct;
    try {
      const selection = this.ctx.agentDefaultModel && typeof this.ctx.agentDefaultModel.currentSelection === 'function' ? this.ctx.agentDefaultModel.currentSelection() : null;
      if (selection && typeof selection.provider === 'string' && typeof selection.model === 'string') return selection;
    } catch {}
    try {
      const calls = Object.values(this.state.calls || {}).filter(call => call && call.model && call.model.provider && call.model.model).sort((a, b) => (Number(b.startedAt) || 0) - (Number(a.startedAt) || 0));
      if (calls.length) return calls[0].model;
    } catch {}
    return null;
  }

  async archiveMemoryDetails(file, date, details) {
    if (!Array.isArray(details) || !details.length) return '';
    const dir = path.join(path.dirname(file), 'memory-archive');
    const target = path.join(dir, date + '.md');
    await ensureDir(dir);
    let existing = '';
    try { existing = await fs.readFile(target, 'utf8'); } catch {}
    const known = new Set(existing.split(/\r?\n/).map(line => line.trim()).filter(Boolean));
    const fresh = details.map(entry => '- [' + entry.stamp + '] ' + entry.text).filter(line => !known.has(line));
    if (!fresh.length) return target;
    const header = '# 记忆原始明细 · ' + date + '\n\n> 自动归档的当日明细，不进入模型上下文。\n\n';
    const prefix = existing ? (existing.endsWith('\n') ? existing : existing + '\n') : header;
    await writeTextAtomic(target, prefix + fresh.join('\n') + '\n');
    return target;
  }

  clearMemoryConsolidationTimer() { if (this.memoryConsolidationTimer) { try { clearTimeout(this.memoryConsolidationTimer); } catch {} this.memoryConsolidationTimer = null; } }
  scheduleNextMemoryTimer(now = Date.now()) {
    this.clearMemoryConsolidationTimer();
    if (this.closed || this.options.disableScheduler) return;
    // Memory dates use Asia/Shanghai (UTC+8, no DST), matching dateKeyOf/timeOf used by cards and memories.
    const shifted = now + 8 * 3600 * 1000;
    const nextMidnight = Math.floor(shifted / 86400000 + 1) * 86400000 - 8 * 3600 * 1000 + 5000;
    const delay = Math.max(1000, Math.min(nextMidnight - now, 2147483647));
    this.memoryConsolidationTimer = setTimeout(() => { this.memoryConsolidationTimer = null; this.onMemoryTimer().catch(error => this.warn('memory consolidation timer failed', error.message)); }, delay);
    if (this.memoryConsolidationTimer && typeof this.memoryConsolidationTimer.unref === 'function') this.memoryConsolidationTimer.unref();
  }
  async onMemoryTimer() {
    try { await this.consolidateMemory(Date.now(), { reason: 'clock' }); } finally { this.scheduleNextMemoryTimer(); }
  }

  /**
   * Close finished days and months: archive raw details, write one-sentence summaries and update core memory.
   * Runs at local midnight, on startup catch-up, and safely retries if the host was offline or the model call failed.
   */
  async consolidateMemory(now = Date.now(), options = {}) {
    await this.ready;
    if (this.consolidatingMemory) return this.consolidatingMemory;
    const job = (async () => {
      const result = { daily: 0, monthly: 0, skipped: '' };
      const model = this.memoryConsolidationModel(options.model);
      if (!model) { result.skipped = 'no-model'; return result; }
      await this.memoryFileQueue.run(async () => {
        const file = this.state.settings.memoryPath;
        let raw; try { raw = await this.readMemoryForUpdate(file); } catch (error) { result.skipped = 'read:' + (error && error.message || error); return; }
        if (!raw) return;
        let layout = normalizeMemoryLayout(raw);
        if (layout.changed) { try { await fs.copyFile(file, file + '.before-memory-v2.bak'); } catch {} await ensureDir(path.dirname(file)); await writeTextAtomic(file, layout.content); }
        let content = layout.content;
        if (this.state.settings.memoryPath === file) this.memoryCache = { path: file, content, exists: true };
        const today = dateKeyOf(now); const currentMonth = today.slice(0, 7);
        for (let guard = 0; guard < 16; guard++) {
          const tiers = extractMemoryTiers(content);
          const dueDetail = tiers.details.find(entry => entry.date && entry.date < today);
          if (dueDetail) {
            const date = dueDetail.date;
            const details = detailsForDate(content, date);
            await this.archiveMemoryDetails(file, date, details);
            const prompt = buildDailyMemoryCompressionPrompt({ date, details: details.map(entry => '[' + entry.stamp + '] ' + entry.text), existingCore: tiers.core.map(entry => entry.text) });
            let reply = '';
            try { reply = await this.generateText(model, prompt, { maxTokens: 700, temperature: 0.15 }); }
            catch (error) { result.skipped = 'daily:' + (error && error.message || error); break; }
            const parsed = parseDailyCompression(reply);
            if (!parsed) { result.skipped = 'daily:invalid-json'; break; }
            const applied = applyDailyCompression(content, date, parsed.summary, parsed.core);
            content = applied.content; result.daily++;
            await writeTextAtomic(file, content);
            if (this.state.settings.memoryPath === file) this.memoryCache = { path: file, content, exists: true };
            continue;
          }
          const dueMonth = tiers.daily.find(entry => entry.date && entry.date.slice(0, 7) < currentMonth);
          if (dueMonth) {
            const month = dueMonth.date.slice(0, 7);
            const summaries = dailySummariesForMonth(content, month);
            const prompt = buildMonthlyMemoryCompressionPrompt({ month, dailySummaries: summaries.map(entry => '[' + entry.stamp + '] ' + entry.text) });
            let reply = '';
            try { reply = await this.generateText(model, prompt, { maxTokens: 300, temperature: 0.15 }); }
            catch (error) { result.skipped = 'monthly:' + (error && error.message || error); break; }
            const summary = parseMonthlyCompression(reply);
            if (!summary) { result.skipped = 'monthly:invalid-json'; break; }
            const applied = applyMonthlyCompression(content, month, summary);
            content = applied.content; result.monthly++;
            await writeTextAtomic(file, content);
            if (this.state.settings.memoryPath === file) this.memoryCache = { path: file, content, exists: true };
            continue;
          }
          break;
        }
      });
      return result;
    })();
    this.consolidatingMemory = job;
    try { return await job; } finally { if (this.consolidatingMemory === job) this.consolidatingMemory = null; }
  }

  clearCardTimer() { if (this.cardTimer) { clearTimeout(this.cardTimer); this.cardTimer = null; } }
  scheduleNextCardTimer(now = Date.now()) {
    this.clearCardTimer();
    if (this.closed || this.options.disableScheduler) return;
    const next = nextCardTime(now); const delay = Math.max(25, Math.min(next - now, 2147483647));
    this.cardTimer = setTimeout(() => { this.cardTimer = null; this.onCardTimer().catch(error => this.warn('22:00 card job failed', error.message)); }, delay);
    if (this.cardTimer && typeof this.cardTimer.unref === 'function') this.cardTimer.unref();
  }
  async onCardTimer() {
    try { await this.generateDueCards(Date.now(), 'clock'); } finally { this.scheduleNextCardTimer(); }
  }

  listCards() {
    return Object.values(this.state.cards).sort((a, b) => String(b.date).localeCompare(String(a.date))).map(card => ({
      date: card.date, generatedAt: card.generatedAt, dueAt: card.dueAt, catchUp: Boolean(card.catchUp),
      callCount: Number(card.callCount) || 0,
      messageCount: Number.isFinite(Number(card.messageCount)) ? Number(card.messageCount) : (Array.isArray(card.transcript) ? card.transcript.length : 0),
      durationMs: Number(card.durationMs) || 0, durationText: formatDuration(card.durationMs || 0),
      modelLabels: card.modelLabels || [], diary: card.diary || '', diaryPending: Boolean(card.diaryPending),
      timingLabel: card.timingLabel || '', style: normalizeCardStyle(card.style),
      hasPng: Boolean(card.hasPng), hasSvg: Boolean(card.hasSvg), revision: card.revision || '',
    }));
  }

  currentCardStyle() {
    return normalizeCardStyle(this.state.settings && this.state.settings.cards && this.state.settings.cards.style);
  }

  async generateDueCards(now, reason) {
    if (this.closed) return;
    if (!this.state.settings.cards.enabled) return;
    const calls = Object.values(this.state.calls).filter(call => call && call.startedAt);
    const dialogues = Array.isArray(this.state.dialogues) ? this.state.dialogues : [];
    const dates = new Set();
    for (const call of calls) { if (call.startedAt) dates.add(dateKeyOf(call.startedAt)); }
    for (const entry of dialogues) { if (entry && entry.at) dates.add(dateKeyOf(entry.at)); }
    const due = [...dates].filter(date => { try { return scheduledAtForDate(date) <= now; } catch { return false; } }).sort();
    for (const date of due) {
      if (this.state.deletedCards && this.state.deletedCards[date]) continue;
      const aggregate = aggregateDay(calls, date, dialogues);
      if (!aggregate.hasInteraction) continue;
      const revision = this.cardRevision(aggregate);
      const existing = this.state.cards[date];
      if (existing && existing.revision === revision && existing.hasPng !== false && normalizeCardStyle(existing.style) === this.currentCardStyle()) continue;
      await this.generateCardForDate(date, now, reason, revision).catch(error => this.warn('card generation failed for ' + date, error.message));
    }
  }

  cardRevision(aggregate) {
    const calls = (aggregate.calls || []).map(call => call.id + ':' + call.endedAt + ':' + (call.transcript || []).length).join(',');
    const dialogues = (aggregate.dialogues || []).map(entry => (entry.id || entry.role + ':' + entry.at) + ':' + entry.text.length).join(',');
    return 'calls[' + calls + ']|text[' + dialogues + ']';
  }

  async generateCardForDate(date, now = Date.now(), reason = 'manual', revisionOverride) {
    return this.cardQueue.run(async () => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date))) throw new AppError('BAD_DATE', '卡片日期格式不正确');
      const calls = Object.values(this.state.calls).filter(call => call && call.startedAt);
      const dialogues = Array.isArray(this.state.dialogues) ? this.state.dialogues : [];
      const aggregate = aggregateDay(calls, date, dialogues);
      if (!aggregate.hasInteraction) throw new AppError('NO_CONVERSATION', '这一天还没有真实对话，所以不会生成空卡片。');
      const style = this.currentCardStyle();
      const revision = revisionOverride || this.cardRevision(aggregate);
      let diary = '', diaryPending = false;
      const existing = this.state.cards[date];
      if (existing && existing.revision === revision && existing.diary && !existing.diaryPending) {
        diary = existing.diary; diaryPending = Boolean(existing.diaryPending);
      } else {
        try {
          await this.refreshMemoryCache();
          const lastCall = aggregate.calls[aggregate.calls.length - 1];
          const lastDialogue = aggregate.dialogues[aggregate.dialogues.length - 1];
          const fallback = typeof this.ctx.agentDefaultModel?.currentSelection === 'function' ? this.ctx.agentDefaultModel.currentSelection() : null;
          const model = modelFromProjection(lastCall && lastCall.model) || modelFromProjection(lastDialogue && lastDialogue.model) || modelFromProjection(fallback);
          if (!model) throw new Error('没有可用于撰写 Diary 的模型');
          const prompt = buildDiaryPrompt({ date, aggregate, persona: this.state.settings.persona, transcript: '', language: this.state.settings.language, memoryText: this.memoryCache.content });
          diary = cleanSpeechText(await this.generateText(model, prompt, { maxTokens: 450, temperature: 0.85 }));
          if (!diary) { diary = ''; diaryPending = true; }
        } catch (error) { diaryPending = true; this.warn('Diary generation failed for ' + date, error.message); }
      }
      const data = buildCardData({ aggregate, generatedAt: now, diary, diaryPending, style });
      const svg = renderCardSvg(data, style);
      const base = path.join(this.cardsDir, date);
      const svgPath = base + '.svg'; const pngPath = base + '.png'; let hasPng = false; let pngError = '';
      await ensureDir(this.cardsDir);
      await writeTextAtomic(svgPath, svg);
      try { const png = await renderCardPng(svg); await writeBytesAtomic(pngPath, png); hasPng = true; } catch (error) { pngError = error.message; this.warn('PNG rendering failed for ' + date, error.message); }
      this.state.cards[date] = { date, generatedAt: now, dueAt: scheduledAtForDate(date), catchUp: data.catchUp, timingLabel: data.timingLabel, callCount: aggregate.callCount, messageCount: aggregate.messageCount, durationMs: aggregate.durationMs, modelLabels: aggregate.modelLabels, diary: data.diary, diaryPending: data.diaryPending, style, revision, hasPng, hasSvg: true, svgPath, pngPath, pngError, reason };
      await this.persistState();
      return this.listCards().find(card => card.date === date);
    });
  }

  /** Re-render existing card images in a newly selected global style; Diary text is never rewritten here. */
  async refreshCardStyles(style) {
    const cards = Object.values(this.state.cards).sort((a, b) => String(a.date).localeCompare(String(b.date)));
    let changed = false;
    for (const card of cards) {
      if (normalizeCardStyle(card.style) === style && card.hasPng) continue;
      await this.cardQueue.run(async () => {
        const data = { date: card.date, callCount: Number(card.callCount) || 0, messageCount: Number(card.messageCount) || 0, durationMs: Number(card.durationMs) || 0, modelLabels: card.modelLabels || [], diary: card.diary || '', diaryPending: Boolean(card.diaryPending), style };
        const svg = renderCardSvg(data, style);
        const base = path.join(this.cardsDir, card.date); const svgPath = base + '.svg'; const pngPath = base + '.png'; let hasPng = false; let pngError = '';
        await ensureDir(this.cardsDir);
        await writeTextAtomic(svgPath, svg);
        try { const png = await renderCardPng(svg); await writeBytesAtomic(pngPath, png); hasPng = true; } catch (error) { pngError = error.message; this.warn('PNG rendering failed while changing card style', error.message); }
        card.style = style; card.svgPath = svgPath; card.pngPath = pngPath; card.hasSvg = true; card.hasPng = hasPng; card.pngError = pngError; card.generatedAt = Date.now();
        changed = true;
      });
    }
    if (changed) await this.persistState();
  }

  async removeCardFiles(card, date) {
    const candidates = new Set([path.join(this.cardsDir, date + '.svg'), path.join(this.cardsDir, date + '.png')]);
    for (const recorded of [card && card.svgPath, card && card.pngPath]) if (recorded) candidates.add(recorded);
    const root = path.resolve(this.cardsDir) + path.sep;
    for (const file of candidates) {
      const resolved = path.resolve(file);
      if (!resolved.startsWith(root)) continue;
      try { await fs.rm(resolved, { force: true }); } catch (error) { this.warn('card file removal failed', error.message); }
    }
  }

  async cardsDelete(payload = {}) {
    await this.ready;
    const date = String(payload.date || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new AppError('BAD_DATE', '卡片日期格式不正确');
    return this.cardQueue.run(async () => {
      const card = this.state.cards[date];
      delete this.state.cards[date];
      if (!this.state.deletedCards || typeof this.state.deletedCards !== 'object') this.state.deletedCards = {};
      this.state.deletedCards[date] = { deletedAt: Date.now() };
      await this.removeCardFiles(card, date);
      await this.persistState();
      return { deleted: Boolean(card), date, cards: this.listCards() };
    });
  }

  async cardsPreview() {
    await this.ready;
    const styles = CARD_STYLES.map(style => ({ id: style.id, label: style.label, english: style.english, description: style.description, sampleSvg: renderCardSvg({ ...sampleCardData(), style: style.id }, style.id) }));
    return { styles, selected: this.currentCardStyle() };
  }

  async generateText(model, prompt, { maxTokens = 500, temperature = 0.2, signal } = {}) {
    if (signal && signal.aborted) throw new Error('模型调用已取消');
    const llm = this.ctx.llm; if (!llm || typeof llm.stream !== 'function') throw new Error('模型服务不可用');
    const selection = modelFromProjection(model); if (!selection) throw new Error('没有可用的模型选择');
    let text = ''; let finish = null;
    const request = { provider: selection.provider, model: selection.model, reasoningEffort: 'off', messages: [{ role: 'user', content: [{ type: 'text', text: prompt }] }], maxTokens, temperature };
    if (signal) request.signal = signal;
    for await (const chunk of llm.stream(request)) {
      if (signal && signal.aborted) throw new Error('模型调用已取消');
      if (chunk && chunk.type === 'text-delta' && typeof chunk.text === 'string') text += chunk.text;
      else if (chunk && chunk.type === 'finish') finish = chunk.reason;
    }
    if (finish && (finish.kind === 'error' || finish.kind === 'aborted')) throw new Error((finish.failure && finish.failure.message) || '模型请求未完成');
    const result = text.trim(); if (!result) throw new Error('模型没有返回文字'); return result;
  }

  async detectSearch(agent, model) {
    const direct = visibleSearchAllowList(name => { try { return Boolean(agent.ctx.tools.getRegistration(name, agent)); } catch { return false; } });
    let codeMode = false; try { codeMode = Boolean(agent.ctx.tools.getRegistration('run_code', agent)); } catch {}
    let available = direct.length > 0;
    if (!available && codeMode) {
      try { const web = this.ctx.get('web'); if (web) { const s = typeof web.searchReady === 'function' ? await web.searchReady(model.provider) : false; const f = typeof web.fetchReady === 'function' ? await web.fetchReady(model.provider) : false; available = Boolean(s || f); } } catch {}
    }
    return { direct, codeMode, available };
  }
  disposeCallScope(call) {
    const scope = call.scope; if (!scope) return; call.scope = null;
    for (const key of ['disposeGuard', 'disposeRestrict', 'disposePrompt']) { try { if (typeof scope[key] === 'function') scope[key](); } catch (error) { this.warn('scope cleanup warning', error.message); } }
  }
  async applyCallScope(call, agent) {
    this.disposeCallScope(call);
    const tools = agent.ctx && agent.ctx.tools;
    if (!tools || typeof tools.guard !== 'function') throw new AppError('TOOL_POLICY_UNAVAILABLE', '当前 DSH 版本没有通话工具限制接口，为安全起见不能开始通话。');
    const search = await this.detectSearch(agent, call.model);
    call.searchAvailable = search.available;
    let disposeRestrict = null, disposeGuard = null;
    try {
      disposeRestrict = tools.restrict({ allow: visibleToolAllowList(name => { try { return Boolean(tools.getRegistration(name, agent)); } catch { return false; } }, { includeRead: fileReadAvailable(this.state.settings.fileReadMode) }) });
    } catch (error) { this.warn('tools.restrict could not be installed; monotonic guard still enforces the whitelist', error.message); disposeRestrict = null; }
    disposeGuard = tools.guard((exec) => checkCallTool({ name: exec.name, args: exec.arguments, allowSearch: this.state.settings.allowSearch === true, fileAccess: this.fileAccessFor(agent) }));
    call.scope = { agent, disposeRestrict, disposeGuard };
    this.syncCallState(call);
  }
  injectCallPrompt(call, agent) {
    const workspaceRoot = this.workspaceRootFor(agent);
    const promptText = buildCallPrompt({ settings: this.state.settings, callStartedAt: call.startedAt, modelLabel: call.model.model, searchAvailable: call.searchAvailable, workspaceRoot });
    const hash = sha256(promptText + '|' + String(this.state.settings.language || 'auto') + '|' + String(this.state.settings.allowSearch !== false) + '|' + String(this.state.settings.fileReadMode || '') + '|' + String(this.state.settings.fileReadFolder || '') + '|' + workspaceRoot); if (call.lastInjectedPromptHash === hash) return false;
    try { agent.inject({ id: randomUUID(), role: 'user', content: [{ type: 'text', text: promptText }], source: { kind: 'whale-voice-call', form: 'instructions', summary: 'Whale Voice Call instructions' } }); }
    catch (error) { throw new AppError('PROMPT_INJECT_FAILED', '无法把通话规则送进模型：' + (error.message || String(error))); }
    call.lastInjectedPromptHash = hash; return true;
  }
  notifyCallEvent(agent, text, summary, extra = {}) {
    if (!agent || typeof agent.inject !== 'function' || !text) return false;
    try {
      const source = { kind: 'whale-voice-call', form: 'instructions', summary: summary || 'Whale Voice Call event' };
      if (extra && extra.event) source.event = String(extra.event);
      agent.inject({ id: randomUUID(), role: 'user', content: [{ type: 'text', text }], source });
      return true;
    } catch (error) { this.warn('call event notice could not be injected', error.message); return false; }
  }
  async notifyCallEnded(call, midReply, pending, at) {
    const agent = (this.ctx.agents && typeof this.ctx.agents.get === 'function' ? this.ctx.agents.get(call.sessionId) : null) || (call.scope && call.scope.agent);
    if (!agent) return false;
    try {
      if (agent.status && agent.status !== 'idle' && typeof agent.whenIdle === 'function') {
        await Promise.race([agent.whenIdle(), new Promise(resolve => { const timer = setTimeout(resolve, 1200); if (timer && typeof timer.unref === 'function') timer.unref(); })]);
      }
    } catch {}
    try {
      if (agent.inbox && Array.isArray(agent.inbox.nextStep) && typeof agent.inbox.remove === 'function') {
        for (const message of [...agent.inbox.nextStep]) {
          if (message && message.source && message.source.kind === 'whale-voice-call' && message.source.event === 'call-ended') agent.inbox.remove(message.id);
        }
      }
    } catch {}
    return this.notifyCallEvent(agent, buildCallEndedNotice({ midReply, pending, at }), 'Whale Voice Call ended', { event: 'call-ended' });
  }
  async ensureAgent(call) {
    let agent = this.ctx.agents.get(call.sessionId);
    if (!agent) { const resolved = await this.ctx.sessionController.resolveAgent(call.sessionId); if (resolved.error) throw new AppError('SESSION_RESUME_FAILED', '无法打开所选会话：' + (resolved.error.message || '未知原因')); agent = resolved.agent; }
    if (!call.scope || call.scope.agent !== agent) await this.applyCallScope(call, agent);
    return agent;
  }

  async sendToAgent(call, agent, text, options = {}) {
    const sessionId = call.sessionId;
    const message = { id: randomUUID(), role: 'user', content: [{ type: 'text', text }], source: options.source || { kind: 'user' } };
    return await new Promise((resolve, reject) => {
      let off = null, timer = null, settled = false, curTurn = 0, myTurn = null, lastText = '';
      const finish = (fn, value) => { if (settled) return; settled = true; if (timer) clearTimeout(timer); try { if (typeof off === 'function') off(); else if (off && typeof off.dispose === 'function') off.dispose(); } catch {} if (call.pendingTurn && call.pendingTurn.messageId === message.id) call.pendingTurn = null; fn(value); };
      const listener = (session, event) => {
        const sid = session && (session.id || (session.header && session.header.id)); if (sid !== sessionId || !event) return;
        if (event.type === 'turn/start') { curTurn = event.data && event.data.turn; return; }
        if (event.type === 'user/message') { if (event.data && event.data.id === message.id) myTurn = curTurn; return; }
        if (myTurn === null) return;
        if (event.type === 'assistant/message' && event.data && event.data.turn === myTurn) { const t = messageText(event.data.message); if (t) lastText = t; return; }
        if (event.type === 'turn/end' && event.data && event.data.turn === myTurn) { const kind = event.data.reason && event.data.reason.kind || 'unknown'; if (kind === 'completed') finish(resolve, lastText); else finish(reject, new AppError('MODEL_TURN_' + String(kind).toUpperCase(), friendlyTurnError(kind))); }
      };
      try { off = this.ctx.on('session/event', listener); } catch (error) { finish(reject, new AppError('EVENT_BUSY', '无法监听会话状态：' + error.message)); return; }
      call.pendingTurn = { messageId: message.id, abort: (error) => finish(reject, error) };
      timer = setTimeout(() => { try { agent.cancel({ kind: 'user' }); } catch {} finish(reject, new AppError('MODEL_TIMEOUT', '模型久久没有回复，请稍后再试。')); }, 180000);
      if (timer && typeof timer.unref === 'function') timer.unref();
      try { agent.followup(message); } catch (error) { finish(reject, new AppError('FOLLOWUP_FAILED', '无法把这句话送进所选会话：' + error.message)); }
    });
  }

  currentAgentFor(sessionId) {
    try { return this.ctx.agents && typeof this.ctx.agents.get === 'function' ? this.ctx.agents.get(sessionId) || null : null; } catch { return null; }
  }
  inboxHasUserMessage(agent) {
    try {
      const inbox = agent && agent.inbox; if (!inbox) return false;
      for (const list of [inbox.nextTurn, inbox.nextStep]) if (Array.isArray(list)) for (const message of list) if (message && message.source && message.source.kind === 'user') return true;
    } catch {}
    return false;
  }
  /** Cancel a waiting/queued post-call text when the user acts first. A turn that already began is allowed to finish. */
  cancelPostCallFollowup(reason = 'cancel', sessionId = null) {
    const job = this.postCallFollowup; if (!job) return false;
    if (sessionId && job.sessionId !== sessionId) return false;
    if (job.consumed) return false;
    this.postCallFollowup = null;
    if (job.timer) { try { clearTimeout(job.timer); } catch {} job.timer = null; }
    try { job.controller.abort(new Error('post-call follow-up cancelled: ' + reason)); } catch {}
    if (job.messageId) {
      const agent = this.currentAgentFor(job.sessionId) || job.agent;
      try {
        const inbox = agent && agent.inbox;
        if (inbox && typeof inbox.remove === 'function') {
          for (const list of [inbox.nextTurn, inbox.nextStep]) {
            if (!Array.isArray(list)) continue;
            for (const message of [...list]) if (message && message.id === job.messageId) { try { inbox.remove(job.messageId); } catch {} }
          }
        }
      } catch (error) { this.warn('pending post-call message could not be removed', error.message); }
    }
    return true;
  }
  schedulePostCallFollowup(call, { midReply = false, pending = false, now = Date.now(), agent = null } = {}) {
    if (this.closed) return;
    this.cancelPostCallFollowup('new-hangup', call.sessionId);
    const controller = new AbortController();
    const job = { id: newId('followup'), sessionId: call.sessionId, model: { provider: call.model.provider, model: call.model.model }, controller, timer: null, messageId: null, consumed: false, finished: false, midReply, pending, at: now, agent: agent || null };
    this.postCallFollowup = job;
    const configured = Number(this.options.postCallFollowupDelayMs);
    const delay = Number.isFinite(configured) && configured >= 0 ? configured : 900;
    job.timer = setTimeout(() => {
      job.timer = null;
      this.runPostCallFollowup(call, job).catch(error => { if (this.postCallFollowup === job) this.postCallFollowup = null; this.warn('post-call follow-up failed', error && error.message || String(error)); });
    }, delay);
    if (job.timer && typeof job.timer.unref === 'function') job.timer.unref();
  }
  /** Every hangup gets one private yes/no decision; a no leaves no message and no session event. */
  async runPostCallFollowup(call, job) {
    const isCurrent = () => !this.closed && this.postCallFollowup === job && !job.controller.signal.aborted;
    const release = () => { if (this.postCallFollowup === job) this.postCallFollowup = null; };
    if (!isCurrent()) return;
    if (this.activeCall) { release(); return; }
    let agent = this.currentAgentFor(job.sessionId) || job.agent;
    if (!agent || agent.disposed) { release(); return; }
    if (agent.status && agent.status !== 'idle') { release(); return; }
    if (this.inboxHasUserMessage(agent)) { release(); return; }
    await this.refreshMemoryCache();
    if (!isCurrent()) return;
    let raw = '';
    try {
      const prompt = buildPostCallFollowupDecisionPrompt({ settings: this.state.settings, memoryText: this.memoryCache.path === this.state.settings.memoryPath ? this.memoryCache.content : '', transcript: Array.isArray(call.transcript) ? call.transcript : [], midReply: job.midReply, pending: job.pending, durationMs: call.durationMs });
      raw = await this.generateText(job.model, prompt, { maxTokens: 120, temperature: 0.2, signal: job.controller.signal });
    } catch (error) { if (job.controller.signal.aborted) return; this.warn('post-call decision failed', error && error.message || String(error)); release(); return; }
    if (!isCurrent()) return;
    if (!parseSendDecision(raw) || this.activeCall) { release(); return; }
    agent = this.currentAgentFor(job.sessionId) || agent;
    if (!agent || agent.disposed) { release(); return; }
    if (agent.status && agent.status !== 'idle') { release(); return; }
    if (this.inboxHasUserMessage(agent)) { release(); return; }
    const message = { id: randomUUID(), role: 'user', content: [{ type: 'text', text: buildPostCallFollowupCue({ midReply: job.midReply, pending: job.pending, at: job.at, colloquial: !(this.state.settings.persona && this.state.settings.persona.colloquial === false) }) }], source: { kind: 'whale-voice-call', form: 'notice', event: 'post-call-followup', summary: 'Whale Voice Call after-call text' } };
    job.messageId = message.id; job.agent = agent;
    try { agent.followup(message); } catch (error) { this.warn('post-call follow-up could not be queued', error.message); if (this.postCallFollowup === job) this.postCallFollowup = null; }
  }

  async normalizeSpeechLanguage(call, speech) {
    const language = this.state.settings.language;
    if (language === 'auto' || auditLanguage(speech, language).ok) return { speech, language, languageFallback: false };
    try {
      const rewritten = cleanSpeechText(await this.generateText(call.model, buildRewritePrompt(speech, language), { maxTokens: 500, temperature: 0.2 }));
      if (rewritten && auditLanguage(rewritten, language).ok) return { speech: rewritten, language, languageFallback: false };
    } catch (error) { this.warn('language rewrite failed', error.message); }
    return { speech: FALLBACK_SPEECH[language] || FALLBACK_SPEECH.en, language, languageFallback: true };
  }

  async updateMemoryFromTurn(call, userText, assistantText) {
    const update = { id: newId('mem'), at: Date.now(), added: [], checked: true, error: '' };
    try {
      await this.refreshMemoryCache(); const file = this.state.settings.memoryPath; const existing = this.memoryCache.content; const stamp = memoryStampOf(update.at);
      const prompt = buildMemoryUpdatePrompt({ userText, assistantText, existingMemory: existing, stamp });
      const raw = await this.generateText(call.model, prompt, { maxTokens: 500, temperature: 0.1 });
      const updates = parseMemoryUpdates(raw);
      if (updates.length > 0) {
        const result = await this.memoryFileQueue.run(async () => {
          const current = await this.readMemoryForUpdate(file);
          const merged = mergeAutoEntries(current, updates, stamp);
          if (merged.added.length > 0) {
            await ensureDir(path.dirname(file)); await writeTextAtomic(file, merged.content);
            this.state.memoryUndo = { path: file, before: current, afterHash: sha256(merged.content), at: update.at, added: merged.added };
            if (this.state.settings.memoryPath === file) this.memoryCache = { path: file, content: merged.content, exists: true };
            await this.persistState();
          }
          return merged;
        });
        update.added = result.added;
      }
    } catch (error) { update.error = error && error.message || String(error); this.warn('immediate memory update failed', update.error); }
    call.lastMemoryUpdate = update;
    if (this.state.calls[call.id]) { this.syncCallState(call); await this.persistState().catch(error => this.warn('state write after memory update failed', error.message)); }
    return update;
  }

  async startCall(payload = {}) {
    await this.ready;
    if (this.activeCall) return { attached: true, call: this.publicCall(this.activeCall) };
    this.cancelPostCallFollowup('call-start');
    const configured = this.state.settings.sessionId; const requested = payload.sessionId ? String(payload.sessionId).trim() : configured;
    if (!requested) throw new AppError('NO_SESSION', '请先到“设置 → 鲸语来电”选定通话会话。');
    const info = await this.inspectSession(requested);
    if (requested !== configured) { this.state.settings = mergeSettings(this.state.settings, { sessionId: requested }, this.dataDir); await this.persistState(); }
    const speech = this.speechStatus(); if (!speech.ready) throw new AppError('STT_NOT_READY', '本地 SenseVoice 还没有就绪（' + speech.phase + '）' + (speech.message ? '：' + speech.message : '') + '。请先检查语音输入服务。');
    const tts = this.ttsStatus(); if (!tts.ready) throw new AppError('TTS_NOT_READY', tts.phase === 'unavailable' && tts.reason === 'sign-in-required' ? 'DeepSeek 账号或 API Key 还没准备好，暂时无法合成语音。' : 'DeepSeek 云端语音合成还没就绪：' + (tts.message || tts.phase));
    const resolved = await this.ctx.sessionController.resolveAgent(requested); if (resolved.error) throw new AppError('SESSION_RESUME_FAILED', '无法打开所选会话：' + (resolved.error.message || '未知原因'));
    const agent = resolved.agent;
    if (this.presetService() && !this.isModeAgent(agent)) throw new AppError('MODE_REQUIRED', '所选会话还没有切换到“鲸语来电”模式，请先在设置里保存会话设置。');
    this.ensureModeAgent(agent);
    if (agent.status && agent.status !== 'idle') throw new AppError('SESSION_BUSY', '所选会话正在处理其他任务，请等它空闲后再拨。');
    const fallback = typeof this.ctx.agentDefaultModel?.currentSelection === 'function' ? this.ctx.agentDefaultModel.currentSelection() : null;
    const sel = (typeof agent.model?.current === 'function' ? agent.model.current() : null) || modelFromProjection(info.model) || modelFromProjection(fallback);
    if (!sel) throw new AppError('NO_MODEL', '所选会话没有可用的模型，请先在会话里选择一个模型。');
    const now = Date.now();
    const call = { id: newId('call'), sessionId: requested, sessionTitle: info.title, model: { provider: sel.provider, model: sel.model }, startedAt: now, lastActivityAt: now, lastUserSpeechAt: now, endedAt: null, durationMs: 0, status: 'active', transcript: [], lastMemoryUpdate: null, pendingTurn: null, nudging: false, endedMidReply: false, memoryJob: null, memoryPending: false, scope: null, searchAvailable: false, lastInjectedPromptHash: null, generation: { llmChars: 0, ttsBytes: 0, ttsExpectedBytes: 0, updatedAt: now } };
    this.activeCall = call;
    try {
      await this.refreshMemoryCache(); await this.applyCallScope(call, agent);
      // Freeze the prompt for this call so background memory updates do not churn the system prompt mid-call.
      call.frozenPrompt = this.buildCompanionPrompt(agent);
    } catch (error) { this.activeCall = null; this.disposeCallScope(call); if (error instanceof AppError) throw error; throw new AppError('CALL_SETUP_FAILED', '通话安全策略初始化失败：' + (error.message || String(error))); }
    this.notifyCallEvent(agent, buildCallStartedNotice({ at: now }), 'Whale Voice Call connected', { event: 'call-connected' });
    this.syncCallState(call); await this.persistState();
    return { attached: false, call: this.publicCall(call) };
  }

  requireActive(callId) {
    const call = this.activeCall;
    if (!call || (callId && call.id !== callId)) throw new AppError('NO_ACTIVE_CALL', '通话已经结束，请重新拨打。');
    return call;
  }

  async transcribe(payload = {}) {
    await this.ready; const call = this.requireActive(payload.callId);
    const pcm = decodeBase64Pcm(payload.audioBase64 || payload.pcmBase64 || '');
    const wav = pcm16ToWav(pcm, Number(payload.sampleRate) || STT_SAMPLE_RATE);
    const spec = this.ctx.speechToText.resolve({ audio: wav, providerId: STT_PROVIDER, language: 'auto' });
    const controller = new AbortController(); const timeout = setTimeout(() => controller.abort(new Error('transcribe timeout')), 120000); if (timeout.unref) timeout.unref();
    try { const result = await this.ctx.speechToText.transcribe(spec, controller.signal); if (this.activeCall !== call || call.status !== 'active') throw new AppError('NO_ACTIVE_CALL', '通话已经结束，请重新拨打。'); this.syncCallState(call); return { text: String(result.text || '').trim(), audioSeconds: result.audioSeconds || pcmBytesToMs(pcm.length, STT_SAMPLE_RATE) / 1000, inferenceSeconds: result.inferenceSeconds || 0, provider: STT_PROVIDER, language: spec.language }; }
    catch (error) { if (error && error.name === 'SpeechTranscriptionError') throw new AppError('STT_' + String(error.code || 'FAILED').toUpperCase().replace(/-/g, '_'), '本地识别失败：' + (error.message || String(error))); throw new AppError('STT_FAILED', '本地识别失败：' + (error.message || String(error))); }
    finally { clearTimeout(timeout); }
  }

  async finalizeSpokenReply(call, raw, options = {}) {
    const parsed = parseStageMarker(raw);
    const cleaned = cleanSpeechText(parsed.text);
    if (!cleaned) throw new AppError('EMPTY_REPLY', '我这次没组织出可朗读的回答，请再说一次。');
    const normalized = await this.normalizeSpeechLanguage(call, cleaned);
    // Legacy hidden stage markers are still stripped for speech; otherwise fall back to the local inferrer.
    const stage = parsed.stage ? Object.assign({ source: 'model' }, parsed.stage) : Object.assign({ source: 'infer' }, inferStage(normalized.speech));
    return { speech: normalized.speech, language: normalized.language, languageFallback: normalized.languageFallback, stage };
  }

  async callTurn(payload = {}) {
    await this.ready; const call = this.requireActive(payload.callId);
    if (call.pendingTurn || call.nudging) throw new AppError('TURN_BUSY', '我还在回应上一句，稍等一下。');
    const text = String(payload.text ?? '').replace(/\s+/g, ' ').trim().slice(0, 6000);
    if (!text) throw new AppError('EMPTY_INPUT', '没有听清，请再说一次。');
    const now = Date.now();
    call.lastUserSpeechAt = now;
    if (this.activeCall !== call || call.status !== 'active') throw new AppError('NO_ACTIVE_CALL', '通话已经结束，请重新拨打。');
    call.generation = { llmChars: 0, ttsBytes: 0, ttsExpectedBytes: 0, updatedAt: now };
    await this.refreshMemoryCache();
    let agent; try { agent = await this.ensureAgent(call); } catch (error) { if (error instanceof AppError) throw error; throw new AppError('SESSION_RECONNECT_FAILED', '通话中的会话连接断开了：' + (error.message || String(error))); }
    if (agent.status && agent.status !== 'idle') throw new AppError('SESSION_BUSY', '所选会话正在处理其他任务，请稍后再试。');
    this.injectCallPrompt(call, agent);
    const raw = await this.sendToAgent(call, agent, text);
    const reply = await this.finalizeSpokenReply(call, raw, { userText: text });
    const at = Date.now(); call.transcript.push({ role: 'user', text, at: now }, { role: 'assistant', text: reply.speech, at }); call.lastActivityAt = at;
    this.syncCallState(call); await this.persistState();
    const job = this.memoryQueue.run(() => this.updateMemoryFromTurn(call, text, reply.speech));
    const wrapped = job.then(() => undefined, () => undefined); call.memoryJob = wrapped; call.memoryPending = true; wrapped.finally(() => { if (call.memoryJob === wrapped) call.memoryPending = false; });
    const segments = splitSpeechSegments(reply.speech, 240);
    return { callId: call.id, userText: text, assistantText: reply.speech, speechText: reply.speech, segments, stage: reply.stage, language: reply.language, languageFallback: reply.languageFallback, model: call.model, memoryPending: true, lastMemoryUpdate: call.lastMemoryUpdate || null };
  }
  async decideSilenceNudge(call, kind) {
    try {
      await this.refreshMemoryCache();
      const prompt = buildSilenceDecisionPrompt({ settings: this.state.settings, memoryText: this.memoryCache.path === this.state.settings.memoryPath ? this.memoryCache.content : '', transcript: call.transcript, kind, nickname: this.state.settings.nickname });
      const raw = await this.generateText(call.model, prompt, { maxTokens: 300, temperature: 0.2 });
      return parseSilenceDecision(raw);
    } catch (error) { this.warn('silence decision failed', error.message); return false; }
  }

  /** 5s opener and 30/60/120s silence cues. No transcript pollution when the character chooses to stay quiet. */
  async callNudge(payload = {}) {
    await this.ready; const call = this.requireActive(payload.callId);
    const kind = String(payload.kind || '');
    if (!SILENCE_KINDS.includes(kind)) throw new AppError('BAD_NUDGE', '未知的沉默提示类型。');
    if (call.pendingTurn || call.nudging) throw new AppError('TURN_BUSY', '我还在回应上一句，稍等一下。');
    call.nudging = true;
    try {
      if (call.memoryJob) { try { await call.memoryJob; } catch {} }
      if (this.activeCall !== call || call.status !== 'active') throw new AppError('NO_ACTIVE_CALL', '通话已经结束，请重新拨打。');
      if (kind !== 'opener') {
        const shouldSpeak = await this.decideSilenceNudge(call, kind);
        if (this.activeCall !== call || call.status !== 'active') throw new AppError('NO_ACTIVE_CALL', '通话已经结束，请重新拨打。');
        if (!shouldSpeak) return { callId: call.id, kind, speak: false };
      }
      await this.refreshMemoryCache();
      let agent; try { agent = await this.ensureAgent(call); } catch (error) { if (error instanceof AppError) throw error; throw new AppError('SESSION_RECONNECT_FAILED', '通话中的会话连接断开了：' + (error.message || String(error))); }
      if (agent.status && agent.status !== 'idle') throw new AppError('SESSION_BUSY', '所选会话正在处理其他任务，请稍后再试。');
      if (this.activeCall !== call || call.status !== 'active') throw new AppError('NO_ACTIVE_CALL', '通话已经结束，请重新拨打。');
      this.injectCallPrompt(call, agent);
      const cue = buildSilenceCue({ kind, nickname: this.state.settings.nickname, colloquial: !(this.state.settings.persona && this.state.settings.persona.colloquial === false) });
      const raw = await this.sendToAgent(call, agent, cue, { source: { kind: 'whale-voice-call', form: 'instructions', summary: 'Whale Voice Call ' + kind } });
      const lastUser = [...(call.transcript || [])].reverse().find(entry => entry.role === 'user');
      const reply = await this.finalizeSpokenReply(call, raw, { userText: lastUser && lastUser.text || '' });
      const at = Date.now(); call.transcript.push({ role: 'assistant', text: reply.speech, at }); call.lastActivityAt = at;
      this.syncCallState(call); await this.persistState();
      const segments = splitSpeechSegments(reply.speech, 240);
      return { callId: call.id, kind, speak: true, assistantText: reply.speech, speechText: reply.speech, segments, stage: reply.stage, language: reply.language, languageFallback: reply.languageFallback, model: call.model, lastMemoryUpdate: call.lastMemoryUpdate || null };
    } finally { call.nudging = false; }
  }

  async callSpeak(payload = {}) {
    await this.ready; const call = this.requireActive(payload.callId);
    const text = String(payload.text ?? '').trim(); if (!text) throw new AppError('EMPTY_SPEECH', '没有可朗读的文字。'); if (text.length > 5000) throw new AppError('SPEECH_TOO_LONG', '这一段文字太长，无法合成。');
    const voice = VOICES.some(item => item.id === this.state.settings.voice) ? this.state.settings.voice : 'stella';
    const generation = call.generation || (call.generation = { llmChars: 0, ttsBytes: 0, ttsExpectedBytes: 0, updatedAt: Date.now() });
    generation.ttsBytes = 0; generation.updatedAt = Date.now();
    const controller = new AbortController(); const timeout = setTimeout(() => controller.abort(new Error('tts timeout')), 120000); if (timeout.unref) timeout.unref();
    try {
      const spec = this.ctx.textToSpeech.resolve({ text, voice }); const chunks = [];
      generation.ttsExpectedBytes = estimateSpeechBytes(text, spec.provider.info.audio.sampleRate); generation.updatedAt = Date.now();
      for await (const chunk of this.ctx.textToSpeech.synthesize(spec, controller.signal)) { const bytes = Buffer.from(chunk); chunks.push(bytes); generation.ttsBytes += bytes.length; generation.updatedAt = Date.now(); }
      const pcm = Buffer.concat(chunks); if (pcm.length === 0) throw new Error('合成服务没有返回音频'); if (pcm.length % 2 !== 0) throw new Error('合成音频长度不是 16 位 PCM 的整数倍');
      return { audioBase64: pcm.toString('base64'), sampleRate: spec.provider.info.audio.sampleRate, durationMs: pcmBytesToMs(pcm.length, spec.provider.info.audio.sampleRate), bytes: pcm.length, voice: spec.voice, provider: spec.provider.info.id };
    } catch (error) { const code = error && error.code ? String(error.code).toUpperCase().replace(/-/g, '_') : 'FAILED'; throw new AppError('TTS_' + code, '云端合成没有成功：' + (error.message || String(error))); }
    finally { clearTimeout(timeout); }
  }

  async callProgress(payload = {}) {
    await this.ready; const call = this.requireActive(payload.callId); const generation = call.generation || {};
    return { llmChars: Math.max(0, Number(generation.llmChars) || 0), ttsBytes: Math.max(0, Number(generation.ttsBytes) || 0), ttsExpectedBytes: Math.max(0, Number(generation.ttsExpectedBytes) || 0), updatedAt: Number(generation.updatedAt) || 0 };
  }

  async endCall(payload = {}) {
    await this.ready; const call = this.activeCall; if (!call) return { ended: false };
    if (payload.callId && payload.callId !== call.id) throw new AppError('CALL_MISMATCH', '要挂断的通话不是当前通话。');
    const now = Date.now(); call.endedAt = now; call.durationMs = Math.max(0, now - call.startedAt); call.lastActivityAt = now; call.status = 'ended';
    const agent = call.scope && call.scope.agent; const pending = call.pendingTurn;
    const midReply = payload.midReply === true;
    call.endedMidReply = midReply;
    if (pending) { try { pending.abort(new AppError('CALL_ENDED', '通话已结束。')); } catch {} try { if (agent && typeof agent.cancel === 'function') agent.cancel({ kind: 'user' }); } catch {} }
    await this.notifyCallEnded(call, midReply, Boolean(pending), now);
    this.disposeCallScope(call); this.activeCall = null; this.syncCallState(call); await this.persistState();
    if (!this.options.disableScheduler) setImmediate(() => { this.generateDueCards(Date.now(), 'call-end').catch(error => this.warn('post-call card refresh failed', error.message)); });
    this.schedulePostCallFollowup(call, { midReply, pending: Boolean(pending), now, agent });
    return { ended: true, midReply, call: this.serializeCall(call), durationText: formatDuration(call.durationMs) };
  }

  pluginManagerService() { try { return typeof this.ctx.get === 'function' ? this.ctx.get('pluginManager') : this.ctx.pluginManager; } catch { return undefined; } }
  async currentVersion() {
    try { const pkg = JSON.parse(await fs.readFile(path.join(this.pluginRoot, 'package.json'), 'utf8')); return String(pkg && pkg.version || '0.1.0'); } catch { return '0.1.0'; }
  }
  installUpdateRuntime() {
    if (this.updateEventDisposers.length || !this.ctx || typeof this.ctx.on !== 'function') return;
    try {
      this.updateEventDisposers.push(this.ctx.on('plugin-manager/update-state', (payload) => {
        const job = this.updateJob; if (!job || !payload || payload.requestId !== job.requestId) return;
        const step = String(payload.step || '');
        if (['checking', 'removing', 'installing', 'restoring'].includes(step)) { job.phase = step; job.updatedAt = Date.now(); }
      }));
    } catch (error) { this.warn('update progress listener could not be installed', error.message); }
  }
  updateProbeTimeout() { return Math.max(100, Number(this.options.updateProbeTimeoutMs) || UPDATE_PROBE_TIMEOUT_MS); }
  updateCheckTimeout() { return Math.max(100, Number(this.options.updateCheckTimeoutMs) || UPDATE_CHECK_TIMEOUT_MS); }
  async updateRegistryCandidates(pm) {
    const candidates = [];
    const add = (url) => { const normalized = normalizeRegistryUrl(url); if (normalized && !candidates.includes(normalized)) candidates.push(normalized); };
    if (pm && typeof pm.registries === 'function') {
      try {
        const configured = await Promise.race([pm.registries(), new Promise(resolve => { const timer = setTimeout(() => resolve(null), 3000); if (timer && typeof timer.unref === 'function') timer.unref(); })]);
        if (configured && typeof configured === 'object') {
          add(configured.resolved); add(configured.registry);
          if (Array.isArray(configured.fallbackRegistries)) for (const fallback of configured.fallbackRegistries) add(fallback);
        }
      } catch (error) { this.warn('plugin registries could not be read', error.message); }
    }
    for (const registry of PUBLIC_UPDATE_REGISTRIES) add(registry);
    return candidates;
  }
  async probeRegistry(registry, { timeoutMs } = {}) {
    const fetchImpl = this.options.fetchImpl || globalThis.fetch;
    if (typeof fetchImpl !== 'function') return { registry, ok: false, latencyMs: 0, error: 'fetch unavailable' };
    const limit = Math.max(50, Number(timeoutMs) || this.updateProbeTimeout());
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), limit); if (timer && typeof timer.unref === 'function') timer.unref();
    const startedAt = Date.now();
    try {
      const response = await fetchImpl(registry + 'whale-voice-call/latest', { headers: { 'user-agent': 'whale-voice-call', accept: 'application/json' }, signal: controller.signal });
      const latencyMs = Date.now() - startedAt;
      if (!response || !response.ok) return { registry, ok: false, latencyMs, error: 'HTTP ' + (response && response.status || 0) };
      let data; try { data = await response.json(); } catch { return { registry, ok: false, latencyMs, error: 'invalid json' }; }
      const version = data && typeof data.version === 'string' ? data.version : '';
      if (!parseSemver(version)) return { registry, ok: false, latencyMs, error: 'invalid version' };
      return { registry, ok: true, latencyMs, version };
    } catch (error) {
      return { registry, ok: false, latencyMs: Date.now() - startedAt, error: error && error.message || String(error) };
    } finally { clearTimeout(timer); }
  }
  /** Probe every candidate registry in parallel and choose the fastest one that carries the newest (or target) version. */
  async selectUpdateRegistry(candidates, { targetVersion = '', timeoutMs } = {}) {
    const list = Array.isArray(candidates) ? candidates : [];
    if (!list.length) return null;
    const results = await Promise.all(list.map(registry => this.probeRegistry(registry, { timeoutMs: timeoutMs || this.updateProbeTimeout() })));
    let eligible = results.filter(item => item.ok && item.version);
    if (!eligible.length) return null;
    const target = String(targetVersion || '');
    if (target) {
      const withTarget = eligible.filter(item => compareSemver(item.version, target) >= 0);
      if (withTarget.length) eligible = withTarget;
    }
    let maxVersion = '';
    for (const item of eligible) if (!maxVersion || compareSemver(item.version, maxVersion) > 0) maxVersion = item.version;
    const newest = eligible.filter(item => compareSemver(item.version, maxVersion) === 0).sort((a, b) => a.latencyMs - b.latencyMs);
    const best = newest[0];
    return {
      registry: best.registry, latest: maxVersion, latencyMs: best.latencyMs,
      candidates: results.map(item => ({ registry: item.registry, ok: Boolean(item.ok), latencyMs: item.latencyMs || 0, version: item.version || '', error: item.error || '' })),
    };
  }
  async fetchWithTimeout(url, timeoutMs) {
    const fetchImpl = this.options.fetchImpl || globalThis.fetch;
    if (typeof fetchImpl !== 'function') return null;
    const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), Math.max(100, Number(timeoutMs) || 6000)); if (timer && typeof timer.unref === 'function') timer.unref();
    try {
      const response = await fetchImpl(url, { headers: { 'user-agent': 'whale-voice-call', accept: 'application/json' }, signal: controller.signal });
      if (!response || !response.ok) return null;
      return await response.json();
    } catch { return null; } finally { clearTimeout(timer); }
  }
  async fetchLatestPublished() {
    const picked = await this.selectUpdateRegistry([...PUBLIC_UPDATE_REGISTRIES], { timeoutMs: this.updateProbeTimeout() });
    if (picked) return { latest: picked.latest, source: 'npm', registry: picked.registry, url: 'https://www.npmjs.com/package/whale-voice-call' };
    const gh = await this.fetchWithTimeout('https://api.github.com/repos/Depthinker925/whale-voice-call/releases/latest', 6000);
    if (gh && typeof gh.tag_name === 'string' && parseSemver(gh.tag_name)) return { latest: gh.tag_name.replace(/^v/i, ''), source: 'github', url: gh.html_url || 'https://github.com/Depthinker925/whale-voice-call' };
    return null;
  }
  /** Check for plugin updates; probe network channels first and let DSH list versions from the fastest healthy one. */
  async checkForUpdate() {
    await this.ready;
    await this.ensureUpdateJobRestored();
    const current = await this.currentVersion();
    const pm = this.pluginManagerService();
    let pmReason = ''; let latest = current; let chosen = null; let refused = false;
    if (pm && typeof pm.listVersions === 'function') {
      const canProbe = Boolean(this.options.fetchImpl) || typeof pm.registries === 'function';
      if (canProbe) {
        try { chosen = await this.selectUpdateRegistry(await this.updateRegistryCandidates(pm), { timeoutMs: this.updateProbeTimeout() }); } catch (error) { this.warn('update channel probe failed', error.message); }
      }
      try {
        const signal = typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(this.updateCheckTimeout()) : undefined;
        const info = await pm.listVersions('whale-voice-call', chosen ? { registry: chosen.registry } : {}, signal);
        if (info && info.status === 'listed' && Array.isArray(info.versions)) {
          for (const item of info.versions) { const version = String(item && item.version || ''); if (parseSemver(version) && compareSemver(version, latest) > 0) latest = version; }
          if (chosen && compareSemver(chosen.latest, latest) > 0) latest = chosen.latest;
          const registry = normalizeRegistryUrl(info.registry) || (chosen && chosen.registry) || '';
          return { current, latest, updateAvailable: compareSemver(latest, current) > 0, updatable: true, source: 'dsh', registry, reason: '' };
        }
        if (info && info.status === 'refused') { refused = true; pmReason = String(info.reason || info.problem || '当前安装方式不支持自动更新'); }
      } catch (error) { pmReason = error && error.message || String(error); }
      if (!refused && chosen && compareSemver(chosen.latest, current) > 0 && typeof pm.updateBundle === 'function') {
        return { current, latest: chosen.latest, updateAvailable: true, updatable: true, source: 'dsh', registry: chosen.registry, reason: '' };
      }
    }
    const published = await this.fetchLatestPublished();
    if (published) {
      latest = published.latest;
      return { current, latest, updateAvailable: compareSemver(latest, current) > 0, updatable: false, source: published.source, registry: published.registry || '', url: published.url, reason: pmReason || '当前为本地或非插件市场安装，检测到新版本后请发布为 npm 包后通过 DSH 更新，或手动更新本地文件。' };
    }
    return { current, latest: current, updateAvailable: false, updatable: false, source: '', registry: '', reason: pmReason || '暂未在 npm 或 GitHub 查询到已发布版本' };
  }
  setUpdateJobPhase(job, phase) { if (!job || UPDATE_JOB_TERMINAL.has(job.phase)) return; job.phase = phase; job.updatedAt = Date.now(); }
  publicUpdateJob(job = this.updateJob) {
    if (!job) return null;
    return { id: job.id, target: job.target, phase: job.phase, registry: job.registry || '', active: UPDATE_JOB_ACTIVE.has(job.phase), startedAt: job.startedAt, updatedAt: job.updatedAt || job.startedAt, finishedAt: job.finishedAt || null, error: job.error || '', errorCode: job.errorCode || '', installed: job.installed || '' };
  }
  async persistUpdateJob(job) {
    if (!job || this.closed) return;
    try { await writeJsonAtomic(this.updateStateFile, { id: job.id, target: job.target, requestId: job.requestId, registry: job.registry || '', startedAt: job.startedAt, updatedAt: Date.now() }); }
    catch (error) { this.warn('update state could not be persisted', error.message); }
  }
  clearPersistedUpdateJob() { try { rmSync(this.updateStateFile, { force: true }); } catch {} }
  finishUpdateJob(job, phase, fields = {}) {
    if (!job) return;
    if (this.closed) return;
    job.phase = phase; job.finishedAt = Date.now(); job.updatedAt = job.finishedAt;
    if (fields.error !== undefined) job.error = fields.error;
    if (fields.errorCode !== undefined) job.errorCode = fields.errorCode;
    if (fields.installed !== undefined) job.installed = fields.installed;
    this.clearPersistedUpdateJob();
  }
  async ensureUpdateJobRestored() {
    if (this.updateRestoreChecked) return;
    this.updateRestoreChecked = true;
    try {
      const saved = await readJsonFile(this.updateStateFile, null);
      if (!saved || typeof saved !== 'object' || !saved.target || !saved.requestId) return;
      const startedAt = Number(saved.startedAt) || 0;
      if (!startedAt || Date.now() - startedAt > 30 * 60 * 1000) { this.clearPersistedUpdateJob(); return; }
      if (this.updateJob && UPDATE_JOB_ACTIVE.has(this.updateJob.phase)) return;
      const registry = normalizeRegistryUrl(saved.registry) || '';
      const job = { id: String(saved.id || newId('upd')), target: String(saved.target), requestId: String(saved.requestId), requestedRegistry: registry, registry, phase: 'confirming', startedAt, updatedAt: Date.now(), finishedAt: null, error: '', errorCode: '', installed: '' };
      this.updateJob = job;
      this.updateJobPromise = this.confirmRestoredUpdate(job).catch(error => { if (!this.closed) this.finishUpdateJob(job, 'failure', { error: error && error.message || String(error), errorCode: 'UPDATE_FAILED' }); });
    } catch (error) { this.warn('saved update state could not be restored', error.message); }
  }
  async confirmRestoredUpdate(job) {
    const pm = this.pluginManagerService();
    try { if (pm && typeof pm.waitForInstall === 'function') await pm.waitForInstall(job.requestId); } catch (error) { this.warn('waiting for restored update failed', error.message); }
    if (this.closed) return;
    const current = await this.currentVersion();
    if (compareSemver(current, job.target) >= 0) { this.finishUpdateJob(job, 'success', { installed: current }); return; }
    this.finishUpdateJob(job, 'failure', { error: '更新没有完成，旧版本仍在使用。请重试或手动下载最新版本。', errorCode: 'UPDATE_FAILED' });
  }
  async updateStatus() {
    await this.ready;
    await this.ensureUpdateJobRestored();
    return { job: this.publicUpdateJob(), current: await this.currentVersion(), serverNow: Date.now() };
  }
  async runUpdateJob(job, pm) {
    try {
      await this.persistUpdateJob(job);
      let target = job.target;
      let picked = null;
      try { picked = await this.selectUpdateRegistry(await this.updateRegistryCandidates(pm), { targetVersion: target, timeoutMs: this.updateProbeTimeout() }); } catch (error) { this.warn('update channel probe failed', error.message); }
      if (!target) {
        if (picked && picked.latest) target = picked.latest;
        else if (typeof pm.listVersions === 'function') {
          let info = null;
          try { info = await pm.listVersions('whale-voice-call', {}, typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(this.updateCheckTimeout()) : undefined); } catch {}
          if (info && info.status === 'listed' && Array.isArray(info.versions)) {
            for (const item of info.versions) { const version = String(item && item.version || ''); if (parseSemver(version) && (!target || compareSemver(version, target) > 0)) target = version; }
            const infoRegistry = normalizeRegistryUrl(info.registry); if (infoRegistry && !job.registry) job.registry = infoRegistry;
          } else {
            const reason = info && (info.reason || info.problem) || '未能读取可用版本';
            throw new AppError('NOT_UPDATABLE', '当前插件无法自动更新：' + reason + '。' + (info && info.reason ? '' : '请手动下载最新版本。'));
          }
        }
        if (!target) throw new AppError('NO_UPDATE_VERSION', '没有找到可用的新版本。');
        job.target = target; job.updatedAt = Date.now();
      }
      const current = await this.currentVersion();
      if (!parseSemver(target) || compareSemver(target, current) <= 0) throw new AppError('UP_TO_DATE', '当前已经是最新版本。');
      let registry = job.requestedRegistry || (picked && picked.registry) || job.registry || '';
      if (picked) {
        const withTarget = (picked.candidates || []).filter(item => item.ok && item.version && compareSemver(item.version, target) >= 0).sort((a, b) => a.latencyMs - b.latencyMs)[0];
        if (withTarget) registry = withTarget.registry; else if (picked.registry) registry = picked.registry;
      }
      job.registry = registry; job.updatedAt = Date.now();
      this.setUpdateJobPhase(job, 'checking');
      await this.persistUpdateJob(job);
      const result = await pm.updateBundle('whale-voice-call', target, { ...(registry ? { registry } : {}), requestId: job.requestId });
      if (this.closed) return { updated: false, version: '', error: 'plugin reloaded during update' };
      const change = result && result.result;
      const failed = result && Object.prototype.hasOwnProperty.call(result, 'step')
        ? result.step !== 'install' || !change || change.application === 'failed' || change.application === 'cancelled'
        : Boolean(change && (change.application === 'failed' || change.application === 'cancelled'));
      if (failed) {
        const detail = change && change.error && (change.error.message || change.error.diagnostic) || (result && result.step ? '停在步骤 ' + result.step : '没有拿到更新结果');
        const restored = result && result.restore && result.restore.application !== 'failed' && result.restore.application !== 'cancelled' ? '（已恢复旧版本）' : '';
        const at = change && change.failedAt ? '（失败位置：' + String(change.failedAt) + '）' : '';
        throw new AppError('UPDATE_FAILED', 'DSH 自动更新失败：' + detail + restored + at + '。请手动下载最新版本。');
      }
      this.finishUpdateJob(job, 'success', { installed: target });
      return { updated: true, version: target, result };
    } catch (error) {
      if (this.closed) return { updated: false, version: '', error: 'plugin reloaded during update' };
      const code = error instanceof AppError ? error.code : 'UPDATE_FAILED';
      const message = error instanceof AppError ? error.message : 'DSH 自动更新失败：' + (error && error.message || String(error));
      this.finishUpdateJob(job, 'failure', { error: message, errorCode: code });
      return { updated: false, version: '', error: message };
    }
  }
  /** Start a background update job and return at once; poll update.status for progress. */
  async applyUpdate(payload = {}) {
    await this.ready;
    await this.ensureUpdateJobRestored();
    const pm = this.pluginManagerService();
    if (!pm || typeof pm.updateBundle !== 'function') throw new AppError('UPDATE_UNAVAILABLE', '当前 DSH 插件管理接口不可用，无法自动更新。');
    if (this.updateJob && UPDATE_JOB_ACTIVE.has(this.updateJob.phase)) return { accepted: true, reused: true, job: this.publicUpdateJob(this.updateJob) };
    const target = String(payload.version || '').trim();
    if (target && !parseSemver(target)) throw new AppError('BAD_UPDATE_VERSION', '更新版本号格式不正确。');
    const requestedRegistry = normalizeRegistryUrl(payload.registry || '');
    const job = { id: newId('upd'), target, requestId: randomUUID(), requestedRegistry, registry: requestedRegistry, phase: 'starting', startedAt: Date.now(), updatedAt: Date.now(), finishedAt: null, error: '', errorCode: '', installed: '' };
    this.updateJob = job;
    this.installUpdateRuntime();
    this.updateJobPromise = this.runUpdateJob(job, pm).catch(error => { if (!this.closed) this.finishUpdateJob(job, 'failure', { error: error && error.message || String(error), errorCode: 'UPDATE_FAILED' }); });
    return { accepted: true, reused: false, job: this.publicUpdateJob(job) };
  }

  async bootstrap(payload = {}) {
    await this.ready;
    if (this.phoneHttpsPromise) { try { await this.phoneHttpsPromise; } catch {} }
    let sessions = []; let sessionError = ''; if (payload.includeSessions !== false) { try { const result = await this.sessions(); sessions = result.items; } catch (error) { sessionError = error.message || String(error); } }
    return { version: await this.currentVersion(), settings: publicSettings(this.state.settings), sessions, sessionError, languages: LANGUAGES, voices: VOICES, speech: this.speechStatus(), tts: this.ttsStatus(), phoneAccess: this.phoneAccessStatus(), memory: this.memorySummary(), cards: this.listCards(), cardStyles: CARD_STYLES, activeCall: this.activeCall ? this.publicCall(this.activeCall) : null, recentCalls: this.recentCalls(), timezone: TIME_ZONE, serverNow: Date.now(), search: { setting: this.state.settings.allowSearch, toolNames: [...SEARCH_TOOL_NAMES] }, personaUndoAvailable: this.personaUndoAvailable(), defaultPersonaPrompt: DEFAULT_PERSONA_PROMPT, lastSessionsRefreshAt: this.state.lastSessionsRefreshAt, live2d: await this.live2dStatus() };
  }
  recentCalls() {
    return Object.values(this.state.calls).filter(call => call && call.endedAt).sort((a, b) => b.startedAt - a.startedAt).slice(0, 6).map(call => ({ id: call.id, sessionId: call.sessionId, sessionTitle: call.sessionTitle || '', startedAt: call.startedAt, endedAt: call.endedAt, durationMs: call.durationMs, durationText: formatDuration(call.durationMs), model: call.model, turns: (call.transcript || []).length, lastMemoryUpdate: call.lastMemoryUpdate || null }));
  }
  async stateSnapshot(payload = {}) { await this.ready; return { serverNow: Date.now(), activeCall: this.activeCall ? this.publicCall(this.activeCall) : null, cards: this.listCards(), recentCalls: this.recentCalls(), memory: this.memorySummary() }; }

  async saveSettings(payload = {}) {
    await this.ready; const patch = payload.settings && typeof payload.settings === 'object' ? payload.settings : payload;
    if (this.activeCall && Object.prototype.hasOwnProperty.call(patch, 'sessionId') && String(patch.sessionId ?? '').trim() !== this.state.settings.sessionId) throw new AppError('CALL_ACTIVE', '通话中不能更换会话，请先挂断。');
    const previousPrompt = this.state.settings.persona.prompt;
    let next; try { next = mergeSettings(this.state.settings, patch, this.dataDir); } catch (error) { if (error instanceof SettingsError) throw new AppError('BAD_SETTINGS', error.message); throw error; }
    const previousCardStyle = this.currentCardStyle();
    if (Object.prototype.hasOwnProperty.call(patch, 'sessionId') && next.sessionId) await this.ensureSessionMode(next.sessionId);
    let selectedSession = null;
    if (next.sessionId && next.sessionId !== this.state.settings.sessionId) selectedSession = await this.inspectSession(next.sessionId);
    const old = this.state.settings;
    if (Object.prototype.hasOwnProperty.call(patch, 'persona') && next.persona.prompt !== previousPrompt) {
      this.state.personaUndo = { prompt: previousPrompt, used: false, at: Date.now() };
    }
    this.state.settings = next;
    if (next.memoryPath !== old.memoryPath) await this.refreshMemoryCache({ createDefault: true });
    await this.persistState();
    const readAvailabilityChanged = fileReadAvailable(next.fileReadMode) !== fileReadAvailable(old.fileReadMode);
    if (readAvailabilityChanged) { for (const entry of this.modeAgents.values()) { try { if (entry && entry.agent && !entry.agent.disposed && entry.agent.ctx && entry.agent.ctx.tools) this.installModeTools(entry.agent, entry, entry.agent.ctx.tools); } catch (error) { this.warn('settings change could not refresh mode tools', error.message); } } }
    if (this.activeCall && (next.allowSearch !== old.allowSearch || readAvailabilityChanged)) { try { const agent = await this.ensureAgent(this.activeCall); this.disposeCallScope(this.activeCall); await this.applyCallScope(this.activeCall, agent); } catch (error) { this.warn('settings change could not reapply active call scope', error.message); } }
    if (next.cards.style !== previousCardStyle) await this.refreshCardStyles(next.cards.style);
    if (!this.options.disableScheduler) this.scheduleNextCardTimer();
    return { settings: publicSettings(this.state.settings), selectedSession, memory: this.memorySummary(), speech: this.speechStatus(), tts: this.ttsStatus(), cards: this.listCards(), activeCall: this.activeCall ? this.publicCall(this.activeCall) : null, personaUndoAvailable: this.personaUndoAvailable(), defaultPersonaPrompt: DEFAULT_PERSONA_PROMPT, lastSessionsRefreshAt: this.state.lastSessionsRefreshAt, live2d: await this.live2dStatus() };
  }
  async sessions() {
    await this.ready;
    const items = await this.listSessionsForUi();
    const refreshedAt = Date.now();
    this.state.lastSessionsRefreshAt = refreshedAt;
    await this.persistState();
    return { items, refreshedAt };
  }

  async workspacesList() {
    await this.ready;
    const registry = this.workspaceService();
    if (!registry || typeof registry.list !== 'function') throw new AppError('WORKSPACES_UNAVAILABLE', '当前 DSH 没有提供工作区列表，无法选择新建会话的位置。');
    const items = [];
    for (const workspace of registry.list()) {
      let dir = '';
      try {
        if (registry.environments && typeof registry.environments.mainDirectory === 'function') dir = registry.environments.mainDirectory(workspace.defaultEnvironmentId);
        else if (typeof workspace.path === 'string') dir = workspace.path;
      } catch {}
      if (!dir) continue;
      items.push({ id: String(workspace.id), title: String(workspace.title || '未命名工作区'), path: dir });
    }
    return { items };
  }

  async createWhaleSession(payload = {}) {
    await this.ready;
    const workspaceId = String(payload.workspaceId || '').trim();
    if (!workspaceId) throw new AppError('BAD_WORKSPACE', '请先选择会话工作区位置。');
    if (this.activeCall) throw new AppError('CALL_ACTIVE', '通话中不能新建并切换会话，请先挂断。');
    const registry = this.workspaceService();
    const workspace = registry && typeof registry.get === 'function' ? registry.get(workspaceId) : undefined;
    if (!workspace) throw new AppError('WORKSPACE_NOT_FOUND', '所选工作区不存在或已经被移除。');
    const presets = this.presetService();
    if (!presets) throw new AppError('PRESET_UNAVAILABLE', '当前 DSH 没有提供 Agent 预设服务，无法创建“鲸语来电”会话。');
    let presetInfo = null;
    try {
      if (typeof presets.resolve === 'function') presetInfo = await presets.resolve(MODE_PRESET);
      else if (typeof presets.list === 'function') presetInfo = (await presets.list()).find(item => item.id === MODE_PRESET) || null;
    } catch { presetInfo = null; }
    if (!presetInfo || presetInfo.broken) throw new AppError('PRESET_UNAVAILABLE', '“鲸语来电”预设还没有加载成功，请重新启用插件或重启 DSH 后再试。');
    let created;
    try { created = await this.ctx.sessionController.create({ workspaceId, agentPreset: MODE_PRESET }); }
    catch (error) { throw new AppError('NEW_SESSION_FAILED', '新建“鲸语来电”会话失败：' + (error && error.message || String(error))); }
    const sessionId = String(created && created.sessionId || '');
    if (!sessionId) throw new AppError('NEW_SESSION_FAILED', '新建会话没有返回会话编号。');
    let saved;
    try { saved = await this.saveSettings({ sessionId }); }
    catch (error) { throw new AppError('NEW_SESSION_SELECT_FAILED', '新会话已经创建（' + sessionId + '），但保存为通话会话失败：' + (error && error.message || String(error))); }
    let promptAccepted = false; let warning = '';
    try {
      await this.ctx.sessionController.prompt({
        requestId: 'wvc-new-' + randomUUID(), sessionId, mode: 'queue',
        content: [{ type: 'text', text: 'Hi' }], clientTimeZone: TIME_ZONE,
      }, AbortSignal.timeout(30000));
      promptAccepted = true;
      const agent = this.ctx.agents && this.ctx.agents.get(sessionId);
      if (agent) this.ensureModeAgent(agent);
    } catch (error) {
      warning = '会话已经创建并设为通话会话，但发送“Hi”失败：' + (error && error.message || String(error));
    }
    return { ...saved, newSession: { id: sessionId, agentPreset: created.agentPreset || MODE_PRESET }, promptAccepted, warning };
  }

  personaUndoAvailable() { return Boolean(this.state.personaUndo && !this.state.personaUndo.used); }

  async restorePreviousPersona() {
    await this.ready;
    const undo = this.state.personaUndo;
    if (!undo || undo.used) throw new AppError('NO_PERSONA_UNDO', '没有可恢复的上一版人设，或这次恢复已经用过了。');
    undo.used = true;
    await this.persistState();
    return { prompt: undo.prompt, undoAvailable: false, defaultPersonaPrompt: DEFAULT_PERSONA_PROMPT };
  }

  async memoryRead(payload = {}) {
    await this.ready; const file = resolveMemoryPath(payload.path ?? this.state.settings.memoryPath, this.dataDir);
    try { const content = await readTextLimited(file, MAX_MEMORY_UI_BYTES); return { path: file, exists: true, content, baseHash: sha256(content), autoEntries: extractAutoEntries(content).length }; }
    catch (error) { if (error && error.code === 'ENOENT') { const content = defaultMemoryTemplate(); return { path: file, exists: false, content, baseHash: sha256(''), autoEntries: 0 }; } throw new AppError('MEMORY_READ_FAILED', '读取记忆文件失败：' + (error.message || String(error))); }
  }
  async memorySave(payload = {}) {
    await this.ready; let file; try { file = resolveMemoryPath(payload.path ?? this.state.settings.memoryPath, this.dataDir); } catch (error) { throw new AppError('BAD_MEMORY_PATH', error.message); }
    const content = String(payload.content ?? ''); if (Buffer.byteLength(content, 'utf8') > MAX_MEMORY_UI_BYTES) throw new AppError('MEMORY_TOO_LARGE', '记忆文件超过 256 KiB，请缩小后再保存。');
    await this.memoryFileQueue.run(async () => {
      let current = ''; try { current = await readTextLimited(file, MAX_MEMORY_UI_BYTES); } catch (error) { if (!(error && error.code === 'ENOENT')) throw new AppError('MEMORY_READ_FAILED', '保存前读取记忆文件失败：' + (error.message || String(error))); }
      if (payload.baseHash && sha256(current) !== payload.baseHash) { const error = new AppError('MEMORY_CONFLICT', '记忆文件刚被自动更新或被别处修改了。已载入最新内容，请检查后再保存。'); error.extra = { content: current, baseHash: sha256(current), path: file }; throw error; }
      await ensureDir(path.dirname(file)); await writeTextAtomic(file, content);
    });
    let undoCleared = false; if (this.state.memoryUndo && this.state.memoryUndo.path === file) { this.state.memoryUndo = null; undoCleared = true; }
    const pathChanged = file !== this.state.settings.memoryPath;
    if (pathChanged) this.state.settings = mergeSettings(this.state.settings, { memoryPath: file }, this.dataDir);
    if (undoCleared || pathChanged) await this.persistState();
    this.memoryCache = { path: file, content, exists: true };
    return { path: file, content, baseHash: sha256(content), autoEntries: extractAutoEntries(content).length, undoAvailable: false };
  }
  async memoryUndo() {
    await this.ready; const undo = this.state.memoryUndo; if (!undo) throw new AppError('NO_UNDO', '没有可撤销的自动记忆更新。');
    let current = ''; try { current = await readTextLimited(undo.path, MAX_MEMORY_UI_BYTES); } catch (error) { if (!(error && error.code === 'ENOENT')) throw new AppError('MEMORY_READ_FAILED', '读取记忆文件失败：' + (error.message || String(error))); }
    if (sha256(current) !== undo.afterHash) throw new AppError('MEMORY_CONFLICT', '自动更新之后记忆文件又被修改过，无法安全撤销。请直接编辑文件。');
    await this.memoryFileQueue.run(async () => { await writeTextAtomic(undo.path, undo.before); });
    this.state.memoryUndo = null; this.memoryCache = { path: undo.path, content: undo.before, exists: true }; await this.persistState();
    return { path: undo.path, content: undo.before, baseHash: sha256(undo.before), autoEntries: extractAutoEntries(undo.before).length };
  }
  /** Restore the selected memory file to the initial template; used by the confirmed "恢复默认" action. */
  async memoryReset(payload = {}) {
    await this.ready;
    let file; try { file = resolveMemoryPath(payload.path ?? this.state.settings.memoryPath, this.dataDir); } catch (error) { throw new AppError('BAD_MEMORY_PATH', error.message); }
    const content = defaultMemoryTemplate();
    await this.memoryFileQueue.run(async () => { await ensureDir(path.dirname(file)); await writeTextAtomic(file, content); });
    let changed = false;
    if (this.state.memoryUndo && this.state.memoryUndo.path === file) { this.state.memoryUndo = null; changed = true; }
    if (file !== this.state.settings.memoryPath) { this.state.settings = mergeSettings(this.state.settings, { memoryPath: file }, this.dataDir); changed = true; }
    if (changed) await this.persistState();
    this.memoryCache = { path: file, content, exists: true };
    return { path: file, content, baseHash: sha256(content), autoEntries: 0, undoAvailable: false };
  }
  async cardsGenerate(payload = {}) { await this.ready; const date = payload.date && /^\d{4}-\d{2}-\d{2}$/.test(payload.date) ? payload.date : dateKeyOf(Date.now()); if (this.state.deletedCards && this.state.deletedCards[date]) { delete this.state.deletedCards[date]; await this.persistState(); } return this.generateCardForDate(date, Date.now(), 'manual'); }
  async cardsList() { await this.ready; return this.listCards(); }
  async cardFile(payload = {}) { await this.ready; const date = String(payload.date || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new AppError('BAD_DATE', '卡片日期格式不正确'); const card = this.state.cards[date]; if (!card) throw new AppError('CARD_NOT_FOUND', '还没有这一天的卡片'); const format = payload.format === 'svg' ? 'svg' : 'png'; if (format === 'png' && !card.hasPng) throw new AppError('CARD_NOT_FOUND', '这一天的 PNG 尚未生成'); const file = format === 'svg' ? card.svgPath : card.pngPath; try { return { bytes: await fs.readFile(file), contentType: format === 'svg' ? 'image/svg+xml; charset=utf-8' : 'image/png', filename: 'whale-voice-call-' + date + '.' + format }; } catch { throw new AppError('CARD_NOT_FOUND', '卡片文件不存在了'); } }

  async dispatch(action, payload) {
    switch (action) {
      case 'bootstrap': return this.bootstrap(payload);
      case 'state': return this.stateSnapshot(payload);
      case 'update.current': return { version: await this.currentVersion() };
      case 'sessions.list': return this.sessions();
      case 'modes.list': return { items: await this.availableModes() };
      case 'mode.restore': return this.restoreMode(payload);
      case 'workspaces.list': return this.workspacesList();
      case 'sessions.createWhale': return this.createWhaleSession(payload);
      case 'deploy.status': return this.deployStatus();
      case 'deploy.start': return this.deployStart();
      case 'phoneAccess.status': return this.phoneAccessStatus();
      case 'phoneAccess.install': return this.installPhoneAccess();
      case 'chatOptimize.status': return this.chatOptimizeStatus();
      case 'chatOptimize.install': return this.installChatOptimize(payload);
      case 'persona.restorePrevious': return this.restorePreviousPersona();
      case 'settings.save': return this.saveSettings(payload);
      case 'update.check': return this.checkForUpdate();
      case 'update.apply': return this.applyUpdate(payload);
      case 'update.status': return this.updateStatus();
      case 'memory.read': return this.memoryRead(payload);
      case 'memory.save': return this.memorySave(payload);
      case 'memory.undo': return this.memoryUndo(payload);
      case 'memory.reset': return this.memoryReset(payload);
      case 'call.start': return this.startCall(payload);
      case 'call.transcribe': return this.transcribe(payload);
      case 'call.turn': return this.callTurn(payload);
      case 'call.nudge': return this.callNudge(payload);
      case 'call.speak': return this.callSpeak(payload);
      case 'call.progress': return this.callProgress(payload);
      case 'call.end': return this.endCall(payload);
      case 'cards.generate': return this.cardsGenerate(payload);
      case 'cards.list': return this.cardsList();
      case 'cards.delete': return this.cardsDelete(payload);
      case 'cards.preview': return this.cardsPreview();
      case 'card.file': return this.cardFile(payload);
      default: throw new AppError('NOT_FOUND', '没有这个操作：' + action);
    }
  }

  async handle(req, res) {
    try {
      const url = new URL(req.url || '/', 'http://whale.local'); let rel = url.pathname.slice(API_PREFIX.length).replace(/^\/+/, '');
      if (req.method === 'GET' && rel === 'card-file') {
        const result = await this.cardFile({ date: url.searchParams.get('date'), format: url.searchParams.get('format') || 'png' });
        const disposition = url.searchParams.get('download') === '1' ? 'attachment' : 'inline'; const safeName = result.filename.replace(/[^a-zA-Z0-9._-]/g, '_');
        res.writeHead(200, { 'content-type': result.contentType, 'content-length': result.bytes.length, 'cache-control': 'private, max-age=0, must-revalidate', 'content-disposition': disposition + '; filename="' + safeName + '"' }); res.end(result.bytes); return;
      }
      if (req.method === 'GET' && rel === 'hangup-sound') {
        const name = url.searchParams.get('name');
        if (!['wood', 'glass'].includes(name)) { sendJson(res, 404, { ok: false, error: { code: 'SOUND_NOT_FOUND', message: '没有这个挂断音' } }); return; }
        try {
          const bytes = await fs.readFile(path.join(this.pluginRoot, 'assets', 'hangup', name + '.wav'));
          res.writeHead(200, { 'content-type': 'audio/wav', 'content-length': bytes.length, 'cache-control': 'private, max-age=604800', 'etag': '"' + name + '-' + bytes.length + '"' });
          res.end(bytes); return;
        } catch { sendJson(res, 404, { ok: false, error: { code: 'SOUND_NOT_FOUND', message: '挂断音文件不存在' } }); return; }
      }
      if (req.method === 'GET' && rel.startsWith('live2d/')) { await this.live2d.handleGet(rel, url, res); return; }
      if (req.method === 'GET' && rel === 'progress-frames.json') {
        try {
          const bytes = await fs.readFile(path.join(this.pluginRoot, 'assets', 'progress-frames.json'));
          res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'content-length': bytes.length, 'cache-control': 'private, max-age=604800', 'etag': '"progress-frames-' + bytes.length + '"' });
          res.end(bytes); return;
        } catch { sendJson(res, 404, { ok: false, error: { code: 'ASSET_NOT_FOUND', message: '进度动画数据不存在' } }); return; }
      }
      if (req.method !== 'POST') { sendJson(res, 405, { ok: false, error: { code: 'METHOD_NOT_ALLOWED', message: '只接受 POST 请求' } }); return; }
      let payload = {}; const raw = await readBody(req, MAX_HTTP_BODY); if (raw.length > 0) { try { payload = JSON.parse(raw.toString('utf8')); } catch { sendJson(res, 400, { ok: false, error: { code: 'BAD_JSON', message: '请求正文不是有效 JSON' } }); return; } if (!payload || typeof payload !== 'object' || Array.isArray(payload)) { sendJson(res, 400, { ok: false, error: { code: 'BAD_REQUEST', message: '请求正文格式不正确' } }); return; } }
      const value = await this.dispatch(rel, payload); sendJson(res, 200, { ok: true, value });
    } catch (error) {
      const code = error && error.code ? String(error.code) : 'INTERNAL'; const message = error && error.message ? error.message : String(error);
      if (code === 'INTERNAL') this.warn('request failed', error && error.stack || message);
      const body = { ok: false, error: { code, message } }; if (error && error.extra !== undefined) body.error.extra = error.extra;
      try { sendJson(res, 200, body); } catch { try { res.end(); } catch {} }
    }
  }
}
