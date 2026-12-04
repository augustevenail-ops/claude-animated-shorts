import json, re, subprocess, unicodedata, difflib, numpy as np
from faster_whisper import WhisperModel
rep = json.load(open("report.json"))
asr = WhisperModel("small", device="cpu", compute_type="int8")
def n(w):
    w = unicodedata.normalize("NFD", w.lower()); w = "".join(c for c in w if unicodedata.category(c) != "Mn"); return re.sub(r"[^a-z0-9]", "", w)
def dur(f): return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout)
t, prev, out = 0.0, None, []
for k, pi, s, *_ in rep:
    if prev is not None: t += 0.16 if pi != prev else 0.05
    f = f"clips/final_{k:02d}.wav"; d = dur(f)
    pcm = subprocess.run(["ffmpeg","-loglevel","error","-i",f,"-f","f32le","-ac","1","-ar","16000","-"],capture_output=True).stdout
    segs, _ = asr.transcribe(np.frombuffer(pcm, np.float32), language="fr", beam_size=5, word_timestamps=True)
    aw = [w for sg in segs for w in sg.words]
    sw = s.split()
    A = [n(w.word) for w in aw]; B = [n(w) for w in sw]
    st = [None]*len(sw); en = [None]*len(sw)
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, B, A, autojunk=False).get_opcodes():
        if tag in ("equal", "replace") and j2 > j1:
            # spread the ASR span over the script span
            if i2 - i1 == j2 - j1:
                for i, j in zip(range(i1, i2), range(j1, j2)): st[i], en[i] = aw[j].start, aw[j].end
                continue
            a0, a1 = aw[j1].start, aw[j2-1].end
            for q, i in enumerate(range(i1, i2)):
                st[i] = a0 + (a1-a0)*q/(i2-i1); en[i] = a0 + (a1-a0)*(q+1)/(i2-i1)
    # fill gaps by interpolation
    for i in range(len(sw)):
        if st[i] is None:
            lo = en[i-1] if i and en[i-1] is not None else 0.0
            j = i
            while j < len(sw) and st[j] is None: j += 1
            hi = st[j] if j < len(sw) else d
            m = j - i
            for q, ii in enumerate(range(i, j)): st[ii] = lo+(hi-lo)*q/m; en[ii] = lo+(hi-lo)*(q+1)/m
    out.append({"k": k, "p": pi, "text": s, "start": round(t,3), "end": round(t+d,3), "words": [[w, round(t+a,3), round(t+b,3)] for w,a,b in zip(sw,st,en)]})
    print(k, round(t,2), round(t+d,2), " ".join(f"{w}@{t+a:.2f}" for w,a in zip(sw,st)), flush=True)
    t += d; prev = pi
json.dump(out, open("timing.json","w"), ensure_ascii=False, indent=1)
