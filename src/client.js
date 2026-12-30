/** Whale Voice Call browser half. Plain JS; React and ReactDOM come from the DSH module table. */
window.__ModuleLoader__.load({
  id: 'whale-voice-call',
  factory(require) {
    const React = require('react');
    const ReactDOM = require('react-dom');
    const h = React.createElement;
    const { useState, useEffect, useRef, useMemo, useCallback, useSyncExternalStore } = React;
    const createPortal = ReactDOM.createPortal;

    const EMPTY_SNAPSHOT = { phase: 'idle', status: '', error: '', captions: [], call: null, mode: 'auto', preferredMode: 'auto', lanFallback: false, muted: false, memoryNotice: null, stage: null, waiting: false };
    let storeState = { open: false, requestedSessionId: '', autoStart: false };
    const storeListeners = new Set();
    function setStore(patch) { storeState = Object.assign({}, storeState, patch); for (const fn of [...storeListeners]) { try { fn(); } catch {} } }
    function subscribeStore(fn) { storeListeners.add(fn); return () => storeListeners.delete(fn); }
    function useStore() { return React.useSyncExternalStore(subscribeStore, () => storeState, () => storeState); }
    function openCall(requestedSessionId) { setStore({ open: true, requestedSessionId: requestedSessionId || '', autoStart: true }); }
    function closeCallStore() { setStore({ open: false, requestedSessionId: '', autoStart: false }); }
    function installReasoningLockUi() {
      if (typeof document === 'undefined' || typeof window === 'undefined' || window.__wvcReasoningLockUi) return;
      window.__wvcReasoningLockUi = true;
      const blocked = (event) => {
        try {
          const root = document.documentElement; if (!root || root.dataset.wvcWhale !== '1') return;
          const target = event.target && event.target.closest ? event.target.closest('[role="menuitem"], [role="menuitemradio"], [role="radio"], [role="menuitemcheckbox"]') : null;
          if (!target) return;
          const text = String(target.textContent || '').replace(/\s+/g, ' ').trim();
          if (/^推理等级/.test(text) || /^(Low|High|Max)$/.test(text)) { event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation(); }
        } catch {}
      };
      document.addEventListener('pointerdown', blocked, true);
      document.addEventListener('mousedown', blocked, true);
      document.addEventListener('click', blocked, true);
      document.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowRight') blocked(event); }, true);
    }

    async function api(action, payload, signal) {
      let response;
      try {
        response = await fetch(new URL('whale-voice-call/api/' + action, document.baseURI).toString(), {
          method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload || {}), signal,
        });
      } catch (error) { if (error && error.name === 'AbortError') throw error; throw new Error('连接 DSH 主机失败：' + (error && error.message || error)); }
      if (!response.ok) throw new Error('DSH 主机返回 HTTP ' + response.status);
      let envelope; try { envelope = await response.json(); } catch { throw new Error('主机返回了无法解析的响应'); }
      if (!envelope || envelope.ok !== true) {
        const info = envelope && envelope.error || {}; const error = new Error(info.message || '操作失败'); error.code = info.code || 'UNKNOWN'; if (info.extra !== undefined) error.extra = info.extra; throw error;
      }
      return envelope.value;
    }
    function assetUrl(path) { return new URL('whale-voice-call/api/' + path, document.baseURI).toString(); }
    function hangupSoundUrl(name) { return assetUrl('hangup-sound?name=' + encodeURIComponent(name === 'glass' ? 'glass' : 'wood')); }
    let progressFramesPromise = null;
    let progressAtlasPromise = null;
    let progressAtlasReady = null;
    function decodeProgressFrame(text, y0) {
      const rows = []; if (!text) return rows;
      for (const rowText of String(text).split('/')) {
        const cut = rowText.indexOf(':'); if (cut <= 0) continue;
        const y = y0 + parseInt(rowText.slice(0, cut), 16); const runs = []; const rest = rowText.slice(cut + 1); if (!rest) continue;
        for (const item of rest.split(',')) { const parts = item.split('.'); if (parts.length < 3) continue; runs.push([parseInt(parts[0], 16), parseInt(parts[1], 16), parseInt(parts[2], 16)]); }
        if (runs.length) rows.push([y, runs]);
      }
      return rows;
    }
    function loadProgressFrames() {
      if (!progressFramesPromise) progressFramesPromise = fetch(assetUrl('progress-frames.json?v=4'), { credentials: 'same-origin' }).then(response => { if (!response.ok) throw new Error('HTTP ' + response.status); return response.json(); }).catch(error => { progressFramesPromise = null; try { console.warn('[whale-voice-call] progress frames unavailable', error && error.message || error); } catch {} return null; });
      return progressFramesPromise;
    }
    /** Bake the 384 motion-interpolated frames once into 400x130 transparent atlases; playback becomes two small GPU blits per tick. */
    function prepareProgressAtlas() {
      if (progressAtlasPromise) return progressAtlasPromise;
      progressAtlasPromise = loadProgressFrames().then(data => new Promise(resolve => {
        if (!data || !Array.isArray(data.frames) || !data.frames.length || typeof document === 'undefined') { resolve(null); return; }
        const cellW = 400, cellH = 130, cols = 4, rows = 12, perAtlas = 48, total = data.frames.length, y0 = Number(data.y0) || 170, levels = Number(data.levels) || 15;
        const vectorScale = Number(data.vectorScale) || 0.5;
        const atlasCount = Math.max(1, Math.ceil(total / perAtlas));
        const targets = [];
        for (let i = 0; i < atlasCount; i++) { const canvas = document.createElement('canvas'); canvas.width = cols * cellW; canvas.height = rows * cellH; const ctx = canvas.getContext('2d'); if (!ctx) { resolve(null); return; } targets.push({ canvas, ctx }); }
        const atlas = { cellW, cellH, cols, rows, perAtlas, total, y0, levels, atlases: targets.map(item => item.canvas) };
        let index = 0;
        const paint = (limit) => {
          const end = Math.min(total, index + limit);
          for (; index < end; index++) {
            const rowsData = decodeProgressFrame(data.frames[index], y0);
            const which = Math.floor(index / perAtlas); const local = index % perAtlas; const col = local % cols; const row = Math.floor(local / cols); const ctx = targets[which].ctx;
            ctx.save(); ctx.beginPath(); ctx.rect(col * cellW, row * cellH, cellW, cellH); ctx.clip(); ctx.translate(col * cellW, row * cellH); ctx.scale(vectorScale, vectorScale); ctx.fillStyle = '#ffffff';
            for (const [rowY, runs] of rowsData) for (const run of runs) { ctx.globalAlpha = run[2] / levels; ctx.fillRect(run[0], rowY - y0, run[1], 1); }
            ctx.restore();
          }
          if (index < total) setTimeout(() => paint(4), 0); else { progressAtlasReady = atlas; resolve(atlas); }
        };
        paint(4);
      })).catch(error => { progressAtlasPromise = null; try { console.warn('[whale-voice-call] progress atlas unavailable', error && error.message || error); } catch {} return null; });
      return progressAtlasPromise;
    }
    /** Progress combines real generated units (LLM characters + synthesized PCM bytes) with a slow visual creep while waiting. */
    function generationProgress(llmChars, ttsBytes, ttsExpectedBytes) {
      const llm = 1 - Math.exp(-Math.pow(Math.max(0, (Number(llmChars) || 0)) / 120, 1.6));
      const expected = Math.max(48000, Number(ttsExpectedBytes) || 96000);
      const tts = 1 - Math.exp(-Math.pow(Math.max(0, (Number(ttsBytes) || 0)) / expected * 1.2, 1.6));
      return Math.max(0, Math.min(0.985, 0.42 * llm + 0.56 * tts));
    }
    /** Advance displayed frames at most maxStep per tick so the fine sequence advances smoothly without visual jumps. */
    function advanceProgressFrame(current, target, maxStep = 1) {
      const from = Number.isFinite(current) ? current : 0; const to = Number.isFinite(target) ? target : from;
      return to > from ? Math.min(to, from + Math.max(0, Number(maxStep) || 0)) : from;
    }
    // Keep the original uniform first second and the original exponential ease. Its tail used to decay below
    // one visible frame per second after ~8s and then freeze at 0.78; a slow linear floor now keeps the bar
    // visibly alive through long waits without jumping to the finish before audio is ready.
    const PROGRESS_CREEP = Object.freeze({ cap: 0.98, initialCap: 0.78, tauSeconds: 2.25, linearSeconds: 1, floorSpeed: 0.005 });
    const PROGRESS_CREEP_RATE = PROGRESS_CREEP.initialCap / PROGRESS_CREEP.tauSeconds;
    const PROGRESS_CREEP_EDGE = PROGRESS_CREEP_RATE * PROGRESS_CREEP.linearSeconds;
    const PROGRESS_CREEP_TAIL_TAU = (PROGRESS_CREEP.initialCap - PROGRESS_CREEP_EDGE) / PROGRESS_CREEP_RATE;
    const PROGRESS_CREEP_FLOOR_AT = PROGRESS_CREEP.linearSeconds + PROGRESS_CREEP_TAIL_TAU * Math.log(PROGRESS_CREEP_RATE / PROGRESS_CREEP.floorSpeed);
    const PROGRESS_CREEP_FLOOR_RATIO = PROGRESS_CREEP.initialCap - (PROGRESS_CREEP.initialCap - PROGRESS_CREEP_EDGE) * Math.exp(-(PROGRESS_CREEP_FLOOR_AT - PROGRESS_CREEP.linearSeconds) / PROGRESS_CREEP_TAIL_TAU);
    const PROGRESS_CREEP_CAP_AT = PROGRESS_CREEP_FLOOR_AT + (PROGRESS_CREEP.cap - PROGRESS_CREEP_FLOOR_RATIO) / PROGRESS_CREEP.floorSpeed;
    /** First second is a uniform-speed ramp; afterwards it eases asymptotically to the cap. */
    function progressCreepRatio(elapsedSeconds) {
      const elapsed = Math.max(0, Number(elapsedSeconds) || 0);
      if (elapsed <= PROGRESS_CREEP.linearSeconds) return PROGRESS_CREEP_RATE * elapsed;
      if (elapsed <= PROGRESS_CREEP_FLOOR_AT) return PROGRESS_CREEP.initialCap - (PROGRESS_CREEP.initialCap - PROGRESS_CREEP_EDGE) * Math.exp(-(elapsed - PROGRESS_CREEP.linearSeconds) / PROGRESS_CREEP_TAIL_TAU);
      if (elapsed >= PROGRESS_CREEP_CAP_AT) return PROGRESS_CREEP.cap;
      return Math.min(PROGRESS_CREEP.cap, PROGRESS_CREEP_FLOOR_RATIO + (elapsed - PROGRESS_CREEP_FLOOR_AT) * PROGRESS_CREEP.floorSpeed);
    }
    /** Instantaneous progress speed (per second); constant for 0..1s so the opening motion never accelerates from a crawl. */
    function progressCreepSpeed(elapsedSeconds) {
      const elapsed = Math.max(0, Number(elapsedSeconds) || 0);
      if (elapsed <= PROGRESS_CREEP.linearSeconds) return PROGRESS_CREEP_RATE;
      if (elapsed <= PROGRESS_CREEP_FLOOR_AT) return PROGRESS_CREEP_RATE * Math.exp(-(elapsed - PROGRESS_CREEP.linearSeconds) / PROGRESS_CREEP_TAIL_TAU);
      if (elapsed >= PROGRESS_CREEP_CAP_AT) return 0;
      return PROGRESS_CREEP.floorSpeed;
    }

    const HANGUP_SOUND_OPTIONS = [
      { id: 'wood', label: '暖木轻扣（默认）', description: '两下温暖的木质轻扣，干脆低调。' },
      { id: 'glass', label: '玻璃风铃', description: '玻璃风铃下行散开，清透轻亮。' },
    ];
    function cardUrl(date, format, download, version) {
      const url = new URL('whale-voice-call/api/card-file', document.baseURI);
      url.searchParams.set('date', date); url.searchParams.set('format', format || 'png');
      if (download) url.searchParams.set('download', '1');
      if (version) url.searchParams.set('v', String(version));
      return url.toString();
    }
    function formatClock(ms) {
      const sec = Math.max(0, Math.floor((Number(ms) || 0) / 1000)); const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
      return h > 0 ? h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0') : String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    }
    function formatRefreshTime(ms) {
      const value = Number(ms); if (!Number.isFinite(value) || value <= 0) return '尚未刷新';
      try {
        const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Shanghai', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(value));
        const part = type => (parts.find(item => item.type === type) || {}).value || '';
        return part('month') + '-' + part('day') + ' ' + String(Number(part('hour')) || 0) + ':' + part('minute');
      } catch {
        const shifted = new Date(value + 8 * 3600 * 1000); const pad = n => String(n).padStart(2, '0');
        return pad(shifted.getUTCMonth() + 1) + '-' + pad(shifted.getUTCDate()) + ' ' + shifted.getUTCHours() + ':' + pad(shifted.getUTCMinutes());
      }
    }
    function sessionListItems(result) { if (Array.isArray(result)) return result; return result && Array.isArray(result.items) ? result.items : []; }
    function sessionListRefreshedAt(result) { if (!result || Array.isArray(result)) return 0; const value = Number(result.refreshedAt); return Number.isFinite(value) && value > 0 ? value : 0; }
    const DEPLOY_BUSY_PHASES = ['checking', 'downloading', 'loading', 'cancelling'];
    const DEPLOY_STEP_LABELS = { check: '检查本地运行环境', model: '准备 SenseVoice 模型', vad: '准备语音检测模型', verify: '校验识别资源', load: '加载本地识别模型' };
    const DEPLOY_STEP_STATES = { pending: '待开始', running: '进行中', complete: '已完成', failed: '失败', cancelled: '已取消' };
    const DEPLOY_PHASE_TEXT = { unprepared: '尚未部署', checking: '正在检查本地运行环境…', downloading: '正在下载本地语音模型…', loading: '正在加载本地识别模型…', cancelling: '正在取消部署…', cancelled: '部署已取消', failed: '安装失败', missing: '没有找到本地语音识别服务', unavailable: '本地语音识别不可用', ready: '本地语音模型已就绪', standby: '本地语音模型已就绪', waking: '本地语音模型已就绪' };
    function deploymentPhase(speech) { if (!speech) return 'missing'; return speech.phase || (speech.preparation && speech.preparation.phase) || 'unprepared'; }
    function deploymentStepLabel(kind) { return DEPLOY_STEP_LABELS[kind] || '准备本地识别资源'; }
    function formatBytes(bytes) {
      const value = Number(bytes); if (!Number.isFinite(value) || value <= 0) return '0 B';
      if (value < 1024) return Math.round(value) + ' B';
      const units = ['KB', 'MB', 'GB', 'TB']; let size = value, index = -1;
      do { size /= 1024; index++; } while (size >= 1024 && index < units.length - 1);
      let text = size >= 100 ? size.toFixed(0) : size >= 10 ? size.toFixed(1) : size.toFixed(2);
      text = text.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');
      return text + ' ' + units[index];
    }
    function deploymentResourceLabel(resource) {
      const name = String(resource || '');
      if (/vad/i.test(name) && /\.onnx$/i.test(name)) return '语音检测模型';
      if (/tokens\.txt$/i.test(name)) return '识别词表';
      if (/\.onnx$/i.test(name)) return 'SenseVoice 语音识别模型';
      return '本地语音模型';
    }
    function deploymentProgress(prep) {
      if (!prep || typeof prep !== 'object') return null;
      const phase = prep.phase; const steps = Array.isArray(prep.steps) ? prep.steps : []; const total = steps.length;
      if (phase === 'checking' || phase === 'cancelling' || phase === 'unprepared') return null;
      if (phase === 'ready' || phase === 'standby') return 1;
      if (phase === 'downloading' && !(Number(prep.totalBytes) > 0)) return null;
      if (total) {
        const done = steps.filter(step => step && step.status === 'complete').length;
        if (phase === 'downloading') {
          const ratio = Math.min(1, Math.max(0, Number(prep.completedBytes) || 0) / Number(prep.totalBytes));
          const running = steps.some(step => step && step.status === 'running');
          return Math.min(1, (done + (running ? ratio : 0)) / total);
        }
        return Math.min(1, done / total);
      }
      return phase === 'downloading' ? Math.min(1, Math.max(0, Number(prep.completedBytes) || 0) / Number(prep.totalBytes)) : null;
    }
    function deploymentFailureReason(prep, fallback) {
      if (fallback) return String(fallback);
      const info = prep && typeof prep === 'object' ? prep : {};
      const download = info.download && typeof info.download === 'object' ? info.download : null;
      if (download) {
        const label = deploymentResourceLabel(download.resource);
        const reasons = {
          network: '网络连接中断了，请检查网络后重试。',
          dns: '无法解析模型下载地址，请检查 DNS 或网络设置后重试。',
          timeout: '下载超时了，请检查网络后重试。',
          certificate: '下载地址的 HTTPS 证书校验失败，请检查系统时间、代理或证书设置后重试。',
          http: '模型服务器返回了错误' + (download.status ? '（HTTP ' + download.status + '）' : '') + '，请稍后再试。',
          integrity: '下载的模型文件校验失败，可能没有下载完整，请重试。',
          storage: '保存模型时磁盘写入失败，请检查磁盘空间和目录权限后重试。',
          unknown: '下载模型时发生未知错误，请检查网络后再试。',
        };
        return '下载「' + label + '」失败：' + (reasons[download.reason] || reasons.unknown);
      }
      const steps = Array.isArray(info.steps) ? info.steps : [];
      const failedStep = steps.find(step => step && step.status === 'failed');
      if (failedStep) {
        if (failedStep.kind === 'check') return '检查本地运行环境时失败，请确认 DSH 的语音输入组件可用后重试。';
        if (failedStep.kind === 'model' || failedStep.kind === 'vad') return '准备本地语音模型时失败，请检查网络连接和磁盘空间后重试。';
        if (failedStep.kind === 'verify') return '校验本地模型资源时失败，请重试。';
        if (failedStep.kind === 'load') return '加载本地识别模型时失败，请重启 DSH 或重新部署。';
      }
      if (info.phase === 'unavailable') return '本地语音识别当前不可用，请确认 DSH 的语音输入组件已启用。';
      if (info.phase === 'missing') return '没有找到本地语音识别服务，请确认 DSH 的语音输入组件已启用。';
      if (info.phase === 'cancelled') return '部署已取消，可以重新部署。';
      if (info.phase === 'unprepared') return '部署没有开始，请重试。';
      return '本地语音模型部署没有完成，请检查网络连接和磁盘空间后重试。';
    }
    function cloneSettings(settings) { return JSON.parse(JSON.stringify(settings)); }
    const VAD_CONFIG = Object.freeze({ silenceMs: 700, pollMs: 40, calibrateMs: 350, startGateMs: 320 });
    function modelText(model) { return model && model.model ? model.model : '未知模型'; }
    function pcm16ToBase64(pcm) {
      const bytes = new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength); let binary = ''; const chunk = 0x8000;
      for (let i = 0; i < bytes.length; i += chunk) binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
      return btoa(binary);
    }
    function pcmBytesToInt16(bytes) {
      const view = bytes instanceof DataView ? bytes : new DataView(bytes.buffer, bytes.byteOffset || 0, bytes.byteLength);
      const count = Math.floor(view.byteLength / 2); const out = new Int16Array(count);
      for (let i = 0; i < count; i++) out[i] = view.getInt16(i * 2, true);
      return out;
    }
    function sliceFloatChunks(chunks, startFrame, endFrame) {
      const list = Array.isArray(chunks) ? chunks : []; const out = []; let cursor = 0;
      for (const chunk of list) { if (!chunk || !chunk.length) continue; const chunkStart = cursor; const chunkEnd = cursor + chunk.length; cursor = chunkEnd; if (chunkEnd <= startFrame || chunkStart >= endFrame) continue; const from = Math.max(0, startFrame - chunkStart); const to = Math.min(chunk.length, endFrame - chunkStart); if (to > from) out.push(chunk.subarray(from, to)); }
      return out;
    }
    function floatChunksToPcm16(chunks, sourceRate, targetRate) {
      targetRate = Number(targetRate) || 16000; const rate = Number(sourceRate) || targetRate;
      const list = Array.isArray(chunks) ? chunks : []; let total = 0; for (const chunk of list) total += chunk && chunk.length || 0;
      const frames = Math.max(1, Math.floor(total * targetRate / rate)); const out = new Int16Array(total ? frames : 0); if (!total) return out;
      const all = new Float32Array(total); let at = 0; for (const chunk of list) { if (chunk && chunk.length) { all.set(chunk, at); at += chunk.length; } }
      const ratio = rate / targetRate;
      for (let i = 0; i < frames; i++) { const pos = i * ratio; const i0 = Math.min(total - 1, Math.floor(pos)); const i1 = Math.min(total - 1, i0 + 1); const frac = pos - i0; let v = all[i0] * (1 - frac) + all[i1] * frac; if (!Number.isFinite(v)) v = 0; v = Math.max(-1, Math.min(1, v)); out[i] = v < 0 ? Math.round(v * 32768) : Math.round(v * 32767); }
      return out;
    }
    async function blobToPcm16(blob, targetRate) {
      targetRate = targetRate || 16000;
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) throw new Error('这个浏览器不支持音频解码，请改用文字输入。');
      const ctx = new AC(); let decoded;
      try { const buffer = await blob.arrayBuffer(); decoded = await ctx.decodeAudioData(buffer); }
      catch (error) { throw new Error('浏览器无法解码这段录音：' + (error && error.message || error)); }
      finally { try { await ctx.close(); } catch {} }
      const frames = Math.max(1, Math.floor(decoded.duration * targetRate)); const out = new Int16Array(frames);
      const channels = Math.min(2, decoded.numberOfChannels); const data = []; for (let c = 0; c < channels; c++) data.push(decoded.getChannelData(c));
      const ratio = decoded.sampleRate / targetRate; const len = decoded.length;
      for (let i = 0; i < frames; i++) { const pos = i * ratio; const i0 = Math.min(len - 1, Math.floor(pos)); const i1 = Math.min(len - 1, i0 + 1); const frac = pos - i0; let sum = 0; for (let c = 0; c < channels; c++) sum += data[c][i0] * (1 - frac) + data[c][i1] * frac; let v = sum / channels; if (!Number.isFinite(v)) v = 0; v = Math.max(-1, Math.min(1, v)); out[i] = v < 0 ? Math.round(v * 32768) : Math.round(v * 32767); }
      return out;
    }

    class VoiceCallEngine {
      constructor(options) {
        this.onSnapshot = options.onSnapshot; this.preferredMode = options.preferredMode === 'tap' ? 'tap' : 'auto';
        this.call = null; this.captions = []; this.phase = 'idle'; this.status = ''; this.error = ''; this.memoryNotice = null; this.muted = false;
        this.processing = false; this.ended = false; this.destroyed = false; this.lastMemorySeen = null; this.replyWaiting = false; this.waitingVisible = false; this.replyWaitTimer = null;
        this.playCtx = null; this.playAnalyser = null; this.playbackGen = 0; this.playbackSources = []; this.playbackPromises = []; this.nextPlayAt = 0; this.audioStartedAt = 0; this.activeSources = 0;
        this.mouthEnv = 0; this.mouthPeak = 0.08; this.lastMouthAt = 0; this.mouthSamples = null;
        this.captionSeq = 0; this.reveal = null; this.revealTimer = null; this.stage = null;
        this.silenceTimers = []; this.silenceEpoch = 0; this.nudgeBusy = false; this.lastUserSpeechAt = 0;
        this.micStream = null; this.micCtx = null; this.micAnalyser = null; this.micSource = null; this.autoActive = false; this.vadTimer = null; this.mediaRecorder = null; this.pcmTap = null; this.pcmSink = null; this.pcmChunks = []; this.pcmFrames = 0; this.pcmCaptureActive = false; this.pcmSourceRate = 0;
        this.memoryTimer = null; this.noticeTimer = null; this.starting = false; this.startCancelled = false; this.startController = null;
        const secureContext = typeof window === 'undefined' || window.isSecureContext !== false;
        this.lanFallback = !(secureContext && typeof navigator !== 'undefined' && navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function');
      }
      effectiveMode() { return this.lanFallback ? 'recorder' : this.preferredMode; }
      snapshot() { return { phase: this.phase, status: this.status, error: this.error, captions: this.captions.slice(-40), call: this.call, mode: this.effectiveMode(), preferredMode: this.preferredMode, lanFallback: this.lanFallback, muted: this.muted, memoryNotice: this.memoryNotice, stage: this.stage, waiting: this.replyWaiting === true && this.waitingVisible === true }; }
      emit() { if (!this.destroyed) { try { this.onSnapshot(this.snapshot()); } catch {} } }
      clearReplyWaitTimer() { if (this.replyWaitTimer) { clearTimeout(this.replyWaitTimer); this.replyWaitTimer = null; } }
      startReplyWaiting() {
        this.clearReplyWaitTimer(); this.replyWaiting = true; this.waitingVisible = false;
        this.replyWaitTimer = setTimeout(() => { this.replyWaitTimer = null; if (this.destroyed || !this.replyWaiting) return; this.waitingVisible = true; this.emit(); }, 500);
        if (this.replyWaitTimer && typeof this.replyWaitTimer.unref === 'function') this.replyWaitTimer.unref();
      }
      stopReplyWaiting() { this.clearReplyWaitTimer(); this.replyWaiting = false; this.waitingVisible = false; }
      ensurePlayCtx() {
        if (!this.playCtx) {
          const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
          this.playCtx = new AC();
          try {
            if (typeof this.playCtx.createAnalyser === 'function') {
              this.playAnalyser = this.playCtx.createAnalyser(); this.playAnalyser.fftSize = 512; this.playAnalyser.smoothingTimeConstant = 0;
              this.playAnalyser.connect(this.playCtx.destination);
            }
          } catch { this.playAnalyser = null; }
        }
        if (this.playCtx.state === 'suspended') { try { this.playCtx.resume().catch(() => {}); } catch {} }
        return this.playCtx;
      }
      pushCaption(role, text, options = {}) {
        const entry = { id: 'c' + (++this.captionSeq), role, text: String(text ?? ''), at: options.at || Date.now() };
        if (options.animate) entry.animate = true;
        if (options.visibleChars !== undefined) entry.visibleChars = options.visibleChars;
        this.captions.push(entry); this.captions = this.captions.slice(-40); return entry;
      }
      clearSilenceTimers() {
        this.silenceEpoch++;
        for (const timer of this.silenceTimers) { try { clearTimeout(timer); } catch {} }
        this.silenceTimers = [];
      }
      scheduleSilenceTimers({ freshStart = false, attach = false } = {}) {
        this.clearSilenceTimers();
        const call = this.call; if (!call || this.ended || this.destroyed) return;
        const epoch = this.silenceEpoch; const now = Date.now();
        const startedAt = Number(call.startedAt) || now;
        const lastUser = Number(this.lastUserSpeechAt) || Number(call.lastUserSpeechAt) || startedAt;
        this.lastUserSpeechAt = lastUser;
        const arm = (kind, fireAt) => {
          let delay = fireAt - now;
          if (delay <= 0) { if (attach) return; delay = 250; }
          const timer = setTimeout(() => {
            this.silenceTimers = this.silenceTimers.filter(item => item !== timer);
            if (epoch !== this.silenceEpoch || this.call !== call || this.destroyed || this.ended) return;
            this.handleSilenceDue(kind);
          }, Math.max(20, delay));
          if (timer && typeof timer.unref === 'function') timer.unref();
          this.silenceTimers.push(timer);
        };
        if (freshStart && !attach) arm('opener', startedAt + 5000);
        for (const [kind, ms] of [['silence-30', 30000], ['silence-60', 60000], ['silence-120', 120000]]) arm(kind, lastUser + ms);
      }
      noteUserSpeech() {
        this.lastUserSpeechAt = Date.now();
        if (this.call) this.call = Object.assign({}, this.call, { lastUserSpeechAt: this.lastUserSpeechAt });
        this.scheduleSilenceTimers({ freshStart: false, attach: false });
      }
      handleSilenceDue(kind) {
        if (this.destroyed || this.ended || !this.call || this.processing || this.nudgeBusy) return;
        if (['connecting', 'transcribing', 'thinking', 'speaking', 'ending', 'recording'].includes(this.phase)) return;
        if (this.phase === 'listening' && this.speechHeard) return;
        if (kind === 'opener') {
          const startedAt = Number(this.call.startedAt) || 0;
          if (startedAt && Date.now() - startedAt < 4500) return;
        } else {
          const expected = kind === 'silence-30' ? 30000 : kind === 'silence-60' ? 60000 : 120000;
          if (this.lastUserSpeechAt && Date.now() - this.lastUserSpeechAt + 500 < expected) return;
        }
        this.fireSilenceNudge(kind).catch(() => {});
      }
      async fireSilenceNudge(kind) {
        if (this.processing || this.nudgeBusy || this.ended || this.destroyed || !this.call) return;
        this.processing = true; this.nudgeBusy = true; this.stopMicWork(); this.error = ''; this.phase = 'thinking'; this.status = ''; this.emit();
        try {
          const result = await api('call.nudge', { callId: this.call.id, kind });
          if (this.destroyed || this.ended || !this.call || !result) return;
          if (result.speak) {
            const entry = this.pushCaption('assistant', result.assistantText || '', { animate: true, visibleChars: 0 });
            this.emit(); await this.speakSegments(result.segments || [], result.callId, { entry, stage: result.stage, text: result.assistantText || '' });
          }
        } catch (error) {
          if (!this.destroyed) {
            const code = error && error.code;
            if (!['TURN_BUSY', 'SESSION_BUSY', 'NO_ACTIVE_CALL', 'BAD_NUDGE'].includes(code)) { this.error = error && error.message || String(error); this.emit(); }
          }
        } finally {
          this.processing = false; this.nudgeBusy = false;
          if (!this.destroyed && !this.ended && this.call) await this.afterTurnReady();
        }
      }
      resetTurnState() {
        this.processing = false; this.ended = false; this.error = ''; this.captions = []; this.memoryNotice = null; this.muted = false; this.lastMemorySeen = null; this.stage = null;
        this.stopReplyWaiting();
        this.clearSilenceTimers(); this.stopReveal(true); clearInterval(this.memoryTimer); this.memoryTimer = null; clearTimeout(this.noticeTimer); this.noticeTimer = null; this.stopMicWork(); this.stopPlayback();
        this.captionSeq = 0; this.lastUserSpeechAt = 0;
      }
      async start(options) {
        if (this.processing) return false;
        this.resetTurnState(); this.call = null; this.phase = 'connecting'; this.status = '正在接通…'; this.emit(); this.ensurePlayCtx();
        this.starting = true; this.startCancelled = false; const controller = new AbortController(); this.startController = controller;
        try {
          const sessionId = options && options.sessionId; const response = await api('call.start', sessionId ? { sessionId } : {}, controller.signal);
          if (this.destroyed) return false;
          if (this.startCancelled) { if (response && response.call) { try { await api('call.end', { callId: response.call.id }); } catch {} } this.call = null; this.phase = 'idle'; this.status = ''; this.error = ''; this.emit(); return false; }
          this.call = response.call; this.captions = (response.call.transcript || []).slice(-40).map((entry, index) => ({ id: 'h' + index + '-' + (entry.at || ''), role: entry.role, text: entry.text, at: entry.at }));
          this.lastMemorySeen = response.call.lastMemoryUpdate && response.call.lastMemoryUpdate.id || null;
          this.lastUserSpeechAt = Number(response.call.lastUserSpeechAt) || Number(response.call.startedAt) || Date.now();
          this.emit(); this.chime(); this.startMemoryPoll(); await this.afterCallConnected();
          if (!this.destroyed && !this.ended && this.call) this.scheduleSilenceTimers({ freshStart: true });
          return true;
        } catch (error) {
          if (this.destroyed) return false;
          if (this.startCancelled) { this.call = null; this.phase = 'idle'; this.status = ''; this.error = ''; this.emit(); return false; }
          this.call = null; this.phase = 'idle'; this.status = ''; this.error = error && error.message || String(error); this.emit(); return false;
        } finally { if (this.startController === controller) this.startController = null; this.starting = false; }
      }
      async cancelStart() {
        if (!this.starting && this.phase !== 'connecting') return;
        this.startCancelled = true; const controller = this.startController; try { if (controller) controller.abort(); } catch {}
        await new Promise(resolve => setTimeout(resolve, 320));
        for (let i = 0; i < 4; i++) { try { const state = await api('state', {}); if (state && state.activeCall) { try { await api('call.end', { callId: state.activeCall.id }); } catch {} break; } } catch {} if (i < 3) await new Promise(resolve => setTimeout(resolve, 220)); }
        this.call = null; this.phase = 'idle'; this.status = ''; this.error = ''; this.processing = false; this.clearSilenceTimers(); this.emit();
      }
      async attach(call) {
        if (!call) return; this.resetTurnState(); this.call = call;
        this.captions = (call.transcript || []).slice(-40).map((entry, index) => ({ id: 'h' + index + '-' + (entry.at || ''), role: entry.role, text: entry.text, at: entry.at }));
        this.lastMemorySeen = call.lastMemoryUpdate && call.lastMemoryUpdate.id || null;
        this.lastUserSpeechAt = Number(call.lastUserSpeechAt) || Number(call.startedAt) || Date.now();
        this.phase = 'idle'; this.status = ''; this.ensurePlayCtx(); this.emit(); this.startMemoryPoll(); await this.afterCallConnected();
        if (!this.destroyed && !this.ended && this.call) this.scheduleSilenceTimers({ freshStart: false, attach: true });
      }
      async afterCallConnected() {
        if (!this.call || this.ended) return;
        if (this.lanFallback) { this.phase = 'idle'; this.status = '当前是 HTTP 页面：请使用 HTTPS 安全入口直接开麦，或选择系统录音文件。'; this.emit(); return; }
        if (this.preferredMode === 'auto') await this.startAuto(); else { this.phase = 'idle'; this.status = '点一下说话'; this.emit(); }
      }
      chime() { const ctx = this.playCtx; if (!ctx) return; try { const now = ctx.currentTime + 0.03; const notes = [[660, 0, 0.11], [880, 0.14, 0.15]]; for (const note of notes) { const osc = ctx.createOscillator(), gain = ctx.createGain(); osc.type = 'sine'; osc.frequency.value = note[0]; gain.gain.setValueAtTime(0.0001, now + note[1]); gain.gain.exponentialRampToValueAtTime(0.035, now + note[1] + 0.02); gain.gain.exponentialRampToValueAtTime(0.0001, now + note[1] + note[2]); osc.connect(gain); gain.connect(ctx.destination); osc.start(now + note[1]); osc.stop(now + note[1] + note[2] + 0.03); } } catch {} }
      async ensureMic() {
        if (this.lanFallback) { const message = '当前 HTTP 页面不能直接调用手机麦克风，请改用 HTTPS 安全入口。'; this.error = message; throw new Error(message); }
        if (this.micStream) {
          const tracks = typeof this.micStream.getAudioTracks === 'function' ? this.micStream.getAudioTracks() : (typeof this.micStream.getTracks === 'function' ? this.micStream.getTracks() : []);
          const live = tracks.length > 0 && tracks.every(track => !track || track.readyState !== 'ended');
          if (live && this.micCtx && this.micAnalyser) {
            if (this.micCtx.state === 'suspended') { try { await this.micCtx.resume(); } catch {} }
            return;
          }
          try { for (const track of tracks) if (track && typeof track.stop === 'function') track.stop(); } catch {}
          this.micStream = null; this.micCtx = null; this.micAnalyser = null; this.micSource = null; this.pcmTap = null; this.pcmSink = null;
        }
        try { this.micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 }, video: false }); }
        catch (error) { let message = '没有拿到麦克风权限，请在浏览器或系统设置里允许使用麦克风后重试。'; if (error && error.name === 'NotFoundError') message = '没有找到可用的麦克风。'; else if (error && error.name === 'NotReadableError') message = '麦克风正被其他程序占用，或者暂时无法读取。'; else if (error && error.name === 'SecurityError') message = '当前页面不允许使用麦克风。'; this.error = message; throw new Error(message); }
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) { const message = '当前浏览器不支持实时麦克风处理，请改用支持开麦的页面。'; this.error = message; throw new Error(message); }
        this.micCtx = new AC(); try { await this.micCtx.resume(); } catch {}
        this.micSource = this.micCtx.createMediaStreamSource(this.micStream); this.micAnalyser = this.micCtx.createAnalyser(); this.micAnalyser.fftSize = 1024; this.micAnalyser.smoothingTimeConstant = 0.2; this.micSource.connect(this.micAnalyser);
      }
      installPcmTap() {
        if (this.pcmTap) return true;
        if (!this.micCtx || !this.micSource) return false;
        try {
          const create = this.micCtx.createScriptProcessor || this.micCtx.createJavaScriptNode;
          if (typeof create !== 'function') return false;
          const tap = create.call(this.micCtx, 2048, 1, 1);
          const sink = typeof this.micCtx.createGain === 'function' ? this.micCtx.createGain() : null; if (sink && sink.gain) sink.gain.value = 0;
          tap.onaudioprocess = (event) => {
            if (!this.pcmCaptureActive || this.destroyed || this.ended) return;
            try { const input = event && event.inputBuffer; const data = input && typeof input.getChannelData === 'function' ? input.getChannelData(0) : null; if (data && data.length) { this.pcmChunks.push(new Float32Array(data)); this.pcmFrames += data.length; } } catch {}
          };
          this.micSource.connect(tap); if (sink) { tap.connect(sink); sink.connect(this.micCtx.destination); }
          this.pcmTap = tap; this.pcmSink = sink; return true;
        } catch { this.pcmTap = null; this.pcmSink = null; return false; }
      }
      createRecorder(purpose) {
        const chunks = []; const mr = new MediaRecorder(this.micStream); mr.__wvcPurpose = purpose;
        mr.ondataavailable = (event) => { if (event.data && event.data.size > 0) chunks.push(event.data); };
        mr.onstop = () => {
          if (this.mediaRecorder === mr) this.mediaRecorder = null; if (this.destroyed) return;
          const finalPurpose = mr.__wvcPurpose || purpose; if (finalPurpose === 'abort') return;
          if (finalPurpose === 'auto-reset') { if (this.autoActive && !this.processing && !this.ended && this.call) { try { this.startAutoSegment(); this.scheduleVad(); } catch (error) { this.failMic(error); } } return; }
          const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' }); this.processRecorderBlob(blob);
        };
        this.mediaRecorder = mr; mr.start(); return mr;
      }
      failMic(error) { const message = error && error.message || String(error); this.error = message; this.autoActive = false; if (this.vadTimer) { clearTimeout(this.vadTimer); this.vadTimer = null; } this.phase = 'idle'; this.status = '检查麦克风权限后可以再试'; this.emit(); }
      async startAuto() {
        if (this.processing || this.nudgeBusy || this.ended || !this.call || this.lanFallback || this.preferredMode !== 'auto' || this.muted) return;
        try { await this.ensureMic(); } catch (error) { this.phase = 'idle'; this.status = '检查麦克风权限后可以再试'; this.emit(); return; }
        if (this.micCtx && this.micCtx.state === 'suspended') { try { await this.micCtx.resume(); } catch {} }
        if (this.processing || this.nudgeBusy || this.ended || !this.call || this.preferredMode !== 'auto' || this.muted) return;
        try { this.autoActive = false; if (this.vadTimer) { clearTimeout(this.vadTimer); this.vadTimer = null; } this.autoActive = true; this.startAutoSegment(); this.phase = 'listening'; this.status = '我在听…'; this.error = ''; this.emit(); this.scheduleVad(); }
        catch (error) { this.failMic(error); }
      }
      startAutoSegment() {
        if (!this.autoActive || !this.micStream || this.processing || this.ended) return;
        this.recStartedAt = performance.now(); this.speechHeard = false; this.speechStartedAt = 0; this.lastVoiceAt = 0; this.noiseFloor = 0.006; this.calibrateUntil = performance.now() + VAD_CONFIG.calibrateMs;
        if (this.installPcmTap()) { this.pcmChunks = []; this.pcmFrames = 0; this.pcmSourceRate = Number(this.micCtx && this.micCtx.sampleRate) || 48000; this.pcmCaptureActive = true; return; }
        this.pcmCaptureActive = false; this.createRecorder('auto');
      }
      scheduleVad() { if (this.vadTimer) clearTimeout(this.vadTimer); this.vadTimer = setTimeout(() => this.vadLoop(), VAD_CONFIG.pollMs); }
      vadLoop() {
        this.vadTimer = null; if (!this.autoActive || !this.micAnalyser || this.processing || this.ended) return;
        try {
          if (this.micCtx && this.micCtx.state === 'suspended') { try { this.micCtx.resume().catch(() => {}); } catch {} }
          const now = performance.now(); const samples = new Float32Array(this.micAnalyser.fftSize); this.micAnalyser.getFloatTimeDomainData(samples);
          let sum = 0; for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i]; const rms = Math.sqrt(sum / samples.length);
          if (now < this.calibrateUntil) this.noiseFloor = Math.min(0.08, Math.max(0.003, this.noiseFloor * 0.8 + rms * 0.2));
          const threshold = Math.max(0.018, this.noiseFloor * 2.6 + 0.004);
          if (rms > threshold) { this.speechHeard = true; if (!this.speechStartedAt) this.speechStartedAt = now; this.lastVoiceAt = now; }
          const elapsed = now - this.recStartedAt;
          if (elapsed > VAD_CONFIG.startGateMs && this.speechHeard && this.lastVoiceAt && now - this.lastVoiceAt > VAD_CONFIG.silenceMs) { this.finishAutoSegment('auto'); return; }
          if (elapsed > 18000 && !this.speechHeard) { if (this.pcmTap) { this.startAutoSegment(); this.scheduleVad(); return; } const mr = this.mediaRecorder; this.mediaRecorder = null; if (mr) { mr.__wvcPurpose = 'auto-reset'; try { if (mr.state !== 'inactive') mr.stop(); else if (this.autoActive) { this.startAutoSegment(); this.scheduleVad(); } } catch { if (this.autoActive) { this.startAutoSegment(); this.scheduleVad(); } } } return; }
          if (elapsed > 26000) { this.finishAutoSegment('auto-max'); return; }
          this.scheduleVad();
        } catch (error) { this.failMic(error); }
      }
      finishAutoSegment(purpose) {
        if (!this.autoActive) return; this.autoActive = false; if (this.vadTimer) { clearTimeout(this.vadTimer); this.vadTimer = null; }
        const usedRaw = Boolean(this.pcmTap && this.pcmCaptureActive);
        if (usedRaw) {
          this.pcmCaptureActive = false; const chunks = this.pcmChunks; const rate = this.pcmSourceRate; const totalFrames = this.pcmFrames; const speechStart = this.speechStartedAt; const speechEnd = this.lastVoiceAt; const recStart = this.recStartedAt; this.pcmChunks = []; this.pcmFrames = 0;
          this.phase = 'transcribing'; this.status = '正在听懂你的话…'; this.error = ''; this.emit();
          let trimmed = chunks;
          if (speechStart && speechEnd && rate > 0) { const startFrame = Math.max(0, Math.floor((speechStart - recStart - 180) / 1000 * rate)); const endFrame = Math.min(totalFrames, Math.ceil((speechEnd - recStart + 220) / 1000 * rate)); if (endFrame - startFrame >= Math.floor(rate * 0.12)) trimmed = sliceFloatChunks(chunks, startFrame, endFrame); }
          const pcm = floatChunksToPcm16(trimmed, rate, 16000);
          this.processPcm16(pcm);
          return;
        }
        const mr = this.mediaRecorder; this.mediaRecorder = null; this.phase = 'transcribing'; this.status = '正在听懂你的话…'; this.error = ''; this.emit();
        if (!mr) { this.processRecorderBlob(new Blob([], { type: 'audio/webm' })); return; } mr.__wvcPurpose = purpose; try { if (mr.state !== 'inactive') mr.stop(); else this.processRecorderBlob(new Blob([], { type: 'audio/webm' })); } catch { this.processRecorderBlob(new Blob([], { type: 'audio/webm' })); }
      }
      stopMicWork() {
        this.autoActive = false; this.pcmCaptureActive = false; this.pcmChunks = []; this.pcmFrames = 0; if (this.vadTimer) { clearTimeout(this.vadTimer); this.vadTimer = null; } const mr = this.mediaRecorder; this.mediaRecorder = null;
        if (mr) { mr.__wvcPurpose = 'abort'; try { if (mr.state !== 'inactive') mr.stop(); } catch {} }
      }
      async startTap() {
        if (this.processing || this.nudgeBusy || this.ended || !this.call || this.lanFallback || this.muted || this.preferredMode !== 'tap') return;
        try { await this.ensureMic(); } catch { this.phase = 'idle'; this.status = '检查麦克风权限后可以再试'; this.emit(); return; }
        if (this.processing || this.nudgeBusy || this.ended || !this.call || this.preferredMode !== 'tap' || this.muted) return;
        try { this.autoActive = false; if (this.vadTimer) { clearTimeout(this.vadTimer); this.vadTimer = null; } this.createRecorder('tap'); this.phase = 'recording'; this.status = '正在听，再点一下结束'; this.error = ''; this.emit(); } catch (error) { this.failMic(error); }
      }
      stopTap() { const mr = this.mediaRecorder; if (!mr || mr.__wvcPurpose !== 'tap') return; this.mediaRecorder = null; mr.__wvcPurpose = 'tap'; this.phase = 'transcribing'; this.status = '正在听懂你的话…'; this.error = ''; this.emit(); try { if (mr.state !== 'inactive') mr.stop(); else this.processRecorderBlob(new Blob([], { type: 'audio/webm' })); } catch (error) { this.error = error && error.message || String(error); this.processing = false; this.phase = 'idle'; this.emit(); } }
      async completeTranscription(pcm) {
        if (this.destroyed || this.ended || !this.call) return;
        const result = await api('call.transcribe', { callId: this.call.id, audioBase64: pcm16ToBase64(pcm), sampleRate: 16000 });
        if (this.destroyed || this.ended || !this.call) return;
        if (!result.text) { this.processing = false; this.error = '没听清，请再说一次。'; this.emit(); await this.afterTurnReady(); return; }
        await this.runTurn(result.text);
      }
      async processPcm16(pcm) {
        if (this.destroyed || this.ended || !this.call || this.processing) return;
        this.processing = true; this.stopMicWork(); this.phase = 'transcribing'; this.status = '正在听懂你的话…'; this.error = ''; this.emit();
        try {
          if (!pcm || pcm.length > 110 * 16000) throw new Error('录音太长，请控制在一分半钟以内。'); if (pcm.length < 2400) throw new Error('录音太短了，没听清。');
          await this.completeTranscription(pcm);
        } catch (error) { if (this.destroyed) return; this.processing = false; this.error = error && error.message || String(error); this.emit(); await this.afterTurnReady(); }
      }
      async processRecorderBlob(blob) {
        if (this.destroyed || this.ended || !this.call || this.processing) return; this.processing = true; this.stopMicWork(); this.phase = 'transcribing'; this.status = '正在听懂你的话…'; this.error = ''; this.emit();
        try {
          if (!blob || blob.size < 600) throw new Error('录音太短了，没听清。');
          const pcm = await blobToPcm16(blob, 16000);
          if (pcm.length > 110 * 16000) throw new Error('录音太长，请控制在一分半钟以内。'); if (pcm.length < 2400) throw new Error('录音太短了，没听清。');
          await this.completeTranscription(pcm);
        } catch (error) { if (this.destroyed) return; this.processing = false; this.error = error && error.message || String(error); this.emit(); await this.afterTurnReady(); }
      }
      async sendText(text) {
        const value = String(text || '').trim(); if (!value || !this.call || this.processing || this.ended || this.destroyed) return false;
        this.stopMicWork(); await this.runTurn(value); return true;
      }
      async runTurn(text) {
        this.processing = true; this.error = ''; this.noteUserSpeech();
        this.startReplyWaiting();
        this.pushCaption('user', text, { animate: true });
        this.phase = 'thinking'; this.status = ''; this.emit();
        let assistantEntry = null;
        try {
          if (!this.call) throw new Error('通话已经结束，请重新拨打。');
          const result = await api('call.turn', { callId: this.call.id, text });
          if (this.destroyed || this.ended || !this.call || !result) return;
          assistantEntry = this.pushCaption('assistant', result.assistantText || '', { animate: true, visibleChars: 0 });
          this.emit();
          await this.speakSegments(result.segments || [], result.callId, { entry: assistantEntry, stage: result.stage, text: result.assistantText || '' });
        } catch (error) {
          if (!this.destroyed) {
            if (assistantEntry && assistantEntry.visibleChars === 0) assistantEntry.visibleChars = assistantEntry.text.length;
            this.stopReplyWaiting();
            this.error = error && error.message || String(error); this.emit();
          }
        } finally { if (!this.destroyed) { this.processing = false; this.stopReplyWaiting(); if (!this.ended && this.call) await this.afterTurnReady(); } }
      }
      async afterTurnReady() {
        if (this.ended || !this.call || this.processing) return;
        if (this.lanFallback) { this.phase = 'idle'; this.status = '局域网模式：点“说话”打开手机录音器。'; this.emit(); return; }
        if (this.preferredMode === 'auto' && !this.muted) { await this.startAuto(); }
        else { this.phase = 'idle'; this.status = this.muted ? '已静音' : '点一下说话'; this.emit(); }
      }
      stopReveal(full = false) {
        const rev = this.reveal;
        if (this.revealTimer) { try { clearInterval(this.revealTimer); } catch {} this.revealTimer = null; }
        if (rev) {
          const entry = this.captions.find(item => item.id === rev.entryId);
          if (entry) {
            if (full) entry.visibleChars = entry.text.length;
            else if (this.playCtx) { const chars = this.revealVisibleChars(this.playCtx.currentTime); if (chars > (entry.visibleChars || 0)) entry.visibleChars = chars; }
          }
        }
        this.reveal = null;
      }
      revealVisibleChars(now) {
        const rev = this.reveal; if (!rev) return 0;
        let visible = 0;
        for (const cue of rev.cues) {
          if (now <= cue.startAt) break;
          const frac = Math.max(0, Math.min(1, (now - cue.startAt) / cue.duration));
          const pos = frac >= 1 ? cue.end : cue.start + Math.floor((cue.end - cue.start) * frac);
          if (pos > visible) visible = pos;
        }
        return Math.min(rev.text.length, visible);
      }
      ensureRevealTimer() {
        if (this.revealTimer || !this.reveal) return;
        this.revealTimer = setInterval(() => {
          const rev = this.reveal; if (!rev || !this.playCtx) return;
          const entry = this.captions.find(item => item.id === rev.entryId); if (!entry) return;
          const chars = this.revealVisibleChars(this.playCtx.currentTime);
          if (chars > (entry.visibleChars || 0)) { entry.visibleChars = chars; this.emit(); }
        }, 16);
        if (this.revealTimer && typeof this.revealTimer.unref === 'function') this.revealTimer.unref();
      }
      finishReveal() { this.stopReveal(true); this.emit(); }
      stopPlayback() {
        this.stopReveal(false);
        this.playbackGen++;
        const sources = this.playbackSources; this.playbackSources = []; this.playbackPromises = []; this.nextPlayAt = 0; this.activeSources = 0; this.mouthEnv = 0; this.audioStartedAt = 0;
        for (const source of sources) { try { source.stop(); } catch {} }
      }
      async speakSegments(segments, callId, options = {}) {
        const ctx = this.ensurePlayCtx(); if (!ctx) { this.error = '当前环境不能播放音频。'; this.emit(); return; }
        try { await ctx.resume(); } catch {}
        this.stopPlayback();
        const gen = ++this.playbackGen; this.playbackSources = []; this.playbackPromises = []; this.nextPlayAt = ctx.currentTime + 0.015; this.activeSources = 0; this.audioStartedAt = 0;
        this.phase = 'speaking'; this.status = '正在说话…';
        if (options.stage) this.stage = Object.assign({}, options.stage, { at: Date.now() });
        const entry = options.entry || null;
        if (entry) { if (!entry.text && options.text) entry.text = String(options.text); entry.visibleChars = 0; }
        this.reveal = entry ? { entryId: entry.id, text: entry.text || '', cues: [], searchFrom: 0 } : null;
        this.emit();
        try {
          const raw = (segments || []).map(item => String(item || '').trim()).filter(Boolean);
          const fullText = String(options.text || (entry && entry.text) || raw.join('')).trim();
          if (!fullText) { this.stopReplyWaiting(); if (entry) this.finishReveal(); else this.emit(); return; }
          // Synthesize the complete reply as one uninterrupted buffer, then play it.
          const response = await api('call.speak', { callId: callId || this.call.id, text: fullText });
          if (gen !== this.playbackGen || this.ended || this.destroyed || !this.call) return;
          const info = this.enqueuePcm(ctx, response.audioBase64, response.sampleRate || 24000);
          this.stopReplyWaiting(); this.emit();
          const reveal = this.reveal;
          if (reveal) { reveal.cues.push({ start: 0, end: reveal.text.length, startAt: info.startAt, duration: Math.max(0.08, info.duration) }); reveal.searchFrom = reveal.text.length; this.ensureRevealTimer(); }
          const promises = this.playbackPromises.slice();
          if (promises.length > 0) {
            // Some mobile browsers suspend the AudioContext or drop onended after long speech or an interruption.
            // Never leave the turn stuck in "speaking": wait for onended, but force-stop shortly after the audio's
            // natural duration so the next listening turn can begin.
            let timer = 0;
            const expectedMs = Math.max(500, Math.round((Number(info.duration) || 0) * 1000) + 1200);
            const timeout = new Promise(resolve => { timer = setTimeout(() => resolve('timeout'), expectedMs); });
            const outcome = await Promise.race([Promise.all(promises).then(() => 'ended'), timeout]);
            clearTimeout(timer);
            if (outcome === 'timeout' && gen === this.playbackGen) { try { this.stopPlayback(); } catch {} }
            if (gen === this.playbackGen || outcome === 'timeout') this.finishReveal();
          } else if (gen === this.playbackGen) this.finishReveal();
        } catch (error) {
          if (!this.destroyed && gen === this.playbackGen) { this.stopReplyWaiting(); this.error = error && error.message || String(error); this.finishReveal(); this.emit(); }
        }
      }
      enqueuePcm(ctx, audioBase64, sampleRate) {
        const binary = atob(audioBase64); const bytes = new Uint8Array(binary.length); for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        return this.enqueuePcmInt16(ctx, pcmBytesToInt16(bytes), sampleRate || 24000);
      }
      enqueuePcmInt16(ctx, samples, sampleRate) {
        const frames = samples ? samples.length : 0;
        if (!frames) return { startAt: Math.max(ctx.currentTime + 0.01, this.nextPlayAt || 0), duration: 0 };
        const buffer = ctx.createBuffer(1, frames, sampleRate || 24000); const channel = buffer.getChannelData(0);
        for (let i = 0; i < frames; i++) channel[i] = samples[i] / 32768;
        return this.enqueueAudioBuffer(ctx, buffer);
      }
      enqueueAudioBuffer(ctx, buffer) {
        const startAt0 = Math.max(ctx.currentTime + 0.01, this.nextPlayAt || 0);
        if (!buffer || !buffer.length) return { startAt: startAt0, duration: 0 };
        const source = ctx.createBufferSource(); source.buffer = buffer;
        try { if (this.playAnalyser) source.connect(this.playAnalyser); else source.connect(ctx.destination); } catch { try { source.connect(ctx.destination); } catch {} }
        const startAt = Math.max(ctx.currentTime + 0.01, this.nextPlayAt || 0); source.start(startAt); this.nextPlayAt = startAt + buffer.duration; if (!this.audioStartedAt) this.audioStartedAt = performance.now() + Math.max(0, (startAt - ctx.currentTime) * 1000);
        const gen = this.playbackGen; source.__wvcGen = gen; this.activeSources++;
        let settled = false;
        const promise = new Promise(resolve => { source.onended = () => { if (!settled) { settled = true; if (source.__wvcGen === this.playbackGen && this.activeSources > 0) this.activeSources--; } resolve(); }; });
        this.playbackSources.push(source); this.playbackPromises.push(promise);
        return { startAt, duration: buffer.duration };
      }
      togglePreferredMode() {
        if (this.lanFallback) { this.error = '当前不是 HTTPS 安全页面，浏览器不允许网页直接开麦；点“说话”可调用手机录音器，或用 HTTPS 打开页面直接实时开麦。'; this.emit(); return; }
        const next = this.preferredMode === 'auto' ? 'tap' : 'auto'; this.preferredMode = next; this.stopMicWork(); this.error = ''; if (this.call && !this.ended && !this.processing) this.afterTurnReady(); this.emit();
        api('settings.save', { callMode: next }).catch(() => {});
      }
      toggleMute() { this.muted = !this.muted; this.error = ''; if (this.muted) { this.stopMicWork(); if (this.call && !this.ended) { this.phase = 'idle'; this.status = '已静音'; } this.emit(); } else if (this.call && !this.ended && !this.processing) { this.afterTurnReady(); } }
      startMemoryPoll() {
        clearInterval(this.memoryTimer);
        this.memoryTimer = setInterval(async () => {
          if (this.destroyed || this.ended || !this.call) return;
          try {
            const state = await api('state', {});
            if (this.destroyed || this.ended || !this.call) return;
            if (!state.activeCall || state.activeCall.id !== this.call.id) { this.markEndedFromHost(state); return; }
            const update = state.activeCall.lastMemoryUpdate;
            if (update && update.id && update.id !== this.lastMemorySeen) {
              this.lastMemorySeen = update.id;
              if (update.added && update.added.length > 0) { this.memoryNotice = { id: update.id, added: update.added, at: update.at }; this.emit(); clearTimeout(this.noticeTimer); this.noticeTimer = setTimeout(() => { if (this.memoryNotice && this.memoryNotice.id === update.id) { this.memoryNotice = null; this.emit(); } }, 7000); }
            }
          } catch {}
        }, 1100);
      }
      markEndedFromHost(state) {
        if (this.ended) return;
        this.ended = true; this.processing = false; this.stopReplyWaiting(); this.clearSilenceTimers(); this.stopMicWork(); this.stopPlayback(); clearInterval(this.memoryTimer); this.memoryTimer = null; this.phase = 'ended'; this.status = '通话已结束';
        try { const recent = state && state.recentCalls && state.recentCalls.find(item => item.id === this.call.id); if (recent && this.call) this.call = Object.assign({}, this.call, { status: 'ended', endedAt: recent.endedAt, durationMs: recent.durationMs }); } catch {}
        this.emit();
      }
      isMidReplyActive() {
        if (this.phase !== 'speaking') return false;
        if (this.processing) return true;
        if (this.activeSources > 0) return true;
        if (this.playCtx && (this.nextPlayAt || 0) > this.playCtx.currentTime + 0.02) return true;
        return false;
      }
      async end() {
        if (this.ended || !this.call || this.phase === 'ending') return;
        const callId = this.call.id; const midReply = this.isMidReplyActive();
        this.ended = true; this.phase = 'ending'; this.status = '正在挂断…'; this.stopReplyWaiting(); this.clearSilenceTimers(); this.stopMicWork(); this.stopPlayback(); clearInterval(this.memoryTimer); this.memoryTimer = null; this.processing = false; this.emit();
        try {
          const result = await api('call.end', { callId, midReply });
          const endedAt = result.call && result.call.endedAt || Date.now();
          const durationMs = result.call && result.call.durationMs != null ? result.call.durationMs : Math.max(0, endedAt - this.call.startedAt);
          this.call = Object.assign({}, this.call, { status: 'ended', endedAt, durationMs }); this.phase = 'ended'; this.status = '已挂断';
        } catch (error) { this.phase = 'ended'; this.status = '已挂断'; this.error = error && error.message || String(error); }
        this.emit();
      }
      readMouthOpen(dt) {
        const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
        const elapsed = dt && dt > 0 ? Math.min(0.12, dt) : Math.min(0.12, Math.max(0.001, (now - (this.lastMouthAt || now)) / 1000 || 0.016)); this.lastMouthAt = now;
        let target = 0;
        const ctx = this.playCtx; const analyser = this.playAnalyser;
        if (this.phase === 'speaking' && this.activeSources > 0 && ctx && ctx.state === 'running' && analyser && typeof analyser.getFloatTimeDomainData === 'function') {
          try {
            const size = Number(analyser.fftSize) || 512; if (!this.mouthSamples || this.mouthSamples.length !== size) this.mouthSamples = new Float32Array(size);
            analyser.getFloatTimeDomainData(this.mouthSamples);
            let sum = 0; for (let i = 0; i < this.mouthSamples.length; i++) sum += this.mouthSamples[i] * this.mouthSamples[i]; const rms = Math.sqrt(sum / this.mouthSamples.length);
            this.mouthPeak = Math.max(0.06, rms, this.mouthPeak * Math.pow(0.5, elapsed / 6));
            const normalized = Math.max(0, Math.min(1, (rms - 0.006) / Math.max(0.06, this.mouthPeak * 0.8)));
            target = Math.pow(normalized, 0.65);
          } catch { target = 0; }
        } else { this.mouthPeak = 0.08; }
        const tau = target > this.mouthEnv ? 0.045 : 0.11; const alpha = 1 - Math.exp(-elapsed / tau);
        this.mouthEnv += (target - this.mouthEnv) * alpha;
        if (target === 0 && this.mouthEnv < 0.004) this.mouthEnv = 0;
        return Math.max(0, Math.min(1, this.mouthEnv));
      }
      destroy() {
        this.destroyed = true; this.startCancelled = true; this.stopReplyWaiting(); try { if (this.startController) this.startController.abort(); } catch {}
        clearInterval(this.memoryTimer); this.memoryTimer = null; clearTimeout(this.noticeTimer); this.noticeTimer = null;
        this.clearSilenceTimers(); this.stopMicWork(); this.stopPlayback(); this.stopReveal(true);
        try { if (this.micStream) this.micStream.getTracks().forEach(track => track.stop()); } catch {}
        try { if (this.micCtx && this.micCtx.state !== 'closed') this.micCtx.close(); } catch {}
        try { if (this.playCtx && this.playCtx.state !== 'closed') this.playCtx.close(); } catch {}
        try { if (this.pcmTap) { this.pcmTap.onaudioprocess = null; this.pcmTap.disconnect(); } } catch {} try { if (this.pcmSink) this.pcmSink.disconnect(); } catch {} this.pcmTap = null; this.pcmSink = null; this.pcmChunks = []; this.pcmFrames = 0; this.micStream = null; this.micCtx = null; this.micAnalyser = null; this.micSource = null; this.playCtx = null; this.playAnalyser = null;
      }
    }

    const CSS = [
      "/* Shared surfaces follow DSH theme tokens; the telephone scene and generated card are artwork with their own palette. */",
      ".wvc-header-btn{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap;flex:0 0 auto}",
      ".wvc-header-btn:hover{background:var(--dsw-alias-interactive-bg-hover)}",
      ".wvc-header-btn svg{width:15px;height:15px;flex:0 0 auto}",
      ".wvc-side-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:40px;padding:0 10px;border:0;border-radius:9px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap}",
      ".wvc-side-btn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}",
      ".wvc-side-btn--wide{width:100%;justify-content:flex-start;padding:0 10px}",
      ".wvc-side-btn svg{width:17px;height:17px;flex:0 0 auto}",
      "@media(max-width:1023px){.wvc-header-btn{padding:0 11px;height:44px;min-width:44px}.wvc-side-btn{height:44px;min-width:44px}.wvc-header-label{display:none}}",
      ".wvc-settings{max-width:980px;margin:0 auto;padding:26px 28px 80px;color:var(--dsw-alias-label-primary);font-family:inherit;box-sizing:border-box}",
      ".wvc-settings *{box-sizing:border-box}",
      ".wvc-kicker{font-size:11px;font-weight:700;letter-spacing:.16em;color:var(--dsw-alias-label-tertiary);text-transform:uppercase}",
      ".wvc-title-block{display:flex;flex-direction:column;align-items:flex-start;min-width:0}",
      ".wvc-title-row{display:flex;align-items:flex-end;gap:9px;flex-wrap:wrap;min-width:0}",
      ".wvc-title-version{display:flex;align-items:center;gap:8px;padding-bottom:6px}",
      ".wvc-title{margin:7px 0 1px;font-size:28px;line-height:1.2;font-weight:700;letter-spacing:-.025em}",
      ".wvc-lede{margin:0;max-width:720px;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:1.7}",
      ".wvc-tabs{display:flex;gap:24px;margin:22px 0 20px;border-bottom:1px solid var(--dsw-alias-border-l2);overflow-x:auto;scrollbar-width:none}",
      ".wvc-tabs::-webkit-scrollbar{display:none}",
      ".wvc-tab{appearance:none;border:0;border-bottom:2px solid transparent;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:14px;font-weight:600;padding:12px 4px 13px;cursor:pointer;white-space:nowrap;margin-bottom:-1px}",
      ".wvc-tab:hover{color:var(--dsw-alias-label-primary)}",
      ".wvc-tab--active{color:var(--dsw-alias-label-primary);border-bottom-color:var(--dsw-alias-label-primary)}",
      ".wvc-toolbar{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap}",
      ".wvc-toolbar-right{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
      ".wvc-section{border:1px solid var(--dsw-alias-border-l2);border-radius:16px;background:var(--dsw-alias-bg-layer-1);padding:20px;margin-bottom:16px}",
      ".wvc-section-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;margin-bottom:14px}",
      ".wvc-section-title{margin:0;font-size:15px;line-height:1.4;font-weight:700}",
      ".wvc-muted{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.65}",
      ".wvc-hint{margin:6px 0 0;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.65}",
      ".wvc-status-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}",
      ".wvc-badge{display:inline-flex;align-items:center;gap:6px;min-height:24px;padding:2px 9px;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;font-size:11px;line-height:1.4;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-base);white-space:nowrap}",
      ".wvc-badge__dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-success-primary)}",
      ".wvc-badge--bad .wvc-badge__dot{background:var(--dsw-alias-state-error-primary)}",
      ".wvc-badge--action{appearance:none;font:inherit;font-size:11px;font-weight:500;cursor:pointer;color:var(--dsw-alias-label-primary);transition:background .16s ease,border-color .16s ease}",
      ".wvc-badge--action:hover{background:var(--dsw-alias-interactive-bg-hover);border-color:var(--dsw-alias-border-l3)}",
      ".wvc-badge--quiet{font-weight:400;color:var(--dsw-alias-label-secondary)}",
  ".wvc-badge--icon{padding:2px 7px;line-height:1.2}",
      ".wvc-badge--busy .wvc-badge__dot{background:var(--dsw-alias-state-business-primary);animation:wvc-blink 1.1s ease-in-out infinite}",
      "@keyframes wvc-blink{0%,100%{opacity:1}50%{opacity:.35}}",
      ".wvc-refresh-time{font-size:11px;line-height:1.5;color:var(--dsw-alias-label-secondary);white-space:nowrap;font-variant-numeric:tabular-nums}",
      ".wvc-grid2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px 18px}",
      ".wvc-field{display:flex;flex-direction:column;gap:7px;min-width:0}",
      ".wvc-label{font-size:12px;font-weight:650;color:var(--dsw-alias-label-primary)}",
      ".wvc-input,.wvc-select,.wvc-textarea{width:100%;font:inherit;font-size:14px;line-height:1.55;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);border:1px solid var(--dsw-alias-border-l2);border-radius:10px;padding:10px 12px;outline:none;min-width:0}",
      ".wvc-input:focus,.wvc-select:focus,.wvc-textarea:focus{border-color:var(--dsw-alias-border-selected);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-border-selected) 20%,transparent)}",
      ".wvc-textarea{min-height:112px;resize:vertical}",
      ".wvc-textarea--memory{min-height:310px;font-family:ui-monospace,SFMono-Regular,Consolas,'Liberation Mono',monospace;font-size:13px;line-height:1.65}",
      ".wvc-textarea--persona{min-height:340px}",
      ".wvc-row{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:13px 0;border-bottom:1px solid var(--dsw-alias-border-l2)}",
      ".wvc-row:last-child{border-bottom:0;padding-bottom:0}",
      ".wvc-row:first-child{padding-top:0}",
      ".wvc-row-copy{min-width:0;flex:1}",
      ".wvc-row-title{font-size:13px;font-weight:650;line-height:1.5}",
      ".wvc-row-desc{font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary);margin-top:3px}",
      ".wvc-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:40px;padding:0 14px;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;font-weight:650;cursor:pointer;text-decoration:none;white-space:nowrap}",
      ".wvc-btn:hover{background:var(--dsw-alias-interactive-bg-hover)}",
      ".wvc-btn--primary{background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground);border-color:transparent}",
      ".wvc-btn--primary:hover{background:var(--dsw-alias-button-primary-hover)}",
      ".wvc-btn--ghost{background:transparent}",
      ".wvc-btn--danger{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 30%,transparent)}",
      ".wvc-btn--danger:hover{background:var(--dsw-alias-interactive-bg-hover-danger)}",
      ".wvc-btn--small{min-height:32px;padding:0 11px;font-size:12px;border-radius:8px}",
      ".wvc-btn:disabled{opacity:.42;cursor:not-allowed}",
      ".wvc-btn svg{display:block;flex:0 0 auto}",
      ".wvc-switch{position:relative;flex:0 0 auto;width:40px;height:24px;border-radius:999px;border:0;padding:0;background:var(--dsw-alias-border-l3);cursor:pointer;transition:background .16s ease}",
      ".wvc-switch::after{content:\"\";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:var(--dsw-alias-bg-base);box-shadow:0 1px 3px rgba(0,0,0,.22);transition:transform .16s ease}",
      ".wvc-switch[aria-checked=\"true\"]{background:var(--dsw-alias-state-business-primary)}",
      ".wvc-switch[aria-checked=\"true\"]::after{transform:translateX(16px)}",
      ".wvc-switch:disabled{opacity:.45;cursor:not-allowed}",
      ".wvc-toast{padding:10px 13px;border-radius:11px;background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 12%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-label-primary);font-size:12px;line-height:1.5;margin-bottom:14px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-success-primary) 28%,transparent)}",
      ".wvc-banner-error{padding:11px 13px;border-radius:11px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-label-primary);font-size:12px;line-height:1.6;margin-bottom:14px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 25%,transparent)}",
      ".wvc-inline-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:12px}",
      ".wvc-save-reminder{margin:0 0 14px;padding:10px 13px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 32%,transparent);border-radius:11px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-state-error-primary);font-size:13px;font-weight:700;line-height:1.6}",
      ".wvc-modal-backdrop{position:fixed;inset:0;z-index:1800;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.48);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}",
      ".wvc-modal{width:min(540px,100%);max-height:min(80vh,640px);display:flex;flex-direction:column;border:1px solid var(--dsw-alias-border-l2);border-radius:16px;background:var(--dsw-alias-bg-layer-1);box-shadow:0 24px 70px rgba(0,0,0,.35);overflow:hidden;font-family:inherit;color:var(--dsw-alias-label-primary)}",
      ".wvc-modal-head{padding:18px 20px 10px}",
      ".wvc-modal-title{margin:0;font-size:16px;line-height:1.4;font-weight:700}",
      ".wvc-modal-hint{margin:6px 0 0;font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary)}",
      ".wvc-modal-body{min-height:0;overflow:auto;padding:4px 20px 12px;display:flex;flex-direction:column;gap:8px}",
      ".wvc-workspace-item{display:flex;flex-direction:column;gap:3px;width:100%;text-align:left;padding:10px 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;cursor:pointer}",
      ".wvc-workspace-item:hover,.wvc-workspace-item:focus-visible{border-color:var(--dsw-alias-border-selected);background:var(--dsw-alias-interactive-bg-hover);outline:none}",
      ".wvc-workspace-name{font-size:13px;font-weight:650;line-height:1.5}",
      ".wvc-workspace-path{font-size:11px;line-height:1.55;color:var(--dsw-alias-label-secondary);word-break:break-all}",
      ".wvc-modal-confirm{padding:6px 0;font-size:13px;line-height:1.8}",
      ".wvc-phone-url{display:block;padding:11px 12px;border-radius:11px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-brand-primary);font-size:13px;line-height:1.5;word-break:break-all;text-decoration:none;font-family:ui-monospace,SFMono-Regular,Consolas,monospace}\n      .wvc-phone-url:hover{text-decoration:underline}",
      ".wvc-modal-foot{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;padding:12px 20px 18px;border-top:1px solid var(--dsw-alias-border-l2)}",
      ".wvc-modal-error{margin:4px 0 0;padding:9px 11px;border-radius:9px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 25%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,var(--dsw-alias-bg-layer-1));font-size:12px;line-height:1.6}",
      ".wvc-empty-state{padding:26px 16px;text-align:center;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:1.7}",
      ".wvc-gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:18px;margin-top:8px}",
      ".wvc-card-tile{min-width:0;display:flex;flex-direction:column;gap:9px}",
      ".wvc-card-tile img{width:100%;height:auto;display:block;border-radius:11px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);box-shadow:0 8px 24px rgba(0,0,0,.08)}",
      ".wvc-card-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}",
      ".wvc-card-info{font-size:11px;line-height:1.55;color:var(--dsw-alias-label-secondary);word-break:break-word}",
      ".wvc-cards-view{position:relative}",
      ".wvc-cards-track{position:relative;display:flex;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch;scrollbar-width:none;border-radius:18px;touch-action:pan-x pan-y}",
      ".wvc-cards-track::-webkit-scrollbar{display:none}",
      ".wvc-card-slide{flex:0 0 100%;min-width:0;scroll-snap-align:center;scroll-snap-stop:always;display:flex;flex-direction:column;align-items:center;gap:9px;padding:4px 0 6px}",
      ".wvc-card-frame{width:min(360px,84vw)}",
      ".wvc-card-frame img{width:100%;height:auto;display:block;border-radius:16px;border:1px solid var(--dsw-alias-border-l2);box-shadow:0 14px 40px rgba(0,0,0,.14);background:var(--dsw-alias-bg-base)}",
      ".wvc-card-caption{width:min(360px,84vw);display:flex;flex-direction:column;gap:8px;padding:0 2px}",
      ".wvc-card-date-row{display:flex;align-items:baseline;justify-content:space-between;gap:10px}",
      ".wvc-card-date{font-size:15px;font-weight:650;letter-spacing:.02em;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}",
      ".wvc-card-meta{font-size:11px;color:var(--dsw-alias-label-secondary);line-height:1.5}",
      ".wvc-card-nav{display:flex;align-items:center;justify-content:center;gap:12px;margin-top:8px}",
      ".wvc-card-counter{font-size:12px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;min-width:76px;text-align:center}",
      ".wvc-card-nav-btn{width:36px;height:36px;border-radius:50%;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:18px;line-height:1;cursor:pointer;display:grid;place-items:center;padding:0}",
      ".wvc-card-nav-btn:disabled{opacity:.32;cursor:default}",
      ".wvc-card-hint{text-align:center;margin-top:8px;font-size:11px;color:var(--dsw-alias-label-secondary)}",
      ".wvc-btn--danger{border-color:#dc2626;background:#dc2626;color:#fff}",
      ".wvc-style-gallery{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:12px}",
      ".wvc-style-option{min-width:0;display:flex;flex-direction:column;gap:8px;padding:10px;border-radius:14px;border:1.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);cursor:pointer;text-align:left;color:inherit;font:inherit;transition:border-color .16s ease,transform .16s ease,box-shadow .16s ease}",
      ".wvc-style-option:hover{transform:translateY(-1px)}",
      ".wvc-style-option--active{border-color:#2563eb;box-shadow:0 0 0 2px rgba(37,99,235,.22)}",
      ".wvc-style-option img{width:100%;height:auto;display:block;border-radius:9px;border:1px solid var(--dsw-alias-border-l2);background:#111}",
      ".wvc-style-name{display:flex;flex-direction:column;gap:2px;font-size:13px;font-weight:650;color:var(--dsw-alias-label-primary)}",
      ".wvc-style-name small{font-size:11px;font-weight:500;letter-spacing:.02em;color:var(--dsw-alias-label-secondary)}",
      ".wvc-style-desc{font-size:11px;line-height:1.5;color:var(--dsw-alias-label-secondary)}",
      ".wvc-style-selected{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:12px;color:var(--dsw-alias-label-secondary)}",
      ".wvc-style-selected strong{color:var(--dsw-alias-label-primary)}",
      ".wvc-nav-label{display:inline-flex;align-items:center;gap:6px;min-width:0;max-width:100%}",
      ".wvc-nav-version{font-size:10px;line-height:1.2;font-weight:600;letter-spacing:.02em;opacity:.62;color:var(--dsw-alias-label-secondary)}",
      ".wvc-nav-update{display:inline-flex;align-items:center;padding:1px 6px;border-radius:999px;background:#16a34a;color:#fff;font-size:10px;line-height:1.5;font-weight:700;cursor:pointer;white-space:nowrap}",
      ".wvc-version-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:10px;padding:10px 12px;border-radius:12px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base)}",
      ".wvc-version-main{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px;color:var(--dsw-alias-label-secondary)}",
      ".wvc-version-main strong{font-size:13px;color:var(--dsw-alias-label-primary)}",
      ".wvc-update-pill{font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:#16a34a;color:#fff}",
      ".wvc-about-section{display:flex;flex-direction:column;gap:12px}",
      ".wvc-about-heading{font-size:15px;font-weight:700;color:var(--dsw-alias-label-primary);margin:0}",
      ".wvc-about-links{display:flex;align-items:center;gap:10px;flex-wrap:wrap}",
      ".wvc-about-thanks{margin:2px 0 0;font-size:12px;font-style:italic;color:var(--dsw-alias-label-secondary);white-space:pre-wrap}",
      ".wvc-about-credit{font-size:12px;line-height:1.7;color:var(--dsw-alias-label-secondary);margin:0;white-space:pre-wrap}",
      ".wvc-recent-list{display:flex;flex-direction:column;gap:0}",
      ".wvc-recent-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid var(--dsw-alias-border-l2);font-size:12px;line-height:1.5}",
      ".wvc-recent-row:last-child{border-bottom:0}",
      ".wvc-recent-primary{color:var(--dsw-alias-label-primary);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wvc-recent-meta{color:var(--dsw-alias-label-secondary);text-align:right;white-space:nowrap}",
      ".wvc-deploy{margin:16px 0 0;padding:16px 18px;border:1px solid var(--dsw-alias-border-l2);border-radius:14px;background:var(--dsw-alias-bg-layer-1)}",
      ".wvc-deploy-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:11px}",
      ".wvc-deploy-title{font-size:13px;font-weight:700;line-height:1.5}",
      ".wvc-deploy-status{margin-top:3px;font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary)}",
      ".wvc-deploy-bytes{margin-top:2px;font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;word-break:break-word}",
      ".wvc-progress{position:relative;height:8px;border-radius:999px;overflow:hidden;background:color-mix(in srgb,var(--dsw-alias-border-l2) 65%,transparent)}",
      ".wvc-progress-fill{height:100%;min-width:24px;border-radius:inherit;background:linear-gradient(90deg,var(--dsw-alias-state-business-primary),color-mix(in srgb,var(--dsw-alias-state-business-primary) 45%,#8bd4ff),var(--dsw-alias-state-business-primary));background-size:200% 100%;animation:wvc-shimmer 1.6s linear infinite;transition:width .32s ease}",
      ".wvc-progress--indeterminate .wvc-progress-fill{width:38%;min-width:38%;animation:wvc-indeterminate 1.35s ease-in-out infinite,wvc-shimmer 1.6s linear infinite}",
      ".wvc-progress--error .wvc-progress-fill{background:linear-gradient(90deg,var(--dsw-alias-state-error-primary),color-mix(in srgb,var(--dsw-alias-state-error-primary) 55%,#ffb199),var(--dsw-alias-state-error-primary));background-size:200% 100%;animation:wvc-shimmer 1.6s linear infinite}",
      "@keyframes wvc-shimmer{to{background-position:-200% 0}}",
      "@keyframes wvc-indeterminate{0%{transform:translateX(-110%)}100%{transform:translateX(290%)}}",
      ".wvc-steps{list-style:none;margin:13px 0 0;padding:0;display:flex;flex-direction:column;gap:7px}",
      ".wvc-step{display:flex;align-items:center;gap:8px;font-size:12px;line-height:1.5;color:var(--dsw-alias-label-secondary)}",
      ".wvc-step-marker{display:inline-grid;place-items:center;width:16px;height:16px;flex:0 0 auto;border-radius:50%;border:1px solid var(--dsw-alias-border-l2);font-size:10px;font-weight:700;line-height:1;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-base)}",
      ".wvc-step-name{flex:1;min-width:0}",
      ".wvc-step-state{font-size:11px;white-space:nowrap}",
      ".wvc-step--complete .wvc-step-marker{background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 16%,var(--dsw-alias-bg-base));border-color:var(--dsw-alias-state-success-primary);color:var(--dsw-alias-state-success-primary)}",
      ".wvc-step--running .wvc-step-marker{border-color:var(--dsw-alias-state-business-primary);color:var(--dsw-alias-state-business-primary);animation:wvc-blink 1.1s ease-in-out infinite}",
      ".wvc-step--running .wvc-step-name{color:var(--dsw-alias-label-primary);font-weight:600}",
      ".wvc-step--failed .wvc-step-marker{border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary)}",
      ".wvc-step--failed .wvc-step-state{color:var(--dsw-alias-state-error-primary)}",
      ".wvc-step--cancelled .wvc-step-marker{opacity:.6}",
      ".wvc-deploy-error{margin-top:12px;padding:10px 12px;border-radius:10px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,var(--dsw-alias-bg-layer-1));border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 25%,transparent);color:var(--dsw-alias-label-primary);font-size:12px;line-height:1.65}",
      ".wvc-deploy-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}",
      ".wvc-cloud-notice{margin:14px 0 0;padding:13px 15px;border:1px solid var(--dsw-alias-border-l2);border-radius:12px;background:var(--dsw-alias-bg-layer-1);display:flex;flex-direction:column;gap:8px}",
      ".wvc-cloud-title{font-size:13px;font-weight:700;line-height:1.5}",
      ".wvc-cloud-text{margin:0;font-size:12px;line-height:1.65;color:var(--dsw-alias-label-secondary)}",
      ".wvc-cloud-actions{display:flex;gap:8px;flex-wrap:wrap}",
      ".wvc-loading{display:flex;align-items:center;gap:10px;padding:30px 0;color:var(--dsw-alias-label-secondary);font-size:13px}",
      ".wvc-retry{display:flex;flex-direction:column;align-items:flex-start;gap:12px;padding:26px 0}",
      "@media(max-width:720px){.wvc-settings{padding:18px 14px 70px}.wvc-title{font-size:24px}.wvc-grid2{grid-template-columns:1fr}.wvc-section{padding:16px;border-radius:14px}.wvc-row{align-items:flex-start}.wvc-tabs{gap:20px}.wvc-btn{min-height:44px}.wvc-gallery{grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}}",
      "/* —— telephone scene artwork: deliberately independent from DSH theme tokens —— */",
      ".wvc-portal{position:fixed;inset:0;z-index:1500;display:flex;align-items:center;justify-content:center;padding:24px;background:#04060b;background-image:radial-gradient(1100px 520px at 50% 0%,rgba(59,130,246,.11),transparent 72%);font-family:-apple-system,BlinkMacSystemFont,'SF Pro Display','Segoe UI','PingFang SC','Microsoft YaHei',sans-serif;color:#f6f9ff;box-sizing:border-box}",
      ".wvc-portal *{box-sizing:border-box}",
      ".wvc-phone{position:relative;display:flex;flex-direction:column;width:min(420px,100%);height:min(820px,calc(100dvh - 32px));min-height:570px;border-radius:42px;overflow-y:auto;overflow-x:hidden;scrollbar-width:none;background:radial-gradient(130% 75% at 50% 0%,#263d66 0%,#101a30 36%,#070b14 72%,#04060b 100%);box-shadow:0 40px 110px rgba(0,0,0,.62),0 0 0 1px rgba(255,255,255,.1),inset 0 1px 0 rgba(255,255,255,.14);isolation:isolate}",
      ".wvc-phone::before{content:\"\";position:absolute;z-index:0;left:50%;top:12%;width:360px;height:360px;transform:translateX(-50%);background:radial-gradient(circle,rgba(77,124,255,.36),rgba(29,154,207,.11) 45%,transparent 70%);pointer-events:none}",
      ".wvc-phone-top{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;padding:calc(18px + env(safe-area-inset-top,0px)) 24px 0;flex:0 0 auto}",
      ".wvc-brand{font-size:10px;letter-spacing:.24em;font-weight:750;color:rgba(226,236,255,.58)}",
      ".wvc-close-btn{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.07);color:rgba(235,243,255,.8);cursor:pointer}",
      ".wvc-close-btn:hover{background:rgba(255,255,255,.13)}",
      ".wvc-close-btn svg{width:16px;height:16px}",
      ".wvc-hero{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;text-align:center;padding:24px 24px 0;flex:0 0 auto}",
      ".wvc-avatar{width:84px;height:84px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(145deg,#5e86ff 0%,#2b68e6 48%,#1c9bc8 100%);box-shadow:0 15px 42px rgba(47,112,255,.42),inset 0 1px 1px rgba(255,255,255,.5)}",
      ".wvc-avatar svg{width:48px;height:48px;display:block}",
      ".wvc-name{margin-top:13px;font-size:23px;line-height:1.25;font-weight:650;letter-spacing:-.015em;color:#f8faff}",
      ".wvc-sub{margin-top:5px;max-width:326px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px;line-height:1.5;color:rgba(218,230,251,.62)}",
      ".wvc-timer{font-variant-numeric:tabular-nums;margin-top:11px;font-size:39px;line-height:1.1;font-weight:280;letter-spacing:.015em;color:#f8faff}",
      ".wvc-phase{margin-top:7px;min-height:19px;font-size:13px;line-height:1.5;color:rgba(227,238,255,.76);max-width:340px}",
      ".wvc-wave{display:inline-flex;align-items:center;gap:3px;height:15px;margin-left:8px;vertical-align:-2px}",
      ".wvc-wave span{display:block;width:3px;height:6px;border-radius:2px;background:currentColor;animation:wvc-wave 1.1s ease-in-out infinite}",
      ".wvc-wave span:nth-child(2){animation-delay:.12s}",
      ".wvc-wave span:nth-child(3){animation-delay:.24s}",
      ".wvc-wave span:nth-child(4){animation-delay:.36s}",
      ".wvc-wave span:nth-child(5){animation-delay:.48s}",
      ".wvc-wave--quiet span{animation:none;height:3px;opacity:.35}",
      "@keyframes wvc-wave{0%,100%{height:5px;opacity:.48}50%{height:15px;opacity:1}}",
      ".wvc-memory-pill{margin-top:10px;max-width:330px;padding:6px 11px;border-radius:999px;background:rgba(94,205,255,.12);border:1px solid rgba(117,216,255,.2);color:#bfe9ff;font-size:11px;line-height:1.5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;animation:wvc-in .24s ease}",
      ".wvc-bind-banner{margin:12px 24px 0;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.075);border:1px solid rgba(255,255,255,.07);font-size:12px;line-height:1.55;color:rgba(231,239,255,.82);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;position:relative;z-index:2}",
      ".wvc-bind-banner button{flex:0 0 auto;border:0;border-radius:999px;padding:6px 11px;background:#f1f5ff;color:#0c1322;font:inherit;font-size:11px;font-weight:700;cursor:pointer}",
      ".wvc-captions{position:relative;z-index:2;flex:1 1 auto;min-height:70px;overflow-y:auto;margin:14px 24px 6px;padding:4px 2px 2px;display:flex;flex-direction:column;gap:9px;scrollbar-width:none}",
      ".wvc-captions::-webkit-scrollbar{display:none}",
      ".wvc-empty{margin:auto 10px;text-align:center;font-size:12px;line-height:1.8;color:rgba(222,234,255,.55);white-space:pre-line}",
      ".wvc-bubble{max-width:87%;padding:9px 13px;border-radius:17px;font-size:14px;line-height:1.58;word-break:break-word;animation:wvc-in .22s ease}",
      ".wvc-bubble--user{align-self:flex-end;background:linear-gradient(135deg,#407cff,#2a61df);color:#fff;border-bottom-right-radius:5px}",
      ".wvc-bubble--assistant{align-self:flex-start;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.065);color:rgba(244,248,255,.96);border-bottom-left-radius:5px}",
      ".wvc-bubble-meta{display:block;margin-bottom:3px;font-size:9px;letter-spacing:.11em;opacity:.56;font-weight:600}",
      "@keyframes wvc-in{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}",
      ".wvc-error{position:relative;z-index:2;margin:0 24px 8px;padding:9px 12px;border-radius:12px;border:1px solid rgba(255,119,119,.24);background:rgba(255,73,73,.12);color:#ffc1bd;font-size:12px;line-height:1.55}",
      ".wvc-keyboard{position:relative;z-index:2;display:flex;align-items:center;gap:8px;margin:0 24px 6px;flex:0 0 auto}",
      ".wvc-keyboard input{flex:1;min-width:0;height:44px;padding:0 13px;border-radius:13px;border:1px solid rgba(255,255,255,.11);background:rgba(255,255,255,.09);color:#f6f9ff;font:inherit;font-size:16px;outline:none}",
      ".wvc-keyboard input::placeholder{color:rgba(221,233,255,.4)}",
      ".wvc-keyboard button{height:44px;padding:0 16px;border:0;border-radius:12px;background:#edf3ff;color:#0a1221;font:inherit;font-size:13px;font-weight:700;cursor:pointer}",
      ".wvc-keyboard button:disabled{opacity:.45;cursor:default}",
      ".wvc-controls{position:relative;z-index:2;flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:13px;padding:5px 22px calc(19px + env(safe-area-inset-bottom,0px))}",
      ".wvc-tool-row{display:flex;align-items:flex-start;justify-content:center;gap:18px;width:100%}",
      ".wvc-tool{display:flex;flex-direction:column;align-items:center;gap:5px;min-width:67px;padding:0;border:0;background:transparent;color:#e9f0ff;font:inherit;font-size:10.5px;line-height:1.3;cursor:pointer}",
      ".wvc-tool-icon{display:grid;place-items:center;width:50px;height:50px;border-radius:50%;border:1px solid rgba(255,255,255,.085);background:rgba(255,255,255,.095);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);transition:transform .12s ease,background .16s ease}",
      ".wvc-tool:hover .wvc-tool-icon{background:rgba(255,255,255,.15)}",
      ".wvc-tool:active .wvc-tool-icon{transform:scale(.94)}",
      ".wvc-tool[aria-pressed=\"true\"] .wvc-tool-icon{background:#eef3ff;color:#0a1220;border-color:transparent}",
      ".wvc-tool:disabled{opacity:.38;cursor:default}",
      ".wvc-tool svg{width:22px;height:22px;display:block}",
      ".wvc-action{display:flex;flex-direction:column;align-items:center;gap:7px;min-height:96px;justify-content:center}",
      ".wvc-action-label{font-size:11px;line-height:1.4;color:rgba(223,235,255,.68)}",
      ".wvc-primary{display:grid;place-items:center;width:74px;height:74px;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.11);color:#f4f8ff;cursor:pointer;box-shadow:0 10px 32px rgba(18,61,164,.28),inset 0 1px 0 rgba(255,255,255,.16);transition:transform .13s ease,background .16s ease}",
      ".wvc-primary:hover{background:rgba(255,255,255,.17)}",
      ".wvc-primary:active{transform:scale(.95)}",
      ".wvc-primary:disabled{opacity:.55;cursor:default}",
      ".wvc-primary svg{width:29px;height:29px;display:block}",
      "@keyframes wvc-pulse{0%{box-shadow:0 0 0 0 rgba(103,154,255,.32),0 10px 32px rgba(18,61,164,.28)}100%{box-shadow:0 0 0 23px rgba(103,154,255,0),0 10px 32px rgba(18,61,164,.28)}}",
      ".wvc-dial-btn{display:grid;place-items:center;width:76px;height:76px;border-radius:50%;border:0;background:#30d158;color:#fff;cursor:pointer;box-shadow:0 14px 36px rgba(40,201,89,.34),inset 0 1px 1px rgba(255,255,255,.38);transition:transform .13s ease,filter .16s ease}",
      ".wvc-dial-btn:hover{filter:brightness(1.06)}",
      ".wvc-dial-btn:active{transform:scale(.95)}",
      ".wvc-dial-btn:disabled{opacity:.42;cursor:not-allowed}",
      ".wvc-dial-btn svg{width:31px;height:31px;display:block}",
      ".wvc-hang-btn{display:grid;place-items:center;width:68px;height:68px;border-radius:50%;border:0;background:#ff453a;color:#fff;cursor:pointer;box-shadow:0 11px 28px rgba(236,55,48,.32),inset 0 1px 1px rgba(255,255,255,.28);transition:transform .13s ease,filter .16s ease}",
      ".wvc-hang-btn:hover{filter:brightness(1.05)}",
      ".wvc-hang-btn:active{transform:scale(.94)}",
      ".wvc-hang-btn:disabled{opacity:.5;cursor:default}",
      ".wvc-hang-btn svg{width:29px;height:29px;display:block}",
      ".wvc-spinner{width:25px;height:25px;border-radius:50%;border:2px solid rgba(255,255,255,.22);border-top-color:#eaf1ff;animation:wvc-spin .85s linear infinite}",
      "@keyframes wvc-spin{to{transform:rotate(360deg)}}",
      ".wvc-resume-card{display:flex;flex-direction:column;align-items:center;gap:10px;margin:22px 24px 0;padding:18px;border-radius:18px;border:1px solid rgba(255,255,255,.09);background:rgba(255,255,255,.06);position:relative;z-index:2;text-align:center}",
      ".wvc-resume-card p{margin:0;font-size:12px;line-height:1.65;color:rgba(222,235,255,.7)}",
      ".wvc-resume-actions{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}",
      ".wvc-ended-bar{display:flex;flex-direction:column;align-items:center;gap:9px}",
      ".wvc-ended-title{font-size:13px;color:rgba(231,239,255,.8)}",
      ".wvc-inline-btn{border:0;background:transparent;padding:0;color:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer;font:inherit}",
      "@media(max-width:620px){.wvc-portal{padding:0;backdrop-filter:none;-webkit-backdrop-filter:none;background:#04060b;align-items:stretch;justify-content:center;overflow:hidden}.wvc-phone{width:100%;max-width:100%;height:100%;max-height:none;min-height:0;margin:0 auto;border-radius:0;box-shadow:none}.wvc-hero{padding-top:20px}.wvc-avatar{width:78px;height:78px}.wvc-name{font-size:22px}.wvc-timer{font-size:38px}.wvc-captions{margin-left:18px;margin-right:18px}.wvc-controls{padding-left:18px;padding-right:18px}.wvc-bind-banner,.wvc-error,.wvc-keyboard{margin-left:18px;margin-right:18px}.wvc-tool-row{gap:8px}.wvc-tool{min-width:64px}}",
       "@media(max-width:1023px){.wvc-portal[data-wvc-portal][role=\"dialog\"][aria-modal=\"true\"]{width:auto!important;max-width:none!important;inset:0!important;margin:0!important}}",
       "@media(max-width:620px){.wvc-portal{padding:0;backdrop-filter:none;-webkit-backdrop-filter:none;background:#04060b;align-items:stretch;justify-content:center;overflow:hidden}.wvc-phone{width:100%;max-width:100%;height:100%;max-height:none;min-height:0;margin:0 auto;border-radius:0;box-shadow:none}.wvc-hero{padding-top:20px}.wvc-avatar{width:78px;height:78px}.wvc-name{font-size:22px}.wvc-timer{font-size:38px}.wvc-captions{margin-left:18px;margin-right:18px}.wvc-controls{padding-left:18px;padding-right:18px}.wvc-bind-banner,.wvc-error,.wvc-keyboard{margin-left:18px;margin-right:18px}.wvc-tool-row{gap:8px}.wvc-tool{min-width:64px}}",
      "@media(max-height:650px){.wvc-phone{height:100dvh;min-height:0}.wvc-hero{padding-top:12px}.wvc-avatar{width:62px;height:62px}.wvc-avatar svg{width:37px;height:37px}.wvc-name{margin-top:8px;font-size:19px}.wvc-timer{margin-top:5px;font-size:31px}.wvc-captions{margin-top:7px}.wvc-controls{gap:7px;padding-top:2px}.wvc-action{min-height:82px}}",
      ".wvc-switch::before{content:\"\";position:absolute;inset:-9px -2px}",
      ".wvc-btn--small{min-height:36px}",
      "@media(max-width:720px){.wvc-btn--small{min-height:40px}.wvc-style-gallery{grid-template-columns:repeat(2,minmax(0,1fr))}}",
      "@media(prefers-reduced-motion:reduce){.wvc-wave span{animation:none;height:8px}.wvc-primary--listening{animation:none}.wvc-bubble{animation:none}.wvc-spinner{animation-duration:2.4s}.wvc-progress-fill,.wvc-progress--indeterminate .wvc-progress-fill,.wvc-progress--error .wvc-progress-fill,.wvc-badge--busy .wvc-badge__dot,.wvc-step--running .wvc-step-marker{animation:none}.wvc-progress--indeterminate .wvc-progress-fill{width:55%;min-width:55%}}",
      ".wvc-header-btn:focus-visible,.wvc-side-btn:focus-visible{outline:2px solid var(--dsw-alias-border-selected);outline-offset:2px}",
      ".wvc-settings button:focus-visible,.wvc-settings a:focus-visible,.wvc-settings input:focus-visible,.wvc-settings select:focus-visible,.wvc-settings textarea:focus-visible{outline:2px solid var(--dsw-alias-border-selected);outline-offset:2px}",
      ".wvc-phone button:focus-visible,.wvc-phone input:focus-visible,.wvc-phone select:focus-visible{outline:2px solid #a9c8ff;outline-offset:3px}",
      ".wvc-phone::-webkit-scrollbar{display:none}",
      "@media(max-width:620px){.wvc-close-btn{width:44px;height:44px}.wvc-keyboard input,.wvc-keyboard button{height:44px}}",
      "@media(max-width:720px){.wvc-refresh-time{white-space:normal}.wvc-deploy{padding:14px}.wvc-deploy-head{align-items:stretch}}",
      ".wvc-phone--call{overflow:hidden;background:#04060b}",
      ".wvc-phone--call::before{display:none}",
      ".wvc-close-btn--floating{position:absolute;top:calc(16px + env(safe-area-inset-top,0px));right:18px;z-index:6}",
      ".wvc-call-surface{position:relative;z-index:2;display:flex;flex-direction:column;flex:1 1 auto;min-height:0;padding:calc(14px + env(safe-area-inset-top,0px)) 20px calc(16px + env(safe-area-inset-bottom,0px));opacity:0;transform:translateY(10px);transition:opacity .55s ease, transform .55s cubic-bezier(.2,.75,.2,1);pointer-events:none;overflow:hidden}",
      ".wvc-call-surface--visible{opacity:1;transform:none;pointer-events:auto}",
      ".wvc-call-surface--leaving{opacity:0;transform:translateY(8px) scale(.985);pointer-events:none}",
      ".wvc-call-scrim{position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(180deg,rgba(3,6,12,.58) 0%,rgba(3,6,12,.18) 12%,rgba(3,6,12,0) 26%,rgba(3,6,12,0) 46%,rgba(3,6,12,.6) 68%,rgba(3,6,12,.9) 100%)}",
      ".wvc-call-top{position:relative;z-index:3;flex:0 0 auto;display:flex;align-items:center;justify-content:center;height:26px;margin-bottom:2px}",
      ".wvc-call-top .wvc-timer{margin:0;font-size:25px;line-height:1;font-weight:300;letter-spacing:.06em;color:rgba(248,251,255,.92);text-shadow:0 2px 18px rgba(0,0,0,.6)}",
      ".wvc-call-spacer{flex:1 1 auto;min-height:0}",
      ".wvc-call-waiting{position:absolute;left:50%;bottom:calc(100% + 6px);transform:translateX(-50%);width:min(100%,420px);aspect-ratio:800/260;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:10}",
      ".wvc-call-waiting-fade{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:0}",
      ".wvc-call-waiting--visible .wvc-call-waiting-fade{animation:wvc-wait-in .5s cubic-bezier(.2,.75,.2,1) both}",
      ".wvc-call-waiting--leaving .wvc-call-waiting-fade{animation:wvc-wait-out .24s ease-in both}",
      "@keyframes wvc-wait-in{0%{opacity:0;transform:translateY(14px) scale(.96)}100%{opacity:1;transform:translateY(0) scale(1)}}",
      "@keyframes wvc-wait-out{0%{opacity:1;transform:translateY(0) scale(1)}100%{opacity:0;transform:translateY(-6px) scale(.985)}}",
      ".wvc-call-waiting-glow{position:absolute;left:-14%;right:-14%;top:-22%;bottom:-22%;background:radial-gradient(62% 90% at 50% 50%,rgba(112,154,255,.32) 0%,rgba(73,109,215,.16) 42%,rgba(20,35,75,0) 74%);opacity:.65;animation:wvc-wait-glow 2.4s ease-in-out infinite alternate;pointer-events:none}",
      ".wvc-call-progress-canvas{position:relative;z-index:1;display:block;width:100%;height:100%;background:transparent}",
      "@keyframes wvc-wait-glow{0%{opacity:.3}100%{opacity:.8}}",
      ".wvc-stage{position:absolute;inset:0;z-index:0;min-height:0;border-radius:0;overflow:hidden;background:radial-gradient(120% 64% at 50% 16%,#2c4e8f 0%,#172744 38%,#080d17 74%,#04060b 100%)}",
      ".wvc-live2d-stage{position:absolute;inset:0;width:100%;height:100%;overflow:hidden}",
      ".wvc-stage-fallback{position:absolute;left:50%;top:1.2%;width:54%;max-width:none;height:auto;transform:translateX(-50%);object-fit:contain;z-index:1;pointer-events:none;user-select:none;-webkit-user-drag:none;opacity:0;transition:opacity .65s ease;-webkit-mask-image:linear-gradient(to bottom,#000 0%,#000 56%,rgba(0,0,0,.55) 80%,transparent 100%);mask-image:linear-gradient(to bottom,#000 0%,#000 56%,rgba(0,0,0,.55) 80%,transparent 100%)}",
      ".wvc-stage-fallback--ready{opacity:1}",
      ".wvc-stage-fallback--hidden{opacity:0}",
      ".wvc-live2d-host{position:absolute;inset:0;z-index:2;opacity:0;transition:opacity .7s ease}",
      ".wvc-live2d-host--live{opacity:1}",
      ".wvc-live2d-canvas{display:block;width:100%;height:100%}",
      ".wvc-stage-empty{position:absolute;inset:0;z-index:0;background:radial-gradient(46% 38% at 50% 46%,rgba(95,151,255,.28),transparent 72%)}",
      ".wvc-stage-loading{position:absolute;left:50%;bottom:16%;transform:translateX(-50%);z-index:3;display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:rgba(6,12,24,.4)}",
      ".wvc-stage-loading .wvc-spinner{width:16px;height:16px;border-width:1.5px}",
      ".wvc-stage-debug{position:absolute;left:50%;top:8%;transform:translateX(-50%);z-index:5;padding:5px 10px;border-radius:9px;background:rgba(0,0,0,.62);color:#fff;font-size:11px;line-height:1.4;white-space:nowrap;pointer-events:none}",
      ".wvc-call-captions-wrap{position:relative;z-index:4;flex:0 0 auto}",
      ".wvc-call-captions{position:relative;z-index:4;flex:0 0 auto;height:clamp(88px,21vh,156px);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;margin:8px 2px 4px;padding:6px 2px;display:flex;flex-direction:column;gap:8px;scrollbar-width:none;-webkit-mask-image:linear-gradient(to bottom,#000 0,#000 86%,transparent 100%);mask-image:linear-gradient(to bottom,#000 0,#000 86%,transparent 100%)}",
      ".wvc-call-captions::-webkit-scrollbar{display:none}",
      ".wvc-call-bubble{max-width:88%;padding:8px 12px;border-radius:15px;font-size:13.5px;line-height:1.6;word-break:break-word;flex:0 0 auto;transform-origin:0 100%}",
      ".wvc-call-bubble--user{align-self:flex-end;background:linear-gradient(135deg,rgba(75,134,255,.97),rgba(39,93,214,.97));color:#fff;border-bottom-right-radius:5px;transform-origin:100% 100%}",
      ".wvc-call-bubble--assistant{align-self:flex-start;background:rgba(10,17,31,.76);border:1px solid rgba(255,255,255,.12);color:rgba(248,251,255,.97);border-bottom-left-radius:5px;text-shadow:0 1px 8px rgba(0,0,0,.35)}",
      ".wvc-call-bubble--enter{animation:wvc-call-pop-assistant .52s cubic-bezier(.16,1,.3,1) both;will-change:transform,opacity}",
      ".wvc-call-bubble--user.wvc-call-bubble--enter{animation:wvc-call-pop-user .5s cubic-bezier(.16,1,.3,1) both}",
      "@keyframes wvc-call-pop-user{0%{opacity:0;transform:translate3d(0,18px,0) scale(.86)}58%{opacity:1;transform:translate3d(0,-1.5px,0) scale(1.012)}80%{transform:translate3d(0,.5px,0) scale(.997)}100%{opacity:1;transform:none}}",
      "@keyframes wvc-call-pop-assistant{0%{opacity:0;transform:translate3d(-6px,12px,0) scale(.9)}58%{opacity:1;transform:translate3d(0,-1px,0) scale(1.01)}80%{transform:translate3d(0,.5px,0) scale(.998)}100%{opacity:1;transform:none}}",
      ".wvc-call-controls{position:relative;z-index:6;flex:0 0 auto;padding-top:2px}",
      ".wvc-controls-row{display:grid;grid-template-columns:1fr auto 1fr;align-items:start;justify-items:center;gap:8px}",
      ".wvc-control-slot{display:flex;flex-direction:column;align-items:center;gap:7px;min-width:0}",
      ".wvc-control-slot .wvc-hang-btn,.wvc-control-slot .wvc-mode-btn{margin-top:12px}",
      ".wvc-control-label{font-size:11px;line-height:1.25;color:rgba(222,235,255,.58);white-space:nowrap}",
      ".wvc-mode-btn{display:grid;place-items:center;width:56px;height:56px;border-radius:50%;border:1px solid rgba(255,255,255,.11);background:rgba(255,255,255,.075);color:#eaf2ff;cursor:pointer;transition:transform .13s ease,background .16s ease}",
      ".wvc-mode-btn:hover{background:rgba(255,255,255,.14)}",
      ".wvc-mode-btn:active{transform:scale(.95)}",
      ".wvc-mode-btn:disabled{opacity:.4;cursor:default}",
      ".wvc-mode-btn svg{width:21px;height:21px;display:block}",
      ".wvc-call-controls .wvc-primary{width:82px;height:82px;box-shadow:0 14px 36px rgba(18,61,164,.35),inset 0 1px 0 rgba(255,255,255,.18)}",
      ".wvc-call-controls .wvc-primary--ready{background:rgba(255,255,255,.16);border-color:rgba(255,255,255,.32);color:#ffffff;box-shadow:0 14px 36px rgba(18,61,164,.35),0 0 0 1px rgba(255,255,255,.12),inset 0 1px 0 rgba(255,255,255,.22)}",
      ".wvc-call-controls .wvc-primary--recording{background:linear-gradient(180deg,#ff6258,#df2f27);border-color:rgba(255,255,255,.32);color:#ffffff;box-shadow:0 0 0 0 rgba(255,69,58,.42),0 14px 36px rgba(236,55,48,.34);animation:wvc-record-pulse 1.35s ease-out infinite}",
      ".wvc-call-controls .wvc-primary--recording:hover{background:linear-gradient(180deg,#ff7067,#e93a32)}",
      ".wvc-call-controls .wvc-primary--listening{background:rgba(37,99,235,.5);border-color:rgba(147,197,253,.72);color:#eff7ff;box-shadow:0 0 0 0 rgba(96,165,250,.34),0 14px 36px rgba(29,78,216,.3);animation:wvc-listen-pulse 1.8s ease-out infinite}",
      ".wvc-call-controls .wvc-primary--busy,.wvc-call-controls .wvc-primary--speaking{background:rgba(255,255,255,.045);border-color:rgba(255,255,255,.08);color:rgba(222,235,255,.4);box-shadow:none;opacity:1}",
      ".wvc-call-controls .wvc-primary--busy:disabled,.wvc-call-controls .wvc-primary--speaking:disabled{opacity:1;cursor:default}",
      ".wvc-call-controls .wvc-primary .wvc-spinner{width:28px;height:28px;border-width:2.5px}",
      "@keyframes wvc-record-pulse{0%{box-shadow:0 0 0 0 rgba(255,69,58,.42),0 14px 36px rgba(236,55,48,.34)}100%{box-shadow:0 0 0 19px rgba(255,69,58,0),0 14px 36px rgba(236,55,48,.34)}}",
      "@keyframes wvc-listen-pulse{0%{box-shadow:0 0 0 0 rgba(96,165,250,.34),0 14px 36px rgba(29,78,216,.3)}100%{box-shadow:0 0 0 17px rgba(96,165,250,0),0 14px 36px rgba(29,78,216,.3)}}",
      ".wvc-control-label--recording{color:#ffb2ac;font-weight:650}",
      ".wvc-control-label--listening{color:#a9ccff;font-weight:600}",
      ".wvc-control-label--busy,.wvc-control-label--speaking{color:rgba(222,235,255,.42)}",
      ".wvc-call-controls .wvc-hang-btn{width:62px;height:62px}",
      ".wvc-call-controls .wvc-hang-btn svg{width:27px;height:27px}",
      ".wvc-error--inline{flex:0 0 auto;margin:0 2px 6px;padding:7px 10px;border-radius:10px;font-size:11px;line-height:1.5}",
      ".wvc-connecting-view{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;color:rgba(228,238,255,.8);font-size:13px;letter-spacing:.02em}",
      ".wvc-connecting-ring{position:relative;display:grid;place-items:center;width:68px;height:68px;border-radius:50%;border:1px solid rgba(167,201,255,.25)}",
      ".wvc-connecting-ring::after{content:\"\";position:absolute;inset:-11px;border-radius:50%;border:1px solid rgba(119,169,255,.22);animation:wvc-connect 1.9s ease-out infinite}",
      "@keyframes wvc-connect{0%{transform:scale(.84);opacity:.85}100%{transform:scale(1.36);opacity:0}}",
      ".wvc-fail{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:32px;text-align:center}",
      ".wvc-fail-title{font-size:17px;font-weight:650;color:#f6f9ff}",
      ".wvc-fail-text{font-size:13px;line-height:1.7;color:rgba(231,240,255,.7);max-width:300px;white-space:pre-line}",
      ".wvc-fail-actions{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}",
      ".wvc-fail .wvc-btn{min-height:40px}",
      ".wvc-portal--leaving{background:rgba(1,4,10,0);transition:background .5s ease}",
      "@media(max-width:620px){.wvc-call-surface{padding-left:16px;padding-right:16px}.wvc-call-captions{height:clamp(86px,20vh,146px)}.wvc-call-controls .wvc-primary{width:84px;height:84px}}",
      "@media(max-height:650px){.wvc-call-top .wvc-timer{font-size:22px}.wvc-call-captions{height:84px;margin-top:4px;margin-bottom:2px}.wvc-control-slot .wvc-hang-btn,.wvc-control-slot .wvc-mode-btn{margin-top:8px}.wvc-call-controls .wvc-primary{width:74px;height:74px}}",
      "@media(prefers-reduced-motion:reduce){.wvc-call-bubble--enter,.wvc-call-bubble--user.wvc-call-bubble--enter{animation:none}.wvc-connecting-ring::after{animation:none}.wvc-call-surface{transition:none}.wvc-primary--recording,.wvc-primary--listening{animation:none}}"
    ].join('\n');

    function iconBase(size, children, stroke) {
      const props = { viewBox: '0 0 24 24', width: size || 22, height: size || 22, 'aria-hidden': true, focusable: false };
      if (stroke !== false) Object.assign(props, { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' });
      return h('svg', props, ...children);
    }
    function PhoneIcon(size) { return iconBase(size, [h('path', { key: 'p', d: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.37 1.9.73 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.36 1.85.61 2.81.73A2 2 0 0 1 22 16.92z' })]); }
    function HangupIcon(size) { return iconBase(size, [h('path', { key: 'p', d: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.37 1.9.73 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.36 1.85.61 2.81.73A2 2 0 0 1 22 16.92z', transform: 'rotate(135 12 12)' })]); }
    function MicIcon(size) { return iconBase(size, [h('path', { key: 'a', d: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z' }), h('path', { key: 'b', d: 'M19 10v2a7 7 0 0 1-14 0v-2M12 19v3M8 22h8' })]); }
    function StopIcon(size) { return iconBase(size, [h('rect', { key: 'r', x: 6.5, y: 6.5, width: 11, height: 11, rx: 2.4, fill: 'currentColor' })], false); }
    function WaveIcon(size) { return iconBase(size, [h('path', { key: 'a', d: 'M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4' })]); }
    function CloseIcon(size) { return iconBase(size, [h('path', { key: 'a', d: 'M6 6l12 12M18 6 6 18' })]); }
function Spinner() { return h('span', { className: 'wvc-spinner', 'aria-hidden': true }); }

    // The reference progress bar is traced frame by frame into transparent vector runs and baked
    // into two small atlases. Playback uses requestAnimationFrame (display refresh rate, up to
    // 180Hz) and cross-fades adjacent frames, so progress is continuous; at most one source frame
    // per tick is crossed, so no frame is ever skipped. Real counts drive the live target, while
    // the final walk to frame 95 runs as its own visual finish after audio is already playing.
    function WaitingProgress({ active, callId, onFinished }) {
      const canvasRef = useRef(null);
      const activeRef = useRef(active === true); activeRef.current = active === true;
      const onFinishedRef = useRef(onFinished); onFinishedRef.current = onFinished;
      useEffect(() => {
        prepareProgressAtlas();
        const canvas = canvasRef.current; if (!canvas || typeof canvas.getContext !== 'function') return undefined;
        const context = canvas.getContext('2d'); if (!context) return undefined;
        canvas.width = 400; canvas.height = 130;
        const clamp = (value, a, b) => Math.max(a, Math.min(b, value));
        let atlas = progressAtlasReady; let stopped = false; let reading = false; let pollTimer = 0; let fallbackFinishTimer = 0; let raf = 0; let last = 0;
        let displayFrame = 0; let velocity = 0; let finishStarted = false; let finishSpeed = 90; let done = false; let waitElapsed = 0;
        let counts = { llmChars: 0, ttsBytes: 0, ttsExpectedBytes: 0 };
        prepareProgressAtlas().then(result => { if (!stopped && result) atlas = result; });
        const readProgress = () => {
          if (stopped || reading || !callId) return;
          reading = true;
          api('call.progress', { callId }).then(value => { if (!stopped && value) counts = { llmChars: Math.max(0, Number(value.llmChars) || 0), ttsBytes: Math.max(0, Number(value.ttsBytes) || 0), ttsExpectedBytes: Math.max(0, Number(value.ttsExpectedBytes) || 0) }; }).catch(() => {}).finally(() => { reading = false; if (!stopped) pollTimer = setTimeout(readProgress, 120); });
        };
        const paintAtlas = frameValue => {
          if (!atlas) return;
          const maxIndex = atlas.total - 1; const value = clamp(frameValue, 0, maxIndex);
          const low = Math.floor(value); const high = Math.min(maxIndex, low + 1); const frac = value - low;
          context.setTransform(1, 0, 0, 1, 0, 0); context.clearRect(0, 0, 400, 130); context.globalCompositeOperation = 'lighter';
          const draw = (index, alpha) => {
            if (alpha <= 0.001) return;
            const which = Math.floor(index / atlas.perAtlas); const local = index % atlas.perAtlas; const col = local % atlas.cols; const row = Math.floor(local / atlas.cols);
            context.globalAlpha = alpha;
            context.drawImage(atlas.atlases[which], col * atlas.cellW, row * atlas.cellH, atlas.cellW, atlas.cellH, 0, 0, atlas.cellW, atlas.cellH);
          };
          draw(low, 1 - frac); if (high !== low) draw(high, frac); context.globalAlpha = 1; context.globalCompositeOperation = 'source-over';
        };
        const paintFallback = progress => {
          context.setTransform(1, 0, 0, 1, 0, 0); context.clearRect(0, 0, 400, 130); context.fillStyle = '#ffffff'; context.globalAlpha = 0.95;
          const erode = clamp((progress - 0.04) / 0.92, 0, 1); const front = 40 + erode * 320;
          if (front < 352) { context.strokeStyle = '#ffffff'; context.lineWidth = 8; context.lineCap = 'round'; context.beginPath(); context.moveTo(front + 4, 65); context.lineTo(356, 65); context.stroke(); }
          context.globalAlpha = 1;
        };
        const finish = () => {
          if (done) return; done = true; stopped = true; clearTimeout(pollTimer); clearTimeout(fallbackFinishTimer); if (raf) cancelAnimationFrame(raf);
          if (onFinishedRef.current) onFinishedRef.current();
        };
        const tick = (now) => {
          if (stopped) return;
          const dt = last ? Math.min(0.1, Math.max(0.001, (now - last) / 1000)) : 0.016; last = now;
          const activeNow = activeRef.current === true;
          if (activeNow) waitElapsed += dt;
          if (atlas) {
            clearTimeout(fallbackFinishTimer); fallbackFinishTimer = 0;
            const maxIndex = atlas.total - 1; let targetFrame; let desiredSpeed; let feedCreep = false;
            if (activeNow) {
              const live = Math.min(0.85, generationProgress(counts.llmChars, counts.ttsBytes, counts.ttsExpectedBytes));
              const liveFrame = clamp((live - 0.04) / 0.92, 0, 1) * maxIndex;
              // Even when generation stalls, let the bar keep creeping slowly toward the finish cap so waiting never looks frozen.
              const creepFrame = progressCreepRatio(waitElapsed) * maxIndex;
              targetFrame = Math.min(maxIndex, Math.max(liveFrame, creepFrame)); finishStarted = false;
              feedCreep = creepFrame >= liveFrame - 0.0001;
              const gap = Math.max(0, targetFrame - displayFrame);
              desiredSpeed = feedCreep ? progressCreepSpeed(waitElapsed) * maxIndex : (gap > 0.001 ? Math.min(360, gap * 14) : 0);
            } else {
              targetFrame = maxIndex;
              if (!finishStarted) { finishStarted = true; const remaining = Math.max(0, maxIndex - displayFrame); finishSpeed = remaining > 0 ? Math.min(720, Math.max(240, remaining / 0.45)) : 240; }
              const gap = Math.max(0, targetFrame - displayFrame);
              desiredSpeed = gap > 0.001 ? Math.min(finishSpeed, Math.max(18, gap * 14)) : 0;
            }
            const tau = activeNow ? 0.10 : 0.12;
            if (feedCreep) velocity = desiredSpeed; else velocity += (desiredSpeed - velocity) * (1 - Math.exp(-dt / tau));
            if (velocity < 0.02 && desiredSpeed === 0) velocity = 0;
            const gapNow = Math.max(0, targetFrame - displayFrame);
            // Two fine frames equal one old source frame; cap at 2 preserves the previous per-refresh speed on 60/120/180/240Hz screens.
            const maxStep = Math.min(2, Math.max(0, velocity * dt), gapNow);
            displayFrame = advanceProgressFrame(displayFrame, targetFrame, maxStep);
            if (targetFrame - displayFrame <= 0.0001) { displayFrame = targetFrame; if (!feedCreep) velocity = 0; }
            paintAtlas(displayFrame);
            if (!activeNow && displayFrame >= maxIndex - 0.0001) { finish(); return; }
          } else {
            const live = Math.min(0.85, generationProgress(counts.llmChars, counts.ttsBytes, counts.ttsExpectedBytes));
            const creep = progressCreepRatio(waitElapsed);
            const target = activeNow ? Math.max(live, creep) : 1;
            paintFallback(target);
            if (!activeNow) { if (!fallbackFinishTimer) fallbackFinishTimer = setTimeout(finish, 500); }
            else if (fallbackFinishTimer) { clearTimeout(fallbackFinishTimer); fallbackFinishTimer = 0; }
          }
          raf = requestAnimationFrame(tick);
        };
        pollTimer = setTimeout(readProgress, 120);
        raf = requestAnimationFrame(tick);
        return () => { stopped = true; clearTimeout(pollTimer); clearTimeout(fallbackFinishTimer); if (raf) cancelAnimationFrame(raf); };
      }, [callId]);
      return h('canvas', { ref: canvasRef, className: 'wvc-call-progress-canvas', width: 400, height: 130, role: 'img', 'aria-label': active ? '等待回应进度' : '回应进度收尾' });
    }

    function CallProgress({ active, callId }) {
      const [visible, setVisible] = useState(active === true);
      const [leaving, setLeaving] = useState(false);
      const [attempt, setAttempt] = useState(0);
      const hideTimer = useRef(0); const prevActive = useRef(active === true);
      useEffect(() => {
        if (active) {
          if (hideTimer.current) { clearTimeout(hideTimer.current); hideTimer.current = 0; }
          setLeaving(false); setVisible(true);
          if (!prevActive.current) setAttempt(value => value + 1);
        }
        prevActive.current = active === true;
      }, [active]);
      useEffect(() => () => { if (hideTimer.current) clearTimeout(hideTimer.current); }, []);
      if (!active && !visible) return null;
      function handleFinished() {
        setLeaving(true);
        if (hideTimer.current) clearTimeout(hideTimer.current);
        hideTimer.current = setTimeout(() => { hideTimer.current = 0; setVisible(false); setLeaving(false); }, 260);
      }
      const className = 'wvc-call-waiting' + (active ? ' wvc-call-waiting--visible' : (leaving ? ' wvc-call-waiting--leaving' : ' wvc-call-waiting--visible'));
      return h('div', { className, role: 'status', 'aria-label': '等待回应' },
        h('div', { className: 'wvc-call-waiting-fade' },
          h('div', { className: 'wvc-call-waiting-glow', 'aria-hidden': true }),
          h(WaitingProgress, { key: attempt, active: active === true, callId, onFinished: handleFinished })
        )
      );
    }

    const COMPOSER_CALL_CSS = [
      '.wvc-composer-call{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;flex:0 0 auto}',
      '.wvc-composer-call:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}',
      '.wvc-composer-call:focus-visible{outline:2px solid var(--dsw-alias-border-selected);outline-offset:2px}',
      '@media(max-width:1023px){.wvc-composer-call{width:40px;height:40px}}',
    ].join('\n');
    function createComposerCallAction(sessions) {
      return function ComposerCallAction(props) {
        const sessionId = props && props.sessionId || '';
        const subscribe = useCallback(listener => sessions.list.subscribe(listener), [sessions]);
        const getSnapshot = useCallback(() => sessions.list.getSnapshot().byId[sessionId] || null, [sessions, sessionId]);
        const summary = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
        const preset = summary && summary.projectionValues && summary.projectionValues.agentPreset;
        const isWhale = Boolean(sessionId) && preset === 'whale-voice-call';
        useEffect(() => {
          if (!isWhale || typeof document === 'undefined' || !document.documentElement) return undefined;
          document.documentElement.dataset.wvcWhale = '1';
          return () => { try { if (document.documentElement && document.documentElement.dataset.wvcWhale === '1') delete document.documentElement.dataset.wvcWhale; } catch {} };
        }, [isWhale, sessionId]);
        if (!isWhale) return null;
        return h(React.Fragment, null,
          h('style', null, COMPOSER_CALL_CSS),
          h('button', { type: 'button', className: 'wvc-composer-call', style: { order: 1 }, title: '语音通话', 'aria-label': '语音通话', onClick: () => openCall(sessionId) }, PhoneIcon(18))
        );
      };
    }

    let live2dLoaderPromise = null;
    function loadLive2DScript(src, timeoutMs) {
      return new Promise((resolve, reject) => {
        const script = document.createElement('script'); let settled = false;
        const finish = (error) => { if (settled) return; settled = true; clearTimeout(timer); script.onload = null; script.onerror = null; if (error) { try { script.remove(); } catch {} reject(error); } else resolve(); };
        const timer = setTimeout(() => finish(new Error('Live2D 组件加载超时')), timeoutMs || 45000);
        script.async = true; script.src = src; script.onload = () => finish(); script.onerror = () => finish(new Error('Live2D 组件加载失败'));
        (document.head || document.documentElement).appendChild(script);
      });
    }
    function loadLive2DScripts() {
      if (window.__wvcLive2DVendor && window.Live2DCubismCore) return Promise.resolve(window.__wvcLive2DVendor);
      if (live2dLoaderPromise) return live2dLoaderPromise;
      live2dLoaderPromise = (async () => {
        if (!window.Live2DCubismCore) await loadLive2DScript(assetUrl('live2d/core.js?v=1'));
        if (!window.__wvcLive2DVendor) await loadLive2DScript(assetUrl('live2d/vendor.js?v=2'));
        if (!window.Live2DCubismCore) throw new Error('Live2D Core 未就绪');
        if (!window.__wvcLive2DVendor) throw new Error('Live2D 渲染组件未就绪');
        return window.__wvcLive2DVendor;
      })().catch(error => { live2dLoaderPromise = null; throw error; });
      return live2dLoaderPromise;
    }
    async function fetchLive2DJson(url) {
      const response = await fetch(url, { credentials: 'same-origin' });
      if (!response.ok) throw new Error('Live2D 资源返回 HTTP ' + response.status);
      return await response.json();
    }
    function withTimeout(promise, ms, label) {
      return new Promise((resolve, reject) => {
        let settled = false; const done = (fn, value) => { if (settled) return; settled = true; clearTimeout(timer); fn(value); };
        const timer = setTimeout(() => done(reject, new Error(label + '超时')), ms);
        Promise.resolve(promise).then(value => done(resolve, value), error => done(reject, error));
      });
    }
    function rewriteLive2DModel(raw, cap) {
      const json = JSON.parse(JSON.stringify(raw || {}));
      const refs = json.FileReferences = json.FileReferences || {};
      const fileUrl = rel => assetUrl('live2d/file?path=' + encodeURIComponent(String(rel)));
      if (refs.Moc) refs.Moc = fileUrl(refs.Moc);
      if (refs.Physics) refs.Physics = fileUrl(refs.Physics);
      if (refs.DisplayInfo) refs.DisplayInfo = fileUrl(refs.DisplayInfo);
      if (refs.Pose) refs.Pose = fileUrl(refs.Pose);
      refs.Textures = (Array.isArray(refs.Textures) ? refs.Textures : []).map(rel => assetUrl('live2d/texture?cap=' + cap + '&file=' + encodeURIComponent(String(rel).split('/').pop())));
      if (Array.isArray(refs.Expressions)) for (const item of refs.Expressions) if (item && item.File) item.File = fileUrl(item.File);
      if (refs.Motions && typeof refs.Motions === 'object') for (const group of Object.values(refs.Motions)) if (Array.isArray(group)) for (const item of group) if (item && item.File) item.File = fileUrl(item.File);
      json.url = assetUrl('live2d/model3');
      return json;
    }
    function isMobileViewport() {
      try {
        if (window.matchMedia && window.matchMedia('(max-width: 767px), (pointer: coarse)').matches) return true;
        return /Android|iPhone|iPad|iPod|Mobile/i.test(String(navigator.userAgent || ''));
      } catch { return false; }
    }
    function canUseLive2D(cap) {
      if (typeof document === 'undefined' || typeof window === 'undefined') return false;
      try {
        const test = document.createElement('canvas'); const gl = test.getContext('webgl2');
        if (!gl) return false;
        const max = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 0;
        try { const lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext(); } catch {}
        return max >= cap;
      } catch { return false; }
    }
    /** Smooth, deterministic organic drift in [-1, 1], continuous through its knots. */
    function smoothNoise(t, seed) { const x = t + seed; const i = Math.floor(x); const f = x - i; const hash = n => { const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; }; const u = f * f * f * (f * (f * 6 - 15) + 10); return hash(i) * (1 - u) + hash(i + 1) * u; }
    function smootherStep(p) { p = Math.max(0, Math.min(1, p)); return p * p * p * (p * (p * 6 - 15) + 10); }
    /** Semi-implicit spring-damper used for body follow-through and speech accents. */
    function springUpdate(position, velocity, target, stiffness, damping, dt) {
      const steps = Math.max(1, Math.ceil(dt / 0.02)); const h = dt / steps; let p = position, v = velocity;
      for (let i = 0; i < steps; i++) { v += ((target - p) * stiffness - v * damping) * h; p += v * h; }
      return [p, v];
    }
    const MOOD_RECIPES = {
      neutral: { idle: 'idle', energy: 0.5, smile: 0.14, eyeSmile: 0.10, blush: 0, fang: 0, tears: 0, sweat: 0, smug: 0, squeeze: 0, brow: 0.06 },
      shy: { idle: 'relax', energy: 0.35, smile: 0.20, eyeSmile: 0.16, blush: 0.62, fang: 0.10, tears: 0, sweat: 0, smug: 0, squeeze: 0, brow: 0.08 },
    };
    /** After user review only neutral and shy remain; shyness is recognized, everything else stays neutral. */
    function selectLive2DMood(replyText, userText, stage) {
      const user = String(userText || '').replace(/\s+/g, ''); const reply = String(replyText || '').replace(/\s+/g, ''); const emotion = stage && stage.emotion || 'neutral';
      if (emotion === 'shy') return 'shy';
      if (/喜欢你|爱你|想你|好看|漂亮|可爱|亲亲|抱抱|害羞|脸红|不好意思|羞死|别看我/.test(user + reply)) return 'shy';
      return 'neutral';
    }
    /** Idle/relax is chosen from the current mood and how long the user has been quiet, not by a fixed animation loop. */
    function chooseIdleMode(moodName, silentMs, userSpeaking) {
      if (userSpeaking) return 'idle';
      const recipe = MOOD_RECIPES[moodName] || MOOD_RECIPES.neutral;
      return recipe.idle === 'relax' || Number(silentMs) >= 10000 ? 'relax' : 'idle';
    }
    /**
     * The main conversation model may self-direct its avatar with the hidden stage comment.
     * Valid values from the model win; missing or invalid values fall back to the local mood logic.
     * The avatar no longer performs hand or body gestures: only natural idle posture and micro-motion remain.
     */
    function resolveReplyDirection(stage, replyText, userText) {
      const fromModel = Boolean(stage && stage.source === 'model');
      const modelFace = fromModel && typeof stage.face === 'string' && Object.prototype.hasOwnProperty.call(MOOD_RECIPES, stage.face) ? stage.face : '';
      const moodName = modelFace || selectLive2DMood(replyText, userText, stage);
      const idlePreference = fromModel && (stage.idle === 'idle' || stage.idle === 'relax') ? stage.idle : '';
      return { moodName, idlePreference, source: fromModel ? 'model' : 'infer' };
    }
    class Live2DDriver {
      constructor({ vendor, model, engine, stageAssets }) {
        this.vendor = vendor; this.model = model; this.engine = engine; this.stageAssets = stageAssets || {};
        this.im = model.internalModel; this.cm = this.im.coreModel;
        this.present = new Set();
        try { const count = this.cm.getParameterCount(); for (let i = 0; i < count; i++) { const id = this.cm.getParameterId(i); const name = id && typeof id.getString === 'function' ? id.getString().s : ''; if (name) this.present.add(name); } } catch {}
        const idManager = vendor.CubismFramework && typeof vendor.CubismFramework.getIdManager === 'function' ? vendor.CubismFramework.getIdManager() : null;
        const getHandle = name => { if (!idManager || !this.present.has(name)) return null; try { return idManager.getId(name); } catch { return null; } };
        this.paramHandles = {}; for (const name of ['ParamMouthOpenY', 'ParamEyeLOpen', 'ParamEyeROpen', 'ParamBreath', 'ParamEyeBallX', 'ParamEyeBallY', 'ParamBodyAngleX', 'ParamBodyAngleY', 'ParamBodyAngleZ', 'ParamAngleX', 'ParamAngleY', 'ParamAngleZ', 'ParamBrowLY', 'ParamBrowRY', 'ParamMouthForm', 'EyeSmile', 'ShoulderY']) { const handle = getHandle(name); if (handle) this.paramHandles[name] = handle; }
        this.keyHandles = {}; for (let i = 1; i <= 13; i++) { const handle = getHandle('key' + i); if (handle) this.keyHandles['key' + i] = handle; }
        this.blinkStart = 0; this.nextBlinkAt = performance.now() + 2400 + Math.random() * 3000; this.blinkOpen = 1; this.writeState = null;
        this.speakEnergy = 0; this.lastSpeaking = false; this.mouthSmooth = 0; this.eyeSmoothX = 0; this.eyeSmoothY = 0; this.breathPhaseValue = 0;
        this.face = { smile: 0.14, eyeSmile: 0.10, blush: 0, fang: 0, tears: 0, sweat: 0, smug: 0, squeeze: 0, brow: 0.06, energy: 0.5 };
        this.moodName = 'neutral'; this.idleMode = 'idle'; this.idleRelax = 0; this.lastActivityAt = performance.now(); this.stageSeenAt = 0;
        this.idlePreference = '';
        // Smooth state blends, listening/thinking latches, speech tail and spring-damper motion state.
        this.listeningWeight = 0; this.thinkingWeight = 0; this.listeningLatched = false; this.thinkingLatched = false; this.listeningTilt = 0; this.nextListenNodAt = 0; this.listenNodStart = 0; this.thinkingSide = 1;
        this.speechTail = 0; this.tailStart = 0;
        this.followX = 0; this.followVX = 0; this.followY = 0; this.followVY = 0; this.followZ = 0; this.followVZ = 0;
        this.onBeforeModelUpdate = () => this.writeParameters();
        this.im.on('beforeModelUpdate', this.onBeforeModelUpdate);
      }
      beginStage(_stage, _now) { /* Expressions stay neutral; liveliness is driven only by natural posture, breathing and smooth micro-motion. */ }
      startReply(now) {
        const reply = this.engine && this.engine.reveal && this.engine.reveal.text || '';
        const captions = this.engine && Array.isArray(this.engine.captions) ? this.engine.captions : []; let userText = '';
        for (let i = captions.length - 1; i >= 0; i--) { const item = captions[i]; if (item && item.role === 'user' && item.text) { userText = String(item.text); break; } }
        const stage = this.engine && this.engine.stage || null;
        const direction = resolveReplyDirection(stage, reply, userText);
        this.moodName = direction.moodName; this.idlePreference = direction.idlePreference;
      }
      update(dtMs) {
        const dt = Math.max(0.001, Math.min(0.05, (Number(dtMs) || 16.7) / 1000)); const now = performance.now();
        const phase = this.engine && this.engine.phase; const audioAt = Number(this.engine && this.engine.audioStartedAt) || 0;
        const speaking = phase === 'speaking' && audioAt > 0 && now >= audioAt; const wasSpeaking = this.lastSpeaking;
        if (speaking && !wasSpeaking) this.startReply(now);
        // A streamed reply delivers its model-directed stage after audio starts; apply it as soon as it arrives.
        const lateStage = this.engine && this.engine.stage; if (lateStage && lateStage.at && lateStage.at !== this.stageSeenAt) { this.stageSeenAt = lateStage.at; const lateDirection = resolveReplyDirection(lateStage, '', ''); this.moodName = lateDirection.moodName; this.idlePreference = lateDirection.idlePreference; }
        if (speaking) this.speechTail = 0;
        else if (!wasSpeaking && this.speechTail > 0) {
          const tp = Math.max(0, Math.min(1, (now - this.tailStart) / 600));
          this.speechTail = tp >= 1 ? 0 : 1 - smootherStep(tp);
        }
        if (!speaking && wasSpeaking) {
          this.speechTail = 1; this.tailStart = now;
        }
        this.lastSpeaking = speaking;
        const listening = !speaking && Boolean(this.engine && this.engine.autoActive && this.engine.speechHeard);
        const waiting = !speaking && (phase === 'transcribing' || phase === 'thinking' || (phase === 'speaking' && !audioAt));
        if (speaking) {
          this.lastActivityAt = now;
          const preferred = ((this.idlePreference || (MOOD_RECIPES[this.moodName] || MOOD_RECIPES.neutral).idle) === 'relax') ? 0.45 : 0.15;
          this.idleRelax += (preferred - this.idleRelax) * (1 - Math.exp(-dt / 0.8));
        } else {
          const silentMs = now - (this.lastActivityAt || now);
          this.idleMode = listening ? 'idle' : (this.idlePreference || chooseIdleMode(this.moodName, silentMs, false));
          const goalRelax = this.idleMode === 'relax' ? 1 : 0;
          this.idleRelax += (goalRelax - this.idleRelax) * (1 - Math.exp(-dt / (listening ? 0.35 : 1.5)));
        }
        // State weights are exponentially blended (~0.35s), and the 0.6s speech tail finishes before a new state takes over.
        const stateGate = this.speechTail > 0.01 ? 0 : 1;
        const listeningGoal = listening && stateGate ? 1 : 0;
        const thinkingGoal = waiting && stateGate ? 1 : 0;
        if (listeningGoal && !this.listeningLatched) {
          this.listeningLatched = true; this.listeningTilt = (Math.random() < 0.5 ? -1 : 1) * (2.4 + Math.random() * 1.6);
          this.nextListenNodAt = now + 2000 + Math.random() * 1500;
        } else if (!listeningGoal) { this.listeningLatched = false; this.listenNodStart = 0; }
        if (thinkingGoal && !this.thinkingLatched) { this.thinkingLatched = true; this.thinkingSide = Math.random() < 0.5 ? -1 : 1; }
        else if (!thinkingGoal) this.thinkingLatched = false;
        this.listeningWeight += (listeningGoal - this.listeningWeight) * (1 - Math.exp(-dt / 0.35));
        this.thinkingWeight += (thinkingGoal - this.thinkingWeight) * (1 - Math.exp(-dt / 0.35));
        if (listeningGoal && this.listeningWeight > 0.35 && !this.listenNodStart && now >= this.nextListenNodAt) {
          this.listenNodStart = now; this.nextListenNodAt = now + 2000 + Math.random() * 2000;
        }
        let listenNod = 0;
        if (this.listenNodStart) { const np = (now - this.listenNodStart) / 400; if (np >= 1) this.listenNodStart = 0; else listenNod = Math.sin(Math.PI * Math.max(0, np)); }
        this.speakEnergy += ((speaking ? 1 : 0) - this.speakEnergy) * (1 - Math.exp(-dt / (speaking ? 0.32 : 0.55)));
        if (!this.blinkStart && now >= this.nextBlinkAt) this.blinkStart = now;
        if (this.blinkStart) {
          const p = (now - this.blinkStart) / 250;
          if (p >= 1) { this.blinkStart = 0; this.blinkOpen = 1; this.nextBlinkAt = now + 2700 + this.idleRelax * 1100 + (this.face.energy < 0.35 ? 700 : 0) + Math.random() * 3000; }
          else { const amount = p < 0.38 ? Math.sin((p / 0.38) * Math.PI / 2) : Math.cos(((p - 0.38) / 0.62) * Math.PI / 2); this.blinkOpen = 1 - 0.9 * Math.max(0, Math.min(1, amount)); }
        } else this.blinkOpen = 1;
        let mouth = 0; try { mouth = this.engine && typeof this.engine.readMouthOpen === 'function' ? this.engine.readMouthOpen(dt) : 0; } catch {}
        this.mouthSmooth += (mouth - this.mouthSmooth) * (1 - Math.exp(-dt / 0.16));
        const t = now / 1000; const energy = (1 + 0.45 * this.speakEnergy) * (0.86 + 0.28 * this.face.energy); const mouthLift = this.mouthSmooth * this.speakEnergy;
        // Mood drives facial micro-expression targets; all changes are low-pass filtered to avoid expression pops.
        const recipe = MOOD_RECIPES[this.moodName] || MOOD_RECIPES.neutral;
        const specialTarget = recipe.smug > 0.01 ? 'smug' : recipe.squeeze > 0.01 ? 'squeeze' : 'none';
        const faceTargets = {
          smile: recipe.smile + 0.035 * smoothNoise(t / 2.7, 31.4) + (speaking ? 0.05 * this.mouthSmooth : 0),
          eyeSmile: recipe.eyeSmile + 0.025 * smoothNoise(t / 3.1, 32.8) + (speaking ? 0.06 * this.mouthSmooth : 0),
          blush: recipe.blush + Math.max(0, smoothNoise(t / 4.3, 34.9)) * 0.10,
          fang: recipe.fang, tears: recipe.tears, sweat: recipe.sweat, brow: recipe.brow + 0.05 * smoothNoise(t / 2.2, 33.6) + (speaking ? 0.05 * this.mouthSmooth : 0),
          energy: recipe.energy, smug: specialTarget === 'smug' ? recipe.smug : 0, squeeze: specialTarget === 'squeeze' ? recipe.squeeze : 0,
        };
        const faceAlpha = 1 - Math.exp(-dt / 0.55);
        for (const key of ['smile', 'eyeSmile', 'blush', 'fang', 'tears', 'sweat', 'brow', 'energy', 'smug', 'squeeze']) this.face[key] += ((faceTargets[key] || 0) - (this.face[key] || 0)) * faceAlpha;
        // Only one special-eye texture may be active at a time.
        let eyeSpecial = null;
        if (specialTarget === 'smug' && this.face.smug > 0.01) eyeSpecial = ['smug', this.face.smug]; else if (specialTarget === 'squeeze' && this.face.squeeze > 0.01) eyeSpecial = ['squeeze', this.face.squeeze];
        // Non-periodic organic motion: C2 smooth noise only, so the idle never repeats like a fixed loop.
        const relax = this.idleRelax; const lw = this.listeningWeight; const tw = this.thinkingWeight;
        const amp = energy * (1 - 0.16 * relax) * (1 - 0.35 * lw - 0.12 * tw);
        const driftBodyX = smoothNoise(t / 5.2, 1.3) * 2.4 + smoothNoise(t / 2.6, 4.7) * 0.9;
        const driftBodyZ = smoothNoise(t / 6.1, 2.1) * 1.2;
        const driftHeadX = smoothNoise(t / 4.3, 3.7) * 3.2 + smoothNoise(t / 2.1, 5.2) * 1.2;
        const driftHeadY = smoothNoise(t / 4.8, 6.4) * 1.8;
        const driftHeadZ = smoothNoise(t / 3.9, 7.8) * 2.8 + smoothNoise(t / 1.9, 8.3) * 0.8;
        const breathPeriod = 3.8 + 0.6 * relax;
        // Accumulate phase from dt so a tiny period change can never rewind the phase by t/period (which caused frame-rate tremors after long uptime).
        this.breathPhaseValue = (this.breathPhaseValue + dt * 2 * Math.PI / breathPeriod) % (2 * Math.PI);
        const breathPhase = this.breathPhaseValue + 0.18 * smoothNoise(t / 5.3, 11.2);
        const breath = 0.5 + 0.5 * Math.sin(breathPhase);
        const breathWave = Math.sin(breathPhase - 0.15 * 2 * Math.PI / breathPeriod);
        let sway = driftBodyX * amp;
        let swayZ = driftBodyZ * amp;
        let bodyY = -0.45 * this.speakEnergy + smoothNoise(t / 6.5, 12.6) * 0.3 + relax * 0.55;
        let headX = driftHeadX * amp;
        let headY = driftHeadY * amp * 0.8 + relax * 1.1;
        let headZ = driftHeadZ * amp * 0.9 + relax * 1.7;
        // Breathing peak lifts head and ShoulderY with a 0.15s lag; listening and thinking blend in with state weights.
        headY += 1.5 * breathWave;
        const shoulderY = 0.2 * breathWave;
        if (lw > 0.001) { headZ += this.listeningTilt * lw; headY -= 0.6 * lw + 4.0 * listenNod * lw; bodyY -= 0.35 * lw; }
        if (tw > 0.001) { headY += 1.6 * tw + 0.35 * smoothNoise(t / 2.6, 61.7) * tw; headZ += 0.9 * smoothNoise(t / 3.1, 62.4) * tw; bodyY += 0.15 * tw; }
        headX = Math.max(-9, Math.min(9, headX)); headY = Math.max(-10, Math.min(10, headY)); headZ = Math.max(-9, Math.min(9, headZ));
        // Head leads and the torso follows through an underdamped spring; eyes counter the final head/torso pose.
        const followX = springUpdate(this.followX, this.followVX, headX * 0.20, 36, 10.8, dt);
        const followY = springUpdate(this.followY, this.followVY, headY * 0.15, 36, 10.8, dt);
        const followZ = springUpdate(this.followZ, this.followVZ, headZ * 0.18, 36, 10.8, dt);
        this.followX = followX[0]; this.followVX = followX[1]; this.followY = followY[0]; this.followVY = followY[1]; this.followZ = followZ[0]; this.followVZ = followZ[1];
        sway += followX[0]; bodyY += followY[0]; swayZ += followZ[0];
        // Low-frequency saccades keep the gaze alive; listening suppresses them, thinking looks up-left/up-right.
        const saccadeScale = 1 - 0.9 * lw;
        const saccadeX = 0.08 * (0.75 * smoothNoise(t / 2.3, 51.7) + 0.25 * smoothNoise(t / 1.15, 52.3)) * saccadeScale;
        const saccadeY = 0.065 * (0.75 * smoothNoise(t / 2.7, 53.1) + 0.25 * smoothNoise(t / 1.35, 54.2)) * saccadeScale;
        let targetEyeX = -(headX / 30 + sway / 10) + saccadeX + this.thinkingSide * 0.24 * tw;
        let targetEyeY = -(headY / 30 + bodyY / 15) + saccadeY + 0.16 * tw;
        targetEyeX = Math.max(-0.6, Math.min(0.6, targetEyeX)); targetEyeY = Math.max(-0.45, Math.min(0.45, targetEyeY));
        this.eyeSmoothX += (targetEyeX - this.eyeSmoothX) * (1 - Math.exp(-dt / 0.12)); this.eyeSmoothY += (targetEyeY - this.eyeSmoothY) * (1 - Math.exp(-dt / 0.12));
        const browBase = Math.max(0.02, Math.min(0.42, this.face.brow + 0.08 * mouthLift + 0.05 * tw));
        const browL = browBase + 0.018 * smoothNoise(t / 2.4, 41.3); const browR = browBase + 0.018 * smoothNoise(t / 2.7, 42.1);
        const mouthForm = Math.max(-0.35, Math.min(0.62, this.face.smile + 0.06 * mouthLift));
        const eyeSmile = Math.max(0, Math.min(0.5, this.face.eyeSmile + 0.06 * mouthLift));
        const eyeKeys = { key1: 0, key2: this.face.tears, key3: 0, key4: 0, key5: eyeSpecial && eyeSpecial[0] === 'squeeze' ? eyeSpecial[1] : 0, key6: eyeSpecial && eyeSpecial[0] === 'smug' ? eyeSpecial[1] : 0, key7: this.face.blush, key8: 0, key9: this.face.fang, key10: 0, key11: 0, key12: 0, key13: this.face.sweat };
        this.writeState = { mouth, breath, shoulderY, eyeOpen: this.blinkOpen, eyeX: this.eyeSmoothX, eyeY: this.eyeSmoothY, sway, swayZ, bodyY, headX, headY, headZ, browL, browR, mouthForm, eyeSmile, eyeKeys, idleMode: this.idleMode, mood: this.moodName, listeningWeight: lw, thinkingWeight: tw, speechTail: this.speechTail };
      }
      writeParameters() {
        const state = this.writeState; if (!state) return; const cm = this.cm;
        const set = (name, value) => { const handle = this.paramHandles[name]; if (handle) { try { cm.setParameterValueById(handle, value); } catch {} } };
        set('ParamMouthOpenY', state.mouth); set('ParamEyeLOpen', state.eyeOpen); set('ParamEyeROpen', state.eyeOpen); set('ParamBreath', state.breath); set('ParamEyeBallX', state.eyeX); set('ParamEyeBallY', state.eyeY); set('ParamBrowLY', state.browL); set('ParamBrowRY', state.browR); set('ParamMouthForm', state.mouthForm); set('EyeSmile', state.eyeSmile);
        for (const [id, handle] of Object.entries(this.keyHandles)) { try { cm.setParameterValueById(handle, (state.eyeKeys && state.eyeKeys[id]) || 0); } catch {} }
        try {
          const add = (name, value) => { const handle = this.paramHandles[name]; if (handle) cm.addParameterValueById(handle, value); };
          add('ParamBodyAngleX', state.sway); add('ParamBodyAngleY', state.bodyY); add('ParamBodyAngleZ', state.swayZ * 0.6); add('ParamAngleX', state.headX); add('ParamAngleY', state.headY); add('ParamAngleZ', state.headZ); add('ShoulderY', state.shoulderY || 0);
        } catch {}
      }
      destroy() { try { this.im.off('beforeModelUpdate', this.onBeforeModelUpdate); } catch {} }
    }
    function Live2DStage({ engine, settings, live2dInfo }) {
      const hostRef = useRef(null);
      const [status, setStatus] = useState('static');
      const [previewReady, setPreviewReady] = useState(false);
      const [stageNote, setStageNote] = useState('');
      const mobile = isMobileViewport();
      const live2d = settings && settings.live2d || {};
      const previewAvailable = Boolean(live2dInfo && live2dInfo.available);
      const previewUrl = previewAvailable ? assetUrl('live2d/preview?v=' + encodeURIComponent(live2dInfo.fingerprint || '1')) : '';
      const cap = mobile ? 1024 : 2048;
      const shouldLive = Boolean(engine && live2d.enabled !== false && previewAvailable && (!mobile || live2d.mobileEnabled === true));
      useEffect(() => {
        if (!previewAvailable) { setPreviewReady(false); return undefined; }
        let cancelled = false; let done = false; setPreviewReady(false);
        const finish = () => { if (done || cancelled) return; done = true; setPreviewReady(true); };
        const img = new Image();
        img.onload = () => { if (typeof img.decode === 'function') img.decode().then(finish, finish); else finish(); };
        img.onerror = finish;
        img.src = previewUrl;
        return () => { cancelled = true; img.onload = null; img.onerror = null; };
      }, [previewAvailable, previewUrl]);
      useEffect(() => {
        if (!shouldLive) { setStatus('static'); return undefined; }
        let cancelled = false; let app = null; let model = null; let driver = null; let tickerCallback = null; let resizeObserver = null; let onVisibility = null; let onContextLost = null; let canvas = null;
        setStatus('loading'); setStageNote('');
        function cleanup() {
          try { if (resizeObserver) resizeObserver.disconnect(); } catch {}
          try { if (onVisibility) document.removeEventListener('visibilitychange', onVisibility); } catch {}
          try { if (onContextLost && canvas) canvas.removeEventListener('webglcontextlost', onContextLost); } catch {}
          try { if (driver) driver.destroy(); } catch {}
          try { if (app && tickerCallback) app.ticker.remove(tickerCallback); } catch {}
          try { if (model) { if (typeof model.removeFromParent === 'function') model.removeFromParent(); else if (model.parent) model.parent.removeChild(model); model.destroy({ texture: true, baseTexture: true }); } } catch {}
          try { if (app) app.destroy(true, { children: true, texture: true, baseTexture: true }); } catch {}
          try { if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas); } catch {}
          model = null; app = null; driver = null; canvas = null; tickerCallback = null; resizeObserver = null; onVisibility = null; onContextLost = null;
        }
        (async () => {
          try {
            if (!canUseLive2D(cap)) { if (!cancelled) { setStageNote('「大肥鱼」暂不可用：WebGL2 未就绪，已显示静态立绘'); setStatus('static'); } return; }
            const vendor = await loadLive2DScripts();
            if (cancelled || !hostRef.current) return;
            const PIXI = vendor.PIXI; if (!PIXI || !vendor.Live2DModel) throw new Error('Live2D 渲染组件不完整');
            if (!vendor.__wvcPluginAdded) { PIXI.extensions.add(vendor.Live2DPlugin); vendor.__wvcPluginAdded = true; }
            if (!vendor.__wvcConfigured) { if (typeof vendor.configureCubismSDK === 'function') vendor.configureCubismSDK({ memorySizeMB: 64 }); vendor.__wvcConfigured = true; }
            const [raw, assets] = await Promise.all([fetchLive2DJson(assetUrl('live2d/model3')), fetchLive2DJson(assetUrl('live2d/stage'))]);
            if (cancelled || !hostRef.current) return;
            const rewritten = rewriteLive2DModel(raw, cap);
            try { await withTimeout(fetchLive2DJson(assetUrl('live2d/warm?cap=' + cap)), 5000, '纹理预热'); } catch (error) { try { console.warn('[whale-voice-call] Live2D texture warm skipped', error && error.message || error); } catch {} }
            if (cancelled || !hostRef.current) return;
            const textureUrls = Array.isArray(rewritten.FileReferences && rewritten.FileReferences.Textures) ? rewritten.FileReferences.Textures : [];
            try { await withTimeout(Promise.all(textureUrls.map(url => new Promise((resolve, reject) => { const img = new Image(); img.onload = () => resolve(); img.onerror = () => reject(new Error('Live2D 贴图加载失败')); img.src = url; }))), 7000, '贴图预加载'); } catch (error) { try { console.warn('[whale-voice-call] Live2D texture preload skipped', error && error.message || error); } catch {} }
            if (cancelled || !hostRef.current) return;
            const Host = hostRef.current; const rect = Host.getBoundingClientRect(); const width = Math.max(120, Math.round(rect.width || 320)); const height = Math.max(160, Math.round(rect.height || 360));
            app = new PIXI.Application();
            await app.init({ preference: 'webgl', width, height, backgroundAlpha: 0, antialias: !mobile, autoDensity: true, resolution: Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2) });
            if (cancelled) { cleanup(); return; }
            app.ticker.maxFPS = mobile ? 30 : 60;
            canvas = app.canvas; canvas.className = 'wvc-live2d-canvas'; Host.appendChild(canvas);
            model = await vendor.Live2DModel.from(rewritten, { autoUpdate: false, autoHitTest: false, autoFocus: false, idleMotionGroup: '__wvc_no_idle__', motionPreload: 'NONE', anchorMode: 'canvas' });
            if (cancelled) { cleanup(); return; }
            const im = model.internalModel; im.lipSync = false; im.eyeBlink = undefined; im.breath = undefined;
            model.anchor.set(0.5, 0.5); app.stage.addChild(model);
            const fit = () => {
              if (!model || !app) return; const w = app.screen.width, h = app.screen.height;
              const mw = (model.internalModel && Number(model.internalModel.width)) || Number(model.width) || 852; const mh = (model.internalModel && Number(model.internalModel.height)) || Number(model.height) || 852;
              if (!(w > 0 && h > 0 && mw > 0 && mh > 0)) return;
              // Reference framing: large but not a face close-up — shoulders about 85% of the screen width, head near the top.
              const scale = (w / mw) * 1.85;
              model.scale.set(scale);
              const canvasH = mh * scale;
              model.position.set(w / 2, h * 0.04 + canvasH * 0.42);
            };
            fit();
            try {
              if (typeof ResizeObserver === 'function') {
                resizeObserver = new ResizeObserver(() => { if (!app || !model) return; const host = hostRef.current; if (!host) return; const r = host.getBoundingClientRect(); if (r.width < 10 || r.height < 10) return; app.renderer.resize(Math.round(r.width), Math.round(r.height)); fit(); });
                resizeObserver.observe(Host);
              }
            } catch {}
            driver = new Live2DDriver({ vendor, model, engine, stageAssets: assets });
            // Prime neutral parameters before the first visible frame so the model's default "loading" expression never flashes.
            try { driver.update(16); model.update(16); } catch {}
            tickerCallback = () => { if (!driver || !model || !app) return; const raw = Number(app.ticker.deltaMS) || 16.7; const delta = raw > 120 ? 16.7 : Math.max(0.001, Math.min(50, raw)); driver.update(delta); model.update(delta); };
            app.ticker.add(tickerCallback, null, (PIXI.UPDATE_PRIORITY && PIXI.UPDATE_PRIORITY.HIGH) || 0);
            onVisibility = () => { if (!app) return; try { if (document.hidden) app.ticker.stop(); else app.ticker.start(); } catch {} };
            document.addEventListener('visibilitychange', onVisibility);
            onContextLost = (event) => { try { event.preventDefault(); } catch {} try { if (app) app.ticker.stop(); } catch {} if (!cancelled) setStatus('static'); };
            canvas.addEventListener('webglcontextlost', onContextLost);
            try { app.renderer.render(app.stage); } catch {}
            await new Promise(resolve => {
              let settled = false; const finish = () => { if (settled) return; settled = true; resolve(); };
              const timer = setTimeout(finish, 400);
              if (typeof requestAnimationFrame !== 'function') { finish(); return; }
              requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(timer); finish(); }));
            });
            if (cancelled) { cleanup(); return; }
            try { app.renderer.render(app.stage); } catch {}
            if (!cancelled) { setStageNote(''); setStatus('live'); }
          } catch (error) {
            try { console.warn('[whale-voice-call] Live2D unavailable', error && error.message || error); } catch {}
            if (!cancelled) { setStageNote('Live2D 未能加载：' + (error && error.message || String(error))); setStatus('static'); }
            try { cleanup(); } catch {}
          }
        })();
        return () => { cancelled = true; cleanup(); };
      }, [shouldLive, cap, engine]);
      return h('div', { className: 'wvc-live2d-stage' },
        previewAvailable ? h('img', { className: 'wvc-stage-fallback' + (previewReady ? ' wvc-stage-fallback--ready' : '') + (status === 'live' ? ' wvc-stage-fallback--hidden' : ''), src: previewUrl, alt: '', 'aria-hidden': true, draggable: false }) : h('div', { className: 'wvc-stage-empty', 'aria-hidden': true }),
        h('div', { className: 'wvc-live2d-host' + (status === 'live' ? ' wvc-live2d-host--live' : ''), ref: hostRef, 'aria-hidden': true }),
        status === 'loading' && !previewReady ? h('div', { className: 'wvc-stage-loading', role: 'status', 'aria-label': '角色载入中' }, Spinner()) : null,
        stageNote ? h('div', { className: 'wvc-stage-debug', role: 'status' }, stageNote) : null
      );
    }

    function CallOverlay() {
      const ui = useStore();
      const [boot, setBoot] = useState(null); const [snap, setSnap] = useState(EMPTY_SNAPSHOT); const [hasEngine, setHasEngine] = useState(false);
      const [loadError, setLoadError] = useState(''); const [dialogError, setDialogError] = useState(''); const [busyAction, setBusyAction] = useState(false);
      const [nowTick, setNowTick] = useState(Date.now()); const [leaving, setLeaving] = useState(false); const [insecureRecorder, setInsecureRecorder] = useState(false);
      const engineRef = useRef(null); const fileInputRef = useRef(null); const overlayRef = useRef(null); const captionsRef = useRef(null); const bootRef = useRef(null);
      const autoStartedRef = useRef(false); const leavingRef = useRef(false); const closedRef = useRef(false); const pinnedRef = useRef(true); const closeTimerRef = useRef(null); const hangupAudioRef = useRef(null);
      bootRef.current = boot;
      const snapshot = snap || EMPTY_SNAPSHOT;
      const enginePresent = Boolean(hasEngine && engineRef.current);
      const call = snapshot.call || (boot && boot.activeCall) || null;
      const ended = snapshot.phase === 'ended';
      const errorText = loadError || dialogError || (enginePresent && !call && snapshot.error) || '';
      const phoneHttpsUrl = boot && boot.phoneAccess && boot.phoneAccess.httpsUrl ? String(boot.phoneAccess.httpsUrl) : '';
      const insecurePhone = typeof window !== 'undefined' && window.isSecureContext === false && phoneHttpsUrl !== '';
      const secureGate = Boolean(boot && insecurePhone && !insecureRecorder);
      const connecting = !secureGate && !errorText && (!boot || !enginePresent || snapshot.phase === 'connecting');
      const inlineError = dialogError || (call ? snapshot.error : '') || '';
      const connected = Boolean(enginePresent && call && !ended && !leaving && snapshot.phase !== 'connecting' && snapshot.phase !== 'ending');
      const activeCall = Boolean(enginePresent && call && !ended && !leaving);
      const hideCaptions = Boolean(boot && boot.settings && boot.settings.hideTranscriptInCall);
      const captions = Array.isArray(snapshot.captions) ? snapshot.captions : [];
      const visibleCaptions = captions.map(entry => {
        const full = String(entry.text == null ? '' : entry.text);
        const count = entry.visibleChars === undefined ? full.length : Math.max(0, Math.min(full.length, Number(entry.visibleChars) || 0));
        return { id: entry.id || (entry.role + '-' + (entry.at || '') + '-' + full.slice(0, 8)), role: entry.role === 'user' ? 'user' : 'assistant', shown: full.slice(0, count), animate: entry.animate === true, fullLength: full.length };
      }).filter(entry => entry.shown.length > 0);
      const lastCaptionLength = visibleCaptions.length ? visibleCaptions[visibleCaptions.length - 1].shown.length : 0;
      const elapsed = call ? Math.max(0, (ended || call.status === 'ended' ? (call.durationMs != null ? call.durationMs : Math.max(0, (call.endedAt || Date.now()) - call.startedAt)) : nowTick - call.startedAt)) : 0;
      const timerText = call ? formatClock(elapsed) : '00:00';

      function destroyEngine() {
        const engine = engineRef.current; if (engine) { try { engine.destroy(); } catch {} engineRef.current = null; }
        setHasEngine(false);
      }
      function closeOverlay() {
        if (closedRef.current) return;
        closedRef.current = true;
        clearTimeout(closeTimerRef.current);
        try { if (hangupAudioRef.current) hangupAudioRef.current.pause(); } catch {}
        destroyEngine(); setSnap(EMPTY_SNAPSHOT); setBoot(null); setLoadError(''); setDialogError(''); setBusyAction(false); setLeaving(false); leavingRef.current = false;
        closeCallStore();
      }
      function makeEngine() {
        if (engineRef.current) return engineRef.current;
        const preferred = bootRef.current && bootRef.current.settings && bootRef.current.settings.callMode === 'tap' ? 'tap' : 'auto';
        const engine = new VoiceCallEngine({ preferredMode: preferred, onSnapshot: (value) => { if (!engine.destroyed) { setSnap(value); setHasEngine(true); } } });
        engineRef.current = engine; setHasEngine(true); setSnap(engine.snapshot()); return engine;
      }
      function playHangupSound() {
        try {
          let audio = hangupAudioRef.current;
          if (!audio) {
            const name = bootRef.current && bootRef.current.settings && bootRef.current.settings.hangupSound === 'glass' ? 'glass' : 'wood';
            audio = new Audio(hangupSoundUrl(name)); audio.preload = 'auto'; audio.volume = 0.9; hangupAudioRef.current = audio;
          }
          try { audio.pause(); audio.currentTime = 0; } catch {}
          const play = audio.play(); if (play && typeof play.catch === 'function') play.catch(() => {});
        } catch {}
      }
      async function startCall() {
        if (busyAction || leavingRef.current) return;
        const currentBoot = bootRef.current; if (!currentBoot) { setDialogError('设置还在读取，请稍候。'); return; }
        setDialogError(''); setLoadError(''); setBusyAction(true);
        const engine = engineRef.current || makeEngine();
        try {
          const sessionId = ui.requestedSessionId || (currentBoot.settings && currentBoot.settings.sessionId) || '';
          await engine.start(sessionId ? { sessionId } : {});
        } catch (error) { setDialogError(error && error.message || String(error)); }
        finally { setBusyAction(false); }
      }
      async function retryOverlay() {
        if (busyAction) return;
        setLoadError(''); setDialogError(''); setBoot(null); autoStartedRef.current = false;
        try { const value = await api('bootstrap', { includeSessions: false }); setBoot(value); }
        catch (error) { setLoadError(error && error.message || String(error)); }
      }
      async function handleHangup() {
        if (leavingRef.current) return;
        const engine = engineRef.current;
        playHangupSound();
        leavingRef.current = true; setLeaving(true); setDialogError('');
        const startedAt = Date.now();
        try {
          if (engine) {
            const phase = engine.snapshot().phase;
            const ending = engine.starting || phase === 'connecting' ? engine.cancelStart() : engine.end();
            await Promise.race([Promise.resolve(ending).catch(() => {}), new Promise(resolve => setTimeout(resolve, 2600))]);
          }
        } catch {}
        const remaining = 560 - (Date.now() - startedAt);
        if (remaining > 0) await new Promise(resolve => setTimeout(resolve, remaining));
        closeOverlay();
      }
      function handlePrimary() {
        const engine = engineRef.current; if (!engine || leavingRef.current || busyAction) return;
        const phase = snapshot.phase;
        if (phase === 'speaking') return;
        if (phase === 'transcribing' || phase === 'thinking' || phase === 'ending' || phase === 'connecting') return;
        if (snapshot.lanFallback) {
          if (fileInputRef.current) { fileInputRef.current.value = ''; pinnedRef.current = true; fileInputRef.current.click(); }
          return;
        }
        if (snapshot.preferredMode === 'tap') {
          if (phase === 'idle') { pinnedRef.current = true; engine.startTap(); }
          else if (phase === 'recording') { pinnedRef.current = true; engine.stopTap(); }
          return;
        }
        if (snapshot.preferredMode === 'auto' && phase === 'idle' && !snapshot.muted) { pinnedRef.current = true; engine.startAuto(); }
      }
      function handleToggleMode() {
        if (snapshot.lanFallback) { setDialogError('当前不是 HTTPS 安全页面，浏览器不允许网页直接开麦；点“说话”可调用手机录音器，或用 HTTPS 打开页面直接实时开麦。'); return; }
        if (['thinking', 'transcribing', 'ending', 'connecting'].includes(snapshot.phase)) return;
        const engine = engineRef.current; if (engine && !leavingRef.current) engine.togglePreferredMode();
      }
      function handleFileChange(event) {
        const file = event.target.files && event.target.files[0]; event.target.value = '';
        const engine = engineRef.current; if (!engine || !file || leavingRef.current) return;
        setDialogError(''); pinnedRef.current = true;
        engine.processRecorderBlob(file).catch(error => setDialogError(error && error.message || String(error)));
      }
      function handleScroll(event) {
        const node = event.currentTarget; pinnedRef.current = node.scrollHeight - node.scrollTop - node.clientHeight < 36;
      }

      useEffect(() => {
        if (!ui.open) return undefined;
        let cancelled = false;
        prepareProgressAtlas();
        autoStartedRef.current = false; leavingRef.current = false; closedRef.current = false; pinnedRef.current = true;
        setBoot(null); setSnap(EMPTY_SNAPSHOT); setHasEngine(false); setLoadError(''); setDialogError(''); setBusyAction(false); setLeaving(false); setNowTick(Date.now());
        api('bootstrap', { includeSessions: false }).then(value => { if (!cancelled) setBoot(value); }).catch(error => { if (!cancelled) setLoadError(error && error.message || String(error)); });
        const timer = setTimeout(() => { try { if (overlayRef.current) overlayRef.current.focus(); } catch {} }, 80);
        const tick = setInterval(() => setNowTick(Date.now()), 500);
        return () => { cancelled = true; clearTimeout(timer); clearInterval(tick); clearTimeout(closeTimerRef.current); };
      }, [ui.open]);
      useEffect(() => () => { clearTimeout(closeTimerRef.current); try { if (hangupAudioRef.current) hangupAudioRef.current.pause(); } catch {}; destroyEngine(); }, []);
      useEffect(() => {
        if (!ui.open || !boot || autoStartedRef.current) return;
        if (secureGate) return;
        autoStartedRef.current = true;
        if (boot.activeCall) {
          const engine = engineRef.current || makeEngine();
          engine.attach(boot.activeCall).catch(error => setDialogError(error && error.message || String(error)));
          return;
        }
        startCall();
      }, [ui.open, boot]);
      useEffect(() => {
        if (!ui.open || !boot || !insecureRecorder || autoStartedRef.current || leavingRef.current) return undefined;
        autoStartedRef.current = true;
        startCall();
        return undefined;
      }, [ui.open, boot, insecureRecorder]);
      useEffect(() => {
        if (!ui.open || !boot) return undefined;
        try {
          const name = boot.settings && boot.settings.hangupSound === 'glass' ? 'glass' : 'wood';
          const audio = new Audio(hangupSoundUrl(name)); audio.preload = 'auto'; audio.volume = 0.9; hangupAudioRef.current = audio;
        } catch {}
        return () => { try { if (hangupAudioRef.current) hangupAudioRef.current.pause(); } catch {} };
      }, [ui.open, boot && boot.settings && boot.settings.hangupSound]);
      useEffect(() => {
        const node = captionsRef.current; if (!node || hideCaptions) return;
        if (pinnedRef.current) node.scrollTop = node.scrollHeight;
      }, [visibleCaptions.length, lastCaptionLength, hideCaptions, ui.open]);
      useEffect(() => {
        if (!ui.open) return undefined;
        const handler = (event) => {
          if (event.key !== 'Escape' || leavingRef.current) return;
          const engine = engineRef.current;
          if (engine && engine.call && !engine.starting && engine.snapshot().phase !== 'connecting') return;
          if (engine && (engine.starting || engine.snapshot().phase === 'connecting')) handleHangup(); else closeOverlay();
        };
        document.addEventListener('keydown', handler); return () => document.removeEventListener('keydown', handler);
      }, [ui.open]);
      useEffect(() => {
        if (!ui.open || !hasEngine || leavingRef.current) return;
        if (snapshot.phase === 'ended') {
          leavingRef.current = true; setLeaving(true); playHangupSound();
          clearTimeout(closeTimerRef.current);
          closeTimerRef.current = setTimeout(() => closeOverlay(), 620);
        }
      }, [ui.open, hasEngine, snapshot.phase]);

      function renderSecureEntry() {
        const isHttps = typeof window !== 'undefined' && window.location && window.location.protocol === 'https:';
        const text = isHttps
          ? '当前 HTTPS 页面没有被浏览器识别为安全环境，可能是本地证书尚未受信任。请先在手机浏览器中信任/继续访问该证书后刷新页面；也可以改用 dsh-pocket 的 HTTPS 入口。'
          : '当前是 HTTP 局域网页面，浏览器不允许网页直接调用手机麦克风。请打开插件的 HTTPS 安全入口；进入安全页面后可直接开麦，不会再打开摄像头，也不需要录视频。';
        return h('div', { className: 'wvc-fail' },
          h('div', { className: 'wvc-fail-title' }, '手机开麦需要安全页面'),
          h('div', { className: 'wvc-fail-text' }, text + (phoneHttpsUrl ? '\n' + phoneHttpsUrl : '')),
          h('div', { className: 'wvc-fail-actions' },
            (!isHttps && phoneHttpsUrl) ? h('a', { className: 'wvc-btn wvc-btn--primary', href: phoneHttpsUrl, style: { color: '#0c1322', textDecoration: 'none' } }, '打开 HTTPS 安全入口') : null,
            isHttps ? h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', style: { color: '#0c1322' }, onClick: () => { if (typeof window !== 'undefined' && window.location) window.location.reload(); } }, '刷新页面') : null,
            h('button', { type: 'button', className: 'wvc-btn wvc-btn--ghost', onClick: () => setInsecureRecorder(true), style: { color: '#f2f7ff', borderColor: 'rgba(255,255,255,.2)' } }, '继续用系统录音')
          )
        );
      }
      function renderConnecting() {
        return h('div', { className: 'wvc-connecting-view' },
          h('div', { className: 'wvc-connecting-ring' }, Spinner()),
          h('div', { role: 'status' }, '接通中…'),
          h('button', { type: 'button', className: 'wvc-close-btn wvc-close-btn--floating', 'aria-label': '关闭语音通话', title: '关闭', onClick: () => { const engine = engineRef.current; if (engine && (engine.starting || engine.snapshot().phase === 'connecting')) handleHangup(); else closeOverlay(); } }, CloseIcon(16))
        );
      }
      function renderFailure() {
        return h('div', { className: 'wvc-fail' },
          h('div', { className: 'wvc-fail-title' }, '没能接通这通电话'),
          h('div', { className: 'wvc-fail-text' }, errorText || '请稍后重试。'),
          h('div', { className: 'wvc-fail-actions' },
            h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', onClick: retryOverlay, disabled: busyAction, style: { color: '#0c1322' } }, '重试'),
            h('button', { type: 'button', className: 'wvc-btn wvc-btn--ghost', onClick: closeOverlay, style: { color: '#f2f7ff', borderColor: 'rgba(255,255,255,.2)' } }, '关闭')
          )
        );
      }
      function renderStage() {
        return h('div', { className: 'wvc-stage' }, h(Live2DStage, { engine: engineRef.current, settings: boot && boot.settings, live2dInfo: boot && boot.live2d }));
      }
      function renderCaptions() {
        return h('div', { className: 'wvc-call-captions-wrap' },
          h(CallProgress, { active: snapshot.waiting === true, callId: call && call.id }),
          hideCaptions ? null : h('div', { className: 'wvc-call-captions', ref: captionsRef, onScroll: handleScroll, role: 'log', 'aria-label': '通话文字' },
            visibleCaptions.map(entry => h('div', { key: entry.id, className: 'wvc-call-bubble wvc-call-bubble--' + entry.role + (entry.animate ? ' wvc-call-bubble--enter' : '') }, entry.shown))
          )
        );
      }
      function renderControls() {
        const phase = snapshot.phase;
        const speaking = phase === 'speaking';
        const busyPhase = ['transcribing', 'thinking', 'connecting', 'ending'].includes(phase);
        const tapMode = !snapshot.lanFallback && snapshot.preferredMode === 'tap';
        const listening = phase === 'listening'; const recording = phase === 'recording';
        let primaryState = 'ready';
        if (recording) primaryState = 'recording';
        else if (speaking) primaryState = 'speaking';
        else if (busyPhase) primaryState = 'busy';
        else if (listening) primaryState = 'listening';
        else if (snapshot.muted) primaryState = 'busy';
        let centerLabel = tapMode ? '点按说话' : '自动免提';
        if (recording) centerLabel = '正在听 · 点按结束';
        else if (listening) centerLabel = '正在听…';
        else if (speaking) centerLabel = 'AI 说话中';
        else if (phase === 'transcribing') centerLabel = '识别中…';
        else if (phase === 'thinking') centerLabel = '思考中…';
        else if (phase === 'connecting') centerLabel = '接通中…';
        else if (phase === 'ending') centerLabel = '挂断中…';
        else if (snapshot.muted) centerLabel = '已静音';
        else if (snapshot.lanFallback) centerLabel = '选择录音文件';
        const primaryIcon = (speaking || busyPhase) ? Spinner() : (recording ? StopIcon(28) : (listening ? WaveIcon(30) : MicIcon(30)));
        const primaryDisabled = snapshot.muted || (tapMode ? !(phase === 'idle' || phase === 'recording') : phase !== 'idle');
        const modeLabel = snapshot.lanFallback ? '系统录音' : (snapshot.preferredMode === 'tap' ? '点按说话' : '自动免提');
        const modeIcon = snapshot.lanFallback || snapshot.preferredMode === 'tap' ? MicIcon(22) : WaveIcon(22);
        return h('div', { className: 'wvc-call-controls' },
          h('div', { className: 'wvc-controls-row' },
            h('div', { className: 'wvc-control-slot' }, h('button', { type: 'button', className: 'wvc-hang-btn', onClick: handleHangup, disabled: leaving, 'aria-label': '挂断电话', title: '挂断' }, HangupIcon(28)), h('span', { className: 'wvc-control-label' }, '挂断')),
            h('div', { className: 'wvc-control-slot wvc-control-slot--center' },
              h('button', { type: 'button', className: 'wvc-primary wvc-primary--' + primaryState, onClick: handlePrimary, disabled: primaryDisabled, 'aria-label': centerLabel, title: centerLabel, 'data-state': primaryState }, primaryIcon),
              h('span', { className: 'wvc-control-label' + (primaryState !== 'ready' ? ' wvc-control-label--' + primaryState : ''), role: 'status', 'aria-live': 'polite' }, centerLabel)
            ),
            h('div', { className: 'wvc-control-slot' }, h('button', { type: 'button', className: 'wvc-mode-btn', onClick: handleToggleMode, disabled: snapshot.lanFallback || busyPhase, 'aria-label': '切换说话方式：' + modeLabel, title: '切换说话方式' }, modeIcon), h('span', { className: 'wvc-control-label' }, modeLabel))
          )
        );
      }
      let portal = null;
      if (ui.open) {
        let body;
        if (secureGate) body = renderSecureEntry();
        else if (errorText && !call && !leaving) body = renderFailure();
        else if (connecting) body = renderConnecting();
        else {
          body = h(React.Fragment, null,
            h('div', { className: 'wvc-call-surface' + (connected || leaving ? ' wvc-call-surface--visible' : '') + (leaving ? ' wvc-call-surface--leaving' : '') },
              renderStage(),
              h('div', { className: 'wvc-call-scrim', 'aria-hidden': true }),
              h('div', { className: 'wvc-call-top' }, h('div', { className: 'wvc-timer', 'aria-label': '通话计时' }, timerText)),
              h('div', { className: 'wvc-call-spacer', 'aria-hidden': true }),
              renderCaptions(),
              inlineError && connected ? h('div', { className: 'wvc-error wvc-error--inline', role: 'alert' }, inlineError) : null,
              renderControls(),
              h('input', { type: 'file', accept: 'audio/*', ref: node => { fileInputRef.current = node; }, className: 'wvc-file-input', style: { display: 'none' }, onChange: handleFileChange, tabIndex: -1, 'aria-hidden': true })
            )
          );
        }
        portal = h('div', { className: 'wvc-portal' + (leaving ? ' wvc-portal--leaving' : ''), 'data-wvc-portal': '1', ref: overlayRef, role: 'dialog', 'aria-modal': 'true', 'aria-label': '语音通话', tabIndex: -1 },
          h('div', { className: 'wvc-phone wvc-phone--call' }, body)
        );
      }
      return h(React.Fragment, null, h('style', null, CSS), portal && typeof document !== 'undefined' && document.body ? createPortal(portal, document.body) : portal);
    }

    const PERSONA_FIELDS = [
      { key: 'prompt', label: '人设提示词', placeholder: '写下你希望 TA 在通话里保持的身份、性格与说话方式。' },
    ];

    const GITHUB_MARK = 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12';
    function GitHubMark({ size }) { return h('svg', { viewBox: '0 0 24 24', width: size || 16, height: size || 16, fill: 'currentColor', 'aria-hidden': 'true' }, h('path', { d: GITHUB_MARK })); }
    let updateInfoPromise = null; let updateInfoAt = 0;
    function loadUpdateInfo(force) {
      if (!force && updateInfoPromise && Date.now() - updateInfoAt < 300000) return updateInfoPromise;
      updateInfoAt = Date.now();
      updateInfoPromise = api('update.check').then(result => result || { current: '0.1.0', updateAvailable: false }).catch(error => ({ current: '0.1.0', updateAvailable: false, updatable: false, reason: error && error.message || String(error) }));
      return updateInfoPromise;
    }
    function VersionStatus({ compact }) {
      const [info, setInfo] = useState(null); const [busy, setBusy] = useState(false); const [note, setNote] = useState('');
      useEffect(() => { let cancelled = false; loadUpdateInfo(false).then(value => { if (!cancelled) setInfo(value); }); return () => { cancelled = true; }; }, []);
      async function runUpdate(event) {
        if (event) { try { event.preventDefault(); event.stopPropagation(); } catch {} }
        if (busy || !info || !info.updateAvailable) return;
        setBusy(true); setNote('');
        try { const result = await api('update.apply', { version: info.latest }); updateInfoAt = 0; setInfo(Object.assign({}, info, { current: result.version || info.latest, latest: result.version || info.latest, updateAvailable: false })); setNote('已触发 DSH 更新，插件会自动重新加载'); }
        catch (error) { setNote(error && error.message || String(error)); }
        finally { setBusy(false); }
      }
      const current = info && info.current || '0.1.0';
      if (compact) {
        return h(React.Fragment, null,
          h('small', { className: 'wvc-nav-version' }, current),
          info && info.updateAvailable ? h('span', { className: 'wvc-nav-update', role: 'button', tabIndex: 0, title: info.updatable ? ('通过 DSH 更新到 ' + info.latest) : (info.reason || '有可用更新'), onClick: runUpdate, onKeyDown: event => { if (event.key === 'Enter' || event.key === ' ') runUpdate(event); } }, busy ? '更新中…' : '可更新') : null,
          note ? h('small', { className: 'wvc-nav-version', title: note }, '更新提示') : null
        );
      }
      return h('div', { className: 'wvc-version-row' },
        h('div', { className: 'wvc-version-main' },
          h('span', null, '当前版本'), h('strong', null, current),
          info && info.updateAvailable ? h('span', { className: 'wvc-update-pill' }, '可更新 → ' + info.latest) : null,
          note ? h('span', null, note) : null
        ),
        info && info.updateAvailable ? h('button', { type: 'button', className: 'wvc-btn wvc-btn--small wvc-btn--primary', disabled: busy, onClick: runUpdate }, busy ? '更新中…' : (info.updatable ? '可更新' : '可更新（需市场安装）')) : (info && info.reason && !info.updateAvailable ? h('span', { className: 'wvc-muted', style: { fontSize: 12 } }, info.reason) : null)
      );
    }
    function NavLabel() { return h('span', { className: 'wvc-nav-label' }, h('span', null, '鲸语来电'), h(VersionStatus, { compact: true })); }
    function computeNotificationMutes({ enabled, whaleIds, currentMuted, managed }) {
      const current = Array.isArray(currentMuted) ? currentMuted.filter(id => typeof id === 'string' && id) : [];
      const previousManaged = Array.isArray(managed) ? managed.filter(id => typeof id === 'string' && id) : [];
      const base = current.filter(id => previousManaged.indexOf(id) === -1);
      if (!enabled) return { next: base.slice(0, 200), managed: [] };
      const wanted = Array.from(new Set((Array.isArray(whaleIds) ? whaleIds : []).filter(id => typeof id === 'string' && id))).slice(0, 200);
      const added = wanted.filter(id => base.indexOf(id) === -1);
      const next = Array.from(new Set(base.concat(added))).slice(0, 200);
      return { next, managed: added };
    }
    function NotificationGuard({ sessions }) {
      const [enabled, setEnabled] = useState(true);
      const subscribe = useCallback(listener => sessions.list.subscribe(listener), [sessions]);
      const getSnapshot = useCallback(() => sessions.list.getSnapshot(), [sessions]);
      const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
      useEffect(() => {
        let cancelled = false;
        api('bootstrap', { includeSessions: false }).then(value => { if (!cancelled) setEnabled(!(value && value.settings && value.settings.interceptNotifications === false)); }).catch(() => {});
        const onSaved = event => { try { const next = event && event.detail && event.detail.settings && event.detail.settings.interceptNotifications; if (typeof next === 'boolean') setEnabled(next); } catch {} };
        window.addEventListener('wvc-settings-saved', onSaved);
        return () => { cancelled = true; window.removeEventListener('wvc-settings-saved', onSaved); };
      }, []);
      const whaleKey = useMemo(() => {
        try { const snap = snapshot || {}; const byId = snap.byId || {}; return Object.values(byId).filter(item => item && item.projectionValues && item.projectionValues.agentPreset === 'whale-voice-call').map(item => item.id).filter(Boolean).sort().join(','); } catch { return ''; }
      }, [snapshot]);
      useEffect(() => {
        let stopped = false; const managedKey = 'whaleVoiceCall.notifyManaged';
        const readManaged = () => { try { const raw = JSON.parse(localStorage.getItem(managedKey) || '[]'); return Array.isArray(raw) ? raw.filter(id => typeof id === 'string') : []; } catch { return []; } };
        const writeManaged = list => { try { if (list && list.length) localStorage.setItem(managedKey, JSON.stringify(list)); else localStorage.removeItem(managedKey); } catch {} };
        const sync = () => {
          if (stopped) return; const bridge = window.__dshNotifyMe; if (!bridge || typeof bridge.setConfig !== 'function') return;
          let current = []; try { const config = bridge.config || {}; current = Array.isArray(config.mutedSessions) ? config.mutedSessions : []; } catch { return; }
          const managed = readManaged(); const whaleIds = whaleKey ? whaleKey.split(',') : [];
          const calc = computeNotificationMutes({ enabled, whaleIds, currentMuted: current, managed });
          const changed = calc.next.length !== current.length || calc.next.some((id, index) => id !== current[index]);
          const managedChanged = calc.managed.length !== managed.length || calc.managed.some((id, index) => id !== managed[index]);
          if (changed) { try { bridge.setConfig({ mutedSessions: calc.next }); } catch {} }
          if (managedChanged) writeManaged(calc.managed);
        };
        sync();
        const timer = setInterval(sync, 1200);
        const onFocus = () => sync(); window.addEventListener('focus', onFocus); document.addEventListener('visibilitychange', onFocus);
        return () => { stopped = true; clearInterval(timer); window.removeEventListener('focus', onFocus); document.removeEventListener('visibilitychange', onFocus); };
      }, [enabled, whaleKey]);
      return null;
    }

    function phoneAccessLink(phoneAccess) {
      if (!phoneAccess) return '';
      const httpsUrl = phoneAccess.httpsUrl ? String(phoneAccess.httpsUrl) : '';
      const lanUrl = phoneAccess.lanUrl ? String(phoneAccess.lanUrl) : '';
      return httpsUrl || lanUrl;
    }
    async function copyTextToClipboard(text, environment) {
      const target = environment || (typeof window !== 'undefined' ? window : globalThis);
      let copied = false;
      try {
        const navigatorObject = target && target.navigator;
        if (navigatorObject && navigatorObject.clipboard && typeof navigatorObject.clipboard.writeText === 'function') { await navigatorObject.clipboard.writeText(text); copied = true; }
      } catch {}
      if (copied) return true;
      try {
        const documentObject = target && target.document;
        if (!documentObject || !documentObject.body || typeof documentObject.createElement !== 'function') return false;
        const area = documentObject.createElement('textarea');
        area.value = text; if (typeof area.setAttribute === 'function') area.setAttribute('readonly', '');
        if (area.style) { area.style.position = 'fixed'; area.style.top = '-1000px'; area.style.opacity = '0'; }
        documentObject.body.appendChild(area);
        if (typeof area.select === 'function') area.select();
        if (typeof area.setSelectionRange === 'function') area.setSelectionRange(0, text.length);
        copied = typeof documentObject.execCommand === 'function' ? documentObject.execCommand('copy') : false;
        documentObject.body.removeChild(area);
      } catch {}
      return Boolean(copied);
    }
    function SettingsPage() {
      const [boot, setBoot] = useState(null); const [sessions, setSessions] = useState([]); const [draft, setDraft] = useState(null);
      const [loading, setLoading] = useState(true); const [loadError, setLoadError] = useState(''); const [tab, setTab] = useState('call');
      const [notice, setNotice] = useState(''); const [saveError, setSaveError] = useState(''); const [saving, setSaving] = useState(false); const [refreshing, setRefreshing] = useState(false); const [cardBusy, setCardBusy] = useState(false);
      const [memLoaded, setMemLoaded] = useState(false); const [memLoading, setMemLoading] = useState(false); const [memSaving, setMemSaving] = useState(false); const [memPath, setMemPath] = useState(''); const [memContent, setMemContent] = useState(''); const [memHash, setMemHash] = useState(''); const [memExists, setMemExists] = useState(false); const [memAutoCount, setMemAutoCount] = useState(0);
      const [deploying, setDeploying] = useState(false); const [deployAttempted, setDeployAttempted] = useState(false); const [deployError, setDeployError] = useState(''); const [phoneInstalling, setPhoneInstalling] = useState(false); const [phoneDialogOpen, setPhoneDialogOpen] = useState(false);
      const [resetMemoryOpen, setResetMemoryOpen] = useState(false); const [resettingMemory, setResettingMemory] = useState(false);
      const [ttsReasonOpen, setTtsReasonOpen] = useState(false); const [ttsRecheckNote, setTtsRecheckNote] = useState(''); const [personaRestoring, setPersonaRestoring] = useState(false);
      const [workspacesOpen, setWorkspacesOpen] = useState(false); const [workspaces, setWorkspaces] = useState([]); const [workspacesLoading, setWorkspacesLoading] = useState(false); const [workspacesError, setWorkspacesError] = useState('');
      const [pendingWorkspace, setPendingWorkspace] = useState(null); const [creatingWhale, setCreatingWhale] = useState(false); const [createWhaleError, setCreateWhaleError] = useState('');
      const previewAudioRef = useRef(null);
      const [styleSamples, setStyleSamples] = useState(null); const [styleSamplesError, setStyleSamplesError] = useState(''); const [styleSamplesLoading, setStyleSamplesLoading] = useState(false);
      const [deleteTarget, setDeleteTarget] = useState(''); const [deleting, setDeleting] = useState(false); const [cardIndex, setCardIndex] = useState(0);
      const cardsTrackRef = useRef(null);
      const cardCount = boot && Array.isArray(boot.cards) ? boot.cards.length : 0;
      const liveSpeechPhase = deploymentPhase(boot && boot.speech);
      const liveSpeechBusy = DEPLOY_BUSY_PHASES.includes(liveSpeechPhase);
      const liveSpeechReady = Boolean(boot && boot.speech && boot.speech.ready);
      const liveTtsReady = Boolean(boot && boot.tts && boot.tts.ready);
      const phoneAccess = boot && boot.phoneAccess ? boot.phoneAccess : null; const phoneAccessReady = Boolean(phoneAccess && phoneAccess.installed);
      const noticeTimer = useRef(null);
      useEffect(() => () => clearTimeout(noticeTimer.current), []);
      useEffect(() => () => { try { if (previewAudioRef.current) previewAudioRef.current.pause(); } catch {} }, []);
      function flash(message) { setNotice(message); clearTimeout(noticeTimer.current); noticeTimer.current = setTimeout(() => setNotice(''), 3500); }
      function previewHangupSound() {
        try {
          const name = draft && draft.hangupSound === 'glass' ? 'glass' : 'wood';
          if (previewAudioRef.current) { try { previewAudioRef.current.pause(); } catch {} }
          const audio = new Audio(hangupSoundUrl(name)); audio.preload = 'auto'; previewAudioRef.current = audio;
          const play = audio.play(); if (play && typeof play.catch === 'function') play.catch(() => {});
        } catch {}
      }
      async function loadEverything() {
        setLoading(true); setLoadError(''); setNotice(''); setSaveError(''); setDeployError(''); setDeployAttempted(false); setDeploying(false); setTtsReasonOpen(false); setWorkspacesOpen(false); setPendingWorkspace(null); setCreateWhaleError('');
        try {
          const results = await Promise.all([api('bootstrap', { includeSessions: false }), api('sessions.list')]); const value = results[0]; const listed = results[1];
          setBoot(Object.assign({}, value, { lastSessionsRefreshAt: sessionListRefreshedAt(listed) || value.lastSessionsRefreshAt || 0 }));
          setSessions(sessionListItems(listed)); setDraft(cloneSettings(value.settings)); setMemPath(value.settings.memoryPath); setMemLoaded(false);
        }
        catch (error) { setLoadError(error && error.message || String(error)); } finally { setLoading(false); }
      }
      useEffect(() => { loadEverything(); }, []);
      useEffect(() => { if (tab === 'memory' && boot && !memLoaded && !memLoading) loadMemory(memPath || boot.settings.memoryPath); }, [tab, boot]);
      useEffect(() => {
        if (tab !== 'cards' || styleSamples || styleSamplesLoading || styleSamplesError) return;
        setStyleSamplesLoading(true);
        api('cards.preview').then(result => setStyleSamples(result && Array.isArray(result.styles) ? result.styles : []))
          .catch(error => setStyleSamplesError(error && error.message || String(error)))
          .finally(() => setStyleSamplesLoading(false));
      }, [tab, styleSamples, styleSamplesLoading, styleSamplesError]);
      useEffect(() => {
        if (tab !== 'cards') return undefined;
        const timer = setTimeout(() => { const node = cardsTrackRef.current; if (!node) return; node.scrollLeft = node.scrollWidth; setCardIndex(Math.max(0, cardCount - 1)); }, 40);
        return () => clearTimeout(timer);
      }, [tab, cardCount]);
      useEffect(() => {
        if (!deploying && !liveSpeechBusy) return undefined;
        let cancelled = false; let timer = null; let quietAttempts = 0;
        async function pollDeploy() {
          try {
            const status = await api('deploy.status'); if (cancelled) return;
            setBoot(previous => previous ? Object.assign({}, previous, { speech: status.speech || previous.speech, tts: status.tts || previous.tts }) : previous);
            setDeployError('');
            const phase = status.speech && deploymentPhase(status.speech);
            if (status.speech && status.speech.ready) { setDeploying(false); setDeployAttempted(false); flash('本地语音模型已就绪'); return; }
            if (['failed', 'cancelled', 'unavailable', 'missing'].includes(phase)) { setDeploying(false); return; }
            if (phase === 'unprepared') { quietAttempts++; if (quietAttempts >= 6) { setDeployError('部署没有开始，可能 DSH 的语音输入组件没有响应，请重试。'); setDeploying(false); return; } }
            else quietAttempts = 0;
          } catch (error) { if (!cancelled) { setDeployError(error && error.message || '读取部署进度失败'); setDeploying(false); return; } }
          if (!cancelled) timer = setTimeout(pollDeploy, 450);
        }
        timer = setTimeout(pollDeploy, 450);
        return () => { cancelled = true; clearTimeout(timer); };
      }, [deploying, liveSpeechPhase]);
      useEffect(() => { if (liveTtsReady) { setTtsReasonOpen(false); setTtsRecheckNote(''); } }, [liveTtsReady]);
      function patchDraft(patch) { setDraft(value => value ? Object.assign({}, value, patch) : value); }
      function patchLive2d(patch) { setDraft(value => value ? Object.assign({}, value, { live2d: Object.assign({}, value.live2d || {}, patch) }) : value); }
      function patchPersona(key, value) { setDraft(current => current ? Object.assign({}, current, { persona: Object.assign({}, current.persona, { [key]: value }) }) : current); }
      function applySettingsResult(result) {
        setBoot(previous => previous ? Object.assign({}, previous, { settings: result.settings, live2d: result.live2d || previous.live2d, memory: result.memory || previous.memory, speech: result.speech || previous.speech, tts: result.tts || previous.tts, activeCall: result.activeCall === undefined ? previous.activeCall : result.activeCall, personaUndoAvailable: typeof result.personaUndoAvailable === 'boolean' ? result.personaUndoAvailable : previous.personaUndoAvailable, defaultPersonaPrompt: typeof result.defaultPersonaPrompt === 'string' ? result.defaultPersonaPrompt : previous.defaultPersonaPrompt, cards: Array.isArray(result.cards) ? result.cards : previous.cards, lastSessionsRefreshAt: result.lastSessionsRefreshAt || previous.lastSessionsRefreshAt }) : previous);
        setDraft(cloneSettings(result.settings));
        if (result.selectedSession) setSessions(list => { const exists = list.some(item => item.id === result.selectedSession.id); return exists ? list.map(item => item.id === result.selectedSession.id ? Object.assign({}, item, result.selectedSession) : item) : [result.selectedSession].concat(list); });
      }
      async function saveSettings(patch, message) {
        if (saving) return; setSaving(true); setSaveError('');
        try { const result = await api('settings.save', patch); applySettingsResult(result); try { window.dispatchEvent(new CustomEvent('wvc-settings-saved', { detail: { settings: result.settings } })); } catch {} flash(message || '设置已保存'); }
        catch (error) { setNotice(''); setSaveError(error && error.message || String(error)); } finally { setSaving(false); }
      }
      async function refreshSessions() { setRefreshing(true); setSaveError(''); try { const listed = await api('sessions.list'); setSessions(sessionListItems(listed)); const refreshedAt = sessionListRefreshedAt(listed); if (refreshedAt) setBoot(previous => previous ? Object.assign({}, previous, { lastSessionsRefreshAt: refreshedAt }) : previous); } catch (error) { setSaveError(error && error.message || String(error)); } finally { setRefreshing(false); } }
      async function openNewSession() {
        if (creatingWhale) return;
        setWorkspacesOpen(true); setPendingWorkspace(null); setWorkspacesError(''); setCreateWhaleError(''); setWorkspacesLoading(true);
        try { const result = await api('workspaces.list'); setWorkspaces(result && Array.isArray(result.items) ? result.items : []); }
        catch (error) { setWorkspacesError(error && error.message || String(error)); }
        finally { setWorkspacesLoading(false); }
      }
      function closeNewSession() {
        if (creatingWhale) return;
        setWorkspacesOpen(false); setPendingWorkspace(null); setCreateWhaleError(''); setWorkspacesError('');
      }
      function chooseWorkspace(workspace) { setPendingWorkspace(workspace); setCreateWhaleError(''); }
      async function confirmCreateWhale() {
        if (creatingWhale || !pendingWorkspace) return;
        setCreatingWhale(true); setCreateWhaleError(''); setSaveError('');
        try {
          const result = await api('sessions.createWhale', { workspaceId: pendingWorkspace.id });
          applySettingsResult(result);
          setWorkspacesOpen(false); setPendingWorkspace(null);
          await refreshSessions();
          if (result.warning) setNotice(result.warning);
          else flash(result.promptAccepted ? '已新建鲸语来电会话并发送 Hi' : '已新建鲸语来电会话');
        } catch (error) { setCreateWhaleError(error && error.message || String(error)); }
        finally { setCreatingWhale(false); }
      }
      async function startDeploy() {
        if (deploying) return;
        setDeployError(''); setSaveError(''); setDeployAttempted(true); setDeploying(true);
        try {
          const result = await api('deploy.start');
          setBoot(previous => previous ? Object.assign({}, previous, { speech: result.speech || previous.speech, tts: result.tts || previous.tts }) : previous);
          if (result.alreadyReady || (result.speech && result.speech.ready)) { setDeploying(false); setDeployAttempted(false); flash('本地语音模型已就绪'); }
        } catch (error) { setDeploying(false); setDeployError(error && error.message || '无法启动本地语音模型部署'); }
      }
      async function installPhoneAccess() {
        if (phoneInstalling) return; setPhoneInstalling(true); setNotice(''); setSaveError('');
        try {
          const result = await api('phoneAccess.install');
          if (result && result.fallbackUrl) { try { window.open(result.fallbackUrl, '_blank', 'noopener,noreferrer'); } catch {} flash('已打开 dsh-pocket 最新版下载页'); return; }
          setBoot(previous => previous ? Object.assign({}, previous, { phoneAccess: result }) : previous);
          flash(result && result.restartRequired ? 'dsh-pocket 已下载，重启 DSH 后生效' : 'dsh-pocket 已下载，手机访问已就绪');
        } catch (error) { setSaveError('下载 dsh-pocket 失败：' + (error && error.message || String(error))); }
        finally { setPhoneInstalling(false); }
      }
      async function copyPhoneAccessLink() {
        const httpsUrl = phoneAccess && phoneAccess.httpsUrl ? String(phoneAccess.httpsUrl) : '';
        const link = phoneAccessLink(phoneAccess);
        if (!link) { setPhoneDialogOpen(true); flash('手机 HTTPS 入口还在准备，请稍后再试'); return; }
        const copied = await copyTextToClipboard(link);
        if (copied) flash(httpsUrl ? '已复制手机访问 HTTPS 链接' : '已复制 dsh-pocket 局域网链接（HTTP 入口，网页开麦请改用 HTTPS）');
        else { setPhoneDialogOpen(true); flash('复制失败，请手动复制下面的手机访问链接'); }
      }
      async function toggleTtsReason() {
        if (ttsReasonOpen) { setTtsReasonOpen(false); setTtsRecheckNote(''); return; }
        setTtsReasonOpen(true); setTtsRecheckNote('');
        try { const status = await api('deploy.status'); setBoot(previous => previous ? Object.assign({}, previous, { speech: status.speech || previous.speech, tts: status.tts || previous.tts }) : previous); } catch {}
      }
      async function recheckCloud() {
        setTtsRecheckNote('');
        try {
          const status = await api('deploy.status');
          setBoot(previous => previous ? Object.assign({}, previous, { speech: status.speech || previous.speech, tts: status.tts || previous.tts }) : previous);
          if (status.tts && status.tts.ready) { setTtsReasonOpen(false); flash('DeepSeek 云端合成已就绪'); }
          else setTtsRecheckNote('已重新检查，仍未检测到可用的 DeepSeek 云端凭据。');
        } catch (error) { setTtsRecheckNote('重新检查失败：' + (error && error.message || String(error))); }
      }
      function restoreDefaultPersona() {
        if (saving || personaRestoring) return;
        const prompt = typeof boot.defaultPersonaPrompt === 'string' ? boot.defaultPersonaPrompt : '';
        setDraft(current => current ? Object.assign({}, current, { persona: Object.assign({}, current.persona, { prompt, colloquial: true }) }) : current);
        flash('已填入默认人设，点“保存人设”后生效');
      }
      async function restorePreviousPersona() {
        if (saving || personaRestoring || !boot.personaUndoAvailable) return;
        setPersonaRestoring(true); setSaveError('');
        try {
          const result = await api('persona.restorePrevious');
          setDraft(current => current ? Object.assign({}, current, { persona: Object.assign({}, current.persona, { prompt: result.prompt || '' }) }) : current);
          setBoot(previous => previous ? Object.assign({}, previous, { personaUndoAvailable: false }) : previous);
          flash('已填入上一版人设，点“保存人设”后生效');
        } catch (error) { setSaveError(error && error.message || String(error)); } finally { setPersonaRestoring(false); }
      }
      async function loadMemory(pathValue) { setMemLoading(true); setSaveError(''); try { const result = await api('memory.read', { path: pathValue || undefined }); setMemPath(result.path); setMemContent(result.content); setMemHash(result.baseHash); setMemExists(Boolean(result.exists)); setMemAutoCount(result.autoEntries || 0); setMemLoaded(true); } catch (error) { setSaveError(error && error.message || String(error)); setMemLoaded(true); } finally { setMemLoading(false); } }
      async function saveMemory() { if (memSaving) return; setMemSaving(true); setSaveError(''); try { const result = await api('memory.save', { path: memPath, content: memContent, baseHash: memHash }); setMemContent(result.content); setMemHash(result.baseHash); setMemPath(result.path); setMemExists(true); setMemAutoCount(result.autoEntries || 0); setBoot(previous => { if (!previous) return previous; const next = Object.assign({}, previous); next.settings = Object.assign({}, previous.settings, { memoryPath: result.path }); next.memory = Object.assign({}, previous.memory, { path: result.path, exists: true, bytes: new TextEncoder().encode(result.content).length, autoEntries: result.autoEntries || 0, undoAvailable: false }); return next; }); setDraft(current => current ? Object.assign({}, current, { memoryPath: result.path }) : current); flash('记忆已保存'); } catch (error) { if (error && error.code === 'MEMORY_CONFLICT' && error.extra) { setMemContent(error.extra.content || ''); setMemHash(error.extra.baseHash || ''); setMemPath(error.extra.path || memPath); setMemLoaded(true); } setNotice(''); setSaveError(error && error.message || String(error)); } finally { setMemSaving(false); } }
      async function undoMemory() { if (memSaving) return; setMemSaving(true); setSaveError(''); try { const result = await api('memory.undo'); setMemContent(result.content); setMemHash(result.baseHash); setMemPath(result.path); setMemAutoCount(result.autoEntries || 0); setBoot(previous => previous ? Object.assign({}, previous, { memory: Object.assign({}, previous.memory, { undoAvailable: false, autoEntries: result.autoEntries || 0, path: result.path }) }) : previous); flash('已撤销最近一次自动记忆更新'); } catch (error) { setSaveError(error && error.message || String(error)); } finally { setMemSaving(false); } }
      function openResetMemory() { if (memSaving || resettingMemory) return; setSaveError(''); setResetMemoryOpen(true); }
      function closeResetMemory() { if (resettingMemory) return; setResetMemoryOpen(false); }
      async function confirmResetMemory() {
        if (resettingMemory) return;
        setResettingMemory(true); setSaveError('');
        try {
          const result = await api('memory.reset', { path: memPath });
          setMemContent(result.content); setMemHash(result.baseHash); setMemPath(result.path); setMemExists(true); setMemAutoCount(result.autoEntries || 0);
          setBoot(previous => { if (!previous) return previous; const next = Object.assign({}, previous); next.settings = Object.assign({}, previous.settings, { memoryPath: result.path }); next.memory = Object.assign({}, previous.memory, { path: result.path, exists: true, bytes: new TextEncoder().encode(result.content).length, autoEntries: result.autoEntries || 0, undoAvailable: false }); return next; });
          setDraft(current => current ? Object.assign({}, current, { memoryPath: result.path }) : current);
          setResetMemoryOpen(false);
          flash('记忆已恢复默认');
        } catch (error) { setResetMemoryOpen(false); setSaveError(error && error.message || String(error)); }
        finally { setResettingMemory(false); }
      }
      async function generateTodayCard() { setCardBusy(true); setSaveError(''); try { await api('cards.generate', {}); const cards = await api('cards.list'); setBoot(previous => previous ? Object.assign({}, previous, { cards }) : previous); flash('今日卡片已生成'); } catch (error) { setNotice(''); setSaveError(error && error.message || String(error)); } finally { setCardBusy(false); } }
      function selectCardStyle(styleId) { setDraft(current => current ? Object.assign({}, current, { cards: Object.assign({}, current.cards, { style: styleId }) }) : current); }
      function retryStyleSamples() { setStyleSamplesError(''); }
      function syncCardIndex() {
        const node = cardsTrackRef.current; if (!node) return;
        const slides = Array.from(node.querySelectorAll('.wvc-card-slide')); if (!slides.length) { setCardIndex(0); return; }
        let best = 0, bestDist = Infinity;
        slides.forEach((slide, index) => { const dist = Math.abs(slide.offsetLeft - node.scrollLeft); if (dist < bestDist) { bestDist = dist; best = index; } });
        setCardIndex(best);
      }
      function scrollCards(direction) {
        const node = cardsTrackRef.current; if (!node) return;
        const width = node.clientWidth || 320;
        try { node.scrollBy({ left: direction * width, behavior: 'smooth' }); } catch { node.scrollLeft += direction * width; }
      }
      async function confirmDeleteCard() {
        if (deleting || !deleteTarget) return;
        setDeleting(true); setSaveError('');
        const date = deleteTarget;
        try { const result = await api('cards.delete', { date }); setBoot(previous => previous ? Object.assign({}, previous, { cards: Array.isArray(result.cards) ? result.cards : (previous.cards || []).filter(card => card.date !== date) }) : previous); setDeleteTarget(''); flash('卡片已删除'); }
        catch (error) { setDeleteTarget(''); setSaveError(error && error.message || String(error)); }
        finally { setDeleting(false); }
      }
      function changeTab(nextTab) { setSaveError(''); setNotice(''); setTab(nextTab); }
      if (loading) return h('div', { className: 'wvc-settings' }, h('style', null, CSS), h('div', { className: 'wvc-loading' }, Spinner(), '正在读取鲸语来电设置…'));
      if (loadError || !boot || !draft) return h('div', { className: 'wvc-settings' }, h('style', null, CSS), h('h2', { className: 'wvc-title' }, '鲸语来电'), h('div', { className: 'wvc-retry' }, h('div', { className: 'wvc-banner-error' }, '读取设置失败：' + (loadError || '未知错误')), h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', onClick: loadEverything }, '重试')));
      const speechReady = liveSpeechReady; const ttsReady = liveTtsReady;
      const speechBusyNow = deploying || liveSpeechBusy;
      const tabs = [['call', '通话与声音'], ['memory', '记忆'], ['persona', '人设'], ['cards', '卡片'], ['about', '关于']];
      function renderTabs() {
        return h('div', { className: 'wvc-tabs', role: 'tablist', 'aria-label': '鲸语来电设置' }, tabs.map(item => h('button', { key: item[0], type: 'button', role: 'tab', 'aria-selected': tab === item[0], className: 'wvc-tab' + (tab === item[0] ? ' wvc-tab--active' : ''), onClick: () => changeTab(item[0]) }, item[1])));
      }
      function renderCallTab() {
        const selectedMissing = draft.sessionId && !(sessions || []).some(item => item.id === draft.sessionId);
        const live2dDraft = draft.live2d || { enabled: true, mobileEnabled: true };
        const live2dStatus = boot.live2d || {};
        const live2dHint = live2dStatus.available
          ? '模型「大肥鱼」已就绪' + (live2dStatus.coreCached ? ' · Core 已缓存' : ' · Core 将在首次加载时获取')
          : '模型不可用：' + (live2dStatus.error || '仓库内模型文件缺失。');
        return h(React.Fragment, null,
          h('div', { className: 'wvc-save-reminder', role: 'note' }, '记得在最下方保存通话设置'),
          h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-section-head' }, h('div', null, h('h3', { className: 'wvc-section-title' }, '选择通话会话'), h('p', { className: 'wvc-hint' }, '你和 TA 的语音会以普通消息写入会话，通话模型沿用该会话所选模型。'))),
            h('div', { className: 'wvc-field' }, h('label', { className: 'wvc-label', htmlFor: 'wvc-session-select' }, '对话会话'),
              h('select', { id: 'wvc-session-select', className: 'wvc-select', value: draft.sessionId || '', onChange: event => patchDraft({ sessionId: event.target.value }) },
                h('option', { value: '' }, '— 请选择要通话的会话 —'),
                (sessions || []).map(item => h('option', { key: item.id, value: item.id }, (item.title || '未命名会话') + ' · ' + modelText(item.model) + (item.running ? ' · 运行中' : ''))),
                selectedMissing ? h('option', { value: draft.sessionId }, '（原会话已不在列表中）' + draft.sessionId) : null
              ),
              selectedMissing ? h('p', { className: 'wvc-hint' }, '当前保存的会话不在最新列表中，请重新选择一个会话后再保存。') : h('p', { className: 'wvc-hint' }, '模型请在所选会话中更换')
            ),
            h('div', { className: 'wvc-inline-actions' },
              h('button', { type: 'button', className: 'wvc-btn wvc-btn--small', onClick: openNewSession, disabled: creatingWhale }, '新建会话'),
              h('button', { type: 'button', className: 'wvc-btn wvc-btn--small', onClick: refreshSessions, disabled: refreshing }, refreshing ? '刷新中…' : '刷新会话列表'),
              h('span', { className: 'wvc-refresh-time' }, '最近刷新：' + formatRefreshTime(boot.lastSessionsRefreshAt)),
              selectedMissing ? h('span', { className: 'wvc-badge wvc-badge--bad' }, h('span', { className: 'wvc-badge__dot' }), '需要重新选择') : null
            )
          ),
          h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-section-head' }, h('div', null, h('h3', { className: 'wvc-section-title' }, '声音与语言'), h('p', { className: 'wvc-hint' }, '回答按提交字符计费，最终价格以 DeepSeek 官方账单为准。'))),
            h('div', { className: 'wvc-grid2' },
              h('div', { className: 'wvc-field' }, h('label', { className: 'wvc-label', htmlFor: 'wvc-language-select' }, '合成输出的语言'), h('select', { id: 'wvc-language-select', className: 'wvc-select', value: draft.language, onChange: event => patchDraft({ language: event.target.value }) }, (boot.languages || []).map(item => h('option', { key: item.code, value: item.code }, item.label + (item.code === 'auto' ? '' : ' · ' + item.native)))), h('p', { className: 'wvc-hint' }, '若单独选定其中一种语言，则AI仅能回答该限定语言。')),
              h('div', { className: 'wvc-field' }, h('label', { className: 'wvc-label', htmlFor: 'wvc-voice-select' }, 'TA 的声音'), h('select', { id: 'wvc-voice-select', className: 'wvc-select', value: draft.voice, onChange: event => patchDraft({ voice: event.target.value }) }, (boot.voices || []).map(item => h('option', { key: item.id, value: item.id }, item.label))), h('p', { className: 'wvc-hint' }, 'DeepSeek 合成目前提供两种音色'))
            ),
            h('div', { className: 'wvc-field', style: { marginTop: 14 } }, h('label', { className: 'wvc-label', htmlFor: 'wvc-nickname' }, 'TA 怎么称呼你'), h('input', { id: 'wvc-nickname', className: 'wvc-input', value: draft.nickname || '', maxLength: 40, onChange: event => patchDraft({ nickname: event.target.value }), placeholder: '留空时提示用“对方”' }), h('p', { className: 'wvc-hint' }, '用于沉默提示里对你的称呼；留空时提示写“对方”，TA 仍可从记忆里判断怎么叫你。'))
          ),
          h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-section-head' }, h('div', null, h('h3', { className: 'wvc-section-title' }, '通话能力'))),
            h('div', { className: 'wvc-row' }, h('div', { className: 'wvc-row-copy' }, h('div', { className: 'wvc-row-title' }, '允许联网搜索并打开结果网页'), h('div', { className: 'wvc-row-desc' }, '通话里只允许联网搜索和打开结果网页。文件读写、终端、桌面控制、浏览器操作、子代理与其他插件工具始终禁止，不能在这里打开；高级技术细节见插件说明。')), h('button', { type: 'button', role: 'switch', className: 'wvc-switch', 'aria-checked': Boolean(draft.allowSearch), 'aria-label': '允许联网搜索并打开结果网页', onClick: () => patchDraft({ allowSearch: !draft.allowSearch }) })),
            h('div', { className: 'wvc-row' }, h('div', { className: 'wvc-row-copy' }, h('div', { className: 'wvc-row-title' }, '通话中隐藏说话内容'), h('div', { className: 'wvc-row-desc' }, '开启后通话时不显示任何对话文字，只保留角色、声音与按钮，更接近真实聊天；记录仍会写入会话。默认关闭。')), h('button', { type: 'button', role: 'switch', className: 'wvc-switch', 'aria-checked': Boolean(draft.hideTranscriptInCall), 'aria-label': '通话中隐藏说话内容', onClick: () => patchDraft({ hideTranscriptInCall: !draft.hideTranscriptInCall }) })),
            h('div', { className: 'wvc-row' }, h('div', { className: 'wvc-row-copy' }, h('div', { className: 'wvc-row-title' }, '拦截其它插件的弹窗提醒'), h('div', { className: 'wvc-row-desc' }, '仅拦截会话模式为鲸语来电的会话通知，支持拦截插件：dsh-notify-me')), h('button', { type: 'button', role: 'switch', className: 'wvc-switch', 'aria-checked': draft.interceptNotifications !== false, 'aria-label': '拦截其它插件的弹窗提醒', onClick: () => patchDraft({ interceptNotifications: draft.interceptNotifications === false }) })),
            h('div', { className: 'wvc-row' }, h('div', { className: 'wvc-row-copy' }, h('div', { className: 'wvc-row-title' }, '挂断音'), h('div', { className: 'wvc-row-desc' }, '默认「暖木轻扣」；也可以换成「玻璃风铃」。保存后挂断电话时播放。')), h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' } }, h('select', { className: 'wvc-select', style: { width: 174, flex: '0 0 auto' }, 'aria-label': '挂断音', value: draft.hangupSound || 'wood', onChange: event => patchDraft({ hangupSound: event.target.value }) }, HANGUP_SOUND_OPTIONS.map(item => h('option', { key: item.id, value: item.id }, item.label))), h('button', { type: 'button', className: 'wvc-btn wvc-btn--small', onClick: previewHangupSound }, '试听'))),
            h('div', { className: 'wvc-row' }, h('div', { className: 'wvc-row-copy' }, h('div', { className: 'wvc-row-title' }, '默认说话方式'), h('div', { className: 'wvc-row-desc' }, '自动免提会等你说完后自动提交；点按说话则每句由你点按开始和结束。通话界面里随时可以切换。')), h('select', { className: 'wvc-select', style: { width: 142, flex: '0 0 auto' }, 'aria-label': '默认说话方式', value: draft.callMode, onChange: event => patchDraft({ callMode: event.target.value }) }, h('option', { value: 'auto' }, '自动免提'), h('option', { value: 'tap' }, '点按说话'))),
            h('div', { className: 'wvc-row' }, h('div', { className: 'wvc-row-copy' }, h('div', { className: 'wvc-row-title' }, '思考档位固定为关闭（off）'), h('div', { className: 'wvc-row-desc' }, '鲸语来电模式下，模型始终以 off 档运行，降低回应延迟并减少通用助手口吻。若在模型菜单里改档，宿主会立即改回 off；当前所选模型需支持 off（DeepSeek 账号与官方路由支持）。')), h('span', { className: 'wvc-badge' }, '固定 off'))
          ),
          h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-section-head' }, h('div', null, h('h3', { className: 'wvc-section-title' }, 'Live2D 角色'), h('p', { className: 'wvc-hint' }, '在通话里显示大肥鱼；模型随插件附带，Live2D Core 不随插件分发。'))),
            h('div', { className: 'wvc-row' }, h('div', { className: 'wvc-row-copy' }, h('div', { className: 'wvc-row-title' }, '启用 Live2D 动画'), h('div', { className: 'wvc-row-desc' }, '关闭或加载失败时显示静态立绘，不影响通话。桌面使用 2048 档纹理缓存。')), h('button', { type: 'button', role: 'switch', className: 'wvc-switch', 'aria-checked': live2dDraft.enabled !== false, 'aria-label': '启用 Live2D 动画', onClick: () => patchLive2d({ enabled: !(live2dDraft.enabled !== false) }) })),
            h('div', { className: 'wvc-row' }, h('div', { className: 'wvc-row-copy' }, h('div', { className: 'wvc-row-title' }, '手机上允许 Live2D'), h('div', { className: 'wvc-row-desc' }, '手机默认加载 Live2D；加载前会先检测 WebGL2 与纹理上限，不满足时自动回退静态立绘。手机使用 1024 档纹理缓存。')), h('button', { type: 'button', role: 'switch', className: 'wvc-switch', 'aria-checked': Boolean(live2dDraft.mobileEnabled), 'aria-label': '手机上允许 Live2D', onClick: () => patchLive2d({ mobileEnabled: !live2dDraft.mobileEnabled }) })),
            h('p', { className: 'wvc-hint', style: { marginTop: 12, color: live2dStatus.available ? undefined : 'var(--dsw-alias-state-error-primary)' } }, live2dHint),
          ),
          h('div', { className: 'wvc-inline-actions' }, h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', disabled: saving || selectedMissing, onClick: () => saveSettings({ sessionId: draft.sessionId, language: draft.language, voice: draft.voice, allowSearch: draft.allowSearch, callMode: draft.callMode, nickname: draft.nickname || '', hideTranscriptInCall: Boolean(draft.hideTranscriptInCall), hangupSound: draft.hangupSound || 'wood', interceptNotifications: draft.interceptNotifications !== false, live2d: live2dDraft }, '通话设置已保存') }, saving ? '保存中…' : '保存通话设置'))
        );
      }

      function renderMemoryTab() {
        return h(React.Fragment, null,
          h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-section-head' }, h('div', null, h('h3', { className: 'wvc-section-title' }, '记忆文件'), h('p', { className: 'wvc-hint' }, '可以选任意本机 .md / .markdown / .txt 文件'))),
            h('div', { className: 'wvc-field' }, h('label', { className: 'wvc-label', htmlFor: 'wvc-memory-path' }, '文件路径'), h('input', { id: 'wvc-memory-path', className: 'wvc-input', value: memPath, onChange: event => setMemPath(event.target.value), placeholder: '例如 C:\\Users\\你\\Documents\\记忆.md' }), h('div', { className: 'wvc-inline-actions' }, h('button', { type: 'button', className: 'wvc-btn wvc-btn--small', onClick: () => loadMemory(memPath), disabled: memLoading }, memLoading ? '读取中…' : '读取文件'), h('span', { className: 'wvc-muted' }, memLoaded ? (memExists ? '文件已存在' : '新文件：保存后创建') : '切换到这里时会自动读取')))
          ),
          !memLoaded ? h('div', { className: 'wvc-section' }, h('div', { className: 'wvc-loading' }, Spinner(), '正在读取记忆文件…')) : h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-section-head' }, h('div', null, h('h3', { className: 'wvc-section-title' }, '编辑记忆'), h('p', { className: 'wvc-hint' }, '自动记忆区 ' + memAutoCount + ' 条。如果文件在你编辑时被自动更新或被别处修改，保存会提示冲突并载入最新内容。')), (boot.memory && boot.memory.undoAvailable) ? h('button', { type: 'button', className: 'wvc-btn wvc-btn--small wvc-btn--ghost', onClick: undoMemory, disabled: memSaving }, '撤销最近自动更新') : null),
            h('textarea', { className: 'wvc-textarea wvc-textarea--memory', 'aria-label': '记忆文件内容', value: memContent, onChange: event => setMemContent(event.target.value), spellCheck: false }),
            h('div', { className: 'wvc-inline-actions' }, h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', onClick: saveMemory, disabled: memSaving || memLoading }, memSaving ? '保存中…' : '保存记忆'), h('button', { type: 'button', className: 'wvc-btn wvc-btn--ghost', onClick: () => loadMemory(memPath), disabled: memLoading || memSaving }, '重新载入'), h('button', { type: 'button', className: 'wvc-btn wvc-btn--ghost', onClick: openResetMemory, disabled: memLoading || memSaving || resettingMemory }, '恢复默认'))
          )
        );
      }
      function renderPersonaTab() {
        return h(React.Fragment, null,
          h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-section-head' }, h('div', null, h('h3', { className: 'wvc-section-title' }, '只给 TA 的人设'))),
            h('div', { className: 'wvc-row', style: { marginBottom: 14 } }, h('div', { className: 'wvc-row-copy' }, h('div', { className: 'wvc-row-title' }, '像人类一样说口语化的短句'), h('div', { className: 'wvc-row-desc' }, '开启后，TA 会用更像真人的口语短句和你聊天，文字与通话都生效；随“保存人设”一起保存。')), h('button', { type: 'button', role: 'switch', className: 'wvc-switch', 'aria-checked': draft.persona.colloquial !== false, 'aria-label': '像人类一样说口语化的短句', onClick: () => patchPersona('colloquial', draft.persona.colloquial === false) })),
            PERSONA_FIELDS.map(field => h('div', { key: field.key, className: 'wvc-field' }, h('label', { className: 'wvc-label', htmlFor: 'wvc-persona-' + field.key }, field.label), h('textarea', { id: 'wvc-persona-' + field.key, className: 'wvc-textarea wvc-textarea--persona', value: draft.persona[field.key] || '', onChange: event => patchPersona(field.key, event.target.value), placeholder: field.placeholder, spellCheck: false })))
          ),
          h('div', { className: 'wvc-inline-actions' },
            h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', disabled: saving || personaRestoring, onClick: () => saveSettings({ persona: draft.persona }, '人设已保存，将在下一次通话生效') }, saving ? '保存中…' : '保存人设'),
            h('button', { type: 'button', className: 'wvc-btn', disabled: saving || personaRestoring, onClick: restoreDefaultPersona, title: '把默认人设填入编辑框，保存后才生效' }, '恢复默认'),
            h('button', { type: 'button', className: 'wvc-btn', disabled: saving || personaRestoring || !boot.personaUndoAvailable, onClick: restorePreviousPersona, title: boot.personaUndoAvailable ? '把上一版保存的人设填入编辑框；本次填入后按钮会置灰，保存后才生效' : '没有可恢复的上一版，或本次恢复已经用过了' }, '恢复修改')
          )
        );
      }
      function renderDeployPanel() {
        const speech = boot.speech || {};
        const prep = speech.preparation && typeof speech.preparation === 'object' ? speech.preparation : { phase: deploymentPhase(speech), steps: [] };
        const phase = prep.phase || deploymentPhase(speech);
        const steps = Array.isArray(prep.steps) ? prep.steps : [];
        const progress = deploymentProgress(prep);
        const percent = progress === null ? null : Math.round(Math.max(0, Math.min(1, progress)) * 100);
        const busy = deploying || DEPLOY_BUSY_PHASES.includes(phase);
        const failed = phase === 'failed' || Boolean(deployError);
        const inactive = !busy && ['unprepared', 'cancelled', 'unavailable', 'missing'].includes(phase) && (phase !== 'unprepared' || deployAttempted);
        const errorText = failed ? deploymentFailureReason(prep, deployError) : (inactive ? deploymentFailureReason(prep) : '');
        const statusText = busy && phase === 'unprepared' ? '正在启动部署…' : (phase === 'downloading' ? '正在下载「' + deploymentResourceLabel(prep.resource) + '」…' : (DEPLOY_PHASE_TEXT[phase] || '正在准备本地语音模型…'));
        let bytesText = '';
        if (phase === 'downloading') {
          const doneBytes = Number(prep.completedBytes); const totalBytes = Number(prep.totalBytes);
          if (Number.isFinite(doneBytes) && doneBytes >= 0) bytesText = '已下载 ' + formatBytes(doneBytes) + (Number.isFinite(totalBytes) && totalBytes > 0 ? ' / ' + formatBytes(totalBytes) : '');
        }
        const showRetry = !busy && (failed || inactive);
        return h('section', { id: 'wvc-deploy-panel', className: 'wvc-deploy', role: 'region', 'aria-label': '本地语音模型部署' },
          h('div', { className: 'wvc-deploy-head' },
            h('div', null,
              h('div', { className: 'wvc-deploy-title' }, 'SenseVoice 本地模型部署'),
              h('div', { className: 'wvc-deploy-status', 'aria-live': 'polite' }, statusText),
              bytesText ? h('div', { className: 'wvc-deploy-bytes' }, bytesText) : null
            )
          ),
          h('div', { className: 'wvc-progress' + (percent === null ? ' wvc-progress--indeterminate' : '') + (failed ? ' wvc-progress--error' : ''), role: 'progressbar', 'aria-label': '本地语音模型部署进度', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': percent === null ? undefined : percent },
            h('div', { className: 'wvc-progress-fill', style: percent === null ? undefined : { width: Math.max(4, percent) + '%' } })
          ),
          steps.length ? h('ol', { className: 'wvc-steps', 'aria-label': '安装步骤' }, steps.map((step, index) => {
            const status = step && typeof step.status === 'string' ? step.status : 'pending'; const kind = step && step.kind ? step.kind : '';
            return h('li', { key: kind + '-' + index, className: 'wvc-step wvc-step--' + status, 'aria-current': status === 'running' ? 'step' : undefined },
              h('span', { className: 'wvc-step-marker', 'aria-hidden': true }, status === 'complete' ? '✓' : status === 'failed' ? '!' : status === 'cancelled' ? '–' : status === 'running' ? '•' : ''),
              h('span', { className: 'wvc-step-name' }, deploymentStepLabel(kind)),
              h('span', { className: 'wvc-step-state' }, DEPLOY_STEP_STATES[status] || '待开始')
            );
          })) : null,
          errorText ? h('div', { className: 'wvc-deploy-error', role: 'alert' }, errorText) : null,
          showRetry ? h('div', { className: 'wvc-deploy-actions' }, h('button', { type: 'button', className: 'wvc-btn wvc-btn--small', onClick: startDeploy, disabled: deploying }, '重试部署')) : null
        );
      }
      function renderCloudNotice() {
        if (!ttsReasonOpen || ttsReady) return null;
        const tts = boot.tts || {};
        return h('div', { id: 'wvc-cloud-notice', className: 'wvc-cloud-notice', role: 'status', 'aria-live': 'polite' },
          h('div', { className: 'wvc-cloud-title' }, 'DeepSeek 云端合成还没有就绪'),
          h('p', { className: 'wvc-cloud-text' }, tts.reason === 'sign-in-required' ? '请登录 DeepSeek 账号，或在 DSH 中配置可用的 DeepSeek API Key，然后点击“重新检查”。' : '请检查 DeepSeek 账号登录、API Key 与账户余额，然后点击“重新检查”。'),
          ttsRecheckNote ? h('p', { className: 'wvc-cloud-text' }, ttsRecheckNote) : null,
          h('div', { className: 'wvc-cloud-actions' },
            h('button', { type: 'button', className: 'wvc-btn wvc-btn--small', onClick: recheckCloud }, '重新检查'),
            h('button', { type: 'button', className: 'wvc-btn wvc-btn--small wvc-btn--ghost', onClick: () => { setTtsReasonOpen(false); setTtsRecheckNote(''); } }, '知道了')
          )
        );
      }
      function renderCardsTab() {
        const cards = Array.isArray(boot.cards) ? boot.cards : [];
        const ordered = cards.slice().sort((a, b) => String(a.date).localeCompare(String(b.date)));
        const currentStyleId = draft.cards && draft.cards.style || 'corporate';
        const styles = Array.isArray(styleSamples) ? styleSamples : [];
        const selectedStyle = styles.find(item => item.id === currentStyleId) || { label: '企业简洁风', english: 'Corporate Clean' };
        const safeIndex = ordered.length ? Math.max(0, Math.min(ordered.length - 1, cardIndex)) : 0;
        return h(React.Fragment, null,
          h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-row' }, h('div', { className: 'wvc-row-copy' }, h('div', { className: 'wvc-row-title' }, '卡片生成'), h('div', { className: 'wvc-row-desc' }, '开启后，为有对话的日期生成艺术卡片。')), h('button', { type: 'button', role: 'switch', className: 'wvc-switch', 'aria-checked': Boolean(draft.cards.enabled), 'aria-label': '开启卡片生成', onClick: () => patchDraft({ cards: Object.assign({}, draft.cards, { enabled: !draft.cards.enabled }) }) })),
            h('p', { className: 'wvc-hint', style: { marginTop: 10 } }, '每天 22:00（电脑本地时间）为鲸语来电预设下有真实交流的日期生成；离线时下次启动补做。切换风格会重绘已有卡片画面，Diary 不会重写。'),
            h('div', { className: 'wvc-inline-actions' }, h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', disabled: saving, onClick: () => saveSettings({ cards: { enabled: draft.cards.enabled, style: currentStyleId } }, '卡片设置已保存') }, saving ? '保存中…' : '保存卡片设置'), h('button', { type: 'button', className: 'wvc-btn', disabled: cardBusy || saving, onClick: generateTodayCard }, cardBusy ? '正在写 Diary…' : '生成或刷新今日卡片'))
          ),
          h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-section-head' }, h('div', null, h('h3', { className: 'wvc-section-title' }, '卡片风格'), h('p', { className: 'wvc-hint' }, '六种原创风格，用固定样例数据预览；选好并保存后，新卡会使用所选风格。'))),
            h('div', { className: 'wvc-style-selected' }, '当前预览风格：', h('strong', null, selectedStyle.label + ' · ' + selectedStyle.english)),
            styleSamplesError ? h('div', { className: 'wvc-inline-actions' }, h('span', { className: 'wvc-muted' }, '风格预览加载失败：' + styleSamplesError), h('button', { type: 'button', className: 'wvc-btn wvc-btn--small', onClick: retryStyleSamples }, '重试')) :
              (!styles.length ? h('div', { className: 'wvc-loading' }, Spinner(), '正在生成风格预览…') :
                h('div', { className: 'wvc-style-gallery', role: 'radiogroup', 'aria-label': '卡片风格' }, styles.map(style => h('button', { key: style.id, type: 'button', role: 'radio', 'aria-checked': currentStyleId === style.id, className: 'wvc-style-option' + (currentStyleId === style.id ? ' wvc-style-option--active' : ''), onClick: () => selectCardStyle(style.id) },
                  style.sampleSvg ? h('img', { src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(style.sampleSvg), alt: style.label + ' 样例预览', loading: 'lazy' }) : null,
                  h('span', { className: 'wvc-style-name' }, style.label, h('small', null, style.english)),
                  h('span', { className: 'wvc-style-desc' }, style.description || '')
                ))))
          ),
          h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-section-head' }, h('div', null, h('h3', { className: 'wvc-section-title' }, '卡片库'), h('p', { className: 'wvc-hint' }, '左右滑动查看之前的卡片；桌面可用下方箭头。每张卡片都在本机保存 PNG 与 SVG。'))),
            cards.length === 0 ? h('div', { className: 'wvc-empty-state' }, '还没有卡片。当天有真实对话后，22:00 会自动生成第一张；也可以点上面的“生成或刷新今日卡片”。') :
              h('div', { className: 'wvc-cards-view' },
                h('div', { className: 'wvc-cards-track', ref: cardsTrackRef, onScroll: syncCardIndex, 'aria-label': '卡片浏览' },
                  ordered.map(card => h('div', { key: card.date, className: 'wvc-card-slide' },
                    h('div', { className: 'wvc-card-frame' }, h('img', { src: cardUrl(card.date, 'png', false, (card.generatedAt || '') + '-' + (card.revision || '') + '-' + (card.style || '')), alt: card.date + ' 艺术卡片', loading: 'lazy', draggable: false })),
                    h('div', { className: 'wvc-card-caption' },
                      h('div', { className: 'wvc-card-date-row' }, h('span', { className: 'wvc-card-date' }, card.date), h('span', { className: 'wvc-card-meta' }, (card.callCount ? card.callCount + ' 通电话' : '纯文字') + ' · ' + (card.messageCount || 0) + ' 条消息' + (card.diaryPending ? ' · Diary 待补' : ''))),
                      h('div', { className: 'wvc-card-actions' },
                        h('a', { className: 'wvc-btn wvc-btn--small', href: cardUrl(card.date, 'png', true, (card.generatedAt || '') + '-' + (card.revision || '')), download: 'whale-voice-call-' + card.date + '.png' }, '下载 PNG'),
                        h('a', { className: 'wvc-btn wvc-btn--small wvc-btn--ghost', href: cardUrl(card.date, 'svg', true, (card.generatedAt || '') + '-' + (card.revision || '')), download: 'whale-voice-call-' + card.date + '.svg' }, '下载 SVG'),
                        h('button', { type: 'button', className: 'wvc-btn wvc-btn--small wvc-btn--ghost', style: { color: '#dc2626', borderColor: 'rgba(220,38,38,.35)' }, onClick: () => setDeleteTarget(card.date), 'aria-label': '删除 ' + card.date + ' 的卡片' }, '删除')
                      )
                    )
                  ))
                ),
                h('div', { className: 'wvc-card-nav' },
                  h('button', { type: 'button', className: 'wvc-card-nav-btn', onClick: () => scrollCards(-1), disabled: safeIndex <= 0, 'aria-label': '上一张（更早）', title: '上一张' }, '‹'),
                  h('span', { className: 'wvc-card-counter' }, ordered.length ? (safeIndex + 1) + ' / ' + ordered.length : '0 / 0'),
                  h('button', { type: 'button', className: 'wvc-card-nav-btn', onClick: () => scrollCards(1), disabled: safeIndex >= ordered.length - 1, 'aria-label': '下一张（更新）', title: '下一张' }, '›')
                ),
                h('div', { className: 'wvc-card-hint' }, '向右滑或按 ‹ 查看更早的卡片')
              )
          )
        );
      }
      function renderAboutTab() {
        const linkButton = (href, label, options = {}) => h('a', { className: 'wvc-btn', href, target: '_blank', rel: 'noreferrer', ...(options || {}) }, options.icon || null, label);
        return h(React.Fragment, null,
          h('section', { className: 'wvc-section wvc-about-section' },
            h('h3', { className: 'wvc-about-heading' }, '插件作者：Depthinker'),
            h('div', { className: 'wvc-about-links' },
              linkButton('https://github.com/Depthinker925/whale-voice-call', '点 Star 支持作者', { icon: h(GitHubMark, { size: 16 }) }),
              linkButton('https://space.bilibili.com/3546624609486931', 'B站主页')
            ),
            h('p', { className: 'wvc-about-thanks' }, '感谢下载 :D    ——Depthinker')
          ),
          h('section', { className: 'wvc-section wvc-about-section' },
            h('h3', { className: 'wvc-about-heading' }, 'Live2D模型作者'),
            h('div', { className: 'wvc-about-links' }, linkButton('https://space.bilibili.com/13737731', '神宫凉子'), linkButton('https://space.bilibili.com/3546725618813315', '霓虹猫_NeonNeko')),
            h('p', { className: 'wvc-about-credit' }, 'Live2D 建模：霓虹猫_NeonNeko\n模型发布：神宫凉子免费配布模型。\n模型经作者许可随插件开源仓库附带。')
          ),
          h('section', { className: 'wvc-section wvc-about-section' },
            h('h3', { className: 'wvc-about-heading' }, 'AI娘形象来源'),
            h('div', { className: 'wvc-about-links' },
              linkButton('https://space.bilibili.com/4168597', 'ZipZipPipe'),
              linkButton('https://space.bilibili.com/zh-Hans/4456176', '上善无形')
            )
          )
        );
      }
      function renderNewSessionDialog() {
        if (!workspacesOpen) return null;
        const workspace = pendingWorkspace;
        const dialog = h('div', { className: 'wvc-modal-backdrop', role: 'presentation', onMouseDown: event => { if (event.target === event.currentTarget && !creatingWhale) closeNewSession(); } },
          h('div', { className: 'wvc-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': '新建鲸语来电会话' },
            h('div', { className: 'wvc-modal-head' },
              h('h3', { className: 'wvc-modal-title' }, workspace ? '确认新建会话' : '新建鲸语来电会话'),
              h('p', { className: 'wvc-modal-hint' }, workspace ? ('工作区：' + workspace.title) : '点击选择会话工作区位置')
            ),
            h('div', { className: 'wvc-modal-body' },
              workspacesLoading ? h('div', { className: 'wvc-loading' }, Spinner(), '正在读取工作区列表…')
                : workspacesError ? h('div', { className: 'wvc-banner-error' }, workspacesError)
                  : workspace ? h('p', { className: 'wvc-modal-confirm' }, '确认后将一键新建会话并根据人设开启对话，请确保你已完成了对其它设置的调整。')
                    : (workspaces.length === 0 ? h('div', { className: 'wvc-empty-state' }, '还没有可用工作区，请先在 DSH 中添加工作区。')
                      : workspaces.map(item => h('button', { key: item.id, type: 'button', className: 'wvc-workspace-item', onClick: () => chooseWorkspace(item) }, h('span', { className: 'wvc-workspace-name' }, item.title), h('span', { className: 'wvc-workspace-path' }, item.path)))),
              createWhaleError ? h('div', { className: 'wvc-modal-error', role: 'alert' }, createWhaleError) : null
            ),
            h('div', { className: 'wvc-modal-foot' },
              h('button', { type: 'button', className: 'wvc-btn wvc-btn--ghost', onClick: closeNewSession, disabled: creatingWhale }, workspace ? '取消' : '关闭'),
              workspace ? h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', onClick: confirmCreateWhale, disabled: creatingWhale }, creatingWhale ? '正在新建…' : '确认新建') : null
            )
          )
        );
        return typeof document !== 'undefined' && document.body ? createPortal(dialog, document.body) : dialog;
      }
      function renderResetMemoryDialog() {
        if (!resetMemoryOpen) return null;
        const dialog = h('div', { className: 'wvc-modal-backdrop', role: 'presentation', onMouseDown: event => { if (event.target === event.currentTarget && !resettingMemory) closeResetMemory(); } },
          h('div', { className: 'wvc-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': '确认恢复默认记忆' },
            h('div', { className: 'wvc-modal-head' }, h('h3', { className: 'wvc-modal-title' }, '恢复默认记忆？'), h('p', { className: 'wvc-modal-hint' }, '恢复前请确认')),
            h('div', { className: 'wvc-modal-body' }, h('p', { className: 'wvc-modal-confirm' }, '会将当前记忆文件恢复为初始模板，手写记忆与自动记忆都会被清空，且无法撤销。')),
            h('div', { className: 'wvc-modal-foot' },
              h('button', { type: 'button', className: 'wvc-btn wvc-btn--ghost', onClick: closeResetMemory, disabled: resettingMemory }, '取消'),
              h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', onClick: confirmResetMemory, disabled: resettingMemory }, resettingMemory ? '正在恢复…' : '确认恢复')
            )
          )
        );
        return typeof document !== 'undefined' && document.body ? createPortal(dialog, document.body) : dialog;
      }
      function renderDeleteDialog() {
        if (!deleteTarget) return null;
        const dialog = h('div', { className: 'wvc-modal-backdrop', role: 'presentation', onMouseDown: event => { if (event.target === event.currentTarget && !deleting) setDeleteTarget(''); } },
          h('div', { className: 'wvc-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': '确认删除卡片' },
            h('div', { className: 'wvc-modal-head' }, h('h3', { className: 'wvc-modal-title' }, '删除 ' + deleteTarget + ' 的卡片？'), h('p', { className: 'wvc-modal-hint' }, '删除前请确认')),
            h('div', { className: 'wvc-modal-body' }, h('p', { className: 'wvc-modal-confirm' }, '会同时删除这张卡片的 PNG 与 SVG 文件，之后不会自动重新生成；今天的卡片仍可点“生成或刷新今日卡片”手动恢复。删除后无法恢复。')),
            h('div', { className: 'wvc-modal-foot' },
              h('button', { type: 'button', className: 'wvc-btn wvc-btn--ghost', onClick: () => setDeleteTarget(''), disabled: deleting }, '取消'),
              h('button', { type: 'button', className: 'wvc-btn wvc-btn--danger', onClick: confirmDeleteCard, disabled: deleting }, deleting ? '正在删除…' : '确认删除')
            )
          )
        );
        return typeof document !== 'undefined' && document.body ? createPortal(dialog, document.body) : dialog;
      }
      function renderPhoneAccessDialog() {
        if (!phoneDialogOpen || !phoneAccess) return null;
        const httpsUrl = phoneAccess.httpsUrl || '';
        const dialog = h('div', { className: 'wvc-modal-backdrop', role: 'presentation', onMouseDown: event => { if (event.target === event.currentTarget) setPhoneDialogOpen(false); } },
          h('div', { className: 'wvc-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': '手机访问' },
            h('div', { className: 'wvc-modal-head' }, h('h3', { className: 'wvc-modal-title' }, '手机访问'), h('p', { className: 'wvc-modal-hint' }, 'dsh-pocket 已安装' + (phoneAccess.version ? ' v' + phoneAccess.version : ''))),
            h('div', { className: 'wvc-modal-body' },
              httpsUrl
                ? h(React.Fragment, null,
                  h('p', { className: 'wvc-modal-confirm' }, '用手机浏览器打开下面的 HTTPS 地址，就可以在网页里直接调用麦克风。首次打开若提示本地证书不受信任，请选择“继续访问/显示详情后访问”；之后不需要重复设置。'),
                  h('a', { className: 'wvc-phone-url', href: httpsUrl, target: '_blank', rel: 'noreferrer' }, httpsUrl),
                  h('p', { className: 'wvc-modal-hint' }, '本地 HTTPS 入口默认使用 3443 端口（被占用时自动顺延），并转发到本机 dsh-pocket 的 ' + (phoneAccess.port || 3081) + ' 端口。'),
                  h('p', { className: 'wvc-modal-hint' }, 'HTTP 局域网入口不能直接开麦：打开通话时会提示改用 HTTPS 安全入口，不会再打开摄像头；如暂不方便用 HTTPS，也可选择系统录音文件。'))
                : h('p', { className: 'wvc-modal-confirm' }, '已检测到 dsh-pocket，但本地 HTTPS 入口还在准备。若刷新后仍没有地址，请确认 dsh-pocket 正在运行；也可以点击徽标复制 dsh-pocket 的局域网链接（HTTP 入口），或继续使用局域网入口的系统录音器。')
            ),
            h('div', { className: 'wvc-modal-foot' },
              (httpsUrl || (phoneAccess && phoneAccess.lanUrl)) ? h('button', { type: 'button', className: 'wvc-btn wvc-btn--ghost', onClick: copyPhoneAccessLink }, '复制链接') : null,
              h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', onClick: () => setPhoneDialogOpen(false) }, '知道了')
            )
          )
        );
        return typeof document !== 'undefined' && document.body ? createPortal(dialog, document.body) : dialog;
      }
      return h('div', { className: 'wvc-settings' },
        h('style', null, CSS),
        h('div', { className: 'wvc-toolbar' },
          h('div', { className: 'wvc-title-block' }, h('div', { className: 'wvc-title-row' }, h('h2', { className: 'wvc-title' }, '鲸语来电'), h('div', { className: 'wvc-title-version' }, h(VersionStatus, { compact: true }))), h('p', { className: 'wvc-lede' }, 'SenseVoice 在本地听懂你，DeepSeek 云端让回答出声。')),
          h('div', { className: 'wvc-toolbar-right' }, h('div', { className: 'wvc-status-row' },
            speechReady ? h('span', { className: 'wvc-badge' }, h('span', { className: 'wvc-badge__dot' }), 'SenseVoice 就绪') : (speechBusyNow ? h('span', { className: 'wvc-badge wvc-badge--busy', role: 'status' }, h('span', { className: 'wvc-badge__dot' }), 'SenseVoice 准备中…') : h('button', { type: 'button', className: 'wvc-badge wvc-badge--bad wvc-badge--action', onClick: startDeploy, disabled: deploying, 'aria-controls': 'wvc-deploy-panel', title: '点击部署本地 SenseVoice 模型' }, h('span', { className: 'wvc-badge__dot' }), 'SenseVoice 未就绪 | 点击部署')),
            ttsReady ? h('span', { className: 'wvc-badge' }, h('span', { className: 'wvc-badge__dot' }), 'DeepSeek 合成 就绪') : h('button', { type: 'button', className: 'wvc-badge wvc-badge--bad wvc-badge--action', onClick: toggleTtsReason, 'aria-expanded': ttsReasonOpen, 'aria-controls': 'wvc-cloud-notice', title: '查看 DeepSeek 云端合成未就绪的原因' }, h('span', { className: 'wvc-badge__dot' }), 'DeepSeek 合成 未就绪 | 查看原因'),
            phoneAccessReady ? h(React.Fragment, null, h('button', { type: 'button', className: 'wvc-badge wvc-badge--action wvc-badge--quiet', onClick: copyPhoneAccessLink, title: '本机已安装 dsh-pocket' + (phoneAccess.version ? ' v' + phoneAccess.version : '') + '；点击复制手机访问链接' + ((phoneAccess.httpsUrl || phoneAccess.lanUrl) ? '：' + (phoneAccess.httpsUrl || phoneAccess.lanUrl) : '') }, h('span', { className: 'wvc-badge__dot' }), '手机访问-点击复制链接'), h('button', { type: 'button', className: 'wvc-badge wvc-badge--action wvc-badge--quiet wvc-badge--icon', onClick: () => setPhoneDialogOpen(true), title: '查看手机访问说明', 'aria-label': '查看手机访问说明' }, h('span', { 'aria-hidden': 'true' }, 'ⓘ'))) : h('button', { type: 'button', className: 'wvc-badge wvc-badge--bad wvc-badge--action wvc-badge--quiet', onClick: installPhoneAccess, disabled: phoneInstalling, title: '本机未检测到 dsh-pocket，点击下载最新版', 'aria-label': '手机访问未就绪，点击下载最新版 dsh-pocket' }, h('span', { className: 'wvc-badge__dot' }), '手机访问')
          ))
        ),
        deploying || liveSpeechBusy || deployAttempted ? renderDeployPanel() : null,
        renderCloudNotice(),
        renderTabs(),
        notice ? h('div', { className: 'wvc-toast', role: 'status' }, notice) : null,
        saveError ? h('div', { className: 'wvc-banner-error', role: 'alert' }, saveError) : null,
        tab === 'call' ? renderCallTab() : tab === 'memory' ? renderMemoryTab() : tab === 'persona' ? renderPersonaTab() : tab === 'about' ? renderAboutTab() : renderCardsTab(),
        renderNewSessionDialog(),
        renderDeleteDialog(),
        renderResetMemoryDialog(),
        renderPhoneAccessDialog()
      );
    }

    function apply(ctx) {
      installReasoningLockUi();
      const sessions = ctx.sessions;
      ctx.slots.inject('shell.overlay', () => ctx.slots.register({ name: 'shell.overlay', id: 'whale-voice-call-overlay', order: 80 }, CallOverlay));
      ctx.slots.inject('shell.overlay', () => ctx.slots.register({ name: 'shell.overlay', id: 'whale-voice-call-notify-guard', order: 79 }, function NotificationGuardSlot() { return h(NotificationGuard, { sessions }); }));
      ctx.slots.inject('settings.section', () => ctx.slots.register({ name: 'settings.section', id: 'whale-voice-call', order: 80, label: () => h(NavLabel) }, SettingsPage));
      ctx.slots.inject('conversation.input.right', () => ctx.slots.register({ name: 'conversation.input.right', id: 'whale-voice-call-composer-call', order: 50, label: () => '语音通话' }, createComposerCallAction(sessions)));
    }

    return { inject: ['slots', 'sessions'], apply, __test: { phoneAccessLink, copyTextToClipboard, VoiceCallEngine, generationProgress, advanceProgressFrame, progressCreepRatio, progressCreepSpeed, PROGRESS_CREEP, Live2DDriver, blobToPcm16, pcm16ToBase64, floatChunksToPcm16, sliceFloatChunks, pcmBytesToInt16, smoothNoise, smootherStep, springUpdate, VAD_CONFIG, selectLive2DMood, chooseIdleMode, resolveReplyDirection, MOOD_RECIPES, formatRefreshTime, deploymentProgress, deploymentFailureReason, deploymentStepLabel, formatBytes, computeNotificationMutes } };
  },
});
