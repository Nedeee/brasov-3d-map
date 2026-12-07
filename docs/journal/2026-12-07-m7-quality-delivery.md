# M7: Quality and delivery (2026-12-07)

## What was done
- **Security review** (`docs/security.md`): no dangerous sinks in the frontend, 20 commits scanned for secrets (none), Django
  production settings (HTTPS defaults, secret key required, admin off by default), `check --deploy` clean apart from two deliberate
  warnings, a strict Content-Security-Policy verified with zero violations (this required turning off inline critical CSS),
  Dependabot extended to npm and pip.
- **Design rationale** (`docs/design-rationale.md`): the graded write-up that ties every decision to its alternatives and its evidence.
- **As-built overview** (`docs/spec/v2-as-built.md`), updated README with screenshots, and `frontend/scripts/screenshots.mjs` that regenerates them.
- Playwright and axe were completed in M6 and run as a CI job.

## Not done, on purpose
- **The Claude Security scan** is user-triggered because it spends many tokens; run `/claude-security` before going public (issue #33 stays open).
- **Licence and visibility** (issue #35): the choice of licence and making the repository public are the owner's decisions.
- **GitHub Actions** still does not start runs (issue #5), so checks ran locally before every merge.

## Next
Cluster overlapping pins (#44), manual screen-reader pass (#45), fact-check the dataset (#14).
