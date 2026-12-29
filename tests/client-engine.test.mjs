import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
function makeHarness(options = {}) {
  const calls = []; let loaded = null; let getUserMediaCount = 0;
  class FakeAudioContext {
    constructor() { this.currentTime = 0; this.state = 'running'; this.destination = {}; }
    async resume() {} async close() {}
    async decodeAudioData() { const frames = 3200; return { duration: frames / 16000, sampleRate: 16000, length: frames, numberOfChannels: 1, getChannelData: () => new Float32Array(frames).fill(0.1) }; }
    createBuffer(channels, frames, rate) { const data = new Float32Array(frames); return { duration: frames / rate, getChannelData: () => data }; }
    createBufferSource() { const src = { buffer: null, connect() { return this; }, start() { setTimeout(() => { if (typeof src.onended === 'function') src.onended(); }, 0); }, stop() { setTimeout(() => { if (typeof src.onended === 'function') src.onended(); }, 0); } }; return src; }
    createOscillator() { return { frequency: { value: 0 }, connect() { return this; }, start() {}, stop() {} }; }
    createGain() { return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() { return this; } }; }
    createMediaStreamSource() { return { connect() {} }; }
    createAnalyser() { return { fftSize: 1024, smoothingTimeConstant: 0.2, connect() {}, getFloatTimeDomainData() {} }; }
  }
  class FakeMediaRecorder {
    constructor(stream) { this.stream = stream; this.state = 'inactive'; this.mimeType = 'audio/webm'; }
    start() { this.state = 'recording'; }
    stop() { this.state = 'inactive'; if (typeof this.ondataavailable === 'function') this.ondataavailable({ data: new Blob([new Uint8Array(1200)], { type: 'audio/webm' }) }); setTimeout(() => { if (typeof this.onstop === 'function') this.onstop(); }, 0); }
  }
  const callInfo = { id: 'call_1', sessionId: 's1', sessionTitle: '手机测试会话', model: { provider: 'p', model: 'm' }, startedAt: Date.now(), status: 'active', transcript: [] };
  let hostStarted = false;
  async function fetchStub(input, init) {
    const url = new URL(String(input)); const action = url.pathname.split('/').pop(); const body = init && init.body ? JSON.parse(init.body) : {}; calls.push({ action, body }); let value = {};
    if (action === 'call.start' && options.slowStart) { return await new Promise((resolve, reject) => { const signal = init && init.signal; if (signal) signal.addEventListener('abort', () => { hostStarted = true; const error = new Error('aborted'); error.name = 'AbortError'; reject(error); }, { once: true }); }); }
    if (action === 'call.start') value = { attached: false, call: callInfo };
    else if (action === 'call.transcribe') value = { text: '你好', provider: 'sensevoice-local', language: 'auto' };
    else if (action === 'call.turn') value = { callId: 'call_1', userText: body.text, assistantText: '你好呀', speechText: '你好呀', segments: ['你好呀'], stage: options.turnStage || { v: 1, emotion: 'happy', intensity: 0.67, gesture: 'none' }, language: 'auto', model: callInfo.model };
    else if (action === 'call.nudge') value = options.nudgeResponse || { speak: false };
    else if (action === 'call.speak') value = { audioBase64: Buffer.from([1, 0, 2, 0]).toString('base64'), sampleRate: 24000, durationMs: 1 };
    else if (action === 'call.end') { hostStarted = false; value = { ended: true, call: { ...callInfo, status: 'ended', endedAt: Date.now(), durationMs: 1000 } }; }
    else if (action === 'state') value = { activeCall: hostStarted ? { ...callInfo, transcript: [] } : null, cards: [], recentCalls: [], memory: {} };
    else if (action === 'settings.save') value = { settings: {}, memory: {}, speech: {}, tts: {} };
    return { ok: true, status: 200, json: async () => ({ ok: true, value }) };
  }
  const sandbox = { window: { __ModuleLoader__: { load(m) { loaded = m; } }, AudioContext: FakeAudioContext }, navigator: {}, document: { baseURI: 'http://192.168.1.10:3081/' }, fetch: fetchStub, URL, URLSearchParams, Blob, atob, btoa, TextEncoder, performance, setTimeout, clearTimeout, setInterval, clearInterval, console, Promise, Uint8Array, Float32Array, Int16Array, ArrayBuffer, DataView, MediaRecorder: FakeMediaRecorder, DOMException, AbortController, Error };
  if (options.secureMic) sandbox.navigator.mediaDevices = { getUserMedia: async () => { getUserMediaCount++; return { getTracks: () => [{ stop() {} }] }; } };
  vm.createContext(sandbox); vm.runInContext(fs.readFileSync(path.join(here, '..', 'src', 'client.js'), 'utf8'), sandbox, { filename: 'client.js' });
  const fakeReact = { createElement() {}, Fragment: 'Fragment', useState() {}, useEffect() {}, useRef() {}, useMemo() {}, useCallback() {}, useSyncExternalStore() {} };
  const fakeReactDOM = { createPortal(value) { return value; } };
  const mod = loaded.factory((id) => id === 'react' ? fakeReact : fakeReactDOM);
  return { mod, calls, callInfo, getGetUserMediaCount: () => getUserMediaCount };
}

test('LAN HTTP fallback: no getUserMedia, recorder upload reaches STT, reply plays, end works', async () => {
  const { mod, calls, getGetUserMediaCount } = makeHarness(); const snapshots = [];
  const engine = new mod.__test.VoiceCallEngine({ preferredMode: 'auto', onSnapshot: (value) => snapshots.push(value) });
  try {
    assert.equal(engine.lanFallback, true);
    const started = await engine.start({ sessionId: 's1' }); assert.equal(started, true);
    let snap = engine.snapshot(); assert.equal(snap.lanFallback, true); assert.equal(snap.mode, 'recorder'); assert.equal(snap.phase, 'idle'); assert.match(snap.status, /录音并发送/); assert.equal(getGetUserMediaCount(), 0);
    engine.togglePreferredMode(); assert.match(engine.snapshot().error, /局域网 HTTP/); assert.equal(engine.snapshot().preferredMode, 'auto');
    const blob = new Blob([new Uint8Array(1200)], { type: 'audio/webm' }); await engine.processRecorderBlob(blob);
    snap = engine.snapshot(); assert.equal(snap.phase, 'idle'); assert.equal(snap.captions.length, 2); assert.equal(snap.captions[0].text, '你好'); assert.equal(snap.captions[1].text, '你好呀');
    assert.equal(snap.captions[0].animate, true); assert.equal(snap.captions[1].animate, true); assert.equal(snap.captions[1].visibleChars, '你好呀'.length);
    assert.equal(snap.stage.emotion, 'happy'); assert.equal(snap.stage.intensity, 0.67);
    const transcribe = calls.find(c => c.action === 'call.transcribe'); assert.equal(transcribe.body.sampleRate, 16000); assert.ok(transcribe.body.audioBase64.length > 100);
    assert.equal(calls.find(c => c.action === 'call.turn').body.text, '你好'); assert.ok(calls.some(c => c.action === 'call.speak' && c.body.text === '你好呀'));
    await engine.end(); snap = engine.snapshot(); assert.equal(snap.phase, 'ended'); assert.equal(snap.call.status, 'ended'); const endCall = calls.find(c => c.action === 'call.end'); assert.ok(endCall); assert.equal(endCall.body.midReply, false);
    assert.equal(getGetUserMediaCount(), 0);
  } finally { engine.destroy(); }
});

test('connecting can be cancelled; a host call accepted after abort is reconciled and ended', async () => {
  const { mod, calls } = makeHarness({ slowStart: true });
  const engine = new mod.__test.VoiceCallEngine({ preferredMode: 'auto', onSnapshot() {} });
  try {
    const startPromise = engine.start({ sessionId: 's1' });
    await new Promise(resolve => setTimeout(resolve, 25));
    assert.equal(engine.snapshot().phase, 'connecting');
    const cancelPromise = engine.cancelStart();
    const started = await startPromise; const cancelled = await cancelPromise;
    assert.equal(started, false); assert.equal(cancelled, undefined);
    assert.equal(engine.snapshot().phase, 'idle'); assert.equal(engine.snapshot().call, null); assert.equal(engine.snapshot().error, '');
    assert.ok(calls.some(call => call.action === 'call.end'));
  } finally { engine.destroy(); }
});

test('secure tap-to-talk: getUserMedia is used only for recording and the utterance is sent', async () => {
  const { mod, calls, getGetUserMediaCount } = makeHarness({ secureMic: true });
  const engine = new mod.__test.VoiceCallEngine({ preferredMode: 'tap', onSnapshot() {} });
  try {
    assert.equal(engine.lanFallback, false);
    await engine.start({ sessionId: 's1' }); let snap = engine.snapshot(); assert.equal(snap.mode, 'tap'); assert.equal(snap.phase, 'idle'); assert.equal(snap.status, '点一下说话');
    await engine.startTap(); snap = engine.snapshot(); assert.equal(snap.phase, 'recording'); assert.equal(getGetUserMediaCount(), 1);
    engine.stopTap();
    for (let i = 0; i < 80; i++) { await new Promise(resolve => setTimeout(resolve, 25)); if (engine.snapshot().captions.length >= 2 && engine.snapshot().phase === 'idle') break; }
    snap = engine.snapshot(); assert.equal(snap.captions.length, 2); assert.equal(snap.phase, 'idle'); assert.ok(calls.some(c => c.action === 'call.turn' && c.body.text === '你好'));
    assert.equal(snap.captions[0].animate, true); assert.equal(snap.captions[1].visibleChars, '你好呀'.length); assert.equal(snap.stage.emotion, 'happy');
    await engine.end(); assert.equal(engine.snapshot().phase, 'ended');
  } finally { engine.destroy(); }
});

test('5s opener nudge fires while the caller is silent and stores no empty caption', async () => {
  const { mod, calls } = makeHarness();
  const engine = new mod.__test.VoiceCallEngine({ preferredMode: 'auto', onSnapshot() {} });
  try {
    await engine.start({ sessionId: 's1' });
    engine.clearSilenceTimers();
    const now = Date.now(); engine.call = Object.assign({}, engine.call, { startedAt: now - 6000 }); engine.lastUserSpeechAt = now;
    engine.scheduleSilenceTimers({ freshStart: true });
    for (let i = 0; i < 20 && !calls.some(call => call.action === 'call.nudge'); i++) await new Promise(resolve => setTimeout(resolve, 30));
    const nudge = calls.find(call => call.action === 'call.nudge'); assert.ok(nudge); assert.equal(nudge.body.kind, 'opener');
    await new Promise(resolve => setTimeout(resolve, 60));
    assert.equal(engine.snapshot().phase, 'idle'); assert.equal(engine.snapshot().captions.length, 0); assert.equal(engine.processing, false);
  } finally { engine.destroy(); }
});

test('a speaking silence nudge adds only an assistant caption and does not reset the silence anchor', async () => {
  const { mod, calls } = makeHarness({ nudgeResponse: { speak: true, kind: 'silence-30', callId: 'call_1', assistantText: '还在吗？', segments: ['还在吗？'], stage: { v: 1, emotion: 'shy', intensity: 1, gesture: 'chest_hand' } } });
  const engine = new mod.__test.VoiceCallEngine({ preferredMode: 'auto', onSnapshot() {} });
  try {
    await engine.start({ sessionId: 's1' }); engine.clearSilenceTimers();
    const anchor = Date.now() - 30000; engine.lastUserSpeechAt = anchor; engine.call = Object.assign({}, engine.call, { lastUserSpeechAt: anchor });
    await engine.fireSilenceNudge('silence-30');
    for (let i = 0; i < 40 && engine.processing; i++) await new Promise(resolve => setTimeout(resolve, 25));
    const snap = engine.snapshot();
    assert.equal(calls.find(call => call.action === 'call.nudge').body.kind, 'silence-30');
    assert.equal(snap.captions.length, 1); assert.equal(snap.captions[0].role, 'assistant'); assert.equal(snap.captions[0].text, '还在吗？');
    assert.equal(snap.captions[0].visibleChars, '还在吗？'.length); assert.equal(snap.stage.emotion, 'shy'); assert.equal(snap.stage.gesture, 'chest_hand');
    assert.equal(engine.lastUserSpeechAt, anchor);
  } finally { engine.destroy(); }
});

test('hanging up mid-speech reports midReply so the host can add the extra reminder', async () => {
  const { mod, calls } = makeHarness(); const engine = new mod.__test.VoiceCallEngine({ preferredMode: 'auto', onSnapshot() {} });
  try {
    await engine.start({ sessionId: 's1' }); assert.equal(engine.isMidReplyActive(), false);
    engine.phase = 'speaking'; engine.processing = true;
    assert.equal(engine.isMidReplyActive(), true);
    await engine.end(); const end = calls.filter(call => call.action === 'call.end').pop(); assert.equal(end.body.midReply, true);
    engine.processing = false; engine.phase = 'speaking'; assert.equal(engine.isMidReplyActive(), false, 'finished playback is not a mid-reply hangup');
  } finally { engine.destroy(); }
});

test('assistant text reveal is monotonic along audio time and mouth opens only for active speech', async () => {
  const { mod } = makeHarness(); const engine = new mod.__test.VoiceCallEngine({ preferredMode: 'auto', onSnapshot() {} });
  try {
    await engine.start({ sessionId: 's1' });
    const entry = engine.pushCaption('assistant', '你好呀', { animate: true, visibleChars: 0 });
    engine.reveal = { entryId: entry.id, text: entry.text, cues: [{ start: 0, end: 3, startAt: 10, duration: 1 }], searchFrom: 3 };
    assert.equal(engine.revealVisibleChars(9.9), 0);
    assert.equal(engine.revealVisibleChars(10.5), 1);
    assert.equal(engine.revealVisibleChars(10.99), 2);
    assert.equal(engine.revealVisibleChars(11), 3);
    engine.reveal = null;
    engine.phase = 'speaking'; engine.activeSources = 1; engine.playCtx = { state: 'running' }; engine.mouthEnv = 0; engine.mouthPeak = 0.08;
    engine.playAnalyser = { fftSize: 512, getFloatTimeDomainData(array) { array.fill(0.2); } };
    const open = engine.readMouthOpen(0.05); assert.ok(open > 0.3, 'a loud speech frame opens the mouth');
    engine.activeSources = 0; engine.phase = 'idle';
    for (let i = 0; i < 14; i++) engine.readMouthOpen(0.05);
    assert.ok(engine.readMouthOpen(0.05) < 0.03, 'the mouth closes after audio stops');
  } finally { engine.destroy(); }
});

test('settings helpers format Shanghai refresh time, deployment progress and Chinese failure reasons', () => {
  const { mod } = makeHarness(); const helpers = mod.__test;
  assert.equal(helpers.formatRefreshTime(0), '尚未刷新');
  assert.equal(helpers.formatRefreshTime(Date.UTC(2026, 11, 27, 0, 5)), '12-27 8:05');
  assert.equal(helpers.formatRefreshTime(Date.UTC(2026, 11, 27, 6, 30)), '12-27 14:30');
  assert.equal(helpers.formatRefreshTime(Date.UTC(2026, 11, 26, 16, 0)), '12-27 0:00');
  assert.equal(helpers.formatBytes(0), '0 B'); assert.equal(helpers.formatBytes(1536), '1.5 KB'); assert.equal(helpers.formatBytes(12.5 * 1024 * 1024), '12.5 MB');
  assert.equal(helpers.deploymentStepLabel('vad'), '准备语音检测模型');
  const steps = [{ kind: 'check', status: 'complete' }, { kind: 'model', status: 'running' }, { kind: 'vad', status: 'pending' }, { kind: 'verify', status: 'pending' }];
  assert.equal(helpers.deploymentProgress({ phase: 'downloading', resource: 'model.int8.onnx', completedBytes: 512, totalBytes: 1024, steps }), 0.375);
  assert.equal(helpers.deploymentProgress({ phase: 'downloading', resource: 'model.int8.onnx', completedBytes: 512, steps }), null);
  assert.equal(helpers.deploymentProgress({ phase: 'failed', steps: steps.map(item => item.kind === 'model' ? { ...item, status: 'failed' } : item) }), 0.25);
  assert.equal(helpers.deploymentProgress({ phase: 'ready', steps }), 1);
  assert.match(helpers.deploymentFailureReason({ phase: 'failed', download: { resource: 'model.int8.onnx', reason: 'timeout' } }), /SenseVoice 语音识别模型.*下载超时/);
  assert.match(helpers.deploymentFailureReason({ phase: 'failed', steps: [{ kind: 'load', status: 'failed' }] }), /加载本地识别模型时失败/);
  assert.match(helpers.deploymentFailureReason({ phase: 'missing' }), /没有找到本地语音识别服务/);
});


test('notification guard only mutes whale sessions and preserves user mutes', () => {
  const { mod } = makeHarness(); const merge = mod.__test.computeNotificationMutes;
  const first = merge({ enabled: true, whaleIds: ['w1', 'w2'], currentMuted: ['u1'], managed: [] });
  const plain = value => JSON.parse(JSON.stringify(value));
  assert.deepEqual(plain(first), { next: ['u1', 'w1', 'w2'], managed: ['w1', 'w2'] });
  const again = merge({ enabled: true, whaleIds: ['w2', 'w3'], currentMuted: ['u1', 'w1', 'w2'], managed: ['w1', 'w2'] });
  assert.deepEqual(plain(again), { next: ['u1', 'w2', 'w3'], managed: ['w2', 'w3'] });
  const off = merge({ enabled: false, whaleIds: ['w2', 'w3'], currentMuted: ['u1', 'w2', 'w3'], managed: ['w3'] });
  assert.deepEqual(plain(off), { next: ['u1', 'w2'], managed: [] });
  const userMutedWhale = merge({ enabled: true, whaleIds: ['w1'], currentMuted: ['w1'], managed: [] });
  assert.deepEqual(plain(userMutedWhale), { next: ['w1'], managed: [] });
});
