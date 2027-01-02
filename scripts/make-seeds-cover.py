#!/usr/bin/env python3
"""make-seeds-cover.py — Draw seeds/og-seeds.png, the pixel garden that seed links show in chats.

The garden follows the wall: most tiles are dormant seeds, some sprout or flower, a few turn to stone.
Drawn on a 200 x 105 grid and scaled 6x, so the file is 1200 x 630. Run it by hand after a change:
  /usr/bin/python3 scripts/make-seeds-cover.py
"""
import random
from pathlib import Path

from PIL import Image

OUT = Path(__file__).resolve().parent.parent / "seeds" / "og-seeds.png"
W, H, SCALE = 200, 105, 6
HORIZON = 33
random.seed(12)

C = {
    "k": "#1b1210", "s": "#15803d", "g": "#22c55e", "G": "#4ade80", "l": "#bbf7d0",
    "r": "#dc2626", "R": "#f87171", "y": "#f59e0b", "Y": "#fde68a", "w": "#f8fafc", "W": "#cbd5e1",
    "p": "#f472b6", "P": "#fbcfe8", "q": "#db2777", "b": "#7c4a2a", "B": "#a16207",
    "c": "#e7c08a", "C": "#fff1d0", "d": "#b07a42", "h": "#64748b", "H": "#94a3b8", "j": "#475569",
    "v": "#4f46e5", "V": "#818cf8", "n": "#312e81", "f": "#f5cfa5", "t": "#5eead4", "o": "#38220f",
}

SEED = """
...dd...
..dccd..
.dcCccd.
.dcCccd.
.dccccd.
..dccd..
oo.dd.oo
.oooooo.
"""
SPROUT = """
.gg.....gg.
gGGg...gGGg
gGlGg.gGlGg
.gGGGgGGGg.
..gggsggg..
.....s.....
.....s.....
...ooooo...
"""
BUD = """
.....GG....
....GlGg...
.gg.gGg....
gGGg.s..gg.
.gGGgs.gGGg
..ggsssGGg.
.....sggg..
.....s.....
...ooooo...
"""
TULIP = """
..r..r..r..
..rR.r.Rr..
..rRRrRRr..
..rrRRRrr..
...rrrrr...
.....s.....
.g...s...g.
.gG..s..Gg.
..gG.s.Gg..
...ggsgg...
.....s.....
...ooooo...
"""
DAISY = """
....www....
.ww.www.ww.
.wwwwwwwww.
..wwyyyww..
.wwwyYywww.
.wwwyyywww.
..wwwwwww..
..ww.s.ww..
.g...s...g.
.gG..s..Gg.
..gG.s.Gg..
...ggsgg...
...ooooo...
"""
SUNFLOWER = """
...yyyyy...
..yYYYYYy..
.yYYbbbYYy.
.yYbbBbbYy.
.yYbBbBbYy.
.yYbbBbbYy.
.yYYbbbYYy.
..yYYYYYy..
...yyyyy...
.gg..s..gg.
.gGg.s.gGg.
..gGgsgGg..
...ggsgg...
.....s.....
...ooooo...
"""
STONE = """
....HHHH....
..HHWWHHHh..
.HWWHHHHhhh.
.HWHHHHhhhh.
HHHHHHhhhhjj
HHHHhhhhhjjj
.hhhhhhhjjj.
..jjjjjjjj..
"""
TREE = """
......PPPP......
....PPPPPPpp....
..PPPPppPPPppp..
.PPPppPPPPPPppp.
.PPPPPPPppPPppp.
PPPppPPPPPPPpppp
PPPPPPppPPPppppq
.pPPPPPPPPppppq.
.ppppPPppppppqq.
..ppppppppqqqq..
....qqbbbqqq....
......bbB.......
......bbB.......
......bbB.......
.....bbbBB......
....oooooooo....
"""
MAGE = """
.......nv.......
......nvvV......
.....nvvvV......
....nvvvvvV.....
....nvyyyvV.....
..nnvvvvvvvVV...
...kkkffkkk..tt.
...kffkfkfk.tllt
...kffffffk.tllt
....ffffff...tt.
...vvWWWWvv..b..
..vvvWWWWvvv.b..
..vvVvWWvVvvfb..
..ffVvvvvVv..b..
...nVvvvvVn..b..
...nvvvvvvn..b..
...nnvvvvnn..b..
...oooooooooob..
"""


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def mix(a, b, t):
    return tuple(round(x + (y - x) * t) for x, y in zip(a, b))


img = Image.new("RGB", (W, H))
px = img.load()


def put(x, y, c):
    if 0 <= x < W and 0 <= y < H:
        px[x, y] = rgb(c) if isinstance(c, str) else c


def draw(sprite, cx, base):
    """Draw a sprite with its middle at cx and its last row on base."""
    rows = sprite.strip("\n").split("\n")
    x0, y0 = cx - max(map(len, rows)) // 2, base - len(rows) + 1
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch != ".":
                put(x0 + x, y0 + y, C[ch])


# Sky in flat bands, as in an 8-bit game
bands = [mix(rgb("#0b1026"), rgb("#3b2a5e"), t / 6) for t in range(7)]
for y in range(HORIZON + 4):
    for x in range(W):
        px[x, y] = bands[min(6, y * 7 // (HORIZON + 2))]
for _ in range(46):
    x, y = random.randrange(W), random.randrange(HORIZON - 10)
    put(x, y, random.choice(["#e2e8f0", "#94a3b8", "#fde68a"]))

# Red sun and Mount Fuji, the site's emblem
SX, SY, SR = 100, 18, 15
for y in range(HORIZON + 2):
    for x in range(W):
        d = (x - SX) ** 2 + (y - SY) ** 2
        if d < SR * SR - 4:
            px[x, y] = rgb("#ef4444") if y < SY - 2 else rgb("#dc2626")
TOP = 12
for y in range(TOP, HORIZON + 2):
    half = 5 + int(((y - TOP) ** 1.28) * 1.05)
    for x in range(SX - half, SX + half + 1):
        snow = y < TOP + 6 or (y < TOP + 10 and (x * 7 + y) % 5 < 2)
        shade = x > SX + 1
        put(x, y, ("#cbd5e1" if shade else "#f8fafc") if snow else ("#1e3a6e" if shade else "#2b5596"))

# Tree line
for x in range(W):
    h = 3 + (x * 13 % 7 in (0, 3, 4)) * 2 + (x % 5 == 2)
    for y in range(HORIZON - h + 2, HORIZON + 3):
        put(x, y, "#0c3b2a" if (x + y) % 4 else "#115e3b")

# Grass
for y in range(HORIZON + 2, H):
    for x in range(W):
        n = random.random()
        px[x, y] = rgb("#166534") if n > .16 else rgb("#15803d") if n > .05 else rgb("#14532d")

# The matrix of soil tiles
COLS, ROWS, TILE, PITCH = 10, 4, 15, 18
X0, Y0 = (W - (COLS * PITCH - (PITCH - TILE))) // 2, HORIZON + 4
PLAN = [
    "s p s d s s t s p .".split(),
    "p s u s b s s o s p".split(),
    "s o p s M . s d p s".split(),
    "b s s t s p s s u s".split(),
]
SPRITES = {"s": SEED, "p": SPROUT, "b": BUD, "t": TULIP, "d": DAISY, "u": SUNFLOWER, "o": STONE, "M": MAGE}
for r, row in enumerate(PLAN):
    for c, kind in enumerate(row):
        x, y = X0 + c * PITCH, Y0 + r * (PITCH - 1)
        for j in range(TILE):
            for i in range(TILE):
                edge = j == 0 or i == 0
                low = j == TILE - 1 or i == TILE - 1
                col = "#8a5a35" if edge else "#3f2716" if low else "#5a3820" if j % 4 == 2 else "#6b4427"
                put(x + i, y + j, col)
draw(TREE, X0 + 9 * PITCH + 7, Y0 + TILE - 2)
for r, row in enumerate(PLAN):
    for c, kind in enumerate(row):
        if kind in SPRITES:
            draw(SPRITES[kind], X0 + c * PITCH + TILE // 2 + (kind == "M") * 2, Y0 + r * (PITCH - 1) + TILE - 3)

# Magic sparks from the staff on to the empty tile
for x, y, c in ((97, 79, "t"), (101, 83, "l"), (104, 80, "Y"), (107, 85, "t"), (103, 88, "Y"), (110, 82, "l")):
    put(x, y, C[c])
for x, y in ((106, 84),):
    for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)):
        put(x + dx, y + dy, C["Y"])

img.resize((W * SCALE, H * SCALE), Image.NEAREST).quantize(64).save(OUT, optimize=True)
print(OUT, OUT.stat().st_size, "bytes")
