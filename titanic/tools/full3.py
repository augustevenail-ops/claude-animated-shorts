# TikTok cut: 3 errors, hook on the key. Times from vo3/timing.json (word starts). END = voice end + 0.35 s.
import json, urllib.parse
END = 69.28
DZ = lambda z1=0.9, z0=1.7: {"dz": [z0, z1, 0.35]}          # character shots: start tight, snap back wide
TAGS_B = urllib.parse.quote(json.dumps([["20 CANOTS", 540, 560, -60, 27.8, 11.2, "orange"], ["+ DE 2 200 PERSONNES", 540, 1450, 20, 26.7, 0, True], ["1 178 PLACES SEULEMENT", 540, 1560, -70, 27.8, -11.2, False]]))
BXQ = "cp=-150,70,140&tp=-10,24,0&fov=40"; BXQ2 = "cp=-300,340,210&tp=5,20,0&fov=34"
S = [
 ("KEY",   "w=KEY",            0.00,  2.09, {"dz": [1.5, 1.0, 0.45], "drift": 0.06, "arc": [-14, 14], "ease": "linear"}),
 ("PV",    "w=PV",             2.09,  3.25, {"pan": [4, -4], "zoom": [1, 1.25], "ease": "linear", "sea": 0.2}),
 ("22",    "w=P22",            3.25,  4.43, {**DZ(0.85), "truck": [-0.25, 0.25], "pan": [2, -2]}),
 ("24b",   "w=P24",            4.43,  5.84, {"end": [0.6, 1], **DZ(0.85, 1.5), "pan": [3, -3]}),
 ("RK1",   "w=ROCKETS",        5.84,  7.24, {"dolly": [0, 60], "ped": [0, 8], "t0": 0.5}),
 ("13",    "w=P13",            7.24,  8.29, {**DZ(0.85), "truck": [0.1, -0.1], "roll": [2, -1]}),
 ("OFF",   "w=OFF",            8.29,  9.77, {}),
 ("OFFb",  "w=OFF&cl=1",       9.77, 10.99, {**DZ(0.85, 1.4)}),
 ("12",    "w=P12",           10.99, 12.20, {"zoom": [1.6, 1.0], "ease": "out", "truck": [0.04, -0.04], "roll": [4, 0]}),
 ("13b",   "w=P13&tr=1",      12.20, 13.89, {"zoom": [1.0, 0.85], "ease": "out", "roll": [-3, 3], "truck": [-0.02, 0.02]}),
 ("09",    "w=P09",           13.89, 16.09, {**DZ(0.85), "truck": [0.2, -0.2], "pan": [-3, 3]}),
 ("10",    "w=P10",           16.09, 17.84, {**DZ(0.85), "truck": [-0.2, 0.2], "ped": [0.1, -0.1]}),
 ("14s",   "w=P14",           17.84, 19.66, {**DZ(0.9), "dolly": [0, 0.5], "roll": [0, 2]}),
 ("BINO",  "w=BINO",          19.66, 21.74, {}),
 ("PWa",   "w=PW",            21.74, 22.69, {**DZ(0.85, 1.8), "truck": [0.2, -0.1]}),
 ("PM2",   "w=PM2",           22.69, 25.33, {"dolly": [0, 1.2], "pan": [-4, 4]}),
 ("PWb",   "w=PW",            25.33, 27.35, {"dolly": [0.2, -0.6], "zoom": [1.3, 0.9], "ease": "out", "truck": [-0.2, 0.2]}),
 ("PWc",   "w=PWF",           27.35, 30.33, {**DZ(0.9, 1.5), "truck": [0.15, -0.15], "ease": "linear"}),
 ("PC",    "w=PC",            30.33, 31.79, {**DZ(0.85), "truck": [-0.3, 0.3], "pan": [3, -3]}),
 ("14a",   "w=P14",           31.79, 33.22, {"dolly": [0, 0.8], "zoom": [1, 0.85], "ease": "out", "roll": [-2, 1]}),
 ("14b",   "w=P14",           33.22, 34.18, {"zoom": [1.0, 1.6], "ease": "out"}),
 ("15",    "w=P15",           34.18, 34.83, {**DZ(0.85), "pan": [-8, 0]}),
 ("17",    "w=P17",           34.83, 36.35, {"dolly": [0, 1.0]}),
 ("18",    "w=P18",           36.35, 37.84, {"dolly": [0, -1.8], "pan": [3, -3]}),
 ("BX",    "HOLO",            37.84, 42.02, {}),
 ("PH",    "w=PH",            42.02, 45.46, {"ped": [0.4, -1.0], "pan": [-4, 4]}),
 ("20",    "w=P20",           45.46, 47.34, {"dolly": [0, -2.2], "truck": [0.2, -0.2]}),
 ("21",    "w=P21",           47.34, 49.10, {**DZ(0.85), "truck": [-0.3, 0.3], "pan": [2, -2]}),
 ("RK2",   "w=ROCKETS",       49.10, 50.16, {"zoom": [1.5, 1.0], "ease": "out", "t0": 1.2, "ped": [0, 6]}),
 ("CAL",   "w=CAL",           50.16, 53.44, {}),
 ("RK3",   "w=ROCKETS&far=1", 53.44, 54.75, {"zoom": [2.0, 2.5], "t0": 0.2, "pan": [1, -1]}),
 ("SLEEP", "w=SLEEP",         54.75, 56.96, DZ(0.9, 1.6)),
 ("CALb",  "w=CAL",           56.96, 57.96, {"dolly": [0, 1.0], "t0": 3.0}),
 ("E4",    "w=E4",            57.96, 59.88, {}),
 ("E1",    "w=E1",            59.88, 61.72, {"dolly": [0, 60], "pan": [-3, 3]}),
 ("E2",    "w=E2",            61.72, 62.92, {"ped": [0, 8], "zoom": [1, 1.2]}),
 ("E3",    "w=E3",            62.92, 64.74, {}),
 ("KEY2",  "w=KEY",           64.74, 65.29, {"dz": [1.8, 1.1, 0.3], "arc": [10, -10]}),
 ("KEYEND","w=KEYEND",        65.29, END,   {}),
]
HOLO = {
 "BX": ("w=SX&safe=1&" + BXQ + "&cp2=-300,340,210&tp2=5,20,0&fov2=34", "mode=boats2&" + BXQ + "&tags=" + TAGS_B + "|mode=boats2&" + BXQ2,
        {"bt": [1.35, 2.3, 20], "cr": [2.1, 3.1], "ta": [[1.5, 1.7], [2.5, 2.7], [3.1, 3.3]]}, 36, [14, 33]),
}
def frames(a, b): return round(b * 30) - round(a * 30)
def jobs():
    J = []
    for n, q, a, b, mv in S:
        N = frames(a, b)
        if q == "HOLO":
            q3, qs, keys, n3, _ = HOLO[n]
            J.append((n3 * 1.3, f"node anim.mjs '{q3}&look=2' anim/t/{n}_3d {N} '{json.dumps({'frames': n3})}'"))
            J.append((N * 0.3, f"node schemafr.mjs '{qs}' anim/t/{n}_s {N} '{json.dumps(keys)}'"))
        else: J.append((N, f"node anim.mjs '{q}&look=2' anim/t/{n} {N} '{json.dumps(mv)}'"))
    return J
if __name__ == "__main__":
    import sys
    L = int(sys.argv[1]); lanes = [[] for _ in range(L)]; w = [0] * L
    for wt, c in sorted(jobs(), key=lambda x: -x[0]): i = w.index(min(w)); lanes[i].append(c); w[i] += wt
    for i, l in enumerate(lanes): open(f"tl{i}.sh", "w").write("\n".join(l) + f"\necho TLDONE\n")
    print(w, sum(frames(a, b) for _, _, a, b, _ in S))
