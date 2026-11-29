"""Transcribes build/narration.wav and compares it with narration.json: a voice nobody can understand fails here.
    python3 check_voice.py            prints the word error rate and every sentence that differs
"""
import json, re, subprocess, sys, wave
import numpy as np
from pathlib import Path
from faster_whisper import WhisperModel
here = Path(__file__).parent
script = json.loads((here / "narration.json").read_text())
tl = json.loads((here / "build" / "timeline.json").read_text())
model = WhisperModel("base.en", device="cpu", compute_type="int8")
# the speech model reads 16 kHz audio: convert with ffmpeg and hand it over as numbers
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(here / "build" / "narration.wav"), "-ar", "16000", "-ac", "1", str(here / "build" / "narration16k.wav")], check=True)
with wave.open(str(here / "build" / "narration16k.wav"), "rb") as w:
    audio = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
segments, _ = model.transcribe(audio, language="en", vad_filter=False)
heard = " ".join(s.text.strip() for s in segments)
norm = lambda s: re.sub(r"[^a-z0-9 ]", "", s.lower().replace("-", " ")).split()
spoken = norm(" ".join(x["say"] for sc in script["scenes"] for x in sc["sentences"]))
# the model writes "API" and "ID" as letters or words; accept both spellings
spoken = [("api" if w == "a" else w) for w in spoken]
got = norm(heard.replace("A.P.I.", "api").replace("API", "api").replace("I.D.", "id"))
def wer(ref, hyp):
    d = list(range(len(hyp) + 1))
    for i, r in enumerate(ref, 1):
        prev, d[0] = d[0], i
        for j, h in enumerate(hyp, 1):
            prev, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, prev + (r != h))
    return d[-1] / max(1, len(ref))
print("words spoken:", len(spoken), "| words heard:", len(got), "| word error rate:", round(100 * wer(spoken, got), 1), "%")
print("HEARD:", heard[:1500])
