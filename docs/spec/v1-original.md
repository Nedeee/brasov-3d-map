# Brașov 3D Map — Product & Technical Specification

> Version 1.0 · Status: implemented and reviewed · Document describes the application **as built**.
> University project for a UI/UX course. Graded on UI/UX design quality and the rationale behind it.

---

## Table of contents

1. [Overview](#1-overview)
2. [Goals, non-goals and constraints](#2-goals-non-goals-and-constraints)
3. [Users and use cases](#3-users-and-use-cases)
4. [System architecture](#4-system-architecture)
5. [Data specification](#5-data-specification)
6. [Backend specification (Django)](#6-backend-specification-django)
7. [Frontend specification (Angular)](#7-frontend-specification-angular)
8. [Map rendering specification](#8-map-rendering-specification)
9. [Functional requirements](#9-functional-requirements)
10. [UI specification](#10-ui-specification)
11. [Interaction specification](#11-interaction-specification)
12. [Visual design system](#12-visual-design-system)
13. [Internationalisation](#13-internationalisation)
14. [Accessibility](#14-accessibility)
15. [Responsive behaviour](#15-responsive-behaviour)
16. [States and error handling](#16-states-and-error-handling)
17. [Non-functional requirements](#17-non-functional-requirements)
18. [Testing and acceptance criteria](#18-testing-and-acceptance-criteria)
19. [Build, run and configuration](#19-build-run-and-configuration)
20. [Known limitations and future work](#20-known-limitations-and-future-work)
21. [Data sources and attribution](#21-data-sources-and-attribution)

---

## 1. Overview

**Brașov 3D Map** is a single-page web application showing an interactive 3D map of the city of Brașov, Romania, for **tourists**. The map opens in a top-down "spectator" view of the whole city. The user can zoom, pan, rotate and tilt it. **21 landmarks** are marked with pins. Hovering a pin shows a tooltip and makes the real building glow; selecting a pin flies the camera to it and opens a popup anchored to the place with a short description, address, opening hours and a category label.

The interface is available in **English and Romanian** with an instant language switcher. The visual style combines a dark "control room" interface (panels, HUD readout, monospace labels) with a realistic, natural map (real terrain relief, green parks, blue water, OSM buildings coloured by height).

### 1.1 Feature summary

| Area | Feature |
|---|---|
| Map | Real OSM streets, parks, water, extruded buildings with real heights; real terrain elevation; hillshade; sky |
| Camera | Top-down by default; pan, zoom, rotate, tilt (mouse, touch, on-screen buttons) |
| Places | 21 landmarks in 7 categories, pins in category colours |
| Discovery | Hover/focus tooltip, building highlight, pins |
| Detail | Popup anchored to the place: category, name, description, address, opening hours |
| Languages | English and Romanian, persisted choice |
| Layout | Fully responsive (phone to desktop) |
| Accessibility | Keyboard-operable pins, labels, focus management, reduced-motion support, 44 px targets |
| Data | Fixed dataset loaded once from a read-only Django API (SQLite, optional PostgreSQL) |

---

## 2. Goals, non-goals and constraints

### 2.1 Goals

- G1. Let a tourist understand the layout of Brașov at a glance and discover its main sights.
- G2. Make every interactive place discoverable (pins) and previewable (hover) without clicking.
- G3. Show concise, practical information on selection: what it is, where it is, when it is open.
- G4. Feel like a polished product: smooth camera motion, coherent visual language, no dead ends.
- G5. Work well on a phone and on a laptop. Be usable with keyboard only.
- G6. Be defensible in a UI/UX review: every design decision has a rationale (see [§12](#12-visual-design-system) and [§11](#11-interaction-specification)).

### 2.2 Non-goals

- No user accounts, authentication, favourites, reviews, or any user-generated content.
- No search, routing/directions, live data (weather, transport times), or offline mode.
- No editing UI; the dataset is fixed and loaded once (changes are made in a data file and re-loaded by a management command).
- No native mobile app; no deployment/hosting (demo runs on the author's laptop).
- Not an exhaustive city guide: 21 curated places, not a database of every POI.

### 2.3 Constraints

| Constraint | Value |
|---|---|
| Team / time | 1 developer, under 1 month |
| Stack | Angular (primary), Django (backend), PostgreSQL optional |
| Network | Map tiles and terrain are fetched live; internet is required to view the map |
| Demo environment | Author's laptop only |
| Audience language | English and Romanian |

---

## 3. Users and use cases

### 3.1 Primary persona — the first-time visitor

- Tourist (local or foreign) planning or doing a day in Brașov.
- Knows little about the city's layout. Uses a phone on the street or a laptop at the hotel.
- Wants: *where are the sights, how are they arranged, what is each one, is it open.*
- Does not want: sign-ups, clutter, long text, jargon.

### 3.2 Key use cases

| ID | Use case | Flow |
|---|---|---|
| UC1 | Get oriented | Open the app → see the whole city top-down with pins → hint explains how to interact |
| UC2 | Preview a place | Hover (or keyboard-focus) a pin → tooltip with its name; the building glows |
| UC3 | Learn about a place | Click/tap a pin → camera flies in → popup shows description, address, hours |
| UC4 | See it in 3D | Press the 3D button (or tilt gesture) → buildings and terrain gain depth |
| UC5 | Change language | Press EN/RO → all interface text, popup, pin names and map labels switch immediately |
| UC6 | Return to overview | Press Reset view (⌂) → popup closes, camera returns to the city overview |
| UC7 | Recover from failure | Map or data fails to load → clear message with a retry button |

---

## 4. System architecture

```
┌────────────────────────────┐        GET /api/places/        ┌─────────────────────────┐
│  Browser (Angular 22 SPA)  │ ─────────────────────────────▶ │  Django 6 JSON API       │
│  MapLibre GL JS            │ ◀───────────────────────────── │  SQLite (default) or     │
│                            │        { "places": [...] }     │  PostgreSQL (env vars)   │
└──────────┬─────────────────┘                                └─────────────────────────┘
           │ vector tiles (OSM)           raster-dem tiles (elevation)
           ▼                              ▼
   OpenFreeMap (tiles.openfreemap.org)   AWS Terrain Tiles (Terrarium encoding)
```

- The frontend is a static SPA served by the Angular dev server (`localhost:4200`).
- The backend is a read-only JSON API (`localhost:8000`).
- Map geometry comes directly from third-party tile servers; the backend only serves the landmark dataset.
- A one-off data tool (`tools/`) builds the dataset file from OpenStreetMap lookups plus hand-written text.

### 4.1 Repository layout

```
3D-Map/
├─ README.md                      Run/test/data notes
├─ SPECIFICATION.md               This document
├─ .gitignore
├─ backend/                       Django project
│  ├─ manage.py, requirements.txt
│  ├─ config/                     settings.py, urls.py
│  └─ places/                     models, views, urls, admin, tests, migrations,
│     ├─ data/places.json         the fixed dataset (21 places)
│     └─ management/commands/load_places.py
├─ frontend/                      Angular application
│  ├─ angular.json
│  └─ src/
│     ├─ index.html, styles.scss  Global design tokens, pin and popup styling
│     └─ app/
│        ├─ app.ts/.html/.scss    Shell: top bar, language switcher, state switch
│        ├─ config.ts             API URL, camera defaults and limits
│        ├─ models/place.ts       Types
│        ├─ i18n/                 translations.ts, i18n.service.ts
│        ├─ places/places.service.ts
│        └─ map/                  map.component.*, map-style.ts, geo.ts, place-popup.component.ts
└─ tools/                         build_places.py, fetch_osm_*.py (data pipeline)
```

---

## 5. Data specification

### 5.1 Place object (API shape)

```json
{
  "slug": "black-church",
  "category": "religion",
  "lat": 45.640997,
  "lng": 25.5880699,
  "name":        { "en": "Black Church", "ro": "Biserica Neagră" },
  "description": { "en": "…", "ro": "…" },
  "address": "Piața Johannes Honterus 2",
  "openingHours": { "en": "…", "ro": "…" }
}
```

| Field | Type | Rules |
|---|---|---|
| `slug` | string | Unique, kebab-case, stable identifier |
| `category` | enum | One of `history`, `religion`, `museum`, `nature`, `education`, `transport`, `culture` |
| `lat`, `lng` | number | WGS84. Must lie inside the Brașov bounding box (lat 45.55–45.72, lng 25.45–25.70) — enforced by a test |
| `name`, `description` | `{en, ro}` | Both languages mandatory and non-empty |
| `address` | string | Street address without city; the UI appends ", Brașov" |
| `openingHours` | `{en, ro}` | May be empty; the UI then shows "Not listed, check on site" / "Nespecificat, verifică la fața locului" |

### 5.2 Dataset (21 places)

| Slug | Category | English name | Romanian name | Hours in dataset |
|---|---|---|---|---|
| `black-church` | religion | Black Church | Biserica Neagră | — |
| `council-square` | history | Council Square | Piața Sfatului | Open access, all day |
| `council-house` | museum | Council House | Casa Sfatului | — |
| `tampa-cable-car` | nature | Tâmpa Cable Car | Telecabina Tâmpa | — |
| `tampa-mountain` | nature | Tâmpa Mountain | Muntele Tâmpa | Open access, all day |
| `white-tower` | history | White Tower | Turnul Alb | — |
| `black-tower` | history | Black Tower | Turnul Negru | — |
| `rope-street` | history | Rope Street | Strada Sforii | Open access, all day |
| `catherines-gate` | history | Catherine's Gate | Poarta Ecaterinei | — |
| `weavers-bastion` | museum | Weavers' Bastion | Bastionul Țesătorilor | — |
| `citadel` | history | Brașov Citadel | Cetățuia de pe Strajă | — |
| `st-nicholas` | religion | St. Nicholas Church | Biserica Sfântul Nicolae | — |
| `first-romanian-school` | museum | First Romanian School Museum | Muzeul Prima Școală Românească | 09:00–17:00 |
| `synagogue` | religion | Beth Israel Synagogue | Sinagoga Beth Israel | — |
| `art-museum` | museum | Brașov Art Museum | Muzeul de Artă Brașov | 10:00–18:00, closed Mondays |
| `ethnography-museum` | museum | Ethnography Museum | Muzeul de Etnografie | Apr–Sep 10:00–18:00, Oct–Mar 09:00–17:00, closed Mondays |
| `transilvania-university` | education | Transilvania University | Universitatea Transilvania | — |
| `train-station` | transport | Brașov Railway Station | Gara Brașov | — |
| `schei-gate` | history | Șchei Gate | Poarta Șchei | Open access, all day |
| `opera` | culture | Brașov Opera | Opera Brașov | — |
| `central-park` | nature | Central Park | Parcul Central | Open access, all day |

### 5.3 Provenance of the data

- **Coordinates, addresses, opening hours:** looked up in OpenStreetMap via Nominatim (1 request/second policy respected). Opening hours appear only where OSM lists them, or where a site is open-access.
- **Descriptions (EN/RO):** short hand-written summaries (2–3 sentences). They must be fact-checked by the author before presentation.
- **Exception:** the Transilvania University entry has hand-set coordinates and address (`Strada Politehnicii 1`).
- The dataset file is generated by `tools/build_places.py` into `backend/places/data/places.json`.

---

## 6. Backend specification (Django)

### 6.1 Stack

Django 6.1, `django-cors-headers`, no REST framework. SQLite by default; PostgreSQL when `POSTGRES_DB` is set (also `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_HOST`, `POSTGRES_PORT`).

### 6.2 Model

`places.Place` — one row per landmark: unique `slug`, `category` (`TextChoices` with the 7 values above), `latitude`, `longitude`, bilingual name and description fields, `address`, bilingual opening-hours fields (blank allowed). `Place.to_dict()` produces the API shape in [§5.1](#51-place-object-api-shape). Registered in the Django admin for inspection.

### 6.3 Endpoint

| Method | Path | Behaviour |
|---|---|---|
| `GET` | `/api/places/` | `200 {"places": [Place, …]}` — all places, both languages |
| `HEAD` | `/api/places/` | `200`, no body |
| any other | `/api/places/` | `405 Method Not Allowed` |

- Public, read-only, no authentication, no pagination (21 rows).
- Both languages are returned so the UI can switch language without another request.

### 6.4 CORS

`django-cors-headers`; allowed origin `http://localhost:4200`; allowed methods `GET`, `OPTIONS`.

### 6.5 Data loading

`python manage.py load_places` reads `places/data/places.json` and calls `update_or_create` by `slug`. It is **idempotent** (safe to re-run). It does not delete rows that were removed from the file.

### 6.6 Backend tests (5)

1. Dataset loads idempotently (row count stable, ≥ 15).
2. API returns the bilingual shape (all keys present, EN and RO name/description non-empty).
3. All coordinates are inside the Brașov bounding box.
4. `POST` returns 405.
5. `HEAD` returns 200.

---

## 7. Frontend specification (Angular)

### 7.1 Stack and conventions

- Angular 22, standalone components, signals, zoneless change detection, `OnPush` everywhere, new control flow (`@if`, `@switch`, `@for`), `input()` / `viewChild()` signal APIs.
- MapLibre GL JS 6.18 for rendering. Vitest for unit tests. SCSS for styles.
- Strict TypeScript; translation keys are type-checked (`TranslationKey`).

### 7.2 Components and services

| Unit | Responsibility |
|---|---|
| `App` (`app.ts/.html/.scss`) | Shell: top bar (brand, language switcher), switches between loading / error / map based on `PlacesService.state` |
| `PlacesService` | Loads `/api/places/` once; signals `places` and `state` (`loading` \| `ready` \| `error`); `load()` for retry |
| `I18nService` | `lang` signal, `t(key)`, `category(c)`, `setLang()`; persists in `localStorage` (`brasov-map-lang`); falls back to the browser language, defaulting to English; keeps `<html lang>` in sync |
| `MapComponent` | Creates and owns the MapLibre map; pins, hover tooltip, highlight, popup, controls, HUD, hint, loading/error overlay |
| `PlacePopupComponent` | Content of the anchored popup; re-renders when the language changes |
| `map-style.ts` | `buildMapStyle(lang)` — pure function returning the complete MapLibre style |
| `geo.ts` | Point-in-polygon (`pointInGeometry`), pin-spread helpers (`computeSpread`, `distanceMeters`) |
| `config.ts` | API base URL, initial view, camera limits, tilt pitch, terrain exaggeration |

### 7.3 Configuration constants (`config.ts`)

| Constant | Value |
|---|---|
| `API_BASE` | `http://localhost:8000/api` |
| `INITIAL_VIEW` | center `[25.5887, 45.6427]` (lng, lat), zoom `13`, pitch `0`, bearing `0` |
| `CAMERA_LIMITS.minZoom` / `maxZoom` | `10.8` / `18.5` |
| `CAMERA_LIMITS.maxPitch` | `75°` |
| `CAMERA_LIMITS.maxBounds` | `[[25.28, 45.50], [25.95, 45.80]]` (west-south, east-north) |
| `TILT_PITCH` | `60°` |
| `TERRAIN_EXAGGERATION` | `1.3` |

### 7.4 Build notes

- `angular.json`: MapLibre CSS added to global styles; `maplibre-gl-worker.mjs` and `maplibre-gl-shared.mjs` copied to the site root as assets and referenced with `setWorkerUrl('/maplibre-gl-worker.mjs')`; `maplibre-gl` excluded from Vite pre-bundling in the dev server; budgets raised to 2 MB warning / 4 MB error (initial) and 8 kB / 16 kB (component styles).
- Production build: ~1.28 MB main bundle (~298 kB transferred) + ~76 kB CSS.

---

## 8. Map rendering specification

### 8.1 Data sources

| Source | Type | URL | Use |
|---|---|---|---|
| OpenFreeMap `planet` | Vector tiles (OpenMapTiles schema) | `https://tiles.openfreemap.org/planet` | Land cover, land use, parks, water, roads, rail, buildings, labels |
| AWS Terrain Tiles | `raster-dem`, Terrarium encoding | `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png` | Terrain relief and hillshade |
| Glyphs | Fonts | OpenFreeMap fontstacks `Noto Sans Regular / Bold / Italic` | Map labels |

### 8.2 Style layers (bottom to top)

1. **Background** and **land cover / land use** (natural greens and neutral tones on a dark base).
2. **Parks** (green).
3. **Hillshade** from the DEM source (relief).
4. **Water** (blue).
5. **Rail** (dashed, from zoom 11).
6. **Roads** by class, widths interpolated exponentially with zoom (each class has its own colour and width).
7. **Buildings (`buildings-3d`)** — `fill-extrusion`, from zoom 13, excluding features with `hide_3d = true`; real OSM `height` / `min_height`; colour interpolated by height (taller buildings lighter).
8. **Highlight (`building-highlight-3d`)** — `fill-extrusion` fed by a GeoJSON source; colour `#4fd1c5`; height = building height + 1.2 m; `minzoom` 13 (same as buildings).
9. **Labels** (all follow the UI language, see below).
10. **Terrain**: source `dem`, exaggeration `1.3`. **Sky**: atmosphere gradient visible when tilted.

### 8.3 Labels

| Layer | Content | Zoom range |
|---|---|---|
| `label-city` | Cities | all |
| `label-village` | Villages, hamlets | ≥ 10.5 |
| `label-suburb` | Suburbs, neighbourhoods, quarters | 11.5 – 16.5 |
| `label-road` | Street names along the line | ≥ 14.5 |
| `label-water` | Water bodies (italic) | ≥ 12 |
| `label-peak` | Peak name + elevation (`Name\n960 m`; elevation line only if OSM has `ele`) | ≥ 11.5 |

Label text uses `coalesce(name:<lang>, name)` so Romanian/English names are used where OSM has them and the local name otherwise. Switching language calls `setLayoutProperty('text-field', …)` on each label layer (no style reload).

### 8.4 Camera

- **Initial:** top-down (pitch 0), centred on the old town, zoom 13, bearing 0.
- **Limits:** zoom 10.8–18.5, pitch ≤ 75°, panning restricted to the bounds in [§7.3](#73-configuration-constants-configts).
- **Gestures:** drag = pan; wheel / pinch = zoom; right-drag or two-finger drag = rotate/tilt (MapLibre defaults).
- **Select fly-to:** `flyTo` to the place at `max(currentZoom, 16.2)`, with a vertical screen offset `min(170 px, 22 % of map height)` so the pin sits in the lower half and the popup above stays fully visible. Duration 1500 ms (0 ms with reduced motion).

### 8.5 Building highlight

1. On hover/focus of a pin (falling back to the selected place), query rendered features of the buildings layer in a ±12 px box around the place's projected coordinates.
2. Keep the first feature whose polygon actually contains the place's coordinates (`pointInGeometry`, handles holes and multipolygons).
3. Deep-copy the feature to plain JSON and write it to the highlight GeoJSON source (tile feature properties cannot be cloned to the worker as-is).
4. If no building is found (tiles not loaded yet, or the place is not a building such as a street or mountain), the highlight is empty and is retried on the next `idle`/`moveend`.
5. No highlight below zoom 13.

> Limitation: the highlight is the tile-clipped polygon, so a very large building crossing a tile edge may glow only partly.

---

## 9. Functional requirements

Priority: **M** = must, **S** = should.

### 9.1 Map and camera

| ID | Requirement | Pri |
|---|---|---|
| F-MAP-1 | Display OSM-based streets, parks, water and buildings for the whole city | M |
| F-MAP-2 | Extrude buildings using real OSM heights | M |
| F-MAP-3 | Use real elevation data for terrain; exaggeration 1.3 | M |
| F-MAP-4 | Default camera is top-down (pitch 0) | M |
| F-MAP-5 | Zoom in/out via wheel, pinch and +/− buttons (zoom limits 10.8–18.5) | M |
| F-MAP-6 | Pan via drag; restricted to the Brașov bounds | M |
| F-MAP-7 | Rotate via gesture and ↺ / ↻ buttons (±30° per press) | M |
| F-MAP-8 | Tilt via gesture and a 3D/2D toggle (0° ↔ 60°, max 75°) | M |
| F-MAP-9 | Compass shows the current bearing; pressing it resets north | M |
| F-MAP-10 | Reset-view button returns to the initial camera and closes any popup | M |
| F-MAP-11 | HUD shows live latitude/longitude, zoom, tilt and heading (hidden on phones) | S |

### 9.2 Places

| ID | Requirement | Pri |
|---|---|---|
| F-PLC-1 | Show a pin for each of the 21 places, coloured by category | M |
| F-PLC-2 | Hover or keyboard focus on a pin shows a tooltip with the place name | M |
| F-PLC-3 | Hover or focus highlights the place's building on the map | M |
| F-PLC-4 | Click/tap or Enter/Space on a pin selects the place: fly-to + popup + active pin state | M |
| F-PLC-5 | Popup is anchored to the place and shows category badge, name, description, address and opening hours | M |
| F-PLC-6 | Missing opening hours show an explicit "not listed" message, never a blank | M |
| F-PLC-7 | Popup closes via × button, Escape key, clicking the map, or Reset view | M |
| F-PLC-8 | Selecting another place replaces the popup (never two at once) | M |
| F-PLC-9 | Popup stays above the building when the camera is tilted (offset grows with pitch) | S |
| F-PLC-10 | Pins that stand almost on top of each other are fanned out so each remains clickable | S |

### 9.3 Language

| ID | Requirement | Pri |
|---|---|---|
| F-LNG-1 | EN/RO switcher in the top bar; current language visibly marked | M |
| F-LNG-2 | Switching updates UI text, pin accessible names, popup content and map labels immediately, without reload and without closing an open popup | M |
| F-LNG-3 | Choice persists across visits (`localStorage`); first visit uses the browser language | M |

### 9.4 Onboarding and feedback

| ID | Requirement | Pri |
|---|---|---|
| F-ONB-1 | A dismissible hint explains how to select a place and how to rotate/tilt; it disappears on first selection or dismissal | S |
| F-ONB-2 | Loading overlay while the places load and while the map initialises | M |
| F-ONB-3 | Clear error states with a retry button (see [§16](#16-states-and-error-handling)) | M |

---

## 10. UI specification

### 10.1 Screen layout (desktop)

```
┌──────────────────────────────────────────────────────────────────────┐
│ ◆ Brașov 3D Map                                          [ EN | RO ] │  ← top bar (floating panel)
│   EXPLORE THE LANDMARKS OF THE CITY                                  │
│                                                              ┌────┐  │
│                                                              │ +  │  │
│                    3D MAP (full screen)                      │ −  │  │  ← controls, right, vertically centred
│                                                              ├────┤  │
│                 📍        📍                                 │ 3D │  │
│                       ┌────────────┐                         │ ↺  │  │
│                       │  popup     │                         │ ↻  │  │
│                       └─────▼──────┘                         │ ⬆N │  │
│                           📍                                 ├────┤  │
│       ┌────────────────────────────────────────┐             │ ⌂  │  │
│       │ Select a pin … [ Got it ]              │  ← hint     └────┘  │
│ ┌──────────────────────────────────┐                                 │
│ │ 45.6427°N 25.5887°E  Z 13.0 …    │ ← HUD                           │
│ └──────────────────────────────────┘                                 │
└──────────────────────────────────────────────────────────────────────┘
```

The map fills the entire viewport (`position: fixed; inset: 0`, page does not scroll). All chrome floats above it as translucent dark panels so the map stays the hero.

### 10.2 Top bar

- Floating panel, `12 px` from top/left/right (`8 px` on phones), `z-index 10`, radius 12 px, blurred translucent background, soft shadow. The bar ignores pointer events except on its children, so the map can be dragged beside the controls.
- **Brand:** glowing rotated-square logo (14 px, teal border), title (`h1`, 17 px; 15 px on phones) and tagline (11 px, uppercase, monospace, muted; hidden on phones).
- **Language switcher:** two-button segmented control (EN | RO), each button ≥ 44 × 40 px, active button filled with the accent colour and dark text, `aria-pressed` set, visible focus ring.

### 10.3 Map controls (right edge)

Three grouped panels (each with border, blur, shadow, radius 10 px), buttons 44 × 44 px:

| Group | Buttons |
|---|---|
| Zoom | `+` zoom in · `−` zoom out |
| Camera | `3D`/`2D` tilt toggle (label reflects the current state) · `↺` rotate left 30° · `↻` rotate right 30° · compass (rotates opposite to bearing; click resets north) |
| View | `⌂` reset view |

On screens ≤ 640 px the stack moves to the **bottom-right** corner. Every button has a localised `aria-label` and `title`, hover state (teal tint) and a focus ring.

### 10.4 Pins

- Teardrop marker, head 24 px (wrapper 32 × 40 px), category colour fill with a glow, dark inner dot, small ground shadow. The pin tip is anchored exactly on the place's coordinates (`anchor: bottom`).
- Real `<button>` element with a localised `aria-label` (place name). Hit area is enlarged by an invisible `-6 px / -8 px` padding.
- **Scale with zoom:** `scale = clamp((zoom − 11) / 4, 0.6, 1)` so the dense old town stays readable when zoomed out.
- **States:** hover/focus ×1.2 and raised above neighbours; **active** (selected) ×1.25 with a pulsing ring (animation disabled with reduced motion); focus-visible shows a white outline.
- **Fan-out:** places closer than **45 m** to each other get a deterministic horizontal offset of ±26 px × group index (centred). The effect is applied gradually: factor `clamp((zoom − 14.5)/1.5, 0, 1)`, so pins are at their true location at overview zoom and fully separated from zoom ~16.

### 10.5 Hover tooltip

Small dark panel above the pin: place name only, monospace 12 px, radius 6 px, `pointer-events: none`, offset 42 px above the anchor. Not shown for the currently selected place. Re-created on each hover so it always uses the current language.

### 10.6 Place popup

Anchored MapLibre popup, class `place-popup`:

```
┌──────────────────────────────────────┐ ← 3 px top border in the category colour
│ [ MUSEUM ]                        ×  │  ← category badge (outlined pill, category colour)
│ Council House                        │  ← name, 20 px, bold
│ Short description, 2–3 sentences …   │  ← 14 px / 1.55
│ ──────────────────────────────────── │
│ ADDRESS                              │  ← label: 10.5 px mono uppercase, muted
│ Piața Sfatului, Brașov               │
│ OPENING HOURS                        │
│ Not listed, check on site            │  ← muted when absent
└───────────────▼──────────────────────┘ ← tip pointing at the place
```

| Property | Value |
|---|---|
| Max width | `min(360px, 88vw)` |
| Max height | `min(70dvh, 100dvh − 150px)`, content scrolls (so it never slides under the top bar on short phones) |
| Vertical offset above the pin | `−(44 + pitch × 1.1)` px (updates live as the camera tilts) |
| Close button | 36 × 36 px, top right, hover tint, focus ring |
| Close triggers | ×, Escape, click on the map, Reset view, selecting another place |
| Colours | Panel `--panel-solid`, border `--line`, tip matches the panel on every anchor side |
| `z-index` | 4 (below the top bar) |

### 10.7 HUD (desktop only)

Bottom-left panel, monospace 11 px, teal text: `lat°N lng°E`, `Z zoom`, `TILT deg°`, `HDG deg°`. `aria-hidden` (decorative), `pointer-events: none`, hidden at ≤ 640 px. It reinforces the "control room" aesthetic.

### 10.8 Onboarding hint

Panel at the bottom centre (desktop: bottom 64 px, `max-width min(560px, 100% − 32px)`; phone: full width minus the controls, bottom 16 px) with one sentence and a "Got it" button (≥ 40 px high). Shown once the map is ready; hidden on the first selection or when dismissed. `role="note"`.

### 10.9 Loading, error and empty states

See [§16](#16-states-and-error-handling).

---

## 11. Interaction specification

### 11.1 Hover / focus on a pin

1. Tooltip appears with the place name (unless the place is already selected).
2. The place's building is found and highlighted (teal glow).
3. On mouse-leave/blur the tooltip disappears and the highlight falls back to the selected place (or clears).

### 11.2 Selecting a place

1. Hint disappears; hover tooltip removed.
2. Any existing popup is closed (its selection state is not cleared by the replacement).
3. Popup component is created, attached, and shown at the place.
4. Pin gets the active style; selection signal is set.
5. Camera flies to the place (see [§8.4](#84-camera)); highlight is refreshed when the camera stops.

### 11.3 Closing the popup

- Selection state, active pin style and the popup component are cleaned up.
- **Keyboard focus returns to the pin** that opened the popup, so keyboard users keep their position (focus is restored only if it would otherwise fall to the page body).

### 11.4 Keyboard

| Key | Behaviour |
|---|---|
| `Tab` / `Shift+Tab` | Moves through top-bar buttons, map controls and pins; tabbing to an off-screen pin pans the map to it |
| `Enter` / `Space` | Activates a focused button or pin |
| `Escape` | Closes the popup |

### 11.5 Touch

Tap = select; one-finger drag = pan; pinch = zoom; two-finger drag = rotate/tilt; all buttons ≥ 44 px.

### 11.6 Timings

| Action | Duration (0 with reduced motion) |
|---|---|
| Zoom button | 300 ms |
| Rotate button | 400 ms |
| North reset | 400 ms |
| Tilt toggle | 700 ms |
| Reset view | 1400 ms |
| Select fly-to | 1500 ms |
| Focus pan to off-screen pin | 600 ms |

### 11.7 Rationale for the main interaction decisions

| Decision | Why |
|---|---|
| Top-down by default, tilt on demand | A map is read faster from above; tourists orient themselves by street layout first, depth is a bonus |
| Pins plus building highlight | Pins make places findable at any zoom; the glowing building ties the pin to the real object it represents |
| Hover preview before click | Lets users scan many places cheaply without committing to a camera move |
| Popup anchored to the place (not a side panel) | Keeps the description spatially connected to the map; no eye travel to a distant panel |
| Fly-to with offset | Places the pin low on the screen so the popup above it is never clipped |
| Popup rises with tilt | When tilted, the building extends above its pin; raising the popup keeps the building visible |
| Short fixed sections in the popup | Tourists need *what / where / when* quickly; the structure is identical for every place |
| Explicit "not listed" for missing hours | A blank would look like a bug and mislead; the message tells the user to verify on site |
| Instant language switch without reload | Tourists often switch to check a Romanian name; losing the map position would be frustrating |
| Dismissible hint, shown once | Teaches the controls without blocking; disappears when the user proves they understand |
| Fan-out of nearly coincident pins | Two pins 20 m apart overlap completely at street zoom; separating them keeps both reachable |

---

## 12. Visual design system

**Concept:** a "control room" — dark, translucent instrument panels, monospace micro-labels, a live HUD — floating over a **natural, realistic** map (real relief, parks, water). The dark chrome makes the colourful pins and the teal glow stand out; the natural map keeps it welcoming rather than technical.

### 12.1 Colour tokens (CSS variables, `styles.scss`)

| Token | Value | Use |
|---|---|---|
| `--bg` | `#09121b` | Page and loading background |
| `--panel` | `rgba(9,18,28,0.84)` | Floating panels (blurred) |
| `--panel-solid` | `#0b1722` | Popup and tooltip |
| `--line` | `rgba(120,190,230,0.2)` | Borders |
| `--text` | `#c9d9e6` | Body text |
| `--text-strong` | `#eaf3fa` | Headings, active labels |
| `--muted` | `#8da4b8` | Secondary text, labels |
| `--accent` | `#4fd1c5` | Teal: highlight, active states, primary buttons, HUD |

### 12.2 Category colours

| Category | Token | Colour | Places |
|---|---|---|---|
| History | `--cat-history` | `#f6ad55` (orange) | 7 |
| Religion | `--cat-religion` | `#b794f4` (violet) | 3 |
| Museum | `--cat-museum` | `#63b3ed` (blue) | 5 |
| Nature | `--cat-nature` | `#68d391` (green) | 3 |
| Education | `--cat-education` | `#f687b3` (pink) | 1 |
| Transport | `--cat-transport` | `#fc8181` (red) | 1 |
| Culture | `--cat-culture` | `#faf089` (yellow) | 1 |

Colour is never the only carrier of meaning: the category is also given as text in the popup badge.

### 12.3 Typography

| Role | Font stack | Style |
|---|---|---|
| UI text | `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif` | Sizes 13.5–20 px; no web-font download |
| Instrument labels (HUD, badges, buttons, tagline, dt labels) | `ui-monospace, 'Cascadia Mono', Consolas, 'SF Mono', monospace` | 10.5–13 px, uppercase, letter-spacing 0.08–0.12 em |

### 12.4 Shape, depth, effects

- Radii: panels 10–12 px, buttons 8 px, pills 999 px, tooltip 6 px.
- Panels: 1 px `--line` border, `backdrop-filter: blur(8–10px)`, soft dark shadows.
- Glow: teal logo glow, category-coloured pin glow, teal building highlight.
- Motion: short, purposeful (≤ 1.5 s); all disabled/zeroed with `prefers-reduced-motion`.

### 12.5 Map palette

Muted, low-saturation dark land with green parks and blue water; buildings graded by height from darker to lighter blue-grey so the skyline reads when tilted; roads in subtle light lines widening with zoom; hillshade gives relief without noise. Attribution control is compact and restyled to match.

---

## 13. Internationalisation

- Languages: `en`, `ro`. Type-safe dictionaries (`as const satisfies Record<Lang, Record<string,string>>`); a unit test ensures both dictionaries have identical keys and no empty values.
- Romanian text uses correct comma-below diacritics (ș, ț), not cedilla (ş, ţ).
- Bilingual content: place names, descriptions, opening hours (from the API), UI strings, category names, error messages, hint text, ARIA labels.
- Map labels: OSM `name:en` / `name:ro` with fallback to `name`.
- `<html lang>` follows the current language. Selection persisted in `localStorage` key `brasov-map-lang`.

### 13.1 UI strings (EN)

| Key | Text |
|---|---|
| `app.title` | Brașov 3D Map |
| `app.tagline` | Explore the landmarks of the city |
| `loading` | Loading the city… |
| `error.title` / `error.hint` / `error.retry` | Could not load the places / Check that the server is running, then try again. / Try again |
| `mapError.title` / `mapError.hint` | Could not load the map / The map needs an internet connection and a browser with WebGL. Check your connection, then try again. |
| `hint.text` / `hint.dismiss` | Select a pin to learn about a place. Drag with two fingers or right-click and drag to rotate and tilt, or use the buttons. / Got it |
| Map controls | Map controls · Zoom in · Zoom out · Tilt to 3D view · Back to top-down view · Rotate left · Rotate right · Reset north · Reset view |
| Popup | Address · Opening hours · Not listed, check on site |
| Categories | History · Religion · Museum · Nature · Education · Transport · Culture |

(The Romanian dictionary has the same keys; see `frontend/src/app/i18n/translations.ts`.)

---

## 14. Accessibility

Target: **basic accessibility** (as requested), implemented to a good standard.

| Area | Implementation |
|---|---|
| Keyboard | All controls and all 21 pins are real `<button>`s in the tab order; Escape closes the popup; focus returns to the pin after closing; tabbing to an off-screen pin pans to it |
| Names | Every button has a localised `aria-label`; pins are named after the place; the map container is a labelled `region` |
| State | Language buttons use `aria-pressed`; loading uses `role="status"`; errors use `role="alert"`; hint uses `role="note"` |
| Language | `<html lang>` follows the UI language |
| Touch targets | Controls and language buttons ≥ 44 px; hint button ≥ 40 px; pin hit area enlarged |
| Focus | Visible 2 px focus rings (teal or white) on every interactive element |
| Motion | `prefers-reduced-motion` → camera transitions 0 ms, no pin pulse or transitions |
| Contrast | Light text (`#c9d9e6` / `#eaf3fa`) on near-black panels; muted text `#8da4b8` on `#09121b` |
| Colour | Category is also conveyed as text; colour is never the only signal |
| Decorative | HUD and icons are `aria-hidden` |

Known gaps: no list/search of places for screen-reader users (21 unordered pin buttons); the 3D canvas itself is not screen-reader accessible; pins are not dimmed when occluded in the tilted view.

---

## 15. Responsive behaviour

| Breakpoint | Behaviour |
|---|---|
| > 640 px (desktop/tablet) | Controls vertically centred on the right; HUD bottom-left; hint bottom-centre; tagline visible |
| ≤ 640 px (phone) | Controls move to bottom-right; HUD hidden; tagline hidden; top bar margins 8 px and `h1` 15 px; hint spans the bottom (right margin leaves room for controls); popup width `88vw`, max-height keeps it clear of the top bar |

The layout uses the full viewport (`dvh` units for height limits) and never scrolls. The map resizes with the window. Verified at phone (375 × 812) and desktop widths.

---

## 16. States and error handling

| Situation | Behaviour |
|---|---|
| Places loading | Full-area status with spinner and "Loading the city…" (`role="status"`) |
| Places API fails | Status panel: "Could not load the places" + hint + **Try again** (`role="alert"`); retry re-requests the API |
| Map initialising | Overlay with spinner until the first `idle`/`load` |
| Map cannot start (no WebGL, constructor throws) | Map error panel immediately: "Could not load the map" + hint + **Try again** |
| Style/tiles never respond | After **20 s** without the map becoming ready, the same map error panel appears |
| Retry on map error | Destroys the old map (popup, tooltip, markers), resets state and creates a new map |
| Individual tile failure | Ignored; the rest of the map keeps working |
| Place without opening hours | "Not listed, check on site" in muted text |
| Place whose building cannot be found | No highlight (pin and popup still work) |
| Component destroyed | Timers cleared, popup closed, map removed — no leaks |

---

## 17. Non-functional requirements

### 17.1 Performance

- 21 DOM markers; `queryRenderedFeatures` only on hover/focus/select/`moveend`; the highlight source is updated only when the target changes.
- Camera HUD and `--pin-scale` update on every `move` frame (cheap; OnPush + signals).
- Production initial bundle ~1.28 MB (~298 kB transferred).
- Expected: smooth interaction on a modern laptop; terrain + 3D buildings are GPU-bound.

### 17.2 Security and privacy

- Public read-only API: only `GET`/`HEAD`; CORS limited to `http://localhost:4200`; no authentication, no user data, no cookies.
- No XSS surface: popup text is rendered via Angular interpolation, the hover tooltip via `setText`; the only `innerHTML` is a constant string for the pin shape.
- Django `DEBUG` and an insecure default `SECRET_KEY` are acceptable for a local demo only; **must be changed before any deployment** (set `DEBUG` off, a real `SECRET_KEY`, `ALLOWED_HOSTS`, a configurable API URL).
- Third-party requests: OpenFreeMap and AWS terrain tiles (browser → provider). No personal data is sent.

### 17.3 Browser support

Evergreen desktop and mobile browsers with WebGL (Chrome, Edge, Firefox, Safari). Without WebGL the map error panel is shown.

### 17.4 Maintainability

Typed models and translation keys, pure style builder, small focused components, unit tests for the pure logic, README with run/test/data instructions.

---

## 18. Testing and acceptance criteria

### 18.1 Automated tests

**Backend (5 tests, `python manage.py test`):** idempotent load; bilingual API shape; coordinates inside Brașov; POST → 405; HEAD → 200.

**Frontend (12 tests, `npx ng test --watch=false`):**

- `geo.spec.ts` — point in polygon (inside/outside, holes, multipolygons, non-polygon geometry); pin spread (isolated places stay put; nearby places fan out symmetrically).
- `translations.spec.ts` — identical keys in EN and RO; no empty strings.
- `map-style.spec.ts` — terrain uses a Terrarium DEM source with exaggeration 1.3; highlight layer is above the buildings layer and has the same `minzoom`; all label layers exist; layer ids unique.

Production build (`ng build`) succeeds.

### 18.2 Manual acceptance checklist

| # | Check | Expected |
|---|---|---|
| 1 | Open the app | Loading state, then the whole city top-down with 21 pins and the hint |
| 2 | Hover a pin | Tooltip with the name, building glows |
| 3 | Click a pin | Camera flies in; popup shows category, name, description, address, hours |
| 4 | Click two pins in a row | Only one popup at a time |
| 5 | Press 3D | Camera tilts to 60°; popup rises so the building stays visible |
| 6 | Rotate ↺ ↻, compass | ±30° steps; compass resets north |
| 7 | Switch EN ↔ RO with a popup open | Everything changes at once, popup stays open, map labels change |
| 8 | Reload | Language is remembered |
| 9 | Press Escape / ×, then Tab | Popup closes; focus is on the pin that opened it |
| 10 | Zoom into Council Square | Council Square and Council House pins are separate and both clickable |
| 11 | Resize to 375 px wide | Controls bottom-right, HUD hidden, popup readable and scrollable |
| 12 | Stop the Django server and reload | Error panel with a working **Try again** |
| 13 | Go offline and reload | Map error panel appears (within 20 s) with **Try again** |
| 14 | Enable "reduce motion" in the OS | Camera moves are instant; pin pulse off |

---

## 19. Build, run and configuration

### 19.1 Requirements

Python 3.12+, Node 20+ (Angular 22 CLI), internet access.

### 19.2 Backend (http://localhost:8000)

```bash
cd backend
python -m venv .venv && .venv\Scripts\activate     # first time
pip install -r requirements.txt                     # first time
python manage.py migrate
python manage.py load_places
python manage.py runserver
```

PostgreSQL (optional): set `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_HOST`, `POSTGRES_PORT` before running.

### 19.3 Frontend (http://localhost:4200)

```bash
cd frontend
npm install
npm start
```

### 19.4 Tests and production build

```bash
cd backend  && python manage.py test
cd frontend && npx ng test --watch=false
cd frontend && npx ng build
```

### 19.5 Regenerating the dataset

1. Run `tools/fetch_osm_places.py` (then `fetch_osm_fixes.py`, `fetch_osm_fixes2.py`) → writes `tools/osm_raw.json` (git-ignored; Nominatim, 1 request/s).
2. Run `python -I -X utf8 tools/build_places.py` → writes `backend/places/data/places.json`.
3. Run `python manage.py load_places`.

---

## 20. Known limitations and future work

### 20.1 Known limitations

- Needs internet (tiles and terrain are streamed).
- 13 of 21 places show "Not listed" for opening hours (OSM has none); seasonal hours are not included.
- Descriptions are hand-written, not extracted from Wikipedia; they must be verified. A few items to double-check: Transilvania University address/coordinates (set by hand), First Romanian School hours (OSM gives no weekdays), the Black Tower description, the university's student count.
- Highlight uses the tile-clipped polygon (partial glow for buildings crossing tile edges).
- At the overview zoom, places within ~150 m still overlap slightly (pins shrink to 60 %).
- The main map component has no automated test (it requires a mocked MapLibre).
- Hard-coded `localhost` API URL and development Django settings (laptop demo only).
- `reduced-motion` is read once at start, not live.

### 20.2 Possible future work

1. A searchable, category-filterable list of places (also helps screen-reader users and removes pin-overlap issues).
2. Real opening hours and website links per place, with a "last verified" note.
3. Walking routes between places; "nearby" suggestions.
4. Pin dimming when occluded in the tilted view; clustering at overview zoom.
5. Component tests with a mocked MapLibre; Playwright end-to-end tests.
6. Environment-based configuration (API URL, Django settings) for deployment.
7. Photos per place and Wikipedia deep links.

---

## 21. Data sources and attribution

- Map data © **OpenStreetMap contributors** (ODbL).
- Vector tiles: **OpenFreeMap**, schema © **OpenMapTiles**.
- Terrain: **Mapzen / AWS Terrain Tiles** (Terrarium).
- Addresses, coordinates, opening hours: OpenStreetMap via Nominatim.
- Place descriptions: written by the project author.
- Rendering: **MapLibre GL JS**. Attribution is displayed in the map's compact attribution control.
