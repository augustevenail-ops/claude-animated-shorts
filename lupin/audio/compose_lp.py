# Original score for "24 heures avant — Titanic", written against the cut list (seconds). 60 bpm, 480 ticks = 1 s.
import mido
TPS = 480
ev = []   # (time_s, kind, ch, a, b)
def note(ch, t, d, p, v): ev.append((t, "on", ch, p, v)); ev.append((t + d, "off", ch, p, 0))
def chord(ch, t, d, ps, v): [note(ch, t, d, p, v) for p in ps]
def cc(ch, t, c, val): ev.append((t, "cc", ch, c, int(max(0, min(127, val)))))
def ramp(ch, t0, t1, v0, v1, c=11, n=24):
    for i in range(n + 1): cc(ch, t0 + (t1 - t0) * i / n, c, v0 + (v1 - v0) * i / n)
PIANO, STR, BASS, TIMP, CEL, BRASS, CHOIR, TREM, PIZZ, DRUM, HORN, PAD, STAC, CELLO, TAIKO = 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14
PROG = {TAIKO: 116, PIANO: 0, STR: 48, BASS: 43, TIMP: 47, CEL: 8, BRASS: 61, CHOIR: 52, TREM: 44, PIZZ: 45, HORN: 60, PAD: 89, STAC: 49, CELLO: 42}
N = dict(C=0, Db=1, D=2, Eb=3, E=4, F=5, Gb=6, G=7, Ab=8, A=9, Bb=10, B=11)
def m(n): nm, o = n[:-1], int(n[-1]); return 12 * (o + 1) + N[nm]
CH = {"Dm": ["D", "F", "A"], "Bb": ["Bb", "D", "F"], "F": ["F", "A", "C"], "C": ["C", "E", "G"], "Gm": ["G", "Bb", "D"], "A": ["A", "Db", "E"], "Am": ["A", "C", "E"]}
def voic(c, o=3): r = CH[c]; return [m(r[0] + str(o)), m(r[1] + str(o + (N[r[1]] < N[r[0]]))), m(r[2] + str(o + (N[r[2]] < N[r[0]])))]
for ch in PROG: cc(ch, 0, 11, 100); cc(ch, 0, 7, 100); cc(ch, 0, 91, 70)


def hit(t, root="D", big=1.0):
    # the "braam": low brass + strings + timpani + taiko + crash, the TikTok punctuation
    r = root
    chord(BRASS, t, 1.6 * big, [m(r + "1") + 12, m(r + "2"), m(r + "2") + 7, m(r + "3")], 127); cc(BRASS, t, 11, 120); ramp(BRASS, t + 0.3, t + 1.6 * big, 120, 0, n=12)
    chord(STR, t, 1.4 * big, [m(r + "2"), m(r + "2") + 7, m(r + "3")], 120)
    note(TIMP, t, 1.0, m(r + "2"), 127); note(TAIKO, t, 0.6, m("D2"), 127); note(TAIKO, t + 0.02, 0.6, m("A1"), 110)
    note(DRUM, t, 0.5, 49, 120); note(DRUM, t, 0.4, 36, 127); note(BASS, t, 1.2 * big, m(r + "1"), 120)
def pulse(t0, t1, step, p=m("D2"), v0=70, v1=110, acc=0.0):
    t = t0
    while t < t1 - 0.05:
        k = (t - t0) / max(0.01, t1 - t0); note(STAC, t, step * 0.6, p, int(v0 + (v1 - v0) * k)); note(STAC, t, step * 0.6, p + 12, int((v0 + (v1 - v0) * k) * 0.8))
        t += step * (1 - acc * k)
def beat(t0, t1, step, v=100, toms=False):
    t, i = t0, 0
    while t < t1 - 0.05:
        note(DRUM, t, 0.2, 36, v if i % 2 == 0 else int(v * 0.75)); note(TAIKO, t, 0.3, m("D2"), int(v * 0.8))
        if toms and i % 4 == 3: note(DRUM, t + step / 2, 0.15, 45, int(v * 0.7))
        t += step; i += 1

import json, unicodedata, re
E = json.load(open("../../lp/events.json")); END = E["END"]
TM = json.load(open("../../lpvo/timing.json")); WS = [w for s in TM for w in s["words"]]
def nr(w): w = unicodedata.normalize("NFD", w.lower()); return re.sub(r"[^a-z0-9]", "", "".join(c for c in w if unicodedata.category(c) != "Mn"))
def W(word, after=0.0): n = nr(word); return next(w[1] for w in WS if nr(w[0]) == n and w[1] >= after)
S = [s["t0"] for s in E["shots"]]
prog = [("A", ["C3", "E3", "A3"]), ("F", ["C3", "F3", "A3"]), ("D", ["D3", "F3", "A3"]), ("E", ["B2", "E3", "Ab3"])]
def bed(t0, t1, v=70, kick=False, step=0.25):
    # pulse + pad following a 4-chord loop, 2 s per chord (120 bpm)
    t, i = t0, 0
    while t < t1 - 0.05:
        r, ch = prog[i % 4]; d = min(2.0, t1 - t)
        chord(PAD, t, d, [m(x) for x in ch], int(v * 0.8)); pulse(t, t + d, step, m(r + "2"), v - 10, v)
        if kick: beat(t, t + d, 0.5, int(v * 0.9))
        t += 2.0; i += 1

# light background bed for the whole video, swells only on the title, the sentence and the end
def soft(t, root="D", big=0.7):
    chord(STR, t, 1.6 * big, [m(root + "2"), m(root + "2") + 7, m(root + "3")], 80); note(TIMP, t, 1.0, m(root + "2"), 90); note(BASS, t, 1.2, m(root + "1"), 85)
def lbed(t0, t1, v=52):
    t, i = t0, 0
    while t < t1 - 0.05:
        r, ch = prog[i % 4]; d = min(2.0, t1 - t)
        chord(PAD, t, d, [m(x) for x in ch], int(v * 0.8)); pulse(t, t + d, 0.5, m(r + "2"), v - 14, v - 6)
        t += 2.0; i += 1
title = W("lupin"); cinq = W("soixante"); fin = W("nous", END - 6)
lbed(0.0, END - 2.5, 52)
t = 0.0; walk = ["A2", "C3", "E3", "C3", "F2", "A2", "C3", "A2", "D2", "F2", "A2", "F2", "E2", "Ab2", "B2", "Ab2"]; i = 0
while t < END - 3: note(PIZZ, t, 0.3, m(walk[i % 16]), 62); t += 0.5; i += 1
soft(title, "A", 1.0)
soft(cinq, "A", 1.0); soft(W("theatre"), "E", 0.8)

soft(fin, "A", 1.0); chord(PAD, fin, END - fin, [m("A2"), m("E3"), m("C4")], 70); ramp(PAD, fin + 1, END, 70, 0)
mid = mido.MidiFile(ticks_per_beat=TPS); tr = mido.MidiTrack(); mid.tracks.append(tr)
tr.append(mido.MetaMessage("set_tempo", tempo=1000000, time=0))
for ch, pg in PROG.items(): tr.append(mido.Message("program_change", channel=ch, program=pg, time=0))
order = {"panic": 0, "off": 1, "cc": 2, "on": 3}
ev.sort(key=lambda e: (round(e[0] * TPS), order[e[1]]))
last = 0
for t, k, ch, a, b in ev:
    tk = max(0, round(t * TPS)); dt = tk - last; last = tk
    if k == "on": tr.append(mido.Message("note_on", channel=ch, note=a, velocity=min(127, b), time=dt))
    elif k == "off": tr.append(mido.Message("note_off", channel=ch, note=a, velocity=0, time=dt))
    elif k == "cc": tr.append(mido.Message("control_change", channel=ch, control=a, value=b, time=dt))
    else: tr.append(mido.Message("control_change", channel=ch, control=120, value=0, time=dt))
mid.save("score_lp.mid"); print("events", len(ev), "end", last / TPS)
