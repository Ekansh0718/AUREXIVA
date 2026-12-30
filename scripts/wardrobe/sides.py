"""Side-on views for the rail, made only from sharp photo pixels.

turned():  a real product photo seen at an angle (bags).
shirt():   the real side photo of the pink polo supplies folds, seams and
           outline; the shirt's own colours, collar, stripes and print go on top.
All coordinates below are on the 446 x 900 canvas of that side photo.
"""
import cv2
import numpy as np
from PIL import Image

W, H = 446, 900
SLEEVE = [(195, 295), (215, 285), (250, 272), (285, 288), (300, 302), (304, 330), (305, 400), (302, 450), (298, 500), (291, 550),
          (262, 528), (240, 521), (215, 524), (180, 541), (179, 500), (178, 450), (178, 400), (180, 350), (181, 330), (185, 310)]
CUFF = [(180, 541), (215, 524), (240, 521), (262, 528), (291, 550), (250, 557), (210, 555)]
LONG = [(195, 295), (215, 285), (250, 272), (285, 288), (300, 302), (305, 340), (306, 440), (302, 560), (294, 680), (284, 800),
        (279, 842), (214, 842), (208, 800), (192, 680), (180, 560), (177, 440), (180, 340), (185, 310)]
RAGLAN = [(196, 196), (232, 166), (276, 160), (306, 208), (322, 270), (310, 300), (304, 330), (181, 330), (178, 280)]


def poly(pts, soft=0.8):
    m = np.zeros((H * 4, W * 4), np.uint8)
    cv2.fillPoly(m, [(np.array(pts) * 4).astype(np.int32)], 255)
    m = cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    return cv2.GaussianBlur(m, (0, 0), soft)


def stroke(pts, width, soft=0.5):
    m = np.zeros((H * 4, W * 4), np.uint8)
    cv2.polylines(m, [(np.array(pts) * 4).astype(np.int32)], False, 255, int(width * 4), cv2.LINE_AA)
    return cv2.GaussianBlur(cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255, (0, 0), soft)


def template(pink):
    """Shade map, outline and collar of the photographed side view."""
    cv = Image.new("RGBA", (W, H))
    band = np.where(np.asarray(pink.getchannel("A"))[:760 // 14].max(0) > 120)[0]
    cv.paste(pink, (round(W / 2 - band.mean()), 130))
    rgb = np.asarray(cv.convert("RGB")); alpha = np.asarray(cv.getchannel("A")).astype(np.float32) / 255
    lum = rgb.astype(np.float32) @ np.array([.3, .59, .11], np.float32)
    grey = rgb.max(2).astype(int) - rgb.min(2) < 24
    ys, xs = np.mgrid[:H, :W]
    collar = ((lum < 95) & grey & (ys < 262) & (xs < 290) & (alpha > .5)).astype(np.uint8)
    collar = cv2.morphologyEx(collar, cv2.MORPH_CLOSE, np.ones((5, 5)))
    printed = (((lum < 165) & grey | (lum < 110)) & (xs < 122) & (ys > 340) & (ys < 500)).astype(np.uint8)
    printed = cv2.dilate(printed, np.ones((9, 9)))
    printed[330:490, :100] |= (alpha[330:490, :100] > .02)
    # fabric that sits under the collar and the print: carry on from beside it
    hole = ((cv2.dilate(collar, np.ones((7, 7))) | printed) > 0) | (alpha < .6)
    lum8 = cv2.inpaint(np.clip(lum, 0, 255).astype(np.uint8), hole.astype(np.uint8), 5, cv2.INPAINT_TELEA)
    shade = lum8.astype(np.float32) / 205
    k = np.clip((cv2.GaussianBlur(collar.astype(np.float32), (0, 0), 3.2) - .5) * 5 + .5, 0, 1)
    k = np.maximum(k, cv2.erode(collar, np.ones((5, 5))))
    fold = np.clip(cv2.GaussianBlur(np.where(collar > 0, lum, 36).astype(np.float32), (0, 0), 5) / 36, .9, 1.06)
    # clean outline: round off the matte's pixel steps, drop the placket sliver
    out = np.pad((alpha > .5).astype(np.float32), 30, mode="constant")
    out = cv2.GaussianBlur(cv2.resize(out, None, fx=3, fy=3, interpolation=cv2.INTER_LINEAR), (0, 0), 9)
    out = np.clip((out - .5) * 9 + .5, 0, 1)
    alpha = cv2.resize(out, (W + 60, H + 60), interpolation=cv2.INTER_AREA)[30:-30, 30:-30]
    # the long front and back edges hang straight: even them out down the rows
    ys = np.arange(H)
    on = np.where((alpha > .5).any(1))[0]
    ends = []
    for side in (alpha, alpha[:, ::-1]):
        e = np.array([np.argmax(r) + 1 - np.clip(r[np.argmax(r > .5)], .5, 1) if (r > .5).any() else 0 for r in side > .5], np.float32)
        e = np.interp(ys, on, e[on]).astype(np.float32)
        soft = cv2.GaussianBlur(e[:, None], (1, 91), sigmaX=1, sigmaY=16, borderType=cv2.BORDER_REPLICATE)[:, 0]
        t = np.clip((ys - 290) / 60, 0, 1) * np.clip((818 - ys) / 30, 0, 1)
        ends.append(e * (1 - t) + soft * t)
    xs = np.arange(W)[None, :]
    l, rt = ends[0][:, None], (W - 1 - ends[1])[:, None]
    span = np.clip(xs - l + .5, 0, 1) * np.clip(rt - xs + .5, 0, 1)
    straight = (ys > 290) & (ys < 818)
    alpha = np.where(straight[:, None], span, alpha).astype(np.float32)
    return shade, alpha, k, fold


def shirt(pink, front, o):
    shade, alpha, collar, fold = template(pink)
    ys, xs = np.mgrid[:H, :W].astype(np.float32)
    left = np.array([np.argmax(r > .5) if (r > .5).any() else 0 for r in alpha], np.float32)[:, None]
    right = np.array([W - 1 - np.argmax(r[::-1] > .5) if (r > .5).any() else 1 for r in alpha], np.float32)[:, None]
    smooth = lambda e: cv2.GaussianBlur(e, (1, 121), sigmaX=1, sigmaY=22, borderType=cv2.BORDER_REPLICATE)
    y0, y1 = 235, 840                                        # straight run of the torso, used to lay out the stripes
    lo, hi = left.copy(), right.copy()
    lo[:y0], lo[y1:], hi[:y0], hi[y1:] = lo[y0], lo[y1], hi[y0], hi[y1]
    lo, hi = smooth(lo), smooth(hi)
    long = o.get("long")
    sleeve = poly(LONG if long else SLEEVE)
    cuff = np.zeros_like(shade) if long else poly(CUFF)
    if long:
        # close the short sleeve's opening, then hang a full-length sleeve over it
        gap = (poly([(168, 505), (300, 505), (300, 612), (190, 612)]) > .1).astype(np.uint8)
        body = cv2.inpaint((np.clip(shade, 0, 1.2) * 200).astype(np.uint8), gap, 7, cv2.INPAINT_TELEA).astype(np.float32) / 200
        cast = cv2.GaussianBlur(np.roll(sleeve, (5, 3), (0, 1)), (0, 0), 7)
        body *= 1 - .34 * cast
        # photographed sleeve folds, continued down to the wrist
        sy = np.where(ys < 330, ys, 330 + (ys - 330) * 185 / 512)
        mid = np.interp(ys[:, 0], [280, 440, 680, 842], [243, 242, 243, 247])[:, None]
        half = np.interp(ys[:, 0], [280, 440, 680, 842], [62, 64, 51, 33])[:, None]
        sx = 242 + (xs - mid) / half * 58
        arm = cv2.remap(shade, sx.astype(np.float32), sy.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        crease = sum(a * np.exp(-((ys - y - (xs - 240) * s) / 13) ** 2) for y, s, a in [(560, .25, .035), (655, -.2, .03), (742, .22, .045), (772, -.12, .05)])
        arm = arm * (1 - crease) * (1 - .3 * np.clip(np.abs(xs - mid) / half, 0, 1) ** 5)
        rib = ys > 788
        arm = np.where(rib, arm * (.95 + .07 * np.sin(xs * 1.9)) * np.where(ys < 792, .8, 1), arm)
        shade = body * (1 - sleeve) + arm * sleeve

    col = lambda c: np.array(c, np.float32)
    base = np.broadcast_to(col(o["body"]), (H, W, 3)).copy()
    mix = lambda b, m, c: b * (1 - m[..., None]) + col(c) * m[..., None]
    free = 1 - np.maximum(sleeve, cuff)                       # the torso
    if o.get("stripes"):
        t = (xs - lo) / (hi - lo)
        lines = np.zeros_like(shade)
        for u in (.1, .26, .42, .58, .74, .9):
            lines = np.maximum(lines, np.clip(1.35 - np.abs(t - u) * (hi - lo), 0, 1))
        base = mix(base, lines * free * .8, o["stripes"])
        base = mix(base, np.maximum(stroke([(196, 294), (193, 400), (193, 536)], 1.6), stroke([(290, 292), (291, 400), (283, 543)], 1.6)) * .8, o["stripes"])
    if "sleeve" in o:
        base = mix(base, np.maximum(sleeve, cuff), o["sleeve"])
    if "yoke" in o:
        top = [(214, 172), (232, 138), (264, 126)] if o.get("crew") else []
        base = mix(base, np.maximum(poly(RAGLAN[:1] + top + RAGLAN[2 if top else 1:]), sleeve), o["yoke"])
    if "piping" in o:
        base = mix(base, stroke([(201, 200), (184, 262), (180, 330)], 3), o["piping"])
    if "band" in o:                                          # stripe from collar to cuff
        base = mix(base, poly([(226, 168), (278, 160), (290, 215), (276, 290), (270, 400), (266, 531), (240, 521), (213, 524), (213, 400), (214, 290), (212, 215)]), o["band"])
    for x in o.get("bars", []):                              # sport stripes on the sleeve
        base = mix(base, stroke([(x, 322), (x - 1, 420), (x - 2, 528)], 7) * sleeve, o["bar"])
    for dy in o.get("tips", []):                             # tipping lines round the hem of the sleeve
        base = mix(base, stroke([(180, 541 - dy), (198, 531 - dy), (215, 524 - dy), (240, 521 - dy), (262, 528 - dy), (291, 549 - dy)], 3.4) * sleeve, o["tip"])
    if o.get("print"):
        # the print wraps round the chest: read it off the front photo
        a, b, dark = o["print"]
        f = np.asarray(front.convert("RGB")).astype(np.float32)
        fl = f.min(2) if dark is None else f @ col([.3, .59, .11])
        near = cv2.GaussianBlur(cv2.dilate(fl, np.ones((25, 25))), (0, 0), 8)
        ink = np.clip((near - fl - 34) / 60, 0, 1)
        u = np.clip((xs - lo) / 150, 0, 1)
        cx, rf = front.width * o.get("mid", .5), front.width * o.get("half", .33)
        fx = (cx + rf * np.sqrt(1 - (1 - u) ** 2)).astype(np.float32)
        fy = (ys - 130).astype(np.float32)
        m = cv2.remap(ink, fx, fy, cv2.INTER_LINEAR)
        c = cv2.remap(f, fx, fy, cv2.INTER_LINEAR)
        m = m * free * (ys > a + 130) * (ys < b + 130) * (xs - lo < o.get("reach", 60)) * (xs - left > 1)
        base = base * (1 - m[..., None]) + c * m[..., None]

    # light: white cloth keeps soft shadows, dark cloth keeps visible folds
    L = (base @ col([.3, .59, .11]))[..., None] / 255
    s = np.clip(shade, .2, 1.1)[..., None]
    lit = base * s ** (1.05 - .5 * L) + o.get("sheen", 26) * np.clip(s - .55, 0, 1) * (1 - L) ** 3
    lit *= 1 - .45 * cuff[..., None] * (L > .35)
    # collar
    k = collar
    if o.get("crew"):                                        # keep only a ribbed neck band
        edge = np.array([np.argmax(c > .5) if (c > .5).any() else -99 for c in collar.T], np.float32)[None, :]
        k = collar * np.clip(20 - (ys - edge), 0, 1)
        k = np.where(ys > 214, 0, k)
    cl = np.broadcast_to(col(o["collar"]), (H, W, 3)) * np.clip(fold, .8, 1.12)[..., None]
    rim = cv2.GaussianBlur(k, (0, 0), 3)
    lit = lit * (1 - .22 * np.clip(rim - k, 0, 1))[..., None]
    lit = lit * (1 - k[..., None]) + cl * (.8 + .2 * rim ** 2)[..., None] * k[..., None]
    if o.get("collar_line"):
        lit = mix(lit, stroke([(134, 219), (150, 222), (172, 200), (204, 178), (234, 156), (268, 156)], 2.6) * k, o["collar_line"])
    if o.get("ribhem"):
        hem = np.clip((ys - 832) / 2, 0, 1) * free
        lit *= (1 - hem * (.05 + .05 * np.sin(xs * 1.9)))[..., None]
        lit *= (1 - .16 * np.exp(-((ys - 832) / 3) ** 2) * free)[..., None]
    grain = cv2.GaussianBlur(np.random.default_rng(7).normal(0, 1, (H, W)).astype(np.float32), (0, 0), .7)
    lit = lit + grain[..., None] * 2.2
    a = (np.maximum(alpha, sleeve) if long else alpha) * 255
    im = Image.fromarray(np.dstack([np.clip(lit, 0, 255), a]).astype(np.uint8))
    im = im.crop(im.getchannel("A").getbbox())
    im = im.resize((round(im.width * o.get("slim", 1)), 760), Image.LANCZOS)
    return sharpen(im)


def sharpen(im, amount=.55):
    a = np.asarray(im).astype(np.float32)
    rgb = a[..., :3]
    out = rgb + (rgb - cv2.GaussianBlur(rgb, (0, 0), 1.1)) * amount
    return Image.fromarray(np.dstack([np.clip(out, 0, 255), a[..., 3]]).astype(np.uint8))


def turned(im, width=.56, near="left"):
    """The photo itself, turned about its vertical axis with perspective."""
    w, h = im.size
    nw, d = round(w * width), h * .035
    src = np.float32([[0, 0], [w, 0], [w, h], [0, h]])
    dst = np.float32([[0, 0], [nw, d], [nw, h - d], [0, h]]) if near == "left" else np.float32([[0, d], [nw, 0], [nw, h], [0, h - d]])
    a = np.asarray(im).astype(np.float32)
    a[..., :3] *= a[..., 3:] / 255                            # premultiply: no pale fringe
    a = cv2.GaussianBlur(a, (0, 0), sigmaX=.45 / width, sigmaY=.01)
    M = cv2.getPerspectiveTransform(src, dst)
    out = cv2.warpPerspective(a, M, (nw, h), flags=cv2.INTER_CUBIC)
    al = np.clip(out[..., 3:], 0, 255)
    rgb = out[..., :3] / np.maximum(al / 255, 1e-3)
    ramp = np.linspace(1.03, .86, nw) if near == "left" else np.linspace(.86, 1.03, nw)
    im = Image.fromarray(np.dstack([np.clip(rgb * ramp[None, :, None], 0, 255), al]).astype(np.uint8))
    return sharpen(im.crop(im.getchannel("A").getbbox()).resize((nw, 760), Image.LANCZOS))
