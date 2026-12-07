# Category pictograms

- **Status:** Accepted, provisional until seen on real pins in M4
- **Date:** 2026-12-07
- **Milestone / issues:** M1 · #9 category identification beyond colour; implemented in M4 (#21)

## Decision

Each category is shown by a **pictogram inside the pin**, and colour reinforces it. This follows from the colour
audit (`colour.md`): seven categories cannot all be told apart by hue for colour-blind visitors.

| Category | Pictogram (Lucide name) |
|---|---|
| History | `castle` |
| Religion | `church` |
| Museum | `landmark` |
| Nature | `trees` |
| Education | `graduation-cap` |
| Transport | `train-front` |
| Culture | `drama` |

## Why Lucide

- **Consistent style** (24 px grid, 2 px round stroke) so seven icons look like one family.
- **Each icon is a plain node list** that can be imported on its own, so only seven icons are bundled.
- **ISC licence**, free to use in this project.
- **Literal icons** are learnable without a legend: a castle for history, a train for transport.

## Options considered

| Option | For | Against |
|---|---|---|
| Abstract shapes (circle, square, triangle…) | Very legible at 12 px | Meaningless without a legend |
| **Lucide semantic icons (chosen)** | Self-explanatory, consistent | Detail can blur at the smallest size |
| Hand-drawn custom set | Unique | Large cost for the same outcome |
| Tabler icons | Similar quality | Same trade-off; no advantage over Lucide here |

## Requirements

- Legible at the smallest pin scale: 60% of the 24 px head, so about 14 px of icon box. If a pictogram blurs
  there, its stroke is thickened or the pin scale floor is raised.
- Pictogram and ring colours come from the theme (`--pin-glyph`, `--pin-ring`) and are validated in
  `tools/palette_check.py`.

## Open items for review

- **Religion uses a church.** Most of the places are churches, but the dataset also contains a synagogue.
  A neutral alternative would be less specific. Decide after seeing the pins in M4; the mapping is one
  line in `categories.ts`.
- **Legibility at the smallest size** is verified visually in M4 and recorded here with a screenshot.
