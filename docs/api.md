# API

Read-only JSON API served by Django. The frontend calls it on the same origin (`/api`); in development
`frontend/proxy.conf.json` forwards `/api` to `http://localhost:8000`, so no CORS configuration is needed.

## `GET /api/places/`

Returns every place with both languages, so the UI can switch language without another request.
`Cache-Control: public, max-age=300`. `HEAD` is allowed; other methods return `405`.

```json
{
  "places": [
    {
      "slug": "black-church",
      "category": "religion",
      "lat": 45.640997,
      "lng": 25.5880699,
      "name": { "en": "Black Church", "ro": "Biserica Neagră" },
      "description": { "en": "…", "ro": "…" },
      "address": "Piața Johannes Honterus 2",
      "openingHours": { "en": "", "ro": "" }
    }
  ]
}
```

| Field | Rules |
|---|---|
| `slug` | Unique, kebab-case, stable |
| `category` | `history`, `religion`, `museum`, `nature`, `education`, `transport`, `culture` |
| `lat`, `lng` | WGS84, inside the Brașov bounding box (lat 45.55 to 45.72, lng 25.45 to 25.70); enforced by a test |
| `name`, `description` | `{en, ro}`, both non-empty |
| `address` | Street address without the city; the UI appends ", Brașov" |
| `openingHours` | `{en, ro}`; empty when unknown, and the UI then says "Not listed, check on site" |

## `GET /api/health/`

`{"status": "ok"}`, for monitoring and the frontend's retry flow.

## Data

`backend/places/data/places.json` is the only source. `python manage.py load_places` upserts by `slug`;
`--prune` also deletes places that are no longer in the file.

**Provenance.** Coordinates, addresses and opening hours were looked up in OpenStreetMap (Nominatim) for the
first version of the project; descriptions are short hand-written summaries. They still need a human
fact-check (issue #14), in particular the University address and coordinates, the First Romanian School
hours, and any figures quoted in descriptions.
