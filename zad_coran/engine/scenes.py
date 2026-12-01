"""Scene presets -> item lists for kit.js (panel 1080x1200). Characters stand around y=1000-1080."""
import random


def A(t, **k):
    d = {"t": t}; d.update(k); return d


def bob(p=3.0, a=2.0, ph=0.0):
    return A("bob", p=p, a=a, ph=ph)


def P(x, y, outfit="bedouin", pose="stand", s=1.0, flip=False, hold=None, anim=True, ph=0.0, **k):
    d = {"k": "person", "x": x, "y": y, "outfit": outfit, "pose": pose, "s": s, "flip": flip}
    if hold:
        d["hold"] = hold
    if anim:
        d["anim"] = anim if isinstance(anim, dict) else bob(2.6 + (x % 7) / 10, 1.8, ph or (x % 5))
    d.update(k)
    return d


def bubble(x, y, text, at=0.8, fs=38, tail="right", until=1e9):
    return {"k": "bubble", "x": x, "y": y, "text": text, "fs": fs, "tail": tail,
            "anim": A("pop", at=at, until=until, pivot="center", pad=30)}


def NUR(x, y=1060, s=1.0, seed=17):
    """the Prophet ﷺ: light only, never a figure"""
    return [{"k": "nur", "x": x, "y": y, "s": s, "anim": A("pulse", p=3.2, pad=30)},
            {"k": "sparkles", "x": x, "y": y - 200 * s, "r": 230 * s, "n": 7, "seed": seed, "anim": A("twinkle", p=1.9, pad=20)},
            {"k": "sparkles", "x": x, "y": y - 200 * s, "r": 260 * s, "n": 6, "seed": seed + 3, "anim": A("twinkle", p=2.6, ph=2.0, pad=20)}]


MEN = ["bedouin", "man", "bedouin2", "elder", "traveler"]


def sky_day(kind="day", sun=(800, 330), clouds=True, birds=True, seed=1):
    it = [{"k": "sky", "type": kind}]
    if sun:
        it += [{"k": "sunglow", "x": sun[0], "y": sun[1], "r": 70, "anim": A("pulse", p=5)},
               {"k": "sun", "x": sun[0], "y": sun[1], "r": 70}]
    if clouds:
        it += [{"k": "cloud", "x": 250, "y": 250, "s": 0.75, "anim": A("drift", v=9, pad=10)},
               {"k": "cloud", "x": 760, "y": 170, "s": 0.5, "op": 0.8, "anim": A("drift", v=6, pad=10)}]
    if birds:
        it += [{"k": "birds", "x": -150, "y": 300, "n": 3, "seed": seed, "anim": A("fly", vx=38, vy=-3, a=5, p=2.2, flap=4, pad=10)}]
    return it


def sky_night(moon=(820, 260), seed=3):
    return [{"k": "sky", "type": "night"},
            {"k": "stars", "n": 26, "seed": seed, "y1": 620, "anim": A("twinkle", p=2.6, pad=4)},
            {"k": "stars", "n": 22, "seed": seed + 5, "y1": 620, "anim": A("twinkle", p=3.3, ph=2.1, pad=4)},
            {"k": "glow", "x": moon[0], "y": moon[1], "r": 170, "color": "#FFF4D6", "op": 0.33, "anim": A("pulse", p=6)},
            {"k": "moon", "x": moon[0], "y": moon[1], "r": 52}]


def desert(kind="sunset", people=(), camel=None, palms=((120, 900, 1.0, 0.12),), sun=(780, 520), extra=(), seed=2):
    it = sky_day(kind, sun=sun, seed=seed)
    it += [{"k": "mountains", "y": 700, "color": "#D3A57F" if kind != "day" else "#D6B08E", "peaks": [[160, 190, 440], [460, 130, 380], [880, 220, 480]], "seed": seed},
           {"k": "dune", "y": 740, "amp": 28, "color": "#E3C192", "seed": seed},
           {"k": "dune", "y": 850, "amp": 36, "color": "#D8AE7A", "seed": seed + 3, "ridge": True}]
    for (x, y, s, lean) in palms:
        it.append({"k": "palm", "x": x, "y": y, "s": s, "lean": lean, "dates": True, "anim": A("sway", a=1.3, p=4.6, pad=50)})
    if camel:
        it.append({"k": "camel", "x": camel[0], "y": camel[1], "s": camel[2], "flip": camel[3] if len(camel) > 3 else False, "anim": bob(3.4, 1.5)})
    it += list(people) + list(extra)
    return it


def medina(kind="day", people=(), extra=(), night=False, mosque=False, seed=4):
    it = sky_night() if night else sky_day(kind, sun=(860, 300), seed=seed)
    mc = "#56557A" if night else "#C9A07E"
    hc1, hc2 = ("#B79B86", "#AD917C") if night else ("#DFC398", "#D6B88B")
    it += [{"k": "mountains", "y": 760, "color": mc, "peaks": [[220, 230, 560], [800, 260, 620]], "seed": seed},
           {"k": "house", "x": 150, "y": 930, "w": 250, "h": 250, "color": hc1, "seed": 2},
           {"k": "house", "x": 900, "y": 920, "w": 230, "h": 300, "color": hc2, "seed": 4, "open": night}]
    if mosque:
        it.append({"k": "oldMosque", "x": 540, "y": 930, "w": 440, "h": 170, "arches": 4})
    it += [{"k": "palm", "x": 600 if not mosque else 330, "y": 925, "s": 0.85, "lean": -0.08, "anim": A("sway", a=1.1, p=5.0, pad=50)},
           {"k": "ground", "y": 925, "color": "#8E7A78" if night else "#D6B386"}]
    return it + list(people) + list(extra)


def label(text, at=0.6, y=470, w=None, until=1e9, fs=34):
    return {"k": "label", "x": 540, "y": y, "text": text, "fs": fs, "w": w or max(260, len(text) * fs * 0.5 + 80),
            "anim": A("pop", at=at, until=until, pivot="center", pad=20)}


def desert_night(people=(), extra=(), moon=(820, 240), palms=((120, 920, 0.95, 0.1),), seed=3):
    it = sky_night(moon=moon, seed=seed)
    it += [{"k": "mountains", "y": 720, "color": "#4F4D6E", "peaks": [[180, 180, 460], [520, 120, 380], [900, 210, 480]], "seed": seed},
           {"k": "dune", "y": 760, "amp": 28, "color": "#615B7A", "seed": seed},
           {"k": "dune", "y": 870, "amp": 36, "color": "#736A86", "seed": seed + 3, "ridge": True}]
    for (x, y, s, lean) in palms:
        it.append({"k": "palm", "x": x, "y": y, "s": s, "lean": lean, "anim": A("sway", a=1.2, p=4.8, pad=50)})
    return it + list(people) + list(extra)


def garden(people=(), extra=(), palace=True, saplings=False):
    it = [{"k": "sky", "type": "dawn"},
          {"k": "glow", "x": 540, "y": 380, "r": 420, "color": "#FFF1C9", "op": 0.7, "anim": A("pulse", p=6)},
          {"k": "cloud", "x": 220, "y": 230, "s": 0.7, "anim": A("drift", v=8, pad=10)},
          {"k": "birds", "x": -150, "y": 300, "n": 4, "seed": 3, "anim": A("fly", vx=36, vy=-2, a=5, p=2.2, flap=4, pad=10)}]
    if palace:
        it.append({"k": "palace", "x": 540, "y": 760, "s": 0.9})
    it += [{"k": "dune", "y": 740, "amp": 30, "color": "#B9CF8A", "seed": 2},
           {"k": "dune", "y": 840, "amp": 30, "color": "#A5C276", "seed": 5},
           {"k": "river", "y": 930},
           {"k": "dune", "y": 1040, "amp": 20, "color": "#94B567", "seed": 7},
           {"k": "flowers", "n": 40, "y0": 1050, "y1": 1190},
           {"k": "tree", "x": 130, "y": 900, "s": 1.0, "fruit": "#E0884A", "anim": A("sway", a=0.8, p=5.5, pad=30)},
           {"k": "tree", "x": 950, "y": 880, "s": 1.1, "color": "#8DB35E", "fruit": "#D94F5C", "anim": A("sway", a=0.8, p=6.0, ph=1.0, pad=30)}]
    return it + list(people) + list(extra)


def kaaba_scene(people=(), extra=(), night=False):
    it = [{"k": "sky", "type": "night"}, {"k": "stars", "n": 30, "seed": 4, "y1": 420, "anim": A("twinkle", p=2.8, pad=4)}] if night else [
          {"k": "sky", "type": "day"},
          {"k": "sunglow", "x": 540, "y": 250, "r": 60, "color": "#FFF6DD", "anim": A("pulse", p=6)}]
    it += [{"k": "haram", "y": 640},
          {"k": "mataf", "y": 800},
          {"k": "crowd", "x0": 120, "x1": 960, "y0": 760, "y1": 800, "n": 10, "s": 0.32, "seed": 4},
          {"k": "kaaba", "x": 520, "y": 880, "s": 1.15},
          {"k": "crowd", "x0": 80, "x1": 1000, "y0": 900, "y1": 960, "n": 7, "s": 0.42, "seed": 9}]
    return it + list(people) + list(extra)


def interior(people=(), extra=(), night=True, lantern=True):
    it = [{"k": "interior", "floorY": 860, "niches": [190, 890]},
          {"k": "windowArch", "x": 540, "y": 680, "w": 220, "h": 320, "day": not night}]
    if lantern:
        it += [{"k": "glow", "x": 190, "y": 430, "r": 230, "anim": A("flicker", p=1.7)},
               {"k": "lantern", "x": 190, "y": 430, "chain": 430, "anim": A("sway", a=1.4, p=3.8, pad=20)}]
    it += [{"k": "rug", "x": 540, "y": 1010, "w": 640, "h": 130}]
    return it + list(people) + list(extra)


def valley_sheep(people=(), extra=()):
    it = sky_day("day", sun=(540, 380), seed=5)
    it += [{"k": "mountains", "y": 880, "color": "#C9997A", "peaks": [[130, 560, 620], [950, 600, 660]], "seed": 8},
           {"k": "ground", "y": 860, "color": "#D9B484"},
           {"k": "flock", "x0": 300, "x1": 760, "y0": 830, "y1": 900, "n": 9, "s": 0.6, "seed": 2},
           {"k": "flock", "x0": 260, "x1": 800, "y0": 930, "y1": 1060, "n": 9, "s": 0.85, "seed": 7, "anim": bob(3.0, 1.2)}]
    return it + list(people) + list(extra)


def dua_closeup(night=True, extra=()):
    it = (sky_night(moon=(540, 300)) if night else sky_day("dawn", sun=(540, 360), clouds=True, birds=False))
    it += [{"k": "rays", "x": 540, "y": -60, "n": 7, "anim": A("pulse", p=5.5)},
           {"k": "mountains", "y": 900, "color": "#56557A" if night else "#D3A57F", "peaks": [[200, 200, 600], [880, 240, 640]]},
           {"k": "hands", "x": 540, "y": 1210, "s": 1.25, "anim": A("bob", p=4.5, a=4)}]
    return it + list(extra)


def light_scene(extra=(), kind="dawn"):
    """abstract spiritual scene: rays, dunes, glowing sky"""
    it = sky_day(kind, sun=(540, 520), clouds=True, birds=True)
    it += [{"k": "rays", "x": 540, "y": 520, "n": 9, "len": 900, "anim": A("pulse", p=5)},
           {"k": "dune", "y": 760, "amp": 30, "color": "#E3C192", "seed": 3},
           {"k": "dune", "y": 870, "amp": 40, "color": "#D8AE7A", "seed": 6, "ridge": True}]
    return it + list(extra)
