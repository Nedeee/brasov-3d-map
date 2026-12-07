# Brașov 3D Map v2: as built

A rebuild from zero of the project described in [`v1-original.md`](v1-original.md). This page says what exists now, what changed
from v1 and why; the reasoning lives in [`../design-rationale.md`](../design-rationale.md) and the documents it links.

## What it is
An interactive 3D map of Brașov for tourists: top-down by default, with tilt, rotate and zoom; 21 landmarks as pins with a pictogram
per category; hover for a name and a glowing building; select for an anchored popup (description, address, opening hours);
English and Romanian; day and night themes; an accessible list of all places.

![Overview, day](../screenshots/01-overview-day.png)

## Architecture
```
Browser (Angular 22, zoneless, signals)  ──/api/places/──▶  Django 6 (read-only JSON, SQLite or PostgreSQL)
   │  MapLibre GL JS (lazy chunk)
   ├── OpenFreeMap vector tiles (buildings with real heights, roads, water, labels)
   └── AWS Terrarium elevation tiles (terrain and hillshade)
```
- **Frontend** `frontend/`: standalone components, signals, OnPush. `core/` (theme, motion, i18n, icons), `places/` (data, selection,
  filter, list), `map/` (style, camera, pins, popup, controls), `styles/` (tokens).
- **Backend** `backend/`: one model (`Place`), idempotent loader, two endpoints; configuration from environment variables ([`../api.md`](../api.md)).
- **Tools** `tools/`: `palette_check.py` (colour rules), `subset_font.py` (font subset).

## Requirement status against v1
| v1 requirement | Status in v2 |
|---|---|
| F-MAP-1..8 map, buildings, terrain, top-down default, zoom, pan, rotate, tilt | Done; palette and style rebuilt from design tokens |
| F-MAP-9..11 compass, reset view, HUD | Done |
| F-PLC-1..8 pins, tooltip, highlight, popup, one popup at a time | Done; the highlight now covers exactly one building (merged blocks and tile edges handled) |
| F-PLC-9..10 popup rises with tilt; fan-out of coincident pins | Done; the popup height also adapts so it never slides under the top bar |
| F-LNG-1..3 EN/RO, live, persisted | Done |
| F-ONB-1..3 hint, loading, error states with retry | Done; the hint is remembered once dismissed |

## What is new in v2
Day and night themes (auto, day, night; live) · pictograms as the primary category cue (colour-blind safe) · calm motion system with
a choreographed select sequence and a live reduced-motion policy · opening glide and staggered pins · places list with category
filter · named popup dialog with focus management · same-origin API with dev proxy (no hard-coded host, no CORS) · production-safe Django
settings · 30 end-to-end tests with axe-core · palette validator · font subset · documented security review.

## Known limits
See [`../accessibility.md`](../accessibility.md), [`../performance.md`](../performance.md) and [`../security.md`](../security.md):
pins overlap at the overview zoom (clustering planned), no manual screen-reader pass yet, performance is bound by tile streaming, no independent security scan yet, descriptions still need a human fact-check (issue #14).
