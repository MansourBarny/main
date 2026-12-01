"""Prepare all graphic assets of a reel with Chrome: scene layers (static runs + animated sprites),
title / subtitle / pill / caption images with word boxes. Output: work/<id>/assets + meta.json"""
import json, sys, pathlib, copy
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent
W, H = 1080, 1200
MAROON, GOLD, INK = "#6B1D1F", "#C08A3E", "#4A2A22"


def shot(pg, path, clip):
    x0, y0 = max(0, int(clip["x"])), max(0, int(clip["y"]))
    x1, y1 = min(W, int(clip["x"] + clip["w"] + 1)), min(H, int(clip["y"] + clip["h"] + 1))
    if x1 - x0 < 2 or y1 - y0 < 2:
        return None
    pg.screenshot(path=str(path), clip={"x": x0, "y": y0, "width": x1 - x0, "height": y1 - y0}, omit_background=True)
    return [x0, y0, x1 - x0, y1 - y0]


def text_img(pg, path, opts):
    info = pg.evaluate("o => setText(o)", opts)
    el = pg.query_selector("#tb")
    el.screenshot(path=str(path), omit_background=True)
    return info


def prep(spec_path, pg):
    spec = json.loads(pathlib.Path(spec_path).read_text(encoding="utf-8"))
    out = ROOT.parent / "work" / spec["id"]
    A = out / "assets"; A.mkdir(parents=True, exist_ok=True)
    meta = {"spec": spec, "scenes": [], "captions": []}
    pg.set_viewport_size({"width": W, "height": H})

    # ---------------- scenes
    for si, sc in enumerate(spec["scenes"]):
        layers, run = [], []

        def flush():
            if not run:
                return
            bb = pg.evaluate("([it]) => setItems(it)", [run])
            name = f"s{si}_L{len(layers)}.png"
            box = shot(pg, A / name, {"x": bb["x"] - 12, "y": bb["y"] - 12, "w": bb["w"] + 24, "h": bb["h"] + 24})
            if box:
                layers.append({"type": "static", "png": name, "box": box})
            run.clear()

        for it in sc["items"]:
            anim = it.get("anim")
            if not anim:
                run.append(it); continue
            flush()
            pad = anim.get("pad", 40)
            frames = []
            nfr = 2 if anim.get("t") == "fly" else 1
            for f in range(nfr):
                it2 = copy.deepcopy(it); it2.pop("anim", None)
                if nfr > 1:
                    it2["frame"] = f
                bb = pg.evaluate("([it]) => setItems(it)", [[it2]])
                name = f"s{si}_L{len(layers)}_{f}.png"
                # sprites may move: don't clip to panel for drift/fly; screenshot within panel anyway
                box = shot(pg, A / name, {"x": bb["x"] - pad, "y": bb["y"] - pad, "w": bb["w"] + 2 * pad, "h": bb["h"] + 2 * pad})
                frames.append({"png": name, "box": box})
            if frames[0]["box"]:
                layers.append({"type": "sprite", "frames": frames, "anim": anim,
                               "pivot": [it.get("x", 540), it.get("y", 600)]})
        flush()
        meta["scenes"].append({"s": sc["s"], "layers": layers, "cam": sc.get("cam", {}),
                               "motes": sc.get("motes", 0), "dark": sc.get("dark", False)})
        print(f"scene {si}: {len(layers)} layers", flush=True)

    # ---------------- header texts
    pg.set_viewport_size({"width": 1080, "height": 1920})
    meta["title"] = []
    for li, line in enumerate(spec["title"]):
        name = f"title{li}.png"
        info = text_img(pg, A / name, {"words": [line], "size": spec.get("title_size", 118), "width": 1040, "lh": 1.3, "pad": 14, "color": MAROON})
        meta["title"].append({"png": name, "h": info["h"]})
    if spec.get("tag"):
        info = text_img(pg, A / "tag.png", {"words": [spec["tag"]], "size": 36, "width": 1000, "lh": 1.25, "pad": 4,
                                            "color": "#9A6B3A", "dir": "ltr", "ls": 1})
        meta["tag"] = {"png": "tag.png", "h": info["h"]}
    st = spec.get("subtitle")
    if st:
        info = text_img(pg, A / "subtitle.png", {"words": st["words"], "highlight": st.get("hl", []), "size": 56, "width": 1000, "lh": 1.4, "pad": 8, "color": INK, "hcolor": GOLD})
        meta["subtitle"] = {"png": "subtitle.png", "h": info["h"]}
    if spec.get("pill"):
        p = spec["pill"]
        sz = pg.evaluate("o => setPill(o)", {"text": p["text"], "bg": p.get("bg", MAROON), "size": 42})
        pg.query_selector("#pill").screenshot(path=str(A / "pill.png"), omit_background=True)
        meta["pill"] = {"png": "pill.png"}
    if spec.get("end"):
        e = spec["end"]
        text_img(pg, A / "end1.png", {"words": e["l1"].split(" "), "highlight": e.get("hl1", []), "size": 64, "width": 1000, "lh": 1.45, "pad": 10, "color": MAROON, "hcolor": GOLD})
        text_img(pg, A / "end2.png", {"words": e["l2"].split(" "), "highlight": e.get("hl2", []), "size": 50, "width": 1000, "lh": 1.45, "pad": 8, "color": INK, "hcolor": GOLD})
        meta["end"] = {"l1": "end1.png", "l2": "end2.png"}

    # ---------------- captions
    csz = spec.get("cap_size", 66)
    for ci, cap in enumerate(spec["captions"]):
        words = [w["w"] for w in cap["words"]]
        o = {"words": words, "size": csz, "width": 980, "lh": 1.62, "pad": 6, "color": MAROON}
        info = text_img(pg, A / f"c{ci}_n.png", o)
        o2 = dict(o); o2["color"] = GOLD
        text_img(pg, A / f"c{ci}_h.png", o2)
        meta["captions"].append({"n": f"c{ci}_n.png", "h": f"c{ci}_h.png", "w": info["w"], "hh": info["h"],
                                 "rects": info["rects"], "words": cap["words"]})
    (out / "meta.json").write_text(json.dumps(meta, ensure_ascii=False), encoding="utf-8")
    print("prepared", spec["id"], len(meta["captions"]), "captions", flush=True)


if __name__ == "__main__":
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome")
        pg = b.new_page(viewport={"width": W, "height": H})
        pg.goto((ROOT / "kit.html").as_uri())
        pg.evaluate("document.fonts.load('700 40px Naskh')")
        pg.evaluate("document.fonts.ready")
        for sp in sys.argv[1:]:
            prep(sp, pg)
        b.close()
