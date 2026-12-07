# M1: Design foundation (2026-12-07)

## What was done
- **Colour system** for day and night, validated by `tools/palette_check.py`: `docs/design/colour.md`.
- **Motion principles**: calm timing with a choreographed select sequence: `docs/design/motion.md`.
- **Typography** (Inter variable, self-hosted) and **category pictograms** (Lucide): `typography.md`, `pictograms.md`.
- **Angular 22 workspace** (zoneless, signals, OnPush), ESLint and Prettier, Vitest.
- **Tokens in code** (`_tokens.scss`): colour per theme, type, space, shape, motion; a unit test keeps the
  category colours identical to the validated palette.
- `ThemeService` (auto, day, night; live), `MotionService` (reduced motion, live), `I18nService` and
  English and Romanian translations, and the top bar shell.

## Decisions (see the design documents for alternatives and reasoning)
Day and night themes; calm motion with B's choreography; one web font; pictograms as the primary category cue;
same-origin `/api` with a dev proxy (ADR 0002).

## Deviations from the plan
- Angular CLI MCP and Playwright are not installed yet; Playwright arrives in M6/M7.
- GitHub Actions still does not start runs (issue #5), so checks run locally before each merge.

## Next
M2: Django API and the dataset.
