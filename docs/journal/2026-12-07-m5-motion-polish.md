# M5: Motion and polish (2026-12-07)

## What was done
- **Opening glide** (1.6 s, once per load, skipped for reduced motion): the map settles from a tilted view into the overview.
- **Pins arrive** as a staggered wave (28 ms apart) instead of appearing all at once.
- **Press feedback** on controls.
- **Live reduced motion** was already built into the tokens and `MotionService`; M5 adds unit tests proving it follows the system
  setting without a reload (and the same for `ThemeService`).
- The select choreography (popup at 70% of the camera travel) was delivered with M4 and is documented in `motion.md`.

## Decisions
The opening glide is an addition beyond the requirements baseline: it gives the first second of the app some character without
changing where the user ends up. It is removable in one line (`intro` in `map.component.ts`) if it feels like too much.

## Next
M6: place list for screen readers, occlusion dimming in 3D, axe and Lighthouse budgets.
