# Full film: the validated first 10.36 s (seq15 up to the staircase), the acting suite and cabin, then the rest.
import os, glob, shutil, sys
from PIL import Image
sys.path.insert(0, os.path.abspath("ti")); _c=os.getcwd(); os.chdir("ti"); import full; os.chdir(_c)
out = "seqfull"; shutil.rmtree(out, ignore_errors=True); os.makedirs(out); os.makedirs("fx", exist_ok=True)
seq = [os.path.realpath(f"seq15/{i:04d}.jpg") for i in range(310)]
seq += sorted(glob.glob("ti/anim/f/07s/*.jpg")) + sorted(glob.glob("ti/anim/f/07t/*.jpg"))
for n, q, a, b, mv in full.S:
    fr = sorted(glob.glob(f"ti/anim/f/{n}/*.jpg")); assert len(fr) == full.frames(a, b), (n, len(fr))
    if n == "13":  # cross-dissolve from the glowing key into the padlock
        last = Image.open(seq[-1]).convert("RGB")
        for k in range(10):
            p = f"fx/x13_{k}.jpg"; Image.blend(last, Image.open(fr[k]).convert("RGB").resize(last.size), (k + 1) / 11).save(p, quality=94); fr[k] = p
    if n == "29":  # fade to black
        for k in range(15):
            i = len(fr) - 15 + k; p = f"fx/f29_{k}.jpg"; im = Image.open(fr[i]).convert("RGB"); Image.blend(im, Image.new("RGB", im.size), (k + 1) / 15).save(p, quality=94); fr[i] = p
    seq += fr
Image.new("RGB", (1080, 1920)).save("fx/black.jpg", quality=94)
seq += ["fx/black.jpg"] * (round(75.5 * 30) - len(seq))
for i, p in enumerate(seq): os.symlink(os.path.abspath(p), f"{out}/{i:04d}.jpg")
print(len(seq))
