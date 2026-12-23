# One canonical analytics ingestion path (task 18)

Status: implemented 2026-12-09. Owner: `server/analytics-canonical.mjs`,
`src/services/analytics-canon/serverCanonical.ts`.

## The two questions this answers

Before this work, analytics arrived from several places and every reader joined
them at render time. Two questions had no answer:

1. **How old is this number?** Nothing recorded when a batch was fetched or
   ingested.
2. **Is this zero because it is zero, or because nothing arrived?** A missing
   metric and a genuine zero rendered identically.

The canonical store answers both, and refuses input it cannot attribute.

## Ingestion

`POST /api/account/analytics/ingest` requires a signed-in account with a
connected channel, and the batch's `channelId` must match that channel. A batch
is rejected (`422`) unless it carries:

| Field | Rule |
| --- | --- |
| `channelId` | non-empty, and equal to the connected channel |
| `window` | non-empty (e.g. `last_28_days`) |
| `source` | one of `youtube_analytics_api`, `vt_sync_bundle`, `csv_import`, `manual` |
| `fetchedAt` | ISO timestamp |
| `rows` | at least one row, each with a parseable `date` |

Each stored batch carries:

- `provenance`: source, `fetchedAt`, `ingestedAt`, importer, optional note;
- `freshness`: the same times plus `staleAfter` (36 h by default) and
  `ageSeconds`;
- `missingMetrics`: which of the ten canonical metrics the batch did not report;
- `partial`: true when any are missing.

Idempotency is per `(channelId, window, source, fetchedAt)`: replaying a fetch
replaces its previous copy, and an older fetch is refused with
`older_than_incumbent` rather than overwriting newer data.

## Reading

`GET /api/account/analytics/canonical?window=…` returns the newest batch for that
window with its freshness, provenance, and missing-metric list. When nothing has
arrived it returns `404` with `reason: "no_data"` and every metric listed as
missing — the caller has nothing to zero-fill. A stale batch is still returned,
flagged `freshness.stale: true`, because hiding it would be worse than showing
its age.

`GET /api/account/analytics/inventory` lists every batch a channel holds, for
coverage checks.

## The dashboard contract

`src/services/analytics-canon/serverCanonical.ts` exposes
`fetchCanonicalAnalytics`, `describeCanonicalCoverage`, and `hasMetric`:

- `describeCanonicalCoverage` renders "Not reported: revenue." / "Data is stale
  (fetched …)." / "Imported from a CSV file." and never implies zeroes;
- `hasMetric` gates rendering of a number entirely, so an absent metric is not
  drawn.

The existing client-side VT Sync store remains the store the dashboard reads
today; this module is the server-canonical read path and the disclosure contract
the dashboard must adopt as widgets migrate. That migration is the remaining
work, and it is not claimed as done.

## Scheduled ingestion

The route accepts batches from a live sync where YouTube API access is approved.
No scheduler is added here: `source: "youtube_analytics_api"` batches are
expected from the existing sync pipeline, and a cron driver should call it. Until
that scheduler lands, ingestion is manual and CSV-driven, which the provenance
field makes visible per batch.

## Tests

- `server/analytics-canonical.test.mjs` (11): validation, stamping, staleness,
  missing-metric reporting, idempotent replay, older-fetch refusal, multi-source
  windows, and the no-data case.
- `server/analytics-routes.test.mjs` (3): account scoping on ingest and read, and
  the signed-out refusal.
- `src/services/analytics-canon/__tests__/serverCanonical.test.ts` (5): the
  coverage copy and the metric gate.

## Known gaps

- Widget-level adoption of the canonical read path is partial.
- No scheduled ingestion job is wired; batches arrive from manual import today.
- The store is a single JSON document per deployment, suitable for one instance;
  a Postgres table is the next step if ingestion becomes multi-instance.
