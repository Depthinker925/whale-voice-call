import numpy as np, wave, os, math, json
SR = 48000
OUT = 'whale-voice-call/artifacts/hangup-sounds'
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(20261228)

def smoothstep(x):
    x = np.clip(x, 0.0, 1.0)
    return x * x * (3 - 2 * x)

def fade(sig, a=0.012, r=0.08):
    n = len(sig); na = min(int(a*SR), n//2); nr = min(int(r*SR), n//2)
    env = np.ones(n)
    if na: env[:na] = smoothstep(np.linspace(0,1,na))
    if nr: env[-nr:] = smoothstep(np.linspace(1,0,nr))
    if np.ndim(sig) == 2: env = env[:, None]
    return sig * env

def lowpass(sig, cutoff, passes=2):
    a = math.exp(-2*math.pi*cutoff/SR)
    out = sig.copy()
    for _ in range(passes):
        y = np.empty_like(out); acc = 0.0
        for i in range(len(out)):
            acc = (1-a)*out[i] + a*acc
            y[i] = acc
        out = y
    return out

def conv_echo(sig, delay, gain, pan=0.0):
    n = len(sig); out = np.zeros((n + int(delay*SR), 2))
    s = sig * gain
    gl = math.sqrt((1-pan)/2); gr = math.sqrt((1+pan)/2)
    d = int(delay*SR)
    out[d:d+n,0] += s*gl; out[d:d+n,1] += s*gr
    return out

def place(track, sig, at, gain=1.0, pan=0.0):
    i = int(at*SR); n = len(sig)
    if i+n > len(track):
        track = np.vstack([track, np.zeros((i+n-len(track),2))])
    gl = math.sqrt((1-pan)/2); gr = math.sqrt((1+pan)/2)
    track[i:i+n,0] += sig*gain*gl
    track[i:i+n,1] += sig*gain*gr
    return track

def normalize(sig, target_rms_db=-21.0, peak_db=-2.5):
    rms = np.sqrt(np.mean(sig**2)) + 1e-12
    gain = 10**(target_rms_db/20)/rms
    sig = sig * gain
    m = np.max(np.abs(sig)) + 1e-12
    lim = 10**(peak_db/20)
    if m > lim: sig = sig * (lim/m)
    return sig

def save(name, sig):
    sig = np.asarray(sig, dtype=np.float64)
    if sig.ndim == 1: sig = np.column_stack([sig, sig])
    sig = normalize(sig)
    pcm = np.clip(sig * 32767.0, -32768, 32767).astype('<i2')
    path = os.path.join(OUT, name)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    rms = 20*math.log10(np.sqrt(np.mean(sig**2))+1e-12); peak = 20*math.log10(np.max(np.abs(sig))+1e-12)
    return {'file': name, 'duration': round(len(sig)/SR, 3), 'rmsDb': round(rms, 2), 'peakDb': round(peak, 2), 'bytes': os.path.getsize(path)}

def whale():
    dur = 2.1; t = np.arange(int(SR*dur))/SR; n = len(t)
    glide = (t/dur) ** 0.72
    f = 245 - 105*glide + 5.0*np.sin(2*np.pi*4.1*t) + 2.0*np.sin(2*np.pi*0.8*t)
    phase = 2*np.pi*np.cumsum(f)/SR
    call = np.sin(phase) + 0.30*np.sin(2*phase+0.4) + 0.12*np.sin(3*phase+1.1) + 0.08*np.sin(0.5*phase)
    env = smoothstep(np.clip(t/0.25,0,1)) * (0.72 + 0.28*np.exp(-t/1.1))
    call *= env * np.exp(-np.clip((t-1.1)/1.6,0,2.5))
    surf = lowpass(rng.standard_normal(n)*0.035, 650, 2) * np.exp(-t/1.4)
    base = lowpass(np.sin(2*np.pi*73.4*t)*0.25 + np.sin(2*np.pi*110*t)*0.15, 180, 1) * smoothstep(t/0.3) * np.exp(-t/2.3)
    dry = call + surf + base
    total = np.zeros((n + int(0.55*SR), 2))
    total = place(total, fade(dry, 0.02, 0.05), 0.0, 0.82, -0.10)
    total = place(total, fade(dry, 0.02, 0.05), 0.19, 0.20, 0.45)
    total = place(total, fade(dry, 0.02, 0.05), 0.37, 0.10, -0.45)
    return fade(total, 0.01, 0.3)

def wood():
    dur = 1.15; out = np.zeros((int(SR*dur), 2))
    for at, f0, gain, pan in [(0.02, 294.0, 1.0, -0.15), (0.30, 233.0, 0.85, 0.15)]:
        tt = np.arange(int(SR*0.55))/SR
        pitch = 1.0 + 0.035*np.exp(-tt/0.018)
        ph = 2*np.pi*np.cumsum(f0*pitch)/SR
        body = (np.sin(ph) + 0.42*np.exp(-tt/0.045)*np.sin(2.02*ph+0.3) + 0.18*np.exp(-tt/0.03)*np.sin(3.1*ph+0.8)) * np.exp(-tt/0.12)
        click = rng.standard_normal(len(tt)) * np.exp(-tt/0.004) * 0.22
        click = lowpass(click, 1600, 2)
        knock = fade(body + click, 0.002, 0.04)
        out = place(out, knock, at, gain, pan)
        out = place(out, lowpass(knock, 700, 2), at+0.085, gain*0.16, -pan)
    room = rng.standard_normal(len(out)) * 0.004
    out[:,0] += room; out[:,1] += np.roll(room, 113)
    return fade(out, 0.005, 0.12)

def glass():
    dur = 2.35; out = np.zeros((int(SR*dur), 2))
    for at, f0, gain, pan in [(0.02, 1318.5, 0.7, -0.35), (0.17, 1046.5, 0.85, 0.25), (0.34, 880.0, 1.0, -0.12), (0.55, 698.5, 0.65, 0.35)]:
        tt = np.arange(int(SR*1.6))/SR
        sig = np.zeros(len(tt))
        for ratio, amp, tau in [(1.0, 1.0, 0.52), (2.005, 0.22, 0.30), (3.01, 0.10, 0.18), (4.28, 0.055, 0.10), (6.7, 0.022, 0.06)]:
            detune = 1.0 + 0.0007*np.sin(2*np.pi*(3.1+ratio)*tt)
            sig += amp * np.sin(2*np.pi*f0*ratio*detune*tt + ratio*0.7) * np.exp(-tt/tau)
        att = smoothstep(np.clip(tt/0.006,0,1))
        sig *= att
        out = place(out, fade(sig, 0.002, 0.05), at, gain, pan)
        out = place(out, lowpass(sig, 2400, 1), at+0.13, gain*0.18, -pan)
        out = place(out, lowpass(sig, 1800, 1), at+0.27, gain*0.08, pan*0.5)
    air = lowpass(rng.standard_normal(len(out))*0.006, 4200, 1)
    out[:,0] += air; out[:,1] += np.roll(air, 317)
    return fade(out, 0.01, 0.25)

def tape():
    dur = 1.45; t = np.arange(int(SR*dur))/SR; n = len(t)
    stop_at = 0.74
    prog = np.clip(t/stop_at, 0, 1)
    pitch = np.where(t < stop_at, (1.0 - 0.62*prog**1.55), 0.38*np.exp(-(t-stop_at)/0.06))
    pitch *= 1.0 + 0.004*np.sin(2*np.pi*27*t) + 0.002*np.sin(2*np.pi*0.7*t)
    chord = np.zeros(n)
    for f0, amp in [(196.0, 0.55), (246.94, 0.42), (293.66, 0.34), (392.0, 0.20)]:
        ph = 2*np.pi*np.cumsum(f0*pitch)/SR
        chord += amp*(np.sin(ph) + 0.16*np.sin(2*ph+0.5))
    env = smoothstep(np.clip(t/0.015,0,1)) * np.exp(-np.clip((t-stop_at)/0.22,0,3))
    env *= np.where(t < stop_at, 1.0, np.exp(-(t-stop_at)/0.11))
    body = lowpass(chord*env, 2600, 1)
    click = rng.standard_normal(n) * np.exp(-t/0.0035) * 0.32
    click = lowpass(click, 2600, 2)
    hiss = lowpass(rng.standard_normal(n)*0.022, 5000, 1) * np.exp(-t/0.55) * smoothstep(np.clip(t/0.05,0,1))
    mono = body + click + hiss
    out = np.zeros((n+int(0.18*SR), 2))
    out = place(out, fade(mono, 0.004, 0.16), 0.0, 1.0, 0.0)
    out = place(out, fade(lowpass(mono, 1300, 2), 0.004, 0.1), 0.012, 0.28, 0.25)
    return fade(out, 0.005, 0.16)

def bubbles():
    dur = 1.85; out = np.zeros((int(SR*dur), 2))
    tpad = np.arange(int(SR*dur))/SR
    pad = (np.sin(2*np.pi*146.8*tpad) + 0.4*np.sin(2*np.pi*220*tpad)) * 0.06 * smoothstep(np.clip(tpad/0.2,0,1)) * np.exp(-tpad/1.3)
    pad = lowpass(pad, 600, 1)
    out = place(out, fade(pad, 0.01, 0.2), 0.0, 1.0, 0.0)
    for at, f0, gain, pan in [(0.02, 740.0, 0.85, -0.25), (0.20, 660.0, 0.8, 0.25), (0.40, 590.0, 0.75, -0.15), (0.62, 510.0, 0.7, 0.3), (0.85, 430.0, 0.65, -0.2), (1.10, 360.0, 0.55, 0.15)]:
        tt = np.arange(int(SR*0.28))/SR
        f = f0 * (1 + 0.55*smoothstep(tt/0.12)) + 14*np.sin(2*np.pi*17*tt)*np.exp(-tt/0.08)
        ph = 2*np.pi*np.cumsum(f)/SR
        sig = (np.sin(ph) + 0.22*np.sin(2*ph+0.6)) * np.exp(-tt/0.055) * smoothstep(np.clip(tt/0.003,0,1))
        out = place(out, fade(sig, 0.002, 0.03), at, gain, pan)
        out = place(out, lowpass(sig, 1400, 2), at+0.09, gain*0.14, -pan)
    water = lowpass(rng.standard_normal(len(out))*0.004, 1200, 2)
    out[:,0] += water; out[:,1] += np.roll(water, 191)
    return fade(out, 0.008, 0.2)

specs = [
    ('01-whale-lullaby.wav', '鲸鸣余韵', '低频鲸鸣缓慢下沉，带一点水面回响，最贴近鲸鱼娘，收束柔和。', -21.0, -2.5, whale),
    ('02-wood-knock.wav', '暖木轻扣', '两下温暖的木质轻扣，干脆、低调，不打扰通话余温。', -20.0, -2.5, wood),
    ('03-glass-chime.wav', '玻璃风铃', '几枚玻璃风铃音下行散开，清透、轻亮，尾音较长。', -22.0, -3.0, glass),
    ('04-tape-stop.wav', '磁带收线', '柔和和弦随磁带停转一起下滑，复古、有“挂断收尾”的仪式感。', -20.0, -2.5, tape),
    ('05-bubble-farewell.wav', '气泡告别', '几颗气泡依次下潜，下面是安静的水波，俏皮、带鲸鱼主题。', -21.0, -2.5, bubbles),
]
meta = []
for name, title, desc, rms, peak, fn in specs:
    sig = fn()
    rms0 = np.sqrt(np.mean(sig**2)) + 1e-12
    gain = 10**(rms/20)/rms0
    sig = sig * gain
    m = np.max(np.abs(sig)) + 1e-12; lim = 10**(peak/20)
    if m > lim: sig *= lim/m
    pcm = np.clip(sig * 32767.0, -32768, 32767).astype('<i2')
    path = os.path.join(OUT, name)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    r = 20*math.log10(np.sqrt(np.mean(sig**2))+1e-12); p = 20*math.log10(np.max(np.abs(sig))+1e-12)
    meta.append({'file': name, 'title': title, 'description': desc, 'duration': round(len(sig)/SR, 3), 'rmsDb': round(r, 2), 'peakDb': round(p, 2), 'bytes': os.path.getsize(path)})
with open(os.path.join(OUT, 'candidates.json'), 'w', encoding='utf-8') as f:
    json.dump(meta, f, ensure_ascii=False, indent=2)
lines = ['<!doctype html>', '<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>鲸语来电 · 挂断音候选</title>',
'<style>body{font-family:system-ui,"Microsoft YaHei",sans-serif;background:#f5f6f8;color:#1c2430;margin:0;padding:40px 24px}main{max-width:760px;margin:auto}h1{font-size:26px;margin:0 0 8px}p.lead{color:#5b6675;margin:0 0 28px}.card{background:#fff;border-radius:16px;padding:22px 24px;margin:14px 0;box-shadow:0 6px 24px rgba(26,42,64,.08)}h2{font-size:18px;margin:0 0 4px}.meta{color:#7b8796;font-size:13px;margin-bottom:10px}.desc{color:#384455;line-height:1.65;margin:0 0 12px}audio{width:100%}code{background:#eef1f5;padding:2px 6px;border-radius:6px;font-size:12px}</style></head><body><main>',
'<h1>挂断音候选 · 5 套</h1><p class="lead">先试听并告诉我编号。确认前不会把任何一套接入插件。所有音频均为本次本地合成，不含第三方版权素材。</p>']
for i, m in enumerate(meta, 1):
    lines += ['<section class="card">', f'<h2>{i}. {m["title"]}</h2>', f'<div class="meta">{m["duration"]} 秒 · 48 kHz 立体声 16-bit WAV · 文件 <code>{m["file"]}</code></div>', f'<p class="desc">{m["description"]}</p>', f'<audio controls preload="metadata" src="{m["file"]}"></audio>', '</section>']
lines += ['</main></body></html>']
with open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8') as f: f.write('\n'.join(lines))
print(json.dumps(meta, ensure_ascii=False, indent=2))