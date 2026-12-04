# framing check: first, middle (after the snap) and last frame of every shot, with the TikTok UI zones drawn on top
import json, subprocess, sys, os, full3
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
only = sys.argv[1:]
def run(sh):
    n, q, a, b, mv = sh; N = full3.frames(a, b)
    if q == "HOLO": return
    pk = sorted({0, min(N - 1, 12), N - 1})
    d = f"pv5/c_{n}"; subprocess.run(["rm", "-rf", d]); subprocess.run(["node", "anim.mjs", q + "&look=2", d, str(N), json.dumps({**mv, "pick": pk})], capture_output=True)
with ThreadPoolExecutor(3) as ex: list(ex.map(run, [s for s in full3.S if not only or s[0] in only]))
tiles = []
for n, q, a, b, mv in full3.S:
    d = f"pv5/c_{n}"
    if not os.path.isdir(d): continue
    for f in sorted(os.listdir(d)):
        im = Image.open(f"{d}/{f}").convert("RGB").resize((216, 384)); g = ImageDraw.Draw(im, "RGBA")
        g.rectangle((0, 0, 216, 30), fill=(255, 0, 0, 70)); g.rectangle((0, 300, 216, 384), fill=(255, 0, 0, 70)); g.rectangle((190, 170, 216, 300), fill=(255, 0, 0, 70))
        g.text((4, 34), f"{n} {f[:4]}", fill=(255, 255, 0)); tiles.append(im)
c = 12; r = (len(tiles) + c - 1) // c; S = Image.new("RGB", (216 * c, 384 * r))
for i, m in enumerate(tiles): S.paste(m, ((i % c) * 216, (i // c) * 384))
S.save("../chk/framing.jpg", quality=85); print(len(tiles))
