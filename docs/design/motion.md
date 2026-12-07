# Motion principles

- **Status:** Accepted, provisional values (to be tuned on the real map in M5)
- **Date:** 2026-12-07
- **Milestone / issues:** M1 · #11 motion principles; implemented in M5 (#25 fly-to choreography, #26 micro-interactions, #27 live reduced motion); tokens in #12

## Decision in one paragraph

Motion is **calm and functional**: short, eased out, no overshoot. The one place it becomes a performance is
selecting a place, where the camera, the pin and the popup are **choreographed as a single sequence** (the popup
starts before the camera stops). Everything is built from a small set of duration and easing tokens, can be
interrupted at any moment, and collapses to instant changes under `prefers-reduced-motion`, which is read
**live**.

## Audit of the initial motion

| Finding | Initial | Consequence |
|---|---|---|
| No system | Durations (300, 400, 600, 700, 1400, 1500 ms) hard-coded in eight places in `map.component.ts` | Inconsistent feel; every change is a hunt |
| No choreography | Camera flies 1500 ms; the popup appears instantly | Pin, camera and popup feel like three unrelated events |
| Long repeated moves | Select 1500 ms, reset view 1400 ms | Too slow for an action a visitor repeats dozens of times |
| Reduced motion read once | `matchMedia(...).matches` at startup | Changing the OS setting has no effect until reload |
| Endless pulse | Active pin ring pulses forever | Constant movement in the field of view |

## Options considered

Compared as a playable demo of "select a place" (same scene, three profiles).

| | A. Precise | B. Cinematic | C. Calm |
|---|---|---|---|
| Camera / popup | 500 ms / 120 ms | 1200 ms / 340 ms with a soft spring | 800 ms / 240 ms |
| Feel | Instrument-like, quick | Spectacular, staged | Discreet, mostly functional |
| For | Fits the control-room look | Memorable | Never in the way |
| Against | Cold, less welcoming | Tiring when repeated; delays the information | Less theatrical |

**Decision: C, with B's choreography.** The popup begins before the camera arrives (B's staging), but with C's
durations and no spring. Small controls use short A-like durations. Overshoot is not used anywhere in the
base set.

## Principles

1. **Motion explains.** Each animation answers one question: where did this come from, what changed, what is
   connected to what. If it answers none, it is removed.
2. **Frequent means short.** Actions a visitor repeats are fast; rare or large changes may take longer.
3. **One sequence, not three events.** Camera, pin and popup are timed relative to each other.
4. **Always interruptible.** A new action cancels or retargets the running one from its current state; the UI
   never makes the user wait for an animation to finish.
5. **Cheap to render.** Only `transform` and `opacity` are animated in the interface; the map camera is the
   only thing allowed to move large areas. No animated layout properties.
6. **Reduced motion is a first-class mode**, not an afterthought (policy below).

## Tokens

### Durations

| Token | Value | Used for |
|---|---|---|
| `--dur-instant` | 100 ms | Tooltip appear, focus ring |
| `--dur-fast` | 160 ms | Hover and press, pin lift, popup exit, hint dismiss |
| `--dur-base` | 240 ms | Popup enter, panel and hint enter, theme colour change |
| `--dur-slow` | 400 ms | Larger layout shifts (rare) |
| camera, step | 300 ms | Zoom button, rotate 30°, reset north |
| camera, tilt | 600 ms | 2D/3D toggle |
| camera, travel | 500 to 1000 ms | Select place, reset view, pan to a focused pin |

**Camera travel duration** grows with how far the camera has to go on screen:
`duration = clamp(500, 1000, 400 + 0.5 × distance_in_px)`. A hop to a neighbouring place stays near 500 ms;
crossing the whole city is about 900 to 1000 ms. No user-triggered animation exceeds 1000 ms.

### Easing

| Token | Curve | Used for |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Everything that appears, moves or scales, including the camera |
| `--ease-in` | `cubic-bezier(0.55, 0, 1, 0.45)` | Things leaving (popup exit, hint dismiss) |
| linear | `linear` | Only the loading spinner |

Ease-out gives immediate response and a soft landing. If long camera flights feel abrupt at the start, test
`ease-in-out` for the longest travel in M5 only.

## Choreography: selecting a place

`D` = camera travel duration from the formula above. `t = 0` is the click or key press.

| Time | What happens |
|---|---|
| `t = 0` | Previous popup fades out (`fast`, ease-in); previous pin returns to rest (`fast`) |
| `t = 0` | New pin lifts to ×1.25 (`fast`, ease-out); camera starts (`D`, ease-out) |
| `t = 0.7 D` | New popup enters: opacity 0 to 1 and 8 px upward slide, from the pin (`base`, ease-out) |
| `t = D` | Camera stops; popup is already fully in place; building highlight refreshes |

```
camera   |=============== D ===============|
pin      |== fast ==|
popup                       |==== base ====|
                            ^ starts at 0.7 D
```

If the user selects another place mid-flight, the camera retargets from where it is (no jump back), the
running popup fades out immediately, and the sequence restarts.

**Closing** (×, Escape, map click): popup fades out (`fast`), pin returns to rest (`fast`). The camera does not
move. Focus returns to the pin that opened the popup.

## Catalogue

| Element | Motion | Duration / easing | Reduced motion |
|---|---|---|---|
| Opening glide | Once per page load the camera settles from a tilted, slightly closer view (zoom 12.4, 48°, -14°) into the top-down overview | 1600 ms, ease-out (cubic) | None: the map opens in the overview |
| Pins arrive | Each pin fades in and drops 10 px, staggered by 28 ms | `base` ease-out | Instant |
| Pin hover / focus | Scale ×1.2, raised | `fast`, ease-out | Instant |
| Pin active ring | Pulses 3 times, then rests as a static ring | 1.6 s per cycle | Static ring only |
| Tooltip | Fade in | `instant` | Instant |
| Popup enter / exit | Fade and 8 px slide / fade | `base` ease-out / `fast` ease-in | Fade only, ≤ 100 ms |
| Hint panel | Fade and slide in / out | `base` / `fast` | Fade only, ≤ 100 ms |
| Zoom, rotate, north | Camera ease | 300 ms | Jump |
| 2D/3D toggle | Camera ease | 600 ms | Jump |
| Select, reset view, pan to pin | Camera travel | 500 to 1000 ms | Jump |
| Language switch | No animation (text and labels swap) | 0 | Same |
| Theme switch | Colour transition on panels | `base` | Instant |
| Loading indicator | Spinner, linear rotation | 0.9 s loop | Static indicator plus the text "Loading…" |
| Popup follows camera tilt | Tracks the camera each frame (not a CSS animation) | n/a | Same |

## Reduced motion policy

1. **Live, not once.** A single `MotionService` exposes a signal fed by
   `matchMedia('(prefers-reduced-motion: reduce)')` and its `change` event; all duration lookups read it at the
   moment of use. CSS durations are redefined in a `@media (prefers-reduced-motion: reduce)` block.
2. **Movement and scaling become instant.** Camera moves use `jumpTo`. The popup and hint use an
   **opacity-only** fade of at most 100 ms so they do not pop abruptly.
3. **Nothing relies on motion to carry meaning.** The selected pin is also marked by its ring, the popup is
   anchored by its tip and its heading, and the loading state is also written as text.
4. **Verified, not assumed.** Playwright emulates `prefers-reduced-motion` and checks that no transition or
   animation runs (M7).

## Added in M5 (implementation notes)

- **Opening glide** is the one move that is not triggered by the user, so it may exceed the one-second rule; it plays
  once, is skipped under reduced motion, and the view it ends on is exactly the specified top-down overview.
- **Press feedback**: control icons scale to 0.9 for `instant` while pressed.
- **Live reduced motion**: the CSS tokens react to the media query, and the camera code reads `MotionService.ms()` at the moment of use. Unit tests cover both services.

## Consequences and open items

- **Values are provisional.** They were judged in an isolated demo. They are re-tuned on the real map, on a
  phone and on a laptop, in M5 (#25, #26).
- **Map style swap on theme change** may flash; the right transition is decided with the map style in M3.
- **A lint rule** that rejects raw `ms` values and raw `cubic-bezier(...)` outside the token file is planned with
  the tokens (#12).
- **Spring and overshoot** are excluded from the base set on purpose. They can be reconsidered for the pin
  alone if the interface feels too flat.
- **Limits of the method:** a demo with a placeholder map shows relative feel, not final perceived speed.
