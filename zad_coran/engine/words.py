"""whisper.cpp word JSON -> clean word list; caption phrase builder; transcript dump."""
import json, re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
PUNCT_END = re.compile(r"[.!?؟،,:؛…]$")


def load_words(i):
    d = json.loads((ROOT / "audio" / f"audio{i}.words.json").read_text(encoding="utf-8"))
    out = []
    for seg in d["transcription"]:
        t = seg["text"].strip()
        s, e = seg["offsets"]["from"] / 1000, seg["offsets"]["to"] / 1000
        if not t:
            continue
        if out and (not re.search(r"[؀-ۿA-Za-z0-9]", t)):  # punctuation-only -> glue
            out[-1]["w"] += t; out[-1]["e"] = e; continue
        out.append({"w": t, "s": round(s, 2), "e": round(e, 2)})
    return out


def phrases(words, max_words=7, max_chars=38, gap=0.45, max_dur=3.8):
    res, cur = [], []
    for k, w in enumerate(words):
        if cur:
            prev = cur[-1]
            chars = sum(len(x["w"]) + 1 for x in cur) + len(w["w"])
            if (w["s"] - prev["e"] > gap or len(cur) >= max_words or chars > max_chars
                    or PUNCT_END.search(prev["w"]) or w["e"] - cur[0]["s"] > max_dur):
                res.append(cur); cur = []
        cur.append(dict(w))
    if cur:
        res.append(cur)
    # avoid 1-word orphans: merge into previous when close
    out = []
    for p in res:
        if out and len(p) == 1 and p[0]["s"] - out[-1][-1]["e"] < 0.3 and len(out[-1]) < max_words + 1:
            out[-1].extend(p)
        else:
            out.append(p)
    for p in out:  # smooth timing: a word stays until the next starts
        for a, b in zip(p, p[1:]):
            a["e"] = max(a["e"], min(b["s"], a["e"] + 0.3))
    return out


if __name__ == "__main__":
    i = sys.argv[1]
    ws = load_words(i)
    print(f"{len(ws)} words, last at {ws[-1]['e']:.1f}s")
    for n, p in enumerate(phrases(ws)):
        print(f"{n:3d} [{p[0]['s']:7.2f}-{p[-1]['e']:7.2f}] " + " ".join(x["w"] for x in p))
