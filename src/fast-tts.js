/** Fast call speech via the local Python edge-tts package, with DeepSeek cloud TTS as host fallback. */
import { spawn } from 'node:child_process';

/** One voice pair per language: [female, male]. */
const EDGE_VOICES = {
  zh: ['zh-CN-XiaoxiaoNeural', 'zh-CN-YunxiNeural'],
  yue: ['zh-HK-HiuMaanNeural', 'zh-HK-WanLungNeural'],
  en: ['en-US-AvaNeural', 'en-US-AndrewNeural'],
  ja: ['ja-JP-NanamiNeural', 'ja-JP-KeitaNeural'],
  ko: ['ko-KR-SunHiNeural', 'ko-KR-InJoonNeural'],
  ms: ['ms-MY-YasminNeural', 'ms-MY-OsmanNeural'],
  ar: ['ar-SA-ZariyahNeural', 'ar-SA-HamedNeural'],
  id: ['id-ID-GadisNeural', 'id-ID-ArdiNeural'],
  th: ['th-TH-PremwadeeNeural', 'th-TH-NiwatNeural'],
  vi: ['vi-VN-HoaiMyNeural', 'vi-VN-NamMinhNeural'],
};

/** Infer a language for Edge voice selection when settings.language is auto. */
export function detectEdgeLanguage(text) {
  const source = String(text || '');
  if (/[\u3040-\u30ff]/.test(source)) return 'ja';
  if (/[\uac00-\ud7af]/.test(source)) return 'ko';
  if (/[\u0600-\u06ff]/.test(source)) return 'ar';
  if (/[\u0e00-\u0e7f]/.test(source)) return 'th';
  if (/[\u4e00-\u9fff]/.test(source)) return 'zh';
  return 'en';
}

export function resolveEdgeVoice(voiceKey, language, text) {
  const female = String(voiceKey || 'stella') !== 'tide';
  const code = language && language !== 'auto' ? String(language) : detectEdgeLanguage(text);
  const pair = EDGE_VOICES[code] || EDGE_VOICES.en;
  return female ? pair[0] : pair[1];
}

const EDGE_SCRIPT = [
  'import sys, json, asyncio, edge_tts',
  'async def main():',
  '    data = json.loads(sys.stdin.buffer.read().decode("utf-8"))',
  '    communicate = edge_tts.Communicate(data["text"], data["voice"])',
  '    out = sys.stdout.buffer',
  '    async for chunk in communicate.stream():',
  '        if chunk.get("type") == "audio":',
  '            out.write(chunk["data"])',
  '            out.flush()',
  'asyncio.run(main())',
].join('\n');

function runProcess(command, args, { input, timeoutMs = 30000, signal } = {}) {
  return new Promise((resolve, reject) => {
    let child;
    try { child = spawn(command, args, { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true }); }
    catch (error) { reject(error); return; }
    const out = []; let err = Buffer.alloc(0); let settled = false; let timer = null;
    const finish = (fn, value) => { if (settled) return; settled = true; if (timer) clearTimeout(timer); if (signal) { try { signal.removeEventListener('abort', onAbort); } catch {} } fn(value); };
    const onAbort = () => { try { child.kill('SIGKILL'); } catch {} finish(reject, signal && signal.reason instanceof Error ? signal.reason : new Error('aborted')); };
    if (signal) { if (signal.aborted) { onAbort(); return; } signal.addEventListener('abort', onAbort, { once: true }); }
    timer = setTimeout(() => { try { child.kill('SIGKILL'); } catch {} finish(reject, new Error('edge-tts process timeout')); }, timeoutMs);
    if (timer && typeof timer.unref === 'function') timer.unref();
    child.stdout.on('data', (chunk) => out.push(chunk));
    child.stderr.on('data', (chunk) => { if (err.length < 8192) err = Buffer.concat([err, chunk]).subarray(0, 8192); });
    child.on('error', (error) => finish(reject, error));
    child.on('close', (code) => { if (code === 0) finish(resolve, Buffer.concat(out)); else finish(reject, new Error('edge-tts exited ' + code + (err.length ? ': ' + err.toString('utf8').slice(-400) : ''))); });
    try { if (input !== undefined) child.stdin.write(input); child.stdin.end(); } catch (error) { finish(reject, error); }
  });
}

/** Locate a Python that can import edge_tts. Returns null when unavailable so the host can fall back. */
export async function findEdgePython(env = process.env) {
  const candidates = [];
  if (env && env.WHALE_VOICE_CALL_PYTHON) candidates.push({ command: String(env.WHALE_VOICE_CALL_PYTHON), args: [] });
  candidates.push({ command: 'python', args: [] }, { command: 'python3', args: [] }, { command: 'py', args: ['-3'] });
  for (const candidate of candidates) {
    try {
      await runProcess(candidate.command, [...candidate.args, '-c', 'import edge_tts'], { timeoutMs: 6000 });
      return candidate;
    } catch {}
  }
  return null;
}

/** Synthesize the complete text to one MP3 buffer. The caller plays it only after the whole file arrives. */
export async function synthesizeEdge({ python, text, voice, timeoutMs = 30000, signal } = {}) {
  if (!python || !python.command) throw new Error('Python edge-tts not available');
  const payload = JSON.stringify({ text: String(text || ''), voice: String(voice || 'zh-CN-XiaoxiaoNeural') });
  const audio = await runProcess(python.command, [...(python.args || []), '-X', 'utf8', '-c', EDGE_SCRIPT], { input: payload, timeoutMs, signal });
  if (!audio || audio.length === 0) throw new Error('edge-tts returned no audio');
  return audio;
}

export { EDGE_VOICES, EDGE_SCRIPT };
