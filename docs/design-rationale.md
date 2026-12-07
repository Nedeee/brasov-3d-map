# Design rationale

The reasoning behind how the Brașov 3D Map looks and behaves. Each decision below follows the same path: **audit what existed, compare
concrete options, choose, then verify with a measurement or a test**. The detailed records are linked.

![Selecting a place, day](screenshots/03-popup-day.png)

## The problem and the visitor
A first-time tourist, on a phone in the street or a laptop at the hotel, wants to know where the sights are, how they are arranged,
what each one is and whether it is open. They do not want sign-ups, clutter or jargon. The map is the hero; everything else floats above it.

## Decisions

| Area | Decision | Why (short) | Evidence |
|---|---|---|---|
| Colour | **Two themes, day and night**; day is a natural cartographic palette and the default, night is the refined control-room look | Visitors are usually outdoors in daylight, where a dark map is hard to read; the night theme keeps the identity and suits evening use | [`design/colour.md`](design/colour.md): initial audit (pins vanished on tall buildings at 1.3 to 2:1; categories nearly identical under deuteranopia, ΔE 4), `tools/palette_check.py` passes in both themes |
| Categories | **Pictogram first, colour second**; every pin has a ring | Seven categories cannot be separated by hue for every viewer, even after optimisation | [`design/colour.md`](design/colour.md), [`design/pictograms.md`](design/pictograms.md); worst colour-blind distance 16.6 and 19.3 versus 3.5 for the initial palette |
| Motion | **Calm and functional**, with one choreographed sequence: the popup starts at 70% of the camera travel | the initial prototype had no motion system and the popup appeared while the camera was still flying; a repeated action must be short | [`design/motion.md`](design/motion.md): duration and easing tokens, interruptible, reduced motion read live; two services tested |
| Type | **One variable font (Inter), self-hosted and subset**; monospace micro-labels | Romanian letters must render well, no third-party request, small | [`design/typography.md`](design/typography.md): 133 kB to 36.7 kB; ș ț verified |
| Layout | **Map full screen, chrome floats**; popup anchored to the place; controls on the right (bottom on phones) | Keeps the description connected to the map; nothing competes with the hero | Screenshots; phone viewport tested |
| Camera | Top-down by default, tilt on demand; select flies in with an offset so the popup is never clipped | A map is read faster from above; depth is a bonus | e2e tests |
| Language | Instant switch without reload or closing the popup; map labels follow the language | A tourist often checks a Romanian name | e2e test: switch with a popup open |
| Accessibility | Real buttons everywhere; the popup is a named dialog that takes focus and returns it; **a list of every place** as an alternative to the canvas | The canvas is not readable by a screen reader | [`accessibility.md`](accessibility.md): axe finds 0 violations in 4 theme/language combinations with popup and list open |
| Honesty about gaps | Missing opening hours say "not listed, check on site" | A blank looks like a bug and misleads | e2e test |

## Process that supports the decisions
- **Audit before change**: the initial palette and motion were measured, not judged by eye.
- **Options with trade-offs**: colour had three directions, motion three feels (played in a live demo), icons four sets.
- **Rules that can fail**: the colour rules run in CI (`palette_check.py` caught two real defects on its first run); the tokens are mirrored
  by a unit test so a colour cannot drift; axe and Playwright guard accessibility behaviour.
- **Tools found real problems**: Lighthouse and axe reported colour-only links and a label that did not contain its visible text; both fixed.
- **Honest limits** are written next to every claim ([`accessibility.md`](accessibility.md), [`performance.md`](performance.md), [`security.md`](security.md)).

## The same design, three ways
| Night, 3D | Romanian, list, popup | Phone |
|---|---|---|
| ![](screenshots/04-tilt-night.png) | ![](screenshots/05-list-popup-ro.png) | ![](screenshots/06-mobile-popup-day.png) |

## What I would do next
1. **Cluster overlapping pins** at the overview zoom (usability and the one Lighthouse finding left).
2. **Manual screen-reader pass** (NVDA, VoiceOver) and a test with real visitors, which no automated tool replaces.
3. **Fact-check the descriptions and opening hours** and add website links.
4. **Run the independent security scan** before making the repository public.
