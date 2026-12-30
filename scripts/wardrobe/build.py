"""Bake wardrobe-rail artwork from real product photos.

For each entry in items.json this cuts the product out of its photo, hangs it
on a hanger or hook, makes the side-on view, and writes
  public/wardrobe/<slug>/{front,side,back}.webp
plus src/data/wardrobe.json (which the site reads).

Usage:  python scripts/wardrobe/build.py [slug ...]
Needs:  pip install rembg onnxruntime opencv-python-headless pillow numpy
"""
import io, json, sys, urllib.request
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from rembg import new_session, remove

import sides

ROOT = Path(__file__).resolve().parents[2]
ITEMS = json.loads((Path(__file__).parent / "items.json").read_text("utf8"))
OUT = ROOT / "public" / "wardrobe"
BODY = 760          # product height in px on the canvas
HOOK = 130          # space above the product for the hook
cv2.setNumThreads(2)
_session = None


def session():
    global _session
    _session = _session or new_session("u2net")
    return _session


def load(src):
    if src.startswith("http"):
        with urllib.request.urlopen(src) as r:
            return Image.open(io.BytesIO(r.read())).convert("RGB")
    return Image.open(ROOT / "public" / src.lstrip("/")).convert("RGB")


def matte(img, mode, poly):
    """Alpha mask (float 0..1) for the product."""
    rgb = np.asarray(img)
    h, w = rgb.shape[:2]
    if mode == "poly":
        m = np.zeros((h * 4, w * 4), np.uint8)
        cv2.fillPoly(m, [(np.array(poly) * [w * 4, h * 4]).astype(np.int32)], 255)
        return cv2.resize(cv2.GaussianBlur(m, (0, 0), 4), (w, h), interpolation=cv2.INTER_AREA) / 255.0
    soft = np.asarray(remove(img, session=session(), only_mask=True)).astype(np.float32) / 255
    if mode == "soft":
        # Garment is nearly the backdrop's colour: trust the network's outline.
        hard = (cv2.GaussianBlur(soft, (0, 0), 1.5) > 0.5).astype(np.uint8)
    elif mode == "net":
        # Sharpen the network's soft edge with GrabCut on the real pixels.
        gc = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
        gc[soft > 0.5] = cv2.GC_PR_FGD
        k = max(3, w // 90)
        gc[cv2.erode((soft > 0.85).astype(np.uint8), np.ones((k, k))) > 0] = cv2.GC_FGD
        gc[cv2.dilate((soft > 0.1).astype(np.uint8), np.ones((k, k))) == 0] = cv2.GC_BGD
        cv2.grabCut(rgb[:, :, ::-1].copy(), gc, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
        hard = np.isin(gc, (1, 3)).astype(np.uint8)
    else:
        # Flat studio backdrop: flood in from the border, colour-distance based.
        bg = np.median(np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]]), axis=0)
        dist = np.abs(rgb.astype(np.float32) - bg).max(axis=2)
        near = (dist < 9).astype(np.uint8)
        n, lab, stats, _ = cv2.connectedComponentsWithStats(near)
        border = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
        out = np.isin(lab, border[border != 0]) & (near > 0)
        for i in range(1, n):  # holes seen through handles and straps
            if stats[i, cv2.CC_STAT_AREA] > w * h * 0.0006 and soft[lab == i].mean() < 0.35:
                out |= lab == i
        hard = (~out).astype(np.uint8)
        if mode != "thin":  # "thin" keeps chains and cords the network misses
            hard &= (cv2.dilate(soft, np.ones((9, 9))) > 0.12).astype(np.uint8)
        # drop the soft floor shadow: grey, light, low in the frame
        sat = rgb.max(2).astype(int) - rgb.min(2)
        ys = np.arange(h)[:, None] / h
        hard[(rgb.min(2) > 150) & (sat < 14) & (soft < 0.5) & (ys > 0.5)] = 0
    if mode != "thin":
        hard = cv2.morphologyEx(hard, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, lab, stats, _ = cv2.connectedComponentsWithStats(hard)
    big = stats[1:, cv2.CC_STAT_AREA].max()
    keep = [i for i in range(1, n) if stats[i, cv2.CC_STAT_AREA] > big * (0.0005 if mode == "thin" else 0.05)]
    hard = np.isin(lab, keep).astype(np.uint8)
    if mode != "thin":
        hard = cv2.erode(hard, np.ones((3, 3), np.uint8))
    return cv2.GaussianBlur(hard.astype(np.float32), (0, 0), 0.9)


def cutout(spec):
    img = load(spec["src"])
    if "crop" in spec:
        w, h = img.size
        a, b, c, d = spec["crop"]
        img = img.crop((int(a * w), int(b * h), int(c * w), int(d * h)))
    if img.height > 1000:  # plenty for a 760px-tall piece, and far quicker
        img = img.resize((round(img.width * 1000 / img.height), 1000), Image.LANCZOS)
    a = matte(img, spec.get("mode", "flat"), spec.get("poly"))
    rgba = np.dstack([np.asarray(img), (a * 255).astype(np.uint8)])
    ys, xs = np.where(a > 0.3)
    im = Image.fromarray(rgba).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    if spec.get("trim"):  # slice off a baked-in floor shadow
        im = im.crop((0, 0, im.width, round(im.height * (1 - spec["trim"]))))
    if spec.get("rotate"):
        im = im.rotate(spec["rotate"], expand=True, resample=Image.BICUBIC)
        im = im.crop(im.getchannel("A").getbbox())
    s = BODY / im.height
    return im.resize((round(im.width * s), BODY), Image.LANCZOS)


def side_view(item, front):
    """The piece as it hangs on the rail; see sides.py."""
    spec = item["side"]
    if "shirt" in spec:
        pink = next(i for i in ITEMS if i["slug"] == "pink-polo-shirt")
        return sides.shirt(cutout(pink["side"]), front, spec["shirt"])
    if "turn" in spec:
        return sides.turned(cutout(spec) if "src" in spec else front, spec["turn"], spec["near"])
    return cutout(spec)


def hang(im, kind, side=False, grip=None):
    """Put the piece on a canvas under a hook whose top is at y=0, centred.
    grip = where the handle is (fractions of the piece), when it is not the highest point."""
    a = np.asarray(im.getchannel("A"))
    if kind == "hanger":
        band = np.where(a[: BODY // 14].max(0) > 120)[0]
    else:
        band = np.where(a[: BODY // 40].max(0) > 120)[0]
    cx = float(band.mean()) if len(band) else im.width / 2
    drop = 0
    if grip:
        cx, drop = grip[0] * im.width, round(grip[1] * im.height)
    half = int(max(cx, im.width - cx)) + 12
    S = 3
    W, H = half * 2, HOOK + BODY + 10
    hanger = Image.new("RGBA", (W * S, H * S)); d = ImageDraw.Draw(hanger)
    X = half * S
    steel, hi = (128, 130, 134, 255), (214, 216, 220, 255)
    def wire(pts, wd=6):
        d.line(pts, fill=steel, width=wd * S, joint="curve")
        d.line([(x - S, y) for x, y in pts], fill=hi, width=max(1, wd * S // 3), joint="curve")
    R = 20 * S
    ang = np.radians(np.arange(-200, 91, 6))
    top = 4 * S + R
    if side:
        wire([(X, 4 * S), (X, (HOOK - 18 + drop) * S)])
    else:
        wire([(X + R * np.cos(t), top + R * np.sin(t)) for t in ang] + [(X, (HOOK - 18 + drop) * S)])
    if kind == "hanger":
        y = (HOOK - 34) * S
        if side:
            d.rounded_rectangle([X - 11 * S, y, X + 11 * S, y + 70 * S], 9 * S, fill=(92, 56, 36, 255))
            d.rectangle([X - 7 * S, y + 6 * S, X - 3 * S, y + 60 * S], fill=(134, 88, 60, 255))
        else:
            sp, dr = 112 * S, 74 * S
            d.polygon([(X - 16 * S, y), (X + 16 * S, y), (X + sp, y + dr), (X + sp, y + dr + 26 * S), (X, y + 44 * S),
                       (X - sp, y + dr + 26 * S), (X - sp, y + dr)], fill=(92, 56, 36, 255))
            d.line([(X - sp, y + dr + 3 * S), (X - 14 * S, y + 4 * S), (X + 14 * S, y + 4 * S), (X + sp, y + dr + 3 * S)],
                   fill=(146, 98, 68, 255), width=5 * S, joint="curve")
    else:
        # lower half of an S-hook that carries the handle
        b = (HOOK - 18 + drop) * S
        wire([(X + R * .8 * np.cos(t) - 0, b + R * .8 * np.sin(t)) for t in np.radians(np.arange(-90, 121, 6))])
    hanger = hanger.resize((W, H), Image.LANCZOS)
    layer = Image.new("RGBA", (W, H)); layer.paste(im, (round(half - cx), HOOK - (0 if kind == "hanger" else 6)))
    if kind == "hanger":
        return Image.alpha_composite(hanger, layer)
    return Image.alpha_composite(layer, hanger)


def build(item):
    slug, kind = item["slug"], item.get("hang", "hanger")
    d = OUT / slug; d.mkdir(parents=True, exist_ok=True)
    front = cutout(item["front"])
    views = {"front": hang(front, kind, grip=item["front"].get("grip"))}
    views["side"] = hang(side_view(item, front), kind, True, item["side"].get("grip"))
    if "back" in item:
        views["back"] = hang(cutout(item["back"]), kind, grip=item["back"].get("grip"))
    meta = {"slug": slug, "scale": item.get("scale", 1), "height": front.height + HOOK + 10}
    for k, v in views.items():
        v.save(d / f"{k}.webp", quality=86, method=4)
        meta[k] = v.width
    return meta


if __name__ == "__main__":
    only = set(sys.argv[1:])
    todo = [i for i in ITEMS if not only or i["slug"] in only]
    with ProcessPoolExecutor(4) as ex:
        built = {m["slug"]: m for m in ex.map(build, todo)}
    path = ROOT / "src" / "data" / "wardrobe.json"
    path.parent.mkdir(exist_ok=True)
    old = {m["slug"]: m for m in json.loads(path.read_text("utf8"))} if path.exists() else {}
    old.update(built)
    path.write_text(json.dumps([old[i["slug"]] for i in ITEMS if i["slug"] in old], indent=2) + "\n", "utf8")
    print("built", ", ".join(built))
