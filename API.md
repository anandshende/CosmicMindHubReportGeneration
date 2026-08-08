# Cosmic Mind Hub Report API

Base: `https://<your-site>.lovable.app` (or local `http://localhost:3000`). Auth: `Authorization: Bearer <REPORT_API_KEY>` or `x-api-key: <key>` (key read from server env `REPORT_API_KEY`). Rate limit: **10 req/min per key**.

## Endpoints

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| GET | `/api/public/reports` | No | Full catalogue — report IDs, required fields, extras |
| GET | `/api/public/reports/{report-id}` | No | Single report entry from catalogue |
| POST | `/api/public/reports/{report-id}` | Yes | Generate a report for that tier (PDF/HTML/JSON) |
| GET | `/api/public/report` | No | Legacy endpoint info/discovery |
| POST | `/api/public/report` | Yes | Legacy generate — pass `tier` in the body |

## Report IDs

Core (25–140 pages): `essence`, `career`, `relationship`, `masterwork`, `career-masterwork`, `relationship-masterwork`, `health-masterwork`, `family-masterwork`

Specialist (~12 pages): `vehicle-number`, `business-name`, `kundli-matching`, `business-muhurat`, `career-prediction`, `health-analysis`, `wealth-forecast`, `education-prediction`, `marriage-timing`, `child-prediction`, `travel-muhurat`, `property-muhurat`, `gemstone`, `varshphal`, `monthly-prediction`, `love-compatibility`, `spiritual-growth`, `name-correction`, `kalsarp`

## Curl commands

| Purpose | Curl |
|---|---|
| List catalogue | `curl "$BASE/api/public/reports"` |
| Get one report spec | `curl "$BASE/api/public/reports/masterwork"` |
| Generate PDF (essence) | `curl -X POST "$BASE/api/public/reports/essence" -H "Content-Type: application/json" -H "Authorization: Bearer $COSMIC_API_KEY" -d '{"name":"Amit Narang","dob":"1988-06-14","tob":"07:35","place":"New Delhi, India","format":"pdf"}' --max-time 600 --output cosmic-report.pdf` |
| JSON output (all fields) | `curl -X POST "$BASE/api/public/reports/essence" -H "Content-Type: application/json" -H "Authorization: Bearer $COSMIC_API_KEY" -d '{"name":"Amit Narang","dob":"1988-06-14","tob":"07:35","place":"New Delhi, India","format":"json"}' --max-time 600` |
| HTML output | `curl -X POST "$BASE/api/public/reports/essence" -H "Content-Type: application/json" -H "Authorization: Bearer $COSMIC_API_KEY" -d '{"name":"Amit Narang","dob":"1988-06-14","tob":"07:35","place":"New Delhi, India","format":"html"}' --max-time 600` |
| Report-specific extras (kundli-matching) | `curl -X POST "$BASE/api/public/reports/kundli-matching" -H "Content-Type: application/json" -H "Authorization: Bearer $COSMIC_API_KEY" -d '{"name":"Amit Narang","dob":"1988-06-14","tob":"07:35","place":"New Delhi, India","extras":{"partnerName":"Riya Sharma","partnerDob":"1991-02-03","partnerTob":"16:20","partnerPlace":"Jaipur, India"}}' --max-time 600 --output match.pdf` |
| Legacy endpoint | `curl -X POST "$BASE/api/public/report" -H "Content-Type: application/json" -H "Authorization: Bearer $COSMIC_API_KEY" -d '{"name":"Amit Narang","dob":"1988-06-14","tob":"07:35","place":"New Delhi, India","tier":"essence","format":"pdf"}' --max-time 600 --output legacy.pdf` |

## Request body (POST)

| Field | Type | Required | Notes |
|---|---|---|---|
| `name` | string | Yes | max 80 chars |
| `dob` | string | Yes | `YYYY-MM-DD` |
| `tob` | string | Yes | `HH:MM` 24h local |
| `place` | string | Yes | geocoded automatically |
| `gender` | string | No | |
| `lat` / `lon` / `tz` | number / string | No | overrides geocoding |
| `system` | enum | No | `vedic` \| `western` \| `both` (default `both`) |
| `language` | enum | No | `en hi mr gu ta te ml kn` (default `en`) |
| `focus` | string | No | what the person wants clarity on |
| `extras` | object | No | report-specific fields (see catalogue) |
| `format` | enum | No | `pdf` \| `html` \| `json` (default `pdf`) |
| `tier` | string | No | legacy body only (default `essence`) |

Notes for downstream processes: masterwork tiers take **3–6 min** (use `--max-time 900`); errors are `{ "error": string, "details": null }`; retry on `429`/`5xx` honoring `Retry-After`, do **not** retry `400`/`401`/`404`.
