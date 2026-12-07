# ADR 0002: Frontend foundations

- **Status:** Accepted
- **Date:** 2026-12-07

## Context
The frontend is rebuilt from zero. The v1 gaps that this decision addresses: a hard-coded API URL, a large
initial bundle, and colour, motion and type values scattered through components.

## Decisions
| Decision | Alternatives | Why |
|---|---|---|
| Same-origin `/api` with a dev proxy (`proxy.conf.json`) | Absolute URL with CORS, an `environment` file | No CORS configuration and no hard-coded host; production uses a reverse proxy the same way |
| Design tokens as CSS custom properties, themed by `data-theme` and `prefers-color-scheme` | Theme object in TypeScript | Works for the DOM and for the map style, switches live without a rebuild |
| Tokens mirrored by a unit test against `tools/palette_check.py` | Trust by convention | A colour can't drift away from the validated palette unnoticed |
| MapLibre loaded lazily (dynamic import) | In the main bundle | Keeps the first paint small; the map chunk loads after the shell |
| Angular 22, zoneless, signals, OnPush | Zone-based change detection | Smaller, faster, matches the course stack |
| Vitest through `ng test`; ESLint (angular-eslint) and Prettier | Karma, Jest | Defaults of the current Angular CLI |

## Consequences
Node 25 is an odd-numbered release that the Angular CLI warns about ("not officially tested"). It works, but
the supported versions are 22.22.3+, 24.15+ and 26+; use Node 24 LTS for anything beyond local development.
