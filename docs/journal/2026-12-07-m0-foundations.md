# M0: Foundations (2026-12-07)

## What was done
- Decided to **rebuild from zero**; the v1 specification is archived in `docs/spec/v1-original.md` as reference only.
- Private GitHub repository `Nedeee/brasov-3d-map`, trunk-based workflow with PRs, Conventional Commits, squash merges.
- 8 milestones (M0 to M7), 20 labels, 34 seed issues (checklists and rationale prompts) and a Projects board
  with fields Status, Priority, Area and Size.
- CI hygiene job: required files, no cedilla Romanian diacritics, no obvious secrets.
- Issue templates (feature, bug, design decision) and a PR template containing the Definition of Done.
- `CLAUDE.md` working agreements; Context7 MCP configured in `.mcp.json`.

## Decisions
| Decision | Alternatives | Why |
|---|---|---|
| GitHub Projects for planning | Linear, Notion | One developer; planning sits next to code and issues |
| axe-core inside Playwright for accessibility checks | Deque axe MCP | Free, runs in CI; the MCP's pricing is unclear |
| Playwright as a dev-dependency | Playwright MCP | Tests belong in the repo; the built-in browser covers ad-hoc checks |
| Context7 for library docs | Rely on model memory | Angular 22, MapLibre 6, TypeScript 6 and Django 6 are newer than the model's training data |

## Deviations from the plan
- The Angular CLI MCP and the Prettier-on-edit hook move to M1, when the Angular workspace exists.
- Authorship: commits carry only the owner's name (noreply address). The first commit was amended before anyone else saw it.

## Next
M1: Angular workspace and quality gates, then the colour system, type scale and motion principles, each with recorded rationale.
