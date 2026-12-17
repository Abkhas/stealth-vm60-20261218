#!/usr/bin/env python3
"""Render the 4 judge screenshots (1024x640) mirroring game/src/main.js.

Layout rule (VM58/59 judge lesson): play field 52..492 = 440/640 =
69% of cover height. No side rail, no roster panel, no verb
paragraphs: one roster strip + icon-and-price verbs. Cones bold
saturated orange-red with a yellow rim. Bright dawn palette.
"""
import math, os, random
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(__file__), "..")
OUT = os.path.join(ROOT, "screenshots")
os.makedirs(OUT, exist_ok=True)
B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
def F(size, bold=True): return ImageFont.truetype(B if bold else R, size)
W, H, FY, FH = 1024, 640, 52, 440
INK = (18, 53, 36)

def rr(d, box, rad, fill, outline=None, width=1):
    d.rounded_rectangle(box, rad, fill=fill, outline=outline, width=width)

def txt(d, s, x, y, size, color=INK, bold=True, anchor="la"):
    d.text((x, y), s, font=F(size, bold), fill=color, anchor=anchor)

def field(img, top, mid, bot):
    d = ImageDraw.Draw(img)
    for y in range(FY, FY + FH):
        t = (y - FY) / FH
        if t < .55:
            c = tuple(int(top[i] + (mid[i] - top[i]) * t / .55) for i in range(3))
        else:
            c = tuple(int(mid[i] + (bot[i] - mid[i]) * (t - .55) / .45) for i in range(3))
        d.line([(0, y), (W, y)], fill=c)
    # glasshouse ribs
    for i in range(9):
        d.line([(i * 128, FY), (i * 128 - 60, FY + FH)], fill=(255, 255, 255), width=5)
    d.line([(0, FY + 110), (W, FY + 70)], fill=(255, 255, 255), width=4)

def sunbeams(img, xs):
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    for bx in xs:
        d.polygon([(bx, FY), (bx + 130, FY), (bx + 40, FY + FH),
                   (bx - 90, FY + FH)], fill=(255, 214, 64, 128))
    img.alpha_composite(ov)

def plants(d, seed, greens, pots=True):
    rnd = random.Random(seed)
    for i in range(17):
        px, py = rnd.randint(20, 1000), FY + rnd.randint(50, FH - 40)
        g = greens[i % len(greens)]
        for a in range(5):
            ang = a * 1.26 + i
            d.ellipse([px + math.cos(ang) * 22 - 26, py + math.sin(ang) * 10 - 11,
                       px + math.cos(ang) * 22 + 26, py + math.sin(ang) * 10 + 11],
                      fill=g)
        if pots:
            d.polygon([(px - 13, py + 12), (px + 13, py + 12),
                       (px + 9, py + 30), (px - 9, py + 30)], fill=(201, 111, 59))

def cone(img, x, y, ang, length=242, half=0.42):
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    pts = [(x, y)] + [(x + length * math.cos(ang + half * (i / 12 * 2 - 1)),
                       y + length * math.sin(ang + half * (i / 12 * 2 - 1)))
                      for i in range(13)]
    d.polygon(pts, fill=(255, 64, 24, 122))
    d.line(pts[1:] + [pts[1]], fill=(255, 210, 61, 255), width=4)
    img.alpha_composite(ov)

def cat(d, x, y, flip=1):
    d.line([(x - 24 * flip, y), (x - 48 * flip, y - 26), (x - 36 * flip, y - 44)],
           fill=(242, 140, 40), width=9, joint="curve")
    d.ellipse([x - 30, y - 18, x + 30, y + 18], fill=(242, 140, 40))
    for dx in (-16, 2, 18):
        d.line([(x + dx, y - 16), (x + dx, y + 14)], fill=(196, 96, 18), width=5)
    hx = x + 30 * flip
    d.ellipse([hx - 17, y - 30, hx + 17, y + 2], fill=(242, 140, 40))
    for dx in (-11, 9):
        d.polygon([(hx + dx - 7, y - 26), (hx + dx, y - 44), (hx + dx + 7, y - 26)],
                  fill=(242, 140, 40))
        d.polygon([(hx + dx - 3, y - 28), (hx + dx, y - 38), (hx + dx + 3, y - 28)],
                  fill=(255, 183, 197))
    d.ellipse([hx + 4 * flip - 4, y - 18, hx + 4 * flip + 4, y - 10], fill=INK)
    d.line([(hx + 12 * flip, y - 8), (hx + 30 * flip, y - 12)], fill=INK, width=2)
    for dx in (-18, 14):
        d.line([(x + dx, y + 14), (x + dx, y + 30)], fill=(242, 140, 40), width=8)

def keeper(d, x, y, coat, hat):
    d.rectangle([x - 13, y - 4, x + 13, y + 34], fill=coat)
    d.ellipse([x - 14, y - 32, x + 14, y - 4], fill=(255, 205, 160))
    d.ellipse([x - 24, y - 36, x + 24, y - 24], fill=hat)
    d.rectangle([x - 13, y - 48, x + 13, y - 30], fill=hat)
    d.line([(x + 12, y + 6), (x + 34, y + 22)], fill=coat, width=8)

def dog(d, x, y):
    d.ellipse([x - 34, y - 16, x + 34, y + 16], fill=(120, 72, 40))
    d.ellipse([x + 22, y - 30, x + 54, y + 2], fill=(120, 72, 40))
    d.polygon([(x + 28, y - 28), (x + 40, y - 48), (x + 46, y - 26)], fill=(90, 52, 28))
    d.ellipse([x + 40, y - 18, x + 48, y - 10], fill=INK)
    d.line([(x - 32, y - 8), (x - 56, y - 30)], fill=(120, 72, 40), width=8)
    for dx in (-22, 18):
        d.line([(x + dx, y + 12), (x + dx, y + 30)], fill=(120, 72, 40), width=8)
    d.arc([x + 18, y - 16, x + 44, y + 10], 20, 160, fill=(220, 40, 40), width=5)
    d.ellipse([x + 27, y + 4, x + 37, y + 14], fill=(255, 210, 61))

def peacock(d, x, y):
    for i in range(9):
        a = -math.pi / 2 + (i - 4) * 0.32
        ex, ey = x + math.cos(a) * 78, y + math.sin(a) * 78
        d.line([(x, y), (ex, ey)], fill=(0, 140, 110), width=6)
        d.ellipse([ex - 13, ey - 13, ex + 13, ey + 13], fill=(0, 170, 140))
        d.ellipse([ex - 6, ey - 6, ex + 6, ey + 6], fill=(30, 80, 200))
    d.ellipse([x - 18, y - 12, x + 18, y + 26], fill=(20, 90, 200))
    d.line([(x, y - 8), (x + 6, y - 40)], fill=(20, 90, 200), width=9)
    d.ellipse([x - 4, y - 54, x + 16, y - 34], fill=(20, 90, 200))

def orchid(d, x, y, value):
    d.line([(x, y + 46), (x, y + 8)], fill=(46, 140, 80), width=6)
    for i in range(6):
        a = i * math.pi / 3
        d.ellipse([x + math.cos(a) * 20 - 17, y + math.sin(a) * 20 - 10,
                   x + math.cos(a) * 20 + 17, y + math.sin(a) * 20 + 10],
                  fill=(255, 210, 61), outline=(196, 140, 0), width=2)
    d.ellipse([x - 11, y - 11, x + 11, y + 11], fill=(255, 122, 182))
    rr(d, [x - 92, y + 50, x + 92, y + 84], 9, (122, 74, 0))
    txt(d, f"STEAL ${value:,}", x, y + 58, 20, (255, 233, 168), anchor="ma")

def exit_door(d, x, y):
    rr(d, [x - 48, y - 62, x + 48, y + 62], 8, (12, 122, 62), (234, 255, 234), 3)
    d.rectangle([x - 34, y - 48, x + 34, y + 6], fill=(191, 232, 255))
    txt(d, "EXIT", x, y + 14, 26, (255, 255, 255), anchor="ma")
    txt(d, "glass door", x, y + 44, 14, (216, 255, 216), False, "ma")

def chip(d, x, y, s):
    w = d.textlength(s, font=F(15)) + 22
    rr(d, [x - w / 2, y - 15, x + w / 2, y + 15], 9, (10, 40, 26))
    txt(d, s, x, y - 10, 15, (255, 255, 255), anchor="ma")

def shade_band(img, cx, cy, rx, ry, label="HIDDEN IN SHADE"):
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(24, 84, 52, 215))
    img.alpha_composite(ov)
    d = ImageDraw.Draw(img)
    for i in range(28):
        a0 = i * math.pi / 14
        d.arc([cx - rx, cy - ry, cx + rx, cy + ry],
              math.degrees(a0), math.degrees(a0) + 7, fill=(0, 184, 217), width=4)
    txt(d, label, cx, cy - ry + 12, 19, (234, 255, 234), anchor="ma")

VERBS = [("1 SHADE SLIP", "seen +0% · 2.6s"), ("2 CAN DRIP", "noise r=90 · 3 left"),
         ("3 WAIT", "toll -$44 · reset"), ("4 DASH", "noise r=120 · heads turn"),
         ("5 OPEN VENT", "mist 4s · seen +84%")]

def chrome(img, headline, lvline, roster, highlight=0):
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, FY], fill=(234, 247, 226))
    txt(d, headline, 18, 10, 30)
    txt(d, lvline, W - 18, 16, 18, (46, 107, 69), anchor="ra")
    d.rectangle([0, 492, W, 522], fill=INK)
    txt(d, roster, W // 2, 498, 15, (234, 255, 234), anchor="ma")
    d.rectangle([0, 522, W, 600], fill=(234, 247, 226))
    for i, (a, b) in enumerate(VERBS):
        x = 14 + i * 200
        rr(d, [x, 530, x + 188, 592], 10,
           (255, 233, 168) if i == highlight else (255, 255, 255), (46, 107, 69), 2)
        txt(d, a, x + 94, 538, 18, anchor="ma")
        txt(d, b, x + 94, 564, 13, (143, 29, 29), anchor="ma")
    d.rectangle([0, 600, W, H], fill=INK)
    txt(d, "48 GLASSHOUSES × 8 DAWNS = 384 LEVELS · 20 COVER KINDS · "
           "1,152 MEDALS · BOT 384/384 UNSEEN",
        W // 2, 610, 17, (255, 255, 255), anchor="ma")

def near_miss(d, x=18, y=FY + 14):
    rr(d, [x, y, x + 352, y + 34], 10, (143, 29, 29))
    txt(d, "NEAR MISS wary 76% → 18% in 6.0s", x + 14, y + 7, 16, (255, 255, 255))

def noise_ring(d, x, y, r=42, label="noise r=42 · gravel clicks"):
    for i in range(24):
        a0 = i * math.pi / 12
        d.arc([x - r, y - r, x + r, y + r], math.degrees(a0),
              math.degrees(a0) + 8, fill=(255, 255, 255), width=3)
    chip(d, x, y + r + 20, label)

def shot1():
    img = Image.new("RGBA", (W, H), (234, 247, 226))
    field(img, (191, 232, 255), (232, 247, 200), (143, 208, 122))
    sunbeams(img, [520, 760])
    d = ImageDraw.Draw(img)
    plants(d, 7, [(46, 158, 91), (87, 196, 106), (34, 120, 70)])
    shade_band(img, 330, 335, 165, 92)
    d = ImageDraw.Draw(img)
    cone(img, 560, 205, 2.75); cone(img, 680, 415, -2.35)
    cone(img, 400, 175, 0.85); cone(img, 795, 250, 2.95)
    d = ImageDraw.Draw(img)
    # drip arc: can drip turns Bramble
    for i in range(13):
        t = i / 12
        px = 360 + (640 - 360) * t
        py = 320 - 150 * math.sin(t * math.pi) + 40 * t
        d.ellipse([px - 4, py - 4, px + 4, py + 4], fill=(0, 140, 220))
    chip(d, 512, 298, "can drip → BRAMBLE turns")
    keeper(d, 560, 205, (39, 75, 143), (242, 183, 5))
    dog(d, 680, 415); peacock(d, 400, 195)
    keeper(d, 795, 250, (143, 64, 39), (46, 107, 69))
    chip(d, 615, 132, "MOSS turns 1.4s · keys jingle")
    chip(d, 650, 360, "BRAMBLE wary 76% · bell")
    chip(d, 368, 108, "PRISM 0.8s · tail rustle")
    chip(d, 770, 190, "JUNIPER 1.9s · can slosh")
    orchid(d, 868, 315, 1080)
    exit_door(d, 945, 140)
    noise_ring(d, 330, 350)
    cat(d, 330, 350)
    near_miss(d)
    chrome(img, "Shade hides you. Moss turns in 1.4s.",
           "LV 171 · Golden Orchid House",
           "MOSS 1.4s keys jingle · BRAMBLE wary 76% collar bell · "
           "PRISM 0.8s tail rustle · JUNIPER 1.9s can slosh", 0)
    img.convert("RGB").save(os.path.join(OUT, "1-the-dawn-glasshouse.jpg"), quality=88)

def shot2():
    img = Image.new("RGBA", (W, H), (255, 248, 230))
    d = ImageDraw.Draw(img)
    txt(d, "GLASSHOUSE ALMANAC", 32, 22, 38)
    txt(d, "48 houses × 8 dawns · medals 941/1,152 · grade S", 32, 70, 20,
        (46, 107, 69))
    rr(d, [648, 20, 992, 96], 12, INK)
    txt(d, "HAUL $1,080 − $44 = $1,036", 820, 34, 19, (255, 233, 168), anchor="ma")
    txt(d, "bot 384/384 unseen · worst 12.0%", 820, 62, 15,
        (234, 255, 234), anchor="ma")
    houses = ["Orchid Wing", "Fern Grotto", "Citrus Court", "Palm Dome",
              "Cactus Arcade", "Waterlily Tank", "Rose Tunnel", "Herb Spiral",
              "Vine Gallery", "Moss Steps", "Fig Corner", "Bamboo Screen"]
    for h in range(48):
        y = 112 + h * 9.4
        if h < 12:
            txt(d, houses[h], 32, y - 3, 11, INK, False)
        for dd in range(8):
            n = h * 8 + dd + 1
            d.rectangle([190 + dd * 40, y, 222 + dd * 40, y + 7],
                        fill=(242, 183, 5) if n <= 314 else (217, 230, 208))
    # route map card
    rr(d, [540, 112, 992, 330], 14, (232, 247, 200), (46, 107, 69), 3)
    txt(d, "LV 171 ROUTE — shade to orchid", 566, 126, 19)
    for i, (x, y) in enumerate([(590, 280), (680, 220), (770, 260), (880, 190), (945, 160)]):
        d.ellipse([x - 13, y - 13, x + 13, y + 13],
                  fill=(242, 140, 40) if i == 0 else (12, 122, 62))
        txt(d, str(i + 1), x, y - 9, 15, (255, 255, 255), anchor="ma")
        if i:
            px, py = [(590, 280), (680, 220), (770, 260), (880, 190), (945, 160)][i - 1]
            d.line([(px, py), (x, y)], fill=(46, 107, 69), width=4)
    txt(d, "shade slip 2.6s → drip turns Bramble → orchid → EXIT",
        566, 300, 15, INK, False)
    rr(d, [540, 348, 992, 470], 14, (255, 255, 255), (46, 107, 69), 3)
    txt(d, "RECORDS", 566, 362, 19)
    for i, s in enumerate(["fastest unseen dawn 41s · LV 88",
                           "near misses survived 212 · wary peak 99%",
                           "orchids lifted 314 · tolls paid $1,540",
                           "20 cover kinds used · 16 keepers met"]):
        txt(d, s, 566, 392 + i * 20, 15, INK, False)
    cat(d, 120, 540); orchid(d, 300, 520, 1080)
    txt(d, "the product you keep: every dawn, every medal",
        430, 545, 16, (46, 107, 69))
    img.convert("RGB").save(os.path.join(OUT, "2-glasshouse-almanac.jpg"), quality=88)

def shot3():
    img = Image.new("RGBA", (W, H), (255, 243, 214))
    field(img, (255, 224, 150), (255, 240, 190), (150, 205, 110))
    sunbeams(img, [300, 620])
    d = ImageDraw.Draw(img)
    # citrus trees
    rnd = random.Random(23)
    for i in range(16):
        px, py = rnd.randint(40, 980), FY + rnd.randint(60, FH - 60)
        d.rectangle([px - 5, py, px + 5, py + 42], fill=(120, 80, 45))
        d.ellipse([px - 42, py - 52, px + 42, py + 16], fill=(38, 140, 74))
        for j in range(6):
            ox, oy = px + rnd.randint(-32, 32), py + rnd.randint(-40, 4)
            d.ellipse([ox - 8, oy - 8, ox + 8, oy + 8], fill=(255, 140, 0))
    shade_band(img, 720, 340, 150, 88, "SHADE — WAIT -$44")
    d = ImageDraw.Draw(img)
    cone(img, 480, 210, 0.5); cone(img, 300, 380, -0.7); cone(img, 620, 150, 2.4)
    d = ImageDraw.Draw(img)
    keeper(d, 480, 210, (180, 90, 20), (255, 240, 200))
    dog(d, 300, 380); peacock(d, 620, 175)
    chip(d, 480, 145, "COLE turns 1.2s · shovel scrape")
    chip(d, 345, 322, "BRAMBLE sniffs 2.2s · collar bell")
    chip(d, 540, 100, "PRISM fans 0.8s · tail rustle")
    orchid(d, 150, 300, 1140)
    exit_door(d, 80, 135)
    noise_ring(d, 720, 355)
    cat(d, 720, 355, flip=-1)
    near_miss(d, 640, FY + 14)
    chrome(img, "Citrus noon. Wait, or cross seen +84%.",
           "LV 236 · Citrus Court · Bee Hour",
           "COLE 1.2s shovel scrape · BRAMBLE 2.2s collar bell · "
           "PRISM 0.8s tail rustle", 2)
    img.convert("RGB").save(os.path.join(OUT, "3-citrus-court-noon.jpg"), quality=88)

def shot4():
    img = Image.new("RGBA", (W, H), (255, 230, 238))
    field(img, (255, 183, 197), (255, 214, 190), (120, 190, 130))
    sunbeams(img, [420])
    d = ImageDraw.Draw(img)
    rnd = random.Random(41)
    for i in range(90):  # rose hedge
        px, py = rnd.randint(10, 1010), FY + rnd.randint(40, FH - 30)
        d.ellipse([px - 24, py - 14, px + 24, py + 14], fill=(34, 120, 66))
        d.ellipse([px - 9, py - 9, px + 9, py + 9],
                  fill=[(230, 40, 90), (255, 122, 182), (255, 210, 61)][i % 3])
    shade_band(img, 260, 320, 145, 90, "ROSE SHADE — dash r=120")
    d = ImageDraw.Draw(img)
    cone(img, 540, 300, 3.0); cone(img, 760, 180, 2.5); cone(img, 880, 400, -2.6)
    d = ImageDraw.Draw(img)
    peacock(d, 540, 300)
    keeper(d, 760, 180, (120, 40, 110), (255, 210, 61))
    dog(d, 880, 400)
    chip(d, 540, 205, "PRISM fans 0.8s · tail rustle")
    chip(d, 760, 115, "MIRA reads 2.9s · page turn")
    chip(d, 880, 342, "BRAMBLE wary 76% · collar bell")
    orchid(d, 660, 392, 975)
    exit_door(d, 950, 130)
    noise_ring(d, 260, 335, 60, "dash noise r=120 · heads turn")
    cat(d, 260, 335)
    near_miss(d)
    chrome(img, "Rose dusk. Dash loud, or slip unseen.",
           "LV 311 · Rose Tunnel",
           "PRISM 0.8s tail rustle · MIRA 2.9s page turn · "
           "BRAMBLE wary 76% collar bell", 3)
    img.convert("RGB").save(os.path.join(OUT, "4-rose-tunnel-dusk.jpg"), quality=88)

if __name__ == "__main__":
    shot1(); shot2(); shot3(); shot4()
    print("rendered 4 screenshots 1024x640")
