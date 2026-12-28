/** Time, aggregation, editorial card layout and PNG rasterization. */
import fs from 'node:fs';
import path from 'node:path';
export const TIME_ZONE = 'Asia/Shanghai';
export const CARD_HOUR = 22;
export const CARD_WIDTH = 1200;
export const CARD_HEIGHT = 1600;

const partsFmt = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
export function zonedParts(ms = Date.now()) {
  const p = Object.fromEntries(partsFmt.formatToParts(new Date(ms)).filter(x => x.type !== 'literal').map(x => [x.type, x.value]));
  return { year: Number(p.year), month: Number(p.month), day: Number(p.day), hour: Number(p.hour), minute: Number(p.minute), second: Number(p.second) };
}
export function dateKeyOf(ms = Date.now()) { const p = zonedParts(ms); return `${String(p.year).padStart(4, '0')}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`; }
export function timeOf(ms = Date.now()) { const p = zonedParts(ms); return `${String(p.hour).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}`; }
export function scheduledAtForDate(dateKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) throw new Error('日期格式应为 YYYY-MM-DD');
  // Asia/Shanghai is a fixed UTC+08:00 zone. Keeping the explicit offset makes the schedule independent of host TZ.
  const ms = Date.parse(`${dateKey}T${String(CARD_HOUR).padStart(2, '0')}:00:00+08:00`);
  if (!Number.isFinite(ms)) throw new Error('无效日期');
  return ms;
}
export function addDays(dateKey, days) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const base = Date.UTC(y, m - 1, d) + days * 86400000;
  const dt = new Date(base);
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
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
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
export function formatDuration(ms) {
  const sec = Math.max(0, Math.round(Number(ms || 0) / 1000));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  if (h > 0) return `${h} 小时 ${m} 分`;
  return `${m} 分 ${String(s).padStart(2, '0')} 秒`;
}

function modelOf(call) {
  const raw = call?.model;
  if (typeof raw === 'string') return { provider: '', model: raw };
  if (raw && typeof raw === 'object') return { provider: String(raw.provider ?? ''), model: String(raw.model ?? raw.id ?? raw.label ?? '') };
  return { provider: '', model: '' };
}
export function modelDisplay(model) { const m = modelOf({ model }); return m.model || m.provider || '未知模型'; }

export function aggregateDay(calls, dateKey) {
  const list = (Array.isArray(calls) ? calls : []).filter(c => c && c.startedAt && (c.endedAt || c.status === 'ended') && dateKeyOf(c.startedAt) === dateKey).sort((a, b) => a.startedAt - b.startedAt);
  const durationMs = list.reduce((sum, c) => sum + Math.max(0, Number(c.durationMs ?? ((c.endedAt ?? c.lastActivityAt ?? c.startedAt) - c.startedAt))), 0);
  const models = []; const seen = new Set();
  for (const c of list) {
    const m = modelOf(c); const key = `${m.provider}\0${m.model}`;
    if (!seen.has(key) && (m.provider || m.model)) { seen.add(key); models.push(m); }
  }
  return {
    date: dateKey,
    calls: list,
    callCount: list.length,
    firstStartedAt: list[0]?.startedAt ?? null,
    firstCallTime: list[0] ? timeOf(list[0].startedAt) : '',
    durationMs,
    models,
    modelLabels: models.map(m => m.model || m.provider),
  };
}

export function timingLabel(date, generatedAt) {
  const due = scheduledAtForDate(date);
  const gk = dateKeyOf(generatedAt);
  if (gk === date && Math.abs(generatedAt - due) <= 120000) return '准点 22:00';
  if (gk === date) return generatedAt < due ? `计划 22:00 · 手动成稿 ${timeOf(generatedAt)}` : `计划 22:00 · 成稿 ${timeOf(generatedAt)}`;
  return `计划 22:00 · 补做 ${gk.slice(5)} ${timeOf(generatedAt)}`;
}

export function buildCardData({ aggregate, generatedAt, diary = '', diaryPending = false }) {
  if (!aggregate || aggregate.callCount <= 0) throw new Error('当天没有可写入卡片的通话');
  return {
    ...aggregate,
    generatedAt,
    generatedDate: dateKeyOf(generatedAt),
    generatedTime: timeOf(generatedAt),
    catchUp: dateKeyOf(generatedAt) !== aggregate.date,
    timingLabel: timingLabel(aggregate.date, generatedAt),
    durationText: formatDuration(aggregate.durationMs),
    diary: diary || (diaryPending ? '今日 Diary 还在路上。' : '今天没有写下什么，但你的声音来过。'),
    diaryPending,
  };
}

export function escapeXml(value) {
  return String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}
function glyphUnits(ch) {
  if (/\s/.test(ch)) return 0.32;
  if (/[\u1100-\u115F\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFF60\uFFE0-\uFFE6]/u.test(ch)) return 1;
  if (/[A-Z]/.test(ch)) return 0.66;
  if (/[a-z0-9]/.test(ch)) return 0.55;
  if (/[.,:;'!|ilI1]/.test(ch)) return 0.28;
  return 0.42;
}
function unitsOf(text) { let u = 0; for (const ch of Array.from(String(text))) u += glyphUnits(ch); return u; }

/** Wrap by visual width with Latin words kept whole when possible. */
export function wrapSvgText(text, maxUnits) {
  const normalized = String(text ?? '').replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ').trim();
  if (!normalized) return [''];
  const lines = [];
  for (const paragraph of normalized.split(/\n+/)) {
    const tokens = paragraph.match(/\s+|[A-Za-z0-9À-ỹ]+(?:['’\-][A-Za-z0-9À-ỹ]+)*|./gu) ?? [];
    let line = '', width = 0;
    for (const token of tokens) {
      if (/^\s+$/.test(token)) { if (line && !line.endsWith(' ')) { line += ' '; width += 0.32; } continue; }
      const w = unitsOf(token);
      if (line.trim() && width + w > maxUnits) { lines.push(line.trimEnd()); line = ''; width = 0; }
      if (w > maxUnits) {
        for (const ch of Array.from(token)) {
          const cw = glyphUnits(ch);
          if (line && width + cw > maxUnits) { lines.push(line.trimEnd()); line = ''; width = 0; }
          line += ch; width += cw;
        }
      } else { line += token; width += w; }
    }
    if (line.trim()) lines.push(line.trimEnd());
    if (tokens.length === 0) lines.push('');
  }
  return lines;
}

/** Render the pure black-and-white editorial card. No gradients, stars, gems, IP data or external images. */
export function renderCardSvg(data) {
  const d = { callCount: 1, models: [], modelLabels: [], durationText: formatDuration(data?.durationMs ?? 0), firstCallTime: '--:--', timingLabel: timingLabel(data.date, data.generatedAt ?? Date.now()), diary: '', ...data };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d.date ?? ''))) throw new Error('卡片日期格式不正确');
  const modelText = (Array.isArray(d.models) && d.models.length ? d.models.map(m => modelDisplay(m)) : (d.modelLabels?.length ? d.modelLabels : ['未知模型'])).join(' / ');
  const modelLines = wrapSvgText(modelText, 26).slice(0, 2);
  let diarySize = 46, diaryLineHeight = 70, diaryUnits = 21.6;
  let diaryLines = wrapSvgText(d.diary, diaryUnits);
  if (diaryLines.length > 8) { diarySize = 40; diaryLineHeight = 62; diaryUnits = 25; diaryLines = wrapSvgText(d.diary, diaryUnits); }
  if (diaryLines.length > 8) { diaryLines = diaryLines.slice(0, 8); diaryLines[7] = diaryLines[7].replace(/[\s.…]*$/, '') + '…'; }
  while (diaryLines.length < 1) diaryLines.push('');
  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${CARD_WIDTH}" height="${CARD_HEIGHT}" viewBox="0 0 ${CARD_WIDTH} ${CARD_HEIGHT}">`);
  out.push('  <rect width="1200" height="1600" fill="#f6f6f3"/>');
  out.push('  <rect x="0" y="0" width="1200" height="18" fill="#0b0b0c"/>');
  out.push('  <rect x="0" y="1582" width="1200" height="18" fill="#0b0b0c"/>');
  out.push('  <g fill="#0b0b0c">');
  out.push('    <text x="80" y="88" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" letter-spacing="5">WHALE VOICE CALL</text>');
  out.push('    <text x="1120" y="88" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="18" font-weight="600" letter-spacing="3">DAILY CALL EDITION</text>');
  out.push('    <line x1="80" y1="122" x2="1120" y2="122" stroke="#0b0b0c" stroke-width="2"/>');
  out.push(`    <text x="74" y="352" font-family="Times New Roman, Georgia, serif" font-size="156" font-weight="700" letter-spacing="-3">${escapeXml(d.date)}</text>`);
  out.push(`    <text x="80" y="422" font-family="Microsoft YaHei, Arial, sans-serif" font-size="28" font-weight="600">首通 ${escapeXml(d.firstCallTime)}  ·  ${escapeXml(d.timingLabel)}</text>`);
  out.push(`    <text x="1120" y="422" text-anchor="end" font-family="Microsoft YaHei, Arial, sans-serif" font-size="24" font-weight="500">${escapeXml(d.callCount)} 通电话</text>`);
  out.push('    <line x1="80" y1="462" x2="1120" y2="462" stroke="#0b0b0c" stroke-width="1.5"/>');
  out.push('    <text x="80" y="526" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="700" letter-spacing="3" fill="#555555">MODEL / 对话模型</text>');
  if (modelLines.length === 1) out.push(`    <text x="80" y="592" font-family="Microsoft YaHei, Arial, sans-serif" font-size="44" font-weight="700">${escapeXml(modelLines[0])}</text>`);
  else out.push(...modelLines.map((line, i) => `    <text x="80" y="${572 + i * 52}" font-family="Microsoft YaHei, Arial, sans-serif" font-size="36" font-weight="700">${escapeXml(line)}</text>`));
  out.push('    <text x="650" y="526" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="700" letter-spacing="3" fill="#555555">DURATION / 对话时长</text>');
  out.push(`    <text x="646" y="594" font-family="SimSun, Songti SC, Georgia, serif" font-size="58" font-weight="700">${escapeXml(d.durationText)}</text>`);
  out.push('    <line x1="80" y1="694" x2="1120" y2="694" stroke="#0b0b0c" stroke-width="1.5"/>');
  out.push('    <text x="80" y="770" font-family="Arial, Helvetica, sans-serif" font-size="25" font-weight="700" letter-spacing="8">DIARY</text>');
  out.push('    <text x="1120" y="769" text-anchor="end" font-family="SimSun, Songti SC, serif" font-size="25" fill="#333333">今日手记 · 写给屏幕那一边的你</text>');
  diaryLines.forEach((line, i) => { out.push(`    <text x="80" y="${854 + i * diaryLineHeight}" font-family="SimSun, Songti SC, Georgia, serif" font-size="${diarySize}" font-weight="500">${escapeXml(line)}</text>`); });
  out.push('    <line x1="80" y1="1488" x2="1120" y2="1488" stroke="#0b0b0c" stroke-width="1.5"/>');
  out.push('    <text x="80" y="1540" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="600" letter-spacing="3">22:00 · ASIA / SHANGHAI</text>');
  out.push('    <text x="1120" y="1540" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="600" letter-spacing="3">WHALE VOICE CALL</text>');
  out.push('  </g>');
  out.push('</svg>');
  return out.join('\n');
}

function candidateFontFiles() {
  const dir = process.env.WINDIR ? path.join(process.env.WINDIR, 'Fonts') : '';
  if (!dir || !fs.existsSync(dir)) return [];
  return ['msyh.ttc', 'msyhbd.ttc', 'simsun.ttc', 'simhei.ttf', 'georgia.ttf', 'georgiai.ttf', 'arial.ttf', 'arialbd.ttf', 'times.ttf', 'timesi.ttf'].map(n => path.join(dir, n)).filter(p => fs.existsSync(p));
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
