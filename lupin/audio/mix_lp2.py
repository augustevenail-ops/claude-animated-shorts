# Sound design for the TikTok cut of the Lupin part 1: VO + original score + CC0 effects + synthesized UI/impact sounds.
import numpy as np, subprocess, json, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 48000; import json; END = json.load(open("../lp/events.json"))["END"]; L = int(END * SR)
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
E = json.load(open("../lp/events.json")); SHOTS = E["shots"]; S = [s["t0"] for s in SHOTS]
TM = json.load(open("../lpvo/timing.json")); WS = [w for s in TM for w in s["words"]]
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

rng = np.random.default_rng(5)
def swish(d=0.28, f0=600, f1=4000):  # short filtered-noise sweep, different each time
    n = int(d * SR); y = rng.normal(size=n); out = np.zeros(n); seg = 8
    for k in range(seg): a, b = k * n // seg, (k + 1) * n // seg; f = f0 + (f1 - f0) * k / seg; out[a:b] = filt(y[a:b], lp=f, hp=f * 0.3)
    out *= np.sin(np.pi * np.arange(n) / n) ** 2; return rmsnorm(np.stack([out, np.roll(out, 90)], 1), -20)
def blip(f=880, d=0.1): return rmsnorm(tone(f, d, 35, ((1, 1), (2, 0.25))) + tone(f * 1.5, d, 50), -20)
def stampS(): return rmsnorm(boom(0.25, 140, 80) + 0.6 * filt(src(R + "paper_0.mp3")[int(0.25 * SR):int(0.5 * SR)], hp=800), -18)
def static(d=0.5): n = int(d * SR); y = filt(rng.normal(size=n), lp=7000, hp=1500) * np.exp(-np.arange(n) / SR * 4); return rmsnorm(np.stack([y, y], 1), -20)
def chime(): return rmsnorm(tone(1568, 0.6, 7) + 0.6 * tone(2093, 0.6, 8), -20)
def boing(d=0.35): t = np.arange(int(d * SR)) / SR; f = 220 + 260 * np.exp(-12 * t); y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-8 * t); return rmsnorm(np.stack([y, y], 1), -20)
W_ = lambda w, a=0.0: Wd(w, a)
def at(w, a=0.0):
    try: return W_(w, a)
    except StopIteration: return None
def P(a, w, g, aa=0.0, dt=0.0, **k):
    t = at(w, aa)
    if t is not None: place(sfx, a, t + dt, g, **k)
def snap(): return rmsnorm(tone(1800, 0.06, 60) + 0.5 * filt(rng.normal(size=(int(0.06 * SR), 2)), hp=2500) * np.exp(-np.arange(int(0.06 * SR)) / SR * 60)[:, None], -18)
def cock(): return rmsnorm(np.concatenate([snap(), np.zeros((int(0.07 * SR), 2)), snap()]), -18)
def gavel(): a = boom(0.3, 220, 120); a[:3840] += 0.5 * tone(900, 0.08, 50); return rmsnorm(a, -14)
def sparkle(): return shimmer(0.7)
def cash(): return rmsnorm(np.concatenate([tone(2637, 0.08, 30), tone(3136, 0.5, 6)]), -18)
def counter(d): # fast mechanical ticks for the rolling numbers
    out = np.zeros((int(d * SR), 2)); n = int(d * 22)
    for k in range(n): a = tick(); s0 = int(k / 22 * SR); m = min(len(a), len(out) - s0); out[s0:s0 + m] += a[:m]
    return rmsnorm(out, -20)
# transitions: tears -> paper, push -> varied swish, zoom -> rising swish, flash -> nothing (the image speaks)
for i, s in enumerate(SHOTS):
    t, tr = s["t0"], s["tr"]
    if tr == "tear": place(sfx, src(R + "paper_%d.mp3" % (i % 2)), t - 0.05, -24, 0.2, 0.45, 0.01, 0.2)
    elif tr in ("push", "pushup"): place(sfx, swish(0.22 + 0.08 * (i % 3), 400 + 150 * (i % 4), 3000 + 600 * (i % 3)), t - 0.12, -29)
    elif tr == "zoom": place(sfx, swish(0.35, 300, 6000), t - 0.2, -28)
    elif tr == "iris": place(sfx, chime(), t, -26)
    for g in s["glitch"]: place(sfx, glitchs(0.2), g, -28)
    if tr == "whip": place(sfx, swish(0.3, 300, 7000), t - 0.12, -25)
    elif tr == "spin": place(sfx, swish(0.45, 200, 5000), t - 0.15, -26); place(sfx, chime(), t + 0.1, -32)
    for pk, gg in (("punch", -31), ("punch2", -30)):
        if s.get(pk): place(sfx, swish(0.16, 1500, 7000), s[pk] - 0.07, gg); place(sfx, tick(), s[pk], gg - 2)
# ---- picture-driven effects (Lupin) ----
place(sfx, blip(880), 0.05, -24)
P(src(R + "scrape_0.mp3"), "menage", -32, dur=0.9, fo=0.3, lp=3000)                    # mop on parquet
P(glitchs(0.2), "derobe", -26)
P(sparkle(), "collier", -22)
m_ = W_("marieantoinette"); place(sfx, swish(0.3, 500, 5000), m_ + 0.45, -22); place(sfx, stampS(), m_ + 0.6, -20)   # snatched + VOLÉ
place(sfx, blip(988), m_, -24)
P(src(R + "wind_1.mp3"), "plein", -32, dur=1.4, off=6, fi=0.2, fo=0.4)                  # night at the Louvre
P(stampS(), "louvre", -22, dt=0.15)
P(src(R + "murmur2_1.mp3"), "soir", -34, dur=1.8, off=10, fi=0.2, fo=0.3, lp=2500)       # auction crowd
P(blip(784), "vente", -24)
P(boing(), "pere", -26)                                                                  # thought bubble
P(src(R + "footsteps_1.mp3"), "cest", -27, dur=0.7, off=1)
P(blip(880), "assane", -24, aa=W_("cest"))
tt = W_("lupin"); place(sfx, boom(1.6, 70, 30), tt, -22); place(sfx, stampS(), tt, -22)  # TITLE
P(blip(1175), "saison", -26)
P(counter(0.8), "en", -26, aa=W_("partie"))                                              # 2021 -> 1995
P(chime(), "quatorze", -26)
P(blip(698), "babakar", -24)
P(src(R + "pencil_0.mp3"), "arrive", -26, dur=0.9, fo=0.3)                               # route drawn on the map
P(boing(0.25), "senegal", -26, dt=0.5)                                                   # pin
P(src(R + "scrape_2.mp3"), "devient", -26, dur=0.7, fo=0.3)                              # car brakes
P(cash(), "riche", -24, dt=-0.3)
P(blip(830), "madame", -25)
P(swish(0.3, 800, 5000), "livre", -24, aa=W_("choisir"))
P(sparkle(), "arsene", -23)
P(src(R + "creak_0.mp3"), "collier", -28, aa=W_("peu"), dur=0.8)                         # safe door
P(glitchs(0.2), "disparait", -26); P(stampS(), "disparait", -21)
P(blip(622), "hubert", -24)
P(stampS(), "chauffeur", -22, aa=W_("accuse"))
c = W_("condamne"); place(sfx, gavel(), c - 0.05, -19); place(sfx, src(R + "impact_1.mp3"), c, -20, 0, 0.6, 0.002, 0.3)  # verdict
P(src(R + "gate_0.mp3"), "meurt", -24, dt=-0.2, dur=0.9, fi=0.003, fo=0.4)               # bars
P(src(R + "wind_0.mp3"), "retrouve", -34, dur=1.6, off=4, fi=0.2, fo=0.4)                # rain, alone
P(chime(), "innocent", -23)
P(src(R + "rewind_0.mp3"), "vingtcinq", -26, dur=1.0, fo=0.3)
P(counter(1.1), "vingtcinq", -27)
P(sparkle(), "surface", -22, dt=-0.3)
P(src(R + "paper_1.mp3"), "surface", -25, dt=0.1, dur=0.5)
for k in range(3): P(src(R + "glasses_0.mp3"), "affirme", -32, dt=0.3 + 0.5 * k, dur=0.15)   # camera flashes
for k in range(6): P(blip(1200 + 120 * k, 0.07), "un", -27, aa=W_("diamants"), dt=0.05 + 0.28 * k)
P(stampS(), "encheres", -23, aa=W_("annonce"))
P(src(R + "scrape_0.mp3"), "menage", -32, aa=W_("lui"), dur=0.9, fo=0.3, lp=3000)
P(stampS(), "probleme", -22)
P(cash(), "dargent", -24)
for k in range(3): P(src(R + "footsteps_1.mp3"), "truands", -30, dt=0.05, dur=0.5, off=2)
P(boing(), "enorme", -25, dt=-0.2)
P(src(R + "pencil_1.mp3"), "voler", -25, dur=0.8, fo=0.3)
P(src(R + "paper_0.mp3"), "plans", -25, dt=-0.3, dur=0.5)
P(src(R + "pencil_0.mp3"), "musee", -26, aa=W_("plans"), dur=1.0, fo=0.3)
P(src(R + "footsteps_0.mp3"), "soir", -27, aa=W_("plans"), dur=1.2, off=0.5)
P(stampS(), "costume", -22)
P(snap(), "paul", -22); P(blip(1046), "sernine", -24)
for k in range(8): P(blip(700 + 90 * k, 0.06), "lanagramme", -28, dt=0.35 + 0.08 * k)
P(chime(), "lupin", -24, aa=W_("lanagramme"), dt=0.2)
P(src(R + "footsteps_1.mp3"), "pendant", -27, dur=1.0, off=2)
for k in range(3): P(swish(0.2, 900, 5000), "deguises", -26, dt=0.08 * k)
P(src(R + "impact_0.mp3"), "neutralisent", -24, dt=0.5, dur=0.4); P(thud(), "neutralisent", -24, dt=0.75)
P(src(R + "murmur2_0.mp3"), "monter", -34, dur=W_("soixante") - W_("monter"), off=4, fi=0.3, fo=0.3, lp=2500)  # auction room
P(swish(0.25, 600, 4000), "monter", -25, dt=0.2)
P(counter(1.2), "monter", -28, dt=0.3)
P(swish(0.25, 600, 4000), "face", -25, dt=0.35)
P(counter(1.3), "prix", -26)
g = W_("collier", W_("remporte")); place(sfx, gavel(), g - 0.1, -18); place(sfx, stampS(), g, -21)   # ADJUGÉ
s6 = W_("soixante"); place(sfx, src(R + "impact_1.mp3"), s6, -19, 0, 0.7, 0.002, 0.3); place(sfx, cash(), s6 + 0.1, -21)   # 60 M
P(src(R + "creak_0.mp3"), "moment", -28, dur=0.7)
P(cock(), "doublent", -21, dt=-0.2); P(glitchs(0.2), "doublent", -26)
P(src(R + "running_0.mp3"), "semparent", -25, dur=1.6, fo=0.4)
P(src(R + "scrape_2.mp3"), "fuite", -24, dt=-0.4, dur=0.8, fo=0.3)                       # car leaves
P(siren(2.4), "evasion", -30, fi=0.3, fo=0.5)
P(src(R + "crack_0.mp3"), "mal", -20, dur=0.8, fo=0.3); P(thud(), "mal", -21)              # crash
P(stampS(), "arretes", -21); P(src(R + "gate_0.mp3"), "police", -26, aa=W_("arretes"), dur=0.6, fi=0.003, fo=0.3)
th = W_("theatre"); place(sfx, swish(0.5, 200, 6000), th - 0.4, -22); place(sfx, src(R + "impact_2.mp3"), th, -21, 0, 0.6, 0.002, 0.3)   # twist
P(src(R + "glasses_1.mp3"), "faux", -30, dt=-0.3, dur=0.4)
P(stampS(), "faux", -20)
P(src(R + "clock_0.mp3"), "fabriquer", -30, dur=1.3, fo=0.3)                             # antique shop
P(blip(880), "benjamin", -24)
P(sparkle(), "vrai", -21); P(blip(1318), "lui", -25, aa=W_("vrai"))
P(src(R + "paper_0.mp3"), "policier", -28, dur=0.4)
P(blip(740), "youssef", -24)
for k in range(3): P(boing(0.2), "remarque", -26, dt=0.3 + 0.12 * k)
P(src(R + "paper_1.mp3"), "vol", -25, dur=0.5)
P(chime(), "aventure", -24)
P(src(R + "footsteps_0.mp3"), "lendemain", -29, dur=1.0, off=0.5)
P(blip(988), "raoul", -24)
P(shimmer(1.0), "heritage", -23)
for k in range(3): P(boing(0.2), "que", -26, dt=0.3 + 0.12 * k)
P(stampS(), "piege", -21)
fin = W_("nous", END - 6); place(sfx, pop(), fin + 1.6, -20)
vo = load("../lpvo/vo_lp.mp3")[:L]; vo = np.pad(vo, ((0, L - len(vo)), (0, 0)))
def ld(f): x = load(f)[:L]; return np.pad(x, ((0, max(0, L - len(x))), (0, 0)))
mus = ld("music/score_lp.wav"); mus = mus * np.sqrt(db(-21) ** 2 / (mus ** 2).mean())
w = int(0.05 * SR); e = np.sqrt(np.convolve(vo.mean(1) ** 2, np.ones(w) / w, "same")); act = (e > db(-40)).astype(float)
k = int(0.25 * SR); act = np.convolve(act, np.ones(k) / k, "same"); duck = db(-7 * np.clip(act * 1.5, 0, 1))
out = vo + (mus * duck[:, None] + sfx * db(9) * (0.75 + 0.25 * duck[:, None]) + amb * db(8) * duck[:, None]) * db(-3)
fe = int(0.6 * SR); out[-fe:] *= np.linspace(1, 0, fe)[:, None]
sf.write("mix_lp2_raw.wav", out.astype(np.float32), SR); print("ok", np.abs(out).max())
