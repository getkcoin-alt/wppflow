"""Speaks narration.json with Piper (a local neural voice) and writes audio/narration.wav and timeline.json.

    python3 build_audio.py /path/to/voice.onnx

The voice used for the published video is en_US-ljspeech-high (public domain). Check a voice's licence before using another: several of the
popular Piper voices are non-commercial.
"""
import json, sys, wave
from pathlib import Path
from piper import PiperVoice

voice_path = sys.argv[1]
here = Path(__file__).parent
out = here / "build" / "audio"
out.mkdir(parents=True, exist_ok=True)
data = json.loads((here / "narration.json").read_text())
voice = PiperVoice.load(voice_path)

LEAD, GAP_SENTENCE, GAP_SCENE, TAIL = 0.8, 0.45, 1.1, 2.2
rate = None
pcm = bytearray()
timeline = {"title": data["title"], "scenes": []}
t = LEAD

def silence(seconds):
    return bytes(int(rate * seconds) * 2)

for si, scene in enumerate(data["scenes"]):
    entry = {"id": scene["id"], "start": None, "end": None, "sentences": []}
    for ni, s in enumerate(scene["sentences"]):
        path = out / f"s{si:02d}_{ni:02d}.wav"
        with wave.open(str(path), "wb") as w:
            voice.synthesize_wav(s["say"], w)
        with wave.open(str(path), "rb") as r:
            rate = rate or r.getframerate()
            assert r.getframerate() == rate and r.getsampwidth() == 2 and r.getnchannels() == 1
            frames = r.readframes(r.getnframes())
            seconds = r.getnframes() / r.getframerate()
        if not pcm:
            pcm += silence(LEAD)
        entry["sentences"].append({"text": s["text"], "start": round(t, 3), "end": round(t + seconds, 3)})
        pcm += frames
        t += seconds
        if ni < len(scene["sentences"]) - 1:
            pcm += silence(GAP_SENTENCE)
            t += GAP_SENTENCE
    entry["start"] = entry["sentences"][0]["start"]
    entry["end"] = round(t, 3)
    if si < len(data["scenes"]) - 1:
        pcm += silence(GAP_SCENE)
        t += GAP_SCENE
    timeline["scenes"].append(entry)

pcm += silence(TAIL)
t += TAIL
timeline["total"] = round(t, 3)
with wave.open(str(here / "build" / "narration.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(bytes(pcm))
(here / "build" / "timeline.json").write_text(json.dumps(timeline, indent=1))
print("total", timeline["total"], "seconds;", sum(len(s["sentences"]) for s in timeline["scenes"]), "sentences")
