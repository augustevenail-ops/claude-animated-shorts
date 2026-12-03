import os, glob, shutil, subprocess
from PIL import Image, ImageDraw, ImageFilter, ImageChops
A = "ti/anim"; out = "seq15"; shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
seq = []
hook = sorted(glob.glob(f"{A}/01/*.jpg")); assert len(hook) == 99
# plan 1 shortened to 2.46 s: the whole drone move, sped up to 74 frames, then the new P01x shot
hook = [hook[round(i * 98 / 73)] for i in range(74)]
p01x = sorted(glob.glob(f"{A}/01x/*.jpg")); assert len(p01x) == 25
seq += hook + p01x
# rewind runs back through P01x and then the drone
back = (hook + p01x)[::-1]
idx = [round(i * (len(back) - 1) / 14) for i in range(15)]
os.makedirs("rew", exist_ok=True)
for k, i in enumerate(idx):
    im = Image.open(back[i]).convert("RGB")
    w, h = im.size; d = ImageDraw.Draw(im)
    # tape tracking bands: horizontal slices shifted sideways
    for b in range(4):
        y = (k * 377 + b * 523) % (h - 80); sl = im.crop((0, y, w, y + 40 + b * 12)); im.paste(sl, (18 + 10 * b if b % 2 else -22, y))
    blur = im.filter(ImageFilter.GaussianBlur(2)); im = Image.blend(im, blur, 0.5)
    tint = Image.new("RGB", im.size, (60, 90, 200)); im = Image.blend(im, tint, 0.12)
    ov = Image.new("RGBA", im.size, (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
    cx, cy = w // 2, int(h * 0.44)
    for dx in (-70, 30):  # the rewind glyph
        od.polygon([(cx + dx + 60, cy - 55), (cx + dx + 60, cy + 55), (cx + dx - 30, cy)], fill=(255, 255, 255, 200))
    im = Image.alpha_composite(im.convert("RGBA"), ov).convert("RGB")
    if k >= 12: im = Image.blend(im, Image.new("RGB", im.size, (255, 255, 255)), (k - 11) / 4)
    p = f"rew/{k:02d}.jpg"; im.save(p, quality=94); seq.append(p)
p03 = sorted(glob.glob(f"{A}/03/*.jpg"))
for k, f in enumerate(p03):
    if k < 4:
        im = Image.blend(Image.open(f).convert("RGB"), Image.new("RGB", (1080, 1920), (255, 255, 255)), (4 - k) / 5); f = f"rew/w{k}.jpg"; im.save(f, quality=94)
    seq.append(f)
for d in ["04", "05", "06", "06c", "07g", "07s", "07t", "08"]: seq += sorted(glob.glob(f"{A}/{d}/*.jpg"))
print(len(seq))
for i, p in enumerate(seq): os.symlink(os.path.abspath(p), f"{out}/{i:04d}.jpg")
