# Search Freesound (CC0 only) through the public web page and download the HQ previews of the best matches.
import re, sys, json, html, urllib.request, urllib.parse, os, time
UA = {"User-Agent": "Mozilla/5.0"}
def get(u):
    for k in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40).read()
        except Exception as e: err = e; time.sleep(2 + 3 * k)
    raise err
def search(q, dmin=0, dmax=600, n=3):
    u = "https://freesound.org/search/?" + urllib.parse.urlencode({"q": q, "f": 'license:"Creative Commons 0"', "s": "Downloads (most first)"})
    h = get(u).decode("utf8", "ignore"); out = []
    for blk in h.split('data-sound-id="')[1:]:
        sid = blk.split('"')[0]; mp3 = re.search(r'data-mp3="([^"]+)"', blk); d = re.search(r'data-duration="([^"]+)"', blk); t = re.search(r'title="([^"]*)"', blk[blk.find("<h5"):])
        if not (mp3 and d): continue
        d = float(d.group(1))
        if dmin <= d <= dmax: out.append({"id": sid, "dur": d, "title": html.unescape(t.group(1)) if t else "", "mp3": mp3.group(1).replace("-lq.mp3", "-hq.mp3")})
        if len(out) >= n: break
    return out
if __name__ == "__main__":
    spec = json.load(open(sys.argv[1])); meta = {}
    for key, (q, dmin, dmax, n) in spec.items():
        try: res = search(q, dmin, dmax, n)
        except Exception as e: print(key, "ERR", e); continue
        for i, r in enumerate(res):
            f = f"raw/{key}_{i}.mp3"
            if not os.path.exists(f): open(f, "wb").write(get(r["mp3"]))
            r["file"] = f; r["query"] = q
        meta[key] = res; print(key, [(r["id"], round(r["dur"], 1), r["title"][:50]) for r in res], flush=True)
        time.sleep(1)
    json.dump(meta, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
