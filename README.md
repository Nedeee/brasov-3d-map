# Brașov 3D Map

An interactive 3D map of Brașov, Romania, for tourists: real terrain, extruded OpenStreetMap buildings,
21 curated landmarks, English and Romanian.

> **Status:** in development (see the roadmap and `CHANGELOG.md`).

University UI/UX project. It is graded on interface quality **and the rationale behind it**, so design
decisions are documented as they are made.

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
cd frontend && npx ng lint                    # lint
cd frontend && npx ng build                   # production build
python tools/palette_check.py                 # colour rules (docs/design/colour.md)
```

## Documentation
| Where | What |
|---|---|
| [`docs/spec/v1-original.md`](docs/spec/v1-original.md) | Specification of the first attempt (reference only) |
| [`docs/design/`](docs/design/) | Design rationale: colour, motion, tokens |
| [`docs/adr/`](docs/adr/) | Architecture decision records |
| [`docs/journal/`](docs/journal/) | Dated milestone notes with screenshots |
| [`CLAUDE.md`](CLAUDE.md) | Working agreements for the AI pair-programmer |

## Roadmap
M0 Foundations · M1 Design foundation · M2 Backend + data · M3 Map core · M4 Places experience ·
M5 Motion & polish · M6 Accessibility & performance · M7 Quality & delivery.
Tracked with GitHub milestones and the project board.

## Data and attribution
Map data © OpenStreetMap contributors (ODbL); vector tiles OpenFreeMap / OpenMapTiles; terrain: Mapzen / AWS Terrain Tiles.
