/** Whale Voice Call Host entry: one authenticated prefix route, all state owned by VoiceCallHost. */
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { API_PREFIX, VoiceCallHost } from './src/host.js';

export const name = 'whale-voice-call';
export const inject = ['webServer', 'sessions', 'sessionQuery', 'sessionController', 'agents', 'agentDefaultModel', 'agentPresets', 'workspaceRegistry', 'llm', 'speechToText', 'textToSpeech'];

export function apply(ctx, config = {}) {
  const pluginRoot = path.dirname(fileURLToPath(import.meta.url));
  const host = new VoiceCallHost(ctx, { ...config, pluginRoot, enablePhoneHttps: true });
  let disposed = false;
  const hostCleanup = ctx.effect(() => {
    return () => { if (disposed) return; disposed = true; try { host.dispose(); } catch (error) { console.warn('[whale-voice-call] dispose failed', error && error.message || error); } };
  }, 'whale-voice-call: host lifecycle');
  try {
    const registration = ctx.webServer.register({
      kind: 'prefix', path: API_PREFIX, auth: 'required',
      handler: (req, res) => { host.handle(req, res).catch((error) => { console.warn('[whale-voice-call] unhandled route failure', error && error.message || error); try { if (!res.headersSent) res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' }); res.end('internal error'); } catch {} }); },
    });
    ctx.effect(() => () => {
      try {
        if (typeof registration === 'function') registration();
        else if (registration && typeof registration.dispose === 'function') registration.dispose();
        else if (registration && typeof registration.then === 'function') registration.then((dispose) => { if (typeof dispose === 'function') dispose(); else if (dispose && typeof dispose.dispose === 'function') dispose.dispose(); }).catch(() => undefined);
      } catch (error) { console.warn('[whale-voice-call] route cleanup failed', error && error.message || error); }
    }, 'whale-voice-call: authenticated API route');
  } catch (error) {
    try { if (typeof hostCleanup === 'function') hostCleanup(); else if (hostCleanup && typeof hostCleanup.dispose === 'function') hostCleanup.dispose(); } catch {}
    throw error;
  }
}
