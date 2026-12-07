# Security

A review of the application as built, with what was checked, what was hardened and what is left. It is not a
substitute for an independent scan (see "Not done").

## Attack surface

| Surface | Exposure |
|---|---|
| `GET/HEAD /api/places/`, `/api/health/` | Public, read-only, no authentication, no user input except the URL; other methods return 405 |
| Django admin | A login surface a public read-only map does not need: **off unless `DJANGO_DEBUG=1` or `DJANGO_ADMIN=1`** |
| Frontend | Static files; no forms, no accounts, no user-generated content; the only stored values are preferences in `localStorage` (theme, language, hint dismissed) |
| Third parties | The browser requests map tiles from OpenFreeMap and terrain tiles from AWS; those hosts see the visitor's IP address and the area viewed. No personal data is sent by the app |

## Checked

- **Cross-site scripting.** No `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, `new Function` or `bypassSecurityTrust*` anywhere in
  `frontend/src`. Popup text is Angular interpolation; the pin tooltip is `textContent`; pins are built with `createElement`.
  Dataset text therefore cannot inject markup.
- **Secrets.** All 20 commits scanned for key, token and private-key patterns: none. Only `backend/.env.example` is tracked; `.env`,
  `*.sqlite3`, `*.pem`, `*.key` are ignored. The one literal secret-like string is an obviously insecure development key that is used
  only when `DJANGO_DEBUG=1`.
- **Django production settings.** Without `DJANGO_DEBUG=1` the server refuses to start without `DJANGO_SECRET_KEY`; `ALLOWED_HOSTS`
  comes from the environment; HTTPS defaults to on (redirect, secure cookies, one year of HSTS, `DJANGO_BEHIND_PROXY` for TLS-terminating
  proxies); `X-Content-Type-Options`, `X-Frame-Options: DENY` and a strict referrer policy are set. `manage.py check --deploy` reports only
  HSTS preload and include-subdomains, which are deliberately not enabled because they are hard to undo.
- **Dependencies.** `npm audit --omit=dev`: 0 vulnerabilities. The full audit lists moderate advisories in a nested `minimatch` inside
  `typescript-eslint`, which is lint tooling that is never shipped; the fix needs an out-of-range major upgrade and is left to Dependabot.
  Dependabot now covers GitHub Actions, npm and pip.
- **Content-Security-Policy.** The production build was served with the policy below and the app loaded with the map rendering and **zero
  violations**. To make this possible the production build does not inline critical CSS (that adds an inline script).

```
default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';
img-src 'self' data: blob: https://s3.amazonaws.com; font-src 'self';
connect-src 'self' https://tiles.openfreemap.org https://s3.amazonaws.com;
worker-src 'self' blob:; child-src blob:; object-src 'none'; base-uri 'self';
frame-ancestors 'none'; form-action 'self'
```

`style-src 'unsafe-inline'` is needed by Angular component styles and MapLibre's inline styles. The policy belongs in the headers of whatever
serves the static files; it is not applied by the Angular dev server.

## Not done (honest list)

- **No independent scan yet.** The Claude Security scan the roadmap called for (`/claude-security`) is user-triggered because it spends a
  large number of tokens; run it before the repository is made public (issue #33).
- **No rate limiting.** The API is read-only and cacheable (`max-age=300`); limiting belongs to the reverse proxy.
- **The CSP was tested on page load and the main flows only**, not on every code path.
- **Deployment hardening** (TLS, headers on the static host, a non-root process, backups of the database) is outside this repository.
