"""Draws all of AgroBid's pixel art into client/public/pixel. Needs Pillow.

    python3 art/make_art.py
"""
import math
import random
from pathlib import Path

from PIL import Image, ImageDraw

OUT = Path(__file__).parent.parent / 'client/public/pixel'
INK = '#3a1d0e'


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def outlined(im):
    """Add a one-pixel dark outline around whatever is drawn."""
    out = im.copy()
    for y in range(im.height):
        for x in range(im.width):
            if im.getpixel((x, y))[3]:
                continue
            near = [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
            if any(0 <= a < im.width and 0 <= b < im.height and im.getpixel((a, b))[3] for a, b in near):
                out.putpixel((x, y), rgb(INK) + (255,))
    return out


def sprite(name, draw, size=20):
    im = Image.new('RGBA', (size, size))
    draw(ImageDraw.Draw(im))
    im = outlined(im)
    im.save(OUT / f'{name}.png')
    return im


def ball(d, x, y, r, base, dark, light):
    d.ellipse((x - r, y - r, x + r, y + r), fill=dark)
    d.ellipse((x - r, y - r, x + r - 1, y + r - 1), fill=base)
    d.point([(x - r // 2, y - r // 2), (x - r // 2 - 1, y - r // 2), (x - r // 2, y - r // 2 - 1)], fill=light)


def wheat(d):
    d.line((9, 10, 9, 18), fill='#a87a1c')
    d.line((10, 10, 10, 18), fill='#d99a22')
    d.polygon([(10, 17), (15, 11), (16, 12), (12, 18)], fill='#6dbb45')
    d.polygon([(9, 17), (4, 12), (3, 13), (7, 18)], fill='#4f9a35')
    for y in (4, 7, 10):
        d.polygon([(9, y + 3), (5, y + 1), (5, y - 2), (8, y)], fill='#f0b429')
        d.polygon([(10, y + 3), (14, y + 1), (14, y - 2), (11, y)], fill='#ffd23e')
        d.point([(6, y), (13, y)], fill='#fff0a0')
        d.line((5, y + 1, 9, y + 3), fill='#c98618')
        d.line((14, y + 1, 10, y + 3), fill='#d99a22')
    d.ellipse((8, 1, 11, 5), fill='#ffd23e')
    d.line((9, 6, 9, 13), fill='#c98618')
    d.line((10, 6, 10, 13), fill='#c98618')


def rice(d):
    d.pieslice((2, 4, 17, 14), 180, 360, fill='#fffdf0')
    d.point([(6, 7), (9, 6), (12, 7), (14, 8), (8, 8), (11, 8)], fill='#d8d2b8')
    d.pieslice((2, 2, 17, 17), 0, 180, fill='#3f7fbf')
    d.line((3, 11, 16, 11), fill='#8cc4ee')
    d.rectangle((7, 17, 12, 18), fill='#2c5a8c')


def maize(d):
    d.ellipse((6, 2, 13, 16), fill='#ffd23e')
    for y in range(4, 15, 2):
        for x in range(7, 13, 2):
            d.point((x, y), fill='#e8a015')
    d.line((8, 4, 8, 8), fill='#fff0a0')
    d.polygon([(3, 8), (9, 18), (5, 17)], fill='#4f9a35')
    d.polygon([(16, 8), (9, 18), (14, 17)], fill='#6dbb45')


def potato(d):
    d.ellipse((2, 6, 13, 16), fill='#a9713a')
    d.ellipse((2, 6, 12, 15), fill='#c98e52')
    d.ellipse((9, 3, 17, 12), fill='#b98048')
    d.ellipse((9, 3, 16, 11), fill='#dba468')
    d.point([(5, 9), (8, 12), (12, 6), (14, 9), (4, 12)], fill='#8a5727')


def onion(d):
    d.line((10, 1, 10, 6), fill='#6dbb45')
    d.line((8, 2, 10, 5), fill='#4f9a35')
    d.polygon([(10, 4), (14, 8), (6, 8)], fill='#c2447c')
    ball(d, 10, 11, 6, '#c2447c', '#8c2757', '#f6a8cb')
    d.arc((7, 5, 13, 17), 270, 90, fill='#8c2757')
    d.point([(9, 18), (11, 18)], fill='#e8d3a8')


def tomato(d):
    ball(d, 10, 11, 7, '#e23b2e', '#a81f1f', '#ffb09a')
    d.line((6, 5, 14, 5), fill='#4f9a35')
    d.line((8, 6, 12, 6), fill='#6dbb45')
    d.line((10, 2, 10, 5), fill='#4f9a35')
    d.point([(7, 7), (13, 7)], fill='#4f9a35')


def banana(d):
    for dx, dark, base in ((3, '#d99a22', '#f6c22e'), (0, '#e0a81f', '#ffdf4d')):
        pts = [(4 + dx, 3), (6 + dx, 3), (7 + dx, 9), (11 + dx, 13), (15 + min(dx, 2), 14), (14 + min(dx, 2), 16), (8 + dx, 16), (4 + dx, 11)]
        d.polygon(pts, fill=dark)
        d.line(pts[1:5], fill=base, width=2)
    d.rectangle((4, 1, 8, 3), fill='#7a5a1a')


def mango(d):
    d.ellipse((3, 5, 16, 18), fill='#e8902a')
    d.ellipse((3, 5, 15, 16), fill='#ffb937')
    d.ellipse((9, 6, 16, 13), fill='#ee6a3c')
    d.point([(6, 9), (6, 10), (7, 8)], fill='#fff0a0')
    d.line((10, 2, 10, 5), fill='#7a4a1a')
    d.polygon([(11, 4), (17, 1), (16, 5)], fill='#4f9a35')


def grapes(d):
    for y, xs in ((7, (5, 10, 15)), (11, (7, 12)), (15, (10,))):
        for x in xs:
            ball(d, x, y, 2, '#7d4bc4', '#54309a', '#d3b4ff')
    d.line((10, 1, 10, 4), fill='#7a4a1a')
    d.polygon([(10, 3), (16, 1), (15, 5)], fill='#6dbb45')


def coin(d):
    d.ellipse((3, 3, 16, 16), fill='#d99a22')
    d.ellipse((3, 3, 15, 15), fill='#ffd23e')
    d.ellipse((6, 6, 13, 13), fill='#f0b429')
    d.line((6, 5, 8, 4), fill='#fff6c0')
    d.rectangle((9, 7, 10, 12), fill='#a86f12')


CROPS = [wheat, rice, maize, potato, onion, tomato, banana, mango, grapes]


def grass():
    r = random.Random(4)
    im = Image.new('RGB', (64, 64), '#7cbf4b')
    d = ImageDraw.Draw(im)
    for _ in range(26):
        x, y = r.randrange(2, 60), r.randrange(2, 60)
        c = r.choice(['#6fb241', '#6fb241', '#8acb58'])
        d.point([(x, y), (x + 1, y + 1), (x + 2, y)], fill=c)
    for x, y, c in ((12, 44, '#ffe07a'), (47, 15, '#ffffff')):
        d.point([(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)], fill=c)
        d.point((x, y), fill='#e8902a')
    im.save(OUT / 'grass.png')


def planks():
    im = Image.new('RGB', (64, 32), '#a5612b')
    d = ImageDraw.Draw(im)
    for y in (0, 16):
        d.line((0, y, 64, y), fill='#c27c3e')
        d.line((0, y + 15, 64, y + 15), fill='#6f3a16')
        for x0, x1, dy in ((4, 22, 5), (34, 55, 9), (12, 30, 12)):
            d.line(((x0 + y) % 50, y + dy, (x1 + y) % 50 + 6, y + dy), fill='#985725')
    for x, y in ((40, 0), (16, 16)):
        d.line((x, y, x, y + 15), fill='#6f3a16')
        d.point([(x - 3, y + 4), (x + 3, y + 4), (x - 3, y + 11), (x + 3, y + 11)], fill='#5a2d10')
    im.save(OUT / 'planks.png')


SKIES = {
    'day': (['#5fb7ee', '#7cc8f3', '#9ad8f6', '#bce7f8', '#dcf4f4'], 1.0),
    'evening': (['#5b4a92', '#94589c', '#d56f86', '#f49a6c', '#ffd07a'], 0.86),
    'night': (['#141c46', '#1c2858', '#26376c', '#33497e', '#436093'], 0.55),
}


def farm(name, sprites):
    sky, light = SKIES[name]
    W, H = 480, 220
    r = random.Random(11)
    land = Image.new('RGBA', (W, H))
    d = ImageDraw.Draw(land)

    def hills(base, height, wave, shift, color, edge):
        for x in range(W):
            y = int(base - height * math.sin(x / wave + shift) - height / 2 * math.sin(x / (wave / 2.3) + shift * 2))
            d.line((x, y, x, H), fill=color)
            d.line((x, y, x, y + 1), fill=edge)

    def tree(x, y, s, c=('#2f7a3a', '#3f9648', '#62b957')):
        d.rectangle((x - 2, y - 4, x + 2, y + 3), fill='#6f3a16')
        for ox, oy, q, k in ((0, 0, s, 0), (-s // 2, 3, s * 2 // 3, 0), (s // 2, 3, s * 2 // 3, 0), (-1, -2, s * 3 // 4, 1), (-3, -4, s // 3, 2)):
            cy = y - s - 1 + oy
            d.ellipse((x + ox - q, cy - q, x + ox + q, cy + q), fill=c[k])

    hills(112, 9, 58, 0.5, '#8fc7a0', '#a6d8b3')
    hills(126, 7, 40, 2.2, '#6db36a', '#86c97c')
    for x in list(range(4, 190, 17)) + list(range(330, 480, 16)):
        tree(x + r.randrange(-3, 4), 132 + r.randrange(-2, 4), r.randrange(8, 12))
    hills(140, 2, 70, 1, '#7cbf4b', '#9ad664')

    # Barn with a hay loft
    d.polygon([(226, 112), (238, 94), (262, 84), (286, 94), (298, 112)], fill='#7a3226')
    d.polygon([(232, 112), (241, 98), (262, 89), (283, 98), (292, 112)], fill='#c8402f')
    d.rectangle((232, 112, 292, 150), fill='#c8402f')
    for x in range(236, 292, 6):
        d.line((x, 104, x, 150), fill='#ab3327')
    d.rectangle((249, 122, 275, 150), fill='#fff1d6')
    d.rectangle((251, 124, 273, 150), fill='#8c2a20')
    d.line((251, 124, 273, 149), fill='#fff1d6', width=2)
    d.line((273, 124, 251, 149), fill='#fff1d6', width=2)
    d.rectangle((255, 99, 269, 110), fill='#fff1d6')
    d.rectangle((257, 101, 267, 110), fill='#5a2d10')
    d.rectangle((257, 106, 267, 110), fill='#f6c945')
    # Silo
    d.rectangle((303, 98, 319, 150), fill='#c9d3d6')
    d.rectangle((313, 98, 319, 150), fill='#9fb0b6')
    d.pieslice((303, 88, 319, 108), 180, 360, fill='#7a8f98')
    for y in range(108, 150, 9):
        d.line((303, y, 319, y), fill='#8a9ca3')

    # Ploughed fields
    for left, crop in ((8, 'cabbage'), (112, 'corn')):
        d.rectangle((left, 152, left + 92, 200), fill='#8a5228')
        for row in range(5):
            y = 156 + row * 10
            d.rectangle((left, y + 3, left + 92, y + 5), fill='#6f3f1c')
            for x in range(left + 6, left + 90, 10):
                if crop == 'cabbage':
                    d.ellipse((x - 3, y - 3, x + 3, y + 2), fill='#3f9648')
                    d.ellipse((x - 2, y - 3, x + 1, y), fill='#a5de77')
                else:
                    d.line((x, y - 9, x, y + 2), fill='#4f9a35')
                    d.line((x - 3, y - 5, x, y - 2), fill='#6dbb45')
                    d.line((x + 3, y - 7, x, y - 4), fill='#6dbb45')
                    d.rectangle((x + 1, y - 5, x + 2, y - 3), fill='#ffd23e')

    # Path to the barn
    d.polygon([(254, 150), (270, 150), (300, H), (226, H)], fill='#e0bd7c')
    for _ in range(40):
        y = r.randrange(154, H)
        half = 8 + (y - 150) * 0.4
        d.point((int(262 + r.uniform(-half, half)), y), fill='#c79e5c')

    # Market stall
    d.rectangle((334, 142, 338, 196), fill='#7a4218')
    d.rectangle((432, 142, 436, 196), fill='#7a4218')
    d.rectangle((338, 152, 432, 176), fill='#5a3314')
    for i, x in enumerate(range(328, 442, 12)):
        c = '#fff6e0' if i % 2 else '#e23b2e'
        d.rectangle((x, 132, x + 11, 147), fill=c)
        d.ellipse((x, 142, x + 11, 152), fill=c)
    d.rectangle((328, 130, 447, 133), fill='#a81f1f')
    d.rectangle((330, 176, 440, 204), fill='#b87333')
    d.rectangle((330, 176, 440, 179), fill='#dd9a54')
    for y in (187, 196):
        d.line((330, y, 440, y), fill='#8a5020')
    for i, s in enumerate(('tomato', 'maize', 'onion', 'grapes', 'mango')):
        land.alpha_composite(sprites[s], (334 + i * 21, 159))

    # Fence, flowers and front trees
    for x in range(0, 215, 16):
        d.rectangle((x + 5, 203, x + 9, 217), fill='#c98e52')
        d.rectangle((x + 8, 203, x + 9, 217), fill='#8a5727')
    for y in (206, 212):
        d.rectangle((0, y, 224, y + 1), fill='#dba468')
    for _ in range(26):
        x, y = r.randrange(300, W), r.randrange(207, 218)
        d.point([(x, y), (x + 1, y), (x, y - 1)], fill=r.choice(['#ffe07a', '#ffffff', '#f6a8cb']))
    tree(466, 200, 17)

    if light < 1:
        tint = (0.8, 0.86, 1.15) if name == 'night' else (1.1, 0.95, 0.9)
        bands = land.split()
        land = Image.merge('RGBA', [b.point(lambda v, k=light * t: min(255, int(v * k))) for b, t in zip(bands, tint)] + [bands[3]])
        if name == 'night':
            d = ImageDraw.Draw(land)
            d.rectangle((257, 101, 267, 109), fill='#ffd76a')

    im = Image.new('RGBA', (W, H))
    d = ImageDraw.Draw(im)
    for i, c in enumerate(sky):
        d.rectangle((0, i * 27, W, H), fill=c)
        for x in range(0, W, 4):
            if i:
                d.rectangle((x + i % 2 * 2, i * 27 - 2, x + i % 2 * 2 + 1, i * 27 - 1), fill=c)
    if name == 'night':
        for _ in range(70):
            d.point((r.randrange(W), r.randrange(100)), fill='#fff6c0')
        d.ellipse((236, 14, 258, 36), fill='#fff6d0')
        d.ellipse((242, 10, 264, 32), fill=sky[0])
    else:
        y = 14 if name == 'day' else 62
        d.ellipse((234, y, 260, y + 26), fill='#ffe89a')
        d.ellipse((237, y + 3, 257, y + 23), fill='#fff8d8' if name == 'day' else '#ffd34e')
    puff = {'day': '#ffffff', 'evening': '#f7b7a0', 'night': '#3d5288'}[name]
    for x, y, s in ((40, 34, 10), (150, 58, 7), (320, 30, 9), (420, 54, 11)):
        d.rectangle((x - s * 2, y, x + s * 2, y + s // 2), fill=puff)
        d.rectangle((x - s, y - s // 2, x + s, y), fill=puff)
        d.rectangle((x - s // 3, y - s, x + s * 2 // 3, y), fill=puff)
    im.alpha_composite(land)
    im.convert('RGB').quantize(96, dither=Image.Dither.NONE).save(OUT / f'farm-{name}.png', optimize=True)


OUT.mkdir(parents=True, exist_ok=True)
made = {f.__name__: sprite(f.__name__, f) for f in CROPS + [coin]}
made['wheat'].resize((160, 160), Image.Resampling.NEAREST).save(OUT / 'icon.png')
grass()
planks()
for sky_name in SKIES:
    farm(sky_name, made)
