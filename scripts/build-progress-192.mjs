import fs from 'node:fs';
const inPath = 'assets/progress-frames.json';
const raw = JSON.parse(fs.readFileSync(inPath, 'utf8'));
const { w: W, y0, y1, levels } = raw; const H = y1 - y0; const frames = raw.frames;
if (!Array.isArray(frames) || frames.length !== 96) throw new Error('expected 96 source frames');
function decode(text) {
  const grid = new Uint8Array(W * H);
  for (const rowText of String(text).split('/')) {
    if (!rowText) continue; const cut = rowText.indexOf(':'); if (cut <= 0) continue;
    const y = parseInt(rowText.slice(0, cut), 16); if (y < 0 || y >= H) continue;
    const rest = rowText.slice(cut + 1); if (!rest) continue;
    for (const item of rest.split(',')) {
      const parts = item.split('.'); if (parts.length < 3) continue;
      const x = parseInt(parts[0], 16), len = parseInt(parts[1], 16), alpha = parseInt(parts[2], 16);
      for (let dx = 0; dx < len && x + dx < W; dx++) grid[y * W + x + dx] = alpha;
    }
  }
  return grid;
}
function encode(grid) {
  const rows = [];
  for (let y = 0; y < H; y++) {
    const runs = []; let x = 0; const base = y * W;
    while (x < W) {
      const a = grid[base + x]; if (a === 0) { x++; continue; }
      let end = x + 1; while (end < W && grid[base + end] === a) end++;
      runs.push(x.toString(16) + '.' + (end - x).toString(16) + '.' + a.toString(16));
      x = end;
    }
    if (runs.length) rows.push(y.toString(16) + ':' + runs.join(','));
  }
  return rows.join('/');
}
const alphaFrames = frames.map(decode);
for (let i = 0; i < 96; i++) { if (encode(alphaFrames[i]) !== frames[i]) throw new Error('roundtrip mismatch at ' + i); }
const outFrames = [];
for (let k = 0; k < 192; k++) {
  if (k === 191) { outFrames.push(frames[95]); continue; }
  const i = Math.floor(k / 2);
  if (k % 2 === 0) { outFrames.push(frames[i]); continue; }
  const a = alphaFrames[i], b = alphaFrames[i + 1]; const mid = new Uint8Array(W * H);
  for (let j = 0; j < mid.length; j++) mid[j] = Math.round((a[j] + b[j]) / 2);
  outFrames.push(encode(mid));
}
if (outFrames.length !== 192 || outFrames[191] !== frames[95] || outFrames[0] !== frames[0]) throw new Error('output validation failed');
const out = { ...raw, sourceFrames: 96, frames: outFrames };
fs.writeFileSync(inPath, JSON.stringify(out));
const changed = outFrames.filter((f, i) => i > 0 && f !== outFrames[i - 1]).length;
console.log(JSON.stringify({ frames: outFrames.length, bytes: fs.statSync(inPath).size, changedPairs: changed, frame0Same: outFrames[0] === frames[0], lastSame: outFrames[191] === frames[95] }));