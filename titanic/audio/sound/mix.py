# Sound design for "24 heures avant — Titanic": VO + original score + CC0 effects + synthesized UI/impact sounds.
import numpy as np, subprocess, json, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 48000; END = 72.45; L = int(END * SR)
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
sfx = np.zeros((L, 2)); amb = np.zeros((L, 2))
# hook (0–3.2): night sea and wind over the ice field, distant
place(amb, src(R + "sea2_1.mp3"), 0, -14, 0, 3.4, 0.3, 0.4, lp=1500); place(amb, src(R + "wind_1.mp3"), 0, -18, 5, 3.4, 0.3, 0.4)
place(sfx, boom(2.0), 2.46, -14.5)
outs_mute = (3.05, 3.8)
# rewind (3.2–3.8)

# dock (3.8–5.1): cheering crowd and the ship's horn
place(amb, src(R + "dockcrowd2_1.mp3"), 3.8, -14, 2, 1.45, 0.05, 0.3); place(sfx, src(R + "horn3_0.mp3"), 3.85, -8, 0.3, 1.5, 0.05, 0.4, lp=3000)
# route map (5.1–6.5): a ping as each port lights up
place(sfx, src(R + "whoosh_0.mp3"), 5.02, -16, 0, 0.6)
for t, f in [(5.2, 587.3), (5.55, 698.5), (5.9, 932.3), (6.28, 1046.5)]: place(sfx, bellnote(f), t, -9)
place(sfx, src(R + "whoosh_2.mp3"), 6.45, -14, 0, 0.5)
# saloon, third class, staircase, suite, cabin (6.5–13.4)
place(amb, src(R + "engine2_0.mp3"), 6.5, -20, 0, 0.8, 0.1, 0.1, lp=600)
place(amb, src(R + "chatter_1.mp3"), 7.27, -16, 10, 0.75, 0.05, 0.1); place(sfx, src(R + "glasses_0.mp3"), 7.35, -14, 0, 1.0)
place(amb, src(R + "murmur2_0.mp3"), 8.0, -20, 4, 1.4, 0.05, 0.1); place(amb, src(R + "engine2_0.mp3"), 8.0, -18, 3, 1.4, 0.05, 0.1, lp=600)
place(amb, src(R + "chatter_0.mp3"), 9.37, -17, 3, 2.15, 0.05, 0.15); place(sfx, src(R + "glasses_0.mp3"), 10.55, -16, 0, 1.0)
place(amb, src(R + "engine2_0.mp3"), 11.5, -16, 8, 1.9, 0.1, 0.2, lp=500); place(sfx, src(R + "groan2_2.mp3"), 11.8, -24, 0, 1.5, 0.2, 0.4, lp=2500)
# newspaper (13.4–16.15): paper and the watch ticking
place(sfx, src(R + "paper_0.mp3"), 13.38, -10, 0, 1.4, 0.01, 0.3); place(amb, src(R + "clock_1.mp3"), 13.5, -20, 0, 2.6, 0.2, 0.2)
# crow's nest (16.15–18.47): wind and the sea far below
place(amb, src(R + "wind_1.mp3"), 16.15, -14, 20, 2.35, 0.1, 0.15); place(amb, src(R + "sea2_1.mp3"), 16.15, -18, 10, 2.35, 0.1, 0.15, lp=1200)
# flash-back on the quay (18.47–23.71): water lapping, a glint on the key, the padlock
place(amb, src(R + "hullwash_1.mp3"), 18.47, -18, 2, 3.9, 0.1, 0.2); place(sfx, src(R + "footsteps_1.mp3"), 18.6, -24, 1, 2.2, 0.1, 0.3, lp=2000)
place(sfx, shimmer(1.3), 20.9, -10); place(sfx, src(R + "gate_0.mp3"), 22.4, -22, 0, 0.6, 0.005, 0.2, lp=4000, hp=300)
place(amb, src(R + "wind_0.mp3"), 22.35, -22, 4, 1.4, 0.2, 0.2)
# warnings (23.71–27.31): the Marconi room keys, then each ship's message on the map
place(sfx, morse("-.-. --.-  .. -.-. .  .. -.-. ."), 23.75, -12); place(sfx, morse("-- ... --.  .. -.-. .", f=820), 24.6, -16)
for i, (t, f) in enumerate(zip([25.42, 25.6, 25.77, 25.93, 26.09], [587.3, 698.5, 932.3, 1174.7, 1396.9])): place(sfx, bellnote(f, 1.0), t, -11, pan=0.3 * (i % 2 * 2 - 1))
place(sfx, boom(1.6, 55, 30), 26.32, -20); place(sfx, bellnote(1174.7, 1.4), 26.52, -10)
# the captain (27.31–28.55), the bow at full speed (28.55–30.3)
place(amb, src(R + "engine2_0.mp3"), 27.31, -16, 12, 1.3, 0.1, 0.1, lp=500)
place(amb, src(R + "sea2_0.mp3"), 28.55, -8, 30, 1.75, 0.15, 0.08); place(amb, src(R + "wind_1.mp3"), 28.55, -14, 40, 1.75, 0.15, 0.08)
place(sfx, riser(1.6), 28.62, -12)
# 23h40: the bell (three strokes), the iceberg, the bridge telegraph, the turn
place(amb, src(R + "wind_1.mp3"), 30.3, -16, 50, 5.3, 0.05, 0.2); place(amb, src(R + "sea2_1.mp3"), 30.3, -20, 40, 5.3, 0.05, 0.2, lp=1200)
for t in (30.45, 30.9, 31.35): place(sfx, src(R + "bell_1.mp3"), t, -6, 0, 1.6, 0.003, 0.4)
place(sfx, ring(1.0), 33.25, -8); place(sfx, src(R + "groan2_2.mp3"), 34.0, -16, 0, 1.5, 0.1, 0.3)
# impact (35.75): metal, ice grinding along the hull, water rushing in
place(sfx, boom(2.6, 80, 26), 35.75, -2); place(sfx, src(R + "impact_2.mp3"), 35.74, -7, 0, 2.0, 0.003, 0.6); place(sfx, src(R + "impact_0.mp3"), 35.75, -8, 0, 2.5, 0.003, 0.8)
place(sfx, src(R + "scrape_1.mp3"), 35.9, -10, 1, 1.9, 0.1, 0.5, lp=3500); place(sfx, src(R + "ice_1.mp3"), 35.85, -12, 0, 1.9, 0.05, 0.5)
place(sfx, src(R + "flood_1.mp3"), 36.97, -10, 2, 1.3, 0.1, 0.6)
# hologram 1 (37.63–40.88): the scan, water filling, third class in gold, the gates in red
place(sfx, scan(0.65), 37.9, -10); place(sfx, src(R + "flood_1.mp3"), 37.98, -22, 6, 0.9, 0.2, 0.3, lp=700)
place(sfx, ping(1320), 38.43, -10); place(sfx, ping(880), 38.88, -12); place(sfx, ping(1320), 39.93, -10)
place(sfx, tone(440, 0.18, 6, ((1, 1), (3, 0.4))), 40.08, -16); place(sfx, tone(440, 0.18, 6, ((1, 1), (3, 0.4))), 40.3, -16); place(sfx, ping(1100), 40.23, -10)
# corridor, the gate, waiting (40.88–46.02)
place(amb, src(R + "flood_1.mp3"), 40.88, -12, 8, 1.55, 0.03, 0.2); place(sfx, src(R + "running_0.mp3"), 40.9, -10, 0, 1.5, 0.03, 0.2)
place(sfx, src(R + "panic_0.mp3"), 40.88, -18, 3, 1.5, 0.05, 0.2)
for t in (42.45, 42.95, 43.3): place(sfx, src(R + "gate_0.mp3"), t, -10, 0, 0.6, 0.005, 0.2)
place(sfx, src(R + "panic_1.mp3"), 42.4, -18, 4, 1.25, 0.05, 0.2)
place(amb, src(R + "murmur2_0.mp3"), 43.62, -18, 20, 2.45, 0.1, 0.4, lp=2500)
for t, g, lp in [(43.72, -11, None), (44.1, -14, 5000), (44.55, -12, None), (44.95, -15, 4000), (45.35, -12, None), (45.75, -16, 4500)]: place(sfx, src(R + "gate_0.mp3"), t, g, 0, 0.55, 0.005, 0.2, lp=lp, pan=0.25 * np.sin(t * 7))
place(sfx, src(R + "panic_1.mp3"), 43.62, -22, 10, 2.4, 0.1, 0.4); place(amb, src(R + "engine2_0.mp3"), 43.62, -20, 15, 2.45, 0.1, 0.4, lp=400)
# the owners' office, the plan (46.02–50.14)
place(amb, src(R + "clock_0.mp3"), 46.02, -16, 0, 4.1, 0.1, 0.3); place(sfx, src(R + "pencil_0.mp3"), 48.15, -12, 0, 1.6, 0.02, 0.3)
# the boat deck (50.14–51.98)
place(amb, src(R + "murmur2_1.mp3"), 50.14, -16, 10, 1.9, 0.1, 0.3); place(amb, src(R + "wind_1.mp3"), 50.14, -18, 60, 1.9, 0.1, 0.3)
# hologram 2 (51.98–56.05): scan, 20 boats light up orange, the crowd overflows
place(sfx, scan(0.65), 52.45, -10)
for i in range(20): place(sfx, ping(660 + 33 * i, 0.35), 53.33 + i * (0.95 / 19), -14, pan=0.4 * np.sin(i))
place(sfx, src(R + "panic_0.mp3"), 54.08, -24, 10, 1.4, 0.4, 0.4, lp=900)
for t in (53.48, 54.48, 55.08): place(sfx, ping(1320), t, -10)
# the half-empty boat goes down (56.05–58.37)
place(amb, src(R + "wind_1.mp3"), 56.05, -16, 70, 2.3, 0.05, 0.2)
for t in (56.2, 57.1, 57.8): place(sfx, src(R + "creak_0.mp3"), t, -12, 0, 1.0, 0.02, 0.3)
place(sfx, src(R + "panic_2.mp3"), 56.05, -22, 0, 2.3, 0.1, 0.2)
# the fight for the boats (58.37–64.18)
place(sfx, src(R + "panic_0.mp3"), 58.37, -12, 15, 5.8, 0.1, 0.3); place(sfx, src(R + "panic_2.mp3"), 60.13, -16, 5, 4.0, 0.2, 0.3)
# the jump (64.18–66.05)
place(sfx, src(R + "scream_0.mp3"), 64.5, -10, 0, 1.4, 0.01, 0.4); place(sfx, src(R + "splash_0.mp3"), 65.85, -6, 0, 1.6, 0.003, 0.4)
place(sfx, src(R + "whoosh_0.mp3"), 64.4, -16, 0, 1.0)
# the break (66.05–67.77): groaning steel, the crack, sparks
place(sfx, src(R + "groan2_2.mp3"), 66.05, -6, 0, 1.2, 0.05, 0.3); place(sfx, src(R + "groan3_0.mp3"), 66.1, -10, 2, 1.6, 0.1, 0.4, lp=2000)
place(sfx, boom(2.5, 75, 25), 67.05, -2); place(sfx, src(R + "crack2_1.mp3"), 67.02, -2, 0, 1.3); place(sfx, src(R + "ice_0.mp3"), 67.05, -10, 0, 1.5, 0.003, 0.5); place(sfx, src(R + "impact_2.mp3"), 67.05, -8, 0, 1.5)
# the stern goes down (67.77–69.87)
place(sfx, src(R + "rumble2_0.mp3"), 67.6, -6, 2, 2.4, 0.2, 0.3); place(sfx, src(R + "flood_1.mp3"), 67.9, -10, 3, 2.0, 0.3, 0.3)
place(sfx, src(R + "panic_0.mp3"), 67.77, -24, 25, 2.1, 0.2, 0.3, lp=1500)
# under the sea (69.87–END)
place(amb, src(R + "underwater_1.mp3"), 69.82, -8, 5, END - 69.82, 0.1, 0.5); place(sfx, src(R + "bubbles_1.mp3"), 69.9, -12, 0, 2.5, 0.05, 0.6)
place(sfx, src(R + "rumble2_0.mp3"), 69.87, -10, 10, END - 69.87, 0.2, 0.6, lp=300)

# ---- music: duck under the voice ----
vo = load("../vo/vo_titanic_v4.mp3")[:L]; vo = np.pad(vo, ((0, L - len(vo)), (0, 0)))
def ld(f): x = load(f)[:L]; return np.pad(x, ((0, max(0, L - len(x))), (0, 0)))
mus_s, mus_p = ld("music/score_sus.wav"), ld("music/score_perc.wav")   # sustained bed / plucked-percussive parts
mus = mus_s + mus_p; g0 = np.sqrt((rmsnorm(mus, -21) ** 2).mean() / (mus ** 2).mean())
mus, mus_s, mus_p = mus * g0, mus_s * g0, mus_p * g0
# section trims so every part of the score sits about 12 dB under the voice
gz = np.zeros(L)
for t0, t1, g in [(3.75, 13.4, 7), (13.4, 23.7, 3), (40.9, 46.0, 2), (46.0, 52.0, 5), (52.0, 58.0, 3), (69.87, END, 7)]: gz[int(t0 * SR):int(t1 * SR)] = g
gz = np.convolve(gz, np.ones(int(0.3 * SR)) / int(0.3 * SR), "same"); mus = mus * db(gz)[:, None]; mus_s = mus_s * db(gz)[:, None]; mus_p = mus_p * db(gz)[:, None]
w = int(0.05 * SR); e = np.sqrt(np.convolve(vo.mean(1) ** 2, np.ones(w) / w, "same")); act = (e > db(-40)).astype(float)
k = int(0.25 * SR); act = np.convolve(act, np.ones(k) / k, "same"); duck = db(-7 * np.clip(act * 1.5, 0, 1))
def levelg(x, ratio=0.6, win=1.5, lo=-8, hi=12):
    w2 = int(win * SR); env = np.sqrt(np.convolve((x ** 2).mean(1), np.ones(w2) / w2, "same") + 1e-10); edb = 20 * np.log10(env)
    tgt = np.median(edb[edb > -60]); g = np.clip((tgt - edb) * ratio, lo, hi); g[edb < -60] = 0
    g = np.convolve(g, np.ones(int(0.6 * SR)) / int(0.6 * SR), "same"); return db(g)[:, None]
gl = levelg(mus); mus_s, mus_p = mus_s * gl, mus_p * gl; amb = amb * levelg(amb, 0.5)   # leveller gain from the whole score, applied to both parts
hk = np.zeros(L); hk[:int(3.15 * SR)] = 4; hk[int(2.4 * SR):int(3.15 * SR)] = 1.2; hk = np.convolve(hk, np.ones(int(0.15 * SR)) / int(0.15 * SR), "same"); mus_s = mus_s * db(hk)[:, None]; mus_p = mus_p * db(hk)[:, None]
z2 = np.zeros(L)
for t0, t1, g in [(13.4, 23.71, 3), (23.71, 29.45, 4.5), (29.45, 30.3, -1.5)]: z2[int(t0 * SR):int(t1 * SR)] = g
z2 = np.convolve(z2, np.ones(int(0.3 * SR)) / int(0.3 * SR), "same"); mus_s = mus_s * db(z2)[:, None]   # raise the bed only
mus = mus_s + mus_p
duck[:int(3.1 * SR)] = np.maximum(duck[:int(3.1 * SR)], db(-4))
mus_bg = mus * duck[:, None]
mix_bg = sfx * (0.6 + 0.4 * duck[:, None]) + amb * duck[:, None]
# underwater: everything but the voice goes muffled from 69.87
# the hook note rings through the rewind and fades to silence by 3.8 (no tape stop on the music)
a0, a1 = int(3.05 * SR), int(3.8 * SR); fd = np.ones(L); fd[a0:a1] = np.cos(np.linspace(0, np.pi / 2, a1 - a0)) ** 0.8; fd[a1:int(3.82 * SR)] = 0
mus_bg = mus_bg * fd[:, None]
s = int(69.87 * SR); mix_bg[s:] = filt(mix_bg[s - SR:], lp=600)[SR:]; mus_bg[s:] = filt(mus_bg[s - SR:], lp=600)[SR:]
vo_n = rmsnorm(vo, -16) if False else vo
# tape stop: the end of the hook slows to a halt (pitch falls), 3.05–3.45
s0, n2 = int(3.05 * SR), int(0.4 * SR); seg = mix_bg[s0:s0 + int(0.6 * SR)].copy()
sp = np.linspace(1.0, 0.0, n2) ** 1.4; pos = np.cumsum(sp); pos = pos / pos[-1] * (len(seg) * 0.45)
ts = np.stack([np.interp(pos, np.arange(len(seg)), seg[:, c]) for c in (0, 1)], 1) * np.linspace(1, 0.2, n2)[:, None]
s3 = int(3.05 * SR); mix_bg[s3:s3 + n2] = ts; mix_bg[s3 + n2:int(3.8 * SR)] = 0
# reversed swell (a soft reverse cymbal made from filtered noise), 3.35–3.82, into the dock
n3 = int(0.47 * SR); t3 = np.arange(n3) / SR; nz = np.random.default_rng(7).normal(size=(n3, 2))
sw = filt(nz, lp=2500, hp=120) * ((t3 / t3[-1]) ** 3)[:, None]; sw = rmsnorm(sw, -22) * db(4)
s4 = int(3.35 * SR); mix_bg[s4:s4 + n3] += sw * np.linspace(0.6, 1.4, n3)[:, None]

mix_bg = mix_bg + mus_bg
out = vo + mix_bg * db(-3)

fe = int(0.25 * SR); out[-fe:] *= np.linspace(1, 0, fe)[:, None]
sf.write("mix_raw.wav", out.astype(np.float32), SR)
sf.write("stem_music.wav", (mus * duck[:, None]).astype(np.float32), SR); sf.write("stem_sfx.wav", (sfx + amb).astype(np.float32), SR)
print("ok", out.shape, np.abs(out).max())
