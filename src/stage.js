/** Pure helpers for the hidden stage tags in call replies and silence decisions. */
export const STAGE_EMOTIONS = Object.freeze(['neutral', 'happy', 'excited', 'shy', 'sad', 'angry', 'surprised', 'confused', 'thinking', 'playful']);
export const STAGE_GESTURES = Object.freeze(['none', 'chest_hand', 'finger_up', 'grass', 'nod', 'tilt', 'lean_in', 'soft_shake']);
export const STAGE_FACES = Object.freeze(['auto', 'neutral', 'shy']);
// Legacy HTML comments are still parsed for compatibility, but DSH renders raw HTML comments as visible text.
// The current protocol uses a Markdown link-reference definition, which standard renderers hide.
const MARKER_RE = /<!--\s*wvc-stage\s*(\{[\s\S]{0,500}?\})\s*-->/g;
const LINK_MARKER_RE = /^[ \t]{0,3}\[wvc-stage\]:[^\n]*(?:\n|$)/gm;

export function normalizeStage(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const emotion = typeof value.emotion === 'string' ? value.emotion.trim().toLowerCase() : '';
  if (!STAGE_EMOTIONS.includes(emotion)) return null;
  let intensity = Number(value.intensity);
  if (!Number.isFinite(intensity)) intensity = 0.5;
  intensity = Math.max(0, Math.min(1, intensity));
  intensity = Math.round(intensity * 3) / 3;
  const out = { v: 1, emotion, intensity: Math.round(intensity * 100) / 100 };
  const rawGesture = typeof value.gesture === 'string' ? value.gesture.trim().toLowerCase() : '';
  if (STAGE_GESTURES.includes(rawGesture)) out.gesture = rawGesture;
  const rawFace = typeof value.face === 'string' ? value.face.trim().toLowerCase() : '';
  if (STAGE_FACES.includes(rawFace) && rawFace !== 'auto') out.face = rawFace;
  const rawIdle = typeof value.idle === 'string' ? value.idle.trim().toLowerCase() : '';
  if (rawIdle === 'idle' || rawIdle === 'relax') out.idle = rawIdle;
  return out;
}

export function stageMarker(value) {
  const stage = normalizeStage(value);
  if (!stage) return '';
  return "[wvc-stage]: <> '" + JSON.stringify(stage) + "'";
}

/** Remove every hidden stage tag and return the first valid stage tag that is present. */
export function parseStageMarker(raw) {
  const source = String(raw ?? '');
  let stage = null; let match; MARKER_RE.lastIndex = 0;
  while ((match = MARKER_RE.exec(source))) {
    try { const parsed = normalizeStage(JSON.parse(match[1])); if (parsed) stage = parsed; } catch {}
  }
  const linkLines = source.match(LINK_MARKER_RE) || [];
  for (const line of linkLines) {
    const brace = line.match(/\{[\s\S]*\}/); if (!brace) continue;
    try { const parsed = normalizeStage(JSON.parse(brace[0])); if (parsed) stage = parsed; } catch {}
  }
  const text = source.replace(MARKER_RE, ' ').replace(LINK_MARKER_RE, ' ').replace(/```[a-zA-Z]*\s*\n?|```/g, ' ').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  return { text, stage };
}

function countMatches(text, re) { const found = text.match(re); return found ? found.length : 0; }

/** Local, conservative fallback when the model omits or breaks its hidden stage tag. */
export function inferStage(text) {
  const source = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!source) return { v: 1, emotion: 'neutral', intensity: 0.33, gesture: 'none' };
  const exclamations = countMatches(source, /[!！]/g); const questions = countMatches(source, /[?？]/g);
  const patterns = [
    ['shy', /害羞|脸红|不好意思|羞死|别看我|都怪你/],
    ['sad', /难过|伤心|呜呜|想哭|舍不得|委屈|抱抱|对不起/],
    ['angry', /生气|气死|讨厌|不许|哼[!！。]|不理你了/],
    ['excited', /太棒了|太好了|好耶|激动|超开心|等不及/],
    ['happy', /哈哈|嘻嘻|开心|高兴|笑死|好呀|当然啦/],
    ['surprised', /真的吗|没想到|竟然|诶[?？]|欸[?？]|天哪/],
    ['confused', /为什么|怎么回事|啥[?？]|嗯[?？]|疑惑|搞不懂/],
    ['thinking', /我想想|让我想想|琢磨|考虑一下/],
    ['playful', /嘿嘿|逗你|才不告诉你|休想|哼哼/],
  ];
  let emotion = 'neutral';
  for (const [name, pattern] of patterns) { if (pattern.test(source)) { emotion = name; break; } }
  if (emotion === 'neutral' && exclamations >= 2) emotion = 'surprised';
  if (emotion === 'neutral' && questions >= 2) emotion = 'confused';
  const strong = exclamations >= 2 || /太|超|好想|真的好|特别/.test(source);
  const intensity = emotion === 'neutral' ? 0.33 : (strong ? 0.67 : 0.33);
  return { v: 1, emotion, intensity, gesture: 'none' };
}

/** Parse the small silence decision reply as strict JSON. Anything unclear means stay quiet. */
export function parseSilenceDecision(raw) {
  const text = String(raw ?? '').trim();
  if (!text) return false;
  const candidates = [text];
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i); if (fenced) candidates.unshift(fenced[1].trim());
  const brace = text.match(/\{[\s\S]*\}/); if (brace) candidates.unshift(brace[0]);
  for (const candidate of candidates) {
    try { const value = JSON.parse(candidate); if (value && typeof value === 'object' && typeof value.speak === 'boolean') return value.speak; } catch {}
  }
  if (/^true$/i.test(text)) return true; if (/^false$/i.test(text)) return false;
  return false;
}

/** Parse a director reply that selects one high-level stage. */
export function parseStageDecision(raw) {
  const text = String(raw ?? '').trim();
  if (!text) return null;
  const candidates = [text];
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i); if (fenced) candidates.unshift(fenced[1].trim());
  const brace = text.match(/\{[\s\S]*\}/); if (brace) candidates.unshift(brace[0]);
  for (const candidate of candidates) {
    try { const parsed = normalizeStage(JSON.parse(candidate)); if (parsed) return parsed; } catch {}
  }
  return null;
}
