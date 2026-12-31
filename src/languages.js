/** Supported output languages and speech cleanup helpers. Host and tests share this module. */
export const LANGUAGES = [
  { code: 'auto', label: '自动（跟随对话）', english: 'Auto', native: 'Auto', instruction: '' },
  { code: 'zh', label: '普通话', english: 'Mandarin Chinese', native: '普通话', instruction: 'Reply ONLY in natural, conversational spoken Mandarin Chinese, written in Simplified Chinese characters. Do not use English words, pinyin, Cantonese-specific wording, or any other language. Translate borrowed words into Chinese or leave them out.' },
  { code: 'yue', label: '粤语', english: 'Cantonese', native: '粵語', instruction: 'Reply ONLY in natural, conversational spoken Cantonese, written in Traditional Chinese characters using ordinary Hong Kong written Cantonese and Cantonese particles. Do not reply in Mandarin or English; translate borrowed words into Cantonese or leave them out.' },
  { code: 'en', label: '英语', english: 'English', native: 'English', instruction: 'Reply ONLY in natural, conversational English. Do not use Chinese or any other language.' },
  { code: 'ja', label: '日语', english: 'Japanese', native: '日本語', instruction: 'Reply ONLY in natural, conversational Japanese, with ordinary Japanese kana and kanji. Do not reply in Chinese, English, or any other language.' },
  { code: 'ko', label: '韩语', english: 'Korean', native: '한국어', instruction: 'Reply ONLY in natural, conversational Korean using Hangul. Do not reply in Chinese, English, or any other language.' },
  { code: 'ms', label: '马来语', english: 'Malay', native: 'Bahasa Melayu', instruction: 'Reply ONLY in natural, conversational Bahasa Melayu. Do not switch to English, Indonesian, or any other language.' },
  { code: 'ar', label: '阿拉伯语', english: 'Arabic', native: 'العربية', instruction: 'Reply ONLY in natural, conversational Modern Standard Arabic using Arabic script. Do not use English, Chinese, or any other language.' },
  { code: 'id', label: '印尼语', english: 'Indonesian', native: 'Bahasa Indonesia', instruction: 'Reply ONLY in natural, conversational Bahasa Indonesia. Do not switch to English, Malay, or any other language.' },
  { code: 'th', label: '泰语', english: 'Thai', native: 'ภาษาไทย', instruction: 'Reply ONLY in natural, conversational Thai using Thai script. Do not use English, Chinese, or any other language.' },
  { code: 'vi', label: '越南语', english: 'Vietnamese', native: 'Tiếng Việt', instruction: 'Reply ONLY in natural, conversational Vietnamese with proper Vietnamese diacritics. Do not use English, Chinese, or any other language.' },
];
export const VOICES = [
  { id: 'stella', label: 'Stella · 女声（默认）' },
  { id: 'tide', label: 'Tide · 男声' },
];
export const LANGUAGE_CODES = LANGUAGES.map(l => l.code);
export const VOICE_IDS = VOICES.map(v => v.id);
export function getLanguage(code) { return LANGUAGES.find(l => l.code === code) ?? LANGUAGES[0]; }
export function buildLanguageInstruction(code) {
  const lang = getLanguage(code);
  if (lang.code === 'auto') return 'The user has not fixed an output language. Follow the conversation naturally.';
  return `OUTPUT LANGUAGE LOCK — ${lang.english}: ${lang.instruction} This applies to every word you say on the call, even when the user speaks another language or the memory file contains another language.`;
}

/** Turn a Markdown-ish assistant reply into plain speech for the TTS provider. */
export function cleanSpeechText(input) {
  let s = String(input ?? '').replace(/\r\n?/g, '\n');
  s = s.replace(/```[\s\S]*?```/g, ' ').replace(/~~~[\s\S]*?~~~/g, ' ');
  s = s.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
  s = s.replace(/https?:\/\/\S+/gi, ' ').replace(/www\.\S+/gi, ' ');
  s = s.replace(/^\s{0,3}#{1,6}\s+/gm, '').replace(/^\s*>\s?/gm, '');
  s = s.replace(/^\s*[-*+]\s+/gm, '').replace(/^\s*\d+[.)、]\s+/gm, '');
  s = s.replace(/\$\$[\s\S]*?\$\$/g, ' ').replace(/\\\([\s\S]*?\\\)/g, ' ').replace(/\\\[[\s\S]*?\\\]/g, ' ');
  s = s.replace(/<https?:[^>]+>/gi, ' ').replace(/<[^>]+>/g, ' ');
  s = s.replace(/[`*_~]/g, '');
  s = s.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '');
  s = s.replace(/[ \t]+/g, ' ');
  // Line breaks (including blank lines) are not spoken punctuation: drop them, keeping a single space only between Latin words.
  s = s.replace(/[ \t]*\n+[ \t]*/g, (match, offset, whole) => {
    const before = whole.slice(0, offset).slice(-1); const after = whole.slice(offset + match.length).slice(0, 1);
    return /[A-Za-z0-9]/.test(before) && /[A-Za-z0-9]/.test(after) ? ' ' : '';
  });
  s = s.replace(/，{2,}/g, '，').replace(/[ \t]+([，。！？；：、])/g, '$1');
  s = s.replace(/^[，,。.;；:\s]+/, '').replace(/[，,；;:\s]+$/, '');
  return s.trim();
}

function isSentenceDot(s, i) {
  if (s[i] !== '.') return false;
  const prev = s[i - 1] ?? '', next = s[i + 1] ?? '';
  if (/\d/.test(prev) && /\d/.test(next)) return false;
  return next === '' || /\s/.test(next) || next === '"' || next === '”' || next === '」';
}

/** Split plain speech into TTS-friendly chunks without cutting in the middle of a sentence unless necessary. */
export function splitSpeechSegments(text, maxChars = 240) {
  const source = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!source) return [];
  const sentences = [];
  let buf = '';
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    buf += ch;
    const end = '。！？!?；;'.includes(ch) || isSentenceDot(source, i);
    if (end) {
      // Keep closing quotes with the sentence.
      while (i + 1 < source.length && /[”’」』）)\"']/.test(source[i + 1])) buf += source[++i];
      if (buf.trim()) sentences.push(buf.trim());
      buf = '';
    }
  }
  if (buf.trim()) sentences.push(buf.trim());
  const out = [];
  for (const sentence of sentences) {
    if (sentence.length <= maxChars) { out.push(sentence); continue; }
    let rest = sentence;
    while (rest.length > maxChars) {
      let cut = -1;
      for (const mark of ['，', ',', '、', '：', ':', ' ']) {
        const at = rest.lastIndexOf(mark, maxChars - 1);
        if (at > cut) cut = at;
      }
      if (cut < Math.floor(maxChars / 3)) cut = maxChars - 1;
      out.push(rest.slice(0, cut + 1).trim());
      rest = rest.slice(cut + 1).trim();
    }
    if (rest) out.push(rest);
  }
  return out.filter(Boolean);
}

/** Hard ceiling for the user's reply-length unit: every comma or sentence-ending punctuation starts a new unit. */
export const REPLY_UNIT_LIMIT = 4;
const REPLY_UNIT_DELIMS = new Set(['，', ',', '。', '！', '？', '!', '?', '；', ';', '؛', '؟', '۔']);
const REPLY_UNIT_CLOSE = /[”’」』）)\]】》〉"']/;
const REPLY_ABBREVIATIONS = new Set(['mr', 'mrs', 'ms', 'dr', 'prof', 'sr', 'jr', 'st', 'vs', 'etc', 'fig', 'dept', 'inc', 'ltd', 'co']);
const STAGE_HTML_MARKER_RE = /<!--\s*wvc-stage\s*\{[\s\S]{0,500}?\}\s*-->/g;
const STAGE_LINK_MARKER_RE = /^[ \t]{0,3}\[wvc-stage\]:[^\n]*(?:\n|$)/gm;
const STAGE_INLINE_MARKER_RE = /\[wvc-stage\]:[^\n]*(?:\n|$)/g;
const STAGE_PARTIAL_HTML_RE = /<!--\s*wvc-stage\b/;
function isReplyUnitDot(s, i) {
  if (s[i] !== '.') return false;
  const prev = s[i - 1] ?? '', next = s[i + 1] ?? '';
  if (prev === '.' || next === '.') return false;
  if (/\d/.test(prev) && /\d/.test(next)) return false;
  if (next !== '' && !/\s/.test(next) && !REPLY_UNIT_CLOSE.test(next)) return false;
  let start = i; while (start > 0 && /[A-Za-z]/.test(s[start - 1])) start--;
  const word = s.slice(start, i).toLowerCase();
  if (REPLY_ABBREVIATIONS.has(word)) return false;
  if (word.length === 1 && /[A-Z]/.test(s[start]) && /\s/.test(next)) return false;
  return true;
}
function replyUnitPositions(source) {
  const positions = []; let i = 0;
  while (i < source.length) {
    const ch = source[i]; let boundary = false;
    if (ch === '.') boundary = isReplyUnitDot(source, i);
    else if (REPLY_UNIT_DELIMS.has(ch)) {
      if ((ch === ',' || ch === '，') && /\d/.test(source[i - 1] ?? '') && /\d/.test(source[i + 1] ?? '')) boundary = false;
      else boundary = true;
    }
    if (!boundary) { i++; continue; }
    let j = i + 1;
    while (j < source.length) {
      const c = source[j];
      if (c === '.') { if (!isReplyUnitDot(source, j)) break; j++; continue; }
      if (REPLY_UNIT_DELIMS.has(c)) { j++; continue; }
      break;
    }
    while (j < source.length && REPLY_UNIT_CLOSE.test(source[j])) j++;
    positions.push(j); i = j;
  }
  return positions;
}
function extractReplyStageMarkers(source) {
  let work = String(source ?? ''); const markers = [];
  work = work.replace(STAGE_HTML_MARKER_RE, (match) => { markers.push(match.trim()); return ''; });
  work = work.replace(STAGE_LINK_MARKER_RE, (match) => { const line = match.replace(/\n$/, '').trim(); if (line) markers.push(line); return ''; });
  work = work.replace(STAGE_INLINE_MARKER_RE, (match) => { const line = match.replace(/\n$/, '').trim(); if (line) markers.push(line); return ''; });
  const partial = STAGE_PARTIAL_HTML_RE.exec(work);
  if (partial && partial.index >= 0) work = work.slice(0, partial.index);
  return { source: work, markers };
}
/** Count comma- or sentence-ending-punctuation-delimited units. Trailing unpunctuated text counts as one unit. */
export function countReplyUnits(input, { preserveStageMarker = false } = {}) {
  let source = String(input ?? '');
  if (preserveStageMarker) source = extractReplyStageMarkers(source).source;
  const positions = replyUnitPositions(source);
  const tail = source.slice(positions.length ? positions[positions.length - 1] : 0).trim();
  return positions.length + (tail ? 1 : 0);
}
/** Keep at most maxUnits comma/sentence units, closing a trailing comma as a sentence end. Stage markers can be preserved at the end. */
export function limitReplyUnits(input, maxUnits = REPLY_UNIT_LIMIT, { preserveStageMarker = false } = {}) {
  let source = String(input ?? ''); let markers = [];
  if (preserveStageMarker) { const extracted = extractReplyStageMarkers(source); source = extracted.source; markers = extracted.markers; }
  const limit = Number.isFinite(maxUnits) && maxUnits >= 1 ? Math.floor(maxUnits) : REPLY_UNIT_LIMIT;
  const positions = replyUnitPositions(source);
  const tailIndex = positions.length ? positions[positions.length - 1] : 0;
  const total = positions.length + (source.slice(tailIndex).trim() ? 1 : 0);
  let result = source;
  if (total > limit) {
    result = source.slice(0, positions[limit - 1]).replace(/\s+$/, '');
    const closing = result.match(/([，,；;])([”’」』）)\]】》〉"']*)$/);
    if (closing) { const cjk = /[\u2E80-\u9FFF\uF900-\uFAFF]/.test(result); result = result.slice(0, result.length - closing[0].length) + (cjk ? '。' : '.') + closing[2]; }
  } else result = result.replace(/\s+$/, '');
  if (preserveStageMarker && markers.length) result = (result ? result + '\n' : '') + markers.join('\n');
  return result;
}
const countRe = {
  han: /\p{Script=Han}/gu,
  kana: /[\p{Script=Hiragana}\p{Script=Katakana}]/gu,
  hangul: /\p{Script=Hangul}/gu,
  latin: /\p{Script=Latin}/gu,
  arabic: /\p{Script=Arabic}/gu,
  thai: /\p{Script=Thai}/gu,
  cyrillic: /\p{Script=Cyrillic}/gu,
  otherLetter: /\p{L}/gu,
};
function countMatches(s, re) { return (s.match(re) ?? []).length; }

/** Conservative script-family audit. It catches obvious wrong-language replies; it cannot distinguish English from Malay. */
export function auditLanguage(text, code) {
  const lang = getLanguage(code);
  if (lang.code === 'auto') return { ok: true, score: 1, targetCount: 0, otherCount: 0 };
  const all = countMatches(text, countRe.otherLetter);
  if (all === 0) return { ok: true, score: 1, targetCount: 0, otherCount: 0 };
  let target = 0;
  if (lang.code === 'zh' || lang.code === 'yue') target = countMatches(text, countRe.han);
  else if (lang.code === 'ja') target = countMatches(text, countRe.han) + countMatches(text, countRe.kana);
  else if (lang.code === 'ko') target = countMatches(text, countRe.hangul);
  else if (lang.code === 'ar') target = countMatches(text, countRe.arabic);
  else if (lang.code === 'th') target = countMatches(text, countRe.thai);
  else target = countMatches(text, countRe.latin);
  // For languages sharing a script, target is Latin and cannot prove the specific language.
  const other = Math.max(0, all - target);
  const score = target / all;
  const ok = score >= 0.82 || (other <= 2 && score >= 0.5);
  return { ok, score, targetCount: target, otherCount: other };
}

/** Prompt used only when an audit fails, to rewrite the spoken part without touching the session transcript. */
export function rewritePromptForLanguage(text, code) {
  const lang = getLanguage(code);
  return [
    `Rewrite the following reply into ${lang.english} only, keeping its meaning and warmth.`,
    buildLanguageInstruction(code),
    'Output only the rewritten spoken text. No explanations, no quotes, no Markdown, no list markers, no stage directions.',
    '',
    text,
  ].join('\n');
}
