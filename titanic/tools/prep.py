import sys, json, numpy as np
sys.path.insert(0, "vo"); from plans import PLANS, END
from PIL import Image
S = 0.84
for i, (src, t0, title, note) in enumerate(PLANS):
    out = f"boards/fr/{i+1:02d}.png"
    if src == "black": Image.new("RGB", (1080, 1920), "black").save(out); continue
    im = Image.open(("ti/" if src.startswith("w4") else "") + src + ".png").convert("RGB")
    if src.startswith("w4"):  # bleed render: keep the validated central frame
        w, h = im.size; cw, ch = round(w * S), round(h * S); im = im.crop(((w - cw) // 2, (h - ch) // 2, (w + cw) // 2, (h + ch) // 2)).resize((1080, 1920), Image.LANCZOS)
    else:  # hide the old storyboard caption pill at the top
        from PIL import ImageFilter
        a = np.asarray(im).copy(); a[:84] = a[84:168][::-1]; im = Image.fromarray(a); top = im.crop((0, 0, 1080, 120)).filter(ImageFilter.GaussianBlur(14)); im.paste(top.crop((0, 0, 1080, 96)), (0, 0))
    im.save(out)
print("ok")
