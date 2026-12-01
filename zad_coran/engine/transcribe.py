"""Transcribe the Arabic audios with word timestamps (faster-whisper)."""
import json, os, sys, time
from faster_whisper import WhisperModel

files = sys.argv[1:]
model_name = os.environ.get("WHISPER_MODEL", "large-v3-turbo")
t0 = time.time()
model = WhisperModel(model_name, device="cpu", compute_type="int8", cpu_threads=os.cpu_count(),
                     download_root=os.environ.get("WHISPER_DIR"))
print(f"model loaded in {time.time()-t0:.1f}s", flush=True)

for f in files:
    t0 = time.time()
    segs, info = model.transcribe(
        f, language="ar", beam_size=5, word_timestamps=True,
        vad_filter=True, vad_parameters={"min_silence_duration_ms": 400},
        condition_on_previous_text=False,
    )
    out = {"duration": info.duration, "segments": []}
    for s in segs:
        out["segments"].append({
            "start": round(s.start, 2), "end": round(s.end, 2), "text": s.text.strip(),
            "words": [{"w": w.word.strip(), "s": round(w.start, 2), "e": round(w.end, 2)} for w in (s.words or [])],
        })
        print(f"[{s.start:7.2f}-{s.end:7.2f}] {s.text.strip()}", flush=True)
    dst = os.path.splitext(f)[0] + ".json"
    with open(dst, "w", encoding="utf-8") as fh:
        json.dump(out, fh, ensure_ascii=False, indent=1)
    print(f"== {f}: {info.duration:.1f}s audio in {time.time()-t0:.1f}s -> {dst}", flush=True)
