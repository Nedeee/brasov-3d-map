# M3 and M4: Map core and places experience (2026-12-07)

## What was done
- **Map style** (`map-style.ts`): a pure function of palette and language. Colours are read from the CSS tokens at
  runtime, so day, night and the map always agree. Real OSM buildings extruded with their heights, Terrarium terrain
  with hillshade, sky, labels in English or Romanian with fallback to the local name.
- **Camera and controls**: zoom, rotate, 2D/3D, compass, reset; 44 px targets, localised, keyboard operable. HUD on desktop.
- **Pins**: real buttons with category pictogram, ring and colour; scale with zoom; places closer than 45 m fan out.
- **Hover/focus**: tooltip with the name (pure CSS) and building highlight.
- **Popup** anchored to the place (category, name, description, address, hours, never a blank), closes with the
  button, Escape or a map click; focus returns to the pin.
- **Choreography** from `motion.md`: camera starts, the popup enters at 70% of the travel, retargets if another place is chosen.
- **Language and theme** switch live, without closing the popup or reloading the map.
- **States**: loading, places error with retry, map error (no WebGL or no response within 20 s) with retry.
- MapLibre is a lazy chunk (about 255 kB transferred); the first load is about 62 kB.

## Decisions and findings
- **Building highlight (issue #22).** The vector tiles contain "merged" MultiPolygons (one had 954 rings) next to real
  buildings with ids. Highlighting the whole feature lit a whole neighbourhood. Now: a merged block shrinks to the
  one polygon under the pin, and a real building split by tile edges is stitched back from every loaded piece with the
  same id. This fixes the partial glow noted in the v1 spec.
- **Two DEM sources** (terrain and hillshade) because MapLibre warns and renders worse when they share one.
- **Popup height** is limited to the room above the pin, so a tall popup never slides under the top bar when tilted.
- **Phones**: the theme switch becomes icon-only so the top bar stays on one row.

## Deviations from the plan
- Map and places were built together, since they share the selection flow; one PR and one release cover both milestones.
- Pictograms are Lucide as proposed; legibility at 60% pin scale looks acceptable but is not yet measured (see `pictograms.md`).

## Next
M5 motion polish and M6 accessibility and performance (screen-reader list, occlusion dimming, audits).
