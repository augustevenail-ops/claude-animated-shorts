# Second full pass. START: shots re-rendered inside the validated opening (same cuts). S: the rest from 13.40 s.
START = [
 ("03", "w=P03", 39, {"end": [0, 0.7]}),
 ("04", "w=P04L", 42, {"dolly": [0, 1.2], "pan": [0, -2]}),
 ("06", "w=P06", 22, {"end": [0, 0.3], "ease": "linear"}),
 ("06c", "w=P06c", 41, {"dolly": [0, 0.5]}),
 ("07g", "w=P07g", 29, {"dolly": [0, 0.8], "ped": [0, 0.3]}),
 ("07s", "w=P07s", 35, {"arc": [0, -8], "dolly": [0, 0.4]}),
 ("07t", "w=P07t", 56, {"dolly": [0, 0.6]}),
]
WXQ = "cp=420,200,330&tp=20,-2,0&fov=34"; WXQ2 = "cp=-360,260,250&tp=-15,0,0&fov=36"
BXQ = "cp=-150,70,140&tp=-10,24,0&fov=40"; BXQ2 = "cp=-300,340,210&tp=5,20,0&fov=34"
TW = "%5B%5B%22COMPARTIMENTS%20INOND%C3%89S%22%2C%20540%2C%201420%2C%20100%2C%20-4%2C%200%2C%20false%5D%2C%20%5B%22TROISI%C3%88ME%20CLASSE%22%2C%20330%2C%201480%2C%20-110%2C%201%2C%20-5%2C%20true%5D%2C%20%5B%22GRILLES%20FERM%C3%89ES%22%2C%20790%2C%201330%2C%20-79%2C%202.4%2C%204.5%2C%20false%5D%5D"; TB = "%5B%5B%2220%20CANOTS%22%2C%20540%2C%20560%2C%20-60%2C%2027.8%2C%2011.2%2C%20%22orange%22%5D%2C%20%5B%22%2B%20DE%202%20000%20PERSONNES%22%2C%20540%2C%201450%2C%2020%2C%2026.7%2C%200%2C%20true%5D%2C%20%5B%221%20178%20PLACES%20SEULEMENT%22%2C%20540%2C%201560%2C%20-70%2C%2027.8%2C%20-11.2%2C%20false%5D%5D"
S = [
 ("NEWS", "w=NEWS", 13.40, 16.15, {}),
 ("09", "w=P09", 16.15, 17.49, {"end": [0, 1]}),
 ("10", "w=P10", 17.49, 18.47, {"dolly": [0, 0.8], "arc": [0, 10]}),
 ("11", "w=P11", 18.47, 20.83, {"zoom": [1.15, 1.7]}),
 ("12", "w=P12", 20.83, 22.35, {"zoom": [1, 2.2], "ease": "in"}),
 ("13", "w=P13", 22.35, 23.71, {"zoom": [1.9, 1], "ease": "out"}),
 ("PW", "w=PW", 23.71, 25.37, {"dolly": [0, 0.4]}),
 ("PM2", "w=PM2", 25.37, 27.31, {"dolly": [0, 0.8]}),
 ("PC", "w=PC", 27.31, 28.55, {"zoom": [1, 1.3]}),
 ("PV", "w=PV", 28.55, 30.30, {"pan": [3, -3], "zoom": [1, 1.15], "ease": "linear", "sea": 0.2}),
 ("14a", "w=P14", 30.30, 31.72, {"dolly": [0, 0.4]}),
 ("14b", "w=P14", 31.72, 33.10, {"zoom": [1.3, 2.0], "ease": "out"}),
 ("15", "w=P15", 33.10, 34.62, {"pan": [-14, 0], "ease": "out"}),
 ("16", "w=P16", 34.62, 35.55, {"zoom": [1, 1.15]}),
 ("17", "w=P17", 35.55, 36.97, {"shake": 0.035, "shakeAt": 0.2, "dolly": [0, 0.6]}),
 ("18", "w=P18", 36.97, 37.63, {"dolly": [0, -1.2]}),
 ("WX", "HOLO", 37.63, 40.88, {}),
 ("20", "w=P20", 40.88, 42.40, {"dolly": [0, -1.5]}),
 ("21", "w=P21", 42.40, 43.62, {"dolly": [0, 0.3]}),
 ("22", "w=P22", 43.62, 46.02, {"dolly": [0, 0.8], "truck": [0, 0.3]}),
 ("PR", "w=PR", 46.02, 47.88, {"dolly": [0, 0.7]}),
 ("PP", "w=PP", 47.88, 50.14, {"zoom": [1, 1.35]}),
 ("PA", "w=PA", 50.14, 51.98, {"dolly": [0, 3], "ped": [0, -1]}),
 ("BX", "HOLO", 51.98, 56.05, {}),
 ("PH", "w=PH", 56.05, 58.37, {"ped": [0, -0.6]}),
 ("24a", "w=P24", 58.37, 60.13, {"truck": [0, 1.5]}),
 ("24c", "w=P24", 60.13, 62.12, {"end": [0.3, 0.65]}),
 ("24b", "w=P24", 62.12, 64.18, {"end": [0.7, 1]}),
 ("25", "w=P25", 64.18, 66.05, {"ped": [0, -3], "tilt": [0, -4], "ease": "in"}),
 ("E1", "w=E1", 66.05, 67.77, {}),
 ("E2", "w=E2", 67.77, 69.87, {}),
 ("E3", "w=E3", 69.87, 72.60, {}),
 ("E4", "w=E4", 72.60, 75.70, {}),
]
# ship-to-hologram shots: 3D query, schema query pair, schema keys, number of 3D frames, transition frames [a, b]
HOLO = {
 "WX": ("w=SX&safe=1&" + WXQ + "&cp2=-360,260,250&tp2=-15,0,0&fov2=36", "mode=combo&" + WXQ + "&tags=" + TW + "|mode=combo&" + WXQ2,
        {"fl": [0.35, 1.2], "st": [1.25, 1.75], "gt": [2.45, 2.9], "ta": [[0.8, 1.0, 1.7, 1.9], [2.3, 2.5], [2.6, 2.8]]}, 30, [9, 27]),
 "BX": ("w=SX&safe=1&" + BXQ + "&cp2=-300,340,210&tp2=5,20,0&fov2=34", "mode=boats2&" + BXQ + "&tags=" + TB + "|mode=boats2&" + BXQ2,
        {"bt": [1.35, 2.3, 20], "cr": [2.1, 3.1], "ta": [[1.5, 1.7], [2.5, 2.7], [3.1, 3.3]]}, 36, [14, 33]),
}
def frames(a, b): return round(b * 30) - round(a * 30)
def jobs():
    import json
    J = []
    for n, q, N, mv in START: J.append((N, f"node anim.mjs '{q}&look=2' anim/g/{n} {N} '{json.dumps(mv)}'"))
    for n, q, a, b, mv in S:
        N = frames(a, b)
        if q == "HOLO":
            q3, qs, keys, n3, _ = HOLO[n]
            J.append((n3 * 1.3, f"node anim.mjs '{q3}&look=2' anim/g/{n}_3d {N} '{json.dumps({'frames': n3})}'"))
            J.append((N * 0.3, f"node schemafr.mjs '{qs}' anim/g/{n}_s {N} '{json.dumps(keys)}'"))
        else: J.append((N, f"node anim.mjs '{q}&look=2' anim/g/{n} {N} '{json.dumps(mv)}'"))
    return J
if __name__ == "__main__":
    import sys
    L = int(sys.argv[1]); lanes = [[] for _ in range(L)]; w = [0] * L
    for wt, c in sorted(jobs(), key=lambda x: -x[0]): i = w.index(min(w)); lanes[i].append(c); w[i] += wt
    for i, l in enumerate(lanes): open(f"gl{i}.sh", "w").write("\n".join(l) + f"\necho GLDONE\n")
    print(w)
