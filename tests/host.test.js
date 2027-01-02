import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import tls from 'node:tls';
import { X509Certificate, createPrivateKey, createHash } from 'node:crypto';
import { VoiceCallHost, AppError, titleFromProjection, modelFromProjection, parseSendDecision } from '../src/host.js';
import { DEFAULT_PERSONA_PROMPT } from '../src/default-persona.js';
import { checkCallTool, isAllowedSearchProgram } from '../src/tool-policy.js';
import { pcm16ToWav, decodeBase64Pcm } from '../src/audio.js';
import { AUTO_START, defaultMemoryTemplate, mergeAutoEntries, mergeCoreUpdates, extractMemoryTiers } from '../src/memory.js';

async function makeDir() { return fs.mkdtemp(path.join(os.tmpdir(), 'wvc-host-')); }

test('tool whitelist accepts direct search/fetch, read-only workspace reads and only safe PTC programs', () => {
  assert.equal(checkCallTool({ name: 'web_search', allowSearch: true }), undefined);
  assert.equal(checkCallTool({ name: 'web_fetch', allowSearch: true }), undefined);
  assert.match(checkCallTool({ name: 'bash', allowSearch: true }), /only web_search/);
  assert.match(checkCallTool({ name: 'bash', allowSearch: false }), /ALL tools are disabled/);
  assert.match(checkCallTool({ name: 'web_search', allowSearch: false }), /web lookup is disabled/);
  const root = os.tmpdir();
  const readArgs = { file_path: path.join(root, 'note.txt') };
  const workspaceAccess = { mode: 'workspace', workspaceRoot: root, cwd: root };
  assert.equal(checkCallTool({ name: 'read', args: readArgs, allowSearch: false, fileAccess: workspaceAccess }), undefined, 'read works even when web lookup is disabled');
  assert.match(checkCallTool({ name: 'read', args: readArgs, allowSearch: true }), /reading files is disabled/, 'no fileAccess means read is denied');
  assert.match(checkCallTool({ name: 'read', args: { file_path: path.join(path.dirname(root), 'outside-wvc.txt') }, allowSearch: true, fileAccess: workspaceAccess }), /outside the current workspace/);
  assert.match(checkCallTool({ name: 'read', args: readArgs, allowSearch: true, fileAccess: { mode: 'deny' } }), /reading files is disabled/);
  assert.match(checkCallTool({ name: 'read', args: readArgs, allowSearch: true, fileAccess: { mode: 'folder', folder: path.join(root, 'nope'), cwd: root } }), /does not exist as a folder/);
  assert.equal(checkCallTool({ name: 'read', args: readArgs, allowSearch: true, fileAccess: { mode: 'all' } }), undefined);
  assert.match(checkCallTool({ name: 'write', args: readArgs, allowSearch: true, fileAccess: workspaceAccess }), /read-only file access/);
  assert.match(checkCallTool({ name: 'edit', args: readArgs, allowSearch: false, fileAccess: workspaceAccess }), /read and list_dir tools/);
  assert.match(checkCallTool({ name: 'bash', args: {}, allowSearch: false, fileAccess: workspaceAccess }), /read and list_dir tools/);
  assert.equal(checkCallTool({ name: 'list_dir', args: {}, allowSearch: false, fileAccess: workspaceAccess }), undefined, 'list_dir works inside the allowed workspace');
  assert.match(checkCallTool({ name: 'list_dir', args: { path: path.join(path.dirname(root), 'outside-wvc') }, allowSearch: true, fileAccess: workspaceAccess }), /outside the current workspace/);
  assert.match(checkCallTool({ name: 'list_dir', args: {}, allowSearch: true }), /listing files is disabled/, 'no fileAccess denies list_dir');
  assert.match(checkCallTool({ name: 'list_dir', args: {}, allowSearch: true, fileAccess: { mode: 'deny' } }), /listing files is disabled/);
  assert.equal(checkCallTool({ name: 'list_dir', args: { path: root }, allowSearch: true, fileAccess: { mode: 'all' } }), undefined);
  assert.match(checkCallTool({ name: 'run_code', args: { code: 'return await tools.web_search({ "queries": ["x"] })' }, allowSearch: false, fileAccess: workspaceAccess }), /run_code is disabled/);
  assert.match(checkCallTool({ name: 'read_image', args: readArgs, allowSearch: false, fileAccess: workspaceAccess }), /read and list_dir tools/);
  assert.equal(checkCallTool({ name: 'run_code', args: { code: 'return await tools.web_search({ "queries": ["hello"] })' }, allowSearch: true }), undefined);
  assert.equal(checkCallTool({ name: 'run_code', args: { code: 'return await tools.web_fetch({ "url": "https://example.com" });' }, allowSearch: true }), undefined);
  const bad = [
    'import fs from "node:fs"; return await tools.web_search({ "queries": ["x"] })',
    'return await tools.web_search({ "queries": ["x"] }); await tools.bash({command:"whoami"})',
    'return await tools.web_search({ "queries": ["x"] }); process.exit()',
    'return tools.web_search({queries:["x"]})',
    'return await tools.web_search({"queries":[]})',
    'return await tools.web_fetch({"url":123})',
    'globalThis.process.mainModule.require("fs")',
  ];
  for (const code of bad) { assert.equal(isAllowedSearchProgram(code), false, code); assert.match(checkCallTool({ name: 'run_code', args: { code }, allowSearch: true }), /only one search/); }
});

test('WAV helper produces a valid 16 kHz mono PCM16 header', () => {
  const pcm = Buffer.alloc(3200, 1); const wav = pcm16ToWav(pcm);
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF'); assert.equal(wav.toString('ascii', 8, 12), 'WAVE');
  assert.equal(wav.readUInt16LE(20), 1); assert.equal(wav.readUInt16LE(22), 1); assert.equal(wav.readUInt32LE(24), 16000);
  assert.equal(wav.readUInt32LE(40), 3200); assert.equal(wav.length, 3244);
  assert.equal(decodeBase64Pcm(wav.toString('base64')).length, 3244);
  assert.throws(() => pcm16ToWav(Buffer.alloc(3)));
});

test('session projection helpers tolerate strings, snapshots and empty values', () => {
  assert.equal(titleFromProjection('你好'), '你好');
  assert.equal(titleFromProjection({ title: ' 标题 ' }), '标题');
  assert.equal(titleFromProjection(null), '');
  assert.deepEqual(modelFromProjection({ lastUsed: { provider: 'p', model: 'm' } }), { provider: 'p', model: 'm' });
  assert.deepEqual(modelFromProjection({ next: { provider: 'p2', model: 'm2' } }), { provider: 'p2', model: 'm2' });
  assert.equal(modelFromProjection({}), null);
});

test('host memory read/save/conflict/undo keeps handwritten text', async () => {
  const dir = await makeDir(); const host = new VoiceCallHost({}, { dataDir: dir, disableScheduler: true });
  try {
    await host.ready;
    const initial = await host.memoryRead({}); assert.equal(initial.exists, true); assert.ok(initial.content.includes(AUTO_START));
    const custom = '# 我的笔记\n\n手写：喜欢傍晚。\n\n## 自动记忆\n' + AUTO_START + '\n<!-- whale-voice-call:auto:end -->\n';
    const saved = await host.memorySave({ content: custom, baseHash: initial.baseHash }); assert.equal(saved.autoEntries, 0);
    await assert.rejects(() => host.memorySave({ content: '覆盖别人', baseHash: initial.baseHash }), error => error instanceof AppError && error.code === 'MEMORY_CONFLICT' && error.extra && error.extra.content === custom);
    const call = { id: 'c1', model: { provider: 'p', model: 'm' } };
    host.ctx.llm = { stream: async function* () { yield { type: 'text-delta', text: '{"updates":["用户喜欢傍晚散步"]}' }; yield { type: 'finish', reason: { kind: 'stop' } }; } };
    const update = await host.updateMemoryFromTurn(call, '我傍晚喜欢散步', '我会记得的。');
    assert.deepEqual(update.added, ['用户喜欢傍晚散步']);
    const file = host.state.settings.memoryPath; const now = await fs.readFile(file, 'utf8'); assert.ok(now.includes('手写：喜欢傍晚。')); assert.match(now, /- \[\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\] 用户喜欢傍晚散步/);
    const undone = await host.memoryUndo(); assert.equal(undone.content, custom);
    await assert.rejects(() => host.memoryUndo(), error => error instanceof AppError && error.code === 'NO_UNDO');
    const reset = await host.memoryReset({ path: file });
    assert.equal(reset.content, defaultMemoryTemplate()); assert.equal(reset.autoEntries, 0); assert.equal(reset.undoAvailable, false);
    assert.equal(await fs.readFile(file, 'utf8'), defaultMemoryTemplate());
    assert.equal(host.state.settings.memoryPath, file);
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});

test('host validates settings and rejects changing session during a call', async () => {
  const dir = await makeDir();
  const observe = async (id) => { if (id !== 's1') { const error = new Error('not found'); error.code = 'SESSION_QUERY_SESSION_NOT_FOUND'; throw error; } return { header: { id: 's1', createdAt: 1 }, projections: { values: { title: '测试会话', modelSelection: { lastUsed: { provider: 'p', model: 'm' } }, agentPreset: 'ptc' } }, [Symbol.dispose]() {} }; };
  const ctx = { sessionQuery: { observeSession: observe }, agentDefaultModel: { currentSelection: () => ({ provider: 'p', model: 'm' }) } };
  const host = new VoiceCallHost(ctx, { dataDir: dir, disableScheduler: true });
  try {
    await host.ready;
    await assert.rejects(() => host.saveSettings({ language: 'xx' }), error => error.code === 'BAD_SETTINGS');
    await assert.rejects(() => host.saveSettings({ sessionId: 'missing' }), error => error.code === 'SESSION_READ_FAILED' || error.code === 'SESSION_NOT_FOUND');
    const saved = await host.saveSettings({ sessionId: 's1', language: 'en', voice: 'tide', persona: { background: '灯塔' } });
    assert.equal(saved.settings.language, 'en'); assert.equal(saved.settings.voice, 'tide'); assert.equal(saved.selectedSession.title, '测试会话');
    assert.equal(saved.settings.persona.prompt, DEFAULT_PERSONA_PROMPT); assert.equal(saved.settings.persona.background, undefined); assert.equal(saved.personaUndoAvailable, false);
    assert.equal(saved.settings.selectedSession, undefined);
    host.activeCall = { id: 'call-live', status: 'active' };
    await assert.rejects(() => host.saveSettings({ sessionId: 's2' }), error => error.code === 'CALL_ACTIVE');
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});

test('full mock call: scoped policy, spoken reply, memory update, TTS and cleanup', async () => {
  const dir = await makeDir();
  const listeners = new Set(); const emitter = {
    on(name, fn) { if (name !== 'session/event') return () => {}; listeners.add(fn); return () => listeners.delete(fn); },
    emit(name, ...args) { for (const fn of [...listeners]) fn(...args); },
  };
  const session = { id: 's1', seq: 0, header: { cwd: dir } }; let turnCounter = 0; const emitted = [];
  const registeredTools = new Set(['read', 'write', 'edit', 'web_search', 'web_fetch']); const stateFlags = { restricted: false, guarded: false }; let guardFn = null; let restrictAllow = null; const injected = []; let guardDisposed = false;
  const agent = {
    id: 's1', session, status: 'idle',
    model: { current: () => ({ provider: 'fake-provider', model: 'fake-model' }) },
    inject(message) { injected.push(message); },
    ctx: {
      tools: {
        getRegistration: (name) => registeredTools.has(name) ? { name } : undefined,
        restrict: (filter) => { stateFlags.restricted = true; restrictAllow = filter.allow; return () => { stateFlags.restricted = false; }; },
        guard: (fn) => { stateFlags.guarded = true; guardFn = fn; return () => { guardDisposed = true; stateFlags.guarded = false; }; },
      },
    },
    followup(message) {
      const tid = ++turnCounter; const seq = () => ++session.seq;
      queueMicrotask(() => {
        emitter.emit('session/event', session, { type: 'turn/start', seq: seq(), time: 1, data: { turn: tid } });
        emitter.emit('session/event', session, { type: 'user/message', seq: seq(), time: 2, data: message });
        emitter.emit('session/event', session, { type: 'assistant/message', seq: seq(), time: 3, data: { turn: tid, step: 1, message: { role: 'assistant', content: [{ type: 'text', text: '当然记得，你喜欢下雨天。' }] } } });
        emitted.push('done');
        emitter.emit('session/event', session, { type: 'turn/end', seq: seq(), time: 4, data: { turn: tid, reason: { kind: 'completed' } } });
      });
    },
    cancel() {},
  };
  let memoryCalls = 0; const llmOptions = [];
  const ctx = {
    on: emitter.on,
    agents: { get: (id) => id === 's1' ? agent : undefined },
    agentDefaultModel: { currentSelection: () => ({ provider: 'fake-provider', model: 'fake-model' }) },
    sessionQuery: { observeSession: async () => ({ header: { id: 's1', createdAt: 1 }, projections: { values: { title: '小小通话', modelSelection: { lastUsed: { provider: 'fake-provider', model: 'fake-model' } }, agentPreset: 'ptc' } }, [Symbol.dispose]() { return true; } }) },
    sessionController: { resolveAgent: async () => ({ agent }), list: async () => ({ items: [{ sessionId: 's1', updatedAt: 10, running: false, blank: false, agentAvailable: true, projections: { values: {} } }] }) },
    speechToText: { snapshot: () => ({ providers: [{ id: 'sensevoice-local', name: 'SenseVoice', location: 'host-local', languages: ['auto','zh'], preparation: { phase: 'ready' } }] }), resolve: () => ({}), transcribe: async () => ({ text: '你好', audioSeconds: 1, inferenceSeconds: 0.2 }) },
    textToSpeech: { snapshot: () => ({ selected: 'deepseek-tts', providers: [{ id: 'deepseek-tts', availability: { phase: 'ready' }, voices: ['stella','tide'], voice: 'stella', audio: { sampleRate: 24000 }, maxCharacters: 5000 }] }), resolve: ({ text, voice }) => ({ text, voice, provider: { info: { id: 'deepseek-tts', audio: { sampleRate: 24000 } } } }), synthesize: async function* () { yield Buffer.from([1, 2, 3, 4, 5, 6]); } },
    llm: { stream: async function* (options) {
      llmOptions.push(options); const prompt = options.messages[0].content[0].text; let reply = 'Today was gentle.';
      if (prompt.includes('ALREADY IN AUTOMATIC MEMORY')) { memoryCalls++; reply = memoryCalls === 1 ? '{"updates":["用户喜欢下雨天"]}' : '{"updates":[]}'; }
      else if (prompt.includes('daily Diary')) reply = '今天你说喜欢下雨天，我把这句话轻轻收好。';
      yield { type: 'text-delta', index: 0, text: reply }; yield { type: 'finish', reason: { kind: 'stop' } };
    } },
    get: () => undefined,
  };
  const host = new VoiceCallHost(ctx, { dataDir: dir, disableScheduler: true });
  try {
    await host.ready; const saved = await host.saveSettings({ sessionId: 's1' }); assert.equal(saved.settings.sessionId, 's1');
    const boot = await host.bootstrap(); assert.equal(boot.speech.ready, true); assert.equal(boot.tts.ready, true); assert.equal(boot.sessions[0].title, '小小通话'); assert.equal(boot.sessions[0].model.model, 'fake-model'); assert.equal(boot.settings.fileReadMode, 'workspace'); assert.equal(boot.settings.fileReadFolder, '');
    const started = await host.startCall({}); assert.equal(started.attached, false); const call = host.activeCall; assert.equal(call.model.model, 'fake-model');
    assert.equal(stateFlags.restricted, true); assert.equal(stateFlags.guarded, true); assert.deepEqual([...restrictAllow].sort(), ['read','web_fetch','web_search'], 'only read and web tools are visible; mutation tools stay hidden');
    assert.equal(injected.length, 1); assert.ok(injected[0].content[0].text.includes('PHONE CALL CONNECTED')); assert.equal(injected[0].source.event, 'call-connected');
    assert.match(guardFn({ name: 'bash', arguments: {} }), /only read and list_dir \(read-only file access\), web_search/); assert.equal(guardFn({ name: 'web_search', arguments: {} }), undefined);
    assert.equal(guardFn({ name: 'read', arguments: { file_path: path.join(dir, 'note.txt') } }), undefined, 'workspace file inside the session cwd is readable');
    assert.match(guardFn({ name: 'read', arguments: { file_path: path.join(path.dirname(dir), 'outside-wvc.txt') } }), /outside the current workspace/);
    assert.match(guardFn({ name: 'write', arguments: { file_path: path.join(dir, 'note.txt') } }), /read-only file access/);
    const turn = await host.callTurn({ callId: call.id, text: '你还记得我吗？' });
    assert.equal(turn.assistantText, '当然记得，你喜欢下雨天。'); assert.deepEqual(turn.segments, ['当然记得，你喜欢下雨天。']); assert.ok(emitted.includes('done'));
    assert.equal(injected.length, 2); assert.equal(injected[1].source.kind, 'whale-voice-call'); assert.ok(injected[1].content[0].text.includes('LIVE VOICE CALL')); assert.ok(injected[1].content[0].text.includes('ONLY internet search')); assert.ok(injected[1].content[0].text.includes('FILE READING — WORKSPACE ONLY')); assert.ok(injected[1].content[0].text.includes(dir)); assert.ok(!injected[1].content[0].text.includes('VISUAL SELF-DIRECTION')); assert.ok(!injected[1].content[0].text.includes('[wvc-stage]')); assert.match(injected[1].content[0].text, /two or three short sentences/); assert.ok(turn.stage && turn.stage.emotion);
    await call.memoryJob; const fileText = await fs.readFile(host.state.settings.memoryPath, 'utf8'); assert.ok(fileText.includes('用户喜欢下雨天')); const beforeSecond = injected.length; await host.callTurn({ callId: call.id, text: '再说一句。' }); assert.equal(injected.length, beforeSecond, 'stable call rules are not re-injected when only memory changes'); await call.memoryJob;
    const spoken = await host.callSpeak({ callId: call.id, text: '你好。' }); assert.equal(spoken.bytes, 6); assert.equal(Buffer.from(spoken.audioBase64, 'base64').length, 6);
    assert.equal(call.generation.ttsBytes, 6, 'actual synthesized PCM bytes are recorded');
    const progress = await host.callProgress({ callId: call.id }); assert.equal(progress.ttsBytes, 6); assert.equal(progress.llmChars, 0); assert.ok(progress.ttsExpectedBytes >= 48000, 'speech length estimate is exposed for gradual progress');
    const ended = await host.endCall({ callId: call.id, midReply: true }); assert.equal(ended.ended, true); assert.equal(ended.midReply, true); assert.equal(host.activeCall, null);
    assert.equal(guardDisposed, true); assert.equal(stateFlags.restricted, false);
    assert.equal(ended.call.transcript.length, 4); assert.equal(host.state.calls[call.id].status, 'ended');
    assert.equal(injected[injected.length - 1].source.event, 'call-ended'); assert.match(injected[injected.length - 1].content[0].text, /mid-reply hangup/i); assert.match(injected[injected.length - 1].content[0].text, /cut off/);
    await assert.rejects(() => host.callTurn({ callId: call.id, text: '喂' }), error => error.code === 'NO_ACTIVE_CALL');
    assert.ok(llmOptions.length >= 2); assert.ok(llmOptions.every(option => option.reasoningEffort === 'off'), 'auxiliary generation explicitly disables thinking');
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});

test('silence nudges use a clean decision step and store only spoken assistant messages', async () => {
  const dir = await makeDir();
  const listeners = new Set(); const emitter = { on(name, fn) { if (name !== 'session/event') return () => {}; listeners.add(fn); return () => listeners.delete(fn); }, emit(name, ...args) { for (const fn of [...listeners]) fn(...args); } };
  const session = { id: 's-nudge', seq: 0 }; let turnCounter = 0; let decisionRaw = '{"speak":false}'; let llmCalls = 0; const injected = []; const followups = []; const rawReply = "在呀，怎么啦？\n\n[wvc-stage]: <> '{\"emotion\":\"happy\",\"intensity\":0.8,\"face\":\"shy\",\"gesture\":\"nod\",\"idle\":\"relax\"}'";
  const agent = {
    id: 's-nudge', status: 'idle', session,
    model: { current: () => ({ provider: 'p', model: 'm' }) },
    inject(message) { injected.push(message); },
    followup(message) {
      followups.push(message); const tid = ++turnCounter; const seq = () => ++session.seq;
      queueMicrotask(() => {
        emitter.emit('session/event', session, { type: 'turn/start', seq: seq(), time: 1, data: { turn: tid } });
        emitter.emit('session/event', session, { type: 'user/message', seq: seq(), time: 2, data: message });
        emitter.emit('session/event', session, { type: 'assistant/message', seq: seq(), time: 3, data: { turn: tid, step: 1, message: { role: 'assistant', content: [{ type: 'text', text: rawReply }] } } });
        emitter.emit('session/event', session, { type: 'turn/end', seq: seq(), time: 4, data: { turn: tid, reason: { kind: 'completed' } } });
      });
    },
    cancel() {},
    ctx: {},
  };
  let memoryText = '';
  const ctx = {
    on: emitter.on,
    agents: { get: (id) => id === 's-nudge' ? agent : undefined, list: () => [] },
    llm: { stream: async function* (options) {
      llmCalls++; const prompt = options.messages[0].content[0].text;
      if (prompt.includes('visual acting cue')) { yield { type: 'text-delta', text: '{"v":1,"emotion":"shy","intensity":0.7,"gesture":"chest_hand"}' }; }
      else { memoryText = prompt; yield { type: 'text-delta', text: decisionRaw }; }
      yield { type: 'finish', reason: { kind: 'stop' } };
    } },
  };
  const host = new VoiceCallHost(ctx, { dataDir: dir, disableScheduler: true });
  try {
    await host.ready;
    const t0 = Date.now() - 120000;
    const call = { id: 'call-nudge', sessionId: 's-nudge', sessionTitle: 'n', model: { provider: 'p', model: 'm' }, startedAt: t0, lastActivityAt: t0, lastUserSpeechAt: t0, endedAt: null, durationMs: 0, status: 'active', transcript: [{ role: 'user', text: '你好。', at: t0 }], lastMemoryUpdate: null, pendingTurn: null, nudging: false, memoryJob: null, memoryPending: false, scope: { agent, disposeGuard() {}, disposeRestrict() {} }, searchAvailable: false, lastInjectedPromptHash: null };
    host.activeCall = call;
    const opener = await host.callNudge({ callId: call.id, kind: 'opener' });
    assert.equal(opener.speak, true); assert.equal(opener.assistantText, '在呀，怎么啦？');
    assert.equal(opener.stage.source, 'model'); assert.equal(opener.stage.emotion, 'happy'); assert.equal(opener.stage.face, 'shy'); assert.equal(opener.stage.gesture, undefined, 'legacy gesture field is dropped'); assert.equal(opener.stage.idle, 'relax'); assert.equal(opener.assistantText, '在呀，怎么啦？');
    assert.equal(llmCalls, 0, 'opener replies immediately without a blocking director call');
    assert.equal(followups.length, 1); assert.equal(followups[0].source.kind, 'whale-voice-call');
    assert.equal(call.transcript.length, 2); assert.equal(call.transcript[1].role, 'assistant'); assert.ok(!call.transcript[1].text.includes('wvc-stage'));
    assert.equal(call.lastUserSpeechAt, t0);
    const beforeFollowups = followups.length; const beforeTranscript = call.transcript.length;
    const quiet = await host.callNudge({ callId: call.id, kind: 'silence-30' });
    assert.equal(quiet.speak, false); assert.equal(llmCalls, 1); assert.match(memoryText, /valid JSON/); assert.match(memoryText, /USER: 你好。/);
    assert.equal(followups.length, beforeFollowups, 'a quiet decision does not trigger a model turn'); assert.equal(call.transcript.length, beforeTranscript);
    decisionRaw = '{"speak":true}';
    const spoke = await host.callNudge({ callId: call.id, kind: 'silence-60' });
    assert.equal(spoke.speak, true); assert.equal(llmCalls, 2); assert.equal(followups.length, beforeFollowups + 1); assert.equal(call.transcript.length, beforeTranscript + 1);
    assert.equal(call.transcript[call.transcript.length - 1].role, 'assistant'); assert.equal(call.lastUserSpeechAt, t0, 'AI speech never resets the user silence anchor');
    assert.equal(injected.filter(item => item.source && item.source.event === 'call-connected').length, 0);
    assert.equal(injected.filter(item => /LIVE VOICE CALL/.test(item.content[0].text)).length, 1);
    assert.equal(call.nudging, false);
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});

test('22:00 card scheduler: only due dates, catch-up, disabled switch, no duplicate and post-22 refresh', async () => {
  const dir = await makeDir(); let llmCalls = 0;
  const ctx = { llm: { stream: async function* () { llmCalls++; yield { type: 'text-delta', index: 0, text: '今天的声音很轻，我把它夹进了日记里。' }; yield { type: 'finish', reason: { kind: 'stop' } }; } }, agentDefaultModel: { currentSelection: () => ({ provider: 'p', model: 'm' }) } };
  const host = new VoiceCallHost(ctx, { dataDir: dir, disableScheduler: true });
  try {
    await host.ready; host.state.settings.cards.enabled = true;
    const call = (id, startedAt, model, text) => ({ id, startedAt, endedAt: startedAt + 60000, durationMs: 60000, status: 'ended', model: { provider: 'p', model }, transcript: [{ role: 'user', text, at: startedAt }, { role: 'assistant', text: '我在。', at: startedAt + 1000 }] });
    host.state.calls.y = call('y', Date.parse('2026-12-25T12:00:00Z'), 'm1', '昨天');
    host.state.calls.t1 = call('t1', Date.parse('2026-12-26T12:00:00Z'), 'm2', '今天');
    await host.persistState();
    await host.generateDueCards(Date.parse('2026-12-26T13:00:00Z'), 'test'); // 21:00 Shanghai
    assert.deepEqual(Object.keys(host.state.cards), ['2026-12-25']); assert.equal(llmCalls, 1); assert.ok(host.state.cards['2026-12-25'].timingLabel.includes('补做'));
    await host.generateDueCards(Date.parse('2026-12-26T13:30:00Z'), 'test'); assert.equal(llmCalls, 1, 'already generated card is not regenerated');
    host.state.settings.cards.enabled = false; await host.generateDueCards(Date.parse('2026-12-26T14:00:05Z'), 'test'); assert.equal(host.state.cards['2026-12-26'], undefined); assert.equal(llmCalls, 1);
    host.state.settings.cards.enabled = true; await host.generateDueCards(Date.parse('2026-12-26T14:00:05Z'), 'test'); assert.equal(host.state.cards['2026-12-26'].callCount, 1); assert.equal(host.state.cards['2026-12-26'].timingLabel, '准点 22:00'); assert.equal(llmCalls, 2);
    await host.generateDueCards(Date.parse('2026-12-26T14:03:00Z'), 'test'); assert.equal(llmCalls, 2, 'same call revision is skipped');
    host.state.calls.t2 = call('t2', Date.parse('2026-12-26T13:00:00Z'), 'm3', '今晚又聊了一会儿'); await host.persistState();
    await host.generateDueCards(Date.parse('2026-12-26T14:10:00Z'), 'test'); assert.equal(host.state.cards['2026-12-26'].callCount, 2); assert.deepEqual(host.state.cards['2026-12-26'].modelLabels, ['m2', 'm3']); assert.equal(host.state.cards['2026-12-26'].durationMs, 120000); assert.equal(llmCalls, 3);
    assert.equal(host.state.cards['2026-12-26'].hasPng, true);
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});

test('host generates a missing-date card with Diary and PNG/SVG files', async () => {
  const dir = await makeDir(); let llmCalls = 0;
  const ctx = { llm: { stream: async function* () { llmCalls++; yield { type: 'text-delta', index: 0, text: '那天的雨声很轻，你说会早点睡。我把这句话留在纸页上，等明天再见到你。' }; yield { type: 'finish', reason: { kind: 'stop' } }; } }, agentDefaultModel: { currentSelection: () => ({ provider: 'p', model: 'deepseek-flash' }) } };
  const host = new VoiceCallHost(ctx, { dataDir: dir, disableScheduler: true });
  try {
    await host.ready;
    host.state.calls.c1 = { id: 'c1', startedAt: Date.parse('2026-12-26T12:00:00Z'), endedAt: Date.parse('2026-12-26T12:03:20Z'), durationMs: 200000, status: 'ended', model: { provider: 'p', model: 'deepseek-flash' }, transcript: [{ role: 'user', text: '今天下雨了', at: 1 }, { role: 'assistant', text: '路上小心。', at: 2 }] };
    await host.persistState();
    const card = await host.generateCardForDate('2026-12-26', Date.parse('2026-12-26T14:00:10Z'), 'manual');
    assert.equal(card.date, '2026-12-26'); assert.equal(card.callCount, 1); assert.equal(card.hasPng, true); assert.ok(card.diary.includes('雨声')); assert.equal(llmCalls, 1);
    const png = await host.cardFile({ date: '2026-12-26', format: 'png' }); assert.equal(png.contentType, 'image/png'); assert.equal(png.bytes[0], 0x89);
    const svg = await host.cardFile({ date: '2026-12-26', format: 'svg' }); assert.ok(svg.bytes.toString('utf8').includes('deepseek-flash'));
    const same = await host.generateCardForDate('2026-12-26', Date.parse('2026-12-26T14:00:10Z'), 'manual'); assert.equal(same.date, '2026-12-26');
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});

test('host deploy status exposes real preparation and calls the official speech preparation', async () => {
  const dir = await makeDir(); let prepareCalls = 0; let phase = 'unprepared'; let currentStep = null;
  const steps = ['check', 'model', 'vad', 'verify', 'load'].map(kind => ({ kind, status: 'pending' }));
  const snapSpeech = () => ({ providers: [{ id: 'sensevoice-local', name: 'SenseVoice', location: 'host-local', languages: ['auto', 'zh'], downloadSources: ['https://example.test/models'], preparation: phase === 'downloading' ? { phase, resource: 'model.int8.onnx', completedBytes: 512, totalBytes: 1024, step: 'model', steps: steps.map(item => ({ ...item })) } : { phase, ...(currentStep ? { step: currentStep } : {}), steps: steps.map(item => ({ ...item })) } }] });
  const ctx = { speechToText: { snapshot: snapSpeech, prepare(id) { prepareCalls++; assert.equal(id, 'sensevoice-local'); phase = 'checking'; currentStep = 'check'; steps[0].status = 'running'; } }, textToSpeech: { snapshot: () => ({ providers: [{ id: 'deepseek-tts', availability: { phase: 'ready' } }] }) } };
  const host = new VoiceCallHost(ctx, { dataDir: dir, disableScheduler: true });
  try {
    await host.ready;
    const initial = await host.deployStatus();
    assert.equal(initial.speech.ready, false); assert.equal(initial.speech.phase, 'unprepared'); assert.equal(initial.speech.preparation.phase, 'unprepared'); assert.equal(initial.speech.preparation.steps.length, 5); assert.deepEqual(initial.speech.preparation.steps[0], { kind: 'check', status: 'pending' });
    assert.equal((await host.dispatch('deploy.status', {})).speech.phase, 'unprepared');
    const started = await host.dispatch('deploy.start', {});
    assert.equal(started.started, true); assert.equal(started.speech.phase, 'checking'); assert.equal(prepareCalls, 1); assert.equal(started.speech.preparation.step, 'check');
    steps[0].status = 'complete'; steps[1].status = 'running'; phase = 'downloading';
    const downloading = await host.deployStatus();
    assert.equal(downloading.speech.preparation.phase, 'downloading'); assert.equal(downloading.speech.preparation.resource, 'model.int8.onnx'); assert.equal(downloading.speech.preparation.completedBytes, 512); assert.equal(downloading.speech.preparation.totalBytes, 1024); assert.equal(downloading.speech.preparation.step, 'model');
    const joined = await host.deployStart(); assert.equal(joined.started, false); assert.equal(prepareCalls, 1);
    steps[1].status = 'complete'; phase = 'ready';
    const ready = await host.deployStatus(); assert.equal(ready.speech.ready, true);
    const noop = await host.deployStart(); assert.equal(noop.started, false); assert.equal(noop.alreadyReady, true); assert.equal(prepareCalls, 1);
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});

test('host reports a clear Chinese error when local speech deployment is unavailable', async () => {
  const dir = await makeDir();
  const host = new VoiceCallHost({ speechToText: { snapshot: () => ({ providers: [] }) }, textToSpeech: { snapshot: () => ({ providers: [] }) } }, { dataDir: dir, disableScheduler: true });
  try {
    await host.ready;
    await assert.rejects(() => host.deployStart(), error => error instanceof AppError && error.code === 'DEPLOY_UNAVAILABLE' && /SenseVoice/.test(error.message));
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});

test('host records session refresh time and supports a single-step persona restore', async () => {
  const dir = await makeDir(); let listCalls = 0;
  const observe = async (id) => { if (id !== 's1') { const error = new Error('not found'); error.code = 'SESSION_QUERY_SESSION_NOT_FOUND'; throw error; } return { header: { id: 's1', createdAt: 1 }, projections: { values: { title: '刷新测试会话', modelSelection: { lastUsed: { provider: 'p', model: 'm' } }, agentPreset: 'standard' } }, [Symbol.dispose]() {} }; };
  const ctx = { sessionQuery: { observeSession: observe }, sessionController: { list: async () => { listCalls++; return { items: [{ sessionId: 's1', updatedAt: 10, running: false, blank: false, agentAvailable: true, origin: 'main' }] }; } }, agentDefaultModel: { currentSelection: () => ({ provider: 'p', model: 'm' }) }, speechToText: { snapshot: () => ({ providers: [] }) }, textToSpeech: { snapshot: () => ({ providers: [] }) } };
  const host = new VoiceCallHost(ctx, { dataDir: dir, disableScheduler: true });
  try {
    await host.ready;
    const initial = await host.bootstrap({ includeSessions: false });
    assert.equal(initial.defaultPersonaPrompt, DEFAULT_PERSONA_PROMPT); assert.equal(initial.personaUndoAvailable, false); assert.equal(initial.lastSessionsRefreshAt, 0); assert.deepEqual(Object.keys(initial.settings.persona), ['prompt', 'colloquial']); assert.equal(initial.settings.persona.prompt, DEFAULT_PERSONA_PROMPT); assert.equal(initial.settings.persona.colloquial, true); assert.deepEqual(initial.settings.cards, { enabled: true, style: 'corporate' });
    const before = Date.now(); const listed = await host.sessions();
    assert.equal(listCalls, 1); assert.ok(Array.isArray(listed.items)); assert.equal(listed.items[0].title, '刷新测试会话'); assert.ok(listed.refreshedAt >= before); assert.equal(host.state.lastSessionsRefreshAt, listed.refreshedAt);
    const onDisk = JSON.parse(await fs.readFile(host.stateFile, 'utf8')); assert.equal(onDisk.lastSessionsRefreshAt, listed.refreshedAt);
    const legacy = await host.saveSettings({ persona: { background: '旧背景', origin: '旧出身', personality: '旧性格' } });
    assert.equal(legacy.settings.persona.prompt, DEFAULT_PERSONA_PROMPT); assert.deepEqual(Object.keys(legacy.settings.persona), ['prompt', 'colloquial']); assert.equal(legacy.personaUndoAvailable, false);
    const first = await host.saveSettings({ persona: { prompt: '第一版人设' } });
    assert.equal(first.settings.persona.prompt, '第一版人设'); assert.equal(first.personaUndoAvailable, true); assert.equal(host.state.personaUndo.prompt, DEFAULT_PERSONA_PROMPT);
    const restored = await host.restorePreviousPersona();
    assert.equal(restored.prompt, DEFAULT_PERSONA_PROMPT); assert.equal(restored.undoAvailable, false); assert.equal(host.state.settings.persona.prompt, '第一版人设', 'restoring only fills the editor and does not save settings');
    await assert.rejects(() => host.restorePreviousPersona(), error => error instanceof AppError && error.code === 'NO_PERSONA_UNDO');
    const second = await host.saveSettings({ persona: { prompt: '第二版人设' } });
    assert.equal(second.personaUndoAvailable, true); assert.equal(host.state.personaUndo.prompt, '第一版人设');
    const same = await host.saveSettings({ persona: { prompt: '第二版人设' } });
    assert.equal(same.personaUndoAvailable, true); assert.equal(host.state.personaUndo.prompt, '第一版人设', 'saving the same prompt keeps the existing undo');
    const restoredAgain = await host.dispatch('persona.restorePrevious', {}); assert.equal(restoredAgain.prompt, '第一版人设');
    await host.saveSettings({ persona: { prompt: '第三版人设' } });
    assert.equal(host.state.personaUndo.prompt, '第二版人设', 'a new save after consuming the undo creates a fresh single-step snapshot');
    const persisted = JSON.parse(await fs.readFile(host.stateFile, 'utf8')); assert.equal(persisted.personaUndo.prompt, '第二版人设'); assert.equal(persisted.personaUndo.used, false); assert.equal(persisted.settings.persona.prompt, '第三版人设');
    const boot = await host.bootstrap({ includeSessions: false }); assert.equal(boot.personaUndoAvailable, true); assert.equal(boot.defaultPersonaPrompt, DEFAULT_PERSONA_PROMPT); assert.equal(boot.lastSessionsRefreshAt, listed.refreshedAt);
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});

test('whale mode keeps identity and memory sections, guards tools, enforces off reasoning and updates memory after text turns', async () => {
  const dir = await makeDir(); const sections = {}; let guardFn = null; let llmCalls = 0; let selectCalls = 0; let preStep = null; const allowLists = []; let restrictDisposals = 0; const registeredTools = new Map();
  const selection = { provider: 'p', model: 'm', reasoningEffort: 'low' };
  const agent = {
    id: 's-mode', status: 'idle', session: { id: 's-mode', header: { cwd: dir } },
    model: { current: () => ({ ...selection }), select: (next) => { selection.reasoningEffort = next.reasoningEffort; selectCalls++; } },
    ctx: {
      on(name, fn) { if (name === 'agent/pre-step') preStep = fn; return () => {}; },
      systemPrompt: { section(def) { sections[def.name] = def; return () => {}; } },
      tools: {
        getRegistration: (name) => ['read', 'write', 'web_search', 'web_fetch'].includes(name) ? { name } : undefined,
        restrict: (filter) => { allowLists.push([...filter.allow].sort()); return () => { restrictDisposals++; }; }, guard(fn) { guardFn = fn; return () => {}; },
        register: (tool) => { registeredTools.set(tool.name, tool); return () => { if (registeredTools.get(tool.name) === tool) registeredTools.delete(tool.name); }; },
      },
    },
  };
  const presets = { presetForSession: () => 'whale-voice-call', composedPreset: () => 'whale-voice-call' };
  const ctx = {
    on: () => () => {},
    get: (name) => name === 'agentPresets' ? presets : undefined,
    agents: { list: () => [agent], get: (id) => id === 's-mode' ? agent : undefined, turnBoundaryOf: () => ({ openTurnStartSeq: null }) },
    llm: { stream: async function* () { llmCalls++; yield { type: 'text-delta', text: '{"updates":["用户叫阿澄","用户喜欢下雨天"]}' }; yield { type: 'finish', reason: { kind: 'stop' } }; } },
  };
  const host = new VoiceCallHost(ctx, { dataDir: dir, disableScheduler: true });
  try {
    await host.ready;
    assert.ok(sections['whale-voice-call:companion']); assert.equal(sections['whale-voice-call:companion'].complete, true, 'whale mode replaces DSH generic agent scaffolding with one complete prompt section');
    assert.deepEqual(Object.keys(sections), ['whale-voice-call:companion'], 'only one complete system prompt section is registered');
    assert.ok(guardFn);
    assert.deepEqual(allowLists[0], ['read', 'web_fetch', 'web_search']);
    assert.ok(registeredTools.has('list_dir'), 'list_dir is registered on the whale-mode agent scope');
    assert.ok(!allowLists[0].includes('list_dir'), 'the same-scope list_dir tool stays visible without joining the inherited allow list');
    await fs.writeFile(path.join(dir, 'note.txt'), 'hello');
    await fs.mkdir(path.join(dir, 'sub'), { recursive: true }); await fs.writeFile(path.join(dir, 'sub', 'deep.txt'), 'deep');
    await fs.mkdir(path.join(dir, '.secret'), { recursive: true });
    const listTool = registeredTools.get('list_dir');
    assert.equal(listTool.name, 'list_dir'); assert.match(listTool.description, /read-only/);
    const listed = await listTool.execute({}, { signal: new AbortController().signal });
    assert.equal(listed.path, dir); assert.equal(listed.truncated, false);
    assert.ok(listed.entries.some(entry => entry.path === 'note.txt' && entry.type === 'file'));
    assert.ok(listed.entries.some(entry => entry.path === 'sub' && entry.type === 'directory'));
    assert.ok(!listed.entries.some(entry => entry.path === 'sub/deep.txt'), 'depth defaults to the direct children only');
    assert.ok(!listed.entries.some(entry => entry.path === '.secret'), 'hidden directories are skipped by default');
    const nested = await listTool.execute({ depth: 2, includeHidden: true }, { signal: new AbortController().signal });
    assert.ok(nested.entries.some(entry => entry.path === 'sub/deep.txt')); assert.ok(nested.entries.some(entry => entry.path === '.secret'));
    await assert.rejects(() => listTool.execute({ path: path.join(path.dirname(dir), 'outside-list') }, { signal: new AbortController().signal }), /outside the current workspace/);
    await assert.rejects(() => listTool.execute({ path: path.join(dir, 'note.txt') }, { signal: new AbortController().signal }), /not a directory/);
    const rendered = listTool.output.render({}, listed);
    assert.ok(rendered[0].text.includes('[dir] sub') && rendered[0].text.includes('[file] note.txt'));
    const full = sections['whale-voice-call:companion'].text();
    assert.match(full, /WHALE VOICE CALL MODE/);
    assert.ok(full.includes(DEFAULT_PERSONA_PROMPT.slice(0, 24)));
    assert.match(full, /PRIORITY ORDER/);
    assert.match(full, /YOUR WAY OF TALKING — relaxed and spoken/);
    assert.match(full, /two or three short sentences/);
    assert.match(full, /Let who you are, what you remember about this person and the moment decide how much you say/);
    assert.match(full, /Do not force a count or cut a real thought short/);
    assert.ok(!/HARD LIMIT|hard cap|never more than four|HOW TO COUNT LENGTH/.test(full), 'no hard length cap remains in the companion prompt');
    assert.ok(!full.includes('[wvc-stage]') && !full.includes('VISUAL SELF-DIRECTION'), 'the model is no longer asked to emit stage control tags');
    assert.match(full, /read-only read and list_dir tools/);
    assert.match(full, /HOW YOU SPEND TIME WITH THEM/);
    assert.ok(!/PERSONA|persona|in character|stay in character|人设提示词|扮演|角色/.test(full), 'no roleplay meta-framing in the complete companion prompt');
    assert.match(full, /depthinker-deliberation/);
    assert.ok(!/You are an AI agent powered by DeepSeek Harness/.test(full), 'generic agent identity is not part of the companion prompt');
    assert.ok(!/Task planning with Timeline/.test(full), 'timeline planning instructions are excluded');
    assert.ok(!/technical, planning, coding/i.test(full));
    assert.ok(full.includes('WHALE VOICE CALL — MEMORY'));
    assert.equal(selection.reasoningEffort, 'off'); assert.ok(selectCalls >= 1);
    assert.equal(typeof preStep, 'function'); selection.reasoningEffort = 'high';
    assert.deepEqual(await preStep({ modelSelection: { ...selection, reasoningEffort: 'high' } }, () => 'allowed'), { kind: 'reject' }); assert.equal(selection.reasoningEffort, 'off');
    assert.equal(await preStep({ modelSelection: { ...selection, reasoningEffort: 'off' } }, () => 'allowed'), 'allowed');
    assert.equal(guardFn({ name: 'web_search', arguments: {} }), undefined);
    assert.match(guardFn({ name: 'bash', arguments: {} }), /only read and list_dir \(read-only file access\), web_search/);
    assert.equal(guardFn({ name: 'read', arguments: { file_path: path.join(dir, 'note.txt') } }), undefined);
    assert.equal(guardFn({ name: 'list_dir', arguments: {} }), undefined);
    assert.match(guardFn({ name: 'list_dir', arguments: { path: path.join(path.dirname(dir), 'outside-list') } }), /outside the current workspace/);
    assert.match(guardFn({ name: 'read', arguments: { file_path: path.join(path.dirname(dir), 'outside-wvc.txt') } }), /outside the current workspace/);
    await host.saveSettings({ allowSearch: false, persona: { prompt: '编号 07 的鲸鱼娘' }, nickname: '阿澄' });
    assert.match(guardFn({ name: 'web_search', arguments: {} }), /web lookup is disabled/);
    assert.equal(guardFn({ name: 'read', arguments: { file_path: path.join(dir, 'note.txt') } }), undefined, 'read stays available when only web lookup is off');
    assert.match(sections['whale-voice-call:companion'].text(), /FILE READING — WORKSPACE ONLY/);
    await assert.rejects(() => host.saveSettings({ fileReadMode: 'invalid' }), error => error.code === 'BAD_SETTINGS');
    await assert.rejects(() => host.saveSettings({ fileReadMode: 'folder', fileReadFolder: '' }), error => error.code === 'BAD_SETTINGS');
    await assert.rejects(() => host.saveSettings({ fileReadMode: 'folder', fileReadFolder: path.join(dir, 'missing-folder') }), error => error.code === 'BAD_SETTINGS');
    await host.saveSettings({ fileReadMode: 'deny' });
    assert.match(guardFn({ name: 'bash', arguments: {} }), /ALL tools are disabled/);
    assert.match(guardFn({ name: 'read', arguments: { file_path: path.join(dir, 'note.txt') } }), /reading files is disabled/);
    assert.match(guardFn({ name: 'list_dir', arguments: {} }), /listing files is disabled/);
    assert.equal(registeredTools.has('list_dir'), false, 'deny removes the list_dir registration');
    assert.deepEqual(allowLists[allowLists.length - 1], ['web_fetch', 'web_search'], 'deny hides read from the visible tool list');
    assert.ok(restrictDisposals >= 1, 'changing read availability replaces the previous tool restriction');
    assert.match(sections['whale-voice-call:companion'].text(), /File reading and directory listing are disabled/);
    await host.saveSettings({ fileReadMode: 'folder', fileReadFolder: dir });
    assert.equal(guardFn({ name: 'read', arguments: { file_path: path.join(dir, 'note.txt') } }), undefined);
    assert.ok(registeredTools.has('list_dir'), 're-enabling file reading registers list_dir again');
    assert.equal(guardFn({ name: 'list_dir', arguments: {} }), undefined);
    const folderListing = await registeredTools.get('list_dir').execute({}, { signal: new AbortController().signal });
    assert.equal(folderListing.path, dir, 'folder mode defaults list_dir to the allowed folder');
    assert.deepEqual(allowLists[allowLists.length - 1], ['read', 'web_fetch', 'web_search']);
    assert.ok(sections['whale-voice-call:companion'].text().includes('FILE READING — ONE FOLDER ONLY'));
    assert.ok(sections['whale-voice-call:companion'].text().includes(dir));
    await host.saveSettings({ fileReadMode: 'workspace' });
    assert.ok(sections['whale-voice-call:companion'].text().includes('编号 07 的鲸鱼娘'));
    assert.ok(sections['whale-voice-call:companion'].text().includes('阿澄'));
    assert.match(sections['whale-voice-call:companion'].text(), /Web lookup is disabled/);
    assert.match(sections['whale-voice-call:companion'].text(), /relaxed and spoken/);
    await host.saveSettings({ persona: { colloquial: false } });
    assert.match(sections['whale-voice-call:companion'].text(), /natural and direct/);
    assert.ok(!sections['whale-voice-call:companion'].text().includes('Let who you are, what you remember about this person and the moment decide how much you say'), 'short-reply pacing guidance is only part of colloquial mode');
    assert.equal(host.state.settings.persona.prompt, '编号 07 的鲸鱼娘', 'toggling keeps the custom persona');
    await host.saveSettings({ persona: { colloquial: true } });
    assert.match(sections['whale-voice-call:companion'].text(), /relaxed and spoken/);
    const session = { id: 's-mode' };
    host.onModeSessionEvent(session, { type: 'turn/start', data: { turn: 3 } });
    host.onModeSessionEvent(session, { type: 'user/message', data: { id: 'u1', role: 'user', content: [{ type: 'text', text: '我叫阿澄，喜欢下雨天。' }], source: { kind: 'user' } } });
    host.onModeSessionEvent(session, { type: 'assistant/message', data: { turn: 3, step: 1, message: { id: 'a1', role: 'assistant', content: [{ type: 'text', text: '阿澄，我记住了。' }], source: { kind: 'model', provider: 'p', model: 'm' } } } });
    host.onModeSessionEvent(session, { type: 'turn/end', data: { turn: 3, reason: { kind: 'completed' } } });
    await host.memoryQueue.run(async () => {});
    assert.equal(llmCalls, 1);
    const fileText = await fs.readFile(host.state.settings.memoryPath, 'utf8');
    assert.ok(fileText.includes('用户叫阿澄')); assert.ok(fileText.includes('用户喜欢下雨天'));
    assert.ok(sections['whale-voice-call:companion'].text().includes('用户叫阿澄'));
    assert.equal(host.state.dialogues.length, 2, 'completed text turns are persisted for cards');
    assert.equal(host.state.dialogues[0].role, 'user'); assert.equal(host.state.dialogues[0].sessionId, 's-mode'); assert.equal(host.state.dialogues[0].model.model, 'm');
    assert.equal(host.state.dialogues[1].role, 'assistant'); assert.ok(host.state.dialogues[1].text.includes('阿澄'));
    host.activeCall = { sessionId: 's-mode' };
    assert.ok(!sections['whale-voice-call:companion'].text().includes('WHALE VOICE CALL MODE'), 'text-mode rules are withdrawn during a call');
    assert.ok(sections['whale-voice-call:companion'].text().includes('编号 07 的鲸鱼娘'), 'identity stays active during a call');
    assert.ok(sections['whale-voice-call:companion'].text().includes('WHALE VOICE CALL — MEMORY'), 'memory stays active during a call');
    host.onModeSessionEvent(session, { type: 'turn/start', data: { turn: 4 } });
    host.onModeSessionEvent(session, { type: 'user/message', data: { id: 'u2', role: 'user', content: [{ type: 'text', text: '我住在杭州。' }], source: { kind: 'user' } } });
    host.onModeSessionEvent(session, { type: 'assistant/message', data: { turn: 4, step: 1, message: { id: 'a2', role: 'assistant', content: [{ type: 'text', text: '好的。' }], source: { kind: 'model', provider: 'p', model: 'm' } } } });
    host.onModeSessionEvent(session, { type: 'turn/end', data: { turn: 4, reason: { kind: 'completed' } } });
    await host.memoryQueue.run(async () => {});
    assert.equal(llmCalls, 1, 'active call turns are left to the call memory updater');
    assert.equal(host.state.dialogues.length, 2, 'call turns are stored with the call, not duplicated as text dialogue');
    selection.reasoningEffort = 'high'; const beforeSelect = selectCalls;
    host.onModeSessionEvent(session, { type: 'model/selection', data: { provider: 'p', model: 'm', reasoningEffort: 'high' } });
    await Promise.resolve();
    assert.equal(selection.reasoningEffort, 'off'); assert.ok(selectCalls > beforeSelect);
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});

test('saving a session switches its preset and new-session flow creates a whale session and sends Hi', async () => {
  const dir = await makeDir();
  const appended = []; const recorded = new Map([['s1', 'chat'], ['s-new', 'whale-voice-call']]);
  let selectCalls = 0, recomposeCalls = 0, locked = true, createdArgs = null, promptRequest = null;
  const makeAgent = (id) => ({ id, status: 'idle', session: { id, append: (type, data) => { appended.push({ id, type, data }); if (type === 'agent-preset/selected') recorded.set(id, data.agentPreset); } }, model: { current: () => ({ provider: 'p', model: 'm' }) }, inbox: { nextTurn: [], nextStep: [] }, ctx: { sessionId: id, systemPrompt: { section: () => () => {} }, tools: { getRegistration: () => undefined, restrict: () => () => {}, guard: () => () => {} } } });
  const agents = new Map([['s1', makeAgent('s1')], ['s-new', makeAgent('s-new')]]);
  const presets = {
    resolve: async (id) => { if (id !== 'whale-voice-call') throw new Error('unknown'); return { id }; }, list: async () => [{ id: 'whale-voice-call', name: '鲸语来电' }],
    presetForSession: (session) => recorded.get(session.id) || null, composedPreset: (agentCtx) => recorded.get(agentCtx.sessionId) || null,
    select: async (agent, id) => { selectCalls++; if (locked) { const error = new Error('This session has already started'); error.code = 'agent-preset/locked'; throw error; } recorded.set(agent.id, id); agent.session.append('agent-preset/selected', { agentPreset: id }); return id; },
    recompose: async (agentCtx, id) => { recomposeCalls++; recorded.set(agentCtx.sessionId, id); return { id }; },
  };
  const workspaces = { id: 'w1', title: '测试工作区', defaultEnvironmentId: 'env1' };
  const registry = { list: () => [workspaces], get: (id) => id === 'w1' ? workspaces : undefined, environments: { mainDirectory: () => 'C:/tmp/workspace' } };
  const observe = async (id) => {
    if (!['s1', 's-new'].includes(id)) { const error = new Error('not found'); error.code = 'SESSION_QUERY_SESSION_NOT_FOUND'; throw error; }
    return { header: { id, createdAt: 1 }, projections: { values: { title: id === 's1' ? '旧会话' : '新会话', modelSelection: { lastUsed: { provider: 'p', model: 'm' } }, agentPreset: recorded.get(id), agentPresetSelectable: false } }, [Symbol.dispose]() {} };
  };
  const ctx = {
    get: (name) => name === 'agentPresets' ? presets : name === 'workspaceRegistry' ? registry : undefined,
    agents: { get: (id) => agents.get(id), list: () => [...agents.values()], turnBoundaryOf: () => ({ openTurnStartSeq: null }) },
    sessionQuery: { observeSession: observe }, agentDefaultModel: { currentSelection: () => ({ provider: 'p', model: 'm' }) },
    sessionController: {
      resolveAgent: async (id) => ({ agent: agents.get(id) }),
      create: async (args) => { createdArgs = args; return { sessionId: 's-new', agentPreset: args.agentPreset }; },
      prompt: async (request) => { promptRequest = request; return { accepted: true }; },
    },
  };
  const host = new VoiceCallHost(ctx, { dataDir: dir, disableScheduler: true });
  try {
    await host.ready;
    const saved = await host.saveSettings({ sessionId: 's1' });
    assert.equal(saved.settings.sessionId, 's1'); assert.equal(selectCalls, 1); assert.equal(recomposeCalls, 1); assert.equal(recorded.get('s1'), 'whale-voice-call');
    assert.ok(appended.some(item => item.id === 's1' && item.type === 'agent-preset/selected' && item.data.agentPreset === 'whale-voice-call'));
    recorded.set('s1', 'chat'); agents.get('s1').status = 'running';
    await assert.rejects(() => host.saveSettings({ sessionId: 's1' }), error => error instanceof AppError && error.code === 'SESSION_BUSY');
    assert.equal(recomposeCalls, 1, 'busy sessions are not forcefully recomposed');
    agents.get('s1').status = 'idle';
    const listedWorkspaces = await host.dispatch('workspaces.list', {});
    assert.deepEqual(listedWorkspaces.items, [{ id: 'w1', title: '测试工作区', path: 'C:/tmp/workspace' }]);
    const created = await host.dispatch('sessions.createWhale', { workspaceId: 'w1' });
    assert.deepEqual(createdArgs, { workspaceId: 'w1', agentPreset: 'whale-voice-call' });
    assert.equal(created.settings.sessionId, 's-new'); assert.equal(created.promptAccepted, true); assert.equal(created.warning, '');
    assert.equal(promptRequest.sessionId, 's-new'); assert.equal(promptRequest.mode, 'queue'); assert.deepEqual(promptRequest.content, [{ type: 'text', text: 'Hi' }]);
    assert.ok(promptRequest.requestId.startsWith('wvc-new-'));
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});

test('cards follow local 22:00, aggregate calls and text dialogues, delete with tombstones and redraw on style switch', async () => {
  const dir = await makeDir(); let llmCalls = 0;
  const ctx = {
    llm: { stream: async function* (options) { llmCalls++; yield { type: 'text-delta', index: 0, text: '今天的声音很轻，我把它夹进了日记里。' }; yield { type: 'finish', reason: { kind: 'stop' } }; } },
    agentDefaultModel: { currentSelection: () => ({ provider: 'p', model: 'm' }) },
  };
  const host = new VoiceCallHost(ctx, { dataDir: dir, disableScheduler: true });
  const local = (y, m, d, h = 0, min = 0) => new Date(y, m - 1, d, h, min, 0, 0).getTime();
  try {
    await host.ready;
    const call = (id, start, model, transcript) => ({ id, startedAt: start, endedAt: start + 60000, durationMs: 60000, status: 'ended', model: { provider: 'p', model }, transcript });
    host.state.calls.blank = call('blank', local(2026, 12, 25, 20, 0), 'm0', [{ role: 'assistant', text: '嗨，接通啦。', at: local(2026, 12, 25, 20, 0) }]);
    host.state.calls.real = call('real', local(2026, 12, 26, 20, 0), 'm1', [{ role: 'user', text: '今天好累', at: local(2026, 12, 26, 20, 0) }, { role: 'assistant', text: '我在。', at: local(2026, 12, 26, 20, 0) + 1000 }]);
    host.state.dialogues.push(
      { id: 'd1', sessionId: 's1', role: 'user', text: '晚安', at: local(2026, 12, 26, 21, 0), model: { provider: 'p', model: 'm1' } },
      { id: 'd2', sessionId: 's1', role: 'assistant', text: '晚安。', at: local(2026, 12, 26, 21, 1), model: { provider: 'p', model: 'm1' } },
      { id: 'd3', sessionId: 's1', role: 'user', text: '只想发条消息', at: local(2026, 12, 27, 9, 0), model: { provider: 'p', model: 'm2' } },
      { id: 'd4', sessionId: 's1', role: 'assistant', text: '我在听。', at: local(2026, 12, 27, 9, 1), model: { provider: 'p', model: 'm2' } },
    );
    await host.persistState();
    await host.generateDueCards(local(2026, 12, 26, 21, 59), 'test');
    assert.equal(host.state.cards['2026-12-25'], undefined, 'an opener-only call never makes a card');
    assert.equal(host.state.cards['2026-12-26'], undefined, 'not before local 22:00');
    assert.equal(llmCalls, 0);
    await host.generateDueCards(local(2026, 12, 26, 22, 0) + 1000, 'test');
    assert.ok(host.state.cards['2026-12-26']); assert.equal(host.state.cards['2026-12-26'].callCount, 1); assert.equal(host.state.cards['2026-12-26'].messageCount, 4);
    assert.equal(host.state.cards['2026-12-26'].style, 'corporate'); assert.equal(llmCalls, 1);
    await host.generateDueCards(local(2026, 12, 27, 9, 30), 'test');
    assert.equal(host.state.cards['2026-12-27'], undefined, 'the 27th is not due yet');
    await host.generateDueCards(local(2026, 12, 27, 22, 0) + 2000, 'test');
    assert.ok(host.state.cards['2026-12-27']); assert.equal(host.state.cards['2026-12-27'].callCount, 0); assert.equal(host.state.cards['2026-12-27'].messageCount, 2);
    assert.equal(host.state.cards['2026-12-26'].messageCount, 4);
    const svgTextOnly = (await host.cardFile({ date: '2026-12-27', format: 'svg' })).bytes.toString('utf8');
    assert.ok(svgTextOnly.includes('2026-12-27')); assert.ok(!svgTextOnly.includes('DURATION')); assert.match(svgTextOnly, /MESSAGES/);
    assert.equal(llmCalls, 2);
    host.state.dialogues.push(
      { id: 'd5', sessionId: 's1', role: 'user', text: '还没睡吗', at: local(2026, 12, 27, 22, 30), model: { provider: 'p', model: 'm2' } },
      { id: 'd6', sessionId: 's1', role: 'assistant', text: '还没，在等你。', at: local(2026, 12, 27, 22, 31), model: { provider: 'p', model: 'm2' } },
    );
    await host.generateDueCards(local(2026, 12, 27, 22, 31), 'dialogue-end');
    assert.equal(host.state.cards['2026-12-27'].messageCount, 4); assert.equal(llmCalls, 3);
    const preview = await host.cardsPreview();
    assert.equal(preview.styles.length, 6); assert.equal(preview.selected, 'corporate');
    assert.ok(preview.styles.every(item => item.sampleSvg.includes('2026-01-17') && item.label && item.english));
    const diariesBefore = Object.fromEntries(Object.values(host.state.cards).map(card => [card.date, card.diary]));
    const callsBefore = llmCalls;
    const saved = await host.saveSettings({ cards: { enabled: true, style: 'outrun' } });
    assert.equal(saved.settings.cards.style, 'outrun'); assert.equal(llmCalls, callsBefore, 'style switch does not rewrite Diary');
    assert.equal(saved.cards.length, 2); assert.ok(saved.cards.every(card => card.style === 'outrun'));
    for (const date of ['2026-12-26', '2026-12-27']) {
      assert.equal(host.state.cards[date].style, 'outrun');
      assert.equal(host.state.cards[date].diary, diariesBefore[date]);
      const svg = (await host.cardFile({ date, format: 'svg' })).bytes.toString('utf8');
      assert.ok(svg.includes('OUTRUN')); assert.ok(!svg.includes('CORPORATE CLEAN'));
    }
    const deleted = await host.cardsDelete({ date: '2026-12-26' });
    assert.equal(deleted.deleted, true); assert.equal(host.state.cards['2026-12-26'], undefined); assert.ok(host.state.deletedCards['2026-12-26']);
    await assert.rejects(() => host.cardFile({ date: '2026-12-26', format: 'svg' }), error => error.code === 'CARD_NOT_FOUND');
    await assert.rejects(() => fs.readFile(path.join(dir, 'cards', '2026-12-26.svg')), error => error.code === 'ENOENT');
    host.state.dialogues.push({ id: 'd7', sessionId: 's1', role: 'user', text: '还会回来吗', at: local(2026, 12, 26, 22, 40), model: { provider: 'p', model: 'm1' } });
    await host.persistState();
    await host.generateDueCards(local(2026, 12, 27, 23, 0), 'test');
    assert.equal(host.state.cards['2026-12-26'], undefined, 'deleted cards are not auto-regenerated');
    const regenerated = await host.cardsGenerate({ date: '2026-12-26' });
    assert.ok(regenerated && regenerated.date === '2026-12-26'); assert.equal(host.state.deletedCards['2026-12-26'], undefined);
    assert.equal(host.state.cards['2026-12-26'].style, 'outrun');
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});

test('post-call follow-up decides privately, sends at most one text, cancels on user action and records the text', async () => {
  const dir = await makeDir();
  const listeners = new Set(); const emitter = { on(name, fn) { if (name !== 'session/event') return () => {}; listeners.add(fn); return () => listeners.delete(fn); }, emit(name, ...args) { for (const fn of [...listeners]) fn(...args); } };
  const session = { id: 's-f', seq: 0 }; let turnCounter = 0; let decision = '{"send":false}'; let llmCalls = 0; const llmOptions = []; const followups = []; const removed = []; let autoConsume = false; let streamGate = false;
  const agent = {
    id: 's-f', status: 'idle', session,
    model: { current: () => ({ provider: 'p', model: 'm' }) },
    inbox: { nextTurn: [], nextStep: [], remove(id) { removed.push(id); this.nextTurn = this.nextTurn.filter(m => m.id !== id); this.nextStep = this.nextStep.filter(m => m.id !== id); } },
    inject() {}, cancel() {},
    followup(message) {
      followups.push(message); this.inbox.nextTurn.push(message);
      if (!autoConsume) return;
      const tid = ++turnCounter; const seq = () => ++session.seq;
      queueMicrotask(() => {
        this.inbox.nextTurn = this.inbox.nextTurn.filter(m => m.id !== message.id);
        emitter.emit('session/event', session, { type: 'turn/start', seq: seq(), time: Date.now(), data: { turn: tid } });
        emitter.emit('session/event', session, { type: 'user/message', seq: seq(), time: Date.now(), data: message });
        emitter.emit('session/event', session, { type: 'assistant/message', seq: seq(), time: Date.now(), data: { turn: tid, step: 1, message: { id: 'a-' + tid, role: 'assistant', content: [{ type: 'text', text: '刚才话还没说完呢，到家记得告诉我。' }], source: { kind: 'model', provider: 'p', model: 'm' } } } });
        emitter.emit('session/event', session, { type: 'turn/end', seq: seq(), time: Date.now(), data: { turn: tid, reason: { kind: 'completed' } } });
      });
    },
  };
  const presets = { presetForSession: () => 'whale-voice-call', composedPreset: () => 'whale-voice-call' };
  const ctx = {
    on: emitter.on,
    get: (name) => name === 'agentPresets' ? presets : undefined,
    agents: { get: (id) => id === 's-f' ? agent : undefined, list: () => [agent], turnBoundaryOf: () => ({ openTurnStartSeq: null }) },
    llm: { stream: async function* (options) {
      llmCalls++; llmOptions.push(options);
      if (streamGate) await new Promise(resolve => { if (options.signal && options.signal.aborted) return resolve(); if (options.signal) options.signal.addEventListener('abort', resolve, { once: true }); else resolve(); });
      yield { type: 'text-delta', text: decision }; yield { type: 'finish', reason: { kind: 'stop' } };
    } },
  };
  const host = new VoiceCallHost(ctx, { dataDir: dir, disableScheduler: true, postCallFollowupDelayMs: 0 });
  const call = { id: 'call-f', sessionId: 's-f', sessionTitle: '测试', model: { provider: 'p', model: 'm' }, startedAt: Date.now() - 60000, lastActivityAt: Date.now(), lastUserSpeechAt: Date.now() - 60000, endedAt: Date.now(), durationMs: 60000, status: 'ended', transcript: [{ role: 'user', text: '我先去忙了', at: Date.now() - 30000 }, { role: 'assistant', text: '路上小心', at: Date.now() - 29000 }], lastMemoryUpdate: null, pendingTurn: null, nudging: false, memoryJob: null, memoryPending: false, scope: null, searchAvailable: false, lastInjectedPromptHash: null };
  const waitFor = async (predicate, timeout = 1500) => { const start = Date.now(); while (Date.now() - start < timeout) { if (predicate()) return true; await new Promise(resolve => setTimeout(resolve, 20)); } return predicate(); };
  try {
    await host.ready;
    assert.equal(parseSendDecision('{"send":true}'), true);
    assert.equal(parseSendDecision(String.fromCharCode(96).repeat(3) + 'json\n{"send":true}\n' + String.fromCharCode(96).repeat(3)), true);
    assert.equal(parseSendDecision('{"send":false}'), false);
    assert.equal(parseSendDecision('yes maybe'), false);
    host.schedulePostCallFollowup(call, { midReply: false, pending: false, now: Date.now() });
    assert.ok(await waitFor(() => host.postCallFollowup === null));
    assert.equal(followups.length, 0); assert.equal(agent.inbox.nextTurn.length, 0); assert.equal(host.state.dialogues.length, 0); assert.equal(llmCalls, 1);
    assert.match(llmOptions[0].messages[0].content[0].text, /CALL TRANSCRIPT/); assert.equal(llmOptions[0].reasoningEffort, 'off');
    decision = '{"send":true}';
    host.schedulePostCallFollowup(call, { midReply: true, pending: false, now: Date.now() });
    assert.ok(await waitFor(() => followups.length === 1));
    assert.equal(followups[0].source.kind, 'whale-voice-call'); assert.notEqual(followups[0].source.kind, 'user'); assert.equal(followups[0].source.event, 'post-call-followup');
    assert.ok(followups[0].content[0].text.includes('POST-CALL TEXT CONTINUATION')); assert.ok(followups[0].content[0].text.includes('cut off'));
    const queuedId = followups[0].id;
    host.onModeSessionEvent(session, { type: 'user/message', time: Date.now(), data: { id: 'user-1', role: 'user', content: [{ type: 'text', text: '我回来了' }], source: { kind: 'user' } } });
    assert.deepEqual(removed, [queuedId]); assert.equal(host.postCallFollowup, null); assert.equal(agent.inbox.nextTurn.length, 0);
    autoConsume = true; const before = host.state.dialogues.length;
    host.schedulePostCallFollowup(call, { midReply: false, pending: false, now: Date.now() });
    assert.ok(await waitFor(() => host.state.dialogues.length >= before + 1));
    const added = host.state.dialogues.slice(before); assert.equal(added.length, 1); assert.equal(added[0].role, 'assistant'); assert.ok(added[0].text.includes('还没说完')); assert.equal(added[0].sessionId, 's-f'); assert.equal(added[0].model.model, 'm');
    assert.ok(await waitFor(() => host.postCallFollowup === null));
    autoConsume = false; const count = followups.length;
    agent.inbox.nextTurn.push({ id: 'u-pending', role: 'user', content: [{ type: 'text', text: '等等' }], source: { kind: 'user' } });
    host.schedulePostCallFollowup(call, { midReply: false, pending: false, now: Date.now() });
    assert.ok(await waitFor(() => host.postCallFollowup === null));
    assert.equal(followups.length, count, 'a pending user message prevents the follow-up');
    agent.inbox.nextTurn = [];
    streamGate = true; decision = '{"send":true}'; const callsBefore = llmCalls;
    host.schedulePostCallFollowup(call, { midReply: false, pending: false, now: Date.now() });
    assert.ok(await waitFor(() => llmCalls === callsBefore + 1));
    const gateSignal = llmOptions[llmOptions.length - 1].signal; assert.ok(gateSignal);
    host.onModeSessionEvent(session, { type: 'user/message', time: Date.now(), data: { id: 'user-2', role: 'user', content: [{ type: 'text', text: '你在吗' }], source: { kind: 'user' } } });
    assert.ok(gateSignal.aborted, 'the decision request is aborted when the user writes first');
    await new Promise(resolve => setTimeout(resolve, 60));
    assert.equal(followups.length, count, 'no follow-up is sent after cancellation');
    streamGate = false; const beforeDispose = followups.length;
    host.schedulePostCallFollowup(call, { midReply: false, pending: false, now: Date.now() });
    assert.ok(await waitFor(() => followups.length === beforeDispose + 1));
    const pendingId = followups[followups.length - 1].id;
    host.dispose(); assert.equal(host.postCallFollowup, null); assert.ok(removed.includes(pendingId), 'dispose removes a queued follow-up');
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});


test('update check picks the fastest healthy registry and update runs as a background job', async () => {
  const dir = await makeDir(); const updates = []; const listCalls = []; let probeMode = 'same';
  const jsonResponse = (data, ok = true, status = 200) => ({ ok, status, json: async () => data });
  const fetchImpl = async (url) => {
    if (url.startsWith('https://registry.npmjs.org/')) {
      await new Promise(resolve => setTimeout(resolve, probeMode === 'lag' ? 5 : 40));
      return jsonResponse({ version: probeMode === 'lag' ? '0.2.1' : '0.2.0' });
    }
    if (url.startsWith('https://registry.npmmirror.com/')) {
      await new Promise(resolve => setTimeout(resolve, probeMode === 'lag' ? 30 : 5));
      return jsonResponse({ version: '0.2.0' });
    }
    if (url.includes('api.github.com')) return jsonResponse({}, false, 404);
    throw new Error('unexpected fetch ' + url);
  };
  const pluginManager = {
    registries: async () => ({ registry: null, fallbackRegistries: ['https://registry.npmmirror.com/'], resolved: 'https://registry.npmjs.org/' }),
    listVersions: async (name, options) => { listCalls.push(options || {}); return { status: 'listed', installed: '0.1.0', registry: (options && options.registry) || 'https://registry.npmjs.org/', versions: [{ version: '0.1.0' }, { version: '0.2.0' }] }; },
    updateBundle: async (name, version, options) => { updates.push({ name, version, options }); return { from: '0.1.0', to: version, step: 'install', result: { ok: true } }; },
  };
  const ctx = { get: (name) => name === 'pluginManager' ? pluginManager : undefined };
  const host = new VoiceCallHost(ctx, { dataDir: dir, disableScheduler: true, fetchImpl, updateProbeTimeoutMs: 250, updateCheckTimeoutMs: 500 });
  try {
    await host.ready;
    const packageVersion = JSON.parse(await fs.readFile(path.join(process.cwd(), 'package.json'), 'utf8')).version;
    probeMode = 'same';
    const chosen = await host.selectUpdateRegistry(['https://registry.npmjs.org/', 'https://registry.npmmirror.com/'], { timeoutMs: 250 });
    assert.equal(chosen.registry, 'https://registry.npmmirror.com/', 'the faster healthy registry wins when versions match');
    probeMode = 'lag';
    const lagged = await host.selectUpdateRegistry(['https://registry.npmjs.org/', 'https://registry.npmmirror.com/'], { timeoutMs: 250 });
    assert.equal(lagged.registry, 'https://registry.npmjs.org/', 'a registry carrying a newer version wins even when the mirror is faster');
    assert.equal(lagged.latest, '0.2.1');
    probeMode = 'same';
    const checked = await host.dispatch('update.check', {});
    assert.equal(checked.current, packageVersion); assert.equal(checked.latest, '0.2.0'); assert.equal(checked.updateAvailable, true); assert.equal(checked.updatable, true); assert.equal(checked.source, 'dsh');
    assert.equal(checked.registry, 'https://registry.npmmirror.com/');
    assert.equal(listCalls[listCalls.length - 1].registry, 'https://registry.npmmirror.com/', 'DSH checks versions against the probed registry');
    const current = await host.dispatch('update.current', {});
    assert.equal(current.version, packageVersion);
    const startedAt = Date.now();
    const applied = await host.dispatch('update.apply', { version: '0.2.0' });
    assert.equal(applied.accepted, true); assert.ok(applied.job && applied.job.phase, 'dispatch returns immediately with a job');
    assert.ok(Date.now() - startedAt < 300, 'update.apply does not wait for the install');
    await host.updateJobPromise;
    const status = await host.dispatch('update.status', {});
    assert.equal(status.job.phase, 'success'); assert.equal(status.job.active, false); assert.equal(status.job.installed, '0.2.0');
    assert.equal(updates.length, 1); assert.equal(updates[0].version, '0.2.0');
    assert.equal(updates[0].options.registry, 'https://registry.npmmirror.com/');
    assert.match(updates[0].options.requestId, /^[0-9a-f-]{36}$/);
    pluginManager.updateBundle = async (name, version, options) => { updates.push({ name, version, options }); return { from: '0.1.0', to: version, step: 'install', result: { application: 'failed', error: { code: 'operation-error', diagnostic: 'registry exploded' } }, restore: { application: 'applied' } }; };
    const failedDispatch = await host.dispatch('update.apply', { version: '0.2.0' });
    assert.equal(failedDispatch.accepted, true);
    await host.updateJobPromise;
    const failedStatus = await host.dispatch('update.status', {});
    assert.equal(failedStatus.job.phase, 'failure'); assert.match(failedStatus.job.error, /registry exploded/); assert.match(failedStatus.job.error, /请手动下载/); assert.match(failedStatus.job.error, /已恢复旧版本/);
    assert.equal(failedStatus.job.errorCode, 'UPDATE_FAILED');
    assert.equal(failedStatus.job.registry, 'https://registry.npmmirror.com/');
    pluginManager.updateBundle = async () => ({ from: packageVersion, to: '0.2.0', step: 'remove', result: { application: 'failed', error: { message: 'remove failed' } } });
    await host.dispatch('update.apply', { version: '0.2.0' }); await host.updateJobPromise;
    assert.match((await host.dispatch('update.status', {})).job.error, /remove failed/);
    pluginManager.updateBundle = async () => { throw new Error('network down'); };
    await host.dispatch('update.apply', { version: '0.2.0' }); await host.updateJobPromise;
    const thrown = (await host.dispatch('update.status', {})).job;
    assert.equal(thrown.phase, 'failure'); assert.match(thrown.error, /network down/);
    host.options.fetchImpl = async () => { throw new Error('offline'); };
    pluginManager.listVersions = async (name, options) => { listCalls.push(options || {}); return { status: 'listed', installed: '0.1.0', registry: 'https://registry.npmjs.org/', versions: [{ version: '0.1.0' }, { version: '0.2.0' }] }; };
    const fallback = await host.dispatch('update.check', {});
    assert.equal(fallback.updatable, true); assert.equal(fallback.latest, '0.2.0');
    assert.equal(listCalls[listCalls.length - 1].registry, undefined, 'no registry is forced when every probe fails');
    pluginManager.listVersions = async () => ({ status: 'refused', problem: 'not-updatable', reason: '本地安装' });
    host.options.fetchImpl = fetchImpl;
    const local = await host.dispatch('update.check', {});
    assert.equal(local.updatable, false); assert.match(local.reason, /本地|插件市场|非/);
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});

test('an interrupted update job is restored from disk and confirmed after the plugin reloads', async () => {
  const dir = await makeDir();
  const stateFile = path.join(dir, 'update-state.json');
  await fs.writeFile(stateFile, JSON.stringify({ id: 'upd-restore', target: '0.2.0', requestId: 'req-restore', registry: 'https://registry.npmmirror.com/', startedAt: Date.now() }), 'utf8');
  let waited = '';
  const pluginManager = { waitForInstall: async (requestId) => { waited = requestId; await new Promise(resolve => setTimeout(resolve, 25)); return null; } };
  const host = new VoiceCallHost({ get: (name) => name === 'pluginManager' ? pluginManager : undefined }, { dataDir: dir, disableScheduler: true });
  try {
    await host.ready;
    host.currentVersion = async () => '0.2.0';
    const status = await host.updateStatus();
    assert.equal(status.job.phase, 'confirming'); assert.equal(status.job.target, '0.2.0'); assert.equal(status.job.registry, 'https://registry.npmmirror.com/');
    await host.updateJobPromise;
    const done = await host.updateStatus();
    assert.equal(done.job.phase, 'success'); assert.equal(done.job.installed, '0.2.0'); assert.equal(waited, 'req-restore');
    await assert.rejects(() => fs.access(stateFile), 'persisted update state is cleared once confirmed');
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
  const dir2 = await makeDir();
  const stateFile2 = path.join(dir2, 'update-state.json');
  await fs.writeFile(stateFile2, JSON.stringify({ id: 'upd-restore-fail', target: '9.9.9', requestId: 'req-restore-fail', registry: '', startedAt: Date.now() }), 'utf8');
  const host2 = new VoiceCallHost({ get: (name) => name === 'pluginManager' ? { waitForInstall: async () => null } : undefined }, { dataDir: dir2, disableScheduler: true });
  try {
    await host2.ready;
    await host2.updateStatus();
    await host2.updateJobPromise;
    const failed = await host2.updateStatus();
    assert.equal(failed.job.phase, 'failure'); assert.match(failed.job.error, /旧版本仍在使用/);
  } finally { host2.dispose(); await fs.rm(dir2, { recursive: true, force: true }); }
});

test('update.apply reports an unavailable plugin manager cleanly', async () => {
  const dir = await makeDir(); const host = new VoiceCallHost({}, { dataDir: dir, disableScheduler: true });
  try {
    await host.ready;
    await assert.rejects(() => host.dispatch('update.apply', { version: '0.2.0' }), error => error.code === 'UPDATE_UNAVAILABLE');
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});


test('bundled Live2D model resolves without user configuration', async () => {
  const dir = await makeDir(); const host = new VoiceCallHost({}, { dataDir: dir, disableScheduler: true });
  try {
    await host.ready;
    const status = await host.live2d.status();
    assert.equal(status.available, true, status.error || 'bundled model should load');
    assert.equal(status.modelDir, path.resolve('assets', 'live2d', 'dafeiyu'));
    assert.equal(status.textures, 5);
    const stage = await host.live2d.stageAssets();
    assert.ok(stage.expressions.blush && stage.expressions.squeeze_eyes);
    assert.ok(stage.motions.Ambient && stage.motions.Ambient.length === 1);
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});

test('call LLM requests dedupe superseded prompts and batch-trim only past 200 messages', async () => {
  const dir = await makeDir(); const captured = []; let nextCalls = 0;
  const ctx = {
    on: () => () => {},
    llm: { stream: async function* (options) { captured.push(options); yield { type: 'text-delta', text: 'ok' }; yield { type: 'finish', reason: { kind: 'stop' } }; } },
  };
  const host = new VoiceCallHost(ctx, { dataDir: dir, disableScheduler: true });
  const notice = 'From this point onward, the following complete system prompt replaces all earlier system-prompt sections.';
  try {
    await host.ready; host.activeCall = { id: 'call-1', sessionId: 's1', status: 'active' };
    const messages = [
      { role: 'system', content: [{ type: 'text', text: notice + ' OLD SYSTEM' }] },
      { role: 'user', content: [{ type: 'text', text: 'LIVE VOICE CALL — CALL RULES' }] },
      { role: 'system', content: [{ type: 'text', text: notice + ' NEW SYSTEM' }] },
      { role: 'developer', content: [{ type: 'text', text: 'DEVELOPER INSTRUCTIONS' }] },
      { role: 'system', content: [{ type: 'text', text: 'OTHER SYSTEM NOTE' }] },
    ];
    for (let i = 1; i <= 70; i++) messages.push({ role: i % 2 ? 'user' : 'assistant', content: [{ type: 'text', text: 'm' + i }] });
    const options = { sessionId: 's1', system: 'ORIGINAL SYSTEM PROMPT', maxTokens: 4321, messages };
    const chunks = []; for await (const chunk of host.handleCallLlmStream(options, () => { nextCalls++; return 'passthrough'; })) chunks.push(chunk);
    assert.equal(nextCalls, 0); assert.equal(captured.length, 1);
    assert.equal(host.activeCall.generation.llmChars, 2, 'actual streamed LLM characters are counted');
    const slim = captured[0]; assert.equal(slim.system, 'ORIGINAL SYSTEM PROMPT'); assert.equal(slim.maxTokens, 4321);
    const systems = slim.messages.filter(item => item.role === 'system').map(item => item.content[0].text);
    assert.deepEqual(systems, [notice + ' NEW SYSTEM', 'OTHER SYSTEM NOTE'], 'only the latest complete replacement prompt survives');
    assert.ok(slim.messages.some(item => item.role === 'developer' && item.content[0].text === 'DEVELOPER INSTRUCTIONS'), 'developer instructions are preserved');
    const nonSystem = slim.messages.filter(item => item.role !== 'system' && item.role !== 'developer');
    assert.equal(nonSystem.length, 71, 'short calls keep the call rule and complete conversation for stable prompt caching');
    assert.match(nonSystem[0].content[0].text, /LIVE VOICE CALL/); assert.equal(nonSystem[nonSystem.length - 1].content[0].text, 'm70');
    assert.equal(host.handleCallLlmStream(slim, () => 'passthrough'), 'passthrough', 'the slim request is not trimmed again recursively');
    assert.equal(host.handleCallLlmStream({ sessionId: 'other-session', messages }, () => 'passthrough'), 'passthrough');
    assert.equal(host.handleCallLlmStream({ sessionId: 's1', messages: [{ role: 'user', content: '普通对话' }] }, () => 'passthrough'), 'passthrough');
    // Past the hard limit, trim once to 140 messages and keep the live call rule.
    const longMessages = [
      { role: 'system', content: [{ type: 'text', text: notice + ' LONG SYSTEM' }] },
      { role: 'user', content: [{ type: 'text', text: 'LIVE VOICE CALL — CALL RULES' }] },
    ];
    for (let i = 1; i <= 230; i++) longMessages.push({ role: i % 2 ? 'user' : 'assistant', content: [{ type: 'text', text: 'x' + i }] });
    captured.length = 0;
    for await (const chunk of host.handleCallLlmStream({ sessionId: 's1', messages: longMessages }, () => 'passthrough')) { /* drain */ }
    const trimmed = captured[0].messages; const kept = trimmed.filter(item => item.role !== 'system' && item.role !== 'developer');
    assert.equal(kept.length, 140, 'a long call is batch-trimmed once instead of sliding every turn');
    assert.match(kept[0].content[0].text, /LIVE VOICE CALL/);
    assert.equal(kept[1].content[0].text, 'x92'); assert.equal(kept[kept.length - 1].content[0].text, 'x230');
    assert.ok(!kept.some(item => item.content[0].text === 'x1'));
  } finally { await fs.rm(dir, { recursive: true, force: true }); }
});

test('call system prompt stays frozen while memory updates, then returns to live memory', async () => {
  const dir = await makeDir(); const host = new VoiceCallHost({}, { dataDir: dir, disableScheduler: true });
  try {
    await host.ready;
    const agent = { id: 'agent-1', status: 'idle', model: { current: () => ({ provider: 'p', model: 'm' }) } };
    const initial = host.buildCompanionPrompt(agent);
    host.activeCall = { id: 'c1', sessionId: 'agent-1', status: 'active', frozenPrompt: initial };
    assert.equal(host.companionPromptFor(agent), initial);
    const live = '用户刚记住的新事实';
    host.memoryCache = { path: host.state.settings.memoryPath, content: live, exists: true };
    assert.equal(host.companionPromptFor(agent), initial, 'memory changes do not alter the in-call system prompt');
    host.activeCall = null;
    assert.notEqual(host.companionPromptFor(agent), initial, 'after the call the next prompt sees the updated memory');
    assert.ok(host.companionPromptFor(agent).includes('用户刚记住的新事实'));
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});

test('spoken replies stay complete and legacy stage markers are stripped from streams', async () => {
  const dir = await makeDir(); const host = new VoiceCallHost({}, { dataDir: dir, disableScheduler: true });
  try {
    await host.ready;
    const marker = "[wvc-stage]: <> '{\"emotion\":\"happy\",\"intensity\":0.6,\"face\":\"auto\",\"idle\":\"relax\"}'";
    const longSpoken = '第一，第二，第三，第四，第五，第六。';
    const reply = await host.finalizeSpokenReply({ model: { provider: 'p', model: 'm' } }, longSpoken + '\n' + marker);
    assert.equal(reply.speech, longSpoken, 'long spoken replies are never truncated; only the legacy marker is stripped');
    assert.equal(reply.stage.source, 'model'); assert.equal(reply.stage.emotion, 'happy');
    const plain = await host.finalizeSpokenReply({ model: { provider: 'p', model: 'm' } }, longSpoken);
    assert.equal(plain.speech, longSpoken, 'plain long replies are preserved verbatim'); assert.equal(plain.stage.source, 'infer');
    const fullText = longSpoken + '\n' + marker;
    const chunks = [
      { type: 'text-delta', index: 0, text: '第一，第二，' },
      { type: 'text-delta', index: 0, text: '第三，第四，第五，第六。\n[' },
      { type: 'text-delta', index: 0, text: 'wvc-sta' },
      { type: 'text-delta', index: 0, text: 'ge]: <> \'{\"emotion\":\"happy\",' },
      { type: 'text-delta', index: 0, text: '"intensity":0.6}\'' },
      { type: 'block-end', index: 0, block: { type: 'text', text: fullText } },
      { type: 'block-end', index: 1, block: { type: 'tool-call', id: 'c1', name: 'list_dir', arguments: '{}' } },
      { type: 'finish', reason: { kind: 'stop' } },
    ];
    const source = (async function* () { for (const chunk of chunks) yield chunk; })();
    const out = []; for await (const chunk of host.filterStageMarkerStream(source)) out.push(chunk);
    const expected = longSpoken + '\n';
    const streamed = out.filter(chunk => chunk.type === 'text-delta').map(chunk => chunk.text).join('');
    assert.equal(streamed, expected, 'the marker is stripped across chunks without leaking a prefix');
    assert.ok(!streamed.includes('wvc-stage'));
    const textEnd = out.find(chunk => chunk.type === 'block-end' && chunk.block.type === 'text');
    assert.equal(textEnd.block.text, expected, 'the persisted text block matches the streamed text');
    assert.ok(out.some(chunk => chunk.type === 'block-end' && chunk.block.type === 'tool-call' && chunk.block.name === 'list_dir'), 'tool-call blocks pass through untouched');
    assert.ok(out.some(chunk => chunk.type === 'finish'));
    const sentinel = { passthrough: true };
    assert.equal(host.handleStageMarkerStream({ messages: [{ role: 'user', content: '普通对话' }] }, () => sentinel), sentinel, 'non-whale requests are untouched');
    assert.equal(host.handleStageMarkerStream({ purpose: 'compaction', system: 'WHALE VOICE CALL — STABLE IDENTITY', messages: [{ role: 'user', content: [{ type: 'text', text: 'Create a handoff summary' }] }] }, () => sentinel), sentinel, 'auxiliary requests such as compaction are untouched');
    const wrapped = host.handleStageMarkerStream({ messages: [{ role: 'system', content: [{ type: 'text', text: 'WHALE VOICE CALL — WHO YOU ARE' }] }] }, () => (async function* () { yield { type: 'text-delta', index: 0, text: '你好。\n<!-- wvc-stage {"emotion":"shy"} -->\n再见' }; yield { type: 'finish', reason: { kind: 'stop' } }; })());
    const got = []; for await (const chunk of wrapped) got.push(chunk);
    assert.equal(got.filter(chunk => chunk.type === 'text-delta').map(chunk => chunk.text).join(''), '你好。\n\n再见', 'legacy HTML stage comments are stripped too');
    const systemOnly = host.handleStageMarkerStream({ system: 'WHALE VOICE CALL — STABLE IDENTITY', messages: [] }, () => (async function* () { yield { type: 'text-delta', index: 0, text: '甲，乙，丙，丁，戊。' }; yield { type: 'finish', reason: { kind: 'stop' } }; })());
    const newSystemOnly = host.handleStageMarkerStream({ system: 'WHALE VOICE CALL — WHO YOU ARE', messages: [] }, () => (async function* () { yield { type: 'text-delta', index: 0, text: '新标题也正常。' }; yield { type: 'finish', reason: { kind: 'stop' } }; })());
    const newSysGot = []; for await (const chunk of newSystemOnly) newSysGot.push(chunk);
    assert.equal(newSysGot.filter(chunk => chunk.type === 'text-delta').map(chunk => chunk.text).join(''), '新标题也正常。', 'the new self-identity heading is also recognized as whale mode');
    const sysGot = []; for await (const chunk of systemOnly) sysGot.push(chunk);
    assert.equal(sysGot.filter(chunk => chunk.type === 'text-delta').map(chunk => chunk.text).join(''), '甲，乙，丙，丁，戊。', 'normal long text is not shortened');
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});

test('memory consolidation archives raw details, writes day/month summaries and updates core memory', async () => {
  const dir = await makeDir(); let dailyCalls = 0, monthlyCalls = 0;
  const ctx = {
    agentDefaultModel: { currentSelection: () => ({ provider: 'p', model: 'm' }) },
    llm: { stream: async function* (options) {
      const prompt = options.messages[0].content[0].text; let reply;
      if (prompt.includes('one closed day')) { dailyCalls++; reply = JSON.stringify({ summary: dailyCalls === 1 ? '她今天想起了青苹果。' : '她今天早早睡下了。', core: dailyCalls === 1 ? { add: ['用户喜欢安宁的早晨'], replace: [{ from: '用户住在杭州', to: '用户搬到了苏州' }], remove: [] } : { add: [], replace: [], remove: [] } }); }
      else if (prompt.includes('one closed month')) { monthlyCalls++; reply = JSON.stringify({ summary: '这个月她认识了新朋友。' }); }
      else reply = '{}';
      yield { type: 'text-delta', text: reply }; yield { type: 'finish', reason: { kind: 'stop' } };
    } },
  };
  const host = new VoiceCallHost(ctx, { dataDir: dir, disableScheduler: true });
  try {
    await host.ready;
    const file = host.state.settings.memoryPath;
    let text = mergeAutoEntries(defaultMemoryTemplate(), ['用户喜欢青苹果', '用户住在杭州'], '2026-12-30 10:15:30').content;
    text = mergeCoreUpdates(text, { add: ['用户住在杭州'], replace: [], remove: [] }, '2026-12-30').content;
    text = mergeAutoEntries(text, ['用户今天早睡'], '2026-12-31 22:10:05').content;
    await fs.writeFile(file, text, 'utf8'); await host.refreshMemoryCache();
    const result = await host.consolidateMemory(Date.parse('2027-01-01T00:30:00+08:00'));
    assert.equal(result.daily, 2); assert.equal(result.monthly, 1);
    const after = await fs.readFile(file, 'utf8');
    const tiers = extractMemoryTiers(after);
    assert.equal(tiers.details.length, 0); assert.equal(tiers.daily.length, 0);
    assert.ok(tiers.monthly.some(entry => entry.stamp === '2026-12' && entry.text.includes('认识了新朋友')));
    assert.ok(tiers.core.some(entry => entry.text === '用户搬到了苏州')); assert.ok(tiers.core.some(entry => entry.text === '用户喜欢安宁的早晨'));
    assert.ok(after.includes('手写记忆'));
    assert.ok(!after.includes('[2026-12-30 10:15:30]'), 'closed-day details are removed from prompt memory');
    const archive = await fs.readFile(path.join(path.dirname(file), 'memory-archive', '2026-12-30.md'), 'utf8');
    assert.ok(archive.includes('用户喜欢青苹果') && archive.includes('[2026-12-30 10:15:30]'));
    assert.equal(dailyCalls, 2); assert.equal(monthlyCalls, 1);
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});

test('progress frame data is served as static JSON for the code-drawn bar', async () => {
  const dir = await makeDir(); const host = new VoiceCallHost({}, { dataDir: dir, disableScheduler: true });
  try {
    await host.ready;
    const res = { status: 0, headers: null, body: null, writeHead(status, headers) { this.status = status; this.headers = headers; }, end(data) { this.body = Buffer.isBuffer(data) ? data : Buffer.from(data || ''); } };
    await host.handle({ method: 'GET', url: '/whale-voice-call/api/progress-frames.json' }, res);
    assert.equal(res.status, 200); assert.match(res.headers['content-type'], /application\/json/);
    const parsed = JSON.parse(res.body.toString('utf8')); assert.equal(parsed.frames.length, 384);
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});

test('LAN address selection prefers physical Wi-Fi/Ethernet names on Linux and macOS', async () => {
  const dir = await makeDir(); const host = new VoiceCallHost({}, { dataDir: dir, disableScheduler: true });
  const original = os.networkInterfaces;
  try {
    await host.ready;
    os.networkInterfaces = () => ({
      docker0: [{ family: 'IPv4', internal: false, address: '172.17.0.1' }],
      utun3: [{ family: 'IPv4', internal: false, address: '10.8.0.2' }],
      wlp2s0: [{ family: 'IPv4', internal: false, address: '10.0.0.5' }],
      en0: [{ family: 'IPv4', internal: false, address: '192.168.1.25' }],
      lo0: [{ family: 'IPv4', internal: true, address: '127.0.0.1' }],
    });
    assert.equal(host.phoneLanIp(), '192.168.1.25');
    os.networkInterfaces = () => ({
      docker0: [{ family: 'IPv4', internal: false, address: '172.17.0.1' }],
      tailscale0: [{ family: 'IPv4', internal: false, address: '100.64.0.2' }],
      eth0: [{ family: 'IPv4', internal: false, address: '10.0.0.8' }],
    });
    assert.equal(host.phoneLanIp(), '10.0.0.8');
  } finally { os.networkInterfaces = original; host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});

test('phone access indicator detects dsh-pocket and can install the latest release', async () => {
  const dirs = []; const mk = async () => { const d = await makeDir(); dirs.push(d); return d; };
  const hosts = [];
  try {
    const data = await mk(); const profileMissing = await mk();
    const host = new VoiceCallHost({}, { dataDir: data, profileDir: profileMissing, dshHome: await mk(), disableScheduler: true }); hosts.push(host);
    await host.ready;
    assert.equal(host.phoneAccessStatus().installed, false);
    assert.equal(host.phoneAccessStatus().port, 3081);
    assert.match(host.phoneAccessStatus().downloadUrl, /shaobeichen\/dsh-pocket\/releases\/latest/);
    const boot = await host.bootstrap({ includeSessions: false });
    assert.equal(boot.phoneAccess.installed, false);
    const fallback = await host.installPhoneAccess();
    assert.equal(fallback.fallbackUrl, host.phoneAccessStatus().downloadUrl);
    const profileInstalled = await mk();
    await fs.mkdir(path.join(profileInstalled, 'node_modules', 'dsh-pocket'), { recursive: true });
    await fs.writeFile(path.join(profileInstalled, 'node_modules', 'dsh-pocket', 'package.json'), JSON.stringify({ name: 'dsh-pocket', version: '2.16.3' }));
    const dshHome = await mk();
    await fs.mkdir(path.join(dshHome, 'dsh-pocket'), { recursive: true });
    await fs.writeFile(path.join(dshHome, 'dsh-pocket', 'settings.json'), JSON.stringify({ proxyPort: 3082 }));
    const installedHost = new VoiceCallHost({}, { dataDir: await mk(), profileDir: profileInstalled, dshHome, disableScheduler: true }); hosts.push(installedHost);
    installedHost.phoneLanIp = () => '192.168.1.20';
    await installedHost.ready;
    assert.deepEqual(installedHost.phoneAccessStatus(), { installed: true, version: '2.16.3', downloadUrl: 'https://github.com/shaobeichen/dsh-pocket/releases/latest', httpsUrl: '', lanUrl: 'http://192.168.1.20:3082', port: 3082, lanEnabled: true, lanAuthEnabled: true, tunnelMode: 'quick', tunnelHostname: '', publicEnabled: false, publicUrl: '' });
    await fs.writeFile(path.join(dshHome, 'dsh-pocket', 'settings.json'), JSON.stringify({ proxyPort: 3082, lanEnabled: false, tunnelMode: 'named', tunnelHostname: 'pocket.example.com' }));
    await fs.writeFile(path.join(dshHome, 'dsh-pocket', 'tunnel-auto.json'), JSON.stringify({ at: Date.now() }));
    const restricted = installedHost.phoneAccessStatus();
    assert.equal(restricted.lanEnabled, false); assert.equal(restricted.publicEnabled, true); assert.equal(restricted.publicUrl, 'https://pocket.example.com'); assert.equal(restricted.tunnelMode, 'named');
    const statusEndpoint = await installedHost.dispatch('phoneAccess.status', {});
    assert.equal(statusEndpoint.installed, true); assert.equal(statusEndpoint.publicUrl, 'https://pocket.example.com');
    const profileInstall = await mk(); let installedSpec = '';
    const pm = { installBundle: async (spec, options) => { installedSpec = spec; assert.equal(options.enabled, true); await fs.mkdir(path.join(profileInstall, 'node_modules', 'dsh-pocket'), { recursive: true }); await fs.writeFile(path.join(profileInstall, 'node_modules', 'dsh-pocket', 'package.json'), JSON.stringify({ name: 'dsh-pocket', version: '2.16.3' })); return { application: 'applied' }; } };
    const installHost = new VoiceCallHost({ get: (name) => name === 'pluginManager' ? pm : undefined }, { dataDir: await mk(), profileDir: profileInstall, dshHome: await mk(), disableScheduler: true }); hosts.push(installHost);
    await installHost.ready;
    const result = await installHost.installPhoneAccess();
    assert.equal(installedSpec, 'dsh-pocket@latest');
    assert.equal(result.installed, true); assert.equal(result.restartRequired, false);
  } finally { for (const host of hosts) host.dispose(); for (const dir of dirs) await fs.rm(dir, { recursive: true, force: true }).catch(() => {}); }
});

test('chat optimization detects dsh-purge, gates the warning text, picks a fast mirror and verifies SHA-256', async () => {
  const dirs = []; const mk = async () => { const d = await makeDir(); dirs.push(d); return d; };
  const hostList = [];
  try {
    const dataDir = await mk(); const profileDir = await mk(); const dshHome = await mk();
    const bytes = Buffer.from('fake dsh-purge release tarball bytes');
    const digestHex = createHash('sha256').update(bytes).digest('hex');
    const corrupt = Buffer.concat([bytes, Buffer.from('tampered')]);
    const official = 'https://github.com/kingcharleslzy-ai/dsh-purge/releases/download/v1.9.11/dsh-purge-community-1.9.11.tgz';
    const release = { tag_name: 'v1.9.11', assets: [{ name: 'dsh-purge-community-1.9.11.tgz', size: bytes.length, digest: 'sha256:' + digestHex, browser_download_url: official, url: 'https://api.github.com/repos/kingcharleslzy-ai/dsh-purge/releases/assets/1' }] };
    const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
    const headRes = len => ({ ok: true, status: 200, headers: { get: name => String(name).toLowerCase() === 'content-length' ? String(len) : null } });
    const bytesRes = buf => ({ ok: true, status: 200, arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) });
    const downloadUrls = [];
    const fetchImpl = async (url, init = {}) => {
      const method = String(init.method || 'GET').toUpperCase();
      if (url === 'https://api.github.com/repos/kingcharleslzy-ai/dsh-purge/releases/latest') return { ok: true, status: 200, json: async () => release };
      if (url.includes('/whale-voice-call/latest')) { await delay(url.startsWith('https://registry.npmmirror.com/') ? 10 : 90); return { ok: true, status: 200, json: async () => ({ version: '0.1.6' }) }; }
      if (method === 'HEAD') {
        if (url === official) { await delay(140); return headRes(bytes.length); }
        if (url === 'https://gh-proxy.com/' + official) { await delay(10); return headRes(bytes.length); }
        if (url === 'https://ghproxy.net/' + official) { await delay(60); return headRes(bytes.length); }
        if (url === 'https://ghfast.top/' + official) throw new Error('blocked');
        if (url === 'https://api.github.com/repos/kingcharleslzy-ai/dsh-purge/releases/assets/1') { await delay(160); return headRes(bytes.length); }
        throw new Error('unexpected HEAD ' + url);
      }
      downloadUrls.push(url);
      if (url === 'https://gh-proxy.com/' + official) return bytesRes(corrupt);
      if (url === 'https://ghproxy.net/' + official || url === official || url === 'https://api.github.com/repos/kingcharleslzy-ai/dsh-purge/releases/assets/1') return bytesRes(bytes);
      throw new Error('unexpected GET ' + url);
    };
    let installedSpec = ''; let installedOptions = null;
    const pm = { installBundle: async (spec, options) => { installedSpec = spec; installedOptions = options; await fs.mkdir(path.join(profileDir, 'node_modules', 'dsh-purge-community'), { recursive: true }); await fs.writeFile(path.join(profileDir, 'node_modules', 'dsh-purge-community', 'package.json'), JSON.stringify({ name: 'dsh-purge-community', version: '1.9.11' })); return { application: 'applied' }; } };
    const host = new VoiceCallHost({ get: name => name === 'pluginManager' ? pm : undefined }, { dataDir, profileDir, dshHome, disableScheduler: true, fetchImpl, updateProbeTimeoutMs: 200 }); hostList.push(host);
    await host.ready;
    assert.equal(host.chatOptimizeStatus().installed, false); assert.equal(host.chatOptimizeStatus().job, null);
    await assert.rejects(() => host.dispatch('chatOptimize.install', { confirmText: '我清楚我在做什么？' }), error => error.code === 'PURGE_CONFIRM_REQUIRED');
    const started = await host.dispatch('chatOptimize.install', { confirmText: '我清楚我在做什么' });
    assert.equal(started.accepted, true); assert.ok(started.job && started.job.phase === 'resolving');
    await host.purgeJobPromise;
    const status = await host.dispatch('chatOptimize.status', {});
    assert.equal(status.installed, true); assert.equal(status.version, '1.9.11'); assert.equal(status.job.phase, 'success');
    assert.equal(status.job.source, 'mirror'); assert.equal(status.job.version, '1.9.11');
    assert.equal(host.purgeJob.digestVerified, true, 'the release digest must verify before installing');
    assert.ok(downloadUrls[0].startsWith('https://gh-proxy.com/' + official), 'fastest mirror is tried first');
    assert.ok(downloadUrls.some(url => url.startsWith('https://ghproxy.net/' + official)), 'a checksum mismatch falls through to the next healthy mirror');
    assert.ok(installedSpec.endsWith('dsh-purge-community-1.9.11.tgz')); assert.equal(installedOptions.enabled, true);
    assert.ok(installedOptions.registry === 'https://registry.npmmirror.com/', 'the faster npm registry is passed for dependency installation');
    await assert.rejects(() => fs.access(path.join(dataDir, 'downloads', 'dsh-purge-community-1.9.11.tgz')), 'the downloaded tarball is cleaned up after install');
    const again = await host.dispatch('chatOptimize.install', { confirmText: '我清楚我在做什么' });
    assert.equal(again.alreadyInstalled, true);
  } finally { for (const host of hostList) host.dispose(); for (const dir of dirs) await fs.rm(dir, { recursive: true, force: true }).catch(() => {}); }
});

test('workspace listing supports both early workspace.path and newer environments', async () => {
  const dir = await makeDir();
  let registry = { list: () => [{ id: 'w-old', title: '旧工作区', path: '/legacy/project' }] };
  const host = new VoiceCallHost({ get: (name) => name === 'workspaceRegistry' ? registry : undefined }, { dataDir: dir, disableScheduler: true });
  try {
    await host.ready;
    assert.deepEqual(await host.workspacesList(), { items: [{ id: 'w-old', title: '旧工作区', path: '/legacy/project' }] });
    registry = { list: () => [{ id: 'w-new', title: '新工作区', defaultEnvironmentId: 'env-1' }], environments: { mainDirectory: (id) => id === 'env-1' ? '/modern/project' : '' } };
    assert.deepEqual(await host.workspacesList(), { items: [{ id: 'w-new', title: '新工作区', path: '/modern/project' }] });
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});

test('local HTTPS certificate is generated in pure Node, reuses valid files and verifies an IP SAN', async () => {
  const dir = await makeDir(); const host = new VoiceCallHost({}, { dataDir: dir, disableScheduler: true });
  try {
    await host.ready;
    const first = await host.ensurePhoneCertificate('127.0.0.1');
    assert.equal(path.basename(first.keyFile), 'phone-access-https.key');
    assert.equal(path.basename(first.certFile), 'phone-access-https.crt');
    const certPem = await fs.readFile(first.certFile, 'utf8');
    const keyPem = await fs.readFile(first.keyFile, 'utf8');
    const x509 = new X509Certificate(certPem);
    assert.equal(x509.checkIP('127.0.0.1'), '127.0.0.1');
    assert.equal(x509.checkIP('127.0.0.2'), undefined);
    assert.equal(x509.verify(x509.publicKey), true);
    assert.equal(x509.checkPrivateKey(createPrivateKey(keyPem)), true);
    assert.ok(Date.parse(x509.validTo) > Date.now());
    const meta = JSON.parse(await fs.readFile(path.join(dir, 'phone-access-https.json'), 'utf8'));
    assert.equal(meta.certFile, 'phone-access-https.crt'); assert.equal(meta.passphrase, undefined);
    const reused = await host.ensurePhoneCertificate('127.0.0.1');
    assert.equal(reused.createdAt, first.createdAt);
    assert.equal(await fs.readFile(reused.certFile, 'utf8'), certPem);
    const server = tls.createServer({ key: keyPem, cert: certPem }, socket => socket.end('pong'));
    await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
    try {
      const response = await new Promise((resolve, reject) => {
        const socket = tls.connect({ host: '127.0.0.1', port: server.address().port, ca: certPem }, () => socket.end());
        let data = ''; socket.on('data', chunk => { data += chunk; }); socket.on('end', () => resolve(data)); socket.on('error', reject);
      });
      assert.equal(response, 'pong');
    } finally { await new Promise(resolve => server.close(resolve)); }
    await fs.writeFile(first.certFile, 'broken certificate');
    const repaired = await host.ensurePhoneCertificate('127.0.0.1');
    assert.notEqual(repaired.createdAt, first.createdAt);
    assert.equal(new X509Certificate(await fs.readFile(repaired.certFile, 'utf8')).checkIP('127.0.0.1'), '127.0.0.1');
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});

test('legacy Windows PFX metadata keeps working beside the pure Node certificate path', async () => {
  const dir = await makeDir(); const host = new VoiceCallHost({}, { dataDir: dir, disableScheduler: true });
  try {
    await host.ready;
    const pfxFile = path.join(dir, 'phone-access-https.pfx');
    await fs.writeFile(pfxFile, Buffer.from('legacy-pfx-fixture'));
    await fs.writeFile(path.join(dir, 'phone-access-https.json'), JSON.stringify({ ip: '192.168.1.50', passphrase: 'legacy-secret', createdAt: Date.now() }));
    const cert = await host.ensurePhoneCertificate('192.168.1.50');
    assert.equal(cert.pfxFile, pfxFile); assert.equal(cert.passphrase, 'legacy-secret');
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});

test('phone HTTPS portal proxies TLS traffic to dsh-pocket', async () => {
  const dir = await makeDir(); const profileDir = await makeDir(); const dshHome = await makeDir();
  const upstream = http.createServer((req, res) => { res.writeHead(200, { 'content-type': 'text/plain' }); res.end('pocket:' + req.url); });
  await new Promise((resolve, reject) => { upstream.once('error', reject); upstream.listen(0, '127.0.0.1', resolve); });
  const probe = net.createServer(); await new Promise((resolve, reject) => { probe.once('error', reject); probe.listen(0, '127.0.0.1', resolve); });
  const portalPort = probe.address().port; await new Promise(resolve => probe.close(resolve));
  const host = new VoiceCallHost({}, { dataDir: dir, profileDir, dshHome, pocketPort: upstream.address().port, phoneHttpsPort: portalPort, disableScheduler: true });
  try {
    await fs.mkdir(path.join(profileDir, 'node_modules', 'dsh-pocket'), { recursive: true });
    await fs.writeFile(path.join(profileDir, 'node_modules', 'dsh-pocket', 'package.json'), JSON.stringify({ name: 'dsh-pocket', version: '2.16.3' }));
    await host.ready;
    host.options.enablePhoneHttps = true; host.phoneLanIp = () => '127.0.0.1';
    const url = await host.startPhoneHttpsPortal();
    assert.equal(url, 'https://127.0.0.1:' + portalPort);
    const certPem = await fs.readFile(path.join(dir, 'phone-access-https.crt'), 'utf8');
    const body = await new Promise((resolve, reject) => {
      https.get({ host: '127.0.0.1', port: portalPort, path: '/hello', ca: certPem }, response => { let text = ''; response.setEncoding('utf8'); response.on('data', chunk => { text += chunk; }); response.on('end', () => resolve(text)); }).on('error', reject);
    });
    assert.equal(body, 'pocket:/hello');
  } finally { host.dispose(); await new Promise(resolve => upstream.close(resolve)); await fs.rm(dir, { recursive: true, force: true }); await fs.rm(profileDir, { recursive: true, force: true }); await fs.rm(dshHome, { recursive: true, force: true }); }
});

test('restore mode lists available modes, rebinds a started whale session, unlocks reasoning and resets effort to Max', async () => {
  const dir = await makeDir(); const recorded = new Map([['s-restore', 'whale-voice-call']]);
  const sections = {}; const mounted = []; const appended = []; const disposed = { prompt: 0, guard: 0, restrict: 0, reasoning: 0, listTool: 0 };
  let selection = { provider: 'deepseek-account', model: 'deepseek-flash', reasoningEffort: 'off' }; let selectCalls = 0; let guardFn = null; let preStep = null;
  const agent = {
    id: 's-restore', status: 'idle',
    session: { id: 's-restore', header: { cwd: dir }, append(type, data) { appended.push({ type, data }); if (type === 'agent-preset/selected') recorded.set('s-restore', data.agentPreset); } },
    model: { current: () => ({ ...selection }), select(next) { selection = { ...next }; selectCalls++; } },
    inbox: { nextTurn: [], nextStep: [] },
    ctx: {
      sessionId: 's-restore',
      on(name, fn) { if (name === 'agent/pre-step') { preStep = fn; return () => { disposed.reasoning++; }; } return () => {}; },
      systemPrompt: { section(def) { sections[def.name] = def; return () => { if (sections[def.name] === def) delete sections[def.name]; disposed.prompt++; }; } },
      tools: {
        getRegistration: (name) => ['read', 'web_search', 'web_fetch'].includes(name) ? { name } : undefined,
        restrict: () => () => { disposed.restrict++; },
        guard: (fn) => { guardFn = fn; return () => { disposed.guard++; guardFn = null; }; },
        register: (tool) => { return () => { disposed.listTool++; }; },
      },
    },
  };
  const presets = {
    defaultId: 'ptc',
    list: async () => [
      { id: 'whale-voice-call', name: '鲸语来电' },
      { id: 'standard', name: 'Legacy' },
      { id: 'ptc', order: 2 },
      { id: 'custom-mode', name: 'Other Plugin Mode' },
      { id: 'broken-mode', name: 'Broken', broken: 'missing service' },
    ],
    presetForSession: (session) => recorded.get(session.id) || null,
    composedPreset: (agentCtx) => recorded.get(agentCtx.sessionId) || null,
    select: async () => { const error = new Error('This session has already started'); error.code = 'agent-preset/locked'; throw error; },
    mount: async (agentCtx, id) => { mounted.push({ sessionId: agentCtx.sessionId, id }); return { id }; },
  };
  const ctx = {
    on: () => () => {},
    get: (name) => name === 'agentPresets' ? presets : name === 'llm' ? ctx.llm : undefined,
    agents: { list: () => [agent], get: (id) => id === 's-restore' ? agent : undefined, turnBoundaryOf: () => ({ openTurnStartSeq: null }) },
    sessionController: { resolveAgent: async (id) => id === 's-restore' ? { agent } : { error: new Error('not found') } },
    llm: { resolveModelInfo: async (provider, model) => ({ provider, model, reasoning: { efforts: [{ id: 'off' }, { id: 'low' }, { id: 'high' }, { id: 'max' }], defaultEffort: 'high' } }) },
  };
  const host = new VoiceCallHost(ctx, { dataDir: dir, disableScheduler: true });
  try {
    await host.ready;
    assert.ok(sections['whale-voice-call:companion']); assert.ok(preStep); assert.ok(guardFn); assert.equal(selection.reasoningEffort, 'off');
    const modes = await host.dispatch('modes.list', {});
    assert.deepEqual(modes.items.map(item => item.id), ['standard', 'ptc', 'custom-mode']);
    assert.equal(modes.items.find(item => item.id === 'ptc').isDefault, true);
    assert.equal(modes.items.find(item => item.id === 'custom-mode').name, 'Other Plugin Mode');
    await assert.rejects(() => host.dispatch('mode.restore', { sessionId: 's-restore', agentPreset: 'whale-voice-call' }), error => error.code === 'SAME_PRESET');
    await assert.rejects(() => host.dispatch('mode.restore', { sessionId: 's-restore', agentPreset: 'broken-mode' }), error => error.code === 'PRESET_BROKEN');
    await assert.rejects(() => host.dispatch('mode.restore', { sessionId: 's-restore', agentPreset: 'missing' }), error => error.code === 'PRESET_NOT_FOUND');
    agent.status = 'running';
    await assert.rejects(() => host.dispatch('mode.restore', { sessionId: 's-restore', agentPreset: 'ptc' }), error => error.code === 'SESSION_BUSY');
    agent.status = 'idle'; host.activeCall = { sessionId: 's-restore' };
    await assert.rejects(() => host.dispatch('mode.restore', { sessionId: 's-restore', agentPreset: 'ptc' }), error => error.code === 'CALL_ACTIVE');
    host.activeCall = null;
    const before = selectCalls;
    const result = await host.dispatch('mode.restore', { sessionId: 's-restore', agentPreset: 'ptc' });
    assert.equal(result.ok, true); assert.equal(result.preset, 'ptc'); assert.equal(result.via, 'mount'); assert.equal(result.fromPreset, 'whale-voice-call'); assert.equal(result.reasoningEffort, 'max');
    assert.deepEqual(mounted, [{ sessionId: 's-restore', id: 'ptc' }]);
    assert.equal(recorded.get('s-restore'), 'ptc');
    assert.ok(appended.some(item => item.type === 'agent-preset/selected' && item.data.agentPreset === 'ptc'));
    assert.equal(selection.reasoningEffort, 'max'); assert.equal(selection.provider, 'deepseek-account'); assert.equal(selection.model, 'deepseek-flash'); assert.equal(selectCalls, before + 1);
    assert.equal(host.modeAgents.has('s-restore'), false, 'whale mode runtime is removed after restore');
    assert.ok(disposed.prompt >= 1 && disposed.guard >= 1 && disposed.restrict >= 1 && disposed.reasoning >= 1 && disposed.listTool >= 1, 'prompt, tool restrictions, guards and reasoning lock are disposed');
    assert.equal(sections['whale-voice-call:companion'], undefined); assert.equal(guardFn, null);
    host.onModeSessionEvent(agent.session, { type: 'model/selection', data: { provider: 'deepseek-account', model: 'deepseek-flash', reasoningEffort: 'low' } });
    await Promise.resolve(); await Promise.resolve();
    assert.equal(selection.reasoningEffort, 'max', 'no whale reasoning lock re-applies after restore');
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});

test('retrying a failed update without a registry re-probes and picks the fastest healthy route', async () => {
  const dir = await makeDir(); let slowSide = 'npm'; let attempts = 0; const calls = [];
  const fetchImpl = async (url) => {
    const delay = (url.startsWith('https://registry.npmjs.org/') ? slowSide === 'npm' : slowSide === 'mirror') ? 35 : 5;
    await new Promise(resolve => setTimeout(resolve, delay));
    return { ok: true, status: 200, json: async () => ({ version: '9.9.9' }) };
  };
  const pluginManager = {
    registries: async () => ({ registry: null, fallbackRegistries: ['https://registry.npmmirror.com/'], resolved: 'https://registry.npmjs.org/' }),
    updateBundle: async (name, version, options) => { attempts++; calls.push({ name, version, options }); if (attempts === 1) return { from: '0.1.0', to: version, step: 'install', result: { application: 'failed', error: { message: 'first line failed' } } }; return { from: '0.1.0', to: version, step: 'install', result: { application: 'applied' } }; },
  };
  const host = new VoiceCallHost({ get: (name) => name === 'pluginManager' ? pluginManager : undefined }, { dataDir: dir, disableScheduler: true, fetchImpl, updateProbeTimeoutMs: 150 });
  try {
    await host.ready;
    await host.dispatch('update.apply', { version: '9.9.9' }); await host.updateJobPromise;
    assert.equal((await host.dispatch('update.status', {})).job.phase, 'failure');
    assert.equal(calls[0].options.registry, 'https://registry.npmmirror.com/', 'first attempt uses the fastest healthy route');
    slowSide = 'mirror';
    await host.dispatch('update.apply', { version: '9.9.9' }); await host.updateJobPromise;
    const retried = await host.dispatch('update.status', {});
    assert.equal(retried.job.phase, 'success');
    assert.equal(calls.length, 2); assert.equal(calls[1].options.registry, 'https://registry.npmjs.org/', 'retry re-probes and switches to the now-fastest route');
  } finally { host.dispose(); await fs.rm(dir, { recursive: true, force: true }); }
});
