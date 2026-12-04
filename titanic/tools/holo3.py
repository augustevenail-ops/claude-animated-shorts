# Ship-to-hologram transition: the real 3D shot, a bright scan line sweeping down the frame, the schema behind it.
import sys, os, glob, numpy as np
from PIL import Image
import full3
n = sys.argv[1]; q3, qs, keys, n3, (a, b) = full3.HOLO[n]
S = [x for x in full3.S if x[0] == n][0]; N = full3.frames(S[2], S[3])
d3 = sorted(glob.glob(f"anim/t/{n}_3d/*.jpg")); ds = sorted(glob.glob(f"anim/t/{n}_s/*.jpg")); assert len(ds) == N and len(d3) >= b, (len(d3), len(ds))
out = f"anim/t/{n}"; os.makedirs(out, exist_ok=True)
H, W = 1920, 1080; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
sm = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1))
for f in range(N):
    if f < a: Image.open(d3[f]).save(f"{out}/{f:04d}.jpg", quality=95); continue
    if f > b: Image.open(ds[f]).save(f"{out}/{f:04d}.jpg", quality=95); continue
    w = float(sm((f - a) / (b - a)))
    A = np.asarray(Image.open(d3[f]).convert("RGB"), np.float32); B = np.asarray(Image.open(ds[f]).convert("RGB"), np.float32)
    ly = -0.2 * H + 1.45 * H * w + 0.22 * (xx - W / 2)
    m = 1 / (1 + np.exp(-(ly - yy) / 14))                                 # 1 above the line: hologram
    navy = np.array([10, 20, 60], np.float32)
    A2 = A * (1 - 0.45 * w) + navy * 0.45 * w                             # the night and the sea fade ahead of the line
    A2 = A2 * (1 + 0.0 * xx[..., None])
    scan = 0.82 + 0.18 * (np.sin(yy * 1.3) > 0)                           # holo scanlines just behind the line
    near = np.exp(-np.clip(ly - yy, 0, None) / 120)
    Bm = B * (1 - near[..., None] * (1 - scan[..., None]))
    img = A2 * (1 - m[..., None]) + Bm * m[..., None]
    band = np.exp(-((yy - ly) / 9) ** 2) * 1.0 + np.exp(-((yy - ly) / 70) ** 2) * 0.35
    img += band[..., None] * np.array([120, 215, 255], np.float32) * 1.3
    Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(f"{out}/{f:04d}.jpg", quality=95)
print("holo", n, N)
