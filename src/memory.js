/** Memory file markers and safe auto-section merging. The user's handwritten text is never rewritten. */
export const AUTO_START = '<!-- whale-voice-call:auto:start -->';
export const AUTO_END = '<!-- whale-voice-call:auto:end -->';
export const AUTO_HEADING = '## 自动记忆';

export function defaultMemoryTemplate(dateLabel = '') {
  return [
    '# 鲸语记忆',
    '',
    '> 这个文件属于你。可以在下面手写任何想让 TA 记得的事情；自动记忆区只会追加新事实，不会改动你的手写内容。',
    '',
    '## 手写记忆',
    '',
    '- 在这里写下你想补充的记忆',
    '',
    AUTO_HEADING,
    AUTO_START,
    AUTO_END,
    '',
    dateLabel ? `<!-- 最近一次自动更新：${dateLabel} -->` : '',
    '',
  ].filter((line, i, a) => !(line === '' && a[i - 1] === '' && i === a.length - 1)).join('\n');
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
  return `${prefix}${prefix ? '\n\n' : ''}${AUTO_HEADING}\n${AUTO_START}\n${AUTO_END}\n`;
}

export function normalizeMemoryFact(value) {
  return String(value ?? '').replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').replace(/^\s*[-*+•·]\s*/, '').trim();
}

export function extractAutoEntries(content) {
  const section = locateAutoSection(content);
  if (!section) return [];
  const inner = String(content).slice(section.innerStart, section.innerEnd);
  return inner.split(/\r?\n/).map(line => line.trim()).filter(line => /^[-*+]\s+/.test(line)).map(line => line.replace(/^[-*+]\s+/, '').replace(/^\[[^\]]+\]\s*/, '').trim()).filter(Boolean);
}

function comparisonKey(s) { return String(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''); }

function alreadyKnown(existing, candidate) {
  const a = comparisonKey(candidate);
  if (!a) return true;
  return existing.some(line => {
    const b = comparisonKey(line.replace(/^\[[^\]]+\]\s*/, ''));
    return a === b || (a.length >= 6 && b.includes(a)) || (b.length >= 6 && a.includes(b));
  });
}

/** Append only new bullets to the auto section. Returns { content, added }, preserving every other character. */
export function mergeAutoEntries(content, entries, stamp) {
  const incoming = (Array.isArray(entries) ? entries : []).map(normalizeMemoryFact).filter(Boolean);
  let s = ensureAutoSection(content);
  let known = extractAutoEntries(s);
  const added = [];
  for (const entry of incoming) {
    if (entry.length < 2 || alreadyKnown([...known, ...added], entry)) continue;
    added.push(entry);
  }
  if (added.length === 0) return { content: String(content ?? ''), added: [] };
  const section = locateAutoSection(s);
  if (!section) throw new Error('自动记忆区不可用');
  const lines = added.map(entry => `- [${stamp}] ${entry}`).join('\n');
  const before = s.slice(0, section.end);
  const lead = before.endsWith('\n') ? '' : '\n';
  s = before + lead + lines + '\n' + s.slice(section.end);
  return { content: s, added };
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
