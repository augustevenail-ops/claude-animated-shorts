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


END = 69.28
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
for ch in PROG: cc(ch, 0, 11, 100)
# 0. hook 0–7.24: hit on frame 0, a racing pulse under the key, the montage of the disaster, a riser into "Erreur numéro un"
hit(0.0, "D", 1.2)
chord(PAD, 0.0, 7.2, [m("D2"), m("A2"), m("D3"), m("F3")], 90); ramp(PAD, 0, 7.2, 70, 115)
pulse(0.5, 7.1, 0.25, m("D2"), 70, 115)
beat(2.09, 5.84, 0.5, 95, toms=True)
chord(TREM, 2.09, 5.1, [m("D4"), m("F4"), m("A4")], 70); ramp(TREM, 2.09, 7.2, 40, 120)
note(CEL, 0.36, 0.5, m("A5"), 90); note(CEL, 0.7, 0.5, m("F5"), 80); note(CEL, 1.04, 0.8, m("D5"), 85)     # the key motif: A F D
chord(CHOIR, 5.84, 1.4, [m("D4"), m("A4"), m("D5")], 80); ramp(CHOIR, 5.84, 7.2, 40, 120)
note(DRUM, 6.6, 0.1, 38, 80); note(DRUM, 6.8, 0.1, 38, 95); note(DRUM, 6.95, 0.1, 38, 110); note(DRUM, 7.08, 0.1, 38, 120)
# 1. "Erreur numéro un" 7.24–21.74: mystery. Pizzicato clock, the key motif, then the night watch
hit(7.24, "D", 1.0)
t = 8.29
while t < 21.6: note(PIZZ, t, 0.2, m("D2") if int((t - 8.29) / 2) % 2 == 0 else m("A1"), 85); note(PIZZ, t + 0.25, 0.2, m("A2"), 60); t += 0.5
chord(STR, 8.29, 5.6, [m("D3"), m("A3"), m("F4")], 70); chord(STR, 13.89, 4.0, [m("Bb2"), m("F3"), m("D4")], 75); chord(STR, 17.84, 3.9, [m("G2"), m("D3"), m("Bb3")], 80); ramp(STR, 8.29, 21.7, 60, 105, n=40)
for i, (tt, p) in enumerate([(10.99, "A5"), (11.33, "F5"), (11.67, "D5"), (12.2, "E5"), (12.6, "C#5" if False else "Db5")]): note(CEL, tt, 0.5, m(p), 85)
note(BASS, 8.29, 13.4, m("D1"), 80)
beat(13.89, 21.6, 1.0, 80)
chord(PAD, 13.89, 7.85, [m("D3"), m("E3"), m("A3")], 70); ramp(PAD, 13.89, 21.7, 60, 100)
note(CEL, 19.66, 0.6, m("A5"), 95); note(CEL, 20.0, 0.6, m("F5"), 85); note(CEL, 20.38, 1.2, m("D5"), 90)
# 2. "Erreur numéro deux" 21.74–37.84: the warnings race, the speed, the iceberg, "Trop tard", the impact, the water
hit(21.74, "Bb", 0.9)
sect = [(22.69, 25.33, "Dm"), (25.33, 27.35, "Bb"), (27.35, 30.33, "Gm"), (30.33, 31.79, "A"), (31.79, 34.18, "Dm")]
for a, b, c in sect:
    chord(STR, a, b - a, voic(c, 3), 85); note(BASS, a, b - a, voic(c, 2)[0] - 12, 90)
pulse(22.69, 34.1, 0.25, m("D2"), 75, 125, acc=0.25)
beat(25.33, 34.1, 0.5, 90, toms=True)
ramp(STR, 22.69, 34.1, 70, 125, n=40)
chord(BRASS, 30.33, 1.4, [m("A2"), m("E3"), m("A3"), m("Db4")], 110)
chord(CHOIR, 31.79, 2.35, [m("D4"), m("Eb4"), m("A4")], 90); ramp(CHOIR, 31.79, 34.1, 60, 125)
hit(34.18, "D", 0.8)                                                                       # "Trop tard"
hit(34.95, "Eb", 1.3)                                                                      # the impact
chord(CELLO, 35.6, 2.2, [m("D2"), m("A2")], 90); ramp(CELLO, 35.6, 37.8, 100, 50)
chord(TREM, 36.35, 1.5, [m("D3"), m("Eb3"), m("A3")], 70)
# 3. 37.84–49.10: "ils le savaient": a slow heartbeat, mourning strings, the gates
t = 37.84
while t < 49.0: note(TIMP, t, 0.3, m("D2"), 95); note(TIMP, t + 0.28, 0.3, m("D2"), 70); t += 1.0
for a, b, c in [(37.84, 42.02, "Dm"), (42.02, 45.46, "Bb"), (45.46, 49.1, "Gm")]:
    chord(STR, a, b - a, voic(c, 3), 90); note(CELLO, a, b - a, voic(c, 2)[0], 90)
note(HORN, 42.02, 3.2, m("F4"), 85); note(HORN, 45.46, 3.4, m("D4"), 85)
ramp(STR, 37.84, 49.0, 80, 110, n=30)
for tt, p in [(40.0, "D5"), (40.6, "C5"), (41.2, "A4"), (43.2, "Bb4"), (43.8, "A4"), (44.4, "F4")]: note(PIANO, tt, 0.9, m(p), 70)
# 4. "Erreur numéro trois" 49.10–57.96: the rockets, the Californian, the sleeping operator: high, cold, suspended
hit(49.1, "D", 1.0)
chord(TREM, 50.16, 7.8, [m("A4"), m("D5"), m("E5")], 60); ramp(TREM, 50.16, 57.9, 50, 100)
chord(PAD, 50.16, 7.8, [m("D3"), m("A3")], 70)
for tt in (51.0, 52.6, 53.44, 54.0): note(CEL, tt, 0.4, m("A6"), 70); note(CEL, tt + 0.12, 0.4, m("E6"), 55)
for tt, p in [(54.75, "A4"), (55.5, "F4"), (56.25, "D4"), (56.96, "E4"), (57.5, "D4")]: note(PIANO, tt, 1.0, m(p), 60)
note(BASS, 50.16, 7.7, m("D1"), 70)
# 5. 57.96–64.74: the morning comes too late; then the end, everything, and under the sea
chord(STR, 57.96, 1.92, [m("F3"), m("A3"), m("C4"), m("F4")], 80); chord(HORN, 57.96, 1.9, [m("A3"), m("C4")], 70)
hit(59.88, "D", 1.0)
chord(STR, 59.88, 4.9, [m("D3"), m("F3"), m("A3"), m("D4")], 120); chord(CHOIR, 59.88, 4.9, [m("D4"), m("F4"), m("A4"), m("D5")], 110); chord(BRASS, 60.4, 2.4, [m("D2"), m("A2"), m("F3")], 110)
note(BASS, 59.88, 4.85, m("D1"), 110); beat(59.88, 62.9, 0.5, 105, toms=True); ramp(BRASS, 60.4, 62.8, 110, 0)
ramp(STR, 62.9, 64.7, 120, 40); ramp(CHOIR, 62.9, 64.7, 110, 30)
# 6. "Et la clé ?" 64.74: cut to almost nothing; the key motif answers, a last soft hit on the price
note(CEL, 64.9, 0.5, m("A5"), 100); note(CEL, 65.2, 0.5, m("F5"), 90)
chord(PAD, 65.29, 4.0, [m("D3"), m("A3"), m("F4")], 80); ramp(PAD, 65.29, END, 70, 0)
for tt, p in [(65.6, "D5"), (66.0, "A5"), (66.4, "F5"), (66.8, "D5")]: note(CEL, tt, 0.5, m(p), 85)
note(TIMP, 67.31, 1.5, m("D2"), 110); chord(STR, 67.31, 1.95, [m("D3"), m("A3"), m("D4"), m("F4")], 95); ramp(STR, 67.31, END, 100, 0); note(DRUM, 67.31, 0.8, 49, 90); note(BASS, 67.31, 1.9, m("D1"), 100)
for ch in PROG: cc(ch, END - 0.02, 123, 0)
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
mid.save("score3.mid"); print("events", len(ev), "end", last / TPS)
