/** Original SVG art-card renderers for the six Whale Voice Call card styles. */
export const CARD_WIDTH = 1200;
export const CARD_HEIGHT = 1600;
export const CARD_STYLES = Object.freeze([
  { id: 'corporate', label: '企业简洁风', english: 'Corporate Clean', description: '专业、清晰、可信赖的企业报告版式。' },
  { id: 'cyanotype', label: '蓝晒图鉴', english: 'Cyanotype Atlas', description: '普鲁士蓝感光纸、植物负像与斜体学名的博物图鉴。' },
  { id: 'vhs', label: 'VHS 美学', english: 'VHS Aesthetic', description: '扫描线、色偏、噪点与录像带 OSD 的 80/90 年代影像。' },
  { id: 'geometric', label: '几何大胆', english: 'Geometric Bold', description: '强烈色块、几何形状与动态构图的展览海报。' },
  { id: 'outrun', label: 'Outrun 复古未来', english: 'Outrun', description: '霓虹夕阳、棕榈剪影与网格地平线的 80 年代未来。' },
  { id: 'macos', label: 'macOS 毛玻璃', english: 'macOS Vibrancy', description: '深色毛玻璃、多层灰面板与克制的系统蓝点缀。' },
]);
export const DEFAULT_CARD_STYLE = 'corporate';
export const CARD_STYLE_IDS = Object.freeze(CARD_STYLES.map(style => style.id));

export function normalizeCardStyle(value) {
  return CARD_STYLE_IDS.includes(value) ? value : DEFAULT_CARD_STYLE;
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
  for (let i = 1; i < lines.length; i++) {
    while (lines[i] && lines[i - 1] && /^[，。！？；：、）》」』】…,.!?;:)\]”’]/.test(lines[i])) {
      lines[i - 1] += lines[i][0];
      lines[i] = lines[i].slice(1);
    }
  }
  return lines;
}

export function durationLabel(ms) {
  const sec = Math.max(0, Math.round(Number(ms || 0) / 1000));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  if (h > 0) return h + ' hr ' + m + ' min';
  if (m > 0) return m + ' min ' + String(s).padStart(2, '0') + ' sec';
  return s + ' sec';
}

function fitDiary(text, variants, maxLines) {
  const raw = String(text ?? '').trim();
  for (const v of variants) {
    const lines = wrapSvgText(raw, v.units);
    if (lines.length <= maxLines) return { fontSize: v.fontSize, lineHeight: v.lineHeight, lines };
  }
  const v = variants[variants.length - 1];
  const lines = wrapSvgText(raw, v.units).slice(0, maxLines);
  while (lines.length < 1) lines.push('');
  lines[lines.length - 1] = lines[lines.length - 1].replace(/[\s.…]*$/, '') + '…';
  return { fontSize: v.fontSize, lineHeight: v.lineHeight, lines };
}
function diarySvg(layout, { x, y, fill, fontFamily, weight = '400', opacity = null }) {
  return layout.lines.map((line, i) => "<text x='" + x + "' y='" + (y + i * layout.lineHeight) + "' font-family='" + fontFamily + "' font-size='" + layout.fontSize + "' font-weight='" + weight + "' fill='" + fill + "'" + (opacity ? " opacity='" + opacity + "'" : "") + ">" + escapeXml(line) + "</text>").join('\n');
}
function statsOf(data) {
  const items = [
    { label: 'CALLS', value: String(Number(data.callCount) || 0) },
    { label: 'MESSAGES', value: String(Number(data.messageCount) || 0) },
  ];
  if (Number(data.callCount) > 0) items.push({ label: 'DURATION', value: data.durationText || durationLabel(data.durationMs) });
  return items;
}
function modelOf(data) {
  const labels = Array.isArray(data.modelLabels) && data.modelLabels.length
    ? data.modelLabels
    : (Array.isArray(data.models) ? data.models.map(m => m && (m.model || m.provider)).filter(Boolean) : []);
  return labels.join(' / ') || 'Unknown model';
}
function dateOf(data) {
  const date = String(data.date ?? '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('卡片日期格式不正确');
  return date;
}
function normalizeData(data) {
  const d = {
    callCount: 0, messageCount: 0, durationMs: 0, durationText: '', modelLabels: [], models: [], diary: '', diaryPending: false,
    ...data,
  };
  d.date = dateOf(d);
  if (!d.durationText) d.durationText = durationLabel(d.durationMs);
  if (!String(d.diary || '').trim()) d.diary = d.diaryPending ? 'Diary is still on its way.' : 'No entry was written today.';
  d.modelText = modelOf(d);
  d.stats = statsOf(d);
  return d;
}

function renderCorporate(data) {
  const stats = data.stats; const cols = stats.length; const wide = 1040; const gap = 28;
  const boxW = Math.floor((wide - gap * (cols - 1)) / cols);
  const diary = fitDiary(data.diary, [
    { fontSize: 44, lineHeight: 70, units: 22.5 },
    { fontSize: 40, lineHeight: 64, units: 25 },
    { fontSize: 36, lineHeight: 58, units: 27.8 },
  ], 9);
  const out = [];
  out.push("<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='1600' viewBox='0 0 1200 1600'>");
  out.push("<defs><linearGradient id='bg' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#f8fafc'/><stop offset='1' stop-color='#eaf0f8'/></linearGradient><linearGradient id='bar' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#1e40af'/><stop offset='1' stop-color='#3b82f6'/></linearGradient></defs>");
  out.push("<rect width='1200' height='1600' fill='url(#bg)'/>");
  out.push("<rect x='0' y='0' width='1200' height='14' fill='url(#bar)'/>");
  out.push("<circle cx='1080' cy='190' r='170' fill='#3b82f6' opacity='0.07'/>");
  out.push("<circle cx='1160' cy='120' r='76' fill='#1e40af' opacity='0.09'/>");
  out.push("<text x='80' y='104' font-family='Segoe UI, Arial, sans-serif' font-size='22' font-weight='700' letter-spacing='4' fill='#1e40af'>WHALE VOICE CALL</text>");
  out.push("<text x='1120' y='104' text-anchor='end' font-family='Segoe UI, Arial, sans-serif' font-size='20' font-weight='600' letter-spacing='3' fill='#64748b'>DAILY JOURNAL</text>");
  out.push("<line x1='80' y1='138' x2='1120' y2='138' stroke='#d6dfeb' stroke-width='2'/>");
  out.push("<text x='80' y='302' font-family='Segoe UI, Arial, sans-serif' font-size='108' font-weight='800' letter-spacing='-2' fill='#0f172a'>" + escapeXml(data.date) + "</text>");
  out.push("<text x='84' y='354' font-family='Segoe UI, Arial, sans-serif' font-size='25' fill='#64748b'>A quiet record of today&#39;s conversations.</text>");
  for (let i = 0; i < stats.length; i++) {
    const x = 80 + i * (boxW + gap);
    out.push("<rect x='" + x + "' y='404' width='" + boxW + "' height='154' rx='18' fill='#ffffff' stroke='#dfe7f2' stroke-width='2'/>");
    out.push("<rect x='" + (x + 28) + "' y='436' width='34' height='5' rx='2' fill='#3b82f6'/>");
    out.push("<text x='" + (x + 28) + "' y='486' font-family='Segoe UI, Arial, sans-serif' font-size='19' font-weight='700' letter-spacing='2' fill='#64748b'>" + stats[i].label + "</text>");
    out.push("<text x='" + (x + 28) + "' y='534' font-family='Segoe UI, Arial, sans-serif' font-size='40' font-weight='700' fill='#0f172a'>" + escapeXml(stats[i].value) + "</text>");
  }
  out.push("<text x='80' y='628' font-family='Segoe UI, Arial, sans-serif' font-size='18' font-weight='700' letter-spacing='3' fill='#64748b'>MODEL</text>");
  out.push("<text x='80' y='676' font-family='Segoe UI, Arial, sans-serif' font-size='36' font-weight='600' fill='#1e40af'>" + escapeXml(data.modelText) + "</text>");
  out.push("<line x1='80' y1='724' x2='1120' y2='724' stroke='#d6dfeb' stroke-width='2'/>");
  out.push("<text x='80' y='808' font-family='Segoe UI, Arial, sans-serif' font-size='24' font-weight='700' letter-spacing='6' fill='#1e40af'>DIARY</text>");
  out.push("<text x='1120' y='806' text-anchor='end' font-family='Segoe UI, Arial, sans-serif' font-size='21' fill='#64748b'>A note from your companion</text>");
  out.push(diarySvg(diary, { x: 80, y: 892, fill: '#0f172a', fontFamily: 'Microsoft YaHei, Segoe UI, Arial, sans-serif', weight: '400' }));
  out.push("<line x1='80' y1='1498' x2='1120' y2='1498' stroke='#d6dfeb' stroke-width='2'/>");
  out.push("<text x='80' y='1548' font-family='Segoe UI, Arial, sans-serif' font-size='18' font-weight='700' letter-spacing='3' fill='#1e40af'>WHALE VOICE CALL</text>");
  out.push("<text x='1120' y='1548' text-anchor='end' font-family='Segoe UI, Arial, sans-serif' font-size='18' font-weight='600' letter-spacing='2' fill='#94a3b8'>CORPORATE CLEAN</text>");
  out.push("</svg>");
  return out.join('\n');
}

function fern(x, y, scale, rotation, opacity) {
  return "<g transform='translate(" + x + " " + y + ") rotate(" + rotation + ") scale(" + scale + ")' fill='#d6e9e8' opacity='" + opacity + "'>" +
    "<path d='M0 0 C-14 -120 10 -260 -8 -420' fill='none' stroke='#d6e9e8' stroke-width='7' stroke-linecap='round'/>" +
    "<ellipse cx='-46' cy='-70' rx='44' ry='13' transform='rotate(-32 -46 -70)'/>" +
    "<ellipse cx='36' cy='-96' rx='46' ry='13' transform='rotate(28 36 -96)'/>" +
    "<ellipse cx='-52' cy='-150' rx='48' ry='14' transform='rotate(-30 -52 -150)'/>" +
    "<ellipse cx='42' cy='-178' rx='50' ry='14' transform='rotate(26 42 -178)'/>" +
    "<ellipse cx='-44' cy='-232' rx='44' ry='13' transform='rotate(-28 -44 -232)'/>" +
    "<ellipse cx='36' cy='-260' rx='44' ry='13' transform='rotate(24 36 -260)'/>" +
    "<ellipse cx='-30' cy='-312' rx='36' ry='11' transform='rotate(-26 -30 -312)'/>" +
    "<ellipse cx='24' cy='-340' rx='36' ry='11' transform='rotate(22 24 -340)'/>" +
    "<ellipse cx='-8' cy='-402' rx='24' ry='9' transform='rotate(-10 -8 -402)'/>" +
    "</g>";
}
function renderCyanotype(data) {
  const stats = data.stats.map(item => item.label + '  ' + item.value).join('   ·   ');
  const diary = fitDiary(data.diary, [
    { fontSize: 45, lineHeight: 72, units: 21.5 },
    { fontSize: 41, lineHeight: 66, units: 23.8 },
    { fontSize: 37, lineHeight: 60, units: 26.5 },
  ], 9);
  const out = [];
  out.push("<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='1600' viewBox='0 0 1200 1600'>");
  out.push("<defs><radialGradient id='paper' cx='0.5' cy='0.42' r='0.78'><stop offset='0' stop-color='#12518f'/><stop offset='0.55' stop-color='#0a4383'/><stop offset='1' stop-color='#062c5c'/></radialGradient><pattern id='grain' width='36' height='36' patternUnits='userSpaceOnUse'><circle cx='6' cy='8' r='1' fill='#d6e9e8' opacity='0.16'/><circle cx='24' cy='21' r='1.2' fill='#d6e9e8' opacity='0.10'/><circle cx='14' cy='30' r='0.8' fill='#ffffff' opacity='0.12'/></pattern></defs>");
  out.push("<rect width='1200' height='1600' fill='url(#paper)'/>");
  out.push("<rect width='1200' height='1600' fill='url(#grain)'/>");
  out.push(fern(1010, 380, 1.08, 14, 0.36));
  out.push(fern(1160, 520, 0.74, 26, 0.22));
  out.push(fern(140, 1480, 0.92, -22, 0.26));
  out.push(fern(310, 1540, 0.6, -42, 0.18));
  out.push("<ellipse cx='960' cy='1210' rx='150' ry='44' fill='none' stroke='#d6e9e8' stroke-width='2' opacity='0.22'/>");
  out.push("<ellipse cx='960' cy='1210' rx='92' ry='27' fill='none' stroke='#d6e9e8' stroke-width='2' opacity='0.18'/>");
  out.push("<circle cx='960' cy='1210' r='11' fill='#f3f1de' opacity='0.5'/>");
  out.push("<rect x='50' y='50' width='1100' height='1500' fill='none' stroke='#d6e9e8' stroke-width='2' opacity='0.62'/>");
  out.push("<rect x='66' y='66' width='1068' height='1468' fill='none' stroke='#d6e9e8' stroke-width='1' opacity='0.3'/>");
  out.push("<text x='100' y='126' font-family='Georgia, Times New Roman, serif' font-size='22' font-weight='700' letter-spacing='7' fill='#f3f1de'>CYANOTYPE ATLAS</text>");
  out.push("<text x='1100' y='126' text-anchor='end' font-family='Georgia, Times New Roman, serif' font-size='20' letter-spacing='3' fill='#d6e9e8' opacity='0.86'>PLATE · " + escapeXml(data.date.replace(/-/g, '.')) + "</text>");
  out.push("<text x='96' y='338' font-family='Georgia, Times New Roman, serif' font-size='116' font-weight='700' letter-spacing='-2' fill='#f3f1de'>" + escapeXml(data.date) + "</text>");
  out.push("<text x='104' y='400' font-family='Georgia, Times New Roman, serif' font-style='italic' font-size='31' fill='#a5d2e1'>Correspondence, preserved on light-sensitive paper.</text>");
  out.push("<line x1='100' y1='448' x2='1100' y2='448' stroke='#d6e9e8' stroke-width='1' opacity='0.5'/>");
  out.push("<text x='100' y='512' font-family='Georgia, Times New Roman, serif' font-size='24' letter-spacing='2' fill='#d6e9e8'>" + escapeXml(stats) + "</text>");
  out.push("<text x='100' y='562' font-family='Georgia, Times New Roman, serif' font-size='22' letter-spacing='2' fill='#a5d2e1'>MODEL  " + escapeXml(data.modelText) + "</text>");
  out.push("<line x1='100' y1='604' x2='1100' y2='604' stroke='#d6e9e8' stroke-width='1' opacity='0.5'/>");
  out.push("<text x='100' y='704' font-family='Georgia, Times New Roman, serif' font-size='22' font-weight='700' letter-spacing='5' fill='#f3f1de'>FIELD NOTES</text>");
  out.push("<text x='1100' y='704' text-anchor='end' font-family='Georgia, Times New Roman, serif' font-style='italic' font-size='25' fill='#a5d2e1'>Diary of the day</text>");
  out.push(diarySvg(diary, { x: 100, y: 792, fill: '#f3f1de', fontFamily: 'Georgia, Microsoft YaHei, SimSun, serif', weight: '400' }));
  out.push("<line x1='100' y1='1478' x2='1100' y2='1478' stroke='#d6e9e8' stroke-width='1' opacity='0.5'/>");
  out.push("<text x='100' y='1530' font-family='Georgia, Times New Roman, serif' font-size='19' font-weight='700' letter-spacing='4' fill='#f3f1de'>WHALE VOICE CALL</text>");
  out.push("<text x='1100' y='1530' text-anchor='end' font-family='Georgia, Times New Roman, serif' font-size='19' letter-spacing='3' fill='#a5d2e1'>EXPOSED IN CONVERSATION</text>");
  out.push("</svg>");
  return out.join('\n');
}

function renderVhs(data) {
  const stats = data.stats;
  const diary = fitDiary(data.diary, [
    { fontSize: 42, lineHeight: 66, units: 23 },
    { fontSize: 38, lineHeight: 60, units: 25.6 },
    { fontSize: 34, lineHeight: 54, units: 28.6 },
  ], 9);
  const out = [];
  out.push("<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='1600' viewBox='0 0 1200 1600'>");
  out.push("<defs><linearGradient id='tape' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#1a0a2e'/><stop offset='0.5' stop-color='#241041'/><stop offset='1' stop-color='#12061f'/></linearGradient><linearGradient id='glitch' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#ff00ff' stop-opacity='0'/><stop offset='0.4' stop-color='#ff00ff' stop-opacity='0.55'/><stop offset='0.6' stop-color='#00ffff' stop-opacity='0.5'/><stop offset='1' stop-color='#00ffff' stop-opacity='0'/></linearGradient><pattern id='scan' width='8' height='5' patternUnits='userSpaceOnUse'><rect width='8' height='2' fill='#000000' opacity='0.28'/></pattern><pattern id='noise' width='74' height='74' patternUnits='userSpaceOnUse'><rect x='6' y='11' width='3' height='2' fill='#ffffff' opacity='0.16'/><rect x='38' y='26' width='2' height='3' fill='#00ffff' opacity='0.18'/><rect x='22' y='52' width='4' height='2' fill='#ff00ff' opacity='0.16'/><rect x='60' y='62' width='2' height='2' fill='#ffff00' opacity='0.15'/><rect x='50' y='8' width='2' height='2' fill='#ffffff' opacity='0.12'/></pattern></defs>");
  out.push("<rect width='1200' height='1600' fill='url(#tape)'/>");
  out.push("<rect width='1200' height='1600' fill='url(#noise)'/>");
  out.push("<circle cx='1040' cy='230' r='250' fill='#ff00ff' opacity='0.16'/>");
  out.push("<circle cx='160' cy='1180' r='280' fill='#00ffff' opacity='0.09'/>");
  out.push("<text x='70' y='104' font-family='Consolas, Courier New, monospace' font-size='25' font-weight='700' letter-spacing='4' fill='#00ffff'>WHALE VOICE CALL</text>");
  out.push("<text x='1130' y='104' text-anchor='end' font-family='Consolas, Courier New, monospace' font-size='25' font-weight='700' letter-spacing='3' fill='#ffff00'>PLAY ▶</text>");
  out.push("<text x='70' y='156' font-family='Consolas, Courier New, monospace' font-size='21' letter-spacing='3' fill='#ede5cc' opacity='0.88'>REC ●   SP   DAILY TAPE</text>");
  out.push("<line x1='70' y1='184' x2='1130' y2='184' stroke='#00ffff' stroke-width='2' opacity='0.55'/>");
  out.push("<text x='70' y='238' font-family='Consolas, Courier New, monospace' font-size='34' font-weight='700' letter-spacing='3' fill='#ffff00'>// DAILY TAPE</text>");
  out.push("<text x='75' y='362' font-family='Consolas, Courier New, monospace' font-size='112' font-weight='700' letter-spacing='-2' fill='#ff00ff' opacity='0.75'>" + escapeXml(data.date) + "</text>");
  out.push("<text x='67' y='354' font-family='Consolas, Courier New, monospace' font-size='112' font-weight='700' letter-spacing='-2' fill='#00ffff' opacity='0.7'>" + escapeXml(data.date) + "</text>");
  out.push("<text x='71' y='358' font-family='Consolas, Courier New, monospace' font-size='112' font-weight='700' letter-spacing='-2' fill='#f5f0ff'>" + escapeXml(data.date) + "</text>");
  out.push("<rect x='0' y='386' width='1200' height='24' fill='url(#glitch)'/>");
  out.push("<rect x='0' y='590' width='1200' height='9' fill='url(#glitch)' opacity='0.6'/>");
  out.push("<rect x='880' y='430' width='320' height='8' fill='#ffff00' opacity='0.35'/>");
  let sy = 478;
  for (let i = 0; i < stats.length; i++) {
    out.push("<text x='70' y='" + sy + "' font-family='Consolas, Courier New, monospace' font-size='29' font-weight='700' letter-spacing='1' fill='" + (i === 0 ? '#00ffff' : i === 1 ? '#ff8df5' : '#ffff00') + "'>" + stats[i].label + ": " + escapeXml(stats[i].value) + "</text>");
    sy += 46;
  }
  out.push("<text x='70' y='" + (sy + 10) + "' font-family='Consolas, Courier New, monospace' font-size='27' letter-spacing='1' fill='#ede5cc'>MODEL: " + escapeXml(data.modelText) + "</text>");
  out.push("<rect x='64' y='650' width='1072' height='760' fill='#140a24' opacity='0.82' stroke='#ff00ff' stroke-width='2' stroke-opacity='0.55'/>");
  out.push("<text x='104' y='724' font-family='Consolas, Courier New, monospace' font-size='26' font-weight='700' letter-spacing='4' fill='#ffff00'>DIARY // FIELD NOTES</text>");
  out.push("<line x1='104' y1='750' x2='1096' y2='750' stroke='#00ffff' stroke-width='1' opacity='0.45'/>");
  out.push(diarySvg(diary, { x: 104, y: 828, fill: '#ede5cc', fontFamily: 'Consolas, Microsoft YaHei, monospace', weight: '400' }));
  out.push("<rect x='0' y='1452' width='1200' height='10' fill='url(#glitch)' opacity='0.65'/>");
  out.push("<line x1='70' y1='1498' x2='1130' y2='1498' stroke='#ff00ff' stroke-width='2' opacity='0.5'/>");
  out.push("<text x='70' y='1548' font-family='Consolas, Courier New, monospace' font-size='22' font-weight='700' letter-spacing='2' fill='#00ffff'>SP   TAPE 001   TRACKING</text>");
  out.push("<text x='1130' y='1548' text-anchor='end' font-family='Consolas, Courier New, monospace' font-size='22' letter-spacing='2' fill='#ffff00'>VHS AESTHETIC</text>");
  out.push("<rect width='1200' height='1600' fill='url(#scan)'/>");
  out.push("</svg>");
  return out.join('\n');
}

function renderGeometric(data) {
  const stats = data.stats; const cols = stats.length;
  const startX = 180; const wide = 950; const gap = 24; const boxW = Math.floor((wide - gap * (cols - 1)) / cols);
  const fills = ['#000000', '#0000ff', '#ff0000'];
  const diary = fitDiary(data.diary, [
    { fontSize: 43, lineHeight: 68, units: 19.6 },
    { fontSize: 39, lineHeight: 62, units: 21.7 },
    { fontSize: 35, lineHeight: 56, units: 24.2 },
  ], 7);
  const out = [];
  out.push("<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='1600' viewBox='0 0 1200 1600'>");
  out.push("<rect width='1200' height='1600' fill='#ffffff'/>");
  out.push("<rect x='0' y='0' width='1200' height='96' fill='#000000'/>");
  out.push("<circle cx='1050' cy='256' r='142' fill='#ff0000'/>");
  out.push("<rect x='0' y='576' width='118' height='430' fill='#0000ff'/>");
  out.push("<circle cx='1140' cy='1430' r='270' fill='#ffff00'/>");
  out.push("<polygon points='0,1600 320,1600 0,1260' fill='#000000'/>");
  out.push("<polygon points='1030,96 1200,96 1200,200' fill='#0000ff'/>");
  out.push("<text x='70' y='64' font-family='Arial Black, Segoe UI, Arial, sans-serif' font-size='26' font-weight='900' letter-spacing='6' fill='#ffffff'>WHALE VOICE CALL</text>");
  out.push("<text x='1130' y='64' text-anchor='end' font-family='Arial Black, Segoe UI, Arial, sans-serif' font-size='22' font-weight='900' letter-spacing='3' fill='#ffff00'>DAILY RECORD</text>");
  out.push("<text x='74' y='384' font-family='Arial Black, Segoe UI, Arial, sans-serif' font-size='144' font-weight='900' letter-spacing='-6' fill='#000000'>" + escapeXml(data.date) + "</text>");
  out.push("<text x='84' y='452' font-family='Arial Black, Segoe UI, Arial, sans-serif' font-size='28' font-weight='900' letter-spacing='4' fill='#000000'>DIALOGUE / OF THE DAY</text>");
  for (let i = 0; i < stats.length; i++) {
    const x = startX + i * (boxW + gap);
    out.push("<rect x='" + x + "' y='510' width='" + boxW + "' height='148' fill='" + fills[i % fills.length] + "'/>");
    out.push("<text x='" + (x + 24) + "' y='556' font-family='Arial Black, Segoe UI, Arial, sans-serif' font-size='18' font-weight='900' letter-spacing='3' fill='#ffff00'>" + stats[i].label + "</text>");
    out.push("<text x='" + (x + 24) + "' y='626' font-family='Arial Black, Segoe UI, Arial, sans-serif' font-size='38' font-weight='900' fill='#ffffff'>" + escapeXml(stats[i].value) + "</text>");
  }
  out.push("<rect x='180' y='700' width='620' height='96' fill='#ffff00'/>");
  out.push("<text x='208' y='762' font-family='Arial Black, Segoe UI, Arial, sans-serif' font-size='34' font-weight='900' fill='#000000'>MODEL · " + escapeXml(data.modelText) + "</text>");
  out.push("<rect x='180' y='850' width='950' height='650' fill='#000000'/>");
  out.push("<text x='224' y='928' font-family='Arial Black, Segoe UI, Arial, sans-serif' font-size='30' font-weight='900' letter-spacing='6' fill='#ffff00'>DIARY</text>");
  out.push("<rect x='224' y='952' width='80' height='8' fill='#ff0000'/>");
  out.push(diarySvg(diary, { x: 224, y: 1046, fill: '#ffffff', fontFamily: 'Microsoft YaHei, Arial, sans-serif', weight: '700' }));
  out.push("<text x='1190' y='1556' text-anchor='end' font-family='Arial Black, Segoe UI, Arial, sans-serif' font-size='20' font-weight='900' letter-spacing='3' fill='#000000'>GEOMETRIC BOLD</text>");
  out.push("<text x='330' y='1556' text-anchor='start' font-family='Arial Black, Segoe UI, Arial, sans-serif' font-size='22' font-weight='900' letter-spacing='4' fill='#000000'>WHALE VOICE CALL</text>");
  out.push("</svg>");
  return out.join('\n');
}

function stars() {
  let seed = 7; const rows = [];
  const next = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  for (let i = 0; i < 38; i++) {
    const x = Math.round(next() * 1160 + 20), y = Math.round(next() * 430 + 20), r = 1 + Math.round(next() * 2);
    rows.push("<circle cx='" + x + "' cy='" + y + "' r='" + r + "' fill='#ffffff' opacity='" + (0.25 + next() * 0.5).toFixed(2) + "'/>");
  }
  return rows.join('');
}
function palm(x, y, mirror) {
  const transform = mirror ? "translate(" + x + " " + y + ") scale(-1 1)" : "translate(" + x + " " + y + ")";
  return "<g transform='" + transform + "' fill='#090014'>" +
    "<path d='M0 0 C-18 -150 -8 -310 -64 -470 L-38 -482 C10 -330 6 -160 26 0 Z'/>" +
    "<path d='M-60 -470 C-160 -530 -210 -520 -270 -510 C-200 -548 -130 -560 -54 -496 Z'/>" +
    "<path d='M-58 -470 C-120 -560 -90 -640 -40 -690 C-80 -620 -84 -560 -34 -480 Z'/>" +
    "<path d='M-48 -474 C-10 -580 60 -620 120 -640 C60 -586 16 -540 -28 -462 Z'/>" +
    "<path d='M-62 -480 C-110 -430 -170 -400 -230 -390 C-170 -430 -120 -472 -72 -500 Z'/>" +
    "</g>";
}
function renderOutrun(data) {
  const stats = data.stats;
  const diary = fitDiary(data.diary, [
    { fontSize: 38, lineHeight: 56, units: 25.2 },
    { fontSize: 34, lineHeight: 50, units: 28.2 },
    { fontSize: 30, lineHeight: 44, units: 32 },
  ], 5);
  const out = [];
  out.push("<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='1600' viewBox='0 0 1200 1600'>");
  out.push("<defs><linearGradient id='night' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#110022'/><stop offset='0.45' stop-color='#2d0a4e'/><stop offset='0.64' stop-color='#4a1266'/><stop offset='0.65' stop-color='#200638'/><stop offset='1' stop-color='#110022'/></linearGradient><linearGradient id='sun' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#ffd166'/><stop offset='0.45' stop-color='#ff6b35'/><stop offset='1' stop-color='#ff006e'/></linearGradient><linearGradient id='fade' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#ff006e' stop-opacity='0.5'/><stop offset='1' stop-color='#00d4ff' stop-opacity='0.15'/></linearGradient><clipPath id='ground'><rect x='0' y='1032' width='1200' height='568'/></clipPath></defs>");
  out.push("<rect width='1200' height='1600' fill='url(#night)'/>");
  out.push(stars());
  out.push("<circle cx='600' cy='790' r='236' fill='url(#sun)'/>");
  out.push("<circle cx='600' cy='790' r='300' fill='none' stroke='#ff6b35' stroke-width='2' opacity='0.35'/>");
  out.push("<rect x='330' y='820' width='540' height='10' fill='#2d0a4e'/>");
  out.push("<rect x='330' y='856' width='540' height='13' fill='#2d0a4e'/>");
  out.push("<rect x='330' y='896' width='540' height='16' fill='#2d0a4e'/>");
  out.push("<rect x='330' y='940' width='540' height='19' fill='#2d0a4e'/>");
  out.push("<rect x='330' y='988' width='540' height='22' fill='#2d0a4e'/>");
  out.push(palm(150, 1035, false));
  out.push(palm(1060, 1035, true));
  out.push("<rect x='0' y='1000' width='1200' height='34' fill='#ff006e' opacity='0.5'/>");
  out.push("<rect x='0' y='1024' width='1200' height='16' fill='#ff9f1c' opacity='0.4'/>");
  out.push("<g clip-path='url(#ground)'>");
  out.push("<rect x='0' y='1032' width='1200' height='568' fill='#14032b'/>");
  out.push("<rect x='0' y='1032' width='1200' height='200' fill='url(#fade)'/>");
  for (let i = -10; i <= 10; i++) {
    out.push("<line x1='600' y1='960' x2='" + (600 + i * 210) + "' y2='1600' stroke='#ff006e' stroke-width='2' opacity='0.55'/>");
  }
  const ys = [1060, 1098, 1146, 1206, 1280, 1372, 1482, 1600];
  for (const y of ys) out.push("<line x1='0' y1='" + y + "' x2='1200' y2='" + y + "' stroke='#00d4ff' stroke-width='2' opacity='0.5'/>");
  out.push("</g>");
  out.push("<text x='70' y='102' font-family='Segoe UI, Arial, sans-serif' font-size='22' font-weight='700' letter-spacing='5' fill='#00d4ff'>WHALE VOICE CALL</text>");
  out.push("<text x='1130' y='102' text-anchor='end' font-family='Segoe UI, Arial, sans-serif' font-size='22' font-weight='700' letter-spacing='4' fill='#ff8df5'>OUTRUN</text>");
  out.push("<text x='70' y='304' font-family='Segoe UI, Arial, sans-serif' font-size='110' font-style='italic' font-weight='800' letter-spacing='-3' fill='#ff006e'>" + escapeXml(data.date) + "</text>");
  out.push("<text x='76' y='304' font-family='Segoe UI, Arial, sans-serif' font-size='110' font-style='italic' font-weight='800' letter-spacing='-3' fill='#00d4ff' opacity='0.65'>" + escapeXml(data.date) + "</text>");
  out.push("<text x='72' y='302' font-family='Segoe UI, Arial, sans-serif' font-size='110' font-style='italic' font-weight='800' letter-spacing='-3' fill='#ffffff'>" + escapeXml(data.date) + "</text>");
  out.push("<text x='78' y='366' font-family='Segoe UI, Arial, sans-serif' font-size='26' font-weight='600' letter-spacing='4' fill='#9f9aff'>DAILY SUNSET LOG</text>");
  let sx = 76;
  for (let i = 0; i < stats.length; i++) {
    const width = i === 2 ? 300 : 230;
    out.push("<rect x='" + sx + "' y='412' width='" + width + "' height='100' rx='6' fill='#110022' fill-opacity='0.62' stroke='#ff006e' stroke-opacity='0.5'/>");
    out.push("<text x='" + (sx + 20) + "' y='448' font-family='Segoe UI, Arial, sans-serif' font-size='16' font-weight='700' letter-spacing='2' fill='#00d4ff'>" + stats[i].label + "</text>");
    out.push("<text x='" + (sx + 20) + "' y='492' font-family='Segoe UI, Arial, sans-serif' font-size='31' font-weight='700' fill='#ffffff'>" + escapeXml(stats[i].value) + "</text>");
    sx += width + 18;
  }
  out.push("<text x='78' y='552' font-family='Segoe UI, Arial, sans-serif' font-size='23' letter-spacing='2' fill='#9f9aff'>MODEL  " + escapeXml(data.modelText) + "</text>");
  out.push("<rect x='68' y='1036' width='1064' height='464' rx='10' fill='#110022' fill-opacity='0.86' stroke='#ff006e' stroke-width='2' stroke-opacity='0.7'/>");
  out.push("<text x='108' y='1102' font-family='Segoe UI, Arial, sans-serif' font-size='24' font-weight='700' letter-spacing='5' fill='#00d4ff'>DIARY</text>");
  out.push("<text x='1092' y='1102' text-anchor='end' font-family='Segoe UI, Arial, sans-serif' font-size='20' letter-spacing='2' fill='#9f9aff'>AFTER THE SUNSET</text>");
  out.push(diarySvg(diary, { x: 108, y: 1168, fill: '#ffffff', fontFamily: 'Microsoft YaHei, Segoe UI, Arial, sans-serif', weight: '400' }));
  out.push("<text x='70' y='1556' font-family='Segoe UI, Arial, sans-serif' font-size='20' font-weight='700' letter-spacing='4' fill='#00d4ff'>WHALE VOICE CALL</text>");
  out.push("<text x='1130' y='1556' text-anchor='end' font-family='Segoe UI, Arial, sans-serif' font-size='20' font-weight='600' letter-spacing='3' fill='#9f9aff'>OUTRUN</text>");
  out.push("</svg>");
  return out.join('\n');
}

function renderMacos(data) {
  const stats = data.stats; const cols = stats.length; const wide = 944; const gap = 22; const boxW = Math.floor((wide - gap * (cols - 1)) / cols);
  const diary = fitDiary(data.diary, [
    { fontSize: 43, lineHeight: 67, units: 21.6 },
    { fontSize: 39, lineHeight: 61, units: 23.8 },
    { fontSize: 35, lineHeight: 55, units: 26.5 },
  ], 8);
  const out = [];
  out.push("<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='1600' viewBox='0 0 1200 1600'>");
  out.push("<defs><linearGradient id='desk' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#17171c'/><stop offset='0.55' stop-color='#0d0d10'/><stop offset='1' stop-color='#131318'/></linearGradient><radialGradient id='glow1' cx='0.5' cy='0.5' r='0.5'><stop offset='0' stop-color='#0a84ff' stop-opacity='0.45'/><stop offset='1' stop-color='#0a84ff' stop-opacity='0'/></radialGradient><radialGradient id='glow2' cx='0.5' cy='0.5' r='0.5'><stop offset='0' stop-color='#bf5af2' stop-opacity='0.28'/><stop offset='1' stop-color='#bf5af2' stop-opacity='0'/></radialGradient><linearGradient id='glass' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#ffffff' stop-opacity='0.09'/><stop offset='0.5' stop-color='#ffffff' stop-opacity='0.035'/><stop offset='1' stop-color='#ffffff' stop-opacity='0.06'/></linearGradient></defs>");
  out.push("<rect width='1200' height='1600' fill='url(#desk)'/>");
  out.push("<circle cx='240' cy='260' r='420' fill='url(#glow1)'/>");
  out.push("<circle cx='1000' cy='1180' r='460' fill='url(#glow2)'/>");
  out.push("<rect x='56' y='56' width='1088' height='1488' rx='38' fill='url(#glass)' stroke='#ffffff' stroke-opacity='0.14' stroke-width='2'/>");
  out.push("<circle cx='112' cy='120' r='9' fill='#ff453a'/><circle cx='142' cy='120' r='9' fill='#ff9f0a'/><circle cx='172' cy='120' r='9' fill='#30d158'/>");
  out.push("<text x='600' y='128' text-anchor='middle' font-family='-apple-system, SF Pro Display, Segoe UI, Microsoft YaHei, sans-serif' font-size='23' font-weight='600' fill='#f5f5f7' opacity='0.82'>Whale Voice Call — Diary</text>");
  out.push("<line x1='88' y1='164' x2='1112' y2='164' stroke='#ffffff' stroke-width='1' stroke-opacity='0.1'/>");
  out.push("<text x='104' y='226' font-family='-apple-system, SF Pro Display, Segoe UI, sans-serif' font-size='18' font-weight='700' letter-spacing='3' fill='#0a84ff'>TODAY</text>");
  out.push("<text x='100' y='322' font-family='-apple-system, SF Pro Display, Segoe UI, sans-serif' font-size='90' font-weight='700' letter-spacing='-2' fill='#ffffff'>" + escapeXml(data.date) + "</text>");
  out.push("<text x='104' y='368' font-family='-apple-system, SF Pro Display, Segoe UI, sans-serif' font-size='24' fill='#8e8e93'>Conversations, quietly kept.</text>");
  for (let i = 0; i < stats.length; i++) {
    const x = 88 + i * (boxW + gap);
    out.push("<rect x='" + x + "' y='404' width='" + boxW + "' height='140' rx='24' fill='#2c2c2e' fill-opacity='0.86' stroke='#ffffff' stroke-opacity='0.08'/>");
    out.push("<text x='" + (x + 26) + "' y='454' font-family='-apple-system, SF Pro Display, Segoe UI, sans-serif' font-size='17' font-weight='700' letter-spacing='2' fill='#8e8e93'>" + stats[i].label + "</text>");
    out.push("<text x='" + (x + 26) + "' y='510' font-family='-apple-system, SF Pro Display, Segoe UI, sans-serif' font-size='38' font-weight='600' fill='#ffffff'>" + escapeXml(stats[i].value) + "</text>");
  }
  out.push("<circle cx='110' cy='598' r='6' fill='#0a84ff'/>");
  out.push("<text x='128' y='606' font-family='-apple-system, SF Pro Display, Segoe UI, sans-serif' font-size='26' font-weight='500' fill='#d1d1d6'>MODEL  ·  " + escapeXml(data.modelText) + "</text>");
  out.push("<rect x='88' y='654' width='1024' height='754' rx='30' fill='#1c1c1e' fill-opacity='0.82' stroke='#ffffff' stroke-opacity='0.08' stroke-width='2'/>");
  out.push("<text x='128' y='720' font-family='-apple-system, SF Pro Display, Segoe UI, sans-serif' font-size='20' font-weight='700' letter-spacing='4' fill='#0a84ff'>DIARY</text>");
  out.push("<text x='1072' y='720' text-anchor='end' font-family='-apple-system, SF Pro Display, Segoe UI, sans-serif' font-size='20' fill='#8e8e93'>A note from today</text>");
  out.push("<line x1='128' y1='748' x2='1072' y2='748' stroke='#ffffff' stroke-width='1' stroke-opacity='0.08'/>");
  out.push(diarySvg(diary, { x: 128, y: 832, fill: '#f5f5f7', fontFamily: '-apple-system, SF Pro Display, Microsoft YaHei, Segoe UI, sans-serif', weight: '400' }));
  out.push("<rect x='88' y='1440' width='1024' height='64' rx='22' fill='#2c2c2e' fill-opacity='0.82' stroke='#ffffff' stroke-opacity='0.08'/>");
  out.push("<text x='124' y='1480' font-family='-apple-system, SF Pro Display, Segoe UI, sans-serif' font-size='18' font-weight='700' letter-spacing='3' fill='#f5f5f7'>WHALE VOICE CALL</text>");
  out.push("<text x='1076' y='1480' text-anchor='end' font-family='-apple-system, SF Pro Display, Segoe UI, sans-serif' font-size='18' font-weight='500' letter-spacing='2' fill='#8e8e93'>MACOS VIBRANCY</text>");
  out.push("</svg>");
  return out.join('\n');
}

/** Render one card SVG in the requested original style. */
export function renderStyledCardSvg(data, styleId) {
  const style = normalizeCardStyle(styleId || (data && data.style));
  const d = normalizeData(data || {});
  switch (style) {
    case 'cyanotype': return renderCyanotype(d);
    case 'vhs': return renderVhs(d);
    case 'geometric': return renderGeometric(d);
    case 'outrun': return renderOutrun(d);
    case 'macos': return renderMacos(d);
    case 'corporate':
    default: return renderCorporate(d);
  }
}

/** Fixed sample used only for the style gallery previews in settings. */
export function sampleCardData() {
  return {
    date: '2026-01-17', callCount: 1, messageCount: 14, durationMs: 312000, durationText: '5 min 12 sec',
    models: [{ provider: 'deepseek-account', model: 'deepseek-flash' }], modelLabels: ['deepseek-flash'],
    diary: '傍晚那通电话里，你说今天有点累。挂断后我还在想，明天也要记得好好吃饭。',
    diaryPending: false,
  };
}
