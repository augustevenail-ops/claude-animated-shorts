# Sound design for the TikTok cut of the Titanic story: VO + original score + CC0 effects + synthesized UI/impact sounds.
import numpy as np, subprocess, json, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 48000; END = 69.28; L = int(END * SR)
def load(f):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
def db(x): return 10 ** (x / 20)
def rmsnorm(a, target=-20):
    r = np.sqrt((a ** 2).mean() + 1e-12); return a * db(target) / r
def filt(a, lp=None, hp=None):
    if lp: a = sosfilt(butter(4, lp, "low", fs=SR, output="sos"), a, axis=0)
    if hp: a = sosfilt(butter(2, hp, "high", fs=SR, output="sos"), a, axis=0)
    return a
CACHE = {}
def src(f):
    if f not in CACHE: CACHE[f] = rmsnorm(load(f))
    return CACHE[f]
def place(bus, a, t, g=0, off=0.0, dur=None, fi=0.02, fo=0.05, lp=None, hp=None, loop=False, pan=0.0):
    a = a[int(off * SR):]
    if dur is not None:
        n = int(dur * SR)
        if loop and len(a) < n: a = np.concatenate([a] * (n // len(a) + 1))
        a = a[:n]
    a = filt(a.copy(), lp, hp) * db(g)
    n = len(a); e = np.ones(n); i, o = int(fi * SR), int(fo * SR)
    if i: e[:min(i, n)] = np.linspace(0, 1, min(i, n))
    if o: e[-min(o, n):] = np.minimum(e[-min(o, n):], np.linspace(1, 0, min(o, n)))
    a = a * e[:, None] * np.array([1 - max(0, pan), 1 + min(0, pan)])
    s = int(t * SR); m = min(n, L - s)
    if m > 0: bus[s:s + m] += a[:m]
# ---- synthesized sounds ----
def tone(f, d, dec=8.0, harm=((1, 1),), att=0.003):
    t = np.arange(int(d * SR)) / SR; y = sum(a * np.sin(2 * np.pi * f * h * t) for h, a in harm) * np.exp(-dec * t)
    y[:int(att * SR)] *= np.linspace(0, 1, int(att * SR)); return np.stack([y, y], 1)
def ping(f=1320, d=0.6): return rmsnorm(tone(f, d, 9, ((1, 1), (2, 0.35), (3, 0.12))) + 0.5 * tone(f * 1.5, d, 14), -18)
def bellnote(f, d=1.2):
    a = tone(f, d, 3.2, ((1, 1), (2.0, 0.18), (3.01, 0.06)), att=0.008); b = tone(f * 2.76, d * 0.5, 9, att=0.004); a[:len(b)] += 0.35 * b
    return rmsnorm(a, -20)
def boom(d=2.5, f0=70, f1=28):
    t = np.arange(int(d * SR)) / SR; f = f1 + (f0 - f1) * np.exp(-3 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-1.8 * t) + 0.4 * filt(np.random.default_rng(1).normal(size=len(t)), lp=180) * np.exp(-6 * t)
    return rmsnorm(np.stack([y, y], 1), -14)
def riser(d=1.7):
    t = np.arange(int(d * SR)) / SR; n = np.random.default_rng(2).normal(size=len(t)); out = np.zeros_like(n)
    for k in range(6): s0, s1 = k * len(t) // 6, (k + 1) * len(t) // 6; out[s0:s1] = filt(n[s0:s1], lp=400 + 1500 * k, hp=200 + 300 * k)
    sw = np.sin(2 * np.pi * np.cumsum(200 + 900 * (t / d) ** 2) / SR) * 0.3
    y = (out + sw) * (t / d) ** 2; return rmsnorm(np.stack([y, y], 1), -18)
def scan(d=0.65):
    t = np.arange(int(d * SR)) / SR; f = 300 + 2600 * (t / d); y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.25 + np.sin(2 * np.pi * np.cumsum(f * 0.5) / SR)
    y = filt(y, lp=5000) * np.sin(np.pi * t / d) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 38 * t)))
    return rmsnorm(np.stack([y, np.roll(y, 300)], 1), -18)
def morse(code, t0=0.0, f=720, u=0.055):
    seq = []; t = 0.0
    for ch in code:
        if ch == ".": seq.append((t, u)); t += 2 * u
        elif ch == "-": seq.append((t, 3 * u)); t += 4 * u
        else: t += 2 * u
    y = np.zeros(int((t + 0.1) * SR))
    for s, d in seq:
        n = int(d * SR); tt = np.arange(n) / SR; env = np.minimum(1, np.minimum(tt, d - tt) / 0.004)
        y[int(s * SR):int(s * SR) + n] += np.sin(2 * np.pi * f * tt) * env
    y = filt(y, lp=2500, hp=300); return rmsnorm(np.stack([y, y], 1), -20)
def ring(d=1.0, rate=18):  # engine-order telegraph: a fast double-bell trill
    t = np.arange(int(d * SR)) / SR; y = np.zeros_like(t)
    for k in range(int(d * rate)):
        s = int(k / rate * SR); tt = t[: len(t) - s]
        y[s:] += (np.sin(2 * np.pi * 2350 * tt) + 0.6 * np.sin(2 * np.pi * 3720 * tt) + 0.3 * np.sin(2 * np.pi * 5410 * tt)) * np.exp(-30 * tt)
    return rmsnorm(np.stack([y, y], 1), -18)
def shimmer(d=1.2):
    out = np.zeros((int(d * SR), 2))
    for k, f in enumerate([1760, 2217, 2637, 3520]): a = tone(f, d - 0.08 * k, 4); out[int(0.08 * k * SR):int(0.08 * k * SR) + len(a)] += a
    return rmsnorm(out, -20)

R = "raw/"

import sys, os; sys.path.insert(0, os.path.abspath("../ti")); import full3
sfx = np.zeros((L, 2)); amb = np.zeros((L, 2))
CUT = {n: (a, b) for n, q, a, b, mv in full3.S}
# a short whoosh on every snap-back cut (the fast pull-back on the characters), quiet, for pace
for n, q, a, b, mv in full3.S:
    if a < 0.1 or any(abs(a - h) < 0.05 for h in (7.24, 21.74, 34.18, 34.95, 49.10, 59.88, 60.90, 67.31)): continue
    place(sfx, src(R + "whoosh_%d.mp3" % (int(a * 10) % 3)), a - 0.12, -17 if "dz" in mv else -21, 0, 0.55, 0.01, 0.2, hp=300)
# hook: the key on the quay (0–2.09): water on the hull, the key's tinkle, a deep hit on frame 0
place(sfx, boom(2.0, 70, 28), 0.0, -9); place(amb, src(R + "hullwash_1.mp3"), 0, -16, 2, 2.1, 0.01, 0.1); place(sfx, shimmer(1.2), 0.25, -12)
# the montage (2.09–5.84): the bow at speed, the gates, the panic
place(amb, src(R + "sea2_0.mp3"), 2.09, -10, 30, 1.16, 0.02, 0.05); place(amb, src(R + "wind_1.mp3"), 2.09, -15, 40, 1.16, 0.02, 0.05)
for t in (3.3, 3.62, 3.95): place(sfx, src(R + "gate_0.mp3"), t, -11, 0, 0.5, 0.005, 0.2)
place(sfx, src(R + "panic_1.mp3"), 3.25, -18, 4, 1.18, 0.02, 0.1); place(sfx, src(R + "panic_0.mp3"), 4.43, -12, 15, 1.41, 0.02, 0.1)
# the rockets teaser (5.84–7.24): launch hiss and the bursts
place(sfx, riser(1.3), 5.9, -14)
for t in (6.15, 6.9): place(sfx, boom(0.8, 140, 60), t, -16); place(sfx, src(R + "crack_0.mp3"), t, -18, 0, 0.6, 0.003, 0.3, hp=800)
# error 1 (7.24–21.74)
place(sfx, src(R + "gate_0.mp3"), 7.3, -16, 0, 0.6, 0.005, 0.2, lp=4000, hp=300)
place(amb, src(R + "hullwash_1.mp3"), 8.29, -18, 2, 2.7, 0.1, 0.2); place(sfx, src(R + "footsteps_1.mp3"), 8.29, -14, 1, 2.7, 0.05, 0.2, lp=3000)
place(sfx, shimmer(1.3), 11.05, -10)
place(sfx, src(R + "gate_0.mp3"), 12.4, -14, 0, 0.6, 0.005, 0.2, lp=4000, hp=300)
place(amb, src(R + "wind_1.mp3"), 13.89, -14, 20, 5.8, 0.1, 0.2); place(amb, src(R + "sea2_1.mp3"), 13.89, -18, 10, 5.8, 0.1, 0.2, lp=1200)
place(amb, src(R + "wind_0.mp3"), 19.66, -16, 4, 2.1, 0.1, 0.2)
# error 2 (21.74–37.84): Marconi keys and the warning pings, the busy wireless room, the bow, the bell, the impact
place(sfx, morse("-.-. --.-  .. -.-. .  .. -.-. ."), 21.8, -14)
for i, t in enumerate([23.0, 23.4, 23.8, 24.2, 24.6, 25.0]): place(sfx, bellnote([587.3, 698.5, 880.0, 932.3, 1174.7, 1396.9][i], 0.9), t, -12, pan=0.3 * (i % 2 * 2 - 1))
place(sfx, morse("-- ... --.  .. -.-. .", f=820), 25.4, -15); place(sfx, morse(".--. .- ... ... . -. --. . .-.", f=760, u=0.045), 27.4, -14); place(sfx, morse(".-- . -.. -.. .. -. --.", f=700, u=0.045), 28.8, -15)
place(amb, src(R + "engine2_0.mp3"), 30.33, -16, 12, 1.46, 0.1, 0.1, lp=500)
place(amb, src(R + "wind_1.mp3"), 31.79, -15, 50, 2.4, 0.05, 0.2); place(amb, src(R + "sea2_1.mp3"), 31.79, -18, 40, 2.4, 0.05, 0.2, lp=1200)
for t in (31.95, 32.4, 32.85): place(sfx, src(R + "bell_1.mp3"), t, -7, 0, 1.4, 0.003, 0.4)
place(sfx, ring(0.6), 34.2, -9)
place(sfx, boom(2.6, 80, 26), 34.95, -2); place(sfx, src(R + "impact_2.mp3"), 34.94, -7, 0, 2.0, 0.003, 0.6); place(sfx, src(R + "impact_0.mp3"), 34.95, -8, 0, 2.0, 0.003, 0.8)
place(sfx, src(R + "scrape_1.mp3"), 35.1, -10, 1, 1.3, 0.1, 0.4, lp=3500); place(sfx, src(R + "ice_1.mp3"), 35.05, -12, 0, 1.3, 0.05, 0.4)
place(sfx, src(R + "flood_1.mp3"), 36.35, -9, 2, 1.5, 0.1, 0.4)
# the boats hologram (37.84–42.02): scan, 20 boats light up, the crowd
b0 = 37.84; place(sfx, scan(0.65), b0 + 0.47, -10)
for i in range(20): place(sfx, ping(660 + 33 * i, 0.35), b0 + 1.35 + i * (0.95 / 19), -15, pan=0.4 * np.sin(i))
for t in (1.5, 2.5, 3.1): place(sfx, ping(1320), b0 + t, -10)
place(sfx, src(R + "panic_0.mp3"), b0 + 2.1, -24, 10, 1.4, 0.4, 0.4, lp=900)
# the half-empty boat (42.02–45.46), the corridor and the gates (45.46–49.10)
place(amb, src(R + "wind_1.mp3"), 42.02, -16, 70, 3.4, 0.05, 0.2)
for t in (42.2, 43.3, 44.4): place(sfx, src(R + "creak_0.mp3"), t, -12, 0, 1.0, 0.02, 0.3)
place(amb, src(R + "flood_1.mp3"), 45.46, -13, 8, 1.9, 0.03, 0.2); place(sfx, src(R + "running_0.mp3"), 45.5, -11, 0, 1.8, 0.03, 0.2); place(sfx, src(R + "panic_0.mp3"), 45.46, -19, 3, 1.9, 0.05, 0.2)
for t, g in [(47.4, -10), (47.75, -13), (48.1, -11), (48.5, -14), (48.85, -12)]: place(sfx, src(R + "gate_0.mp3"), t, g, 0, 0.5, 0.005, 0.2, pan=0.25 * np.sin(t * 7))
# error 3 (49.10–57.96): rockets, the quiet deck of the Californian, the sleeping cabin
for t in (49.25, 49.95): place(sfx, riser(0.5), t - 0.45, -16); place(sfx, boom(0.9, 150, 60), t, -12); place(sfx, src(R + "crack_0.mp3"), t, -14, 0, 0.6, 0.003, 0.3, hp=800)
place(amb, src(R + "sea2_1.mp3"), 50.16, -16, 20, 3.3, 0.2, 0.2, lp=1500); place(amb, src(R + "wind_0.mp3"), 50.16, -20, 6, 3.3, 0.2, 0.2)
for t in (50.4, 51.3, 52.2): place(sfx, boom(1.0, 120, 50), t, -26, lp=600)
for t in (53.6, 54.3): place(sfx, boom(0.9, 150, 60), t, -14); place(sfx, src(R + "crack_0.mp3"), t, -16, 0, 0.6, 0.003, 0.3, hp=800)
place(amb, src(R + "clock_1.mp3"), 54.75, -16, 0, 2.2, 0.1, 0.2); place(amb, src(R + "engine2_0.mp3"), 54.75, -24, 5, 2.2, 0.2, 0.2, lp=300)
place(amb, src(R + "sea2_1.mp3"), 56.96, -18, 25, 1.0, 0.1, 0.2, lp=1200)
# morning (57.96–59.88), the break and the end (59.88–64.74)
place(amb, src(R + "sea_0.mp3"), 57.96, -16, 5, 1.92, 0.2, 0.2)
place(sfx, src(R + "groan2_2.mp3"), 59.88, -7, 0, 1.0, 0.05, 0.3); place(sfx, boom(2.5, 75, 25), 60.9, -3); place(sfx, src(R + "crack2_1.mp3"), 60.88, -3, 0, 1.0); place(sfx, src(R + "impact_2.mp3"), 60.9, -9, 0, 0.9)
place(sfx, src(R + "rumble2_0.mp3"), 61.72, -7, 2, 1.25, 0.1, 0.2); place(sfx, src(R + "flood_1.mp3"), 61.8, -11, 3, 1.1, 0.2, 0.2); place(sfx, src(R + "panic_0.mp3"), 61.72, -24, 25, 1.2, 0.2, 0.2, lp=1500)
place(amb, src(R + "underwater_1.mp3"), 62.9, -8, 5, 1.85, 0.1, 0.1); place(sfx, src(R + "bubbles_1.mp3"), 62.95, -12, 0, 1.8, 0.05, 0.2)
# "Et la clé ?" (64.74): silence, a tinkle; the auction (65.29–END): the room, the hammer on the price
place(sfx, shimmer(1.0), 64.78, -9)
place(amb, src(R + "murmur2_0.mp3"), 65.29, -24, 5, END - 65.29, 0.3, 0.4, lp=2500)
place(sfx, boom(0.6, 220, 120), 67.31, -14); place(sfx, src(R + "impact_1.mp3"), 67.31, -14, 0, 0.5, 0.002, 0.2, hp=500)

# ---- music ----
vo = load("../vo3/vo3.mp3")[:L]; vo = np.pad(vo, ((0, L - len(vo)), (0, 0)))
def ld(f): x = load(f)[:L]; return np.pad(x, ((0, max(0, L - len(x))), (0, 0)))
mus_s, mus_p = ld("music/score3_sus.wav"), ld("music/score3_perc.wav"); mus = mus_s + mus_p
g0 = np.sqrt(db(-19) ** 2 / (mus ** 2).mean()); mus = mus * g0
def levelg(x, ratio=0.55, win=1.5, lo=-8, hi=10):
    w2 = int(win * SR); env = np.sqrt(np.convolve((x ** 2).mean(1), np.ones(w2) / w2, "same") + 1e-10); edb = 20 * np.log10(env)
    tgt = np.median(edb[edb > -60]); g = np.clip((tgt - edb) * ratio, lo, hi); g[edb < -60] = 0
    g = np.convolve(g, np.ones(int(0.6 * SR)) / int(0.6 * SR), "same"); return db(g)[:, None]
mus = mus * levelg(mus); amb = amb * levelg(amb, 0.5)
w = int(0.05 * SR); e = np.sqrt(np.convolve(vo.mean(1) ** 2, np.ones(w) / w, "same")); act = (e > db(-40)).astype(float)
k = int(0.25 * SR); act = np.convolve(act, np.ones(k) / k, "same"); duck = db(-6 * np.clip(act * 1.5, 0, 1))
# "Et la clé ?": the music drops out for the question
q0, q1 = int(64.70 * SR), int(65.25 * SR); dip = np.ones(L); dip[q0:q1] = db(-14); dip = np.convolve(dip, np.ones(int(0.06 * SR)) / int(0.06 * SR), "same")
mix_bg = mus * (duck * dip)[:, None] + sfx * (0.6 + 0.4 * duck[:, None]) + amb * duck[:, None]
s = int(62.92 * SR); e2 = int(64.74 * SR); mix_bg[s:e2] = filt(mix_bg[s - SR:e2], lp=700)[SR:]
out = vo + mix_bg * db(-3)
fe = int(0.25 * SR); out[-fe:] *= np.linspace(1, 0, fe)[:, None]
sf.write("mix3_raw.wav", out.astype(np.float32), SR)
print("ok", out.shape, np.abs(out).max())
