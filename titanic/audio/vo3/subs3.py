import json, re
T = json.load(open("timing.json"))
# display tokens: merge spoken numbers into figures
MERGE = [(["vingt-trois","heures","quarante,"], "23H40,"), (["deux","mille","deux","cents"], "2 200"), (["vingt","canots"], None), (["vingt-huit"], "28"), (["soixante-cinq"], "65"),
 (["vingt","milles,"], "20 MILLES,"), (["mille","cinq","cents"], "1 500"), (["deux","mille","sept…"], "2007…"), (["quatre-vingt-dix","mille","livres."], "90 000 LIVRES."),
 (["Deux","heures","quarante"], "2H40"), (["six"], "6"), (["numéro","un."], "N°1."), (["numéro","deux."], "N°2."), (["numéro","trois."], "N°3.")]
words = []
for s in T:
    ws = s["words"]; i = 0
    while i < len(ws):
        hit = False
        for pat, disp in MERGE:
            n = len(pat)
            if [w[0] for w in ws[i:i+n]] == pat:
                if disp is None: words.append(["20", ws[i][1], ws[i][2], s["k"]]); i += 1
                else: words.append([disp, ws[i][1], ws[i+n-1][2], s["k"]]); i += n
                hit = True; break
        if not hit: words.append([ws[i][0], ws[i][1], ws[i][2], s["k"]]); i += 1
_w = []
for w in words:
    if w[0] in ('?', ':', '!') and _w: _w[-1][0] += (' ?' if w[0] == '?' else ','); _w[-1][2] = w[2]
    else: _w.append(w)
words = _w
WEAK = set("son ses qui".split()) | set("le la les l' un une des du de d' à au aux dans pour par sans que qu'il n'y se sur et mais c'est en avec ne ils il".split())
def weak(w): return re.sub(r"[.,]", "", w.lower()) in WEAK
def punct(w): return w[-1] in ".,"
groups, cur = [], []
for i, wd in enumerate(words):
    cur.append(wd)
    nxt = words[i+1] if i + 1 < len(words) else None
    chars = sum(len(x[0]) for x in cur) + len(cur) - 1
    end = False
    if nxt is None or nxt[3] != wd[3] or punct(wd[0]): end = True                 # sentence or comma
    elif len(cur) == 3: end = True
    elif nxt and (chars + 1 + len(nxt[0]) > 17): end = True                       # keep one line, readable
    if end and weak(wd[0]) and nxt and nxt[3] == wd[3] and len(cur) > 1:         # never end on an article / preposition
        cur.pop(); groups.append(cur); cur = [wd]; continue
    if end: groups.append(cur); cur = []
if cur: groups.append(cur)
# fix 1-word weak leftovers by merging forward
out = []
for g in groups:
    if out and len(out[-1]) == 1 and weak(out[-1][0][0]) and len(g) < 3 and out[-1][0][3] == g[0][3]: out[-1] += g
    else: out.append(g)
res = [{"words": [w[0].upper().rstrip(",.") if not w[0][-1] == "." else w[0].upper().rstrip(".") for w in g], "t": [round(w[1], 2) for w in g], "end": round(g[-1][2], 2)} for g in out]
for i, r in enumerate(res): r["start"] = r["t"][0]; r["hide"] = round(min(res[i+1]["t"][0] if i + 1 < len(res) else r["end"] + 0.4, r["end"] + 0.5), 2)
json.dump(res, open("subs.json", "w"), ensure_ascii=False, indent=0)
for r in res: print(f'{r["start"]:6.2f}  {" ".join(r["words"])}')
print(len(res))
