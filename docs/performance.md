# Performance

## Budgets and how they are measured

| What | Budget | Measured with |
|---|---|---|
| Initial JavaScript + CSS | ≤ 350 kB warning, ≤ 600 kB error | Angular build budgets (`angular.json`) |
| First load (transferred) | about 64 kB | `ng build` output |
| Map engine | Lazy chunk, about 255 kB transferred, loaded in parallel with the places request | `ng build` output |
| Fonts | 36.7 kB (two subset files), preloaded | `tools/subset_font.py` |
| Lighthouse (desktop preset) | accessibility ≥ 95, best practices ≥ 95, performance ≥ 50, CLS ≤ 0.1 | `npm run lighthouse` |

## Measurements at M6 (desktop preset, production build, software WebGL)

| | Result |
|---|---|
| Accessibility | 100 |
| Best practices | 100 |
| Performance | 48 to 69 between runs (54 on the acceptance run) |
| First contentful paint | 0.2 s |
| Largest contentful paint | about 6 s |
| Total blocking time | 0.5 to 1.3 s |
| Cumulative layout shift | 0.001 |

Phone preset (4× CPU slowdown, slow 4G): performance 36 to 44, accessibility 96 (one `target-size` finding, see
`accessibility.md`).

**Reading the numbers.** The page is a WebGL map that streams vector and elevation tiles; most of the time goes to
network, to parsing the 1.1 MB map engine and to software rendering in the test browser (no GPU). Real devices with a
GPU render much faster. The scores vary a lot between runs, so the budget is a floor that catches regressions, not a target.

## What was done

- MapLibre is a **lazy chunk**, and the map now **starts in parallel with the places request** instead of after it.
- `preconnect` to the tile and terrain hosts.
- Inter is **subset to the glyphs used**: 133 kB to 36.7 kB.
- Pins are plain DOM buttons (21); the building highlight queries features only on hover, focus, select and `moveend`.
- Camera readouts update from `move` events through signals (cheap with OnPush and zoneless change detection).

## What was tried and rejected

- Replacing the engine with a lighter one: MapLibre is the course stack and nothing lighter renders extruded buildings
  with terrain.
- Tree-shaking the engine: Lighthouse reports about 620 kB of unused code inside it, but the library is not built to be split.

## Open items

- Clustering at the overview zoom would reduce DOM work and fix the pin-density problem (tracked in an issue).
- A run on a physical mid-range phone is the only honest way to judge real-world speed; the numbers above are emulated.
