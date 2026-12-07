# Brașov 3D Map

An interactive 3D map of Brașov, Romania, for tourists: real terrain, extruded OpenStreetMap buildings with their real heights,
21 curated landmarks, English and Romanian, day and night.

![Overview of Brașov, day theme](docs/screenshots/01-overview-day.png)

| Night, tilted | A place, in Romanian | On a phone |
|---|---|---|
| ![](docs/screenshots/04-tilt-night.png) | ![](docs/screenshots/05-list-popup-ro.png) | ![](docs/screenshots/06-mobile-popup-day.png) |

University UI/UX project, graded on interface quality **and the rationale behind it**: every decision is documented with the
alternatives that were considered. Start with [`docs/design-rationale.md`](docs/design-rationale.md).

## Features
- Top-down by default; zoom, pan, rotate, tilt (mouse, touch, keyboard, on-screen buttons); compass and reset.
- 21 places as pins with a pictogram per category; hover for a name and a glowing building; select for an anchored popup with
  description, address and opening hours.
- Day and night themes (auto, day, night), English and Romanian, both switching instantly.
- An accessible list of all places with a category filter; keyboard operable; screen-reader friendly popup.
- Calm, interruptible motion that respects `prefers-reduced-motion` live.

## Run it

Requirements: Node 22.22.3+, 24.15+ or 26+ (Node 24 LTS recommended), Python 3.12+, internet access (map tiles and terrain are streamed).

```bash
cd frontend
npm install
npm start            # http://localhost:4200, proxies /api to http://localhost:8000
```

Backend (Django, http://localhost:8000):

```bash
cd backend
python -m venv .venv && .venv\Scripts\activate     # first time (macOS/Linux: source .venv/bin/activate)
pip install -r requirements-dev.txt                 # first time
cp .env.example .env                                # first time; sets DJANGO_DEBUG=1 for local use
python manage.py migrate
python manage.py load_places                        # idempotent; add --prune to drop removed places
python manage.py runserver
python manage.py test                               # backend tests
```

SQLite is the default; set `POSTGRES_DB` (+ `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_HOST`, `POSTGRES_PORT`) for PostgreSQL.
Without `DJANGO_DEBUG=1` the server requires `DJANGO_SECRET_KEY` and `DJANGO_ALLOWED_HOSTS` (see `backend/.env.example`).

```bash
cd frontend && npx ng test --watch=false     # unit tests
cd frontend && npx playwright test            # end-to-end and accessibility tests (Chrome or Chromium)
cd frontend && npm run build && npm run lighthouse   # performance budgets
cd frontend && npx ng lint                    # lint
cd frontend && npx ng build                   # production build
python tools/palette_check.py                 # colour rules (docs/design/colour.md)
```

## Documentation
| Where | What |
|---|---|
| [`docs/spec/v1-original.md`](docs/spec/v1-original.md) | Specification of the first attempt (reference only) |
| [`docs/design-rationale.md`](docs/design-rationale.md) | **The graded write-up**: decisions, alternatives, evidence |
| [`docs/spec/v2-as-built.md`](docs/spec/v2-as-built.md) | What exists, and what changed from v1 |
| [`docs/design/`](docs/design/) | Detailed records: colour, motion, typography, pictograms |
| [`docs/accessibility.md`](docs/accessibility.md), [`docs/performance.md`](docs/performance.md), [`docs/security.md`](docs/security.md) | Quality: what was checked, measured and left undone |
| [`docs/api.md`](docs/api.md) | The read-only API |
| [`docs/adr/`](docs/adr/) | Architecture decision records |
| [`docs/journal/`](docs/journal/) | Dated milestone notes with screenshots |
| [`CLAUDE.md`](CLAUDE.md) | Working agreements for the AI pair-programmer |

## Roadmap
M0 Foundations · M1 Design foundation · M2 Backend + data · M3 Map core · M4 Places experience ·
M5 Motion & polish · M6 Accessibility & performance · M7 Quality & delivery.
Tracked with GitHub milestones and the project board.

## Data and attribution
Map data © OpenStreetMap contributors (ODbL); vector tiles OpenFreeMap / OpenMapTiles; terrain: Mapzen / AWS Terrain Tiles.

## Licence
No licence has been chosen yet; until one is added, all rights are reserved by the author.
