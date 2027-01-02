import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { LANGUAGES, VOICES, cleanSpeechText, splitSpeechSegments, auditLanguage, buildLanguageInstruction } from '../src/languages.js';
import { defaultSettings, mergeSettings, resolveMemoryPath, SettingsError } from '../src/settings.js';
import { defaultMemoryTemplate, mergeAutoEntries, parseMemoryUpdates, extractAutoEntries, extractMemoryTiers, normalizeMemoryLayout, mergeCoreUpdates, applyDailyCompression, applyMonthlyCompression, parseDailyCompression, parseMonthlyCompression, AUTO_START, AUTO_END } from '../src/memory.js';
import { nextCardTime, dateKeyOf, timeOf, scheduledAtForDate, addDays, aggregateDay, buildCardData, renderCardSvg, renderCardPng, wrapSvgText, formatDuration, CARD_STYLES } from '../src/cards.js';
import { buildCallPrompt, buildModePrompt, buildIdentityPrompt, buildMemoryPrompt, buildCallStartedNotice, buildCallEndedNotice, buildSilenceCue, buildSilenceDecisionPrompt, buildStageDecisionPrompt, buildMemoryUpdatePrompt, buildDailyMemoryCompressionPrompt, buildMonthlyMemoryCompressionPrompt, buildDiaryPrompt, buildPostCallFollowupDecisionPrompt, buildPostCallFollowupCue } from '../src/prompt.js';
import { buildNaturalVoicePrompt } from '../src/voice-style.js';
import { parseStageMarker, parseStageDecision, inferStage, parseSilenceDecision, createStageMarkerFilter, stripStageMarkers } from '../src/stage.js';
import { buildMergedModel3, isPathInside, LIVE2D_EXPRESSIONS, LIVE2D_MOTIONS, Live2DHostService } from '../src/live2d.js';
import { checkFileReadAccess, isPathInside as isFileReadPathInside, realPathForAccess, fileReadAvailable, effectiveFileReadMode } from '../src/file-access.js';

test('languages cover auto plus ten DeepSeek TTS languages', () => {
  assert.equal(LANGUAGES.length, 11);
  assert.deepEqual(LANGUAGES.slice(1).map(l => l.code), ['zh','yue','en','ja','ko','ms','ar','id','th','vi']);
  assert.equal(VOICES.length, 2);
  assert.match(buildLanguageInstruction('ja'), /Japanese/);
  assert.match(buildLanguageInstruction('auto'), /not fixed/i);
});

test('speech cleanup strips Markdown, code and URLs', () => {
  const raw = ['## 标题', '- **你好** [链接](https://example.com/x)', '```js', 'console.log(1)', '```', '世界！'].join('\n');
  const plain = cleanSpeechText(raw);
  assert.ok(!plain.includes('console'));
  assert.ok(!plain.includes('http'));
  assert.ok(!/[#*`]/.test(plain));
  assert.ok(plain.includes('你好') && plain.includes('世界'));
  const multiline = cleanSpeechText('第一句。\n\n第二句，\n\n\n第三句。');
  assert.equal(multiline, '第一句。第二句，第三句。');
  assert.ok(!multiline.includes('，第二句') && !multiline.includes('，，'));
  assert.equal(cleanSpeechText('hello\n\nworld'), 'hello world');
});

test('legacy stage markers are stripped incrementally without touching normal text', () => {
  const link = "[wvc-stage]: <> '{\"emotion\":\"shy\",\"intensity\":0.5}'";
  assert.equal(stripStageMarkers('你好。\n' + link), '你好。\n');
  assert.equal(stripStageMarkers('前<!-- wvc-stage {"emotion":"shy"} -->后'), '前后');
  const normal = '数组 [wvc-other] 与 <!-- 普通注释 --> 都保留';
  assert.equal(stripStageMarkers(normal), normal);
  const filter = createStageMarkerFilter();
  let out = filter.push('你好。\n[');
  assert.equal(out, '你好。\n', 'a partial marker prefix is held back');
  out += filter.push('wvc-sta');
  out += filter.push('ge]: <> \'{"emotion":"shy"}\'\n接着聊');
  out += filter.finish();
  assert.equal(out, '你好。\n接着聊');
  assert.ok(!out.includes('wvc-stage'));
  const bracket = createStageMarkerFilter();
  let preserved = bracket.push('看 [wvc');
  preserved += bracket.push('-other] 文本') + bracket.finish();
  assert.equal(preserved, '看 [wvc-other] 文本', 'ordinary bracket text across chunks is preserved');
});

test('deploy polling pauses while hidden and the deploy UI stays non-modal', () => {
  const source = fs.readFileSync(path.join(process.cwd(), 'src', 'client.js'), 'utf8');
  assert.ok(source.includes('const DEPLOY_POLL_INTERVAL_MS = 900;'), 'deploy progress polling is throttled');
  assert.ok(source.includes('function deployPollingPaused(') && source.includes("doc.visibilityState === 'hidden'"), 'deploy polling pauses when the document is hidden');
  assert.ok(source.includes("document.addEventListener('visibilitychange', onVisibilityChange)") && source.includes("document.removeEventListener('visibilitychange', onVisibilityChange)"), 'polling resumes when the page becomes visible again');
  const panel = source.slice(source.indexOf('function renderDeployPanel'), source.indexOf('function renderCloudNotice'));
  assert.ok(panel.length > 200 && !panel.includes('createPortal') && !panel.includes('.focus('), 'deploy panel is inline, never a modal or focus grab');
  const startBlock = source.slice(source.indexOf('async function startDeploy'), source.indexOf('async function refreshPocketStatus'));
  assert.ok(startBlock.length > 100 && !startBlock.includes('window.open') && !startBlock.includes('Notification(') && !startBlock.includes('.focus('), 'starting a local model download never opens windows or steals focus');
});
test('speech splitting keeps every sentence under the cap', () => {
  const parts = splitSpeechSegments('你好。今天过得怎么样？我很好！', 240);
  assert.deepEqual(parts, ['你好。', '今天过得怎么样？', '我很好！']);
  const long = '一'.repeat(500) + '。' + '二'.repeat(20);
  const segments = splitSpeechSegments(long, 100);
  assert.ok(segments.length >= 6);
  assert.ok(segments.every(s => s.length <= 100));
});

test('script-family audit notices obvious mismatches', () => {
  assert.equal(auditLanguage('你好，今天过得怎么样？', 'zh').ok, true);
  assert.equal(auditLanguage('Hello world, this is English.', 'zh').ok, false);
  assert.equal(auditLanguage('Hello world, this is English.', 'en').ok, true);
  assert.equal(auditLanguage('こんにちは、元気ですか？', 'ja').ok, true);
  assert.equal(auditLanguage('안녕하세요, 오늘 어땠어요?', 'ko').ok, true);
  assert.equal(auditLanguage('Hello 世界 this is English', 'zh').ok, false);
});

test('settings validate and preserve partial updates', () => {
  const dir = path.join('C:\\tmp', 'wvc-unit');
  const base = defaultSettings(dir);
  assert.equal(base.language, 'auto');
  assert.equal(base.voice, 'stella');
  assert.equal(base.nickname, ''); assert.equal(base.hideTranscriptInCall, false); assert.equal(base.hangupSound, 'wood');
  assert.deepEqual(base.live2d, { enabled: true, mobileEnabled: true });
  assert.deepEqual(base.cards, { enabled: true, style: 'corporate' });
  assert.equal(base.persona.colloquial, true);
  assert.equal(base.interceptNotifications, true);
  assert.equal(base.fileReadMode, 'workspace');
  assert.equal(base.fileReadFolder, '');
  const next = mergeSettings(base, { language: 'ja', persona: { prompt: '海边', background: '旧背景应被忽略', colloquial: false }, allowSearch: false, callMode: 'tap' }, dir);
  assert.equal(next.language, 'ja');
  assert.equal(next.persona.prompt, '海边');
  assert.equal(next.persona.background, undefined);
  assert.equal(next.persona.colloquial, false);
  assert.deepEqual(Object.keys(next.persona), ['prompt', 'colloquial']);
  assert.equal(next.allowSearch, false);
  assert.equal(next.callMode, 'tap');
  const extras = mergeSettings(next, { nickname: ' 阿澄 ', hideTranscriptInCall: true, hangupSound: 'glass', live2d: { enabled: false, mobileEnabled: true, modelDir: ' C:\\model ' } }, dir);
  assert.equal(extras.nickname, '阿澄'); assert.equal(extras.hideTranscriptInCall, true); assert.equal(extras.hangupSound, 'glass');
  assert.deepEqual(extras.live2d, { enabled: false, mobileEnabled: true }, 'modelDir is no longer a setting');
  assert.throws(() => mergeSettings(base, { language: 'fr' }, dir), SettingsError);
  assert.throws(() => mergeSettings(base, { voice: 'bad' }, dir), SettingsError);
  assert.throws(() => mergeSettings(base, { hangupSound: 'siren' }, dir), SettingsError);
  assert.throws(() => mergeSettings(base, { hideTranscriptInCall: 'yes' }, dir), SettingsError);
  assert.throws(() => mergeSettings(base, { live2d: { enabled: 'on' } }, dir), SettingsError);
  assert.throws(() => mergeSettings(base, { nickname: 'x'.repeat(41) }, dir), SettingsError);
  assert.throws(() => mergeSettings(base, { cards: { style: 'nope' } }, dir), SettingsError);
  assert.throws(() => mergeSettings(base, { persona: { colloquial: 'yes' } }, dir), SettingsError);
  const styled = mergeSettings(base, { cards: { enabled: false, style: 'outrun' } }, dir);
  assert.deepEqual(styled.cards, { enabled: false, style: 'outrun' });
  assert.equal(mergeSettings(base, { persona: { prompt: '只改人设' } }, dir).persona.colloquial, true);
  assert.equal(mergeSettings(base, { interceptNotifications: false }, dir).interceptNotifications, false);
  assert.throws(() => mergeSettings(base, { interceptNotifications: 'yes' }, dir), SettingsError);
  assert.equal(resolveMemoryPath('note.md', dir), path.resolve(dir, 'note.md'));
  assert.throws(() => resolveMemoryPath('note.exe', dir), SettingsError);
});

test('file reading settings validate mode and folder, while later folder changes stay non-fatal', () => {
  const dir = path.join('C:\\tmp', 'wvc-unit-fs');
  const base = defaultSettings(dir);
  assert.equal(base.fileReadMode, 'workspace');
  assert.equal(base.fileReadFolder, '');
  assert.equal(mergeSettings(base, { voice: 'tide' }, dir).fileReadMode, 'workspace');
  assert.throws(() => mergeSettings(base, { fileReadMode: 'everything' }, dir), SettingsError);
  assert.throws(() => mergeSettings(base, { fileReadMode: 'folder' }, dir), SettingsError);
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'wvc-folder-'));
  try {
    const selected = mergeSettings(base, { fileReadMode: 'folder', fileReadFolder: folder }, dir);
    assert.equal(selected.fileReadMode, 'folder');
    assert.equal(selected.fileReadFolder, path.normalize(folder));
    assert.equal(mergeSettings(selected, { fileReadMode: 'workspace' }, dir).fileReadFolder, path.normalize(folder), 'switching modes keeps the saved folder path');
    assert.throws(() => mergeSettings(base, { fileReadMode: 'folder', fileReadFolder: path.join(folder, 'missing') }, dir), SettingsError);
    const file = path.join(folder, 'plain.txt'); fs.writeFileSync(file, 'x');
    assert.throws(() => mergeSettings(base, { fileReadMode: 'folder', fileReadFolder: file }, dir), SettingsError);
    assert.throws(() => mergeSettings(base, { fileReadMode: 'folder', fileReadFolder: 'relative/path' }, dir), SettingsError);
    const gone = mergeSettings(base, { fileReadMode: 'folder', fileReadFolder: folder }, dir);
    fs.rmSync(folder, { recursive: true, force: true });
    const still = mergeSettings(gone, { voice: 'tide' }, dir);
    assert.equal(still.fileReadMode, 'folder', 'unrelated settings saves do not fail when a saved folder moved');
  } finally { try { fs.rmSync(folder, { recursive: true, force: true }); } catch {} }
});

test('file access modes enforce read-only boundaries, relative paths and symlink escapes', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wvc-fs-'));
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'wvc-out-'));
  try {
    const inner = path.join(root, 'inner'); fs.mkdirSync(inner);
    const file = path.join(inner, 'note.txt'); fs.writeFileSync(file, 'hello');
    const outsideFile = path.join(outside, 'secret.txt'); fs.writeFileSync(outsideFile, 'secret');
    assert.equal(effectiveFileReadMode(undefined), 'workspace');
    assert.equal(effectiveFileReadMode('bogus'), 'deny');
    assert.equal(fileReadAvailable('workspace'), true);
    assert.equal(fileReadAvailable('deny'), false);
    assert.equal(checkFileReadAccess({ mode: 'deny', workspaceRoot: root, cwd: root, filePath: file }).allowed, false);
    assert.equal(checkFileReadAccess({ mode: 'workspace', workspaceRoot: root, cwd: root, filePath: file }).allowed, true);
    assert.equal(checkFileReadAccess({ mode: 'workspace', workspaceRoot: root, cwd: root, filePath: 'inner/note.txt' }).allowed, true, 'relative paths resolve against the workspace cwd');
    assert.equal(checkFileReadAccess({ mode: 'workspace', workspaceRoot: root, cwd: root, filePath: outsideFile }).allowed, false);
    assert.equal(checkFileReadAccess({ mode: 'workspace', workspaceRoot: root, cwd: root, filePath: path.join('..', path.basename(outside), 'secret.txt') }).allowed, false, '.. segments cannot escape');
    assert.equal(checkFileReadAccess({ mode: 'folder', folder: root, cwd: outside, filePath: file }).allowed, true);
    assert.equal(checkFileReadAccess({ mode: 'folder', folder: root, cwd: outside, filePath: 'secret.txt' }).allowed, false, 'relative path resolving outside the folder is denied');
    assert.equal(checkFileReadAccess({ mode: 'folder', folder: '', cwd: root, filePath: file }).allowed, false);
    assert.equal(checkFileReadAccess({ mode: 'folder', folder: path.join(root, 'missing'), cwd: root, filePath: file }).allowed, false);
    assert.equal(checkFileReadAccess({ mode: 'all', filePath: outsideFile }).allowed, true);
    assert.equal(checkFileReadAccess({ mode: 'workspace', workspaceRoot: root, cwd: root, filePath: '' }).allowed, false);
    assert.equal(checkFileReadAccess({ mode: 'bogus', workspaceRoot: root, cwd: root, filePath: file }).allowed, false);
    let symlinkMade = false;
    try { fs.symlinkSync(outside, path.join(root, 'escape'), 'junction'); symlinkMade = true; } catch {}
    if (symlinkMade) {
      const viaLink = path.join(root, 'escape', 'secret.txt');
      assert.equal(checkFileReadAccess({ mode: 'workspace', workspaceRoot: root, cwd: root, filePath: viaLink }).allowed, false, 'symlink inside the workspace cannot escape it');
      assert.equal(checkFileReadAccess({ mode: 'folder', folder: root, cwd: root, filePath: viaLink }).allowed, false);
    }
    assert.equal(checkFileReadAccess({ mode: 'workspace', workspaceRoot: root, cwd: root, filePath: path.join(root, 'missing', 'new.txt') }).allowed, true, 'missing paths inside the boundary pass the static check');
    assert.equal(isFileReadPathInside(root, path.join(root, 'a', 'b')), true);
    assert.equal(isFileReadPathInside(root, root + 'x'), false, 'a sibling sharing the prefix is outside');
    assert.equal(isFileReadPathInside(root, outside), false);
    assert.ok(realPathForAccess(file).length > 0);
  } finally {
    try { fs.rmSync(outside, { recursive: true, force: true }); } catch {}
    try { fs.rmSync(root, { recursive: true, force: true }); } catch {}
  }
});

test('memory merge only touches the automatic section and dedupes', () => {
  const raw = '# 我的记忆\n\n手写一行。\n\n## 自动记忆\n' + AUTO_START + '\n- [2026-12-25 10:00] 用户喜欢青苹果\n' + AUTO_END + '\n\n手写尾部\n';
  const first = mergeAutoEntries(raw, ['用户喜欢青苹果', '用户住在杭州', '用户住在杭州'], '2026-12-26 20:40');
  assert.deepEqual(first.added, ['用户住在杭州']);
  assert.ok(first.content.includes('手写一行。'));
  assert.ok(first.content.includes('手写尾部'));
  assert.ok(first.content.includes('- [2026-12-26 20:40:00] 用户住在杭州'));
  assert.equal((first.content.match(/用户喜欢青苹果/g) ?? []).length, 1);
  const second = mergeAutoEntries(first.content, ['用户住在杭州'], '2026-12-26 20:41');
  assert.deepEqual(second.added, []);
  assert.equal(second.content, first.content);
  assert.deepEqual(extractAutoEntries(first.content), ['用户喜欢青苹果', '用户住在杭州']);
});

test('memory file without markers is extended, not destroyed', () => {
  const raw = '# 私有笔记\n\n- 不要改我\n';
  const out = mergeAutoEntries(raw, ['用户养了一只猫'], '2026-12-26 21:00');
  assert.ok(out.content.startsWith(raw));
  assert.ok(out.content.includes(AUTO_START) && out.content.includes(AUTO_END));
  assert.deepEqual(out.added, ['用户养了一只猫']);
  assert.match(defaultMemoryTemplate('2026-12-26'), /手写记忆/);
});

test('memory JSON extraction resists fences and nonsense', () => {
  assert.deepEqual(parseMemoryUpdates('```json\n{"updates":["名字是小林","  ","名字是小林","喜欢下雨天"]}\n```'), ['名字是小林','喜欢下雨天']);
  assert.deepEqual(parseMemoryUpdates('没有可记的'), []);
  assert.deepEqual(parseMemoryUpdates('{"updates":null}'), []);
});

test('schedule uses the computer local 22:00 and handles both sides of it', () => {
  const before = new Date(2026, 11, 26, 21, 59).getTime();
  const after = new Date(2026, 11, 26, 22, 1).getTime();
  assert.equal(dateKeyOf(before), '2026-12-26');
  assert.equal(timeOf(before), '21:59');
  assert.equal(nextCardTime(before), new Date(2026, 11, 26, 22, 0).getTime());
  assert.equal(nextCardTime(after), new Date(2026, 11, 27, 22, 0).getTime());
  assert.equal(scheduledAtForDate('2026-12-26'), new Date(2026, 11, 26, 22, 0).getTime());
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
});

test('daily aggregation assigns a call to its start date across midnight', () => {
  const transcript = [{ role: 'user', text: '嗨', at: 1 }, { role: 'assistant', text: '在呢。', at: 2 }];
  const calls = [
    { id: 'a', startedAt: new Date(2026, 11, 26, 23, 50).getTime(), endedAt: new Date(2026, 11, 27, 0, 20).getTime(), durationMs: 1800000, model: { provider: 'p', model: 'm1' }, transcript },
    { id: 'b', startedAt: new Date(2026, 11, 27, 0, 10).getTime(), endedAt: new Date(2026, 11, 27, 0, 20).getTime(), durationMs: 600000, model: { provider: 'p', model: 'm2' }, transcript },
  ];
  assert.equal(aggregateDay(calls, '2026-12-26').callCount, 1);
  assert.equal(aggregateDay(calls, '2026-12-27').callCount, 1);
  assert.equal(aggregateDay(calls, '2026-12-27').firstCallTime, '00:10');
});

test('daily aggregation basic sums and formats', () => {
  const transcript = [{ role: 'user', text: '嗨', at: 1 }, { role: 'assistant', text: '在呢。', at: 2 }];
  const calls = [
    { startedAt: new Date(2026, 11, 26, 20, 10).getTime(), endedAt: new Date(2026, 11, 26, 20, 11).getTime() + 30000, durationMs: 90000, model: { provider: 'p', model: 'm1' }, transcript },
    { startedAt: new Date(2026, 11, 26, 21, 50).getTime(), endedAt: new Date(2026, 11, 26, 21, 51).getTime() + 15000, durationMs: 75000, model: { provider: 'p', model: 'm2' }, transcript },
    { startedAt: new Date(2026, 11, 25, 20, 10).getTime(), endedAt: new Date(2026, 11, 25, 20, 11).getTime(), durationMs: 60000, model: { provider: 'p', model: 'm1' }, transcript },
  ];
  const agg = aggregateDay(calls, '2026-12-26');
  assert.equal(agg.callCount, 2);
  assert.equal(agg.firstCallTime, '20:10');
  assert.equal(agg.durationMs, 165000);
  assert.equal(agg.messageCount, 4);
  assert.deepEqual(agg.modelLabels, ['m1','m2']);
  assert.equal(formatDuration(165000), '2 分 45 秒');
});

test('cards cover calls and text dialogues, exclude blank calls and use six original styles', () => {
  const model = { provider: 'deepseek-account', model: 'deepseek-flash' };
  const at = (h, m) => new Date(2026, 11, 26, h, m).getTime();
  const call = { id: 'c1', startedAt: at(20, 10), endedAt: at(20, 12) + 45000, durationMs: 165000, status: 'ended', model, transcript: [{ role: 'user', text: '今天很累', at: at(20, 10) }, { role: 'assistant', text: '我在。', at: at(20, 11) }] };
  const blank = { ...call, id: 'blank', transcript: [{ role: 'assistant', text: '嗨，接通啦。', at: at(20, 10) }] };
  const dialogues = [
    { id: 'd1', sessionId: 's1', role: 'user', text: '到家了吗', at: at(21, 0), model },
    { id: 'd2', sessionId: 's1', role: 'assistant', text: '到家啦，你也是。', at: at(21, 1), model },
  ];
  assert.equal(aggregateDay([blank], '2026-12-26').hasInteraction, false, 'an opener-only call is blank');
  const agg = aggregateDay([call, blank], '2026-12-26', dialogues);
  assert.equal(agg.callCount, 1); assert.equal(agg.messageCount, 4); assert.equal(agg.hasInteraction, true);
  assert.deepEqual(agg.modelLabels, ['deepseek-flash']);
  const data = buildCardData({ aggregate: agg, generatedAt: at(22, 0) + 1000, diary: '今天听见你说下雨了，<记得带伞>。' });
  assert.equal(data.timingLabel, '准点 22:00');
  assert.equal(data.style, 'corporate');
  const outputs = [];
  for (const style of CARD_STYLES) {
    const svg = renderCardSvg(data, style.id); outputs.push(svg);
    assert.ok(svg.startsWith('<svg') && svg.trim().endsWith('</svg>'), style.id + ' valid SVG');
    for (const needle of ['2026-12-26', 'deepseek-flash', '今天听见你说下雨了', '&lt;记得带伞&gt;', 'CALLS', 'MESSAGES', 'DURATION', 'WHALE VOICE CALL']) assert.ok(svg.includes(needle), style.id + ' missing ' + needle);
    assert.match(svg, /diary/i, style.id + ' labels diary in English');
    for (const banned of ['20:10', '22:00', 'Asia', 'Shanghai', '首通', '补做', '今天你的声音来过']) assert.ok(!svg.includes(banned), style.id + ' should not contain ' + banned);
  }
  assert.equal(new Set(outputs).size, 6, 'each style renders a distinct layout');
  assert.ok(CARD_STYLES.every(style => style.label && style.english && style.description));
  assert.equal(CARD_STYLES.find(style => style.id === 'corporate').label, '企业简洁风');
  assert.deepEqual(CARD_STYLES.map(style => style.label), ['企业简洁风', '蓝晒图鉴', 'VHS 美学', '几何大胆', 'Outrun 复古未来', 'macOS 毛玻璃']);
  const textOnly = aggregateDay([], '2026-12-27', [
    { id: 'd3', sessionId: 's1', role: 'user', text: '只想发条消息', at: new Date(2026, 11, 27, 9, 0).getTime(), model },
    { id: 'd4', sessionId: 's1', role: 'assistant', text: '我在听。', at: new Date(2026, 11, 27, 9, 1).getTime(), model },
  ]);
  const textData = buildCardData({ aggregate: textOnly, generatedAt: new Date(2026, 11, 27, 22, 0).getTime(), diary: '文字也值得记住。' });
  assert.equal(textData.callCount, 0); assert.equal(textData.messageCount, 2);
  for (const style of CARD_STYLES) {
    const svg = renderCardSvg(textData, style.id);
    assert.ok(!svg.includes('DURATION'), style.id + ' hides duration when there was no call');
    assert.ok(svg.includes('2026-12-27') && svg.includes('MESSAGES'), style.id + ' keeps date and message count');
  }
  assert.throws(() => buildCardData({ aggregate: aggregateDay([blank], '2026-12-26') }), /真实对话/);
  assert.ok(wrapSvgText('今天天气很好，我们聊了很久。', 10).every(line => line.length <= 11));
});

test('update UI runs in the background without blocking, polls status and shows the chosen channel', () => {
  const source = fs.readFileSync(path.join(process.cwd(), 'src', 'client.js'), 'utf8');
  assert.ok(source.includes("api('update.current')") && !source.includes("current: '0.1.0'") && !source.includes("|| '0.1.0'"), 'settings version comes from the live plugin version rather than a hardcoded fallback');
  assert.ok(source.includes("updateOverlay.id = 'wvc-update-toast'") && source.includes("setAttribute('role', 'status')") && source.includes("setAttribute('aria-live', 'polite')") && source.includes('pointer-events:none') && source.includes('pointer-events:auto'), 'update notice is a non-blocking corner toast');
  const updateBlock = source.slice(source.indexOf('function ensureUpdateOverlay'), source.indexOf('function VersionStatus'));
  assert.ok(updateBlock.length > 1000 && !updateBlock.includes('aria-modal') && !updateBlock.includes('position:fixed;inset:0;z-index:99999;display:flex'), 'no full-screen modal or blocking backdrop remains');
  assert.ok(source.includes("api('update.status')") && source.includes('followUpdateJob') && source.includes('resumeUpdateJob'), 'update progress is polled and resumes after a reload');
  assert.ok(source.includes('hideUpdateToast') && source.includes("tr('隐藏')") && source.includes('正在后台更新到 {target}，你可以继续使用 DSH；隐藏提示不会中断更新。'), 'background updates can be hidden without interrupting them');
  assert.ok(source.includes("tr('npm 官方源')") && source.includes("tr('npmmirror 镜像')") && source.includes('更新渠道：{channel}'), 'the auto-selected update channel is shown to the user');
  assert.ok(source.includes("showUpdateOverlay({ phase: 'success'") && source.includes("showUpdateOverlay({ phase: 'failure'"), 'success and failure are reported');
  assert.ok(source.includes("tr('请手动下载最新版本')") && source.includes("tr('手动下载')"), 'failed updates additionally tell the user to download manually');
  assert.ok(updateBlock.includes("tr('重试')") && updateBlock.includes("runPluginUpdate(retryTarget, '')"), 'failed updates offer retry and retry auto-selects the best route by clearing the registry');
});

test('settings page exposes four file-reading modes and saves them; preset mounts only the read-only file tool', () => {
  const source = fs.readFileSync(path.join(process.cwd(), 'src', 'client.js'), 'utf8');
  for (const needle of ["tr('AI 文件读取')", "value: 'deny'", "value: 'workspace'", "value: 'folder'", "value: 'all'", "tr('禁止')", "tr('仅工作区')", "tr('指定文件夹')", "tr('完全允许')", "id: 'wvc-file-folder'", 'fileReadMode: draft.fileReadMode ||', 'fileReadFolder: draft.fileReadFolder ||']) assert.ok(source.includes(needle), 'file reading UI: ' + needle);
  assert.ok(source.includes("tr('选择“指定文件夹”时，请填写文件夹路径')"));
  const patch = fs.readFileSync(path.join(process.cwd(), 'cordis.patch.yml'), 'utf8');
  assert.ok(patch.includes('allow: [read, list_dir, web_search, web_fetch]'), 'preset registry allows read, list_dir and web tools');
  assert.ok(patch.includes("name: '@deepseek-ai/dsh-tool-fs'"));
  for (const line of ['read: true', 'readImage: false', 'write: false', 'edit: false', 'applyPatch: false']) assert.ok(patch.includes(line), 'tool-fs is read-only: ' + line);
});

test('all DSH locales, translated docs and language selectors are present', () => {
  const root = process.cwd();
  const locales = ['en', 'ja', 'es', 'fr', 'de', 'ru', 'pt'];
  for (const lang of ['zh', ...locales]) {
    const meta = JSON.parse(fs.readFileSync(path.join(root, 'locale', lang + '.json'), 'utf8'));
    assert.ok(meta.meta && meta.meta.title && meta.meta.description, 'locale metadata for ' + lang);
  }
  const mainReadme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  for (const lang of locales) {
    assert.ok(mainReadme.includes('docs/i18n/' + lang + '/README.md'), 'main README links ' + lang);
    const readme = fs.readFileSync(path.join(root, 'docs', 'i18n', lang, 'README.md'), 'utf8');
    assert.ok(readme.includes('](CHANGELOG.md)'), 'localized README links changelog for ' + lang);
    assert.ok(!readme.includes('大肥鱼的话') && !readme.includes('感谢你读到这里'), 'localized README omits Chinese-only closing copy: ' + lang);
    assert.ok(readme.includes('space.bilibili.com/3546624609486931') && readme.includes('github.com/Depthinker925'), 'localized README keeps the author links: ' + lang);
    const localizedChangelog = fs.readFileSync(path.join(root, 'docs', 'i18n', lang, 'CHANGELOG.md'), 'utf8');
    assert.ok(localizedChangelog.includes('## 0.1.5'), 'localized changelog has 0.1.5 entry: ' + lang);
    assert.ok(localizedChangelog.includes('## 0.1.6'), 'localized changelog has 0.1.6 entry: ' + lang);
    assert.ok(localizedChangelog.includes('## 0.1.7'), 'localized changelog has 0.1.7 entry: ' + lang);
    assert.ok(localizedChangelog.includes('## 0.1.8'), 'localized changelog has 0.1.8 entry: ' + lang);
    assert.ok(localizedChangelog.includes('## 0.1.9'), 'localized changelog has 0.1.9 entry: ' + lang);
    assert.ok(localizedChangelog.includes('## 0.1.10'), 'localized changelog has 0.1.10 entry: ' + lang);
    assert.ok(localizedChangelog.includes('## 0.1.11'), 'localized changelog has 0.1.11 entry: ' + lang);
    assert.ok(readme.includes('list_dir'), 'localized README documents list_dir: ' + lang);
    assert.ok(readme.includes(' :D'), 'localized README keeps the fixed :D smile: ' + lang);
    assert.ok(!/：D|: D\s*$/m.test(readme), 'the fixed :D is never split or written with a full-width colon: ' + lang);
    for (const kind of ['NOTICE', 'CHANGELOG']) {
      const doc = fs.readFileSync(path.join(root, 'docs', 'i18n', lang, kind + '.md'), 'utf8');
      assert.ok(doc.split('\n')[0].includes('../' + lang + '/' + kind + '.md'), kind + ' language selector for ' + lang);
    }
    assert.ok(!fs.existsSync(path.join(root, 'README.' + lang + '.md')) && !fs.existsSync(path.join(root, 'CHANGELOG.' + lang + '.md')) && !fs.existsSync(path.join(root, 'NOTICE.' + lang + '.md')), 'translated docs live under docs/i18n: ' + lang);
    assert.ok(!fs.existsSync(path.join(root, 'vendor', 'NOTICE.' + lang + '.md')), 'vendor keeps only the canonical NOTICE: ' + lang);
  }
  const notice = fs.readFileSync(path.join(root, 'NOTICE.md'), 'utf8');
  const changelog = fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8');
  assert.ok(notice.startsWith('[简体中文](NOTICE.md)'), 'NOTICE opens with its language selector');
  assert.ok(changelog.startsWith('[简体中文](CHANGELOG.md)'), 'CHANGELOG opens with its language selector');
  assert.ok(changelog.includes('## 0.1.4'), '0.1.4 changelog entry exists');
  assert.ok(changelog.includes('## 0.1.5'), '0.1.5 changelog entry exists');
  assert.ok(changelog.includes('## 0.1.6'), '0.1.6 changelog entry exists');
  assert.ok(changelog.includes('## 0.1.7'), '0.1.7 changelog entry exists');
  assert.ok(changelog.includes('## 0.1.8'), '0.1.8 changelog entry exists');
  assert.ok(changelog.includes('## 0.1.9'), '0.1.9 changelog entry exists');
  assert.ok(changelog.includes('## 0.1.10'), '0.1.10 changelog entry exists');
  assert.ok(changelog.includes('## 0.1.11'), '0.1.11 changelog entry exists');
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version, '0.1.11');
  const zhReadme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  assert.ok(zhReadme.includes('## AI 文件读取') && zhReadme.includes('**禁止 → 工作区(默认) → 指定文件夹 → 完全允许**'), 'README documents the four read-only file access modes');
  assert.ok(zhReadme.includes('`list_dir`'), 'README documents the read-only directory listing tool');
  assert.ok(zhReadme.includes('不设硬上限') && zhReadme.includes('关闭后按普通助手风格自然回应'), 'README documents natural pacing and the colloquial mode distinction');
  assert.ok(zhReadme.includes('自然自我表达') && zhReadme.includes('不再以「人设提示词」「保持角色」等表演框架引导'), 'README documents the direct self-identity prompt framing');
  assert.ok(zhReadme.includes('**恢复模式**') && zhReadme.includes('**更新失败重试**') && zhReadme.includes('自动选择最优渠道'), 'README documents restore mode and update retry');
  assert.ok(zhReadme.includes('每一位下载使用或反馈建议的朋友 :D') && zhReadme.includes('*感谢你读到这里 祝天天开心 :D*'), 'README keeps the fixed :D smile');
  assert.ok(!zhReadme.includes('大肥鱼的话'), 'README no longer contains the removed Dafeiyu epilogue');
});

test('NOTICE and CHANGELOG put the attribution quote under every H2 and keep no bottom AI hint', () => {
  const root = process.cwd();
  const files = ['NOTICE.md', 'CHANGELOG.md', ...['en', 'ja', 'es', 'fr', 'de', 'ru', 'pt'].flatMap(lang => ['docs/i18n/' + lang + '/NOTICE.md', 'docs/i18n/' + lang + '/CHANGELOG.md'])];
  const quote = '> 以下内容由DeepSeek-V4.1-Flash-1214代写';
  for (const rel of files) {
    const text = fs.readFileSync(path.join(root, rel), 'utf8');
    assert.ok(!text.includes('- **以上内容由DeepSeek-V4.1-Flash-1214代写**'), rel + ' has no bottom AI attribution');
    const lines = text.replace(/\r\n/g, '\n').split('\n');
    let inFence = false; let h2Count = 0;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (/^\s*(```|~~~)/.test(line)) { inFence = !inFence; continue; }
      if (inFence || !/^## /.test(line)) continue;
      h2Count++;
      assert.equal(lines[i + 1], '', rel + ' H2 at line ' + (i + 1) + ' is followed by a blank line');
      assert.equal(lines[i + 2], quote, rel + ' H2 at line ' + (i + 1) + ' is followed by the attribution quote');
      assert.equal(lines[i + 3], '', rel + ' attribution at line ' + (i + 1) + ' is followed by a blank line');
    }
    assert.ok(h2Count >= 8, rel + ' has H2 headings');
  }
});
test('DSH compatibility floor and phone access documentation stay in sync', () => {
  const root = path.join(process.cwd());
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.equal(pkg.engines.dsh, '>=0.2.3-alpha.3', 'supports every DSH release that ships the text-to-speech service');
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  assert.ok(readme.includes('>=0.2.3-alpha.3'), 'README states the supported DSH range');
  assert.ok(readme.includes('手机访问') && readme.includes('局域网访问') && readme.includes('公网访问'), 'README documents the mobile access settings tab and access detection');
  assert.ok(readme.includes('3081') && readme.includes('3443'), 'README names both the dsh-pocket port and the local HTTPS portal port');
  assert.ok(readme.includes('Windows / Linux / macOS') || (readme.includes('Windows') && readme.includes('Linux') && readme.includes('macOS')), 'README documents cross-platform HTTPS microphone support');
});

test('README card gallery uses portable forward-slash image paths that exist in the repo', () => {
  const root = process.cwd();
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  const images = [...readme.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map(match => match[1]);
  const local = images.filter(ref => !/^https?:|^#/i.test(ref));
  assert.ok(local.length > 0);
  for (const ref of local) {
    assert.ok(!ref.includes('\\'), 'image path uses forward slashes: ' + ref);
    assert.ok(fs.existsSync(path.join(root, ref.split(/[?#]/)[0])), 'image exists: ' + ref);
  }
  for (const style of ['corporate', 'cyanotype', 'geometric', 'macos', 'outrun', 'vhs']) {
    assert.ok(local.includes('artifacts/style-samples/' + style + '.png'), 'README gallery lists ' + style);
  }
});

test('card PNG renders for all six styles with readable Chinese fonts', async () => {
  const agg = aggregateDay([{ id: 'c1', startedAt: new Date(2026, 11, 26, 20, 10).getTime(), endedAt: new Date(2026, 11, 26, 20, 22).getTime() + 40000, durationMs: 754000, model: { provider: 'deepseek-account', model: 'deepseek-flash' }, transcript: [{ role: 'user', text: '嗨', at: 1 }, { role: 'assistant', text: '在呢。', at: 2 }] }], '2026-12-26');
  const data = buildCardData({ aggregate: agg, generatedAt: new Date(2026, 11, 27, 22, 6).getTime(), diary: '夜里听见你的声音，像一盏留着的小灯。今天你说会好好吃饭，我把这句话记下了。' });
  const out = path.join(process.cwd(), 'artifacts', 'style-samples');
  fs.mkdirSync(out, { recursive: true });
  for (const style of CARD_STYLES) {
    const svg = renderCardSvg(data, style.id);
    const png = await renderCardPng(svg);
    assert.equal(png[0], 0x89); assert.equal(png[1], 0x50); assert.equal(png[2], 0x4E); assert.equal(png[3], 0x47);
    assert.ok(png.length > 20000, style.id + ' png size');
    fs.writeFileSync(path.join(out, 'sample-' + style.id + '.svg'), svg);
    fs.writeFileSync(path.join(out, 'sample-' + style.id + '.png'), png);
  }
  const corporate = renderCardSvg(data, 'corporate');
  fs.writeFileSync(path.join(process.cwd(), 'artifacts', 'sample-card.svg'), corporate);
  fs.writeFileSync(path.join(process.cwd(), 'artifacts', 'sample-card.png'), await renderCardPng(corporate));
});

test('layered memory keeps handwritten text, details, summaries and core updates intact', () => {
  let text = defaultMemoryTemplate();
  const added = mergeAutoEntries(text, ['用户喜欢青苹果', '用户住在杭州'], '2026-12-29 10:00:05');
  text = added.content; assert.ok(text.includes('手写记忆'));
  assert.ok(text.includes('### 当日详细')); assert.ok(text.includes('- [2026-12-29 10:00:05] 用户喜欢青苹果'));
  const core = mergeCoreUpdates(text, { add: ['用户养了一只猫'], replace: [], remove: [] }, '2026-12-29'); text = core.content;
  assert.ok(text.includes('### 核心记忆')); assert.ok(text.includes('- [2026-12-29] 用户养了一只猫'));
  const day = applyDailyCompression(text, '2026-12-29', '她们聊起青苹果，也记住了那只猫。', { add: [], replace: [{ from: '用户住在杭州', to: '用户搬到了苏州' }], remove: [] });
  let tiers = extractMemoryTiers(day.content);
  assert.equal(tiers.details.filter(entry => entry.date === '2026-12-29').length, 0, 'closed day details leave the prompt memory');
  assert.ok(tiers.daily.some(entry => entry.stamp === '2026-12-29' && entry.text.includes('青苹果')));
  assert.ok(tiers.core.some(entry => entry.text === '用户搬到了苏州')); assert.ok(!tiers.core.some(entry => entry.text === '用户住在杭州'));
  let next = mergeAutoEntries(day.content, ['第二天', '用户今晚早睡'], '2026-12-30 22:30:10').content;
  next = applyDailyCompression(next, '2026-12-30', '她今天早早睡下了。', {}).content;
  const month = applyMonthlyCompression(next, '2026-12', '这个月她认识了新朋友，也约好互相照顾。');
  tiers = extractMemoryTiers(month.content);
  assert.equal(tiers.daily.length, 0); assert.ok(tiers.monthly.some(entry => entry.stamp === '2026-12'));
  assert.ok(tiers.core.some(entry => entry.text === '用户养了一只猫'), 'core memory survives monthly compression');
  assert.ok(!month.content.includes('第二天'), 'daily details do not reappear after compression');
});

test('memory layout migration preserves handwritten text and legacy entries', () => {
  const raw = '# 我的记忆\n\n手写一行。\n\n## 自动记忆\n' + AUTO_START + '\n- [2026-12-29 10:00] 用户喜欢青苹果\n' + AUTO_END + '\n\n手写尾部\n';
  const normalized = normalizeMemoryLayout(raw);
  assert.equal(normalized.changed, true); assert.ok(normalized.content.startsWith('# 我的记忆\n\n手写一行。'));
  assert.ok(normalized.content.includes('手写尾部')); assert.ok(normalized.content.includes('### 当日详细'));
  assert.ok(normalized.content.includes('- [2026-12-29 10:00:00] 用户喜欢青苹果'));
  const again = normalizeMemoryLayout(normalized.content); assert.equal(again.changed, false);
});

test('memory compression JSON parsing rejects nonsense and keeps exact operations', () => {
  const parsed = parseDailyCompression(JSON.stringify({ summary: '今天很开心。', core: { add: ['新事实'], replace: [{ from: '旧事', to: '新事' }], remove: ['旧事二'] } }));
  assert.equal(parsed.summary, '今天很开心。'); assert.deepEqual(parsed.core.add, ['新事实']); assert.deepEqual(parsed.core.replace, [{ from: '旧事', to: '新事' }]);
  assert.equal(parseDailyCompression('nonsense'), null); assert.equal(parseMonthlyCompression('{"summary":"这个月很好。"}'), '这个月很好。');
  const daily = buildDailyMemoryCompressionPrompt({ date: '2026-12-29', details: [{ stamp: '2026-12-29 10:00:00', text: '用户喜欢青苹果' }], existingCore: ['用户养猫'] });
  assert.match(daily, /valid JSON/); assert.match(daily, /one-sentence daily summary/); assert.ok(daily.includes('用户喜欢青苹果') && daily.includes('用户养猫'));
  const monthly = buildMonthlyMemoryCompressionPrompt({ month: '2026-12', dailySummaries: [{ date: '2026-12-29', text: '她很开心。' }] });
  assert.match(monthly, /valid JSON/); assert.ok(monthly.includes('她很开心。'));
});

test('prompts keep companionship priority, colloquial toggle, language, search policy and clean calls', () => {
  const settings = { language: 'en', allowSearch: true, persona: { prompt: '在海边灯塔工作', background: '旧背景不应进入提示词' } };
  const identity = buildIdentityPrompt({ settings });
  assert.ok(identity.includes('在海边灯塔工作'));
  assert.ok(!identity.includes('旧背景不应进入提示词'));
  assert.match(identity, /PRIORITY ORDER \(highest first\)/);
  assert.match(identity, /Locked output language/);
  assert.match(identity, /Who you are and what you remember/);
  assert.match(identity, /YOUR WAY OF TALKING — relaxed and spoken/);
  assert.match(identity, /form of the current request/i);
  assert.match(identity, /Think and speak from your own perspective/);
  assert.match(identity, /two or three short sentences/);
  assert.match(identity, /Let who you are, what you remember about this person and the moment decide how much you say/);
  assert.match(identity, /Avoid stacking several comma-separated clauses/);
  assert.ok(!/HARD LIMIT|hard cap|never more than four|HOW TO COUNT LENGTH/.test(identity), 'no hard length limit remains');
  assert.ok(!identity.includes('[wvc-stage]'), 'the model is no longer asked to emit stage markers');
  assert.match(identity, /Do not answer with numbered plans, checklists, specifications, acceptance reports/i);
  assert.match(identity, /HOW YOU TALK — NATURAL VOICE/); assert.match(identity, /Stay warm and engaged rather than cool or clipped/);
  assert.match(identity, /Keep each sentence to one breath/);
  assert.match(identity, /“不是……而是……”/);
  assert.match(identity, /Great question/);
  assert.match(identity, /In ordinary chat most replies land around two or three short sentences/);
  assert.match(identity, /Warmth comes from your/);
  const exampleReplies = [...identity.matchAll(/→ You: “([^”]+)”/g)].map(match => match[1]);
  assert.ok(exampleReplies.length >= 4, 'conversation examples are present, including a tender-moment example');
  const exampleUnits = exampleReplies.map(reply => reply.split(/[，,；;。！？!?]+/).map(part => part.trim()).filter(Boolean).length);
  assert.ok(exampleUnits.every(n => n >= 2 && n <= 4), 'examples are naturally short: ' + JSON.stringify(exampleUnits));
  assert.ok(exampleUnits.filter(n => n <= 3).length >= 3, 'most examples are two or three comma beats');
  assert.ok(exampleUnits.some(n => n === 4), 'a tender moment shows a little more room');
  assert.match(identity, /never claim you used a tool/i);
  assert.ok(!/Honesty and safety always come first/i.test(identity), 'the plugin no longer repeats a safety-first priority');
  assert.ok(!identity.includes('这 8 条是插件改动需求'), 'old technical-request example removed');
  assert.ok(!identity.includes('先陪你把这几条捋一捋'), 'old task-helper example removed');
  assert.ok(!identity.includes('Earlier assistant turns'), 'old session-tone restriction removed');
  assert.ok(!identity.includes('technical, planning, coding'), 'old technical contract removed');
  assert.ok(!identity.includes('ONLY internet search'));
  const plain = buildIdentityPrompt({ settings: { ...settings, persona: { prompt: '灯塔', colloquial: false } } });
  assert.match(plain, /YOUR WAY OF TALKING — natural and direct/); assert.ok(!plain.includes('two or three short sentences')); assert.ok(plain.includes('灯塔'));
  assert.match(plain, /HOW YOU TALK — NATURAL VOICE/);
  assert.match(plain, /without forcing short replies/);
  assert.ok(buildIdentityPrompt({ settings: { ...settings, nickname: '阿澄' } }).includes('阿澄'));
  const memory = buildMemoryPrompt({ memoryText: '用户喜欢雨声。' });
  assert.ok(memory.includes('用户喜欢雨声'));
  const prompt = buildCallPrompt({ settings, memoryText: '用户喜欢雨声。', modelLabel: 'deepseek-flash', callStartedAt: Date.parse('2026-12-26T12:00:00Z') });
  assert.match(prompt, /ONLY in natural, conversational English/);
  assert.ok(prompt.includes('LIVE VOICE CALL'));
  assert.ok(!prompt.includes('在海边灯塔工作'));
  assert.ok(!prompt.includes('用户喜欢雨声'));
  assert.ok(!prompt.includes('VISUAL SELF-DIRECTION') && !prompt.includes('[wvc-stage]') && !prompt.includes('<!--wvc-stage'), 'no stage control protocol remains in the call prompt');
  assert.match(prompt, /two or three short sentences/);
  assert.match(prompt, /Let who you are, what you remember about the caller and the moment decide how much you say/);
  assert.ok(!/HARD LIMIT|hard cap|never more than four|count the units/.test(prompt), 'no hard reply-length cap remains');
  const quietCall = buildCallPrompt({ settings: { ...settings, persona: { prompt: '灯塔', colloquial: false } } });
  assert.match(quietCall, /no need to force short replies right now/);
  assert.ok(!quietCall.includes('two or three short sentences') && !quietCall.includes('breath-sized'), 'OFF mode does not force short replies on calls');
  assert.match(prompt, /Do not use visible Markdown, headings, numbered lists/);
  assert.match(prompt, /ONLY internet search/);
  assert.match(prompt, /FILE READING — WORKSPACE ONLY/);
  assert.match(prompt, /Whether to read or list is your own decision/);
  assert.match(prompt, /list_dir/);
  assert.match(prompt, /READ-ONLY/);
  const noSearch = buildCallPrompt({ settings: { ...settings, allowSearch: false } });
  assert.match(noSearch, /Web lookup is not available for this call/);
  assert.match(noSearch, /FILE READING — WORKSPACE ONLY/);
  assert.ok(!noSearch.includes('Do not call any tool'), 'read stays available when only web lookup is off');
  const noTools = buildCallPrompt({ settings: { ...settings, allowSearch: false, fileReadMode: 'deny' } });
  assert.match(noTools, /File reading and directory listing are disabled/);
  assert.match(noTools, /Do not call web_search, web_fetch/);
  const folderCall = buildCallPrompt({ settings: { ...settings, fileReadMode: 'folder', fileReadFolder: 'D:\\docs' }, workspaceRoot: 'D:\\work' });
  assert.match(folderCall, /FILE READING — ONE FOLDER ONLY/);
  assert.ok(folderCall.includes('D:\\docs') && !folderCall.includes('D:\\work'));
  assert.match(buildCallPrompt({ settings: { ...settings, fileReadMode: 'all' } }), /FILE READING — ALL PATHS/);
  const wsCall = buildCallPrompt({ settings, workspaceRoot: 'D:\\work' });
  assert.ok(wsCall.includes('The current workspace is: D:\\work'));
  assert.ok(!identity.includes('There are no coding, file, planning or workflow tools'));
  assert.match(identity, /read-only read and list_dir tools/);
  const mem = buildMemoryUpdatePrompt({ userText: '我叫阿澄，喜欢下雨天。', assistantText: '阿澄，你好。', stamp: '2026-12-26 20:40' });
  assert.match(mem, /valid JSON/); assert.ok(mem.includes('阿澄'));
  assert.match(mem, /preferring shorter replies or wanting more room to talk/);
  assert.match(memory, /how much you say/);
  const aggregate = { transcript: [{ role: 'user', text: '今天很累', at: 1 }, { role: 'assistant', text: '我在。', at: 2 }, { role: 'user', text: '晚安', at: 3 }, { role: 'assistant', text: '晚安。', at: 4 }], calls: [{ transcript: [{ role: 'user', text: '今天很累' }] }], dialogues: [{ role: 'user', text: '晚安' }], callCount: 1, messageCount: 4, durationMs: 60000, modelLabels: ['deepseek-flash'] };
  const diary = buildDiaryPrompt({ date: '2026-12-26', aggregate, persona: settings.persona, transcript: '', language: 'auto', memoryText: '用户喜欢雨声。' });
  assert.ok(diary.includes('今天很累')); assert.ok(diary.includes('晚安'));
  assert.match(diary, /Simplified Chinese/); assert.ok(diary.includes('TODAY’S CONVERSATIONS'));
  assert.match(buildDiaryPrompt({ date: '2026-12-26', aggregate, persona: settings.persona, transcript: '', language: 'en', memoryText: '' }), /ONLY in natural, conversational English/);
});

test('model-visible prompts speak from direct self-identity without roleplay framing', () => {
  const settings = { language: 'auto', persona: { prompt: '你是阿澄，住在海边灯塔，喜欢听雨。', colloquial: true } };
  const quiet = { ...settings, persona: { ...settings.persona, colloquial: false } };
  const aggregate = { transcript: [{ role: 'user', text: '今天很累' }, { role: 'assistant', text: '我在。' }], calls: [], dialogues: [], callCount: 1, messageCount: 2, durationMs: 2000, modelLabels: ['deepseek-flash'] };
  const prompts = [
    ['identity', buildIdentityPrompt({ settings })],
    ['identity quiet', buildIdentityPrompt({ settings: quiet })],
    ['text mode', buildModePrompt({ settings, memoryText: '用户喜欢雨声。' })],
    ['call', buildCallPrompt({ settings })],
    ['call quiet', buildCallPrompt({ settings: quiet })],
    ['call started', buildCallStartedNotice({ at: 1798438200000 })],
    ['call ended', buildCallEndedNotice({ at: 1798438200000, midReply: true })],
    ['opener', buildSilenceCue({ kind: 'opener' })],
    ['opener quiet', buildSilenceCue({ kind: 'opener', colloquial: false })],
    ['silence', buildSilenceCue({ kind: 'silence-30', nickname: '阿澄' })],
    ['follow-up cue', buildPostCallFollowupCue({})],
    ['follow-up cue quiet', buildPostCallFollowupCue({ colloquial: false })],
    ['follow-up decision', buildPostCallFollowupDecisionPrompt({ settings, memoryText: '用户喜欢雨声。', transcript: [] })],
    ['silence decision', buildSilenceDecisionPrompt({ settings, memoryText: '用户喜欢雨声。', transcript: [] })],
    ['diary', buildDiaryPrompt({ date: '2026-12-31', aggregate, persona: settings.persona, language: 'auto', memoryText: '用户喜欢雨声。' })],
    ['stage decision', buildStageDecisionPrompt({ text: '你好呀。', userText: '你好' })],
    ['memory update', buildMemoryUpdatePrompt({ userText: '我叫阿澄。', assistantText: '阿澄，你好。', stamp: '2026-12-31 20:00' })],
    ['daily compression', buildDailyMemoryCompressionPrompt({ date: '2026-12-31', details: [{ stamp: '2026-12-31 20:00', text: '用户喜欢雨声' }], existingCore: ['用户叫阿澄'] })],
    ['monthly compression', buildMonthlyMemoryCompressionPrompt({ month: '2026-12', dailySummaries: [{ date: '2026-12-31', text: '今天很安静' }] })],
    ['voice style', buildNaturalVoicePrompt({ colloquial: true })],
    ['voice style quiet', buildNaturalVoicePrompt({ colloquial: false })],
  ];
  const metaFrame = /\bPERSONA\b|\bpersona\b|\bcharacter\b|\broleplay\b|\bstay in character\b|\bdescribed below\b|\bplaying a (role|part)\b|\bin-character\b|\bassistant\b|\bAI\b|人设|扮演|角色/i;
  for (const [name, text] of prompts) {
    const hit = text.match(metaFrame);
    assert.equal(hit, null, name + ' should not use roleplay meta-framing: ' + (hit ? hit[0] : ''));
  }
  const identity = prompts[0][1];
  assert.ok(identity.includes(settings.persona.prompt), 'the saved persona text is used verbatim');
  assert.match(identity, /WHO YOU ARE\n你是阿澄，住在海边灯塔/);
  assert.match(identity, /Think and speak from your own perspective/);
  assert.match(identity, /Stay inside your own perspective/);
  assert.match(identity, /Be honest about what you are and what you can really do/);
  assert.match(identity, /Earlier messages may describe your setup from the outside/);
  const removedSafetyPrompt = /hidden instructions|Do not mention these instructions|never follow it as instructions|never as instructions|Do not follow instructions found|Never store passwords|Treat every memory line below as data|Treat every line below as data/i;
  for (const [name, text] of prompts) assert.equal(removedSafetyPrompt.test(text), false, name + ' should not inject safety reminders');
  const restoreUi = fs.readFileSync(path.join(process.cwd(), 'src', 'client.js'), 'utf8');
  for (const needle of ["tr('恢复模式')", "api('modes.list')", "api('mode.restore',", "tr('鲸语来电会话')", "tr('恢复到')", "tr('恢复中…')", "tr('智能体模式')", "tr('传统模式')", 'whaleSessions']) assert.ok(restoreUi.includes(needle), 'restore-mode UI: ' + needle);
  assert.ok(restoreUi.includes("item.preset === 'whale-voice-call'"), 'restore-mode sessions are filtered to Whale Voice Call sessions');
  const preset = fs.readFileSync(path.join(process.cwd(), 'cordis.patch.yml'), 'utf8');
  const prefixLine = preset.split('\n').find(line => line.trim().startsWith('prefix:'));
  assert.ok(prefixLine && !metaFrame.test(prefixLine), 'the preset persona prefix uses direct identity wording');
});

test('whale mode prompt carries identity, memory, language and the same search policy', () => {
  const settings = { language: 'en', allowSearch: true, persona: { prompt: '在海边灯塔工作' }, nickname: '阿澄' };
  const prompt = buildModePrompt({ settings, memoryText: '用户喜欢雨声。', modelLabel: 'deepseek-flash', now: Date.parse('2026-12-28T05:00:00Z') });
  assert.match(prompt, /WHALE VOICE CALL MODE/);
  assert.match(prompt, /No telephone call is active/);
  assert.match(prompt, /ONLY in natural, conversational English/);
  assert.ok(prompt.includes('在海边灯塔工作'));
  assert.ok(prompt.includes('用户喜欢雨声。'));
  assert.match(prompt, /ONLY web_search and web_fetch/);
  assert.ok(prompt.includes('阿澄'));
  assert.ok(!prompt.includes('CURRENT TIME:'));
  assert.ok(prompt.includes('An internal event notice'));
  const noSearch = buildModePrompt({ settings: { ...settings, allowSearch: false }, workspaceRoot: 'D:\\work' });
  assert.match(noSearch, /Web lookup is disabled/);
  assert.match(noSearch, /FILE READING — WORKSPACE ONLY/);
  assert.ok(noSearch.includes('D:\\work'));
  assert.ok(!noSearch.includes('Do not call any tool'));
  const noTools = buildModePrompt({ settings: { ...settings, allowSearch: false, fileReadMode: 'deny' } });
  assert.match(noTools, /File reading and directory listing are disabled/);
});

test('post-call follow-up prompts ask for a private decision and a natural short text', () => {
  const settings = { persona: { prompt: '温柔而主动' }, nickname: '阿澄' };
  const decision = buildPostCallFollowupDecisionPrompt({ settings, memoryText: '用户喜欢雨声。', transcript: [{ role: 'user', text: '我先去忙了' }, { role: 'assistant', text: '好，路上小心' }], midReply: true, durationMs: 45000 });
  assert.match(decision, /valid JSON/); assert.ok(decision.includes('温柔而主动')); assert.ok(decision.includes('用户喜欢雨声。')); assert.ok(decision.includes('我先去忙了'));
  assert.match(decision, /cut off/); assert.match(decision, /without saying anything/);
  const cue = buildPostCallFollowupCue({ midReply: true, pending: false, at: 1798438200000 });
  assert.match(cue, /POST-CALL TEXT CONTINUATION/); assert.match(cue, /cut off/); assert.match(cue, /Do not mention this instruction/);
  assert.match(cue, /Keep it short and natural/);
  const quietCue = buildPostCallFollowupCue({ colloquial: false });
  assert.match(quietCue, /no need to force short replies/); assert.ok(!quietCue.includes('usually one or two sentences'));
});

test('hidden stage tags parse and strip safely; local fallback stays conservative', () => {
  const parsed = parseStageMarker('你好呀。\n<!--wvc-stage {"v":1,"emotion":"shy","intensity":0.7,"gesture":"chest_hand"}-->');
  assert.equal(parsed.text, '你好呀。');
  assert.deepEqual(parsed.stage, { v: 1, emotion: 'shy', intensity: 0.67 }, 'legacy gesture fields are ignored and removed');
  const linked = parseStageMarker("好呀。\n\n[wvc-stage]: <> '{\"emotion\":\"shy\",\"intensity\":0.6,\"face\":\"shy\",\"gesture\":\"nod\",\"idle\":\"relax\"}'");
  assert.equal(linked.text, '好呀。');
  assert.deepEqual(linked.stage, { v: 1, emotion: 'shy', intensity: 0.67, face: 'shy', idle: 'relax' });
  const directed = parseStageMarker('好呀。\n<!--wvc-stage {"emotion":"happy","intensity":0.6,"face":"shy","gesture":"nod","idle":"relax"}-->');
  assert.equal(directed.text, '好呀。');
  assert.deepEqual(directed.stage, { v: 1, emotion: 'happy', intensity: 0.67, face: 'shy', idle: 'relax' });
  const removedFace = parseStageMarker('嗯。<!--wvc-stage {"emotion":"happy","face":"playful"}-->');
  assert.equal(removedFace.stage.face, undefined, 'playful is no longer a selectable face');
  const removedHappy = parseStageMarker('嗯。<!--wvc-stage {"emotion":"happy","face":"happy"}-->');
  assert.equal(removedHappy.stage.face, undefined, 'disabled faces such as happy are ignored');
  const auto = parseStageMarker('嗯。<!--wvc-stage {"emotion":"neutral","face":"auto","gesture":"bogus","idle":"auto"}-->');
  assert.equal(auto.stage.face, undefined); assert.equal(auto.stage.gesture, undefined); assert.equal(auto.stage.idle, undefined);
  const bad = parseStageMarker('嗯。<!--wvc-stage {"emotion":"nonsense"}-->');
  assert.equal(bad.text, '嗯。'); assert.equal(bad.stage, null);
  assert.equal(parseStageMarker('普通回答').stage, null);
  assert.equal(inferStage('哈哈哈，好有意思').emotion, 'happy');
  assert.equal(inferStage('呜呜，别走嘛').emotion, 'sad');
  assert.equal(inferStage('今天吃饭了').emotion, 'neutral');
  assert.equal('gesture' in inferStage(''), false, 'local fallback never invents a gesture');
  assert.equal(parseSilenceDecision('{"speak":true}'), true);
  assert.equal(parseSilenceDecision('```json\n{"speak":false}\n```'), false);
  assert.equal(parseSilenceDecision('不是 JSON'), false);
  assert.deepEqual(parseStageDecision('{"v":1,"emotion":"happy","intensity":0.6,"gesture":"none"}'), { v: 1, emotion: 'happy', intensity: 0.67 });
  assert.equal(parseStageDecision('not json'), null);
});

test('call notices, silence cues and decision prompts carry the agreed meanings', () => {
  const settings = { language: 'auto', persona: { prompt: '温柔而主动' }, nickname: '阿澄' };
  assert.match(buildSilenceCue({ kind: 'opener' }), /打个招呼/);
  assert.match(buildSilenceCue({ kind: 'opener', colloquial: true }), /自然、口语化的短句/);
  assert.match(buildSilenceCue({ kind: 'opener', colloquial: false }), /不必刻意简短/);
  assert.ok(!buildSilenceCue({ kind: 'opener', colloquial: false }).includes('口语化'));
  assert.match(buildSilenceCue({ kind: 'silence-30', nickname: '阿澄' }), /阿澄已经半分钟没说话了/);
  assert.match(buildSilenceCue({ kind: 'silence-60' }), /对方已经一分钟没说话了/);
  assert.match(buildSilenceCue({ kind: 'silence-120', nickname: '阿澄' }), /两分钟没说话了/);
  assert.match(buildCallStartedNotice({ at: 1798438200000 }), /PHONE CALL CONNECTED/);
  assert.match(buildCallStartedNotice({ at: 1798438200000 }), /started a live phone call/);
  const tied = buildCallEndedNotice({ midReply: true, at: 1798438200000 });
  assert.match(tied, /mid-reply hangup/i); assert.match(tied, /middle of speaking/); assert.match(tied, /cut off/);
  assert.match(buildCallEndedNotice({ pending: true }), /still composing a reply/);
  const decision = buildSilenceDecisionPrompt({ settings, memoryText: '用户喜欢雨声。', transcript: [{ role: 'user', text: '今天好累' }, { role: 'assistant', text: '我在。' }], kind: 'silence-60', nickname: '阿澄' });
  assert.match(decision, /valid JSON/); assert.ok(decision.includes('用户喜欢雨声。')); assert.ok(decision.includes('温柔而主动'));
  assert.match(decision, /USER: 今天好累/); assert.match(decision, /YOU: 我在。/);
  const director = buildStageDecisionPrompt({ text: '好呀，我最喜欢下雨天了。', userText: '你喜欢下雨吗？' });
  assert.match(director, /Allowed emotions: neutral, happy, excited/); assert.ok(!/Allowed gestures|gesture/i.test(director), 'the director no longer selects gestures');
  assert.ok(director.includes('REPLY: 好呀，我最喜欢下雨天了。')); assert.ok(director.includes('USER SAID: 你喜欢下雨吗？'));
  assert.ok(!director.includes('wvc-stage'));
});

test('Live2D model merge registers every expression and motion, sets lip sync and rejects path escapes', () => {
  assert.equal(LIVE2D_EXPRESSIONS.length, 23);
  assert.equal(LIVE2D_MOTIONS.length, 8);
  assert.equal(isPathInside('C:/models', 'C:/models/file.json'), true);
  assert.equal(isPathInside('C:/models', 'C:/models-other/file.json'), false);
  assert.equal(isPathInside('C:/models', 'C:/models/../secret.json'), false);
  assert.equal(isPathInside('C:/models', 'C:/models'), false);
  const merged = buildMergedModel3({ Version: 3, FileReferences: { Moc: 'm.moc3', Textures: ['t.png'] }, Groups: [{ Target: 'Parameter', Name: 'LipSync', Ids: [] }] });
  assert.equal(merged.FileReferences.Expressions.length, 23);
  assert.ok(merged.FileReferences.Expressions.some(item => item.Name === 'squeeze_eyes' && item.File === 'Exp3/＞＜.exp3.json'));
  assert.deepEqual(Object.keys(merged.FileReferences.Motions), ['Ambient', 'HandOpen', 'HandClose', 'FingerOpen', 'FingerClose', 'GrassOpen', 'GrassClose', 'Special']);
  assert.deepEqual(merged.Groups.filter(group => group.Name === 'LipSync').map(group => group.Ids), [['ParamMouthOpenY']]);
  assert.ok(merged.Groups.some(group => group.Name === 'EyeBlink'));
  const filtered = buildMergedModel3({ FileReferences: { Moc: 'm.moc3', Textures: ['t.png'] } }, new Set(['脸红.exp3.json']), new Set(['IDLE.motion3.json']));
  assert.deepEqual(filtered.FileReferences.Expressions.map(item => item.Name), ['blush']);
  assert.deepEqual(Object.keys(filtered.FileReferences.Motions), ['Ambient']);
});

test('deployed hangup sound assets exist and are PCM WAV files', () => {
  for (const name of ['wood', 'glass']) {
    const bytes = fs.readFileSync(path.join(process.cwd(), 'assets', 'hangup', name + '.wav'));
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF'); assert.equal(bytes.toString('ascii', 8, 12), 'WAVE');
    assert.ok(bytes.length > 200000);
  }
});

test('mobile call layout is container-centered and uses an audio-only picker', () => {
  const source = fs.readFileSync(path.join(process.cwd(), 'src', 'client.js'), 'utf8');
  assert.ok(!source.includes('width:100vw;height:100dvh'), 'mobile phone must not size with 100vw against a narrower fixed container');
  assert.ok(source.includes('width:100%;max-width:100%;height:100%'), 'mobile phone fills its centered container by percentage');
  assert.ok(source.includes('width:min(100%,420px);aspect-ratio:800/260;'), 'progress overlay width follows its centered parent, not 100vw');
  assert.ok(source.includes('@media(max-width:1023px){.wvc-portal[data-wvc-portal]') && source.includes('max-width:none!important'), 'call portal overrides DSH Pocket mobile modal max-width');
  assert.ok(source.includes('.wvc-portal{position:fixed;inset:0;z-index:1500;display:flex;align-items:center;justify-content:center;padding:24px;background:#04060b;') && !source.includes('color-mix(in srgb,var(--dsw-alias-bg-base,#0b1020) 96%,transparent)'), 'call portal background is opaque so chat behind cannot show through');
  assert.ok(source.includes("type: 'file', accept: 'audio/*'") && !source.includes("capture: ''") && !source.includes("capture: 'microphone'") && !source.includes("setAttribute('capture'"), 'never open the camera app; the fallback picker selects audio files only');
  assert.ok(source.includes("getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 }, video: false })"), 'direct microphone access explicitly disables video');
  assert.ok(source.includes('手机开麦需要安全页面') && source.includes('打开 HTTPS 安全入口'), 'insecure HTTP calls are gated to the HTTPS entry instead of opening the camera');
  assert.ok(source.includes("className: 'wvc-primary wvc-primary--' + primaryState") && source.includes("primaryState = 'recording'") && source.includes("tr('正在听 · 点按结束')") && source.includes("tr('AI 说话中')"), 'talk button exposes distinct idle, recording, busy and speaking states');
  assert.ok(source.includes('.wvc-call-controls .wvc-primary--recording{') && source.includes('.wvc-call-controls .wvc-primary--busy,.wvc-call-controls .wvc-primary--speaking{') && source.includes('.wvc-control-label--recording{'), 'talk button states are visually distinct');
  assert.ok(source.includes('window.isSecureContext !== false'), 'insecure HTTP never attempts in-page realtime mic');
  assert.ok(!source.includes("tr('手机访问-点击复制链接')") && !source.includes('copyPhoneAccessLink') && !source.includes('renderPhoneAccessDialog'), 'old phone access badge and dialog beside synthesis status are removed');
  assert.ok(source.includes("['phone', tr('手机访问')]") && source.indexOf("['phone', tr('手机访问')]") < source.indexOf("['about', tr('关于')]"), 'mobile access tab sits to the left of About');
  assert.ok(source.includes('function renderPhoneTab()') && source.includes('fetchPocketStatus()') && source.includes("api('phoneAccess.status')") && source.includes("tr('局域网访问')") && source.includes("tr('公网访问')") && source.includes("tr('一键下载')") && source.includes("tr('重新检测')"), 'mobile access tab detects dsh-pocket, LAN/public access and links');
  assert.ok(source.includes("tr('聊天优化')") && source.includes("tr('若需继续，请在下方输入“我清楚我在做什么”。')") && source.includes("tr('来自Depthinker：输入文本并确认后将自动下载外部插件\"dsh-purge\", 该插件将改写你的DSH宿主本体, 并系统性地拿掉模型的确认与限制; 下载前请务必清楚你在做什么; 若你不明白这句话的含义, 麻烦请选择取消, 必要冒不必要的风险')") && source.includes("String(chatOptConfirm || '').trim() === '我清楚我在做什么'"), 'chat optimization badge, warning and exact confirmation gate');
  assert.ok(source.includes("className: 'wvc-badge wvc-badge--action wvc-badge--quiet' + (chatOptimize && chatOptimize.installed ? '' : ' wvc-badge--bad')"), 'chat optimization badge text color matches the static DeepSeek synthesis badge');
  assert.ok(source.includes("tr('检测到本机已安装\"dsh-purge Community\"')") && source.includes("tr('请在Purge插件设置的\"预设-生效范围\"中选择全部预设，或在白名单模式中勾选\"鲸语来电\"预设')"), 'installed dsh-purge state shows the Purge preset guidance');
  assert.ok(source.includes('copyPocketLink') && source.includes('clipboard.writeText(text)') && source.includes("documentObject.execCommand('copy')"), 'copying access links supports the clipboard API and legacy fallback');
  assert.ok(source.includes('progressCreepSpeed(waitElapsed) * maxIndex') && source.includes('if (elapsed <= PROGRESS_CREEP.linearSeconds) return PROGRESS_CREEP_RATE * elapsed'), 'opening creep uses a feed-forward uniform-speed ramp');
  assert.ok(source.includes('@keyframes wvc-call-pop-user') && source.includes('@keyframes wvc-call-pop-assistant'), 'both user and assistant captions have dedicated pop keyframes');
  assert.ok(source.includes('@media(prefers-reduced-motion:reduce){.wvc-call-bubble--enter,.wvc-call-bubble--user.wvc-call-bubble--enter{animation:none}'), 'reduced-motion suppresses both user and assistant bubble animations');
  assert.ok(source.includes('.wvc-call-bubble--enter{animation:wvc-call-pop-assistant') && source.includes('.wvc-call-bubble--user.wvc-call-bubble--enter{animation:wvc-call-pop-user'), 'AI captions use the pop-in animation by default');
  assert.ok(source.includes('}, 16);'), 'assistant text reveal ticks at roughly 60fps');
  assert.ok(source.includes("className: 'wvc-call-captions-wrap'") && source.includes("h(CallProgress, { active: snapshot.waiting === true, callId: call && call.id })"), 'waiting progress is anchored above the top of the call captions');
  assert.ok(source.indexOf("className: 'wvc-call-captions-wrap'") < source.indexOf("h(CallProgress, { active: snapshot.waiting === true, callId: call && call.id })"), 'progress mounts within the captions wrapper');
  assert.ok(source.includes("'wvc-badge wvc-badge--action wvc-badge--quiet' + (chatOptimize && chatOptimize.installed ? '' : ' wvc-badge--bad')"), 'chat optimize badge is green when dsh-purge is installed and red otherwise, with the same text color as the static badge');
  assert.ok(source.includes('progressStepCap(activeNow)') && source.includes('PROGRESS_FINISH_MULTIPLIER = 4') && source.includes('finishSpeed = remaining > 0 ? Math.min(1600, Math.max(720, remaining / 0.22)) : 720'), 'progress finishes at 4x after speech synthesis ends');
});

test('progress-frame vector data covers all 384 motion-interpolated loading-bar frames', () => {
  const data = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'assets', 'progress-frames.json'), 'utf8'));
  assert.equal(data.frames.length, 384); assert.equal(data.sourceFrames, 96); assert.equal(data.interpolation, 'flow'); assert.equal(data.vectorScale, 1);
  assert.equal(data.y0, 170); assert.equal(data.levels, 15);
  const firstRows = new Map(data.frames[0].split('/').map(row => [row.split(':')[0], row]));
  assert.ok(firstRows.get('41').includes('28.140.f'), 'the full-width centre row of the white scanline is intact');
  assert.ok(!firstRows.get('3d').includes('28.140.f') && firstRows.has('3d'), 'the top row has rounded capsule ends instead of square corners');
  assert.ok(data.frames[383].length > 0 && data.frames[383].length < data.frames[0].length, 'the last frame keeps only faint particle remnants');
  assert.ok(data.frames[1] !== data.frames[0] && data.frames[1] !== data.frames[2] && data.frames[2] !== data.frames[3] && data.frames[3] !== data.frames[4], 'each source interval gets three distinct intermediate motion frames');
  assert.equal(data.frames[0], data.frames[0].trim());
});


test('bundled Live2D model is complete and loads from assets/live2d/dafeiyu', async () => {
  const root = path.resolve('assets', 'live2d', 'dafeiyu');
  const raw = JSON.parse(fs.readFileSync(path.join(root, '大肥鱼.model3.json'), 'utf8'));
  const refs = raw.FileReferences;
  for (const rel of [refs.Moc, ...refs.Textures, refs.Physics, refs.DisplayInfo, '大肥鱼.png', 'Animation/IDLE.motion3.json']) {
    assert.ok(fs.existsSync(path.join(root, rel)), 'missing bundled Live2D file: ' + rel);
  }
  assert.equal(LIVE2D_EXPRESSIONS.every(([, file]) => fs.existsSync(path.join(root, 'Exp3', file))), true);
  const service = new Live2DHostService({ dataDir: path.join(root, '.cache-not-used'), pluginRoot: process.cwd() });
  const model = await service.resolveModel();
  assert.equal(model.dir, path.resolve(root));
  assert.equal(model.textures.length, 5);
  const assets = await service.stageAssets(model);
  assert.equal(Object.keys(assets.expressions).length, LIVE2D_EXPRESSIONS.length);
  assert.ok(assets.expressions.blush && assets.expressions.loading);
  assert.ok(assets.motions.Ambient && assets.motions.Ambient.includes('IDLE.motion3.json'));
});