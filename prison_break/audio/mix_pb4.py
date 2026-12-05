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
# transitions: tears -> paper, push -> varied swish, zoom -> rising swish, flash -> nothing (the image speaks)
for i, s in enumerate(SHOTS):
    t, tr = s["t0"], s["tr"]
    if tr == "tear": place(sfx, src(R + "paper_%d.mp3" % (i % 2)), t - 0.05, -24, 0.2, 0.45, 0.01, 0.2)
    elif tr in ("push", "pushup"): place(sfx, swish(0.22 + 0.08 * (i % 3), 400 + 150 * (i % 4), 3000 + 600 * (i % 3)), t - 0.12, -29)
    elif tr == "zoom": place(sfx, swish(0.35, 300, 6000), t - 0.2, -28)
    elif tr == "iris": place(sfx, chime(), t, -26)
    for g in s["glitch"]: place(sfx, glitchs(0.2), g, -28)
# ---- picture-driven effects ----
place(sfx, buzz(W_("plan") - 0.1), 0.0, -24, fi=0.05, fo=0.15)                     # tattoo machine
P(src(R + "pencil_0.mp3"), "plan", -24, dur=0.9, fo=0.3)                              # plan drawing
P(blip(660), "prison", -24, dt=0.1)
for k, w in enumerate(("corps",)): P(swish(0.2, 800, 5000), w, -28)
P(src(R + "bell_0.mp3"), "braque", -30, dur=1.0, fo=0.4)                              # bank alarm, far
P(stampS(), "banque", -20)
P(src(R + "gate_0.mp3"), "enferme", -18, dt=-0.05, dur=1.0, fi=0.003, fo=0.4)          # bars slam
P(stampS(), "enferme", -22, dt=0.3)
P(src(R + "footsteps_1.mp3"), "cest", -28, dur=0.8, off=1)
tt = W_("prison", 3.0); place(sfx, boom(1.6, 70, 30), tt, -22)                           # TITLE (music note carries it)
P(blip(990), "lincoln", -26)
P(src(R + "footsteps_0.mp3"), "est", -27, aa=W_("burrows"), dur=1.6, off=1)             # corridor escort
P(glitchs(0.2), "mort", -26)
P(static(0.4), "laccuse", -24)                                                         # TV
P(stampS(), "tue", -22)
P(src(R + "paper_1.mp3"), "frere", -22, aa=W_("tue"), dt=-0.1, dur=0.6)                 # newspaper spin
for w in ("recours", "ont", "echoue"): P(stampS(), w, -21, aa=W_("tous"))
P(boing(), "sur", -26, aa=W_("tous"))                                                  # thought bubble
P(chime(), "innocent", -24)
P(src(R + "creak_0.mp3"), "alors", -30, dur=0.8)
P(src(R + "pencil_1.mp3"), "sortir", -24, dur=0.9, fo=0.3)
P(blip(1180), "ingenieur", -26)
P(src(R + "pencil_0.mp3"), "structure", -25, dur=1.1, fo=0.3)
P(src(R + "pencil_1.mp3"), "geometriques", -25, dur=0.9, fo=0.3)
P(blip(780), "fox", -26, aa=W_("cachent"))
P(src(R + "wind_1.mp3"), "prison", -32, aa=W_("cachent"), dur=1.6, off=8, fi=0.2, fo=0.4)  # night at Fox River
P(stampS(), "execute", -21, dt=0.1)
for k in range(3): P(boing(0.25), "vide", -28, dt=0.15 + 0.06 * k)
P(src(R + "footsteps_0.mp3"), "lendemain", -29, dur=1.4, off=0.5)
P(swish(0.4, 300, 2500), "jette", -24, dt=0.25)
P(src(R + "splash_0.mp3"), "riviere", -18, dt=0.05, dur=1.4, fi=0.003, fo=0.4)
P(src(R + "bell_0.mp3"), "braque", -30, aa=W_("riviere"), dur=1.0, fo=0.4)
P(siren(2.6), "police", -30, fi=0.3, fo=0.6)
P(src(R + "clock_1.mp3"), "attend", -22, dur=1.2, fo=0.3)
P(stampS(), "resister", -21)
P(src(R + "murmur2_1.mp3"), "proces", -32, dur=W_("verdict") - W_("proces"), off=10, fi=0.3, fo=0.3, lp=2500)  # courtroom
P(blip(700), "chose", -26)
P(boing(), "fox", -26, aa=W_("chose"), dt=-0.2)
c = W_("cinq"); place(sfx, src(R + "impact_1.mp3"), c, -18, 0, 0.8, 0.002, 0.3); place(sfx, thud(), c + 0.02, -19)  # VERDICT
P(src(R + "footsteps_0.mp3"), "fox", -29, aa=c, dt=-0.3, dur=1.0)
P(chime(), "exactement", -26, dt=0.3)
P(src(R + "gate_0.mp3"), "cellule", -22, dur=0.9, fi=0.003, fo=0.4)
P(src(R + "footsteps_1.mp3"), "rencontre", -29, dur=0.7, off=2)
P(boing(), "profil", -25)
for k in range(20): P(blip(1400 + 30 * k, 0.05), "purger", -31, dt=0.05 + k * 0.045)
P(stampS(), "peine", -20, dt=0.6)
P(src(R + "creak_0.mp3"), "besoin", -30, dur=0.8)
P(blip(300, 0.06), "john", -22); P(blip(300, 0.06), "john", -24, dt=0.08)               # light switch
P(src(R + "murmur2_0.mp3"), "parrain", -34, dur=W_("lapprocher") - W_("parrain"), off=4, fi=0.3, fo=0.3, lp=2000)
P(src(R + "paper_1.mp3"), "lapprocher", -24, dur=0.5)
P(swish(0.3, 900, 5000), "origami", -27)
P(stampS(), "cache", -24, aa=W_("clair"))
P(blip(990), "fibonacci", -25)
P(src(R + "gate_0.mp3"), "derriere", -21, dur=0.9, fi=0.003, fo=0.4)
P(src(R + "footsteps_1.mp3"), "ensuite", -29, dur=0.9, off=3)
P(boing(), "croire", -26, dt=0.4)
P(src(R + "glasses_1.mp3"), "diabetique", -30, dur=0.4)
P(stampS(), "diabetique", -23, dt=0.45)
for k in range(15): P(blip(1000 + 40 * k, 0.05), "comme", -31, dt=k * 1.4 / 15)
P(src(R + "footsteps_0.mp3"), "enfin", -29, dur=0.8)
P(stampS(), "evader", -20)
P(src(R + "paper_0.mp3"), "plans", -26, aa=W_("demande"), dur=0.5)
P(shimmer(1.0), "les", -24, aa=W_("mieux"))
P(glitchs(0.25), "complique", -26)
P(stampS(), "complique", -23, dt=0.2)
P(src(R + "scrape_0.mp3"), "boulon", -26, dur=0.7, fo=0.3)
P(src(R + "chatter_1.mp3"), "evader", -36, aa=W_("tout"), dur=W_("pire") - W_("evader", W_("tout")), off=20, fi=0.3, fo=0.3, lp=2500)  # yard
P(swish(0.6, 200, 1500), "territoire", -27)
P(stampS(), "dangereux", -21)
P(src(R + "rumble_0.mp3"), "pire", -26, dur=W_("michael", W_("parler")) - W_("pire"), off=2, fi=0.3, fo=0.3, lp=500)
P(src(R + "footsteps_1.mp3"), "pire", -27, dur=0.9, off=1)
P(stampS(), "lenlevent", -20)
P(src(R + "clock_0.mp3"), "prets", -30, dur=1.3, fo=0.3)
for k in range(12): P(blip(500 + 60 * k, 0.07), "tout", -31, aa=W_("comment"), dt=0.05 + 0.07 * k)

# ---- extra layer: every tag / plate / prop that pops in gets its own sound ----
def snap(): return rmsnorm(tone(1800, 0.06, 60) + 0.5 * filt(rng.normal(size=(int(0.06 * SR), 2)), hp=2500) * np.exp(-np.arange(int(0.06 * SR)) / SR * 60)[:, None], -18)
def cock(): return rmsnorm(np.concatenate([snap(), np.zeros((int(0.07 * SR), 2)), snap()]), -18)
place(sfx, blip(880), 0.05, -24); place(sfx, swish(0.3, 500, 4000), 0.0, -26)          # name plate at frame 1
for w, a, f in [("frere", 0, 1046), ("burrows", 0, 784), ("mort", 0, 523), ("ingenieur", 0, 1175), ("structure", 0, 1318), ("lendemain", 0, 988), ("dur", 0, 880), ("proces", 0, 698),
                ("verdict", 0, 587), ("cellule", 0, 932), ("codetenu", 0, 740), ("ateliers", 0, 830), ("parrain", 0, 622), ("message", 0, 1046), ("temoin", 0, 554), ("linfirmerie", 0, 1175),
                ("sara", 0, 988), ("jours", 0, 1318), ("lincoln", 60, 880), ("cour", 0, 784), ("territoire", 0, 698), ("prets", 0, 622), ("abruzzi", 0, 740)]:
    P(blip(f), w, -24, aa=a)
P(cock(), "braque", -22, dt=-0.25)                                                      # gun
P(swish(0.25, 600, 3500), "alors", -24, dt=0.3)                                         # fist
P(src(R + "scrape_2.mp3"), "arrive", -26, dur=0.6, fo=0.3)                              # car brakes
P(src(R + "paper_0.mp3"), "resister", -26, aa=0, dt=-0.6, dur=0.4)                       # hands up
for k in range(3): P(boing(0.2), "besoin", -26, dt=0.3 + 0.12 * k)                       # question marks
for k in range(3): P(boing(0.2), "veulent", -26, dt=0.3 + 0.12 * k)
for k in range(3): P(boing(0.2), "craquer", -26, dt=-0.5 + 0.12 * k)
for w in ("pas", "corps", "geometriques", "boulon", "origami"): P(swish(0.25, 900, 6000), w, -26, aa=W_("demande") if w == "pas" else 0)
P(src(R + "footsteps_1.mp3"), "hommes", -24, dur=0.9, off=2)
P(src(R + "creak_0.mp3"), "sait", -28, dur=0.7)
P(src(R + "paper_1.mp3"), "comme", -26, dur=0.5)
P(src(R + "whoosh_1.mp3"), "michael", -24, aa=W_("cinq"), dur=0.5)
fin = W_("nous", END - 6); place(sfx, pop(), fin + 1.6, -20)                             # END (music note carries it)
vo = load("../pbvo/vo_pb1.mp3")[:L]; vo = np.pad(vo, ((0, L - len(vo)), (0, 0)))
def ld(f): x = load(f)[:L]; return np.pad(x, ((0, max(0, L - len(x))), (0, 0)))
mus = ld("music/score_pb4.wav"); mus = mus * np.sqrt(db(-21) ** 2 / (mus ** 2).mean())
w = int(0.05 * SR); e = np.sqrt(np.convolve(vo.mean(1) ** 2, np.ones(w) / w, "same")); act = (e > db(-40)).astype(float)
k = int(0.25 * SR); act = np.convolve(act, np.ones(k) / k, "same"); duck = db(-7 * np.clip(act * 1.5, 0, 1))
out = vo + (mus * duck[:, None] + sfx * db(9) * (0.75 + 0.25 * duck[:, None]) + amb * db(8) * duck[:, None]) * db(-3)
fe = int(0.6 * SR); out[-fe:] *= np.linspace(1, 0, fe)[:, None]
sf.write("mix_pb4_raw.wav", out.astype(np.float32), SR); print("ok", np.abs(out).max())
