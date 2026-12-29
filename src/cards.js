/** Local-time card scheduling, conversation aggregation, style dispatch and PNG rasterization. */
import fs from 'node:fs';
import path from 'node:path';
import { CARD_STYLES, CARD_STYLE_IDS, DEFAULT_CARD_STYLE, normalizeCardStyle, CARD_WIDTH, CARD_HEIGHT, escapeXml, wrapSvgText, renderStyledCardSvg, durationLabel, sampleCardData } from './card-styles.js';

export { CARD_STYLES, CARD_STYLE_IDS, DEFAULT_CARD_STYLE, normalizeCardStyle, CARD_WIDTH, CARD_HEIGHT, escapeXml, wrapSvgText, sampleCardData };
/** Used for the settings "last refreshed" display; cards themselves follow the computer's local time. */
export const TIME_ZONE = 'Asia/Shanghai';
export const CARD_HOUR = 22;

function pad2(value) { return String(value).padStart(2, '0'); }
function pad4(value) { return String(value).padStart(4, '0'); }

/** Calendar fields in the computer's local time zone. */
export function localParts(ms = Date.now()) {
  const d = new Date(ms);
  return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes(), second: d.getSeconds() };
}
export function dateKeyOf(ms = Date.now()) {
  const p = localParts(ms);
  return pad4(p.year) + '-' + pad2(p.month) + '-' + pad2(p.day);
}
export function timeOf(ms = Date.now()) {
  const p = localParts(ms);
  return pad2(p.hour) + ':' + pad2(p.minute);
}
/** Local 22:00 on that calendar date (follows the computer's time zone and DST rules). */
export function scheduledAtForDate(dateKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) throw new Error('日期格式应为 YYYY-MM-DD');
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d, CARD_HOUR, 0, 0, 0);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) throw new Error('无效日期');
  return dt.getTime();
}
export function addDays(dateKey, days) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  return pad4(dt.getFullYear()) + '-' + pad2(dt.getMonth() + 1) + '-' + pad2(dt.getDate());
}
export function nextCardTime(now = Date.now()) {
  const today = dateKeyOf(now);
  const due = scheduledAtForDate(today);
  if (now < due) return due;
  return scheduledAtForDate(addDays(today, 1));
}
export function formatClock(ms) {
  const sec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return h > 0 ? h + ':' + pad2(m) + ':' + pad2(s) : pad2(m) + ':' + pad2(s);
}
export function formatDuration(ms) {
  const sec = Math.max(0, Math.round(Number(ms || 0) / 1000));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  if (h > 0) return h + ' 小时 ' + m + ' 分';
  return m + ' 分 ' + pad2(s) + ' 秒';
}
export function formatDurationEn(ms) { return durationLabel(ms); }

function modelOf(entry) {
  const raw = entry && entry.model;
  if (typeof raw === 'string') return { provider: '', model: raw };
  if (raw && typeof raw === 'object') return { provider: String(raw.provider ?? ''), model: String(raw.model ?? raw.id ?? raw.label ?? '') };
  return { provider: '', model: '' };
}
export function modelDisplay(model) { const m = modelOf({ model }); return m.model || m.provider || 'Unknown model'; }

function callEntriesOf(call) {
  const entries = Array.isArray(call && call.transcript) ? call.transcript : [];
  return entries.filter(entry => entry && (entry.role === 'user' || entry.role === 'assistant') && String(entry.text || '').trim())
    .map(entry => ({ role: entry.role, text: String(entry.text), at: Number(entry.at) || Number(call.startedAt) || 0 }));
}

/**
 * Aggregate one local calendar day from ended calls and persisted text dialogues.
 * A call only counts when the user actually spoke; an opener-only call is treated as blank.
 */
export function aggregateDay(calls, dateKey, dialogues = []) {
  const endedCalls = (Array.isArray(calls) ? calls : [])
    .filter(call => call && call.startedAt && (call.endedAt || call.status === 'ended') && dateKeyOf(call.startedAt) === dateKey)
    .sort((a, b) => a.startedAt - b.startedAt);
  const callsWithEntries = endedCalls.map(call => ({ call, entries: callEntriesOf(call) }));
  const qualifying = callsWithEntries.filter(item => item.entries.some(entry => entry.role === 'user'));
  const textEntries = (Array.isArray(dialogues) ? dialogues : [])
    .filter(entry => entry && entry.at && String(entry.text || '').trim() && dateKeyOf(entry.at) === dateKey)
    .map(entry => ({
      id: entry.id || '',
      role: entry.role === 'assistant' ? 'assistant' : 'user',
      text: String(entry.text),
      at: Number(entry.at),
      source: 'text',
      sessionId: String(entry.sessionId || ''),
      model: modelOf(entry),
    }))
    .sort((a, b) => a.at - b.at);
  const models = []; const seen = new Set();
  const addModel = raw => {
    const m = modelOf({ model: raw });
    if (!m.provider && !m.model) return;
    const key = m.provider + '\0' + m.model;
    if (!seen.has(key)) { seen.add(key); models.push(m); }
  };
  for (const item of qualifying) addModel(item.call.model);
  for (const entry of textEntries) addModel(entry.model);
  const combined = [];
  for (const item of qualifying) {
    for (const entry of item.entries) combined.push({ ...entry, source: 'call' });
  }
  for (const entry of textEntries) combined.push(entry);
  combined.sort((a, b) => a.at - b.at);
  const durationMs = qualifying.reduce((sum, item) => sum + Math.max(0, Number(item.call.durationMs ?? ((item.call.endedAt ?? item.call.lastActivityAt ?? item.call.startedAt) - item.call.startedAt))), 0);
  const firstCall = qualifying[0] && qualifying[0].call;
  const firstAt = combined.length ? combined[0].at : (firstCall ? firstCall.startedAt : null);
  return {
    date: dateKey,
    calls: qualifying.map(item => item.call),
    dialogues: textEntries,
    callCount: qualifying.length,
    messageCount: combined.length,
    firstStartedAt: firstAt,
    firstCallTime: firstCall ? timeOf(firstCall.startedAt) : '',
    durationMs,
    models,
    modelLabels: models.map(m => m.model || m.provider),
    transcript: combined.map(entry => ({ role: entry.role, text: entry.text, at: entry.at, source: entry.source })),
    hasInteraction: combined.length > 0,
  };
}

export function timingLabel(date, generatedAt) {
  const due = scheduledAtForDate(date);
  const gk = dateKeyOf(generatedAt);
  if (gk === date && Math.abs(generatedAt - due) <= 120000) return '准点 22:00';
  if (gk === date) return generatedAt < due ? '计划 22:00 · 手动成稿 ' + timeOf(generatedAt) : '计划 22:00 · 成稿 ' + timeOf(generatedAt);
  return '计划 22:00 · 补做 ' + gk.slice(5) + ' ' + timeOf(generatedAt);
}

export function buildCardData({ aggregate, generatedAt, diary = '', diaryPending = false, style } = {}) {
  if (!aggregate || !aggregate.hasInteraction) throw new Error('当天没有可写入卡片的真实对话');
  const chosenStyle = normalizeCardStyle(style || aggregate.style);
  const pendingText = diaryPending ? 'Diary is still on its way.' : 'No entry was written today.';
  return {
    ...aggregate,
    style: chosenStyle,
    generatedAt,
    generatedDate: dateKeyOf(generatedAt),
    generatedTime: timeOf(generatedAt),
    catchUp: dateKeyOf(generatedAt) !== aggregate.date,
    timingLabel: timingLabel(aggregate.date, generatedAt),
    durationText: formatDurationEn(aggregate.durationMs),
    diary: String(diary || '').trim() || pendingText,
    diaryPending,
  };
}

/** Render the selected original art style. Defaults to Corporate Clean. */
export function renderCardSvg(data, style) {
  const chosen = normalizeCardStyle(style || (data && data.style));
  return renderStyledCardSvg({ ...(data || {}), style: chosen }, chosen);
}

function candidateFontFiles() {
  const dir = process.env.WINDIR ? path.join(process.env.WINDIR, 'Fonts') : '';
  if (!dir || !fs.existsSync(dir)) return [];
  return ['msyh.ttc', 'msyhbd.ttc', 'simsun.ttc', 'simhei.ttf', 'georgia.ttf', 'georgiai.ttf', 'arial.ttf', 'arialbd.ttf', 'times.ttf', 'timesi.ttf', 'segoeui.ttf', 'segoeuib.ttf', 'consola.ttf', 'consolab.ttf'].map(name => path.join(dir, name)).filter(file => fs.existsSync(file));
}

/** Rasterize an SVG string to PNG bytes with resvg. Font files are loaded from this computer; nothing is redistributed. */
export async function renderCardPng(svg) {
  const { Resvg } = await import('@resvg/resvg-js');
  const fontFiles = candidateFontFiles();
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'original' },
    font: { loadSystemFonts: true, defaultFontFamily: 'Microsoft YaHei', ...(fontFiles.length ? { fontFiles } : {}) },
  });
  const rendered = resvg.render();
  return rendered.asPng();
}
