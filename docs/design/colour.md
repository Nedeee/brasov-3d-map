# Colour system

- **Status:** Accepted, provisional values (to be confirmed against the real map in M3)
- **Date:** 2026-12-07
- **Milestone / issues:** M1 · #8 colour system, #9 category identification beyond colour
- **Validated by:** [`tools/palette_check.py`](../../tools/palette_check.py)

## Decision in one paragraph

The map ships with **two themes, day and night**, driven by `prefers-color-scheme`. Day is a natural,
cartographic palette (cream land, soft green parks, blue water) and is the default look. Night is a refined
"control room" look. The interface panels stay dark in both themes. Categories are
identified **first by pictogram and second by colour**, because colour alone cannot be made reliable for
seven categories under colour-blindness.

## Why change anything: audit of the initial palette

Measured with the same functions the validator uses (WCAG 2.x contrast, CIE Lab ΔE76, Machado 2009
colour-blindness simulation at full severity).

| Finding | Initial value | Consequence |
|---|---|---|
| Text on panels | 13 to 17 : 1 (muted 7 : 1) | Fine, kept |
| Pin vs tall buildings | 1.6 to 2.1 : 1 for six of seven categories (primary roads 1.3 to 1.7 : 1) | Pins vanish over tall buildings and main roads (needs 3 : 1) |
| Category separation, deuteranopia | religion/museum ΔE 4, nature/transport ΔE 8 | Categories are indistinguishable by colour for some users |
| Category separation, protanopia | closest pair ΔE 14 | Weak |
| Map look | Dark navy land `#0d1824`, parks `#13331f` | The spec calls the map "natural, realistic", but it is not |

## Options considered

| | A. Night, refined | B. Daylight cartographic | C. Day and night (chosen) |
|---|---|---|---|
| Idea | Keep the initial control-room look, fix pins | Light, natural map with dark instrument panels | B as the default theme, A as the dark theme |
| For | Continuity, dramatic glow | Readable in sunlight, natural map, tourists are usually outdoors | Both of B, plus a night mode that suits evening use and shows design maturity |
| Against | Dark maps are hard to read outdoors in daylight | Loses the initial identity | Doubles the colour verification work |
| Why not | | Chosen as part of C | |

**Decision: C.** Tokens are defined per theme from the start, so the second theme is not a retrofit.
The validator runs on both themes, which keeps the doubled verification cost small.

## Palette

All values are tokens; components never use raw hex (see `tokens.md`, M1).

### Map surfaces

| Token | Day | Night |
|---|---|---|
| land | `#efe9dc` | `#0d1824` |
| park | `#cfe3b4` | `#17402b` |
| water | `#a9cfe6` | `#0f4468` |
| building, low | `#d6ccbb` | `#1c2a39` |
| building, tall | `#b9ad9a` | `#3e5c7b` |
| road label | `#475569` on land | `#86a0b6` on land |
| water label | `#1b5380` on water | `#7cc0ea` on water |
| park label | `#2f6b3a` on park | `#8fcfa5` on park |

### Interface chrome (panels stay dark in both themes: this is a design call, see Consequences)

| Token | Day | Night |
|---|---|---|
| panel | `#14212e` | `#0b1722` |
| text | `#e8eef3` | `#c9d9e6` |
| muted text | `#9db0c0` | `#8da4b8` |
| accent | `#5eead4` | `#4fd1c5` |

### Category pins

Pin = filled teardrop + **pictogram** + **ring**. Day: white pictogram and white ring. Night: near-black
pictogram (`#09121b`) and near-black ring.

| Category | Day | Night |
|---|---|---|
| History | `#741e11` | `#f19150` |
| Religion | `#7d169c` | `#dc47fa` |
| Museum | `#17216d` | `#5fd2f2` |
| Nature | `#0a7b4f` | `#9fe996` |
| Education | `#a02272` | `#fa47b9` |
| Transport | `#d21e48` | `#f3aabb` |
| Culture | `#895f0b` | `#e7e75a` |

**How they were chosen.** Each category has a hue anchor so the colours stay learnable (history orange/brown,
religion violet, museum blue, nature green, education magenta, transport red, culture gold). Within that
window a search maximised the smallest colour-blind-aware distance between any two categories, subject to
the contrast rules below. The search deliberately uses **lightness** as well as hue to separate colours,
which is why the day pins are deep and the night pins are bright.

## Rules enforced by the validator

| Rule | Requirement |
|---|---|
| R1 | Text and muted text on panels ≥ 4.5 : 1; accent on panel ≥ 3 : 1 |
| R2 | Pictogram on pin fill ≥ 4.5 : 1 |
| R3 | Pin fill vs land, park, water and low buildings ≥ 3 : 1 (tall buildings are covered by the ring) |
| R4 | Closest pair of categories: ΔE ≥ 30 for normal vision; ΔE ≥ 15 for protanopia, deuteranopia and tritanopia |
| R5 | Park, water and low buildings each differ from land by ΔE ≥ 8 |
| R6 | Map labels on their surface ≥ 4.5 : 1 |

Result at acceptance: all rules pass in both themes. Closest category pair in the worst colour-blind mode:
ΔE 16.6 (day, protanopia) and 19.3 (night, deuteranopia), against ΔE 3.5 for the initial palette.
The first run caught two real defects in the day theme (low buildings too close to land, ΔE 7.6; water label
4.47 : 1); both were fixed before acceptance, which is the point of having the check.

```
python tools/palette_check.py     # exit code 1 if a rule fails
```

## Colour-blindness strategy

Seven categories cannot all be separated by hue for every viewer, and the numbers above show it (even the
optimised palette stays near ΔE 17 in the worst mode). So colour is **redundant** information:
the pictogram is the primary category cue and the popup also names the category in text.
The pictogram set is decided in issue #9 and must be legible at the smallest pin size.

## Consequences and open items

- **Dark panels in both themes** keep the control-room identity without doubling the interface palette. If it
  looks heavy on the day map in M3, this is the first thing to revisit.
- **Tall buildings reduce pin contrast** for some categories (day 2.4 to 6.5 : 1, night 2.1 to 5.3 : 1; nature,
  transport and culture by day, and religion and education at night, fall below 3 : 1), so the ring is part of
  the pin design, not decoration.
- **Building highlight** needs more than a fill: a candidate teal (`#0d9488`) on tall buildings is only about
  1.7 : 1. M4 adds an outline or pulse (issue #22).
- **Theme switching:** follow `prefers-color-scheme` first; whether to add a manual toggle is open (decide in M4).
- **Provisional until M3:** values were validated against flat swatches. They must be re-checked on the real
  rendered map (roads, hillshade, sky) before this document is marked final.
- **Limits of the method:** ΔE76 is a simple distance (CIEDE2000 is more accurate); colour-blindness simulation
  is an approximation of real vision; automated contrast says nothing about legibility of fine detail.
  Manual review at 375 px and 1440 px stays part of the Definition of Done.
