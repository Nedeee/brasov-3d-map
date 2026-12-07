# Accessibility

Target: WCAG 2.1 AA for everything the interface controls. The map canvas itself is not screen-reader readable, so every
place is also reachable through an ordered list.

## What is in place

| Area | Implementation |
|---|---|
| Keyboard | Every control, every pin and every list entry is a real `<button>`; visible 2 px focus ring; Escape closes the popup or the list |
| Screen readers | Localised accessible names on all controls and pins; the popup is a named `dialog` (`aria-labelledby` the place name) and receives focus when it opens, so the place is announced before its controls; loading is `status`, errors are `alert`, the hint is `note` |
| Focus | Closing the popup returns focus to the control that opened it (the pin, or the list entry); the list toggle regains focus when the list closes; tabbing to an off-screen pin pans the map to it |
| Alternative to the canvas | The places list (button in the top bar): all 21 places sorted by name in the current language, with a category filter that also hides the pins; a live count (`role="status"`) |
| Colour | Category is carried by a pictogram first and colour second ([`design/colour.md`](design/colour.md)); contrast rules are enforced by `tools/palette_check.py`; links in the attribution are underlined, not distinguished by colour alone |
| Touch | Controls, language and theme buttons ≥ 44 px; popup close ≥ 36 px |
| Motion | `prefers-reduced-motion` is read live; movement and scale become instant ([`design/motion.md`](design/motion.md)) |
| Language | `<html lang>` follows the UI language; language buttons carry their own `lang` |
| Names match labels | Visible text is contained in the accessible name (WCAG 2.5.3): the 2D/3D toggle's names contain "2D" and "3D" |

## How it is checked

- **axe-core in Playwright** (`frontend/e2e/a11y.spec.ts`): WCAG 2 A/AA rules on desktop and phone viewports, day and
  night, English and Romanian, with a popup open and with the list open. Zero violations at acceptance.
- **Playwright behaviour tests** (`frontend/e2e/app.spec.ts`): dialog name and focus, Escape and focus return, keyboard
  operation of a pin, only one popup, language switch with the popup open, filter, reduced motion, failure states.
- **Lighthouse** (`npm run lighthouse`): accessibility 100 on desktop at acceptance. Before the fixes in M6 it reported
  two real findings (colour-only links and a label that did not contain its visible text), both fixed.

## Known gaps (honest list)

- **No manual screen-reader pass yet.** Automated tools find roughly a third of accessibility problems; a pass with
  NVDA (Windows) and VoiceOver (iOS) is still needed (tracked in an issue).
- **Pins overlap at the overview zoom.** In the old town several pins stand within a few pixels of each other at zoom 13,
  so a pointer cannot always reach the pin underneath, and Lighthouse's phone audit reports `target-size`. The list is the
  accessible route, and from zoom ~15.5 the pins fan out. A real fix (clustering) is tracked in an issue.
- **Pins are not dimmed when hidden behind buildings in the tilted view.** MapLibre only supports occlusion by terrain for
  DOM markers, not by buildings. Pins stay on top by design; their ring keeps them readable (see `design/colour.md`).
- **The map canvas has no text alternative** beyond its region label; labels drawn inside it are not in the accessibility tree.
