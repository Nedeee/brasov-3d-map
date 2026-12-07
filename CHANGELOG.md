# Changelog

All notable changes are listed per milestone release. Format: [Keep a Changelog](https://keepachangelog.com/).

## [Unreleased]

## [1.0.0] - 2026-12-07 (M7 Quality and delivery)

### Added
- `docs/design-rationale.md` (the graded write-up), `docs/spec/v2-as-built.md`, `docs/security.md`, README with screenshots, screenshot script.
- Dependabot for npm and pip.

### Changed
- Django admin is off unless `DJANGO_DEBUG=1` or `DJANGO_ADMIN=1`; production defaults to HTTPS (redirect, secure cookies, HSTS).
- The production build no longer inlines critical CSS, so a strict Content-Security-Policy works.

## [0.6.0] - 2026-12-07 (M6 Accessibility and performance)

### Added
- Places list with category filter, focus management, named popup dialog.
- Playwright end-to-end suite (desktop and phone) with axe-core accessibility checks; Lighthouse budget script.
- `docs/accessibility.md` and `docs/performance.md`.

### Changed
- The map starts in parallel with the places request; fonts are subset (133 kB to 36.7 kB); preconnect to tile hosts.

### Fixed
- Attribution links are underlined; the 2D/3D button's accessible name contains its visible text.

## [0.5.0] - 2026-12-07 (M5 Motion and polish)

### Added
- Opening glide, staggered pin entrance and press feedback.
- Unit tests that prove reduced motion and theme follow the system live.

## [0.4.0] - 2026-12-07 (M3 Map core, M4 Places experience)

### Added
- Interactive 3D map: day and night styles built from the design tokens, real building heights, terrain, hillshade and sky.
- Camera controls, HUD, loading and error states with retry.
- 21 places as accessible pins with category pictograms, hover highlight, anchored popup, live English and Romanian.
- Choreographed select sequence; live theme and language switching.

### Fixed
- Building highlight no longer lights a whole block or stops at tile edges (issue #22).

## [0.1.0] - 2026-12-07 (M1 Design foundation)

### Added
- Angular 22 workspace with design tokens, theme, motion and i18n services, lint and unit tests.
- Typography and pictogram decisions (`docs/design/typography.md`, `pictograms.md`), ADR 0002.
- Motion principles (`docs/design/motion.md`): duration and easing tokens, select-a-place choreography, live reduced-motion policy.
- Colour system for day and night themes (`docs/design/colour.md`) and a validator, `tools/palette_check.py`, run in CI.

## [0.0.1] - 2026-12-07 (M0 Foundations)

### Added
- Repository foundations: docs structure, CI hygiene job, issue/PR templates, working agreements (`CLAUDE.md`).
- Roadmap: milestones M0 to M7, labels, 34 seed issues and a Projects board.
- Journal entry `docs/journal/2026-12-07-m0-foundations.md`.
