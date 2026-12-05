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

def buzz(d):  # tattoo machine
    t = np.arange(int(d * SR)) / SR; y = np.sign(np.sin(2 * np.pi * 118 * t)) * 0.5 + np.sin(2 * np.pi * 236 * t) * (0.7 + 0.3 * np.sin(2 * np.pi * 6 * t))
    return rmsnorm(np.stack([filt(y, lp=2400)] * 2, 1), -20)
def tick(): return rmsnorm(tone(2400, 0.05, 80) + tone(1200, 0.05, 60), -18)
def click(): return rmsnorm(tone(3000, 0.05, 120) + tone(900, 0.05, 80), -18)
# light transition sounds
for i, s in enumerate(SHOTS):
    t, tr = s["t0"], s["tr"]
    if tr in ("push", "pushup", "zoom", "iris"): place(sfx, src(R + "whoosh_%d.mp3" % (i % 3)), t - 0.15, -27, 0, 0.5, 0.01, 0.2, hp=400)
    elif tr == "tear": place(sfx, src(R + "paper_%d.mp3" % (i % 2)), t - 0.05, -22, 0.2, 0.5, 0.01, 0.2)
    elif tr == "flash": place(sfx, src(R + "whoosh_2.mp3"), t - 0.2, -24, 0, 0.5)
    for g in s["glitch"]: place(sfx, glitchs(0.22), g, -26)
def W_(w, a=0.0): return Wd(w, a)
# hook: tattoo machine, blueprint pencil
place(sfx, buzz(W_("plan") - 0.1), 0.0, -24, fi=0.05, fo=0.15)
place(sfx, src(R + "pencil_0.mp3"), W_("plan"), -22, 0, 1.0, 0.05, 0.3)
st = lambda t, g=-17: place(sfx, thud(), t, g)
# stamps (soft thuds)
for w, a in [("banque", 0), ("enferme", 0), ("tue", 0), ("recours", 0), ("echoue", 0), ("innocent", 0), ("execute", 0), ("resister", 0), ("faux", 0), ("evader", 0), ("complique", 0), ("dangereux", 0), ("lenlevent", 0)]:
    try: st(W_(w, a) + (0.3 if w == "enferme" else 0.0))
    except StopIteration: pass
place(sfx, ring(0.9), W_("braque"), -26, fo=0.3)
place(sfx, src(R + "gate_0.mp3"), W_("enferme") - 0.05, -15, 0, 1.0, 0.003, 0.4)
# title: the one strong moment of the intro
tt = W_("prison", 3.0); place(sfx, boom(2.0, 70, 28), tt, -10); place(sfx, shimmer(1.2), tt + 0.05, -18)
place(sfx, src(R + "footsteps_1.mp3"), W_("cest") if False else W_("michael", 3.0) - 0.6, -26, 1, 0.8, 0.05, 0.2)
place(sfx, glitchs(0.2), W_("mort"), -24)
place(sfx, src(R + "whoosh_1.mp3"), W_("frere", W_("laccuse")) - 0.1, -22, 0, 0.6)
place(sfx, src(R + "pencil_1.mp3"), W_("sortir"), -22, 0, 0.9, 0.05, 0.3)
place(sfx, src(R + "pencil_0.mp3"), W_("structure"), -22, 0, 1.2, 0.05, 0.3)
place(sfx, src(R + "pencil_1.mp3"), W_("geometriques"), -22, 0, 1.0, 0.05, 0.3)
for k in range(3): place(sfx, pop(), W_("vide") + 0.15 + 0.05 * k, -24)
place(sfx, src(R + "whoosh_1.mp3"), W_("jette") + 0.2, -22, 0, 0.5); place(sfx, src(R + "splash_0.mp3"), W_("riviere") + 0.05, -16, 0, 1.4, 0.003, 0.4)
place(sfx, ring(0.8), W_("braque", W_("riviere")), -27, fo=0.3)
place(sfx, siren(3.0), W_("police"), -28, fi=0.3, fo=0.6)
for k in range(10): place(sfx, tick(), W_("attend") + k * 0.12, -24)
place(sfx, src(R + "impact_1.mp3"), W_("cinq"), -6, 0, 0.8, 0.002, 0.3); place(sfx, thud(), W_("cinq") + 0.02, -6)  # the sentence falls
place(sfx, src(R + "footsteps_0.mp3"), W_("fox", W_("cinq")) - 0.3, -26, 1, 1.0, 0.05, 0.2)
place(sfx, src(R + "gate_0.mp3"), W_("cellule"), -20, 0, 1.0, 0.003, 0.4)
for k in range(20): place(sfx, pop(), W_("purger") + 0.05 + k * 0.045, -28)
st(W_("peine") + 0.6, -18)
place(sfx, click(), W_("john"), -20)
place(sfx, pop(), W_("origami") - 0.6, -22)
st(W_("cache"), -22)
place(sfx, src(R + "gate_0.mp3"), W_("derriere"), -18, 0, 1.0, 0.003, 0.4)
place(sfx, src(R + "footsteps_1.mp3"), W_("linfirmerie") - 0.8, -26, 1, 0.9, 0.05, 0.2)
for k in range(15): place(sfx, pop(), W_("comme") + k * 1.4 / 15, -28)
place(sfx, shimmer(1.0), W_("les", W_("mieux")) , -20)
place(sfx, src(R + "scrape_0.mp3"), W_("boulon"), -22, 0, 0.8, 0.05, 0.3)
place(amb, src(R + "rumble_0.mp3"), W_("pire"), -24, 2, W_("michael", W_("parler")) - W_("pire"), 0.3, 0.3, lp=500)
for k in range(12): place(sfx, pop(), W_("tout", W_("comment")) + 0.05 + 0.07 * k, -28)
for w in ("lincoln", "john", "docteur", "tbag", "sucre"):
    try: place(sfx, pop(), W_(w), -24)
    except StopIteration: pass
fin = W_("nous", END - 6); place(sfx, boom(1.6, 80, 30), fin, -13); place(sfx, pop(), fin + 1.6, -16)
vo = load("../pbvo/vo_pb1.mp3")[:L]; vo = np.pad(vo, ((0, L - len(vo)), (0, 0)))
def ld(f): x = load(f)[:L]; return np.pad(x, ((0, max(0, L - len(x))), (0, 0)))
mus = ld("music/score_pb2.wav"); mus = mus * np.sqrt(db(-27) ** 2 / (mus ** 2).mean())
w = int(0.05 * SR); e = np.sqrt(np.convolve(vo.mean(1) ** 2, np.ones(w) / w, "same")); act = (e > db(-40)).astype(float)
k = int(0.25 * SR); act = np.convolve(act, np.ones(k) / k, "same"); duck = db(-7 * np.clip(act * 1.5, 0, 1))
out = vo + (mus * duck[:, None] + sfx * (0.6 + 0.4 * duck[:, None]) + amb * duck[:, None]) * db(-3)
fe = int(0.6 * SR); out[-fe:] *= np.linspace(1, 0, fe)[:, None]
sf.write("mix_pb2_raw.wav", out.astype(np.float32), SR); print("ok", np.abs(out).max())
