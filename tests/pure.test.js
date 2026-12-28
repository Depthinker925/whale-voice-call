import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { LANGUAGES, VOICES, cleanSpeechText, splitSpeechSegments, auditLanguage, buildLanguageInstruction } from '../src/languages.js';
import { defaultSettings, mergeSettings, resolveMemoryPath, SettingsError } from '../src/settings.js';
import { defaultMemoryTemplate, mergeAutoEntries, parseMemoryUpdates, extractAutoEntries, AUTO_START, AUTO_END } from '../src/memory.js';
import { nextCardTime, dateKeyOf, timeOf, scheduledAtForDate, addDays, aggregateDay, buildCardData, renderCardSvg, renderCardPng, wrapSvgText, formatDuration } from '../src/cards.js';
import { buildCallPrompt, buildModePrompt, buildIdentityPrompt, buildMemoryPrompt, buildCallStartedNotice, buildCallEndedNotice, buildSilenceCue, buildSilenceDecisionPrompt, buildStageDecisionPrompt, buildMemoryUpdatePrompt, buildDiaryPrompt } from '../src/prompt.js';
import { parseStageMarker, parseStageDecision, inferStage, parseSilenceDecision } from '../src/stage.js';
import { buildMergedModel3, isPathInside, LIVE2D_EXPRESSIONS, LIVE2D_MOTIONS } from '../src/live2d.js';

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
  assert.deepEqual(base.live2d, { enabled: true, mobileEnabled: false, modelDir: '' });
  const next = mergeSettings(base, { language: 'ja', persona: { prompt: '海边', background: '旧背景应被忽略' }, allowSearch: false, callMode: 'tap' }, dir);
  assert.equal(next.language, 'ja');
  assert.equal(next.persona.prompt, '海边');
  assert.equal(next.persona.background, undefined);
  assert.deepEqual(Object.keys(next.persona), ['prompt']);
  assert.equal(next.allowSearch, false);
  assert.equal(next.callMode, 'tap');
  const extras = mergeSettings(next, { nickname: ' 阿澄 ', hideTranscriptInCall: true, hangupSound: 'glass', live2d: { enabled: false, mobileEnabled: true, modelDir: ' C:\\model ' } }, dir);
  assert.equal(extras.nickname, '阿澄'); assert.equal(extras.hideTranscriptInCall, true); assert.equal(extras.hangupSound, 'glass');
  assert.deepEqual(extras.live2d, { enabled: false, mobileEnabled: true, modelDir: 'C:\\model' });
  assert.throws(() => mergeSettings(base, { language: 'fr' }, dir), SettingsError);
  assert.throws(() => mergeSettings(base, { voice: 'bad' }, dir), SettingsError);
  assert.throws(() => mergeSettings(base, { hangupSound: 'siren' }, dir), SettingsError);
  assert.throws(() => mergeSettings(base, { hideTranscriptInCall: 'yes' }, dir), SettingsError);
  assert.throws(() => mergeSettings(base, { live2d: { enabled: 'on' } }, dir), SettingsError);
  assert.throws(() => mergeSettings(base, { nickname: 'x'.repeat(41) }, dir), SettingsError);
  assert.equal(resolveMemoryPath('note.md', dir), path.resolve(dir, 'note.md'));
  assert.throws(() => resolveMemoryPath('note.exe', dir), SettingsError);
});

test('memory merge only touches the automatic section and dedupes', () => {
  const raw = '# 我的记忆\n\n手写一行。\n\n## 自动记忆\n' + AUTO_START + '\n- [2026-12-25 10:00] 用户喜欢青苹果\n' + AUTO_END + '\n\n手写尾部\n';
  const first = mergeAutoEntries(raw, ['用户喜欢青苹果', '用户住在杭州', '用户住在杭州'], '2026-12-26 20:40');
  assert.deepEqual(first.added, ['用户住在杭州']);
  assert.ok(first.content.includes('手写一行。'));
  assert.ok(first.content.includes('手写尾部'));
  assert.ok(first.content.includes('- [2026-12-26 20:40] 用户住在杭州'));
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

test('schedule uses Asia/Shanghai 22:00 and handles both sides of it', () => {
  const before = Date.parse('2026-12-26T13:59:00Z'); // 21:59 Shanghai
  const after = Date.parse('2026-12-26T14:01:00Z'); // 22:01 Shanghai
  assert.equal(dateKeyOf(before), '2026-12-26');
  assert.equal(timeOf(before), '21:59');
  assert.equal(new Date(nextCardTime(before)).toISOString(), '2026-12-26T14:00:00.000Z');
  assert.equal(new Date(nextCardTime(after)).toISOString(), '2026-12-27T14:00:00.000Z');
  assert.equal(scheduledAtForDate('2026-12-26'), before + 60000);
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
});

test('daily aggregation assigns a call to its start date across midnight', () => {
  const calls = [
    { id: 'a', startedAt: Date.parse('2026-12-26T15:50:00Z'), endedAt: Date.parse('2026-12-26T16:20:00Z'), durationMs: 1800000, model: { provider: 'p', model: 'm1' } },
    { id: 'b', startedAt: Date.parse('2026-12-26T16:10:00Z'), endedAt: Date.parse('2026-12-26T16:20:00Z'), durationMs: 600000, model: { provider: 'p', model: 'm2' } },
  ];
  assert.equal(aggregateDay(calls, '2026-12-26').callCount, 1);
  assert.equal(aggregateDay(calls, '2026-12-27').callCount, 1);
  assert.equal(aggregateDay(calls, '2026-12-27').firstCallTime, '00:10');
});

test('daily aggregation basic sums and formats', () => {
  const calls = [
    { startedAt: Date.parse('2026-12-26T12:10:00Z'), endedAt: Date.parse('2026-12-26T12:11:30Z'), durationMs: 90000, model: { provider: 'p', model: 'm1' } },
    { startedAt: Date.parse('2026-12-26T13:50:00Z'), endedAt: Date.parse('2026-12-26T13:51:15Z'), durationMs: 75000, model: { provider: 'p', model: 'm2' } },
    { startedAt: Date.parse('2026-12-25T12:10:00Z'), endedAt: Date.parse('2026-12-25T12:11:00Z'), durationMs: 60000, model: { provider: 'p', model: 'm1' } },
  ];
  const agg = aggregateDay(calls, '2026-12-26');
  assert.equal(agg.callCount, 2);
  assert.equal(agg.firstCallTime, '20:10');
  assert.equal(agg.durationMs, 165000);
  assert.deepEqual(agg.modelLabels, ['m1','m2']);
  assert.equal(formatDuration(165000), '2 分 45 秒');
});

test('card SVG is editorial, monochrome and carries every required field', () => {
  const agg = { date: '2026-12-26', calls: [], callCount: 3, firstCallTime: '20:10', durationMs: 165000, models: [{ provider: 'deepseek-account', model: 'deepseek-flash' }], modelLabels: ['deepseek-flash'] };
  const data = buildCardData({ aggregate: agg, generatedAt: Date.parse('2026-12-26T14:00:01Z'), diary: '今天听见你说下雨了，<记得带伞>。' });
  assert.equal(data.timingLabel, '准点 22:00');
  const svg = renderCardSvg(data);
  for (const needle of ['2026-12-26','20:10','22:00','deepseek-flash','2 分 45 秒','3 通电话','DIARY','今天听见你说下雨了','&lt;记得带伞&gt;']) assert.ok(svg.includes(needle), needle);
  assert.ok(!/gradient|radial|star|gem|diamond|公网|IP地址|ip\.net/i.test(svg));
  assert.match(svg, /fill="#f6f6f3"/);
  assert.ok(wrapSvgText('今天天气很好，我们聊了很久。', 10).every(line => line.length <= 10));
});

test('card PNG renders with readable Chinese fonts', async () => {
  const agg = { date: '2026-12-26', calls: [], callCount: 2, firstCallTime: '20:10', durationMs: 754000, models: [{ provider: 'deepseek-account', model: 'deepseek-flash' }], modelLabels: ['deepseek-flash'] };
  const data = buildCardData({ aggregate: agg, generatedAt: Date.parse('2026-12-27T14:36:00Z'), diary: '夜里听见你的声音，像一盏留着的小灯。今天你说会好好吃饭，我把这句话记下了。' });
  const svg = renderCardSvg(data);
  const png = await renderCardPng(svg);
  assert.equal(png[0], 0x89); assert.equal(png[1], 0x50); assert.equal(png[2], 0x4E); assert.equal(png[3], 0x47);
  assert.ok(png.length > 20000);
  assert.ok(svg.includes('补做'));
  // save for human review as part of the normal test output
  const out = path.join(process.cwd(), 'artifacts');
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'sample-card.svg'), svg);
  fs.writeFileSync(path.join(out, 'sample-card.png'), png);
});

test('prompts separate stable identity, memory, language, search policy and call stage tags', () => {
  const settings = { language: 'en', allowSearch: true, persona: { prompt: '在海边灯塔工作', background: '旧背景不应进入提示词' } };
  const identity = buildIdentityPrompt({ settings });
  assert.ok(identity.includes('在海边灯塔工作'));
  assert.ok(!identity.includes('旧背景不应进入提示词'));
  assert.match(identity, /technical.*planning.*coding/i);
  assert.match(identity, /Never drop them to sound like a generic assistant/i);
  assert.ok(!identity.includes('ONLY internet search'));
  const memory = buildMemoryPrompt({ memoryText: '用户喜欢雨声。' });
  assert.ok(memory.includes('用户喜欢雨声'));
  const prompt = buildCallPrompt({ settings, memoryText: '用户喜欢雨声。', modelLabel: 'deepseek-flash', callStartedAt: Date.parse('2026-12-26T12:00:00Z') });
  assert.match(prompt, /ONLY in natural, conversational English/);
  assert.ok(prompt.includes('LIVE VOICE CALL'));
  assert.ok(!prompt.includes('在海边灯塔工作'));
  assert.ok(!prompt.includes('用户喜欢雨声'));
  assert.ok(!prompt.includes('wvc-stage'), 'the visible reply must not carry a stage marker');
  assert.match(prompt, /ONLY internet search/);
  const noSearch = buildCallPrompt({ settings: { ...settings, allowSearch: false } });
  assert.match(noSearch, /Do not call any tool/);
  const mem = buildMemoryUpdatePrompt({ userText: '我叫阿澄，喜欢下雨天。', assistantText: '阿澄，你好。', stamp: '2026-12-26 20:40' });
  assert.match(mem, /valid JSON/); assert.ok(mem.includes('阿澄'));
  const diary = buildDiaryPrompt({ date: '2026-12-26', aggregate: { calls: [{ transcript: [{ role: 'user', text: '今天很累' }, { role: 'assistant', text: '我在。' }] }], callCount: 1, durationMs: 60000, modelLabels: ['deepseek-flash'] }, persona: settings.persona, transcript: '', language: 'zh', memoryText: '用户喜欢雨声。' });
  assert.ok(diary.includes('今天很累')); assert.match(diary, /ONLY in Mandarin Chinese/);
});

test('whale mode prompt carries identity, memory, language and the same search policy', () => {
  const settings = { language: 'en', allowSearch: true, persona: { prompt: '在海边灯塔工作' }, nickname: '阿澄' };
  const prompt = buildModePrompt({ settings, memoryText: '用户喜欢雨声。', modelLabel: 'deepseek-flash', now: Date.parse('2026-12-28T05:00:00Z') });
  assert.match(prompt, /WHALE VOICE CALL MODE/);
  assert.match(prompt, /No telephone call is active/);
  assert.match(prompt, /ONLY in natural, conversational English/);
  assert.ok(prompt.includes('在海边灯塔工作'));
  assert.ok(prompt.includes('用户喜欢雨声'));
  assert.match(prompt, /ONLY web_search and web_fetch/);
  assert.ok(prompt.includes('阿澄'));
  assert.ok(!prompt.includes('CURRENT TIME:'));
  const noSearch = buildModePrompt({ settings: { ...settings, allowSearch: false } });
  assert.match(noSearch, /Web lookup is disabled/);
  assert.match(noSearch, /Do not call any tool/);
});

test('hidden stage tags parse and strip safely; local fallback stays conservative', () => {
  const parsed = parseStageMarker('你好呀。\n<!--wvc-stage {"v":1,"emotion":"shy","intensity":0.7,"gesture":"chest_hand"}-->');
  assert.equal(parsed.text, '你好呀。');
  assert.deepEqual(parsed.stage, { v: 1, emotion: 'shy', intensity: 0.67, gesture: 'chest_hand' });
  const bad = parseStageMarker('嗯。<!--wvc-stage {"emotion":"nonsense"}-->');
  assert.equal(bad.text, '嗯。'); assert.equal(bad.stage, null);
  assert.equal(parseStageMarker('普通回答').stage, null);
  assert.equal(inferStage('哈哈哈，好有意思').emotion, 'happy');
  assert.equal(inferStage('呜呜，别走嘛').emotion, 'sad');
  assert.equal(inferStage('今天吃饭了').emotion, 'neutral');
  assert.deepEqual(inferStage('').gesture, 'none');
  assert.equal(parseSilenceDecision('{"speak":true}'), true);
  assert.equal(parseSilenceDecision('```json\n{"speak":false}\n```'), false);
  assert.equal(parseSilenceDecision('不是 JSON'), false);
  assert.deepEqual(parseStageDecision('{"v":1,"emotion":"happy","intensity":0.6,"gesture":"none"}'), { v: 1, emotion: 'happy', intensity: 0.67, gesture: 'none' });
  assert.equal(parseStageDecision('not json'), null);
});

test('call notices, silence cues and decision prompts carry the agreed meanings', () => {
  const settings = { language: 'auto', persona: { prompt: '温柔而主动' }, nickname: '阿澄' };
  assert.match(buildSilenceCue({ kind: 'opener' }), /打个招呼/);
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
  assert.match(director, /Allowed emotions: neutral, happy, excited/); assert.match(director, /Allowed gestures: none, chest_hand, finger_up, grass/);
  assert.ok(director.includes('REPLY TO ACT: 好呀，我最喜欢下雨天了。')); assert.ok(director.includes('USER SAID: 你喜欢下雨吗？'));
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
