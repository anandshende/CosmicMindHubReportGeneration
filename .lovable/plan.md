## 1. Four new 100+ page deep-dive reports

Added alongside the existing Life Masterwork, all with `pageBreakPerSection: true`, `fullAppendix: true`, 6 paragraphs/section at 160–210 words, and ~55–60 chapters each (the proven 130-page recipe):

- **Career & Wealth Masterwork** — vocation signature, D10 house-by-house, every wealth yoga, dasha-by-dasha earning timeline, business vs job, industries, timing windows, remedies.
- **Relationship & Marriage Masterwork** — 7th house and its lord, Venus/Jupiter, D9 in depth, marriage timing across dashas, karmic bonds, conflict patterns, repair practices.
- **Health & Longevity Masterwork** — constitution and doshas, 6th/8th/12th axis, organ-by-organ vulnerability, planetary health timing, diet/routine, remedial regimen.
- **Family & Progeny Masterwork** — 2nd/4th/5th/9th houses, ancestors and pitru karma, children and Santan yogas, home and property, generational patterns.

Each declares `minPages: 100` and shows in the "Core" category picker with its chapter count and page estimate. Generation reuses the existing parallel batching, so runtime stays in the 3–6 minute band like the current Masterwork.

## 2. Per-report API endpoints

Today everything goes through `POST /api/public/report` with a `tier` field. Adding a per-report path so integrators get a clean URL per product:

```
POST /api/public/reports/{tier-id}
POST /api/public/reports/masterwork
POST /api/public/reports/kundli-matching
...
GET  /api/public/reports            → machine-readable catalogue of all reports,
                                       their endpoints, required fields and extras
```

Implemented as one splat route (`src/routes/api/public/reports/$.ts`) that resolves the tier from the path and reuses the exact same pipeline. The existing `/api/public/report` endpoint stays working (marked legacy) so nothing already integrated breaks.

## 3. Securing the endpoints

- A single shared API key is generated and stored as a server secret (`REPORT_API_KEY`). It is never in the codebase or the client bundle.
- Every report endpoint requires `Authorization: Bearer <key>` (also accepts `x-api-key`). Missing/wrong key → `401 {"error":"..."}` with a timing-safe comparison.
- `GET /api/public/reports` (the catalogue) stays open so developers can discover the API without a key.
- Per-key in-memory rate limit (e.g. 10 requests/minute) returning `429` with `Retry-After`, since each call costs AI credits.
- CORS + `OPTIONS` preflight allowing `Authorization` and `Content-Type`; request bodies validated with Zod; errors returned as typed JSON, never raw stack traces.
- The in-app tester and the app's own report flow call the pipeline server-side, so the key never reaches the browser.

## 4. API & key page (`/api`)

A branded, mobile-friendly developer page in the Cosmic Mind Hub design language:

- **Your API key** — revealed on demand behind a "Reveal key" action (fetched through a server function, so it isn't in the page source), with copy-to-clipboard and a warning to keep it server-side.
- **Endpoint reference** — every report as its own card: endpoint path, description, page count, required body fields, report-specific extras (partner details, vehicle number, etc.), each with a copyable curl.
- **Request/response schema** — full field table, the three `format` modes (`pdf` / `html` / `json`), response headers, typical latency per report size.
- **Errors & limits** — the 400/401/429/500 bodies verbatim, plus the rate limit.
- Linked from the dashboard next to the existing tester; `/api-test` gets a link across to it and starts sending the key header.

## 5. Integration guide (on the same `/api` page)

A step-by-step "How to use these APIs" section written for a developer integrating into their own app:

1. **Get your key** — where it lives, how to store it as an env var, never ship it in a mobile or browser app; call from your own server.
2. **Say hello** — `GET /api/public/reports` to list available reports and their fields; the response shape explained.
3. **Your first report** — a complete annotated `curl` that returns a PDF to disk, then the same request in Node/JS `fetch`, Python `requests`, and PHP, each saving the PDF.
4. **Choosing a format** — when to use `pdf` (deliver to the user), `html` (embed/restyle), `json` (chart data + narrative for your own layout), with a trimmed sample of each response.
5. **Reports with extra inputs** — how the `extras` object works, with the Kundli-matching partner-details example end to end.
6. **Handling long jobs** — the 3–6 minute masterworks: raise your client timeout, run the call in a background job/queue, and show a progress state; a worked example of the pattern.
7. **Errors and retries** — what each status means, which are safe to retry (429/5xx with backoff) and which are not (400/401), plus reading the JSON error body.
8. **Going live checklist** — key stored server-side, timeouts raised, rate limit respected, PDFs cached rather than regenerated, user-facing disclaimer.

Each code block is copy-to-clipboard and pre-filled with the real base URL of this project.

## Technical

- `src/lib/report/tiers.ts` — four new masterwork chapter plans + tier entries
- `src/lib/report/api-auth.ts` — key check, timing-safe compare, rate limiter, CORS helper
- `src/routes/api/public/reports/$.ts` — per-tier endpoints + catalogue
- `src/routes/api/public/report.ts` — refactored to share the handler, key-gated
- `src/lib/api-key.functions.ts` — server function that reveals the key to a logged-in user
- `src/routes/api.tsx` — docs page + integration guide
- `src/routes/api-test.tsx` — sends the auth header, links to the docs
