import json, re, subprocess, sys, os, unicodedata, difflib, urllib.request
from faster_whisper import WhisperModel
VOICE = "fe129125fc9340e5b1d9f849918fa1e7"
paras = [l.strip() for l in open('script.txt') if l.strip()]
sents = []  # (para index, sentence)
for i, p in enumerate(paras):
    for s in re.split(r"(?<=[.!?])\s+", p): sents.append((i, s))
os.makedirs("clips", exist_ok=True)
asr = WhisperModel("small", device="cpu", compute_type="int8")
def norm(t):
    t = unicodedata.normalize("NFD", t.lower()); t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9 ]+", " ", t.replace("'", " ")).split()
SAY = lambda s: s.replace("Michael", "Maïkeul").replace("Sucre", "Sucré")
def tts(text, out, seed):
    text = SAY(text)
    body = json.dumps({"text": text, "reference_id": VOICE, "format": "wav", "normalize": True, "temperature": 0.55, "top_p": 0.6, "latency": "normal", "seed": seed, "prosody": {"speed": 0.95, "volume": 0}}).encode()
    req = urllib.request.Request("https://api.fish.audio/v1/tts", data=body, headers={"Content-Type": "application/json", "model": "s2.1-pro-free"})
    with urllib.request.urlopen(req, timeout=300) as r: open(out, "wb").write(r.read())
def trim(src, dst):
    # cut everything before the first and after the last real speech (breaths and mumbles are quieter than speech)
    f = "silenceremove=start_periods=1:start_threshold=-34dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-34dB:start_silence=0.05,areverse,afade=t=in:d=0.012,areverse,afade=t=in:d=0.04,areverse"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", src, "-af", f, "-ar", "44100", "-ac", "1", dst], check=True)
def score(wav, text):
    import numpy as np
    pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", wav, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout
    segs, _ = asr.transcribe(np.frombuffer(pcm, np.float32), language="fr", beam_size=5, vad_filter=False)
    got = " ".join(s.text for s in segs)
    a, b = norm(text), norm(got)
    return difflib.SequenceMatcher(None, a, b).ratio(), got, len(b) - len(a)
report = []
old = {r[0]: r for r in __import__("json").load(open("report_v1.json"))}
for k, (pi, s) in enumerate(sents):
    if SAY(s) == s and k in old:
        report.append((k, pi, s, (old[k][3], old[k][4], None, 0))); continue
    best = None
    for attempt in range(4):
        raw, cut = f"clips/raw_{k:02d}_{attempt}.wav", f"clips/s_{k:02d}_{attempt}.wav"
        tts(s, raw, 3000 + k * 10 + attempt); trim(raw, cut)
        r, got, extra = score(cut, s)
        if best is None or r > best[0]: best = (r, got, cut, extra)
        if r >= 0.97 and extra <= 0: break
    report.append((k, pi, s, best)); print(f"{k:02d} {best[0]:.2f} extra={best[3]} | {best[1].strip()}", flush=True)
    os.replace(best[2], f"clips/final_{k:02d}.wav")
    for a in range(4):
        p = f"clips/s_{k:02d}_{a}.wav"
        if os.path.exists(p): os.remove(p)
json.dump([[k, pi, s, b[0], b[1]] for k, pi, s, b in report], open("report.json", "w"), ensure_ascii=False, indent=1)
# assemble: 0.2 s between sentences, 0.4 s between paragraphs
parts, prev = [], None
for k, pi, s, b in report:
    if prev is not None: parts.append(0.3 if pi != prev else 0.12)
    parts.append(f"clips/final_{k:02d}.wav"); prev = pi
lst = []
for i, p in enumerate(parts):
    if isinstance(p, float):
        sil = f"clips/sil_{i}.wav"; subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", str(p), sil], check=True); lst.append(sil)
    else: lst.append(p)
open("list.txt", "w").write("".join(f"file '{p}'\n" for p in lst))
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", "list.txt", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "44100", "vo_pb1_slow.wav"], check=True)
print("done")
subprocess.run(["ffmpeg","-loglevel","error","-y","-i","vo_pb1_slow.wav","-af","atempo=1.1","-b:a","192k","vo_pb1.mp3"],check=True)
print("fast done")
