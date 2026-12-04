# Sound design for the TikTok cut of the Titanic story: VO + original score + CC0 effects + synthesized UI/impact sounds.
import numpy as np, subprocess, json, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 48000; import json; END = json.load(open("../pb/events.json"))["END"]; L = int(END * SR)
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
import unicodedata, re
E = json.load(open("../pb/events.json")); SHOTS = E["shots"]; S = [s["t0"] for s in SHOTS]
TM = json.load(open("../pbvo/timing.json")); WS = [w for s in TM for w in s["words"]]
def nr(w): w = unicodedata.normalize("NFD", w.lower()); return re.sub(r"[^a-z0-9]", "", "".join(c for c in w if unicodedata.category(c) != "Mn"))
def Wd(word, after=0.0): n = nr(word); return next(w[1] for w in WS if nr(w[0]) == n and w[1] >= after)
sfx = np.zeros((L, 2)); amb = np.zeros((L, 2))
def glitchs(d=0.25):
    rng = np.random.default_rng(7); n = int(d * SR); y = rng.normal(size=n) * (np.sign(np.sin(2 * np.pi * 23 * np.arange(n) / SR)) > 0)
    y = filt(y, lp=6000, hp=800) + 0.5 * np.sign(np.sin(2 * np.pi * 180 * np.arange(n) / SR)) * (np.arange(n) % 2400 < 1200)
    return rmsnorm(np.stack([y, np.roll(y, 200)], 1), -18)
def pop(): return rmsnorm(tone(520, 0.12, 30, ((1, 1), (2, .3))) + tone(780, 0.12, 40), -18)
def siren(d=2.5):
    t = np.arange(int(d * SR)) / SR; f = 750 + 350 * np.sin(2 * np.pi * 0.9 * t); y = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return rmsnorm(np.stack([y, y], 1), -20)
def thud(): return rmsnorm(boom(0.5, 160, 70) + 0.4 * src(R + "impact_0.mp3")[:int(0.5 * SR)], -14)
# transitions: whoosh, paper for tears, impact for flashes, glitch hits
for i, s in enumerate(SHOTS):
    t, tr = s["t0"], s["tr"]
    if tr in ("push", "pushup", "zoom", "iris"): place(sfx, src(R + "whoosh_%d.mp3" % (i % 3)), t - 0.15, -16, 0, 0.6, 0.01, 0.2, hp=300)
    elif tr == "tear": place(sfx, src(R + "paper_%d.mp3" % (i % 2)), t - 0.05, -12, 0.2, 0.6, 0.01, 0.2)
    elif tr == "flash": place(sfx, boom(1.0, 120, 45), t, -12); place(sfx, src(R + "whoosh_2.mp3"), t - 0.2, -14, 0, 0.5)
    for f in s["flash"]: place(sfx, src(R + "impact_0.mp3"), f, -12, 0, 1.2, 0.002, 0.4)
    for g in s["glitch"]: place(sfx, glitchs(0.25), g, -12)
place(sfx, boom(2.0, 70, 28), 0.0, -9); place(sfx, src(R + "pencil_0.mp3"), 0.1, -14, 0, 2.0, 0.05, 0.3)
place(sfx, src(R + "gate_0.mp3"), Wd("enferme") - 0.05, -8, 0, 1.2, 0.003, 0.4)
place(sfx, thud(), S[5] + 0.05, -6)
for w in ("tous", "ont", "echoue"): place(sfx, thud(), Wd(w, S[9] - 0.1), -8)
place(sfx, thud(), Wd("innocent"), -8)
place(sfx, src(R + "pencil_1.mp3"), Wd("geometriques"), -14, 0, 1.0, 0.05, 0.3)
place(sfx, src(R + "footsteps_1.mp3"), S[15], -16, 1, 1.6, 0.05, 0.2)
place(sfx, src(R + "whoosh_1.mp3"), S[16] + 0.35, -14, 0, 0.6); place(sfx, src(R + "splash_0.mp3"), Wd("riviere") + 0.05, -8, 0, 1.6, 0.003, 0.4)
place(amb, src(R + "wind_1.mp3"), S[16], -22, 10, S[17] - S[16], 0.2, 0.2)
place(sfx, siren(S[21] - S[18]), S[18], -16, fi=0.2, fo=0.4)
place(sfx, src(R + "impact_1.mp3"), Wd("cinq"), -6, 0, 0.8, 0.002, 0.3); place(sfx, thud(), Wd("cinq") + 0.02, -6)
place(sfx, src(R + "footsteps_0.mp3"), S[24], -16, 1, 1.3, 0.05, 0.2)
for k in range(15): place(sfx, pop(), S[40] + k * 1.6 / 15, -20)
place(sfx, thud(), Wd("evader"), -7); place(sfx, src(R + "gate_0.mp3"), S[35], -9, 0, 1.0, 0.003, 0.4)
place(sfx, thud(), S[39] + 0.55, -8)
place(sfx, shimmer(1.2), Wd("sur", S[43]), -10)
place(sfx, src(R + "scrape_0.mp3"), Wd("boulon"), -16, 0, 0.8, 0.05, 0.3)
place(amb, src(R + "murmur2_0.mp3"), S[45], -26, 5, S[48] - S[45], 0.2, 0.3, lp=2500)
place(amb, src(R + "rumble_0.mp3"), S[48], -18, 2, S[51] - S[48], 0.3, 0.3, lp=500)
for k in (0, 1, 2): place(sfx, pop(), S[50] + 0.2 + 0.12 * k, -16)
for k in (0, 1, 2): place(sfx, pop(), Wd("plans", S[42]) + 0.12 * k, -16)
h = S[53] + 1.1; place(sfx, pop(), h, -12); place(sfx, src(R + "glasses_0.mp3"), h + 0.6, -22, 0, 0.3)
# tag/plate pops
for w in ("lincoln", "john", "docteur", "tbag"): place(sfx, pop(), Wd(w), -17)

vo = load("../pbvo/vo_pb1.mp3")[:L]; vo = np.pad(vo, ((0, L - len(vo)), (0, 0)))
def ld(f): x = load(f)[:L]; return np.pad(x, ((0, max(0, L - len(x))), (0, 0)))
mus = ld("music/score_pb.wav"); mus = mus * np.sqrt(db(-19) ** 2 / (mus ** 2).mean())
w = int(0.05 * SR); e = np.sqrt(np.convolve(vo.mean(1) ** 2, np.ones(w) / w, "same")); act = (e > db(-40)).astype(float)
k = int(0.25 * SR); act = np.convolve(act, np.ones(k) / k, "same"); duck = db(-7 * np.clip(act * 1.5, 0, 1))
out = vo + (mus * duck[:, None] + sfx * (0.6 + 0.4 * duck[:, None]) + amb * duck[:, None]) * db(-3)
fe = int(0.6 * SR); out[-fe:] *= np.linspace(1, 0, fe)[:, None]
sf.write("mix_pb_raw.wav", out.astype(np.float32), SR); print("ok", np.abs(out).max())
