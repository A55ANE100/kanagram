"""Draws public/sakura.svg, the cherry branch behind the game."""
import math, random
from pathlib import Path

random.seed(7)
W, H = 720, 420

# Each branch: four curve points, then its width at the start and at the tip.
BRANCHES = [
    ((730, 20), (600, 30), (520, 120), (390, 120), 15, 6),
    ((390, 120), (310, 120), (240, 175), (130, 165), 6, 1.5),
    ((590, 58), (560, 130), (540, 190), (470, 245), 7, 1.5),
    ((455, 112), (400, 60), (350, 50), (290, 48), 5, 1.2),
    ((320, 132), (280, 190), (260, 220), (215, 255), 4, 1.2),
    ((530, 180), (550, 240), (550, 270), (530, 325), 4, 1.2),
    ((670, 30), (680, 110), (670, 170), (640, 220), 6, 1.5),
]


def at(p, t):
    k = ((1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t**3)
    return tuple(sum(a * q[i] for a, q in zip(k, p)) for i in (0, 1))


def outline(p, start, end):
    left, right = [], []
    for i in range(13):
        t = i / 12
        (x, y), (ax, ay), (bx, by) = at(p, t), at(p, max(0, t - 0.01)), at(p, min(1, t + 0.01))
        a = math.atan2(by - ay, bx - ax) + math.pi / 2
        w = (start + (end - start) * t) / 2 * random.uniform(0.9, 1.1)
        left.append(f"{x + w * math.cos(a):.1f} {y + w * math.sin(a):.1f}")
        right.append(f"{x - w * math.cos(a):.1f} {y - w * math.sin(a):.1f}")
    return "M" + "L".join(left + right[::-1]) + "Z"


wood, flowers = [], []
for *p, start, end in BRANCHES:
    wood.append(outline(p, start, end))
    for _ in range(9 if start > 5 else 8):
        t = random.uniform(0.3, 1.0) ** 0.8
        x, y = at(p, t)
        x, y = x + random.gauss(0, 13), y + random.gauss(0, 13)
        size = random.uniform(0.6, 1.15)
        if all(math.dist((x, y), f[:2]) > 17 for f in flowers):
            flowers.append((x, y, size, random.randrange(72), random.choice("aab")))
    x, y = at(p, 1)
    flowers.append((x, y, 0.55, random.randrange(72), "c"))

petal = "M0 0C-9-5-9-15-3-19L0-16L3-19C9-15 9-5 0 0Z"
bloom = "".join(f'<path d="{petal}" transform="rotate({i * 72})"/>' for i in range(5))
threads = "".join(f'<path d="M0 0V-8" transform="rotate({i * 72 + 36})"/>' for i in range(5))
flower = lambda key, fill: (
    f'<g id="{key}"><g fill="{fill}" stroke="#e58fa8" stroke-width=".8">{bloom}</g>'
    f'<g stroke="#c9486b" stroke-width="1.1" stroke-linecap="round">{threads}</g></g>'
)
uses = "".join(
    f'<use href="#{k}" transform="translate({x:.0f} {y:.0f}) rotate({r}) scale({s:.2f})"/>'
    for x, y, s, r, k in flowers
)
svg = (
    f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs>'
    + flower("a", "#fbd3de") + flower("b", "#f6b6c8")
    + '<path id="c" d="M0 8C-9 4-8-9 0-13C8-9 9 4 0 8Z" fill="#ee95ae"/></defs>'
    + f'<path fill="#8b6b5e" d="{"".join(wood)}"/>{uses}</svg>\n'
)
Path(__file__).parent.parent.joinpath("public/sakura.svg").write_text(svg)
