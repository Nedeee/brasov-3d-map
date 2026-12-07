"""Build the small Inter subsets that the app ships (frontend/public/fonts).

The UI only needs Basic Latin, Latin-1 (EN/RO text) and the Romanian letters (comma-below Ș ș Ț ț, Ă ă),
plus a few punctuation marks. Subsetting the variable font keeps its weight axis.

Requires: pip install fonttools brotli
Run from the repository root: python tools/subset_font.py
"""
from pathlib import Path

from fontTools import subset

SRC = Path('frontend/node_modules/@fontsource-variable/inter/files')
OUT = Path('frontend/public/fonts')

JOBS = {
    # file in the package -> (output name, unicode ranges)
    'inter-latin-wght-normal.woff2': (
        'inter-latin.woff2',
        'U+0020-007E,U+00A0-00FF,U+2013-2014,U+2018-201D,U+2022,U+2026,U+2192',
    ),
    'inter-latin-ext-wght-normal.woff2': ('inter-ro.woff2', 'U+0102-0103,U+0218-021B'),
}


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    total = 0
    for source, (name, unicodes) in JOBS.items():
        opts = subset.Options()
        opts.flavor = 'woff2'
        opts.layout_features = ['kern', 'liga', 'ccmp', 'locl', 'mark', 'mkmk', 'calt']
        opts.notdef_outline = True
        font = subset.load_font(str(SRC / source), opts)
        s = subset.Subsetter(opts)
        s.populate(unicodes=subset.parse_unicodes(unicodes))
        s.subset(font)
        target = OUT / name
        subset.save_font(font, str(target), opts)
        size = target.stat().st_size
        total += size
        print(f'{name}: {size:,} bytes  (source {(SRC / source).stat().st_size:,})')
    print(f'total: {total:,} bytes')


if __name__ == '__main__':
    main()
