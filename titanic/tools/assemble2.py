# Full film v2: the validated opening (hook, P01x, rewind, P05 kept) with re-rendered acting shots, then the new second half.
import os, glob, shutil, sys
from PIL import Image
sys.path.insert(0, os.path.abspath("ti")); _c = os.getcwd(); os.chdir("ti"); import full2; os.chdir(_c)
G = "ti/anim/g"; out = "seqfull2"; shutil.rmtree(out, ignore_errors=True); os.makedirs(out); os.makedirs("fx2", exist_ok=True)
base = [os.path.realpath(f"seq15/{i:04d}.jpg") for i in range(310)]
seq = base[:114]                                             # hook, P01x, rewind
p03 = sorted(glob.glob(f"{G}/03/*.jpg")); assert len(p03) == 39
for k, f in enumerate(p03):
    if k < 4: im = Image.blend(Image.open(f).convert("RGB"), Image.new("RGB", (1080, 1920), (255, 255, 255)), (4 - k) / 5); f = f"fx2/w{k}.jpg"; im.save(f, quality=94)
    seq.append(f)
seq += sorted(glob.glob(f"{G}/04/*.jpg"))                     # 42
seq += base[195:218]                                         # P05 kept (no characters)
for d in ["06", "06c", "07g", "07s", "07t"]: seq += sorted(glob.glob(f"{G}/{d}/*.jpg"))
assert len(seq) == 401, len(seq)
seq += [seq[-1]]                                             # 13.40 s starts on frame 402
for n, q, a, b, mv in full2.S:
    fr = sorted(glob.glob(f"{G}/{n}/*.jpg")); want = full2.frames(a, b); assert abs(len(fr) - want) <= 1, (n, len(fr))
    fr = fr[:want] if len(fr) >= want else fr + [fr[-1]]   # the 0.2 s shift moves a rounding by one frame on some cuts
    if n == "13":
        last = Image.open(seq[-1]).convert("RGB")
        for k in range(10): p = f"fx2/x13_{k}.jpg"; Image.blend(last, Image.open(fr[k]).convert("RGB"), (k + 1) / 11).save(p, quality=94); fr[k] = p
    if n == "E3":
        for k in range(16): i = len(fr) - 16 + k; p = f"fx2/fe3_{k}.jpg"; im = Image.open(fr[i]).convert("RGB"); Image.blend(im, Image.new("RGB", im.size), ((k + 1) / 16) ** 1.5).save(p, quality=94); fr[i] = p
    if n == "E4":
        last = Image.open(seq[-1]).convert("RGB")
        for k in range(8): p = f"fx2/xe4_{k}.jpg"; Image.blend(last, Image.open(fr[k]).convert("RGB"), (k + 1) / 9).save(p, quality=94); fr[k] = p
        for k in range(22): i = len(fr) - 22 + k; p = f"fx2/fe4_{k}.jpg"; im = Image.open(fr[i]).convert("RGB"); Image.blend(im, Image.new("RGB", im.size), (k + 1) / 22).save(p, quality=94); fr[i] = p
    seq += fr
print(len(seq)); assert len(seq) == 2187
for i, p in enumerate(seq): os.symlink(os.path.abspath(p), f"{out}/{i:04d}.jpg")
