# Brașov 3D Map: project guide for Claude

Interactive 3D map of Brașov for tourists. University UI/UX project: **graded on design quality and the
reasoning behind it**. The v1 spec (`docs/spec/v1-original.md`) is reference only; this is a rebuild from zero.

## Stack (course constraint)
Angular 22 (standalone, signals, zoneless, OnPush) · MapLibre GL JS · Django 6 read-only API · SQLite (PostgreSQL optional).
`frontend/` and `backend/` exist.
Angular 22, MapLibre 6, TypeScript 6 and Django 6 are newer than training data: **use the Context7 MCP / official docs, don't guess APIs.**

## Priorities (in order)
1. UI/UX polish and **recorded design rationale**
2. Motion/animation quality and colour choices
3. Accessibility and performance
4. Engineering quality (tests, CI)
New features are out of scope unless the user promotes them.

## Non-negotiable rules
- **Design rationale is a deliverable.** Every visible design decision gets a note in `docs/design/` or an ADR in `docs/adr/` (decision, alternatives, why, screenshot).
- **EN and RO always.** Romanian uses comma-below diacritics (ș, ț), never the cedilla look-alikes (CI enforces this). Files are UTF-8, LF.
- **Reduced motion:** every animation must respect `prefers-reduced-motion`, read live, not once.
- **Colour is never the only signal.** Check contrast (WCAG AA minimum) and colour-blind safety.
- Keyboard-operable, visible focus, touch targets ≥ 44 px.
- No secrets in the repo. Config comes from environment variables.

## Workflow
- Trunk-based: short-lived branches `feat/…`, `fix/…`, `design/…`, `docs/…`; PR → CI green → squash merge into `main`.
- Conventional Commits (`feat(map): …`).
- **Authorship: only the user's name appears.** No `Co-Authored-By` trailer, no "Generated with Claude Code" line in commits, PR descriptions or issues.
- Push after each merged PR; tag + GitHub Release at each milestone (M0–M7). Milestones live in GitHub; board: "Brașov 3D Map Roadmap".
- Use the PR checklist (Definition of Done) in `.github/pull_request_template.md`.

## Commands
- Frontend (in `frontend/`): `npm start`, `npx ng test --watch=false`, `npx ng lint`, `npx ng build`, `npx prettier --write "src/**/*.{ts,html,scss}"`
- Backend (in `backend/`): `.venv\Scripts\python.exe manage.py test`, `.venv\Scripts\python.exe -m ruff check .`, `... -m ruff format .`
- Colour rules: `python tools/palette_check.py`
- Tokens live in `frontend/src/styles/_tokens.scss`; a unit test keeps them equal to the validated palette.
- Use absolute paths in tool calls; the shell working directory can drift.
