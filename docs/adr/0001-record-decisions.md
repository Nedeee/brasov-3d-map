# ADR 0001: Record decisions

- **Status:** Accepted
- **Date:** 2026-12-07

## Context
This project is graded on UI/UX quality **and the reasoning behind it**. Decisions made in chat or in
passing are lost.

## Decision
Every significant architectural or design decision gets a short ADR in `docs/adr/` (numbered, immutable
once accepted; superseded by a new ADR, never edited). Purely visual decisions go in `docs/design/`.
Each record states: context, the options considered, the decision, and the consequences.

## Consequences
Small overhead per decision; in return, the rationale for the final presentation already exists.

## Decisions taken in Phase 0 (see GitHub issues for detail)
- The requirements baseline in `docs/spec/requirements.md` is reference only.
- Stack kept: Angular + Django + MapLibre (course constraint).
- GitHub Projects (not Linear/Notion) for planning: one developer, planning lives next to the code.
- Accessibility checks via axe-core in Playwright rather than a paid MCP.
