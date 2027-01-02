import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
function makeHarness(options = {}) {
  const calls = []; let loaded = null; let getUserMediaCount = 0; let lastTap = null;
  class FakeAudioContext {
    constructor() { this.currentTime = 0; this.state = 'running'; this.destination = {}; if (options.rawPcm) { this.sampleRate = 48000; this.createScriptProcessor = () => { const tap = { onaudioprocess: null, connect() { return this; }, disconnect() {} }; lastTap = tap; return tap; }; } }
    async resume() {} async close() {}
    async decodeAudioData() { const frames = 3200; return { duration: frames / 16000, sampleRate: 16000, length: frames, numberOfChannels: 1, getChannelData: () => new Float32Array(frames).fill(0.1) }; }
    createBuffer(channels, frames, rate) { const data = new Float32Array(frames); return { duration: frames / rate, getChannelData: () => data }; }
    createBufferSource() { const src = { buffer: null, connect() { return this; }, start() { if (!options.stuckAudio) setTimeout(() => { if (typeof src.onended === 'function') src.onended(); }, 0); }, stop() { if (!options.stuckAudio) setTimeout(() => { if (typeof src.onended === 'function') src.onended(); }, 0); } }; return src; }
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
    if (action === 'call.turn' && options.turnDelayMs) await new Promise(resolve => setTimeout(resolve, options.turnDelayMs));
    if (action === 'call.speak' && options.speakDelayMs) await new Promise(resolve => setTimeout(resolve, options.speakDelayMs));
    if (action === 'call.start') { hostStarted = true; value = { attached: false, call: callInfo }; }
    else if (action === 'call.transcribe') value = { text: '你好', provider: 'sensevoice-local', language: 'auto' };
    else if (action === 'call.turn') value = { callId: 'call_1', userText: body.text, assistantText: '你好呀', speechText: '你好呀', segments: ['你好呀'], stage: options.turnStage || { v: 1, emotion: 'happy', intensity: 0.67 }, language: 'auto', model: callInfo.model };
    else if (action === 'call.nudge') value = options.nudgeResponse || { speak: false };
    else if (action === 'call.speak') value = { audioBase64: Buffer.from([1, 0, 2, 0]).toString('base64'), sampleRate: 24000, durationMs: 1 };
    else if (action === 'call.end') { hostStarted = false; value = { ended: true, call: { ...callInfo, status: 'ended', endedAt: Date.now(), durationMs: 1000 } }; }
    else if (action === 'state') value = { activeCall: hostStarted ? { ...callInfo, transcript: [] } : null, cards: [], recentCalls: [], memory: {} };
    else if (action === 'settings.save') value = { settings: {}, memory: {}, speech: {}, tts: {} };
    return { ok: true, status: 200, json: async () => ({ ok: true, value }) };
  }
  const sandbox = { window: { __ModuleLoader__: { load(m) { loaded = m; } }, AudioContext: FakeAudioContext }, navigator: {}, document: { baseURI: 'http://192.168.1.10:3081/' }, fetch: fetchStub, URL, URLSearchParams, Blob, atob, btoa, TextEncoder, performance: options.performance || performance, setTimeout, clearTimeout, setInterval, clearInterval, console, Promise, Uint8Array, Float32Array, Int16Array, ArrayBuffer, DataView, MediaRecorder: FakeMediaRecorder, DOMException, AbortController, Error };
  if (options.secureMic) sandbox.navigator.mediaDevices = { getUserMedia: async () => { getUserMediaCount++; return { getTracks: () => [{ stop() {} }] }; } };
  vm.createContext(sandbox); vm.runInContext(fs.readFileSync(path.join(here, '..', 'src', 'client.js'), 'utf8'), sandbox, { filename: 'client.js' });
  const fakeReact = { createElement() {}, Fragment: 'Fragment', useState() {}, useEffect() {}, useRef() {}, useMemo() {}, useCallback() {}, useSyncExternalStore() {} };
  const fakeReactDOM = { createPortal(value) { return value; } };
  const mod = loaded.factory((id) => id === 'react' ? fakeReact : fakeReactDOM);
  return { mod, calls, callInfo, sandbox, getGetUserMediaCount: () => getUserMediaCount, getLastTap: () => lastTap };
}

test('LAN HTTP fallback: no getUserMedia, recorder upload reaches STT, reply plays, end works', async () => {
  const { mod, calls, getGetUserMediaCount } = makeHarness(); const snapshots = [];
  const engine = new mod.__test.VoiceCallEngine({ preferredMode: 'auto', onSnapshot: (value) => snapshots.push(value) });
  try {
    assert.equal(engine.lanFallback, true);
    const started = await engine.start({ sessionId: 's1' }); assert.equal(started, true);
    let snap = engine.snapshot(); assert.equal(snap.lanFallback, true); assert.equal(snap.mode, 'recorder'); assert.equal(snap.phase, 'idle'); assert.match(snap.status, /HTTPS 安全入口/); assert.equal(getGetUserMediaCount(), 0);
    engine.togglePreferredMode(); assert.match(engine.snapshot().error, /HTTPS 安全页面/); assert.equal(engine.snapshot().preferredMode, 'auto');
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
  const { mod, calls } = makeHarness({ nudgeResponse: { speak: true, kind: 'silence-30', callId: 'call_1', assistantText: '还在吗？', segments: ['还在吗？'], stage: { v: 1, emotion: 'shy', intensity: 1 } } });
  const engine = new mod.__test.VoiceCallEngine({ preferredMode: 'auto', onSnapshot() {} });
  try {
    await engine.start({ sessionId: 's1' }); engine.clearSilenceTimers();
    const anchor = Date.now() - 30000; engine.lastUserSpeechAt = anchor; engine.call = Object.assign({}, engine.call, { lastUserSpeechAt: anchor });
    await engine.fireSilenceNudge('silence-30');
    for (let i = 0; i < 40 && engine.processing; i++) await new Promise(resolve => setTimeout(resolve, 25));
    const snap = engine.snapshot();
    assert.equal(calls.find(call => call.action === 'call.nudge').body.kind, 'silence-30');
    assert.equal(snap.captions.length, 1); assert.equal(snap.captions[0].role, 'assistant'); assert.equal(snap.captions[0].text, '还在吗？');
    assert.equal(snap.captions[0].visibleChars, '还在吗？'.length); assert.equal(snap.stage.emotion, 'shy'); assert.equal(snap.stage.gesture, undefined);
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


test('PCM helpers convert float chunks and int16 bytes accurately', () => {
  const { mod } = makeHarness();
  const pcm = mod.__test.floatChunksToPcm16([new Float32Array([0, 0.5, -1])], 16000, 16000);
  assert.deepEqual(Array.from(pcm), [0, 16384, -32768]);
  const resampled = mod.__test.floatChunksToPcm16([new Float32Array(32000).fill(0.5)], 32000, 16000);
  assert.equal(resampled.length, 16000); assert.ok(Math.abs(resampled[0] - 16384) <= 1);
  assert.deepEqual(Array.from(mod.__test.pcmBytesToInt16(new Uint8Array([0, 0, 0, 128, 255, 255]))), [0, -32768, -1]);
  const sliced = mod.__test.sliceFloatChunks([new Float32Array([1, 2, 3]), new Float32Array([4, 5, 6])], 1, 5);
  assert.deepEqual(Array.from(sliced[0]), [2, 3]); assert.deepEqual(Array.from(sliced[1]), [4, 5]);
});

test('auto mode captures raw PCM without waiting for MediaRecorder decoding', async () => {
  const { mod, calls, getLastTap } = makeHarness({ secureMic: true, rawPcm: true });
  const engine = new mod.__test.VoiceCallEngine({ preferredMode: 'auto', onSnapshot() {} });
  try {
    await engine.start({ sessionId: 's1' });
    const tap = getLastTap(); assert.ok(tap && typeof tap.onaudioprocess === 'function', 'raw PCM tap is installed');
    assert.equal(engine.autoActive, true);
    tap.onaudioprocess({ inputBuffer: { getChannelData: () => new Float32Array(16000).fill(0.1) } });
    engine.finishAutoSegment('auto');
    await new Promise(resolve => setTimeout(resolve, 60));
    const transcribe = calls.find(c => c.action === 'call.transcribe'); assert.ok(transcribe, 'transcribe runs from raw PCM');
    assert.equal(transcribe.body.sampleRate, 16000); assert.ok(transcribe.body.audioBase64.length > 100);
    assert.ok(calls.some(c => c.action === 'call.turn'));
  } finally { engine.destroy(); }
});

test('TTS playback synthesizes the complete reply in one buffer and never streams PCM chunks', async () => {
  const { mod, calls } = makeHarness();
  const engine = new mod.__test.VoiceCallEngine({ preferredMode: 'auto', onSnapshot() {} });
  try {
    await engine.start({ sessionId: 's1' });
    const fullText = '你好呀，这回是来真的聊天，还是又接着测我？';
    await engine.speakSegments(['你好呀，这回是来真的聊天，还是又接着测我？'], 'call_1', { entry: { id: 'e1', text: fullText, visibleChars: 0 }, text: fullText });
    const speakCalls = calls.filter(c => c.action === 'call.speak');
    assert.equal(speakCalls.length, 1, 'the whole reply is synthesized once');
    assert.equal(speakCalls[0].body.text, fullText, 'punctuation stays intact');
    assert.ok(!calls.some(c => c.action === 'call.speak-stream'), 'no streamed chunks');
    assert.equal(engine.snapshot().error, '');
  } finally { engine.destroy(); }
});


test('stuck audio playback resolves through the duration fallback so the user can speak again', async () => {
  const { mod } = makeHarness({ secureMic: true, stuckAudio: true });
  const engine = new mod.__test.VoiceCallEngine({ preferredMode: 'auto', onSnapshot() {} });
  try {
    await engine.start({ sessionId: 's1' });
    const started = Date.now();
    await engine.runTurn('你好');
    assert.ok(Date.now() - started < 3000, 'playback promise cannot hang forever');
    assert.equal(engine.processing, false); assert.equal(engine.snapshot().phase, 'listening');
  } finally { engine.destroy(); }
});

test('hand and body gestures are removed; only natural posture remains', () => {
  const { mod } = makeHarness();
  assert.equal(mod.__test.selectLive2DGesture, undefined, 'gesture selection is removed from the client');
  const resolve = mod.__test.resolveReplyDirection;
  const directed = resolve({ source: 'model', emotion: 'happy', gesture: 'finger_up', idle: 'relax' }, '谢谢你一直记得我', '今天好累');
  assert.equal(directed.moodName, 'neutral'); assert.equal(directed.gestureName, undefined); assert.equal(directed.idlePreference, 'relax'); assert.equal(directed.source, 'model');
  const fallback = resolve(null, '当然可以呀', '好的');
  assert.equal(fallback.moodName, 'neutral'); assert.equal(fallback.gestureName, undefined);
  const stage = mod.__test.parseStageMarker ? mod.__test.parseStageMarker('好呀。\n\n[wvc-stage]: <> \'{"emotion":"happy","gesture":"chest_hand"}\'') : null;
  assert.ok(stage === null || stage.stage.gesture === undefined);
});


test('release timing config and motion helpers stay smooth', () => {
  const { mod } = makeHarness();
  assert.equal(mod.__test.VAD_CONFIG.silenceMs, 700);
  assert.ok(mod.__test.VAD_CONFIG.pollMs <= 40);
  const noise = mod.__test.smoothNoise; const ease = mod.__test.smootherStep;
  assert.ok(Math.abs(noise(1.2, 3.4)) <= 1); assert.ok(Math.abs(noise(7.7, 0.2)) <= 1);
  assert.ok(Math.abs(noise(2.999, 1.3) - noise(3.001, 1.3)) < 0.01, 'noise is continuous through knots');
  assert.equal(ease(0), 0); assert.equal(ease(1), 1); assert.equal(ease(0.5), 0.5);
  const spring = mod.__test.springUpdate; let pos = 0, vel = 0;
  for (let i = 0; i < 150; i++) { const next = spring(pos, vel, 1, 44, 10.5, 1 / 60); pos = next[0]; vel = next[1]; }
  assert.ok(Math.abs(pos - 1) < 0.02, 'spring-damper settles on its target');
  const kick = spring(0, -18, 0, 100, 9.5, 1 / 60); let kp = kick[0], kv = kick[1], rebounded = false;
  assert.ok(kp < 0, 'accent velocity kicks the head downward without a position jump');
  for (let i = 0; i < 90; i++) { const next = spring(kp, kv, 0, 100, 9.5, 1 / 60); kp = next[0]; kv = next[1]; if (kp > 0.0001) rebounded = true; }
  assert.ok(rebounded, 'underdamped spring rebounds after the accent'); assert.ok(Math.abs(kp) < 0.05);
});


test('mood and idle mode are chosen from topic, emotion and quiet time', () => {
  const { mod } = makeHarness(); const mood = mod.__test.selectLive2DMood; const idle = mod.__test.chooseIdleMode;
  assert.equal(mood('别怕，我在这儿呢', '今天好累，心情很差', { emotion: 'sad' }), 'neutral');
  assert.equal(mood('嘿嘿，才不告诉你', '你有秘密吗', { emotion: 'playful' }), 'neutral');
  assert.equal(mood('真好吃', '今天吃了火锅', { emotion: 'happy' }), 'neutral');
  assert.equal(mood('为什么呢？', '我想知道', { emotion: 'confused' }), 'neutral');
  assert.equal(mood('晚安，早点睡', '我准备睡了', { emotion: 'neutral' }), 'neutral');
  assert.equal(mood('别夸我啦，会不好意思的', '你真可爱', { emotion: 'shy' }), 'shy');
  assert.deepEqual(Array.from(Object.keys(mod.__test.MOOD_RECIPES)).sort(), ['neutral', 'shy']);
  assert.equal(mod.__test.MOOD_RECIPES.playful, undefined, 'playful face recipe is removed');
  assert.equal(idle('shy', 0, false), 'relax');
  assert.equal(idle('neutral', 15000, false), 'relax');
  assert.equal(idle('neutral', 100, false), 'idle');
  assert.equal(idle('shy', 100, true), 'idle');
});


test('model-directed face and idle posture win over local keyword fallbacks', () => {
  const { mod } = makeHarness(); const resolve = mod.__test.resolveReplyDirection;
  const directed = resolve({ source: 'model', emotion: 'happy', face: 'shy', gesture: 'finger_up', idle: 'relax' }, '谢谢你一直记得我', '今天好累');
  assert.equal(directed.moodName, 'shy'); assert.equal(directed.idlePreference, 'relax'); assert.equal(directed.source, 'model'); assert.equal(directed.gestureName, undefined);
  const removed = resolve({ source: 'model', emotion: 'happy', face: 'happy', gesture: 'finger_up', idle: 'relax' }, '当然可以呀', '好的');
  assert.equal(removed.moodName, 'neutral'); assert.equal(removed.idlePreference, 'relax'); assert.equal(removed.gestureName, undefined);
  const auto = resolve({ source: 'model', emotion: 'happy', face: 'auto', gesture: 'none', idle: 'auto' }, '当然可以呀', '好的');
  assert.equal(auto.moodName, 'neutral'); assert.equal(auto.idlePreference, ''); assert.equal(auto.source, 'model'); assert.equal(auto.gestureName, undefined);
  const invalid = resolve({ source: 'model', emotion: 'sad', face: 'bogus', gesture: 'bogus', idle: 'bogus' }, '别怕，过来听我说', '我好难过');
  assert.equal(invalid.moodName, 'neutral'); assert.equal(invalid.idlePreference, ''); assert.equal(invalid.gestureName, undefined);
  const fallback = resolve({ source: 'infer', emotion: 'neutral', face: 'shy', gesture: 'grass', idle: 'relax' }, '为什么会这样呢？', '');
  assert.equal(fallback.moodName, 'neutral'); assert.equal(fallback.idlePreference, ''); assert.equal(fallback.source, 'infer'); assert.equal(fallback.gestureName, undefined);
});


test('Live2D driver blends listening and thinking states with breathing and spring state', () => {
  const { mod } = makeHarness();
  const names = ['ParamMouthOpenY', 'ParamEyeLOpen', 'ParamEyeROpen', 'ParamBreath', 'ParamEyeBallX', 'ParamEyeBallY', 'ParamBodyAngleX', 'ParamBodyAngleY', 'ParamBodyAngleZ', 'ParamAngleX', 'ParamAngleY', 'ParamAngleZ', 'ParamBrowLY', 'ParamBrowRY', 'ParamMouthForm', 'EyeSmile', 'ShoulderY'];
  for (let i = 1; i <= 13; i++) names.push('key' + i);
  const values = {};
  const core = {
    getParameterCount() { return names.length; },
    getParameterId(i) { return { getString() { return { s: names[i] }; } }; },
    setParameterValueById(id, value) { values[id] = value; },
    addParameterValueById(id, value) { values[id] = (values[id] || 0) + value; }
  };
  const im = { coreModel: core, width: 852, height: 852, lipSync: true, on() {}, off() {} };
  const vendor = { CubismFramework: { getIdManager: () => ({ getId: name => name }) } };
  const engine = { phase: 'idle', autoActive: false, speechHeard: false, audioStartedAt: 0, mouthLevel: 0, readMouthOpen: () => 0 };
  const driver = new mod.__test.Live2DDriver({ vendor, model: { internalModel: im }, engine });
  try {
    for (let i = 0; i < 30; i++) driver.update(16);
    assert.equal(driver.listeningWeight, 0);
    engine.autoActive = true; engine.speechHeard = true;
    for (let i = 0; i < 50; i++) driver.update(16);
    assert.ok(driver.listeningWeight > 0.75, 'listening weight blends in smoothly');
    assert.ok(Math.abs(driver.listeningTilt) >= 2.4 && Math.abs(driver.listeningTilt) <= 4, 'listening tilt stays within ±4 degrees');
    assert.ok(Number.isFinite(driver.writeState.headZ) && Number.isFinite(driver.writeState.headY));
    engine.autoActive = false; engine.speechHeard = false; engine.phase = 'thinking';
    for (let i = 0; i < 50; i++) driver.update(16);
    assert.ok(driver.thinkingWeight > 0.75, 'thinking weight blends in smoothly');
    assert.equal(Math.abs(driver.thinkingSide), 1);
    assert.ok(driver.listeningWeight < 0.25, 'listening weight fades out when thinking begins');
    driver.writeParameters();
    assert.ok(Number.isFinite(values.ShoulderY), 'breathing drives ShoulderY');
    assert.ok(Number.isFinite(values.ParamBreath));
    assert.equal(driver.writeState.speechTail, 0);
    engine.phase = 'speaking'; engine.audioStartedAt = 1; engine.autoActive = false; engine.speechHeard = false;
    driver.update(16); assert.equal(driver.speechTail, 0);
    engine.phase = 'listening'; engine.audioStartedAt = 0; engine.autoActive = true; engine.speechHeard = true;
    driver.update(16); assert.ok(driver.speechTail > 0.9, 'speech end keeps a 0.6s tail before a new state takes over');
  } finally { driver.destroy(); }
});

test('progress is driven by real generated characters/bytes and accelerates (slow then fast)', () => {
  const { mod } = makeHarness(); const progress = mod.__test.generationProgress;
  assert.equal(typeof progress, 'function');
  assert.equal(progress(0, 0, 96000), 0);
  assert.equal(progress(-10, -1, 96000), 0);
  const at = chars => progress(chars, 0, 96000);
  assert.ok(at(10) - at(0) < at(60) - at(50), 'the bar starts slow and speeds up as real output accumulates');
  assert.ok(at(80) > at(40) && at(160) > at(80));
  assert.ok(progress(0, 48000, 48000) > progress(0, 48000, 960000), 'the same real bytes advance more when the reply is shorter');
  assert.ok(progress(2000, 1e9, 1e9) <= 0.985);
  assert.ok(progress(0, 48000, 96000) > 0);
});

test('displayed progress advances at most one source frame per tick and never skips', () => {
  const { mod } = makeHarness(); const step = mod.__test.advanceProgressFrame;
  assert.equal(typeof step, 'function');
  let frame = 0;
  frame = step(frame, 60, 1); assert.equal(frame, 1, 'a sudden jump of 60 frames advances only one frame');
  for (let i = 0; i < 39; i++) frame = step(frame, 60, 1);
  assert.equal(frame, 40);
  for (let i = 0; i < 20; i++) frame = step(frame, 60, 1);
  assert.equal(frame, 60);
  assert.equal(step(frame, 20, 1), 60, 'progress never rewinds');
  assert.equal(step(frame, 60, 1), 60, 'no motion without new real progress');
});
test('waiting progress finishes at 4x the live frame-step cap after synthesis ends', () => {
  const { mod } = makeHarness();
  assert.equal(mod.__test.PROGRESS_STEP_CAP, 2);
  assert.equal(mod.__test.PROGRESS_FINISH_MULTIPLIER, 4);
  assert.equal(mod.__test.progressStepCap(true), 2);
  assert.equal(mod.__test.progressStepCap(false), 8);
  assert.equal(mod.__test.progressStepCap(false), mod.__test.progressStepCap(true) * 4);
});

test('plugin registers all DSH locale dictionaries and switches UI copy without reload', () => {
  const { mod, sandbox } = makeHarness();
  sandbox.window.__wvcReasoningLockUi = true;
  const dicts = {}; let active = 'zh';
  const locale = {
    register(ns, all) { dicts[ns] = all; return () => { delete dicts[ns]; }; },
    bind(ns) { return (key, params) => { let value = dicts[ns] && dicts[ns][active] && dicts[ns][active][key] !== undefined ? dicts[ns][active][key] : key; if (params) value = value.replace(/\{(\w+)\}/g, (match, name) => Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match); return value; }; },
    getSnapshot() { return { active, revision: 1 }; },
    subscribe() { return () => {}; },
  };
  const ctx = {
    locale,
    sessions: { list: { subscribe() { return () => {}; }, getSnapshot() { return { byId: {} }; } } },
    effect(fn) { const dispose = fn(); return typeof dispose === 'function' ? dispose : () => {}; },
    slots: { inject(name, fn) { return fn(); }, register() { return () => {}; } },
  };
  mod.apply(ctx);
  const namespace = mod.__test.LOCALE_NS;
  assert.deepEqual(Object.keys(dicts[namespace]).sort(), ['de', 'en', 'es', 'fr', 'ja', 'pt', 'ru', 'zh']);
  const sourceKey = '鲸语来电';
  assert.equal(mod.__test.tr(sourceKey), '鲸语来电');
  active = 'en'; assert.equal(mod.__test.tr(sourceKey), 'Whale Voice Call');
  active = 'ja'; assert.notEqual(mod.__test.tr(sourceKey), sourceKey);
  active = 'en';
  assert.equal(mod.__test.tr('例如 C:\\Users\\你\\Documents\\记忆.md'), 'e.g. C:\\Users\\you\\Documents\\memory.md');
  assert.match(mod.__test.tr('Live2D 建模：霓虹猫_NeonNeko\n模型发布：神宫凉子免费配布模型。\n模型经作者许可随插件开源仓库附带。'), /^Live2D modeling:/);
  active = 'pt'; assert.equal(mod.__test.tr('已用时 {seconds} 秒', { seconds: 3 }), dicts[namespace].pt['已用时 {seconds} 秒'].replace('{seconds}', '3'));
  const baseKeys = Object.keys(dicts[namespace].zh).sort();
  assert.ok(baseKeys.length >= 444, 'all file-reading, update and chat-optimization copy is included');
  for (const language of Object.keys(dicts[namespace])) assert.deepEqual(Object.keys(dicts[namespace][language]).sort(), baseKeys, 'complete dictionary for ' + language);
  for (const key of ['AI 文件读取', '禁止', '仅工作区', '指定文件夹', '完全允许', '指定文件夹路径', '隐藏', 'npm 官方源', 'npmmirror 镜像', '正在后台更新到 {target}，你可以继续使用 DSH；隐藏提示不会中断更新。', '更新渠道：{channel}', '聊天优化', '局域网访问', '公网访问', '一键下载', '我清楚我在做什么', '检测到本机已安装"dsh-purge Community"']) assert.ok(key in dicts[namespace].zh && key in dicts[namespace].en, 'translated key: ' + key);
  for (const key of ['恢复模式', '鲸语来电会话', '恢复到', '恢复中…', '重试', '传统模式', '聊天模式', '智能体模式', '极简模式']) assert.ok(key in dicts[namespace].zh && key in dicts[namespace].en, 'restore/retry translated key: ' + key);
  active = 'en'; assert.equal(mod.__test.tr('恢复模式'), 'Restore mode'); active = 'zh';
  active = 'en'; assert.equal(mod.__test.tr('隐藏'), 'Hide'); assert.equal(mod.__test.tr('npm 官方源'), 'npm official registry'); assert.equal(mod.__test.tr('npmmirror 镜像'), 'npmmirror mirror'); assert.equal(mod.__test.tr('聊天优化'), 'Chat Boost'); assert.equal(mod.__test.tr('局域网访问'), 'LAN access'); assert.match(mod.__test.tr('若需继续，请在下方输入“我清楚我在做什么”。'), /我清楚我在做什么/);
  active = 'en'; assert.equal(mod.__test.tr('AI 文件读取'), 'AI file reading'); assert.equal(mod.__test.tr('仅工作区'), 'Workspace only');
  assert.match(mod.__test.tr('允许 AI 在需要时自主调用只读文件工具查看文本；不能创建、修改或删除任何文件。默认仅可读取当前会话的工作区。'), /list file names in a directory/);
  assert.match(mod.__test.tr('仅可读取该文件夹内的文件，请填写绝对路径（可以使用 ~ 开头）。保存前会检查文件夹是否存在。'), /files and directories/);
  active = 'ja'; assert.equal(mod.__test.tr('指定文件夹'), '指定フォルダー');
  active = 'zh';
});

test('client version comparison understands stable and prerelease versions', () => {
  const { mod } = makeHarness();
  assert.equal(mod.__test.compareClientVersions('0.1.4', '0.1.3'), 1);
  assert.equal(mod.__test.compareClientVersions('0.1.4', '0.1.4'), 0);
  assert.equal(mod.__test.compareClientVersions('0.1.3', '0.1.4'), -1);
  assert.equal(mod.__test.compareClientVersions('0.4.0', '0.4.0-rc.1'), 1);
  assert.equal(mod.__test.compareClientVersions('0.4.0-alpha.1', '0.4.0-alpha.2'), -1);
});

test('deploy polling pauses while the page is hidden and uses a throttled interval', () => {
  const { mod } = makeHarness();
  assert.equal(mod.__test.DEPLOY_POLL_INTERVAL_MS, 900);
  assert.equal(mod.__test.deployPollingPaused({ visibilityState: 'hidden' }), true);
  assert.equal(mod.__test.deployPollingPaused({ visibilityState: 'visible' }), false);
  assert.equal(mod.__test.deployPollingPaused(null), false);
});

test('phone access link prefers HTTPS and falls back to the dsh-pocket LAN URL', () => {
  const { mod } = makeHarness();
  assert.equal(mod.__test.phoneAccessLink(null), '');
  assert.equal(mod.__test.phoneAccessLink({ installed: true, httpsUrl: 'https://192.168.1.20:3443', lanUrl: 'http://192.168.1.20:3081' }), 'https://192.168.1.20:3443');
  assert.equal(mod.__test.phoneAccessLink({ installed: true, httpsUrl: '', lanUrl: 'http://192.168.1.20:3081' }), 'http://192.168.1.20:3081');
  assert.equal(mod.__test.phoneAccessLink({ installed: true, httpsUrl: '', lanUrl: '' }), '');
});

test('copying a phone link uses the clipboard API and falls back to execCommand', async () => {
  const { mod } = makeHarness();
  let written = '';
  const clipboardEnvironment = { navigator: { clipboard: { async writeText(value) { written = value; } } } };
  assert.equal(await mod.__test.copyTextToClipboard('https://192.168.1.20:3443', clipboardEnvironment), true);
  assert.equal(written, 'https://192.168.1.20:3443');
  let execCopied = false; let removed = false; let selected = false;
  const fallbackEnvironment = {
    navigator: { clipboard: { async writeText() { throw new Error('permission denied'); } } },
    document: { body: { appendChild(node) { this.node = node; }, removeChild(node) { removed = node === this.node; } }, createElement() { return { value: '', style: {}, setAttribute() {}, select() { selected = true; }, setSelectionRange() {} }; }, execCommand(command) { execCopied = command === 'copy'; return true; } },
  };
  assert.equal(await mod.__test.copyTextToClipboard('http://192.168.1.20:3081', fallbackEnvironment), true);
  assert.equal(execCopied, true); assert.equal(selected, true); assert.equal(removed, true);
  const failureEnvironment = { navigator: { clipboard: { async writeText() { throw new Error('denied'); } } }, document: { body: { appendChild() {}, removeChild() {} }, createElement() { return { value: '', style: {}, select() {}, setSelectionRange() {} }; }, execCommand() { return false; } } };
  assert.equal(await mod.__test.copyTextToClipboard('http://192.168.1.20:3081', failureEnvironment), false);
});

test('waiting progress creeps slowly when generation stalls without reaching the finish cap', () => {
  const { mod } = makeHarness(); const creep = mod.__test.progressCreepRatio;
  assert.equal(typeof creep, 'function');
  assert.equal(creep(0), 0);
  assert.ok(creep(1) > 0.33 && creep(1) < 0.36, 'reaches the uniform-speed ramp end after one second');
  const speed = mod.__test.progressCreepSpeed;
  assert.ok(Math.abs(speed(0.5) - speed(1)) < 1e-9, 'speed is uniform across 0.5s..1s');
  assert.ok(speed(0.1) > 0 && Math.abs(speed(0.1) - speed(0.9)) < 1e-9, 'starts at full uniform speed without ramp-up');
  assert.ok(speed(1.1) < speed(1), 'eases only after the first second');
  assert.ok(creep(3) > creep(1) && creep(6) > creep(3), 'keeps moving while waiting');
  assert.ok(creep(60) > 0.77 && creep(60) <= mod.__test.PROGRESS_CREEP.cap);
  assert.ok(creep(30) > creep(15) + 0.02 && creep(45) > creep(30) + 0.02, 'keeps visible progress during long waits instead of freezing');
  assert.ok(speed(20) >= mod.__test.PROGRESS_CREEP.floorSpeed * 0.99 && speed(40) >= mod.__test.PROGRESS_CREEP.floorSpeed * 0.99, 'long waits retain a minimum creep speed');
  assert.ok(creep(120) <= mod.__test.PROGRESS_CREEP.cap && creep(120) > 0.97);
  assert.ok(mod.__test.PROGRESS_CREEP.cap < 0.99, 'leaves room for the finish animation');
  assert.equal(mod.__test.PROGRESS_CREEP.initialCap, 0.78, 'the original ease curve is unchanged before the floor');
  assert.equal(mod.__test.PROGRESS_CREEP.tauSeconds, 2.25, 'creep speed is 2x the previous 4.5s time constant');
  assert.equal(mod.__test.PROGRESS_CREEP.linearSeconds, 1, 'opening second is a constant-speed phase');
});

test('waiting progress appears 500ms after sending and clears when audio is ready', async () => {
  const snapshots = []; const { mod } = makeHarness({ turnDelayMs: 80, speakDelayMs: 950 });
  const engine = new mod.__test.VoiceCallEngine({ preferredMode: 'auto', onSnapshot: value => snapshots.push(value) });
  try {
    await engine.start({ sessionId: 's1' });
    assert.equal(engine.snapshot().waiting, false);
    const run = engine.runTurn('你好');
    assert.equal(engine.snapshot().waiting, false, 'progress waits 500ms before appearing');
    await new Promise(resolve => setTimeout(resolve, 300));
    assert.equal(engine.snapshot().waiting, false, 'no progress bar in the first 500ms of model generation');
    await new Promise(resolve => setTimeout(resolve, 350));
    assert.equal(engine.snapshot().waiting, true, 'progress appears after 500ms while speech synthesis is still running');
    await run;
    assert.equal(engine.snapshot().waiting, false, 'progress disappears when the reply audio is ready to speak');
    assert.ok(snapshots.some(value => value.waiting === true));
    const second = engine.sendText('再来一句');
    await new Promise(resolve => setTimeout(resolve, 300));
    assert.equal(engine.snapshot().waiting, false, 'the next message also waits 500ms before showing progress');
    await new Promise(resolve => setTimeout(resolve, 350));
    assert.equal(engine.snapshot().waiting, true, 'the next message shows the progress after the delay');
    await engine.end();
    assert.equal(engine.snapshot().waiting, false, 'hanging up clears the progress');
    await second.catch(() => {});
  } finally { engine.destroy(); }
});

test('lip-sync volume drives the face but never shakes the head or body posture', () => {
  const { mod } = makeHarness();
  const names = ['ParamMouthOpenY', 'ParamEyeLOpen', 'ParamEyeROpen', 'ParamBreath', 'ParamEyeBallX', 'ParamEyeBallY', 'ParamBodyAngleX', 'ParamBodyAngleY', 'ParamBodyAngleZ', 'ParamAngleX', 'ParamAngleY', 'ParamAngleZ', 'ParamBrowLY', 'ParamBrowRY', 'ParamMouthForm', 'EyeSmile', 'ShoulderY'];
  for (let i = 1; i <= 13; i++) names.push('key' + i);
  const core = { getParameterCount() { return names.length; }, getParameterId(i) { return { getString() { return { s: names[i] }; } }; }, setParameterValueById() {}, addParameterValueById() {} };
  const im = { coreModel: core, width: 852, height: 852, lipSync: true, on() {}, off() {} };
  let level = 0;
  const engine = { phase: 'speaking', autoActive: false, speechHeard: false, audioStartedAt: 1, reveal: { text: '测试一句话。' }, captions: [], stage: null, mouthLevel: 0, readMouthOpen() { level = 1 - level; this.mouthLevel = level; return level; } };
  const driver = new mod.__test.Live2DDriver({ vendor: { CubismFramework: { getIdManager: () => ({ getId: name => name }) } }, model: { internalModel: im }, engine });
  try {
    let prevHead = null, prevHeadStep = null, headD2 = 0, prevBody = null, prevBodyStep = null, bodyD2 = 0;
    for (let i = 0; i < 240; i++) {
      driver.update(16);
      const h = driver.writeState.headY; const b = driver.writeState.bodyY;
      if (prevHead != null) { const step = h - prevHead; if (prevHeadStep != null) headD2 = Math.max(headD2, Math.abs(step - prevHeadStep)); prevHeadStep = step; } prevHead = h;
      if (prevBody != null) { const step = b - prevBody; if (prevBodyStep != null) bodyD2 = Math.max(bodyD2, Math.abs(step - prevBodyStep)); prevBodyStep = step; } prevBody = b;
    }
    assert.ok(headD2 < 0.02, 'syllable-rate lip-sync must not become a head tremor, got ' + headD2.toFixed(4));
    assert.ok(bodyD2 < 0.02, 'syllable-rate lip-sync must not become a body tremor, got ' + bodyD2.toFixed(4));
  } finally { driver.destroy(); }
});


test('breathing stays smooth after long page uptime while relax changes the period', () => {
  let nowMs = 8_400_000; const fakePerformance = { now: () => nowMs };
  const { mod } = makeHarness({ performance: fakePerformance });
  const names = ['ParamMouthOpenY', 'ParamEyeLOpen', 'ParamEyeROpen', 'ParamBreath', 'ParamEyeBallX', 'ParamEyeBallY', 'ParamBodyAngleX', 'ParamBodyAngleY', 'ParamBodyAngleZ', 'ParamAngleX', 'ParamAngleY', 'ParamAngleZ', 'ParamBrowLY', 'ParamBrowRY', 'ParamMouthForm', 'EyeSmile', 'ShoulderY'];
  for (let i = 1; i <= 13; i++) names.push('key' + i);
  const core = { getParameterCount() { return names.length; }, getParameterId(i) { return { getString() { return { s: names[i] }; } }; }, setParameterValueById() {}, addParameterValueById() {} };
  const im = { coreModel: core, width: 852, height: 852, lipSync: true, on() {}, off() {} };
  const engine = { phase: 'speaking', autoActive: false, speechHeard: false, audioStartedAt: 1, reveal: { text: '测试' }, captions: [], stage: { source: 'model', face: 'shy', idle: 'relax' }, readMouthOpen: () => 0 };
  const driver = new mod.__test.Live2DDriver({ vendor: { CubismFramework: { getIdManager: () => ({ getId: name => name }) } }, model: { internalModel: im }, engine });
  try {
    let prevHead = null, prevStep = null, maxStep = 0, maxD2 = 0, prevBreath = null, maxBreathStep = 0;
    for (let i = 0; i < 240; i++) {
      nowMs += 16.7; driver.update(16.7);
      const head = driver.writeState.headY; const breath = driver.writeState.breath;
      if (prevHead != null) { const step = head - prevHead; maxStep = Math.max(maxStep, Math.abs(step)); if (prevStep != null) maxD2 = Math.max(maxD2, Math.abs(step - prevStep)); prevStep = step; }
      if (prevBreath != null) maxBreathStep = Math.max(maxBreathStep, Math.abs(breath - prevBreath));
      prevHead = head; prevBreath = breath;
    }
    assert.ok(driver.idleRelax > 0.4, 'relax moved during the run, so the breathing period really changed');
    assert.ok(maxStep < 0.25, 'head stays smooth after hours of page uptime, got ' + maxStep.toFixed(3));
    assert.ok(maxD2 < 0.02, 'head has no frame-rate tremor after long uptime, got ' + maxD2.toFixed(4));
    assert.ok(maxBreathStep < 0.05, 'breathing advances smoothly with dt, got ' + maxBreathStep.toFixed(4));
  } finally { driver.destroy(); }
});
