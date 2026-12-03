# Shot list for the rest of the film (13.40 s to the end): name, 3D query, start, end, camera move.
S = [
 ("08a", "w=P08", 13.40, 14.87, {"tilt": [30, 4], "ease": "out", "sea": 0.3}),
 ("08b", "w=P08", 14.87, 16.15, {"zoom": [1.5, 2.1], "sea": 0.3}),
 ("09", "w=P09", 16.15, 17.43, {"end": [0, 1]}),
 ("10", "w=P10", 17.43, 18.33, {"dolly": [0, 1.5]}),
 ("11", "w=P11", 18.33, 20.61, {"dolly": [0, 1.2], "tilt": [3, 0]}),
 ("12", "w=P12", 20.61, 22.13, {"zoom": [1, 2.2], "ease": "in"}),
 ("13", "w=P13", 22.13, 23.51, {"zoom": [1.9, 1], "ease": "out"}),
 ("PW", "w=PW", 23.51, 25.17, {"dolly": [0, 0.4]}),
 ("PM", "w=PM", 25.17, 27.11, {"dolly": [0, 1.5], "pan": [0, -3]}),
 ("PC", "w=PC", 27.11, 28.35, {"zoom": [1, 1.3]}),
 ("PV", "w=PV", 28.35, 30.10, {"truck": [0, -6], "dolly": [0, 5], "ease": "linear", "sea": 1.2}),
 ("14a", "w=P14", 30.10, 31.52, {"dolly": [0, 0.4], "shake": 0.01}),
 ("14b", "w=P14", 31.52, 32.90, {"zoom": [1.3, 2.0], "ease": "out"}),
 ("15", "w=P15", 32.90, 34.42, {"pan": [-14, 0], "ease": "out"}),
 ("16", "w=P16", 34.42, 35.35, {"zoom": [1, 1.15]}),
 ("17", "w=P17", 35.35, 36.77, {"shake": 0.03, "dolly": [0, 0.6]}),
 ("18", "w=P18", 36.77, 37.73, {"dolly": [0, -1.2]}),
 ("18b", "SCHEMA:mode=flood&cp=420,200,330&tp=20,-2,0&fov=34|mode=flood&cp=300,150,230&tp=40,-2,0&fov=34", 37.73, 38.90, {}),
 ("19b", "SCHEMA:" + open("../style2/qs.txt").read().strip() + "|" + open("../style2/qs.txt").read().strip().replace("cp=-360,260,250", "cp=-300,200,190"), 38.90, 40.68, {}),
 ("20", "w=P20", 40.68, 42.20, {"dolly": [0, -1.5]}),
 ("21", "w=P21", 42.20, 43.42, {"shake": 0.02, "dolly": [0, 0.3]}),
 ("22", "w=P22", 43.42, 45.82, {"dolly": [0, 0.8], "truck": [0, 0.3]}),
 ("PR", "w=PR", 45.82, 47.68, {"dolly": [0, 0.7]}),
 ("PP", "w=PP", 47.68, 49.94, {"zoom": [1, 1.35]}),
 ("PA", "w=PA", 49.94, 51.78, {"dolly": [0, 3], "ped": [0, -1]}),
 ("23a", "SCHEMA:mode=boats&cp=-300,340,210&tp=5,20,0&fov=34|mode=boats&cp=-240,300,170&tp=5,20,0&fov=34", 51.78, 53.34, {}),
 ("23b", "SCHEMA:mode=boats&cp=-20,330,140&tp=-5,18,0&fov=36|mode=boats&cp=-10,230,95&tp=-5,18,0&fov=36", 53.34, 54.46, {}),
 ("23c", "SCHEMA:mode=boats&cp=-130,160,120&tp=-25,10,0&fov=34|mode=boats&cp=-90,110,80&tp=-25,10,0&fov=34", 54.46, 55.85, {}),
 ("PH", "w=PH", 55.85, 58.17, {"ped": [0, -0.6]}),
 ("24a", "w=P24", 58.17, 59.93, {"truck": [0, 1.5]}),
 ("24c", "w=P24", 59.93, 61.92, {"end": [0.3, 0.65]}),
 ("24b", "w=P24", 61.92, 63.98, {"end": [0.7, 1], "shake": 0.015}),
 ("25", "w=P25", 63.98, 65.85, {"ped": [0, -3], "tilt": [0, -4], "ease": "in"}),
 ("28", "w=P28", 65.85, 67.57, {"zoom": [1, 1.08]}),
 ("28b", "w=P28b", 67.57, 69.67, {"zoom": [1, 1.12]}),
 ("27", "w=P27", 69.67, 72.40, {"dolly": [0, -2.5], "ped": [0, 0.3]}),
 ("29", "w=P29", 72.40, 74.30, {"tilt": [0, 25], "ease": "in"}),
]
def frames(a, b): return round(b * 30) - round(a * 30)
if __name__ == "__main__":
    import json, sys
    mode = sys.argv[1]
    for n, q, a, b, mv in S:
        N = 2 if mode == "pv" else frames(a, b); out = f"anim/{'pv/' if mode == 'pv' else 'f/'}{n}"
        if q.startswith("SCHEMA:"): print(f"node schemafr.mjs '{q[7:]}' {out} {N}")
        else: print(f"node anim.mjs '{q}&look=2' {out} {N} '{json.dumps(mv)}'")
