# Original score for "24 heures avant — Titanic", written against the cut list (seconds). 60 bpm, 480 ticks = 1 s.
import mido
TPS = 480
ev = []   # (time_s, kind, ch, a, b)
def note(ch, t, d, p, v): ev.append((t, "on", ch, p, v)); ev.append((t + d, "off", ch, p, 0))
def chord(ch, t, d, ps, v): [note(ch, t, d, p, v) for p in ps]
def cc(ch, t, c, val): ev.append((t, "cc", ch, c, int(max(0, min(127, val)))))
def ramp(ch, t0, t1, v0, v1, c=11, n=24):
    for i in range(n + 1): cc(ch, t0 + (t1 - t0) * i / n, c, v0 + (v1 - v0) * i / n)
PIANO, STR, BASS, TIMP, CEL, BRASS, CHOIR, TREM, PIZZ, HORN, PAD, STAC, CELLO = 0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13
PROG = {PIANO: 0, STR: 48, BASS: 43, TIMP: 47, CEL: 8, BRASS: 61, CHOIR: 52, TREM: 44, PIZZ: 45, HORN: 60, PAD: 89, STAC: 49, CELLO: 42}
N = dict(C=0, Db=1, D=2, Eb=3, E=4, F=5, Gb=6, G=7, Ab=8, A=9, Bb=10, B=11)
def m(n): nm, o = n[:-1], int(n[-1]); return 12 * (o + 1) + N[nm]
CH = {"Dm": ["D", "F", "A"], "Bb": ["Bb", "D", "F"], "F": ["F", "A", "C"], "C": ["C", "E", "G"], "Gm": ["G", "Bb", "D"], "A": ["A", "Db", "E"], "Am": ["A", "C", "E"]}
def voic(c, o=3): r = CH[c]; return [m(r[0] + str(o)), m(r[1] + str(o + (N[r[1]] < N[r[0]]))), m(r[2] + str(o + (N[r[2]] < N[r[0]])))]
for ch in PROG: cc(ch, 0, 11, 100); cc(ch, 0, 7, 100); cc(ch, 0, 91, 70)

# A. hook 0–3.2: low drone swelling, a hit on "Ils se trompaient" (2.46)
chord(PAD, 0.0, 3.2, [m("D2"), m("A2"), m("D3")], 70); ramp(PAD, 0, 2.4, 85, 112)
chord(STR, 0.0, 3.2, [m("D2"), m("A2"), m("F3")], 80); note(TIMP, 0.0, 0.8, m("D2"), 70); note(BASS, 0.0, 2.4, m("D1"), 85); ramp(STR, 0, 2.4, 80, 110)
note(TIMP, 2.46, 1.5, m("D2"), 127); chord(BRASS, 2.46, 1.35, [m("D2"), m("A2"), m("D3"), m("F3")], 120); chord(BASS, 2.46, 1.35, [m("D1"), m("D2")], 120)
ramp(BRASS, 2.95, 3.8, 100, 0); ramp(BASS, 2.95, 3.8, 100, 0); cc(BRASS, 3.82, 11, 100); cc(BASS, 3.82, 11, 100)
ramp(STR, 2.5, 3.2, 95, 10); ramp(PAD, 2.5, 3.2, 100, 0)
# B. 3.8–13.37: the voyage theme, piano over warm strings. 8 chords of 1.2 s
prog = ["Dm", "Bb", "F", "C", "Dm", "Bb", "Gm", "A"]
mel = [[("A4", 0, .6), ("F4", .6, .6)], [("D5", 0, .6), ("C5", .6, .3), ("Bb4", .9, .3)], [("A4", 0, .9), ("C5", .9, .3)], [("G4", 0, 1.2)],
       [("A4", 0, .6), ("F4", .6, .6)], [("D5", 0, .6), ("E5", .6, .3), ("F5", .9, .3)], [("E5", 0, .6), ("D5", .6, .6)], [("Db5", 0, 1.6)]]
cc(STR, 3.7, 11, 55); cc(PAD, 3.7, 11, 0)
for i, c in enumerate(prog):
    t = 3.8 + 1.2 * i; v = voic(c, 3)
    for k, p in enumerate([v[0] - 12, v[2] - 12, v[0], v[1]]): note(PIANO, t + 0.3 * k, 0.5, p, 58 + 6 * (k == 0))
    chord(STR, t, 1.2, [v[0] - 12] + v, 52); note(CELLO, t, 1.2, v[0] - 12, 60)
    for p, o, d in mel[i]: note(PIANO, t + o, d, m(p), 84)
ramp(STR, 11.5, 13.4, 55, 30)
# C. 13.4–23.71: night, the lookouts, the missing key. Cold cluster, a heartbeat, a celesta riddle
cc(TREM, 13.3, 11, 30); chord(TREM, 13.4, 10.31, [m("D3"), m("A3"), m("E4"), m("F4")], 60); ramp(TREM, 13.4, 23.7, 30, 85, n=40)
note(BASS, 13.4, 10.31, m("D2"), 70)
t = 13.6
while t < 23.6: note(PIZZ, t, 0.2, m("D2"), 78); note(PIZZ, t + 0.22, 0.2, m("D2"), 60); t += 1.0 if t < 18.4 else 0.85
cel = ["A5", "F5", "D5", "Db5", "A5", "Bb5", "A5", "E5", "F5"]
for i, p in enumerate(cel): note(CEL, 18.5 + 0.58 * i, 0.5, m(p), 72)
note(STR, 20.8, 2.9, m("A5"), 60); ramp(STR, 20.8, 23.7, 20, 80)
# D. 23.71–30.25: the warnings and "maintenir la vitesse": a driving ostinato that climbs, then cuts dead
sect = [(23.71, 25.37, "Dm"), (25.37, 27.31, "Bb"), (27.31, 28.55, "Gm"), (28.55, 30.25, "A")]
cc(STAC, 23.6, 11, 55); ramp(STAC, 23.71, 30.2, 55, 120, n=50)
for t0, t1, c in sect:
    v = voic(c, 3); pat = [v[0] - 12, v[0] - 12, v[1] - 12, v[0] - 12, v[2] - 12, v[0] - 12, v[1] - 12, v[2] - 12]
    t, i = t0, 0
    while t < t1 - 0.05: note(STAC, t, 0.11, pat[i % 8], 96); t += 0.125; i += 1
    chord(STR, t0, t1 - t0, v, 70); note(BASS, t0, t1 - t0, v[0] - 24, 90)
ramp(STR, 23.71, 30.2, 40, 115, n=40)
t = 27.31
while t < 30.2: note(TIMP, t, 0.3, m("A1"), 70 + int(18 * (t - 27.31))); t += 0.5 if t < 28.55 else 0.25
chord(BRASS, 28.55, 1.7, [m("A2"), m("E3"), m("A3"), m("Db4")], 100); ramp(BRASS, 28.55, 30.2, 30, 120)
note(TIMP, 30.3, 1.2, m("D2"), 112)
for ch in (STAC, BRASS): ramp(ch, 30.15, 30.7, 120, 0, n=8)
# E. 30.3–35.5: the iceberg is sighted: a high thread, a quickening pulse, a swell that stops before the impact
for ch in (TREM, BASS, PIZZ, TIMP, HORN, CHOIR, CELLO): cc(ch, 30.29, 11, 100)
ramp(STR, 30.2, 30.9, 115, 70, n=8)
note(TREM, 30.3, 5.5, m("A5"), 55); note(TREM, 30.3, 5.5, m("Bb5"), 40); cc(TREM, 30.3, 11, 50); ramp(TREM, 31.7, 35.45, 50, 120)
note(BASS, 30.3, 5.5, m("D1"), 85)
t, step = 31.0, 0.75
while t < 35.6: note(PIZZ, t, 0.15, m("D2"), 90); note(TIMP, t, 0.3, m("D2"), 75); t += step; step = max(0.28, step * 0.9)
chord(STR, 33.1, 2.7, [m("D3"), m("Eb3"), m("A3"), m("Bb3"), m("D4")], 85); ramp(STR, 33.1, 35.7, 70, 127); chord(BRASS, 34.0, 1.75, [m("D3"), m("Eb3"), m("A3")], 90); cc(BRASS, 34.0, 11, 40); ramp(BRASS, 34.0, 35.7, 40, 120); chord(CHOIR, 34.62, 1.13, [m("D4"), m("Eb4"), m("A4")], 90); cc(CHOIR, 34.6, 11, 60); ramp(CHOIR, 34.62, 35.7, 60, 120)

# F. impact 35.75, then the water in the hull and the locked third class: dark, slow, a mourning horn
for ch in (STR, TREM, BASS, TIMP, HORN, CELLO, BRASS, CHOIR): cc(ch, 35.74, 11, 110)
note(TIMP, 35.75, 2.0, m("D2"), 127); note(TIMP, 35.75, 2.0, m("A1"), 127); chord(BRASS, 35.75, 1.4, [m("D2"), m("A2"), m("D3"), m("F3")], 127); chord(STR, 35.75, 1.6, [m("D2"), m("D3"), m("A3"), m("D4")], 120); chord(CHOIR, 35.75, 1.4, [m("D4"), m("F4"), m("A4")], 110); ramp(STR, 36.0, 37.2, 110, 70); ramp(CHOIR, 36.0, 37.0, 110, 0); chord(BASS, 35.75, 2.0, [m("D1"), m("D2")], 127)
ramp(BRASS, 35.8, 37.0, 127, 0)
line = [(37.0, "D2"), (39.0, "C2"), (41.0, "Bb1"), (43.0, "A1")]
for t0, p in line: note(BASS, t0, 2.0, m(p), 85); note(CELLO, t0, 2.0, m(p) + 12, 70)
chord(TREM, 37.0, 9.0, [m("D3"), m("F3"), m("A3")], 60); cc(TREM, 37.0, 11, 40); ramp(TREM, 37.0, 41.0, 40, 85); ramp(TREM, 43.6, 46.0, 85, 30)
for p, t0, d in [("A3", 38.7, .8), ("Bb3", 39.5, .6), ("A3", 40.1, .8), ("G3", 40.9, .8), ("F3", 41.7, 1.0), ("E3", 42.7, 1.6)]: note(HORN, t0, d, m(p), 88)
t = 37.2
while t < 45.8: note(TIMP, t, 0.4, m("D2"), 62); t += 1.2
# G. 46.0–51.98: "les responsables savaient": a cold piano, alone, then the deck
for t0, p in [(46.02, "D3"), (47.2, "F3"), (47.88, "A2"), (49.0, "Bb2"), (50.14, "A2")]: note(PIANO, t0, 1.6, m(p), 66); note(PIANO, t0, 1.6, m(p) - 12, 60)
note(PAD, 46.0, 6.0, m("D2"), 60); cc(PAD, 46.0, 11, 60); ramp(PAD, 50.0, 52.0, 60, 0)
note(TREM, 50.14, 1.9, m("A4"), 50); cc(TREM, 50.1, 11, 30); ramp(TREM, 50.14, 52.0, 30, 90)
# H. 51.98–66.05: the boats, the panic: the full orchestra builds over 7 chords of 2 s
prog = ["Dm", "Bb", "F", "A", "Dm", "Gm", "Bb"]
cc(STR, 51.9, 11, 60); ramp(STR, 51.98, 66.0, 60, 125, n=60); cc(CHOIR, 55.9, 11, 40); ramp(CHOIR, 56.05, 66.0, 40, 120, n=40)
for i, c in enumerate(prog):
    t0 = 51.98 + 2.0 * i; d = 2.0 if i < 6 else 2.07; v = voic(c, 3)
    chord(STR, t0, d, [v[0] - 12] + v + [v[0] + 12], 82); note(BASS, t0, d, v[0] - 24, 95)
    if t0 >= 55.9: chord(CHOIR, t0, d, [v[0], v[1], v[2]], 85)
    t = t0
    if t0 >= 56.0:
        while t < t0 + d - 0.05: note(STAC, t, 0.2, v[0] - 12, 90); note(STAC, t + 0.25, 0.2, v[2] - 12, 80); t += 0.5
    if t0 >= 58.0:
        for k in range(4): note(TIMP, t0 + 0.5 * k, 0.3, m("D2") if c in ("Dm", "Gm", "Bb") else m("A1"), 80 + 8 * (k == 0))
cc(STAC, 55.9, 11, 70); ramp(STAC, 56.0, 66.0, 70, 120)
for p, t0, d in [("D4", 60.13, 1.0), ("F4", 61.13, 1.0), ("A4", 62.12, 1.0), ("Bb4", 63.12, 1.0), ("A4", 64.18, 1.8)]: note(HORN, t0, d, m(p), 100); note(BRASS, t0, d, m(p) - 12, 85)
# I. 66.05–69.87: the break: a held breath, the crack (67.05), the stern goes down
for ch in (STAC, HORN): ramp(ch, 65.9, 66.3, 120, 0, n=6)
for ch in (STR, CHOIR, TIMP, BRASS, BASS, TREM): cc(ch, 66.04, 11, 100)
note(TREM, 66.05, 1.0, m("D5"), 60); note(TREM, 66.05, 1.0, m("Eb5"), 50); chord(STR, 66.0, 1.1, [m("D2"), m("A2"), m("D3")], 85); note(BASS, 66.0, 1.1, m("D1"), 90); ramp(STR, 66.0, 67.0, 80, 115)
note(TIMP, 67.05, 2.0, m("D2"), 127); chord(BRASS, 67.05, 1.5, [m("D2"), m("A2"), m("D3"), m("F3")], 127); chord(BASS, 67.05, 2.8, [m("D1"), m("D2")], 120)
chord(CHOIR, 67.05, 2.8, [m("D4"), m("F4"), m("A4"), m("D5")], 100); chord(STR, 67.05, 2.8, [m("D3"), m("A3"), m("D4"), m("F4")], 100)
for i, p in enumerate(["D5", "C5", "Bb4", "A4", "G4", "F4", "E4", "D4"]): note(STR, 67.77 + 0.26 * i, 0.3, m(p) + 12, 90)
ramp(BRASS, 67.3, 69.0, 100, 0)
# J. 69.87–72.45: under the sea: one last D minor, the choir, a single celesta note on "avec lui"
for ch in (CHOIR, STR, PAD, CEL, BASS): cc(ch, 69.8, 11, 90)
chord(CHOIR, 69.87, 2.6, [m("D4"), m("F4"), m("A4")], 80); chord(STR, 69.87, 2.6, [m("D3"), m("A3"), m("D4")], 70); chord(PAD, 69.87, 2.6, [m("D2"), m("A2")], 80); note(BASS, 69.87, 2.6, m("D1"), 80)
note(CEL, 71.51, 1.0, m("D6"), 70); note(CEL, 71.51, 1.0, m("A5"), 55)
for ch in (CHOIR, STR, PAD, BASS): ramp(ch, 70.6, 72.45, 90, 0)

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
mid.save("score.mid"); print("events", len(ev), "end", last / TPS)
