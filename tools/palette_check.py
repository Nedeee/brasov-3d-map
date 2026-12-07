"""Validate the Brasov 3D Map colour system (docs/design/colour.md).

Standard library only. Run: python tools/palette_check.py
Exits with status 1 if any rule fails, so it can run in CI.

Rules (see docs/design/colour.md for the reasoning):
  R1  Text on panels: body text >= 4.5:1, muted text >= 4.5:1, accent on panel >= 3:1
  R2  Pin glyph on pin fill >= 4.5:1
  R3  Pin fill vs land, park, water and low buildings >= 3:1 (tall buildings are covered by the pin ring)
  R4  Category colours: min pairwise dE76 >= 30 (normal), >= 15 (protanopia, deuteranopia, tritanopia)
  R5  Map surfaces: park, water and low buildings each differ from land by dE76 >= 8
  R6  Map labels on their surface >= 4.5:1
"""
import itertools
import math
import sys

PANEL_TEXT_MIN, PIN_SURFACE_MIN, GLYPH_MIN = 4.5, 3.0, 4.5
DE_NORMAL_MIN, DE_CVD_MIN, DE_SURFACE_MIN = 30.0, 15.0, 8.0

THEMES = {
    'day': {
        'panel': '#14212e', 'text': '#e8eef3', 'muted': '#9db0c0', 'accent': '#5eead4',
        'glyph': '#ffffff', 'ring': '#ffffff',
        'surfaces': {'land': '#efe9dc', 'park': '#cfe3b4', 'water': '#a9cfe6', 'bldg-low': '#d6ccbb', 'bldg-high': '#b9ad9a'},
        'labels': {'place-label': ('#1f2d3d', 'land'), 'peak-label': ('#6b4a1e', 'land'), 'road-label': ('#475569', 'land'),
                   'water-label': ('#1b5380', 'water'), 'park-label': ('#2f6b3a', 'park')},
        'cats': {'history': '#741e11', 'religion': '#7d169c', 'museum': '#17216d', 'nature': '#0a7b4f',
                 'education': '#a02272', 'transport': '#d21e48', 'culture': '#895f0b'},
    },
    'night': {
        'panel': '#0b1722', 'text': '#c9d9e6', 'muted': '#8da4b8', 'accent': '#4fd1c5',
        'glyph': '#09121b', 'ring': '#09121b',
        'surfaces': {'land': '#0d1824', 'park': '#17402b', 'water': '#0f4468', 'bldg-low': '#1c2a39', 'bldg-high': '#3e5c7b'},
        'labels': {'place-label': ('#d3e6f6', 'land'), 'peak-label': ('#d9b98b', 'land'), 'road-label': ('#86a0b6', 'land'),
                   'water-label': ('#7cc0ea', 'water'), 'park-label': ('#8fcfa5', 'park')},
        'cats': {'history': '#f19150', 'religion': '#dc47fa', 'museum': '#5fd2f2', 'nature': '#9fe996',
                 'education': '#fa47b9', 'transport': '#f3aabb', 'culture': '#e7e75a'},
    },
}

# Machado et al. 2009, severity 1.0, applied in linear RGB
CVD = {
    'protanopia': [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
    'deuteranopia': [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
    'tritanopia': [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]],
}


def to_rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def gam(c):
    return 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055


def luminance(rgb):
    r, g, b = (lin(c) for c in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(a, b):
    la, lb = luminance(to_rgb(a)), luminance(to_rgb(b))
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


def simulate(rgb, m):
    l = [lin(c) for c in rgb]
    return tuple(gam(max(0.0, min(1.0, sum(m[i][j] * l[j] for j in range(3))))) for i in range(3))


def lab(rgb):
    r, g, b = (lin(c) for c in rgb)
    x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047
    y = 0.2126 * r + 0.7152 * g + 0.0722 * b
    z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883
    f = lambda t: t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
    fx, fy, fz = f(x), f(y), f(z)
    return 116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)


def delta_e(a, b, m=None):
    ra, rb = to_rgb(a), to_rgb(b)
    if m:
        ra, rb = simulate(ra, m), simulate(rb, m)
    return math.dist(lab(ra), lab(rb))


def main():
    failures = []

    def check(ok, rule, msg):
        print(f"  {'ok  ' if ok else 'FAIL'} {rule} {msg}")
        if not ok:
            failures.append(f'{rule} {msg}')

    for name, t in THEMES.items():
        print(f'\n[{name}]')
        s = t['surfaces']
        for label, fg in (('text', t['text']), ('muted', t['muted'])):
            c = contrast(fg, t['panel'])
            check(c >= PANEL_TEXT_MIN, 'R1', f'{label} on panel {c:.2f}:1')
        c = contrast(t['accent'], t['panel'])
        check(c >= 3.0, 'R1', f"accent on panel {c:.2f}:1")

        for cat, fill in t['cats'].items():
            cg = contrast(t['glyph'], fill)
            worst = min(contrast(fill, s[k]) for k in ('land', 'park', 'water', 'bldg-low'))
            check(cg >= GLYPH_MIN, 'R2', f'{cat:10s} glyph on pin {cg:.2f}:1')
            check(worst >= PIN_SURFACE_MIN, 'R3', f'{cat:10s} worst pin vs surface {worst:.2f}:1')

        pairs = list(itertools.combinations(t['cats'].items(), 2))
        for mode, m in (('normal', None), *CVD.items()):
            d, a, b = min((delta_e(x, y, m), p, q) for (p, x), (q, y) in pairs)
            floor = DE_NORMAL_MIN if m is None else DE_CVD_MIN
            check(d >= floor, 'R4', f'{mode:12s} closest pair {a}/{b} dE {d:.1f} (min {floor:.0f})')

        for k in ('park', 'water', 'bldg-low'):
            d = delta_e(s[k], s['land'])
            check(d >= DE_SURFACE_MIN, 'R5', f'{k} vs land dE {d:.1f}')
        for lbl, (fg, on) in t['labels'].items():
            c = contrast(fg, s[on])
            check(c >= 4.5, 'R6', f'{lbl} on {on} {c:.2f}:1')

    print()
    if failures:
        print(f'{len(failures)} rule(s) failed.')
        return 1
    print('All palette rules pass.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
