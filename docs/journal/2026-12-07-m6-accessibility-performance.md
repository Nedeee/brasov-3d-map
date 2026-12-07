# M6: Accessibility and performance (2026-12-07)

## What was done
- **Places list**: an ordered, filterable list of all places, reachable from the top bar, that selects places on the map.
  The category filter hides pins too. Keyboard and screen-reader friendly; closes with Escape; on phones it is a bottom sheet.
- **Focus management**: the popup is a named `dialog` that takes focus; closing returns focus to the pin or the list entry.
- **Automated checks**: 30 Playwright tests (desktop and phone) including axe-core in four theme and language combinations,
  with the popup and the list open. Zero WCAG A/AA violations at acceptance.
- **Lighthouse budget script**: accessibility 100, best practices 100, performance floor 50 on desktop.
- **Performance**: map starts in parallel with the places request, preconnect to tile hosts, font subset (133 kB to 36.7 kB).
- **Findings fixed**: attribution links told apart by colour only; the 2D/3D button's accessible name did not contain its visible text.

## Decisions and honest limits
- **Occlusion dimming (#29)** is not possible for DOM markers against buildings; only terrain occlusion exists in this
  MapLibre version. Pins stay on top by design (documented in `accessibility.md`).
- **Pin density at the overview zoom** is a real usability and Lighthouse `target-size` problem; clustering is tracked.
- **No manual screen-reader pass yet**; automated checks are not a substitute (tracked).
- Playwright tests click pin elements directly, because at the overview zoom pins overlap and a pointer click lands on the pin on top.

## Next
M7: security scan, documentation consolidation and the design rationale write-up, release preparation.
