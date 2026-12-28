/** Whale Voice Call browser half. Plain JS; React and ReactDOM come from the DSH module table. */
window.__ModuleLoader__.load({
  id: 'whale-voice-call',
  factory(require) {
    const React = require('react');
    const ReactDOM = require('react-dom');
    const h = React.createElement;
    const { useState, useEffect, useRef, useMemo, useCallback, useSyncExternalStore } = React;
    const createPortal = ReactDOM.createPortal;

    const EMPTY_SNAPSHOT = { phase: 'idle', status: '', error: '', captions: [], call: null, mode: 'auto', preferredMode: 'auto', lanFallback: false, muted: false, memoryNotice: null };
    let storeState = { open: false, requestedSessionId: '' };
    const storeListeners = new Set();
    function setStore(patch) { storeState = Object.assign({}, storeState, patch); for (const fn of [...storeListeners]) { try { fn(); } catch {} } }
    function subscribeStore(fn) { storeListeners.add(fn); return () => storeListeners.delete(fn); }
    function useStore() { return React.useSyncExternalStore(subscribeStore, () => storeState, () => storeState); }
    function openCall(requestedSessionId) { setStore({ open: true, requestedSessionId: requestedSessionId || '' }); }
    function closeCallStore() { setStore({ open: false, requestedSessionId: '' }); }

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
    function formatDurationText(ms) {
      const sec = Math.max(0, Math.round((Number(ms) || 0) / 1000)); const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
      if (h > 0) return h + ' 小时 ' + m + ' 分'; return m + ' 分 ' + String(s).padStart(2, '0') + ' 秒';
    }
    function formatShortTime(ms) { try { return new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit' }).format(new Date(ms)); } catch { return ''; } }
    function formatShortDate(ms) { try { return new Intl.DateTimeFormat('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(ms)); } catch { return ''; } }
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
    function modelText(model) { return model && model.model ? model.model : '未知模型'; }
    function sessionTitleFromList(sessions, id) { const found = (sessions || []).find(item => item.id === id); return found ? found.title : ''; }
    function sessionModelFromList(sessions, id) { const found = (sessions || []).find(item => item.id === id); return found && found.model || null; }
    function pcm16ToBase64(pcm) {
      const bytes = new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength); let binary = ''; const chunk = 0x8000;
      for (let i = 0; i < bytes.length; i += chunk) binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
      return btoa(binary);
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
        this.processing = false; this.ended = false; this.destroyed = false; this.lastMemorySeen = null;
        this.playCtx = null; this.playbackGen = 0; this.playbackSources = []; this.playbackPromises = []; this.nextPlayAt = 0;
        this.micStream = null; this.micCtx = null; this.micAnalyser = null; this.micSource = null; this.autoActive = false; this.vadTimer = null; this.mediaRecorder = null;
        this.memoryTimer = null; this.noticeTimer = null; this.starting = false; this.startCancelled = false; this.startController = null;
        this.lanFallback = !(typeof navigator !== 'undefined' && navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function');
      }
      effectiveMode() { return this.lanFallback ? 'recorder' : this.preferredMode; }
      snapshot() { return { phase: this.phase, status: this.status, error: this.error, captions: this.captions.slice(-40), call: this.call, mode: this.effectiveMode(), preferredMode: this.preferredMode, lanFallback: this.lanFallback, muted: this.muted, memoryNotice: this.memoryNotice }; }
      emit() { if (!this.destroyed) { try { this.onSnapshot(this.snapshot()); } catch {} } }
      ensurePlayCtx() {
        if (!this.playCtx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; this.playCtx = new AC(); }
        if (this.playCtx.state === 'suspended') { try { this.playCtx.resume().catch(() => {}); } catch {} }
        return this.playCtx;
      }
      resetTurnState() { this.processing = false; this.ended = false; this.error = ''; this.captions = []; this.memoryNotice = null; this.muted = false; this.lastMemorySeen = null; clearInterval(this.memoryTimer); this.memoryTimer = null; clearTimeout(this.noticeTimer); this.noticeTimer = null; this.stopMicWork(); this.stopPlayback(); }
      async start(options) {
        if (this.processing) return false;
        this.resetTurnState(); this.call = null; this.phase = 'connecting'; this.status = '正在接通…'; this.emit(); this.ensurePlayCtx();
        this.starting = true; this.startCancelled = false; const controller = new AbortController(); this.startController = controller;
        try {
          const sessionId = options && options.sessionId; const response = await api('call.start', sessionId ? { sessionId } : {}, controller.signal);
          if (this.destroyed) return false;
          if (this.startCancelled) { if (response && response.call) { try { await api('call.end', { callId: response.call.id }); } catch {} } this.call = null; this.phase = 'idle'; this.status = ''; this.error = ''; this.emit(); return false; }
          this.call = response.call; this.captions = (response.call.transcript || []).slice(-40); this.lastMemorySeen = response.call.lastMemoryUpdate && response.call.lastMemoryUpdate.id || null;
          this.emit(); this.chime(); this.startMemoryPoll(); await this.afterCallConnected(); return true;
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
        // The fetch may abort on this device while the host finishes accepting the call. Reconcile via host state.
        for (let i = 0; i < 4; i++) { try { const state = await api('state', {}); if (state && state.activeCall) { try { await api('call.end', { callId: state.activeCall.id }); } catch {} break; } } catch {} if (i < 3) await new Promise(resolve => setTimeout(resolve, 220)); }
        this.call = null; this.phase = 'idle'; this.status = ''; this.error = ''; this.processing = false; this.emit();
      }
      async attach(call) { if (!call) return; this.resetTurnState(); this.call = call; this.captions = (call.transcript || []).slice(-40); this.lastMemorySeen = call.lastMemoryUpdate && call.lastMemoryUpdate.id || null; this.phase = 'idle'; this.status = ''; this.ensurePlayCtx(); this.emit(); this.startMemoryPoll(); await this.afterCallConnected(); }
      async afterCallConnected() {
        if (!this.call || this.ended) return;
        if (this.lanFallback) { this.phase = 'idle'; this.status = '局域网 HTTP 页面不能直接开麦，请点“录音并发送”用手机录音器说一句。'; this.emit(); return; }
        if (this.preferredMode === 'auto') await this.startAuto(); else { this.phase = 'idle'; this.status = '点一下说话'; this.emit(); }
      }
      chime() { const ctx = this.playCtx; if (!ctx) return; try { const now = ctx.currentTime + 0.03; const notes = [[660, 0, 0.11], [880, 0.14, 0.15]]; for (const note of notes) { const osc = ctx.createOscillator(), gain = ctx.createGain(); osc.type = 'sine'; osc.frequency.value = note[0]; gain.gain.setValueAtTime(0.0001, now + note[1]); gain.gain.exponentialRampToValueAtTime(0.035, now + note[1] + 0.02); gain.gain.exponentialRampToValueAtTime(0.0001, now + note[1] + note[2]); osc.connect(gain); gain.connect(ctx.destination); osc.start(now + note[1]); osc.stop(now + note[1] + note[2] + 0.03); } } catch {} }
      async ensureMic() {
        if (this.lanFallback) { const message = '当前局域网 HTTP 页面不能直接开麦，请使用“录音并发送”。'; this.error = message; throw new Error(message); }
        if (this.micStream) return;
        try { this.micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }); }
        catch (error) { let message = '没有拿到麦克风权限，请在浏览器或系统设置里允许使用麦克风后重试。'; if (error && error.name === 'NotFoundError') message = '没有找到可用的麦克风。'; else if (error && error.name === 'NotReadableError') message = '麦克风正被其他程序占用，或者暂时无法读取。'; else if (error && error.name === 'SecurityError') message = '当前页面不允许使用麦克风。'; this.error = message; throw new Error(message); }
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) { const message = '当前浏览器不支持实时麦克风处理，请用文字输入。'; this.error = message; throw new Error(message); }
        this.micCtx = new AC(); try { await this.micCtx.resume(); } catch {}
        this.micSource = this.micCtx.createMediaStreamSource(this.micStream); this.micAnalyser = this.micCtx.createAnalyser(); this.micAnalyser.fftSize = 1024; this.micAnalyser.smoothingTimeConstant = 0.2; this.micSource.connect(this.micAnalyser);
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
      failMic(error) { const message = error && error.message || String(error); this.error = message; this.autoActive = false; if (this.vadTimer) { clearTimeout(this.vadTimer); this.vadTimer = null; } this.phase = 'idle'; this.status = '可以点“文字”输入，或检查麦克风权限'; this.emit(); }
      async startAuto() {
        if (this.processing || this.ended || !this.call || this.lanFallback || this.preferredMode !== 'auto' || this.muted) return;
        try { await this.ensureMic(); } catch (error) { this.phase = 'idle'; this.status = '点“文字”也可以继续'; this.emit(); return; }
        if (this.processing || this.ended || !this.call || this.preferredMode !== 'auto' || this.muted) return;
        try { this.autoActive = false; if (this.vadTimer) { clearTimeout(this.vadTimer); this.vadTimer = null; } this.autoActive = true; this.startAutoSegment(); this.phase = 'listening'; this.status = '我在听…'; this.error = ''; this.emit(); this.scheduleVad(); }
        catch (error) { this.failMic(error); }
      }
      startAutoSegment() {
        if (!this.autoActive || !this.micStream || this.processing || this.ended) return;
        this.recStartedAt = performance.now(); this.speechHeard = false; this.lastVoiceAt = 0; this.noiseFloor = 0.006; this.calibrateUntil = performance.now() + 350;
        this.createRecorder('auto');
      }
      scheduleVad() { if (this.vadTimer) clearTimeout(this.vadTimer); this.vadTimer = setTimeout(() => this.vadLoop(), 70); }
      vadLoop() {
        this.vadTimer = null; if (!this.autoActive || !this.micAnalyser || this.processing || this.ended) return;
        try {
          const now = performance.now(); const samples = new Float32Array(this.micAnalyser.fftSize); this.micAnalyser.getFloatTimeDomainData(samples);
          let sum = 0; for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i]; const rms = Math.sqrt(sum / samples.length);
          if (now < this.calibrateUntil) this.noiseFloor = Math.min(0.08, Math.max(0.003, this.noiseFloor * 0.8 + rms * 0.2));
          const threshold = Math.max(0.018, this.noiseFloor * 2.6 + 0.004);
          if (rms > threshold) { this.speechHeard = true; this.lastVoiceAt = now; }
          const elapsed = now - this.recStartedAt;
          if (elapsed > 450 && this.speechHeard && this.lastVoiceAt && now - this.lastVoiceAt > 850) { this.finishAutoSegment('auto'); return; }
          if (elapsed > 18000 && !this.speechHeard) { const mr = this.mediaRecorder; this.mediaRecorder = null; if (mr) { mr.__wvcPurpose = 'auto-reset'; try { if (mr.state !== 'inactive') mr.stop(); else if (this.autoActive) { this.startAutoSegment(); this.scheduleVad(); } } catch { if (this.autoActive) { this.startAutoSegment(); this.scheduleVad(); } } } return; }
          if (elapsed > 26000) { this.finishAutoSegment('auto-max'); return; }
          this.scheduleVad();
        } catch (error) { this.failMic(error); }
      }
      finishAutoSegment(purpose) {
        if (!this.autoActive) return; this.autoActive = false; if (this.vadTimer) { clearTimeout(this.vadTimer); this.vadTimer = null; }
        const mr = this.mediaRecorder; this.mediaRecorder = null; this.phase = 'transcribing'; this.status = '正在把你说的变成文字…'; this.error = ''; this.emit();
        if (!mr) { this.processRecorderBlob(new Blob([], { type: 'audio/webm' })); return; } mr.__wvcPurpose = purpose; try { if (mr.state !== 'inactive') mr.stop(); else this.processRecorderBlob(new Blob([], { type: 'audio/webm' })); } catch { this.processRecorderBlob(new Blob([], { type: 'audio/webm' })); }
      }
      stopMicWork() {
        this.autoActive = false; if (this.vadTimer) { clearTimeout(this.vadTimer); this.vadTimer = null; } const mr = this.mediaRecorder; this.mediaRecorder = null;
        if (mr) { mr.__wvcPurpose = 'abort'; try { if (mr.state !== 'inactive') mr.stop(); } catch {} }
      }
      async startTap() {
        if (this.processing || this.ended || !this.call || this.lanFallback || this.muted || this.preferredMode !== 'tap') return;
        try { await this.ensureMic(); } catch { this.phase = 'idle'; this.status = '点“文字”也可以继续'; this.emit(); return; }
        if (this.processing || this.ended || !this.call || this.preferredMode !== 'tap' || this.muted) return;
        try { this.autoActive = false; if (this.vadTimer) { clearTimeout(this.vadTimer); this.vadTimer = null; } this.createRecorder('tap'); this.phase = 'recording'; this.status = '正在听，再点一下结束'; this.error = ''; this.emit(); } catch (error) { this.failMic(error); }
      }
      stopTap() { const mr = this.mediaRecorder; if (!mr || mr.__wvcPurpose !== 'tap') return; this.mediaRecorder = null; mr.__wvcPurpose = 'tap'; this.phase = 'transcribing'; this.status = '正在把你说的变成文字…'; this.error = ''; this.emit(); try { if (mr.state !== 'inactive') mr.stop(); else this.processRecorderBlob(new Blob([], { type: 'audio/webm' })); } catch (error) { this.error = error && error.message || String(error); this.processing = false; this.phase = 'idle'; this.emit(); } }
      async processRecorderBlob(blob) {
        if (this.destroyed || this.ended || !this.call || this.processing) return; this.processing = true; this.stopMicWork(); this.phase = 'transcribing'; this.status = '正在把你说的变成文字…'; this.error = ''; this.emit();
        try {
          if (!blob || blob.size < 600) throw new Error('录音太短了，没听清。');
          const pcm = await blobToPcm16(blob, 16000); if (pcm.length > 110 * 16000) throw new Error('录音太长，请控制在一分半钟以内。'); if (pcm.length < 2400) throw new Error('录音太短了，没听清。');
          if (this.destroyed || this.ended || !this.call) return;
          const result = await api('call.transcribe', { callId: this.call.id, audioBase64: pcm16ToBase64(pcm), sampleRate: 16000 });
          if (this.destroyed || this.ended || !this.call) return;
          if (!result.text) { this.processing = false; this.status = '没听清，请再说一次。'; this.emit(); await this.afterTurnReady(); return; }
          this.status = '已听到：' + result.text; this.emit(); await this.runTurn(result.text);
        } catch (error) { if (this.destroyed) return; this.processing = false; this.error = error && error.message || String(error); this.emit(); await this.afterTurnReady(); }
      }
      async sendText(text) { const value = String(text || '').trim(); if (!value || !this.call || this.processing || this.ended || this.destroyed) return false; this.processing = true; this.stopMicWork(); this.error = ''; await this.runTurn(value); return true; }
      async runTurn(text) {
        this.phase = 'thinking'; this.status = '我在想怎么回答…'; this.error = ''; this.emit();
        try {
          if (!this.call) throw new Error('通话已经结束，请重新拨打。');
          const result = await api('call.turn', { callId: this.call.id, text }); if (this.destroyed || this.ended || !this.call || !result) return;
          this.captions.push({ role: 'user', text: result.userText, at: Date.now() }, { role: 'assistant', text: result.assistantText, at: Date.now() }); this.captions = this.captions.slice(-40); this.emit();
          await this.speakSegments(result.segments || [], result.callId);
        } catch (error) { if (!this.destroyed) { this.error = error && error.message || String(error); this.emit(); } }
        finally { if (!this.destroyed) { this.processing = false; if (!this.ended && this.call) await this.afterTurnReady(); } }
      }
      async afterTurnReady() {
        if (this.ended || !this.call || this.processing) return;
        if (this.lanFallback) { this.phase = 'idle'; this.status = '局域网模式下，点“录音并发送”继续说。'; this.emit(); return; }
        if (this.preferredMode === 'auto' && !this.muted) { await this.startAuto(); }
        else { this.phase = 'idle'; this.status = this.muted ? '已静音，取消静音后可以继续说话。' : '点一下说话'; this.emit(); }
      }
      async speakSegments(segments, callId) {
        const ctx = this.ensurePlayCtx(); if (!ctx) { this.error = '当前环境不能播放音频。'; this.emit(); return; } try { await ctx.resume(); } catch {}
        const gen = ++this.playbackGen; this.playbackSources = []; this.playbackPromises = []; this.nextPlayAt = ctx.currentTime + 0.04;
        this.phase = 'speaking'; this.status = '正在说话…'; this.emit();
        try {
          for (const segment of (segments || [])) { if (gen !== this.playbackGen || this.ended || this.destroyed || !this.call) return; const response = await api('call.speak', { callId: callId || this.call.id, text: segment }); if (gen !== this.playbackGen || this.ended || this.destroyed || !this.call) return; this.enqueuePcm(ctx, response.audioBase64, response.sampleRate || 24000); }
          const promises = this.playbackPromises.slice(); if (promises.length > 0) await Promise.all(promises);
        } catch (error) { if (!this.destroyed && gen === this.playbackGen) { this.error = error && error.message || String(error); this.emit(); } }
      }
      enqueuePcm(ctx, audioBase64, sampleRate) {
        const binary = atob(audioBase64); const bytes = new Uint8Array(binary.length); for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        const frames = Math.floor(bytes.length / 2); const buffer = ctx.createBuffer(1, frames, sampleRate); const channel = buffer.getChannelData(0); const view = new DataView(bytes.buffer);
        for (let i = 0; i < frames; i++) channel[i] = view.getInt16(i * 2, true) / 32768;
        const source = ctx.createBufferSource(); source.buffer = buffer; source.connect(ctx.destination); const startAt = Math.max(ctx.currentTime + 0.02, this.nextPlayAt || 0); source.start(startAt); this.nextPlayAt = startAt + buffer.duration;
        this.playbackSources.push(source); this.playbackPromises.push(new Promise(resolve => { source.onended = () => resolve(); }));
      }
      stopPlayback() { this.playbackGen++; const sources = this.playbackSources; this.playbackSources = []; this.playbackPromises = []; this.nextPlayAt = 0; for (const source of sources) { try { source.stop(); } catch {} } }
      interrupt() { if (!this.call || this.ended) return; if (this.phase === 'speaking') { this.stopPlayback(); this.phase = 'listening'; this.status = '你打断了我，我在听。'; this.emit(); } }
      togglePreferredMode() {
        if (this.lanFallback) { this.error = '局域网 HTTP 下只能用系统录音器；公网 HTTPS 或电脑本机可直接实时开麦。'; this.emit(); return; }
        const next = this.preferredMode === 'auto' ? 'tap' : 'auto'; this.preferredMode = next; this.stopMicWork(); this.error = ''; if (this.call && !this.ended && !this.processing) this.afterTurnReady(); this.emit();
        api('settings.save', { callMode: next }).catch(() => {});
      }
      toggleMute() { this.muted = !this.muted; this.error = ''; if (this.muted) { this.stopMicWork(); if (this.call && !this.ended) { this.phase = 'idle'; this.status = '已静音'; } this.emit(); } else if (this.call && !this.ended && !this.processing) { this.afterTurnReady(); } }
      startMemoryPoll() { clearInterval(this.memoryTimer); this.memoryTimer = setInterval(async () => { if (this.destroyed || this.ended || !this.call) return; try { const state = await api('state', {}); if (this.destroyed || this.ended || !this.call) return; if (!state.activeCall || state.activeCall.id !== this.call.id) { this.markEndedFromHost(state); return; } const update = state.activeCall.lastMemoryUpdate; if (update && update.id && update.id !== this.lastMemorySeen) { this.lastMemorySeen = update.id; if (update.added && update.added.length > 0) { this.memoryNotice = { id: update.id, added: update.added, at: update.at }; this.emit(); clearTimeout(this.noticeTimer); this.noticeTimer = setTimeout(() => { if (this.memoryNotice && this.memoryNotice.id === update.id) { this.memoryNotice = null; this.emit(); } }, 7000); } } if (state.activeCall.transcript && state.activeCall.transcript.length > this.captions.length) { this.captions = state.activeCall.transcript.slice(-40); this.emit(); } } catch {} }, 1100); }
      markEndedFromHost(state) {
        if (this.ended) return; this.ended = true; this.processing = false; this.stopMicWork(); this.stopPlayback(); clearInterval(this.memoryTimer); this.memoryTimer = null; this.phase = 'ended'; this.status = '通话已结束';
        try { const recent = state && state.recentCalls && state.recentCalls.find(item => item.id === this.call.id); if (recent && this.call) this.call = Object.assign({}, this.call, { status: 'ended', endedAt: recent.endedAt, durationMs: recent.durationMs }); } catch {} this.emit();
      }
      async end() {
        if (this.ended || !this.call || this.phase === 'ending') return; const callId = this.call.id; this.ended = true; this.phase = 'ending'; this.status = '正在挂断…'; this.stopMicWork(); this.stopPlayback(); clearInterval(this.memoryTimer); this.memoryTimer = null; this.emit();
        try { const result = await api('call.end', { callId }); const endedAt = result.call && result.call.endedAt || Date.now(); const durationMs = result.call && result.call.durationMs != null ? result.call.durationMs : Math.max(0, endedAt - this.call.startedAt); this.call = Object.assign({}, this.call, { status: 'ended', endedAt, durationMs }); this.phase = 'ended'; this.status = '已挂断'; }
        catch (error) { this.phase = 'ended'; this.status = '已挂断'; this.error = error && error.message || String(error); }
        this.processing = false; this.emit();
      }
      destroy() {
        this.destroyed = true; this.startCancelled = true; try { if (this.startController) this.startController.abort(); } catch {} clearInterval(this.memoryTimer); this.memoryTimer = null; clearTimeout(this.noticeTimer); this.noticeTimer = null; this.stopMicWork(); this.stopPlayback();
        try { if (this.micStream) this.micStream.getTracks().forEach(track => track.stop()); } catch {}
        try { if (this.micCtx && this.micCtx.state !== 'closed') this.micCtx.close(); } catch {}
        try { if (this.playCtx && this.playCtx.state !== 'closed') this.playCtx.close(); } catch {}
        this.micStream = null; this.micCtx = null; this.micAnalyser = null; this.micSource = null; this.playCtx = null;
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
      ".wvc-title{margin:7px 0 6px;font-size:28px;line-height:1.2;font-weight:700;letter-spacing:-.025em}",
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
      ".wvc-modal-foot{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;padding:12px 20px 18px;border-top:1px solid var(--dsw-alias-border-l2)}",
      ".wvc-modal-error{margin:4px 0 0;padding:9px 11px;border-radius:9px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 25%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,var(--dsw-alias-bg-layer-1));font-size:12px;line-height:1.6}",
      ".wvc-empty-state{padding:26px 16px;text-align:center;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:1.7}",
      ".wvc-gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:18px;margin-top:8px}",
      ".wvc-card-tile{min-width:0;display:flex;flex-direction:column;gap:9px}",
      ".wvc-card-tile img{width:100%;height:auto;display:block;border-radius:11px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-base);box-shadow:0 8px 24px rgba(0,0,0,.08)}",
      ".wvc-card-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}",
      ".wvc-card-info{font-size:11px;line-height:1.55;color:var(--dsw-alias-label-secondary);word-break:break-word}",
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
      ".wvc-portal{position:fixed;inset:0;z-index:1500;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(1,4,10,.72);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);font-family:-apple-system,BlinkMacSystemFont,'SF Pro Display','Segoe UI','PingFang SC','Microsoft YaHei',sans-serif;color:#f6f9ff;box-sizing:border-box}",
      ".wvc-portal *{box-sizing:border-box}",
      ".wvc-phone{position:relative;display:flex;flex-direction:column;width:min(420px,100%);height:min(820px,calc(100dvh - 32px));min-height:570px;border-radius:42px;overflow-y:auto;overflow-x:hidden;scrollbar-width:none;background:radial-gradient(130% 75% at 50% 0%,#263d66 0%,#101a30 36%,#070b14 72%,#04060b 100%);box-shadow:0 40px 110px rgba(0,0,0,.62),0 0 0 1px rgba(255,255,255,.1),inset 0 1px 0 rgba(255,255,255,.14);isolation:isolate}",
      ".wvc-phone::before{content:\"\";position:absolute;z-index:0;left:50%;top:12%;width:360px;height:360px;transform:translateX(-50%);background:radial-gradient(circle,rgba(77,124,255,.36),rgba(29,154,207,.11) 45%,transparent 70%);filter:blur(22px);pointer-events:none}",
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
      ".wvc-primary--interrupt{border-color:rgba(255,143,123,.27);background:rgba(255,111,88,.19);color:#ffd2c9}",
      ".wvc-primary--record{background:#eef4ff;color:#0a1220;border-color:transparent}",
      ".wvc-primary svg{width:29px;height:29px;display:block}",
      ".wvc-primary--listening{position:relative;cursor:default;background:rgba(92,146,255,.17);border-color:rgba(132,176,255,.25);color:#dbe8ff;animation:wvc-pulse 1.8s ease-out infinite}",
      ".wvc-primary--listening:hover{background:rgba(92,146,255,.17)}",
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
      "@media(max-width:620px){.wvc-portal{padding:0;backdrop-filter:none;-webkit-backdrop-filter:none;background:#04060b}.wvc-phone{width:100vw;height:100dvh;max-height:none;min-height:0;border-radius:0;box-shadow:none}.wvc-hero{padding-top:20px}.wvc-avatar{width:78px;height:78px}.wvc-name{font-size:22px}.wvc-timer{font-size:38px}.wvc-captions{margin-left:18px;margin-right:18px}.wvc-controls{padding-left:18px;padding-right:18px}.wvc-bind-banner,.wvc-error,.wvc-keyboard{margin-left:18px;margin-right:18px}.wvc-tool-row{gap:8px}.wvc-tool{min-width:64px}}",
      "@media(max-height:650px){.wvc-phone{height:100dvh;min-height:0}.wvc-hero{padding-top:12px}.wvc-avatar{width:62px;height:62px}.wvc-avatar svg{width:37px;height:37px}.wvc-name{margin-top:8px;font-size:19px}.wvc-timer{margin-top:5px;font-size:31px}.wvc-captions{margin-top:7px}.wvc-controls{gap:7px;padding-top:2px}.wvc-action{min-height:82px}}",
      ".wvc-switch::before{content:\"\";position:absolute;inset:-9px -2px}",
      ".wvc-btn--small{min-height:36px}",
      "@media(max-width:720px){.wvc-btn--small{min-height:40px}}",
      "@media(prefers-reduced-motion:reduce){.wvc-wave span{animation:none;height:8px}.wvc-primary--listening{animation:none}.wvc-bubble{animation:none}.wvc-spinner{animation-duration:2.4s}.wvc-progress-fill,.wvc-progress--indeterminate .wvc-progress-fill,.wvc-progress--error .wvc-progress-fill,.wvc-badge--busy .wvc-badge__dot,.wvc-step--running .wvc-step-marker{animation:none}.wvc-progress--indeterminate .wvc-progress-fill{width:55%;min-width:55%}}",
      ".wvc-header-btn:focus-visible,.wvc-side-btn:focus-visible{outline:2px solid var(--dsw-alias-border-selected);outline-offset:2px}",
      ".wvc-settings button:focus-visible,.wvc-settings a:focus-visible,.wvc-settings input:focus-visible,.wvc-settings select:focus-visible,.wvc-settings textarea:focus-visible{outline:2px solid var(--dsw-alias-border-selected);outline-offset:2px}",
      ".wvc-phone button:focus-visible,.wvc-phone input:focus-visible,.wvc-phone select:focus-visible{outline:2px solid #a9c8ff;outline-offset:3px}",
      ".wvc-phone::-webkit-scrollbar{display:none}",
      "@media(max-width:620px){.wvc-close-btn{width:44px;height:44px}.wvc-keyboard input,.wvc-keyboard button{height:44px}}",
      "@media(max-width:720px){.wvc-refresh-time{white-space:normal}.wvc-deploy{padding:14px}.wvc-deploy-head{align-items:stretch}}"
    ].join('\n');

    function iconBase(size, children, stroke) {
      const props = { viewBox: '0 0 24 24', width: size || 22, height: size || 22, 'aria-hidden': true, focusable: false };
      if (stroke !== false) Object.assign(props, { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' });
      return h('svg', props, ...children);
    }
    function PhoneIcon(size) { return iconBase(size, [h('path', { key: 'p', d: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.37 1.9.73 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.36 1.85.61 2.81.73A2 2 0 0 1 22 16.92z' })]); }
    function HangupIcon(size) { return iconBase(size, [h('path', { key: 'p', d: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.37 1.9.73 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.36 1.85.61 2.81.73A2 2 0 0 1 22 16.92z', transform: 'rotate(135 12 12)' })]); }
    function MicIcon(size) { return iconBase(size, [h('path', { key: 'a', d: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z' }), h('path', { key: 'b', d: 'M19 10v2a7 7 0 0 1-14 0v-2M12 19v3M8 22h8' })]); }
    function WaveIcon(size) { return iconBase(size, [h('path', { key: 'a', d: 'M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4' })]); }
    function KeyboardIcon(size) { return iconBase(size, [h('rect', { key: 'r', x: 2, y: 5, width: 20, height: 14, rx: 2 }), h('path', { key: 'k', d: 'M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 13h.01M18 13h.01M9 16h6' })]); }
    function MuteIcon(size) { return iconBase(size, [h('path', { key: 's', d: 'M11 5 6 9H2v6h4l5 4V5z' }), h('path', { key: 'a', d: 'M22 9l-6 6M16 9l6 6' })]); }
    function VolumeIcon(size) { return iconBase(size, [h('path', { key: 's', d: 'M11 5 6 9H2v6h4l5 4V5z' }), h('path', { key: 'a', d: 'M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13' })]); }
    function CloseIcon(size) { return iconBase(size, [h('path', { key: 'a', d: 'M6 6l12 12M18 6 6 18' })]); }
    function StopIcon(size) { return h('svg', { viewBox: '0 0 24 24', width: size || 28, height: size || 28, 'aria-hidden': true }, h('rect', { x: 7, y: 7, width: 10, height: 10, rx: 2.5, fill: 'currentColor' })); }
    function WhaleMark() {
      return h('svg', { viewBox: '0 0 36 36', 'aria-hidden': true }
        , h('defs', { key: 'd' }, h('linearGradient', { id: 'wvc-call-whale-gradient', x1: 7, y1: 8, x2: 29, y2: 28, gradientUnits: 'userSpaceOnUse' }, h('stop', { offset: 0, stopColor: '#eef5ff' }), h('stop', { offset: 1, stopColor: '#b9e8ff' })))
        , h('path', { key: 'b', fill: 'url(#wvc-call-whale-gradient)', d: 'M4.5 21.1c0-5.7 4.1-9.7 10.2-9.7 4.8 0 8.4 1.9 10.9 5.4l4.6-4c.7-.6 1.8-.2 1.8.8v10.1c0 1-.9 1.5-1.8.9l-4.1-2.8c-1.5 5.1-5.8 8.4-11.7 8.4-6 0-9.9-3.7-9.9-9.1z' })
        , h('circle', { key: 'e', cx: 11.4, cy: 20.2, r: 1.35, fill: '#2758c7' })
        , h('path', { key: 'm', d: 'M15.9 22.2c1.4 1 3.2 1.2 5 .5', fill: 'none', stroke: '#2758c7', strokeWidth: 1.5, strokeLinecap: 'round' })
      );
    }
    function Spinner() { return h('span', { className: 'wvc-spinner', 'aria-hidden': true }); }

    function HeaderCallAction(props) {
      const sessionId = props && props.sessionId || '';
      return h('button', { type: 'button', className: 'wvc-header-btn', 'aria-label': '语音通话', title: 'Whale Voice Call · 语音通话', onClick: () => openCall(sessionId) }, PhoneIcon(15), h('span', { className: 'wvc-header-label' }, '通话'));
    }
    function SidebarCallAction(props) {
      const wide = Boolean(props && props.wide);
      return h('button', { type: 'button', className: 'wvc-side-btn' + (wide ? ' wvc-side-btn--wide' : ''), title: 'Whale Voice Call', 'aria-label': 'Whale Voice Call 语音通话', onClick: () => openCall('') }, PhoneIcon(17), wide ? h('span', null, 'Whale Voice Call') : null);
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
        if (!sessionId || preset !== 'whale-voice-call') return null;
        return h(React.Fragment, null,
          h('style', null, COMPOSER_CALL_CSS),
          h('button', { type: 'button', className: 'wvc-composer-call', style: { order: 1 }, title: '语音通话', 'aria-label': '语音通话', onClick: () => openCall(sessionId) }, PhoneIcon(18))
        );
      };
    }

    function CallOverlay() {
      const ui = useStore();
      const [boot, setBoot] = useState(null); const [sessions, setSessions] = useState([]); const [loadError, setLoadError] = useState('');
      const [snap, setSnap] = useState(EMPTY_SNAPSHOT); const [hasEngine, setHasEngine] = useState(false); const [dialogError, setDialogError] = useState('');
      const [textOpen, setTextOpen] = useState(false); const [textValue, setTextValue] = useState(''); const [busyAction, setBusyAction] = useState(false); const [nowTick, setNowTick] = useState(Date.now()); const [pickSessionId, setPickSessionId] = useState('');
      const engineRef = useRef(null); const fileInputRef = useRef(null); const overlayRef = useRef(null); const captionsRef = useRef(null); const bootRef = useRef(null);
      bootRef.current = boot;
      useEffect(() => {
        if (!ui.open) return undefined; let cancelled = false;
        setLoadError(''); setDialogError(''); setTextOpen(false); setTextValue(''); setPickSessionId(''); setNowTick(Date.now());
        api('bootstrap', { includeSessions: false }).then((value) => { if (cancelled) return; setBoot(value); }).catch((error) => { if (!cancelled) setLoadError(error && error.message || String(error)); });
        api('sessions.list').then((list) => { if (!cancelled) setSessions(sessionListItems(list)); }).catch(() => {});
        const timer = setTimeout(() => { try { if (overlayRef.current) overlayRef.current.focus(); } catch {} }, 80);
        return () => { cancelled = true; clearTimeout(timer); };
      }, [ui.open]);
      useEffect(() => { if (!ui.open) return undefined; const id = setInterval(() => setNowTick(Date.now()), 500); return () => clearInterval(id); }, [ui.open]);
      useEffect(() => { return () => { if (engineRef.current) { try { engineRef.current.destroy(); } catch {} engineRef.current = null; } }; }, []);
      useEffect(() => { const node = captionsRef.current; if (node) node.scrollTop = node.scrollHeight; }, [snap.captions.length, snap.phase, textOpen, ui.open]);
      const snapshot = snap || EMPTY_SNAPSHOT;
      function makeEngine() {
        if (engineRef.current) return engineRef.current;
        const preferred = bootRef.current && bootRef.current.settings && bootRef.current.settings.callMode === 'tap' ? 'tap' : 'auto';
        const engine = new VoiceCallEngine({ preferredMode: preferred, onSnapshot: (value) => { if (!engine.destroyed) { setSnap(value); setHasEngine(true); } } });
        engineRef.current = engine; setHasEngine(true); setSnap(engine.snapshot()); return engine;
      }
      function destroyEngine() { if (engineRef.current) { try { engineRef.current.destroy(); } catch {} engineRef.current = null; } setHasEngine(false); setSnap(EMPTY_SNAPSHOT); }
      const call = snapshot.call || (boot && boot.activeCall) || null;
      const enginePresent = Boolean(hasEngine && engineRef.current);
      const ended = snapshot.phase === 'ended';
      const connecting = snapshot.phase === 'connecting';
      const activeCall = Boolean(enginePresent && call && !ended);
      const inCallShell = Boolean(enginePresent && (activeCall || connecting || snapshot.phase === 'ending'));
      const resumeAvailable = Boolean(boot && boot.activeCall && !enginePresent);
      const selectedId = boot && boot.settings ? boot.settings.sessionId : '';
      const selectedSession = (sessions || []).find(item => item.id === selectedId) || (boot && boot.sessions || []).find(item => item.id === selectedId) || null;
      const requestedId = ui.requestedSessionId || ''; const requested = requestedId && requestedId !== selectedId ? (sessions || []).find(item => item.id === requestedId) || { id: requestedId, title: '当前会话' } : null;
      const pendingBind = Boolean(requested && !enginePresent && !resumeAvailable);
      const displaySession = call ? { id: call.sessionId, title: call.sessionTitle || sessionTitleFromList(sessions, call.sessionId) || '未命名会话' } : selectedSession;
      const displayModel = call && call.model ? call.model : displaySession && displaySession.model || null;
      const subtitle = displaySession ? '与 ' + modelText(displayModel) + ' · ' + displaySession.title : '还没有选定通话会话';
      const elapsed = call ? (ended || call.status === 'ended' ? (call.durationMs != null ? call.durationMs : Math.max(0, (call.endedAt || Date.now()) - call.startedAt)) : Math.max(0, nowTick - call.startedAt)) : 0;
      const captions = activeCall || ended ? snapshot.captions : (resumeAvailable ? (boot.activeCall.transcript || []).slice(-40) : []);
      const timerText = call ? formatClock(elapsed) : (connecting ? '接通中…' : '未拨号');
      const canClose = !activeCall && snapshot.phase !== 'ending';
      async function closeOverlay() { if (!canClose) return; const engine = engineRef.current; if (engine && snapshot.phase === 'connecting') { try { await engine.cancelStart(); } catch {} } destroyEngine(); setBoot(null); setSessions([]); setTextOpen(false); setTextValue(''); setPickSessionId(''); setDialogError(''); setLoadError(''); closeCallStore(); }
      useEffect(() => {
        if (!ui.open) return undefined;
        const handler = (event) => { if (event.key === 'Escape' && canClose) closeOverlay(); };
        document.addEventListener('keydown', handler); return () => document.removeEventListener('keydown', handler);
      }, [ui.open, canClose]);
      async function startCall() {
        if (busyAction) return; if (!boot) { setDialogError('设置还在读取，请稍候。'); return; }
        setDialogError(''); setTextOpen(false); setBusyAction(true); const engine = engineRef.current || makeEngine();
        try { await engine.start({ sessionId: boot.settings.sessionId || '' }); } finally { setBusyAction(false); }
      }
      async function resumeActiveCall() { if (busyAction || !boot || !boot.activeCall) return; setBusyAction(true); setDialogError(''); const engine = makeEngine(); try { await engine.attach(boot.activeCall); } finally { setBusyAction(false); } }
      async function endHostCall() { if (busyAction || !boot || !boot.activeCall) return; setBusyAction(true); setDialogError(''); try { await api('call.end', { callId: boot.activeCall.id }); const fresh = await api('bootstrap', { includeSessions: false }); setBoot(fresh); } catch (error) { setDialogError(error && error.message || String(error)); } finally { setBusyAction(false); } }
      async function bindSession(id) { if (!id || busyAction) return; setBusyAction(true); setDialogError(''); try { const result = await api('settings.save', { sessionId: id }); setBoot(prev => prev ? Object.assign({}, prev, { settings: result.settings, memory: result.memory || prev.memory, speech: result.speech || prev.speech, tts: result.tts || prev.tts }) : prev); if (result.selectedSession) setSessions(list => { const exists = list.some(item => item.id === result.selectedSession.id); return exists ? list.map(item => item.id === result.selectedSession.id ? Object.assign({}, item, result.selectedSession) : item) : [result.selectedSession].concat(list); }); } catch (error) { setDialogError(error && error.message || String(error)); } finally { setBusyAction(false); } }
      async function handlePrimary() { const engine = engineRef.current; if (!engine) return; if (snapshot.phase === 'speaking') { engine.interrupt(); return; } if (snapshot.lanFallback) { if (snapshot.phase === 'idle' && fileInputRef.current) fileInputRef.current.click(); return; } if (snapshot.preferredMode === 'tap') { if (snapshot.phase === 'idle') engine.startTap(); else if (snapshot.phase === 'recording') engine.stopTap(); return; } if (snapshot.preferredMode === 'auto' && snapshot.phase === 'idle' && !snapshot.muted) engine.startAuto(); }
      async function handleTextSend() { const engine = engineRef.current; const value = textValue.trim(); if (!engine || !value || snapshot.processing) return; const ok = await engine.sendText(value); if (ok) { setTextOpen(false); setTextValue(''); } }
      async function handleFileChange(event) { const file = event.target.files && event.target.files[0]; event.target.value = ''; const engine = engineRef.current; if (!engine || !file) return; setDialogError(''); setTextOpen(false); await engine.processRecorderBlob(file); }
      function handleToggleText() { if (snapshot.phase === 'thinking' || snapshot.phase === 'transcribing' || snapshot.phase === 'ending' || snapshot.phase === 'connecting' || !activeCall) return; setTextOpen(value => !value); }
      function handleToggleMode() { if (snapshot.lanFallback) { setDialogError('局域网 HTTP 下只能用系统录音器；公网 HTTPS 或电脑本机可直接实时开麦。'); return; } if (engineRef.current) engineRef.current.togglePreferredMode(); }
      function handleToggleMute() { if (engineRef.current) { setDialogError(''); engineRef.current.toggleMute(); } }
      function handleEnd() { const engine = engineRef.current; if (!engine) return; if (snapshot.phase === 'connecting') engine.cancelStart(); else engine.end(); }
      const waveActive = ['listening', 'recording', 'speaking'].includes(snapshot.phase);
      function renderWave() { return h('span', { className: 'wvc-wave' + (waveActive ? '' : ' wvc-wave--quiet'), 'aria-hidden': true }, [0, 1, 2, 3, 4].map(i => h('span', { key: i }))); }
      let phaseText = '';
      if (snapshot.status) phaseText = snapshot.status;
      else if (connecting) phaseText = '正在接通…'; else if (snapshot.phase === 'listening') phaseText = '我在听…'; else if (snapshot.phase === 'recording') phaseText = '正在听，再点一下结束'; else if (snapshot.phase === 'transcribing') phaseText = '正在听懂你的话…'; else if (snapshot.phase === 'thinking') phaseText = '我在想怎么回答…'; else if (snapshot.phase === 'speaking') phaseText = '正在说话…'; else if (snapshot.phase === 'ending') phaseText = '正在挂断…';
      function renderCaptions() {
        if (!captions || captions.length === 0) {
          let hint = '接通后，你和我的每一句话都会出现在这里。\n对话也会同步写进所选会话。';
          if (!boot) hint = loadError ? '读取设置失败。' : '正在读取通话设置…';
          else if (resumeAvailable) hint = '有一通正在进行的通话，点击“回到通话”继续。';
          else if (inCallShell && connecting) hint = '正在把电话接通，请稍候…';
          else if (inCallShell) hint = '电话已接通，说句话吧。\n你的语音转写与我的回答会一起写进所选通话会话。';
          else if (pendingBind) hint = '把当前会话设为通话会话后，绿色拨打键就可以使用了。';
          else if (!selectedId && !call) hint = '还没有选定通话会话。\n在下方选择一个会话，或到 DSH 设置里的 Whale Voice Call 里选择。';
          return h('div', { className: 'wvc-empty' }, hint);
        }
        return captions.map((entry, index) => h('div', { key: index + '-' + (entry.at || '') + '-' + (entry.role || ''), className: 'wvc-bubble ' + (entry.role === 'user' ? 'wvc-bubble--user' : 'wvc-bubble--assistant') }, h('span', { className: 'wvc-bubble-meta' }, entry.role === 'user' ? '你' : 'DEEPSEEK'), entry.text));
      }
      function renderActions() {
        if (snapshot.muted) return h('div', { className: 'wvc-action' }, h('div', { className: 'wvc-action-label' }, '已静音 · 点上方取消静音'));
        if (snapshot.phase === 'speaking') return h('div', { className: 'wvc-action' }, h('button', { type: 'button', className: 'wvc-primary wvc-primary--interrupt', onClick: handlePrimary, 'aria-label': '打断 AI 说话', title: '打断' }, StopIcon(26)), h('div', { className: 'wvc-action-label' }, '点一下打断'));
        if (snapshot.phase === 'listening') return h('div', { className: 'wvc-action' }, h('div', { className: 'wvc-primary wvc-primary--listening', role: 'status', 'aria-label': '正在听' }, WaveIcon(30)), h('div', { className: 'wvc-action-label' }, '说完我会自动回应'));
        if (snapshot.phase === 'recording') return h('div', { className: 'wvc-action' }, h('button', { type: 'button', className: 'wvc-primary wvc-primary--record', onClick: handlePrimary, 'aria-label': '结束录音并发送', title: '结束并发送' }, StopIcon(26)), h('div', { className: 'wvc-action-label' }, '再点一下结束并发送'));
        if (snapshot.phase === 'idle' || snapshot.phase === 'listening' || snapshot.phase === 'recording') {
          if (snapshot.lanFallback) return h('div', { className: 'wvc-action' }, h('button', { type: 'button', className: 'wvc-primary', onClick: handlePrimary, 'aria-label': '录音并发送', title: '录音并发送' }, MicIcon(29)), h('div', { className: 'wvc-action-label' }, '录音并发送'));
          return h('div', { className: 'wvc-action' }, h('button', { type: 'button', className: 'wvc-primary', onClick: handlePrimary, 'aria-label': '开始说话', title: '开始说话' }, MicIcon(29)), h('div', { className: 'wvc-action-label' }, snapshot.preferredMode === 'tap' ? '点一下说话' : '重新开始听'));
        }
        if (['connecting', 'transcribing', 'thinking', 'ending'].includes(snapshot.phase)) return h('div', { className: 'wvc-action' }, h('div', { className: 'wvc-primary', 'aria-hidden': true }, Spinner()), h('div', { className: 'wvc-action-label' }, snapshot.phase === 'ending' ? '正在挂断…' : snapshot.phase === 'connecting' ? '正在接通…' : snapshot.phase === 'transcribing' ? '正在听懂你的话…' : '正在想怎么回答…'));
        return null;
      }
      function renderControls() {
        if (!boot && !enginePresent) return h('div', { className: 'wvc-controls' }, h('div', { className: 'wvc-action' }, h('div', { className: 'wvc-primary' }, Spinner()), h('div', { className: 'wvc-action-label' }, '正在准备通话…')));
        if (resumeAvailable) return h('div', { className: 'wvc-controls' }, h('div', { className: 'wvc-action-label' }, '继续之前的电话，或把它挂断'));
        if (ended) return h('div', { className: 'wvc-controls' }, h('div', { className: 'wvc-ended-bar' }, h('div', { className: 'wvc-ended-title' }, '通话已结束 · ' + formatDurationText(call && call.durationMs || 0)), h('div', { className: 'wvc-resume-actions' }, h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', onClick: startCall, disabled: busyAction, style: { color: '#0c1322' } }, '再次拨打'), h('button', { type: 'button', className: 'wvc-btn wvc-btn--ghost', onClick: closeOverlay, style: { color: '#f2f7ff', borderColor: 'rgba(255,255,255,.2)' } }, '关闭'))));
        if (!inCallShell) {
          const noSession = !selectedId; const blockedByBind = pendingBind;
          return h('div', { className: 'wvc-controls' }, h('div', { className: 'wvc-action' }, h('button', { type: 'button', className: 'wvc-dial-btn', onClick: startCall, disabled: busyAction || !boot || noSession || blockedByBind, 'aria-label': blockedByBind ? '请先确认通话会话' : '拨打语音通话', title: blockedByBind ? '请先确认使用哪个通话会话' : noSession ? '请先选择通话会话' : '拨打' }, PhoneIcon(31)), h('div', { className: 'wvc-action-label' }, blockedByBind ? '先确认通话会话' : noSession ? '请先选定通话会话' : (busyAction ? '正在接通…' : '拨打'))));
        }
        return h('div', { className: 'wvc-controls' },
          h('div', { className: 'wvc-tool-row' },
            h('button', { type: 'button', className: 'wvc-tool', 'aria-pressed': snapshot.muted, onClick: handleToggleMute, disabled: snapshot.phase === 'ending' || connecting }, h('span', { className: 'wvc-tool-icon' }, snapshot.muted ? MuteIcon(22) : VolumeIcon(22)), h('span', null, snapshot.muted ? '取消静音' : '静音')),
            h('button', { type: 'button', className: 'wvc-tool', 'aria-pressed': snapshot.preferredMode === 'auto' && !snapshot.lanFallback, onClick: handleToggleMode, disabled: snapshot.lanFallback || snapshot.phase === 'ending' || connecting, title: snapshot.lanFallback ? '局域网 HTTP 只能使用系统录音器' : '切换自动免提 / 点按说话' }, h('span', { className: 'wvc-tool-icon' }, snapshot.lanFallback ? MicIcon(22) : snapshot.preferredMode === 'auto' ? WaveIcon(22) : MicIcon(22)), h('span', null, snapshot.lanFallback ? '系统录音器' : snapshot.preferredMode === 'auto' ? '自动免提' : '点按说话')),
            h('button', { type: 'button', className: 'wvc-tool', 'aria-pressed': textOpen, onClick: handleToggleText, disabled: snapshot.phase === 'ending' || connecting || snapshot.phase === 'thinking' || snapshot.phase === 'transcribing' }, h('span', { className: 'wvc-tool-icon' }, KeyboardIcon(22)), h('span', null, '文字'))
          ),
          renderActions(),
          h('button', { type: 'button', className: 'wvc-hang-btn', onClick: handleEnd, disabled: snapshot.phase === 'ending', 'aria-label': connecting ? '取消接通' : '挂断', title: connecting ? '取消接通' : '挂断' }, HangupIcon(29))
        );
      }
      let portal = null;
      if (ui.open) {
        const errorText = dialogError || loadError;
        const content = h('div', { className: 'wvc-phone' },
          h('div', { className: 'wvc-phone-top' }, h('div', { className: 'wvc-brand' }, 'WHALE VOICE CALL'), canClose ? h('button', { type: 'button', className: 'wvc-close-btn', 'aria-label': '关闭语音通话', title: '关闭', onClick: closeOverlay }, CloseIcon(16)) : null),
          h('div', { className: 'wvc-hero' },
            h('div', { className: 'wvc-avatar' }, WhaleMark()),
            h('div', { className: 'wvc-name' }, 'DeepSeek'),
            h('div', { className: 'wvc-sub', title: subtitle }, subtitle),
            h('div', { className: 'wvc-timer', style: call ? undefined : { fontSize: 22, fontWeight: 500, opacity: 0.68, marginTop: 18, marginBottom: 8 }, 'aria-label': call ? '通话计时' : '尚未拨号' }, timerText),
            h('div', { className: 'wvc-phase', 'aria-live': 'polite' }, phaseText, inCallShell || resumeAvailable || ended ? renderWave() : null),
            snapshot.memoryNotice && snapshot.memoryNotice.added && snapshot.memoryNotice.added.length ? h('div', { className: 'wvc-memory-pill', title: snapshot.memoryNotice.added.map(item => item.replace(/[。.!！;；]+$/, '')).join('；') }, '已记住 · ' + snapshot.memoryNotice.added.map(item => item.replace(/[。.!！;；]+$/, '')).join('；')) : null,
          ),
          pendingBind ? h('div', { className: 'wvc-bind-banner' }, h('span', null, '把《' + requested.title + '》设为通话会话？'), h('button', { type: 'button', onClick: () => bindSession(requested.id), disabled: busyAction }, busyAction ? '处理中…' : '设为通话会话')) : null,
          !pendingBind && boot && !selectedId && !requested && !call && !enginePresent && !resumeAvailable && !ended ? h('div', { className: 'wvc-bind-banner' }, h('select', { 'aria-label': '选择通话会话', value: pickSessionId, onChange: event => setPickSessionId(event.target.value), style: { flex: '1 1 160px', minWidth: 0, height: 34, borderRadius: 10, border: '1px solid rgba(255,255,255,.16)', background: 'rgba(10,18,34,.82)', color: '#f0f5ff', padding: '0 8px', fontSize: 12 } }, h('option', { value: '' }, (sessions || []).length ? '选择一个会话…' : '正在读取会话…'), (sessions || []).map(item => h('option', { key: item.id, value: item.id }, (item.title || '未命名会话') + ' · ' + modelText(item.model)))), h('button', { type: 'button', onClick: () => bindSession(pickSessionId), disabled: busyAction || !pickSessionId }, busyAction ? '处理中…' : '设为通话会话')) : null,
          resumeAvailable ? h('div', { className: 'wvc-resume-card' }, h('strong', { style: { fontSize: 14, fontWeight: 650 } }, '有一通正在进行的通话'), h('p', null, '与 ' + modelText(boot.activeCall.model) + ' · ' + (boot.activeCall.sessionTitle || '未命名会话') + ' · 已进行 ' + formatClock(Math.max(0, Date.now() - boot.activeCall.startedAt))), h('div', { className: 'wvc-resume-actions' }, h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', onClick: resumeActiveCall, disabled: busyAction, style: { color: '#0c1322' } }, busyAction ? '处理中…' : '回到通话'), h('button', { type: 'button', className: 'wvc-btn wvc-btn--ghost', onClick: endHostCall, disabled: busyAction, style: { color: '#f2f7ff', borderColor: 'rgba(255,255,255,.2)' } }, '挂断这通')) ) : null,
          errorText ? h('div', { className: 'wvc-error', role: 'alert' }, errorText) : null,
          h('div', { className: 'wvc-captions', ref: captionsRef, 'aria-live': 'polite', 'aria-label': '通话字幕' }, renderCaptions()),
          activeCall && textOpen ? h('div', { className: 'wvc-keyboard' }, h('input', { type: 'text', value: textValue, onChange: event => setTextValue(event.target.value), onKeyDown: event => { if (event.key === 'Enter' && !event.nativeEvent?.isComposing) { event.preventDefault(); handleTextSend(); } }, placeholder: '输入一句想说的话', 'aria-label': '键盘代说', autoFocus: true, disabled: snapshot.phase === 'thinking' || snapshot.phase === 'transcribing' }), h('button', { type: 'button', onClick: handleTextSend, disabled: !textValue.trim() || snapshot.phase === 'thinking' || snapshot.phase === 'transcribing' || snapshot.phase === 'speaking' }, '发送')) : null,
          renderControls(),
          h('input', { type: 'file', accept: 'audio/*', capture: 'microphone', ref: fileInputRef, className: 'wvc-file-input', style: { display: 'none' }, onChange: handleFileChange, tabIndex: -1, 'aria-hidden': true })
        );
        portal = h('div', { className: 'wvc-portal', ref: overlayRef, role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Whale Voice Call 语音通话', tabIndex: -1, onMouseDown: event => { if (event.target === event.currentTarget && canClose) closeOverlay(); } }, content);
      }
      return h(React.Fragment, null, h('style', null, CSS), portal && typeof document !== 'undefined' && document.body ? createPortal(portal, document.body) : portal);
    }

    const PERSONA_FIELDS = [
      { key: 'prompt', label: '人设提示词', placeholder: '写下你希望 TA 在通话里保持的身份、性格与说话方式。' },
    ];

    function SettingsPage() {
      const [boot, setBoot] = useState(null); const [sessions, setSessions] = useState([]); const [draft, setDraft] = useState(null);
      const [loading, setLoading] = useState(true); const [loadError, setLoadError] = useState(''); const [tab, setTab] = useState('call');
      const [notice, setNotice] = useState(''); const [saveError, setSaveError] = useState(''); const [saving, setSaving] = useState(false); const [refreshing, setRefreshing] = useState(false); const [cardBusy, setCardBusy] = useState(false);
      const [memLoaded, setMemLoaded] = useState(false); const [memLoading, setMemLoading] = useState(false); const [memSaving, setMemSaving] = useState(false); const [memPath, setMemPath] = useState(''); const [memContent, setMemContent] = useState(''); const [memHash, setMemHash] = useState(''); const [memExists, setMemExists] = useState(false); const [memAutoCount, setMemAutoCount] = useState(0);
      const [deploying, setDeploying] = useState(false); const [deployAttempted, setDeployAttempted] = useState(false); const [deployError, setDeployError] = useState('');
      const [ttsReasonOpen, setTtsReasonOpen] = useState(false); const [ttsRecheckNote, setTtsRecheckNote] = useState(''); const [personaRestoring, setPersonaRestoring] = useState(false);
      const [workspacesOpen, setWorkspacesOpen] = useState(false); const [workspaces, setWorkspaces] = useState([]); const [workspacesLoading, setWorkspacesLoading] = useState(false); const [workspacesError, setWorkspacesError] = useState('');
      const [pendingWorkspace, setPendingWorkspace] = useState(null); const [creatingWhale, setCreatingWhale] = useState(false); const [createWhaleError, setCreateWhaleError] = useState('');
      const liveSpeechPhase = deploymentPhase(boot && boot.speech);
      const liveSpeechBusy = DEPLOY_BUSY_PHASES.includes(liveSpeechPhase);
      const liveSpeechReady = Boolean(boot && boot.speech && boot.speech.ready);
      const liveTtsReady = Boolean(boot && boot.tts && boot.tts.ready);
      const noticeTimer = useRef(null);
      useEffect(() => () => clearTimeout(noticeTimer.current), []);
      function flash(message) { setNotice(message); clearTimeout(noticeTimer.current); noticeTimer.current = setTimeout(() => setNotice(''), 3500); }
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
      function patchPersona(key, value) { setDraft(current => current ? Object.assign({}, current, { persona: Object.assign({}, current.persona, { [key]: value }) }) : current); }
      function applySettingsResult(result) {
        setBoot(previous => previous ? Object.assign({}, previous, { settings: result.settings, memory: result.memory || previous.memory, speech: result.speech || previous.speech, tts: result.tts || previous.tts, activeCall: result.activeCall === undefined ? previous.activeCall : result.activeCall, personaUndoAvailable: typeof result.personaUndoAvailable === 'boolean' ? result.personaUndoAvailable : previous.personaUndoAvailable, defaultPersonaPrompt: typeof result.defaultPersonaPrompt === 'string' ? result.defaultPersonaPrompt : previous.defaultPersonaPrompt, lastSessionsRefreshAt: result.lastSessionsRefreshAt || previous.lastSessionsRefreshAt }) : previous);
        setDraft(cloneSettings(result.settings));
        if (result.selectedSession) setSessions(list => { const exists = list.some(item => item.id === result.selectedSession.id); return exists ? list.map(item => item.id === result.selectedSession.id ? Object.assign({}, item, result.selectedSession) : item) : [result.selectedSession].concat(list); });
      }
      async function saveSettings(patch, message) {
        if (saving) return; setSaving(true); setSaveError('');
        try { const result = await api('settings.save', patch); applySettingsResult(result); flash(message || '设置已保存'); }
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
        setDraft(current => current ? Object.assign({}, current, { persona: Object.assign({}, current.persona, { prompt }) }) : current);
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
      async function generateTodayCard() { setCardBusy(true); setSaveError(''); try { await api('cards.generate', {}); const cards = await api('cards.list'); setBoot(previous => previous ? Object.assign({}, previous, { cards }) : previous); flash('今日卡片已生成'); } catch (error) { setNotice(''); setSaveError(error && error.message || String(error)); } finally { setCardBusy(false); } }
      function changeTab(nextTab) { setSaveError(''); setNotice(''); setTab(nextTab); }
      if (loading) return h('div', { className: 'wvc-settings' }, h('style', null, CSS), h('div', { className: 'wvc-loading' }, Spinner(), '正在读取 Whale Voice Call 设置…'));
      if (loadError || !boot || !draft) return h('div', { className: 'wvc-settings' }, h('style', null, CSS), h('div', { className: 'wvc-kicker' }, 'WHALE VOICE CALL'), h('h2', { className: 'wvc-title' }, '鲸语来电'), h('div', { className: 'wvc-retry' }, h('div', { className: 'wvc-banner-error' }, '读取设置失败：' + (loadError || '未知错误')), h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', onClick: loadEverything }, '重试')));
      const speechReady = liveSpeechReady; const ttsReady = liveTtsReady;
      const speechBusyNow = deploying || liveSpeechBusy;
      const tabs = [['call', '通话与声音'], ['memory', '记忆'], ['persona', '人设'], ['cards', '卡片']];
      function renderTabs() {
        return h('div', { className: 'wvc-tabs', role: 'tablist', 'aria-label': 'Whale Voice Call 设置' }, tabs.map(item => h('button', { key: item[0], type: 'button', role: 'tab', 'aria-selected': tab === item[0], className: 'wvc-tab' + (tab === item[0] ? ' wvc-tab--active' : ''), onClick: () => changeTab(item[0]) }, item[1])));
      }
      function renderCallTab() {
        const selectedMissing = draft.sessionId && !(sessions || []).some(item => item.id === draft.sessionId);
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
              h('div', { className: 'wvc-field' }, h('label', { className: 'wvc-label', htmlFor: 'wvc-language-select' }, '合成输出的语言'), h('select', { id: 'wvc-language-select', className: 'wvc-select', value: draft.language, onChange: event => patchDraft({ language: event.target.value }) }, (boot.languages || []).map(item => h('option', { key: item.code, value: item.code }, item.label + (item.code === 'auto' ? '' : ' · ' + item.native)))), h('p', { className: 'wvc-hint' }, '若单独选定其中一种语言, 则AI仅能回答该限定语言')),
              h('div', { className: 'wvc-field' }, h('label', { className: 'wvc-label', htmlFor: 'wvc-voice-select' }, 'TA 的声音'), h('select', { id: 'wvc-voice-select', className: 'wvc-select', value: draft.voice, onChange: event => patchDraft({ voice: event.target.value }) }, (boot.voices || []).map(item => h('option', { key: item.id, value: item.id }, item.label))), h('p', { className: 'wvc-hint' }, 'DeepSeek 合成目前提供两种音色'))
            )
          ),
          h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-section-head' }, h('div', null, h('h3', { className: 'wvc-section-title' }, '通话能力'))),
            h('div', { className: 'wvc-row' }, h('div', { className: 'wvc-row-copy' }, h('div', { className: 'wvc-row-title' }, '允许联网搜索并打开结果网页'), h('div', { className: 'wvc-row-desc' }, '通话里只允许联网搜索和打开结果网页。文件读写、终端、桌面控制、浏览器操作、子代理与其他插件工具始终禁止，不能在这里打开；高级技术细节见插件说明。')), h('button', { type: 'button', role: 'switch', className: 'wvc-switch', 'aria-checked': Boolean(draft.allowSearch), 'aria-label': '允许联网搜索并打开结果网页', onClick: () => patchDraft({ allowSearch: !draft.allowSearch }) })),
            h('div', { className: 'wvc-row' }, h('div', { className: 'wvc-row-copy' }, h('div', { className: 'wvc-row-title' }, '默认说话方式'), h('div', { className: 'wvc-row-desc' }, '自动免提会等你说完后自动提交；点按说话则每句由你点按开始和结束。通话界面里随时可以切换。')), h('select', { className: 'wvc-select', style: { width: 142, flex: '0 0 auto' }, 'aria-label': '默认说话方式', value: draft.callMode, onChange: event => patchDraft({ callMode: event.target.value }) }, h('option', { value: 'auto' }, '自动免提'), h('option', { value: 'tap' }, '点按说话')))
          ),
          h('div', { className: 'wvc-inline-actions' }, h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', disabled: saving || selectedMissing, onClick: () => saveSettings({ sessionId: draft.sessionId, language: draft.language, voice: draft.voice, allowSearch: draft.allowSearch, callMode: draft.callMode }, '通话设置已保存') }, saving ? '保存中…' : '保存通话设置'))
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
            h('div', { className: 'wvc-inline-actions' }, h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', onClick: saveMemory, disabled: memSaving || memLoading }, memSaving ? '保存中…' : '保存记忆'), h('button', { type: 'button', className: 'wvc-btn wvc-btn--ghost', onClick: () => loadMemory(memPath), disabled: memLoading || memSaving }, '重新载入'))
          )
        );
      }
      function renderPersonaTab() {
        return h(React.Fragment, null,
          h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-section-head' }, h('div', null, h('h3', { className: 'wvc-section-title' }, '只给 TA 的人设'))),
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
        const cards = boot.cards || [];
        return h(React.Fragment, null,
          h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-row' }, h('div', { className: 'wvc-row-copy' }, h('div', { className: 'wvc-row-title' }, '每天 22:00 生成黑白杂志卡片'), h('div', { className: 'wvc-row-desc' }, '开启后，只为有已结束通话的日期生成，不给空白一天做卡。每天 22:00（Asia/Shanghai）执行；电脑不在线时下次启动补做，并标注计划与实际补做时间。22:00 之后的当日通话在挂断后会刷新当天卡片。每张卡始终是纯黑白编辑风。')), h('button', { type: 'button', role: 'switch', className: 'wvc-switch', 'aria-checked': Boolean(draft.cards.enabled), 'aria-label': '开启每天 22:00 卡片', onClick: () => patchDraft({ cards: Object.assign({}, draft.cards, { enabled: !draft.cards.enabled }) }) })),
            h('div', { className: 'wvc-inline-actions' }, h('button', { type: 'button', className: 'wvc-btn wvc-btn--primary', disabled: saving, onClick: () => saveSettings({ cards: { enabled: draft.cards.enabled } }, draft.cards.enabled ? '已开启每日卡片' : '已关闭每日卡片') }, saving ? '保存中…' : '保存卡片开关'), h('button', { type: 'button', className: 'wvc-btn', disabled: cardBusy || saving, onClick: generateTodayCard }, cardBusy ? '正在写 Diary…' : '生成或刷新今日卡片'))
          ),
          h('section', { className: 'wvc-section' },
            h('div', { className: 'wvc-section-head' }, h('div', null, h('h3', { className: 'wvc-section-title' }, '卡片库'), h('p', { className: 'wvc-hint' }, '每张卡片都在本机保存 PNG 与 SVG；点击下方按钮即可下载。Diary 由所选会话实际使用的模型根据人设与当天通话写成。'))),
            cards.length === 0 ? h('div', { className: 'wvc-empty-state' }, '还没有卡片。当天有已结束的通话后，22:00 会自动生成第一张；也可以先直接点上面的“生成或刷新今日卡片”。') : h('div', { className: 'wvc-gallery' }, cards.map(card => h('div', { key: card.date, className: 'wvc-card-tile' }, h('img', { src: cardUrl(card.date, 'png', false, card.generatedAt), alt: card.date + ' 黑白杂志卡片', loading: 'lazy' }), h('div', { className: 'wvc-card-actions' }, h('a', { className: 'wvc-btn wvc-btn--small', href: cardUrl(card.date, 'png', true, card.generatedAt), download: 'whale-voice-call-' + card.date + '.png' }, '下载 PNG'), h('a', { className: 'wvc-btn wvc-btn--small wvc-btn--ghost', href: cardUrl(card.date, 'svg', true, card.generatedAt), download: 'whale-voice-call-' + card.date + '.svg' }, '下载 SVG')), h('div', { className: 'wvc-card-info' }, card.date + ' · ' + (card.modelLabels || []).join(' / ') + ' · ' + card.durationText + ' · ' + (card.timingLabel || '') + (card.diaryPending ? ' · Diary 待补' : '')))))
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
      return h('div', { className: 'wvc-settings' },
        h('style', null, CSS),
        h('div', { className: 'wvc-toolbar' },
          h('div', null, h('div', { className: 'wvc-kicker' }, 'WHALE VOICE CALL'), h('h2', { className: 'wvc-title' }, '鲸语来电'), h('p', { className: 'wvc-lede' }, 'SenseVoice 在本地听懂你，DeepSeek 云端让回答出声。')),
          h('div', { className: 'wvc-toolbar-right' }, h('div', { className: 'wvc-status-row' },
            speechReady ? h('span', { className: 'wvc-badge' }, h('span', { className: 'wvc-badge__dot' }), 'SenseVoice 就绪') : (speechBusyNow ? h('span', { className: 'wvc-badge wvc-badge--busy', role: 'status' }, h('span', { className: 'wvc-badge__dot' }), 'SenseVoice 准备中…') : h('button', { type: 'button', className: 'wvc-badge wvc-badge--bad wvc-badge--action', onClick: startDeploy, disabled: deploying, 'aria-controls': 'wvc-deploy-panel', title: '点击部署本地 SenseVoice 模型' }, h('span', { className: 'wvc-badge__dot' }), 'SenseVoice 未就绪 | 点击部署')),
            ttsReady ? h('span', { className: 'wvc-badge' }, h('span', { className: 'wvc-badge__dot' }), 'DeepSeek 合成 就绪') : h('button', { type: 'button', className: 'wvc-badge wvc-badge--bad wvc-badge--action', onClick: toggleTtsReason, 'aria-expanded': ttsReasonOpen, 'aria-controls': 'wvc-cloud-notice', title: '查看 DeepSeek 云端合成未就绪的原因' }, h('span', { className: 'wvc-badge__dot' }), 'DeepSeek 合成 未就绪 | 查看原因')
          ))
        ),
        deploying || liveSpeechBusy || deployAttempted ? renderDeployPanel() : null,
        renderCloudNotice(),
        renderTabs(),
        notice ? h('div', { className: 'wvc-toast', role: 'status' }, notice) : null,
        saveError ? h('div', { className: 'wvc-banner-error', role: 'alert' }, saveError) : null,
        tab === 'call' ? renderCallTab() : tab === 'memory' ? renderMemoryTab() : tab === 'persona' ? renderPersonaTab() : renderCardsTab(),
        renderNewSessionDialog()
      );
    }

    function apply(ctx) {
      const sessions = ctx.sessions;
      ctx.slots.inject('shell.overlay', () => ctx.slots.register({ name: 'shell.overlay', id: 'whale-voice-call-overlay', order: 80 }, CallOverlay));
      ctx.slots.inject('settings.section', () => ctx.slots.register({ name: 'settings.section', id: 'whale-voice-call', order: 80, label: () => 'Whale Voice Call' }, SettingsPage));
      ctx.slots.inject('conversation.input.right', () => ctx.slots.register({ name: 'conversation.input.right', id: 'whale-voice-call-composer-call', order: 50, label: () => '语音通话' }, createComposerCallAction(sessions)));
    }

    return { inject: ['slots', 'sessions'], apply, __test: { VoiceCallEngine, blobToPcm16, pcm16ToBase64, formatRefreshTime, deploymentProgress, deploymentFailureReason, deploymentStepLabel, formatBytes } };
  },
});
