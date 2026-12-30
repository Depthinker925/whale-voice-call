/** Memory file markers, layered auto memory and safe merging. The user's handwritten text is never rewritten. */
export const AUTO_START = '<!-- whale-voice-call:auto:start -->';
export const AUTO_END = '<!-- whale-voice-call:auto:end -->';
export const AUTO_HEADING = '## 自动记忆';
export const MEMORY_SECTIONS = Object.freeze({
  core: '### 核心记忆',
  details: '### 当日详细',
  daily: '### 每日摘要',
  monthly: '### 月度摘要',
});
export const MEMORY_SECTION_ORDER = Object.freeze(['core', 'details', 'daily', 'monthly']);

function emptySections() { return { core: [], details: [], daily: [], monthly: [] }; }
function normalizeDetailStamp(stamp) {
  const value = String(stamp ?? '').trim();
  return /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(value) ? value + ':00' : value;
}
function formatEntry(key, entry) {
  const text = String(entry.text ?? '').trim();
  const stamp = key === 'details' ? normalizeDetailStamp(entry.stamp) : String(entry.stamp ?? '').trim();
  return stamp ? '- [' + stamp + '] ' + text : '- ' + text;
}
function renderAutoBody(sections) {
  const lines = [];
  for (const key of MEMORY_SECTION_ORDER) {
    lines.push(MEMORY_SECTIONS[key]);
    for (const entry of sections[key] || []) lines.push(formatEntry(key, entry));
  }
  return lines.join('\n');
}
function renderAutoLayout(sections) {
  return [AUTO_START, renderAutoBody(sections), AUTO_END].join('\n');
}
function renderSectionsInto(content, sections) {
  const withAuto = ensureAutoSection(String(content ?? ''));
  const loc = locateAutoSection(withAuto);
  return withAuto.slice(0, loc.innerStart) + '\n' + renderAutoBody(sections) + '\n' + withAuto.slice(loc.innerEnd);
}

export function defaultMemoryTemplate(dateLabel = '') {
  const auto = renderAutoLayout(emptySections());
  const lines = [
    '# 鲸语记忆',
    '',
    '> 这个文件属于你。可以在下面手写任何想让 TA 记得的事情；自动记忆区会分层整理，不会改动你的手写内容。',
    '',
    '## 手写记忆',
    '',
    '- 在这里写下你想补充的记忆',
    '',
    AUTO_HEADING,
    auto,
    '',
    dateLabel ? `<!-- 最近一次自动更新：${dateLabel} -->` : '',
    '',
  ].filter((line, i, a) => !(line === '' && a[i - 1] === '' && i === a.length - 1)).join('\n');
  return lines;
}

export function locateAutoSection(content) {
  const s = String(content ?? '');
  const start = s.indexOf(AUTO_START);
  if (start < 0) return null;
  const end = s.indexOf(AUTO_END, start + AUTO_START.length);
  if (end < 0) return null;
  return { start, end, innerStart: start + AUTO_START.length, innerEnd: end };
}

export function ensureAutoSection(content) {
  const s = String(content ?? '');
  if (locateAutoSection(s)) return s;
  const prefix = s.trimEnd();
  const auto = renderAutoLayout(emptySections());
  return `${prefix}${prefix ? '\n\n' : ''}${AUTO_HEADING}\n${auto}\n`;
}

export function normalizeMemoryFact(value) {
  return String(value ?? '').replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').replace(/^\s*[-*+•·]\s*/, '').trim();
}
function comparisonKey(value) { return String(value).toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''); }

function parseAutoInner(inner) {
  const sections = emptySections();
  let current = 'details';
  let sawHeading = false;
  const headingToKey = new Map(MEMORY_SECTION_ORDER.map(key => [MEMORY_SECTIONS[key], key]));
  for (const rawLine of String(inner ?? '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    if (headingToKey.has(line)) { current = headingToKey.get(line); sawHeading = true; continue; }
    const bullet = line.match(/^[-*+]\s+(.*)$/);
    if (!bullet) {
      // Preserve unexpected notes as detail text rather than dropping user data.
      sections.details.push({ stamp: '', text: line });
      continue;
    }
    const body = bullet[1].trim();
    const stamped = body.match(/^\[([^\]]+)\]\s*(.*)$/);
    let stamp = stamped ? stamped[1].trim() : '';
    const text = (stamped ? stamped[2] : body).trim();
    if (!text) continue;
    let key = current;
    if (!sawHeading) {
      if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(?::\d{2})?$/.test(stamp)) key = 'details';
      else if (/^\d{4}-\d{2}-\d{2}$/.test(stamp)) key = 'daily';
      else if (/^\d{4}-\d{2}$/.test(stamp)) key = 'monthly';
      else key = 'details';
    }
    if (key === 'details') stamp = normalizeDetailStamp(stamp);
    sections[key].push({ stamp, text });
  }
  return sections;
}

/** Rewrite the auto section into the layered layout without touching anything outside the markers. */
export function normalizeMemoryLayout(content) {
  const withAuto = ensureAutoSection(String(content ?? ''));
  const loc = locateAutoSection(withAuto);
  const sections = parseAutoInner(withAuto.slice(loc.innerStart, loc.innerEnd));
  const rendered = renderAutoBody(sections);
  const inner = '\n' + rendered + '\n';
  const next = withAuto.slice(0, loc.innerStart) + inner + withAuto.slice(loc.innerEnd);
  return { content: next, changed: withAuto.slice(loc.innerStart, loc.innerEnd) !== inner, sections };
}

export function extractMemoryTiers(content) {
  const normalized = normalizeMemoryLayout(content);
  const sections = normalized.sections;
  const flatten = (key) => sections[key].map(entry => {
    const fact = entry.text;
    const dateMatch = String(entry.stamp || '').match(/^(\d{4}-\d{2}-\d{2})/);
    const monthMatch = String(entry.stamp || '').match(/^(\d{4}-\d{2})/);
    return { stamp: entry.stamp || '', text: fact, fact, date: dateMatch ? dateMatch[1] : '', month: monthMatch ? monthMatch[1] : '', line: formatEntry(key, entry) };
  });
  return { core: flatten('core'), details: flatten('details'), daily: flatten('daily'), monthly: flatten('monthly') };
}

export function extractAutoEntries(content) {
  const tiers = extractMemoryTiers(content);
  return [...tiers.core, ...tiers.details, ...tiers.daily, ...tiers.monthly].map(entry => entry.text).filter(Boolean);
}

function alreadyKnown(existing, candidate) {
  const a = comparisonKey(candidate);
  if (!a) return true;
  return existing.some(line => {
    const b = comparisonKey(String(line).replace(/^\[[^\]]+\]\s*/, ''));
    return a === b || (a.length >= 6 && b.includes(a)) || (b.length >= 6 && a.includes(b));
  });
}

/** Append new facts to today's detail tier only. Returns { content, added }. */
export function mergeAutoEntries(content, entries, stamp) {
  const incoming = (Array.isArray(entries) ? entries : []).map(normalizeMemoryFact).filter(Boolean);
  const normalized = normalizeMemoryLayout(content);
  const sections = normalized.sections;
  const known = extractAutoEntries(normalized.content);
  const added = [];
  for (const entry of incoming) {
    if (entry.length < 2 || alreadyKnown([...known, ...added], entry)) continue;
    added.push(entry);
  }
  if (added.length === 0) return { content: normalized.changed ? normalized.content : String(content ?? ''), added: [] };
  const cleanStamp = normalizeDetailStamp(stamp);
  for (const entry of added) sections.details.push({ stamp: cleanStamp, text: entry });
  return { content: renderSectionsInto(normalized.content, sections), added };
}

function cleanCoreList(value, maxItems, maxLength) {
  const raw = Array.isArray(value) ? value : [];
  const out = [];
  for (const item of raw) {
    const text = normalizeMemoryFact(typeof item === 'string' ? item : item?.text ?? item?.fact ?? '');
    if (text.length < 2) continue;
    const clipped = text.length > maxLength ? text.slice(0, maxLength - 1) + '…' : text;
    if (!out.includes(clipped)) out.push(clipped);
    if (out.length >= maxItems) break;
  }
  return out;
}

/** Apply add/replace/remove operations to the core-memory tier. Existing facts are preserved unless explicitly replaced/removed. */
export function mergeCoreUpdates(content, ops = {}, date = '') {
  const normalized = normalizeMemoryLayout(content);
  const sections = normalized.sections;
  const cleanDate = String(date || '').slice(0, 10);
  const added = []; const replaced = []; const removed = [];
  const findIndex = (fact) => {
    const target = comparisonKey(normalizeMemoryFact(fact));
    if (!target) return -1;
    return sections.core.findIndex(entry => comparisonKey(entry.text) === target);
  };
  for (const fact of cleanCoreList(ops.add, 8, 260)) {
    if (sections.core.some(entry => alreadyKnown([entry.text], fact))) continue;
    sections.core.push({ stamp: cleanDate, text: fact }); added.push(fact);
  }
  for (const item of Array.isArray(ops.replace) ? ops.replace : []) {
    const from = normalizeMemoryFact(item && (item.from ?? item.old ?? item.text) || '');
    const to = normalizeMemoryFact(item && (item.to ?? item.new ?? item.fact) || '');
    if (!from || !to) continue;
    const index = findIndex(from);
    if (index >= 0) { sections.core[index] = { stamp: cleanDate || sections.core[index].stamp, text: to }; replaced.push(to); }
    else if (!sections.core.some(entry => alreadyKnown([entry.text], to))) { sections.core.push({ stamp: cleanDate, text: to }); added.push(to); }
  }
  for (const fact of cleanCoreList(ops.remove, 8, 260)) {
    const index = findIndex(fact);
    if (index >= 0) { removed.push(sections.core[index].text); sections.core.splice(index, 1); }
  }
  return { content: renderSectionsInto(normalized.content, sections), added, replaced, removed, sections };
}

export function detailsForDate(content, date) {
  const target = String(date || '').slice(0, 10);
  return extractMemoryTiers(content).details.filter(entry => entry.date === target && entry.stamp.startsWith(target));
}

export function dailySummariesForMonth(content, month) {
  const target = String(month || '').slice(0, 7);
  return extractMemoryTiers(content).daily.filter(entry => entry.stamp.startsWith(target + '-'));
}

/** Remove a closed day's details, add its one-sentence summary and apply core updates. */
export function applyDailyCompression(content, date, summary, coreOps = {}) {
  const normalized = normalizeMemoryLayout(content);
  const sections = normalized.sections;
  const cleanDate = String(date || '').slice(0, 10);
  const removed = sections.details.filter(entry => normalizeDetailStamp(entry.stamp).startsWith(cleanDate));
  sections.details = sections.details.filter(entry => !normalizeDetailStamp(entry.stamp).startsWith(cleanDate));
  const cleanSummary = normalizeMemoryFact(summary);
  if (cleanSummary) {
    const existing = sections.daily.findIndex(entry => entry.stamp === cleanDate);
    const item = { stamp: cleanDate, text: cleanSummary };
    if (existing >= 0) sections.daily[existing] = item; else sections.daily.push(item);
  }
  const afterSummary = renderSectionsInto(normalized.content, sections);
  const coreResult = mergeCoreUpdates(afterSummary, coreOps, cleanDate);
  return { content: coreResult.content, removed: removed.map(entry => ({ stamp: entry.stamp, text: entry.text })), summary: cleanSummary, core: { added: coreResult.added, replaced: coreResult.replaced, removed: coreResult.removed } };
}

/** Remove a closed month's daily summaries and add its one-sentence monthly summary. */
export function applyMonthlyCompression(content, month, summary) {
  const normalized = normalizeMemoryLayout(content);
  const sections = normalized.sections;
  const cleanMonth = String(month || '').slice(0, 7);
  const removed = sections.daily.filter(entry => entry.stamp.startsWith(cleanMonth + '-'));
  sections.daily = sections.daily.filter(entry => !entry.stamp.startsWith(cleanMonth + '-'));
  const cleanSummary = normalizeMemoryFact(summary);
  if (cleanSummary) {
    const existing = sections.monthly.findIndex(entry => entry.stamp === cleanMonth);
    const item = { stamp: cleanMonth, text: cleanSummary };
    if (existing >= 0) sections.monthly[existing] = item; else sections.monthly.push(item);
  }
  return { content: renderSectionsInto(normalized.content, sections), removed: removed.map(entry => ({ stamp: entry.stamp, text: entry.text })), summary: cleanSummary };
}

/** Pull a JSON object out of a model reply that may be wrapped in a code fence or short prose. */
export function parseModelJson(text) {
  const source = String(text ?? '').trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  try { return JSON.parse(source); } catch {}
  const first = source.indexOf('{'), last = source.lastIndexOf('}');
  if (first >= 0 && last > first) {
    try { return JSON.parse(source.slice(first, last + 1)); } catch {}
  }
  return null;
}

/** Accept only an object shaped {updates: string[]} and return clean unique facts. */
export function parseMemoryUpdates(text, maxItems = 4, maxLength = 220) {
  const parsed = parseModelJson(text);
  const raw = parsed && Array.isArray(parsed.updates) ? parsed.updates : [];
  const out = [];
  for (const item of raw) {
    const s = normalizeMemoryFact(typeof item === 'string' ? item : item?.text ?? item?.fact ?? '');
    if (s.length < 2) continue;
    const clipped = s.length > maxLength ? s.slice(0, maxLength - 1) + '…' : s;
    if (!out.includes(clipped)) out.push(clipped);
    if (out.length >= maxItems) break;
  }
  return out;
}

export function parseDailyCompression(text) {
  const parsed = parseModelJson(text);
  if (!parsed || typeof parsed !== 'object') return null;
  const summary = normalizeMemoryFact(parsed.summary ?? '');
  if (!summary) return null;
  const core = parsed.core && typeof parsed.core === 'object' ? parsed.core : {};
  const replace = [];
  for (const item of Array.isArray(core.replace) ? core.replace : []) {
    const from = normalizeMemoryFact(item && (item.from ?? item.old) || '');
    const to = normalizeMemoryFact(item && (item.to ?? item.new) || '');
    if (from && to) replace.push({ from, to });
    if (replace.length >= 8) break;
  }
  return {
    summary,
    core: {
      add: cleanCoreList(core.add, 8, 260),
      replace,
      remove: cleanCoreList(core.remove, 8, 260),
    },
  };
}

export function parseMonthlyCompression(text) {
  const parsed = parseModelJson(text);
  if (!parsed || typeof parsed !== 'object') return '';
  return normalizeMemoryFact(parsed.summary ?? '');
}
