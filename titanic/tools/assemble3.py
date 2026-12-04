# TikTok cut assembly: every shot keeps moving (continuous push / pull in post, inside the render's bleed margin),
# punch-zoom + flash (no shake) on the music hits, a fast zoom-blur across the cuts. Output: seq3/%04d.jpg
import os, sys, glob, math, numpy as np
from PIL import Image, ImageFilter
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.abspath("ti")); _c = os.getcwd(); os.chdir("ti"); import full3; os.chdir(_c)
G = "ti/anim/t"; OUT = "seq3"; os.makedirs(OUT, exist_ok=True)
FPS = 30; W, H = 1080, 1920
HITS = [0.0, 7.24, 21.74, 34.18, 34.95, 49.10, 59.88, 60.90, 67.31]
BIG = {0.0, 34.95, 60.90}
frames = []          # (src path, shot index, frame in shot, frames in shot, global t)
for si, (n, q, a, b, mv) in enumerate(full3.S):
    N = full3.frames(a, b); fr = sorted(glob.glob(f"{G}/{n}/*.jpg")); assert len(fr) >= N - 1, (n, len(fr), N)
    fr = fr[:N] if len(fr) >= N else fr + [fr[-1]] * (N - len(fr))
    f0 = round(a * FPS)
    for k, p in enumerate(fr): frames.append((p, si, k, N, (f0 + k) / FPS))
CUTS = [round(a * FPS) for _, _, a, _, _ in full3.S][1:]
def xf(i):
    p, si, k, N, t = frames[i]
    u = k / max(1, N - 1)
    # continuous move: alternate push-in / pull-out per shot (2.5–6 %), a slow drift sideways
    push = 1.03 + (0.045 * u if si % 2 == 0 else 0.045 * (1 - u))
    dx = (12 if si % 3 == 0 else -12) * (u - 0.5); dy = 0.0; rot = 0.0; flash = 0.0
    for h in HITS:
        d = t - h
        if 0 <= d < 0.5:
            big = h in BIG; e = math.exp(-d * 9)
            push *= 1 + (0.09 if big else 0.06) * e
            flash = max(flash, (0.55 if big else 0.35) * math.exp(-d * 18))
    # zoom-blur across cuts: 2 frames before and 2 after each cut (not on hit cuts, which get the punch instead)
    blur = 0.0; f = round(t * FPS)
    for c in CUTS:
        if any(abs(c / FPS - h) < 0.05 for h in HITS): continue
        d = f - c
        if -2 <= d <= 1: blur = [0.05, 0.11, 0.12, 0.06][d + 2]; push *= 1 + blur * (1 if d >= 0 else 0.6)
    return push, dx, dy, rot, flash, blur
def render(i):
    p = frames[i][0]; push, dx, dy, rot, flash, blur = xf(i)
    im = Image.open(p).convert("RGB")
    def tr(img, z):
        cx, cy = W / 2 + dx, H / 2 + dy; a = math.radians(rot); ca, sa = math.cos(a) / z, math.sin(a) / z
        return img.transform((W, H), Image.AFFINE, (ca, sa, cx - ca * W / 2 - sa * H / 2, -sa, ca, cy + sa * W / 2 - ca * H / 2), resample=Image.BICUBIC)
    out = tr(im, push)
    if blur > 0:
        acc = np.asarray(out, np.float32); n = 5
        for j in range(1, n): acc += np.asarray(tr(im, push * (1 + blur * j / n)), np.float32)
        out = Image.fromarray((acc / n).astype(np.uint8))
    if flash > 0.01:
        a = np.asarray(out, np.float32); a = a + (255 - a) * flash * np.array([1.0, 0.95, 0.85]); out = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    out.save(f"{OUT}/{i:04d}.jpg", quality=93)
if __name__ == "__main__":
    only = sys.argv[1:]
    idx = [int(x) for x in only] if only else range(len(frames))
    with ProcessPoolExecutor(int(os.environ.get("J", "2"))) as ex: list(ex.map(render, idx, chunksize=8))
    print(len(frames))
