# Typography

- **Status:** Accepted
- **Date:** 2026-12-07
- **Milestone / issues:** M1 · #10 type scale and font loading

## Decision

One web font, **Inter (variable)**, for all interface text, self-hosted through `@fontsource-variable/inter`
(the Latin and Latin-ext subsets only). Small instrument labels use the **system monospace** stack.
Sizes come from a seven-step scale in tokens (`--text-micro` to `--text-xl`).

## Why

| Question | Answer |
|---|---|
| Romanian support | The Latin-ext subset covers U+0100 to U+02BA, which includes the comma-below letters Ș ș Ț ț. Checked in the shipped stylesheet. |
| Performance | The shipped font is a **subset** built by `tools/subset_font.py`: Basic Latin, Latin-1, a few punctuation marks and the Romanian letters. Two variable-font files, 33.6 kB and 3.1 kB (36.7 kB), against 133 kB for the full Latin and Latin-ext files (a 72% saving), loaded with `font-display: swap` and preloaded. No render-blocking third-party request. |
| Privacy | Self-hosted: no visitor data goes to a font CDN (Google Fonts), which suits a tourist-facing app. |
| Legibility on a phone | Inter was designed for screens; tall x-height, open apertures, clear numerals for opening hours. |
| Identity | A neutral sans lets the map and the colours carry the personality. Monospace micro-labels (uppercase, wide tracking) keep the "instrument" voice from v1 at almost no cost. |

## Options considered

| Option | For | Against |
|---|---|---|
| System font stack only | Zero download | Looks different on every device; Romanian diacritics quality varies |
| Inter, Google Fonts CDN | Easy | Third-party request, privacy and performance cost |
| **Inter, self-hosted and subset (chosen)** | Consistent, private, one family, 37 kB | A small build step to regenerate the subset |
| Two web fonts (sans + mono) | Strongest "control room" look | Extra weight for text that is under 20 characters on screen |

## Scale

Base size is 15 px (`0.9375rem`): comfortable for short descriptions on a phone without being large on a
laptop. The steps are not a strict ratio; each one has a job.

| Token | Size | Job |
|---|---|---|
| `--text-micro` | 11 px | Mono labels: tagline, badges, field labels (uppercase, tracking 0.08em) |
| `--text-xs` | 12 px | Mono controls, tooltips, HUD |
| `--text-sm` | 13 px | Secondary text |
| `--text-base` | 15 px | Body, popup description |
| `--text-md` | 17 px | Brand title |
| `--text-lg` | 20 px | Popup place name |
| `--text-xl` | 24 px | Loading and error titles |

Line height is 1.55 for body text and 1.2 for headings. Text sizes use `rem`, so the user's browser font-size
setting scales the whole interface.

## Open items

- **Adding a language or new glyphs** means extending the unicode ranges in `tools/subset_font.py` and in `frontend/src/styles/_fonts.scss`, then re-running the script.
- **Romanian rendering check on a real device** (phone and laptop) belongs to the M4 review of the popup.
- **Weights:** 400 for text, 500 for emphasis, 650 for the brand title only. A variable font makes the
  intermediate weight free.
