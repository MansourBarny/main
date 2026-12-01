"""Frame compositor: animates prepared layers and pipes raw frames into ffmpeg.
usage: render.py <reel_id> [--preview SECONDS] [--frames t1,t2,...]"""
import json, math, os, subprocess, sys, time, pathlib
import numpy as np
import cv2
from PIL import Image, ImageFilter
cv2.setNumThreads(int(os.environ.get("CV_THREADS", "2")))

ROOT = pathlib.Path(__file__).resolve().parent.parent
FF = os.environ.get("FFMPEG", "ffmpeg")
FW, FH, PW, PH, PANEL_Y = 1080, 1920, 1080, 1200, 660
FPS = 30
CREAM = (243, 232, 214)
AQ = 20  # alpha quantization levels


def ease(x):
    x = min(1.0, max(0.0, x)); return x * x * (3 - 2 * x)


def ease_out(x):
    x = min(1.0, max(0.0, x)); return 1 - (1 - x) ** 3


_acache = {}


def with_alpha(im, a):
    """alpha-multiplied copy, quantized + cached (images live for the whole render)"""
    q = round(max(0.0, min(1.0, a)) * AQ)
    if q >= AQ:
        return im
    key = (id(im), q)
    r = _acache.get(key)
    if r is None:
        arr = np.asarray(im).copy()
        arr[..., 3] = (arr[..., 3].astype(np.uint16) * q // AQ).astype(np.uint8)
        r = Image.fromarray(arr, "RGBA")
        _acache[key] = r
    return r


def crop_alpha(im):
    bb = im.getchannel("A").getbbox()
    if not bb:
        return None, (0, 0)
    return im.crop(bb), (bb[0], bb[1])


class Reel:
    def __init__(self, rid):
        self.dir = ROOT / "work" / rid
        self.meta = json.loads((self.dir / "meta.json").read_text(encoding="utf-8"))
        self.spec = self.meta["spec"]
        A = self.dir / "assets"
        ld = lambda n: Image.open(A / n).convert("RGBA")
        self.lead = self.spec.get("lead", 1.0)
        self.tail = self.spec.get("tail", 2.6)
        self.a0, self.a1 = self.spec["a_start"], self.spec["a_end"]
        self.T = self.lead + (self.a1 - self.a0) + self.tail
        self.xcache = {}
        # ---- scenes: merge consecutive statics, crop to content
        self.scenes = []
        for sc in self.meta["scenes"]:
            parts, cur = [], None
            for L in sc["layers"]:
                if L["type"] == "static":
                    if cur is None:
                        cur = Image.new("RGBA", (PW, PH), (0, 0, 0, 0))
                    x, y, w, h = L["box"]
                    cur.alpha_composite(ld(L["png"]), (x, y))
                else:
                    if cur is not None:
                        parts.append(["static", cur]); cur = None
                    frames = [(ld(f["png"]), f["box"]) for f in L["frames"]]
                    parts.append(["sprite", frames, L["anim"], L["pivot"]])
            if cur is not None:
                parts.append(["static", cur])
            if parts and parts[0][0] == "static":
                base = Image.new("RGBA", (PW, PH), CREAM + (255,))
                base.alpha_composite(parts[0][1])
                arr = np.array(base); arr[-4:] = arr[-5]; base = Image.fromarray(arr, "RGBA")
                parts[0] = ["base", base]
            else:
                parts.insert(0, ["base", Image.new("RGBA", (PW, PH), CREAM + (255,))])
            for p in parts[1:]:
                if p[0] == "static":
                    im, off = crop_alpha(p[1])
                    p[1] = im; p.append(off)
            parts = [p for p in parts if not (p[0] == "static" and p[1] is None)]
            self.scenes.append({"s": sc["s"], "parts": parts, "cam": sc.get("cam", {}), "motes": sc.get("motes", 0)})
        for i, sc in enumerate(self.scenes):
            sc["e"] = self.scenes[i + 1]["s"] if i + 1 < len(self.scenes) else self.a1 + 10
        # ---- static frame background (paper + vignette) with the title baked in
        rng = np.random.default_rng(1)
        noise = rng.normal(0, 1, (FH // 2, FW // 2)).astype(np.float32)
        noise = np.array(Image.fromarray(((noise * 40) + 128).clip(0, 255).astype(np.uint8)).resize((FW, FH), Image.BILINEAR).filter(ImageFilter.GaussianBlur(0.8)), dtype=np.float32) - 128
        yy, xx = np.mgrid[0:FH, 0:FW].astype(np.float32)
        vig = 1 - 0.07 * (((xx - FW / 2) / (FW / 2)) ** 2 + ((yy - FH * 0.42) / (FH * 0.6)) ** 2)
        bg = np.zeros((FH, FW, 3), np.float32)
        for c in range(3):
            bg[..., c] = CREAM[c] * vig + noise * 0.09
        self.bg = Image.fromarray(bg.clip(0, 255).astype(np.uint8), "RGB")
        y = self.spec.get("title_y", 120)
        for t in self.meta["title"]:
            im = ld(t["png"])
            self.bg.paste(im, ((FW - im.width) // 2, y), im)
            y += int(im.height * 0.86)
        if self.meta.get("tag"):
            im = ld(self.meta["tag"]["png"])
            self.bg.paste(im, ((FW - im.width) // 2, y - 4), im)
            y += im.height - 2
        self.y_after_title = y + 6
        # ---- panel fade mask (only the top band needs blending)
        self.fade = fade = self.spec.get("fade", 120)
        xx_ = np.linspace(0, 1, fade)
        band = np.repeat((xx_ * xx_ * (3 - 2 * xx_))[:, None], PW, axis=1)
        self.pmask = Image.fromarray((band * 255).astype(np.uint8), "L")
        self.pmask_inv = Image.fromarray(((1 - band) * 255).astype(np.uint8), "L")
        self.bg_band = self.bg.crop((0, PANEL_Y, PW, PANEL_Y + fade))
        # ---- texts
        self.sub = ld(self.meta["subtitle"]["png"]) if self.meta.get("subtitle") else None
        self.pill = ld(self.meta["pill"]["png"]) if self.meta.get("pill") else None
        self.end = [ld(self.meta["end"]["l1"]), ld(self.meta["end"]["l2"])] if self.meta.get("end") else None
        self.caps = []
        size = self.spec.get("cap_size", 66); lh = size * 1.62
        for c in self.meta["captions"]:
            n, h = ld(c["n"]), ld(c["h"])
            crops = []
            for r in c["rects"]:
                cy = r["y"] + r["h"] / 2
                line_top = 6 + math.floor((cy - 6) / lh) * lh
                y0, y1 = int(max(0, line_top - 4)), int(min(n.height, line_top + lh + 4))
                x0, x1 = int(max(0, r["x"] - 9)), int(min(n.width, r["x"] + r["w"] + 9))
                crops.append((x0, y0, n.crop((x0, y0, x1, y1)), h.crop((x0, y0, x1, y1))))
            self.caps.append({"words": c["words"], "crops": crops, "w": n.width, "h": n.height,
                              "s": c["words"][0]["s"], "e": c["words"][-1]["e"]})
        for i, c in enumerate(self.caps):
            nxt = self.caps[i + 1]["s"] if i + 1 < len(self.caps) else c["e"] + 1.5
            c["hide"] = min(nxt, c["e"] + 1.2)
        # ---- dust motes
        d = 24; yy2, xx2 = np.mgrid[0:d, 0:d]
        r = np.sqrt((xx2 - d / 2 + .5) ** 2 + (yy2 - d / 2 + .5) ** 2) / (d / 2)
        a = (np.clip(1 - r, 0, 1) ** 2 * 255).astype(np.uint8)
        mote = np.zeros((d, d, 4), np.uint8); mote[..., 0] = 255; mote[..., 1] = 240; mote[..., 2] = 200; mote[..., 3] = a
        self.mote = Image.fromarray(mote, "RGBA"); self.mote_s = self.mote.resize((15, 15), Image.BILINEAR)
        mr = np.random.default_rng(7)
        self.motes = [(mr.uniform(0, PW), mr.uniform(0, PH), mr.uniform(.4, 1.0), mr.uniform(0, 6.28), mr.uniform(8, 22)) for _ in range(40)]

    # ------------------------------------------------------------ sprites
    def xform(self, im, ang, sc, fx, fy, px, py):
        key = (id(im), round(ang, 1), round(sc, 3), round(fx * 4) / 4, round(fy * 4) / 4)
        r = self.xcache.get(key)
        if r is None:
            ang, sc, fx, fy = key[1], key[2], key[3], key[4]
            ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
            a = ca / sc; b = sa / sc; d = -sa / sc; e = ca / sc
            c = px - a * (px + fx) - b * (py + fy)
            f = py - d * (px + fx) - e * (py + fy)
            r = im.transform(im.size, Image.AFFINE, (a, b, c, d, e, f), resample=Image.BILINEAR)
            if len(self.xcache) > 6000:
                self.xcache.clear(); _acache.clear()
            self.xcache[key] = r
        return r

    @staticmethod
    def paste_clip(panel, im, X, Y):
        cx, cy = max(0, -X), max(0, -Y)
        ex, ey = min(im.width, PW - X), min(im.height, PH - Y)
        if cx >= ex or cy >= ey:
            return
        if cx or cy or ex < im.width or ey < im.height:
            im = im.crop((cx, cy, ex, ey))
        panel.alpha_composite(im, (X + cx, Y + cy))

    def sprite(self, panel, part, ts, tl):
        _, frames, an, pivot = part
        t = an.get("t")
        fi = int(ts * an.get("flap", 5)) % 2 if t == "fly" else 0
        im, (bx, by, bw, bh) = frames[fi]
        dx = dy = ang = 0.0; sc = 1.0; alpha = 1.0
        ph = an.get("ph", 0.0); per = an.get("p", 3.0); amp = an.get("a", 4)
        w = 2 * math.pi * ts / per + ph
        if t == "bob":
            dy = -abs(math.sin(w)) * amp if an.get("hop") else math.sin(w) * amp
        elif t == "sway":
            ang = math.sin(w) * amp
        elif t == "drift":
            span = PW + bw + 200
            dx = ((bx + an.get("v", 12) * ts + an.get("off", 0) + 100 + bw) % span) - 100 - bw - bx
        elif t == "fly":
            dx = an.get("vx", 60) * tl + an.get("x0", 0); dy = math.sin(w) * amp + an.get("vy", -6) * tl
        elif t == "twinkle":
            alpha = 0.5 + 0.5 * (0.5 + 0.5 * math.sin(w))
        elif t == "pulse":
            alpha = 0.72 + 0.28 * (0.5 + 0.5 * math.sin(w))
        elif t == "flicker":
            alpha = 0.8 + 0.1 * math.sin(w) + 0.1 * math.sin(w * 2.7 + 1.3)
        elif t == "walk":
            dx = an.get("vx", 40) * tl; dy = -abs(math.sin(w)) * amp
        elif t == "pop":
            t0 = an.get("at", 0.6); t1 = an.get("until", 1e9)
            k = (tl - t0) / 0.4
            if k <= 0 or tl > t1 + 0.3:
                return
            if k < 1:
                sc = 0.55 + 0.45 * ease_out(k) + 0.07 * math.sin(k * math.pi)
            alpha = min(1, k * 2) * (1 - ease((tl - t1) / 0.3) if tl > t1 else 1)
        elif t == "rise":
            k = ease_out((tl - an.get("at", 0.3)) / 0.8)
            dy = (1 - k) * an.get("a", 60); alpha = k
        if alpha <= 0.02:
            return
        ix, iy = math.floor(dx), math.floor(dy)
        fx, fy = dx - ix, dy - iy
        if ang == 0 and sc == 1 and fx < 0.125 and fy < 0.125:
            out = im
        elif ang == 0 and sc == 1 and fx > 0.875 and fy > 0.875:
            out = im; ix += 1; iy += 1
        else:
            px, py = pivot[0] - bx, pivot[1] - by
            if an.get("pivot") == "center":
                px, py = bw / 2, bh / 2
            out = self.xform(im, ang, sc, fx, fy, px, py)
        self.paste_clip(panel, with_alpha(out, alpha), int(bx + ix), int(by + iy))

    def panel(self, sc, at):
        ts, tl = at, at - sc["s"]
        parts = sc["parts"]
        p = parts[0][1].copy()
        for part in parts[1:]:
            if part[0] == "static":
                p.alpha_composite(part[1], part[2])
            else:
                self.sprite(p, part, ts, tl)
        for (mx, my, sz, ph, v) in self.motes[:sc["motes"]]:
            y = (my - v * ts) % PH; x = (mx + 14 * math.sin(ts * 0.5 + ph)) % PW
            a = (0.35 + 0.35 * math.sin(ts * 1.3 + ph)) * sz
            self.paste_clip(p, with_alpha(self.mote if sz > .7 else self.mote_s, a), int(x), int(y))
        cam = sc["cam"]; dur = max(1.0, sc["e"] - sc["s"])
        z0, z1 = cam.get("z0", 1.06), cam.get("z1", 1.13)
        k = ease(tl / (dur + 0.6))
        z = z0 + (z1 - z0) * k
        fx, fy = cam.get("fx", 540), cam.get("fy", 1000)
        panx = cam.get("pan", 0) * (k - 0.5)
        w, h = PW / z, PH / z
        x0 = min(max(0, fx - (fx / PW) * w + panx), PW - w)
        y0 = min(max(0, fy - (fy / PH) * h), PH - h)
        M = np.array([[z, 0, -x0 * z], [0, z, -y0 * z]], np.float32)
        out = cv2.warpAffine(np.asarray(p.convert("RGB")), M, (PW, FH - PANEL_Y), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        return Image.fromarray(out)

    def scene_at(self, at):
        idx = 0
        for i, sc in enumerate(self.scenes):
            if at >= sc["s"]:
                idx = i
        return idx

    # ------------------------------------------------------------ frame
    def frame(self, vt):
        at = vt - self.lead + self.a0
        f = self.bg.copy()
        i = self.scene_at(at)
        sc = self.scenes[i]
        XF = 0.55
        pnl = self.panel(sc, at)
        if i > 0 and at - sc["s"] < XF:
            prev = self.panel(self.scenes[i - 1], at)
            pnl = Image.blend(prev, pnl, ease((at - sc["s"]) / XF))
        f.paste(pnl, (0, PANEL_Y))
        f.paste(self.bg_band, (0, PANEL_Y), self.pmask_inv)
        ya = self.y_after_title
        k = 1 - ease((vt - (self.lead - 0.35)) / 0.45)
        if k > 0 and self.sub is not None:
            s = with_alpha(self.sub, k)
            f.paste(s, ((FW - s.width) // 2, ya), s)
            if self.pill is not None:
                pl = with_alpha(self.pill, k)
                f.paste(pl, ((FW - pl.width) // 2, ya + self.sub.height + 10), pl)
        cap_top, cap_bot = ya, PANEL_Y + 40
        if vt >= self.lead - 0.1 and at <= self.a1:
            for c in self.caps:
                if c["s"] - 0.05 <= at < c["hide"]:
                    out_k = 1 - ease((at - (c["hide"] - 0.18)) / 0.18)
                    oy = cap_top + max(0, ((cap_bot - cap_top) - c["h"]) // 2)
                    ox = (FW - c["w"]) // 2
                    cur = None
                    for wi, wd in enumerate(c["words"]):
                        if wd["s"] <= at:
                            cur = wi
                    for wi, wd in enumerate(c["words"]):
                        if at < wd["s"] - 0.02:
                            continue
                        x0, y0, cn, ch = c["crops"][wi]
                        kin = ease_out((at - wd["s"] + 0.02) / 0.16)
                        im = ch if wi == cur and at < wd["e"] + 0.25 else cn
                        im = with_alpha(im, kin * out_k)
                        f.paste(im, (ox + x0, oy + y0 + int((1 - kin) * 14)), im)
        if self.end and at > self.a1 - 0.2:
            k = ease_out((at - self.a1 + 0.2) / 0.6)
            l1, l2 = with_alpha(self.end[0], k), with_alpha(self.end[1], k)
            oy = ya + 20 + int((1 - k) * 20)
            f.paste(l1, ((FW - l1.width) // 2, oy), l1)
            f.paste(l2, ((FW - l2.width) // 2, oy + l1.height - 6), l2)
        return f


def main():
    rid = sys.argv[1]
    args = sys.argv[2:]
    R = Reel(rid)
    if "--frames" in args:
        ts = [float(x) for x in args[args.index("--frames") + 1].split(",")]
        for t in ts:
            R.frame(t).save(R.dir / f"frame_{t:06.2f}.jpg", quality=92)
        print("frames saved"); return
    T = R.T
    out = ROOT / "out" / f"{rid}.mp4"
    if "--preview" in args:
        T = float(args[args.index("--preview") + 1]); out = R.dir / "preview.mp4"
    n = int(round(T * FPS))
    spec = R.spec
    ad = int(R.lead * 1000)
    audio_filter = (f"atrim={R.a0}:{R.a1},asetpts=PTS-STARTPTS,afade=t=in:d=0.08,"
                    f"afade=t=out:st={R.a1 - R.a0 - 0.35:.3f}:d=0.35,adelay={ad}|{ad},apad")
    cmd = [FF, "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{FW}x{FH}", "-r", str(FPS), "-i", "-",
           "-i", str(ROOT / spec["audio"]), "-filter_complex", f"[1:a]{audio_filter}[a]", "-map", "0:v", "-map", "[a]",
           "-c:v", "libx264", "-preset", os.environ.get("X264_PRESET", "veryfast"), "-tune", "animation", "-crf", os.environ.get("CRF", "19"),
           "-pix_fmt", "yuv420p", "-profile:v", "high", "-g", "60", "-threads", os.environ.get("X264_THREADS", "2"),
           "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", f"{T:.3f}", "-movflags", "+faststart", str(out)]
    pr = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    t0 = time.time()
    for k in range(n):
        pr.stdin.write(R.frame(k / FPS).tobytes())
        if k % 450 == 0:
            el = time.time() - t0
            print(f"{rid}: {k}/{n} frames  {k / max(el, 1e-3):.1f} fps", flush=True)
    pr.stdin.close(); pr.wait()
    print(f"{rid}: done {n} frames in {time.time() - t0:.0f}s -> {out}", flush=True)


if __name__ == "__main__":
    main()
