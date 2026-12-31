# Analytics — API Sync & YouTube Studio CSV Merge

**Production Date:** 2026-12-30
**Last Edited:** 2026-12-30
**Class:** DOMAIN_AUTHORITY
**Status:** ACTIVE
**Concern:** analytics-api-sync-and-studio-csv-merge
**Owner:** Analytics
**Registry ID:** DOC-DOMAIN-ANALYTICS-STUDIO-CSV-MERGE
**Last Audited Main SHA:** `2d2afe22402448f7c7f0b32486b8288e304607b1`

**Scope.** This document is the primary authority for two connected concerns: (1) how YouTube Analytics API statistics are synced into ViewTube's canonical store, and (2) how YouTube Studio CSV exports are parsed and merged into the same master data tables, including the metric-by-metric precedence rules. It does not own the analytics window vocabulary (`src/services/analytics/windows.ts`), the VT-SYNC dataset contracts (`docs/analytics/VIEWTUBE_ANALYTICS_VT_SYNC_MASTER_RESOURCE.md`), or dashboard chart geometry.

**Related authorities with distinct scopes.**
`docs/analytics/VIEWTUBE_ANALYTICS_VT_SYNC_MASTER_RESOURCE.md` — VT-SYNC dataset/sync ownership and the analytics-canon consumer boundary. `docs/domains/STUDIO_CONTROLS.md` — Studio control design system. `CSV_only_youtube_metrics_reference.md` — metric naming cross-reference (API name, CSV name, nickname); this document defines the merge behaviour, that reference defines vocabulary.

---

## 1. The pipeline in one picture

```text
YouTube Analytics API (youtubeanalytics.googleapis.com/v2/reports)
  │  youtubeAnalyticsFetcher -> raw report bundles (metrics x dimensions)
  ▼
mutable analytics cache ............ services/analytics/DataStore
  │  apiRowsForWindow() builds CanonicalVideoRow + MetricCell maps
  ▼
YouTube Studio CSV export (user upload)
  │  csvPackageIngestion -> CsvFileWithTag (tag, category, package, window)
  │  studio-csv/* -> Studio format model, unit-safe metric cells
  │  csvRowsForWindow() builds CanonicalVideoRow + MetricCell maps
  ▼
merge (read path) .................. services/analytics/Selectors
  │  mergeCanonicalRowMetrics() reconciles api + csv per metric policy
  ▼
canonical master rows .............. coverageState: api_only | csv_only | hybrid_*
  ▼
master data tables ................. services/masterTables, masterTable/contracts
  │  MasterMetricContract per canonical metric (policy + merge rule + capability gate)
  ▼
Analytics / Dashboard / Data Visuals / Brain
```

Two invariants govern the whole system:

1. **One metric vocabulary.** API field names, Studio CSV headers, and UI labels are aliases of a single canonical key defined in `METRIC_REGISTRY` (`src/services/analytics/DataStore.ts`). Nothing may introduce a second metric dictionary.
2. **Values carry provenance.** Every number lands as a `MetricCell` with `source` (`api` | `csv_table` | `ga4` | `hybrid`), `status` (`actual` | `derived` | `unavailable`), `confidence`, and — for CSV — the originating Studio column in `sourceField`.

---

## 2. API analytics sync (statistics + dimensions)

### 2.1 Report families

The client validates every request against `ANALYTICS_REPORT_MATRIX` (`src/services/youtube/analyticsReportMatrix.ts`). Dimensions and metrics must come from one family, which prevents the classic "invalid combination" API error.

| Family | Dimensions (excerpt) | Metrics (excerpt) |
| --- | --- | --- |
| `core` | `day`, `month`, `country`, `province`, `video`, `playlist`, `group`, `subscribedStatus`, `youtubeProduct`, `liveOrOnDemand`, `creatorContentType`, `sharingService`, `insightPlaybackLocationType`, `insightPlaybackLocationDetail`, `insightTrafficSourceType`, `insightTrafficSourceDetail`, `deviceType`, `operatingSystem` | `views`, `redViews`, `estimatedMinutesWatched`, `estimatedRedMinutesWatched`, `averageViewDuration`, `averageViewPercentage`, `comments`, `likes`, `dislikes`, `shares`, `subscribersGained`, `subscribersLost`, `videosAddedToPlaylists`, `videosRemovedFromPlaylists`, `estimatedRevenue`, `estimatedAdRevenue`, `grossRevenue`, `estimatedRedPartnerRevenue`, `monetizedPlaybacks`, `playbackBasedCpm`, `cpm`, `adImpressions` |
| `demographics` | `ageGroup`, `gender`, `video`, `group` | `viewerPercentage` |
| `playlist` | `playlist`, `group`, `day`, `month`, `country`, `province`, `video` | `views`, `estimatedMinutesWatched`, `averageViewDuration`, `playlistStarts`, `viewsPerPlaylistStart`, `averageTimeInPlaylist` |
| `retention` | `elapsedVideoTimeRatio`, `video`, `group` | `audienceWatchRatio`, `relativeRetentionPerformance` |
| `interaction` | `video`, `group`, `day`, `month` | card, end-screen, and annotation interaction metrics |

### 2.2 Video metric groups

`youtubeAnalyticsFetcher` splits video-level requests into independently sanctioned metric groups so one unsupported metric cannot fail the whole sync:

| Group | Metrics |
| --- | --- |
| `core_performance` | `views`, `estimatedMinutesWatched`, `averageViewDuration`, `averageViewPercentage`, `subscribersGained` |
| `engagement` | `likes`, `comments`, `shares`, `engagedViews`, `subscribersLost`, `dislikes`, `cardImpressions`, `cardClicks` |
| `impressions_ctr` | `videoThumbnailImpressions`, `videoThumbnailImpressionsClickRate` |
| `monetization` | `estimatedRevenue`, `estimatedAdRevenue`, `cpm`, `monetizedPlaybacks`, `playbackBasedCpm`, `adImpressions` |
| `audience_mix` | `annotationClickThroughRate`, `annotationCloseRate`, `redViews`, `estimatedRedPartnerRevenue` |
| `end_screen` | end-screen element clicks, impressions, and shown counts |

`analyticsMetricSanitizer` strips metrics the authorized account cannot access (monetary metrics without monetization scope, for example) before the request is sent, and the response is written back into windowed bundles (`lifetime`, `365d`, `90d`, `30d`, `7d`, …) in the canonical cache.

### 2.3 Canonical sync layer

`src/services/canonicalSync/` owns the server-side sync contract. Each module owns one dataset family:

| Module | Dataset |
| --- | --- |
| `channelBootstrapSync`, `channelDailySync`, `channelWindowSync` | channel identity, daily totals, windowed channel aggregates |
| `videoInventorySync`, `videoMetricsSync`, `playlistSync` | video inventory, per-video metrics, playlists |
| `trafficSync`, `trafficCsvMerge`, `trafficPresentation` | traffic source overview, Studio traffic CSV merge, presentation |
| `geographySync`, `demographicSync`, `audienceSegmentSync`, `viewerCohortSync`, `retentionSync` | geography, demographics, audience segments, cohorts, retention |
| `revenueSync`, `ownerModeSync` | monetization, owner-scoped data |
| `mergeEngine`, `shadowValidation`, `persistedSnapshot`, `storage`, `repository` | merge orchestration, shadow comparison, persistence |

`trafficCsvMerge` is the one place a Studio CSV is merged inside `canonicalSync` rather than the read path; it maps traffic detail rows onto `CanonicalTrafficRow` with the same `source: "csv"` provenance contract.

---

## 3. YouTube Studio CSV format model

### 3.1 What a Studio export actually contains

A YouTube Studio "Advanced mode" export is a folder (or ZIP) of sibling files per report:

| File | Role | Content |
| --- | --- | --- |
| `Table data.csv` | `table_data` (primary) | The dimension x metric table the creator sees |
| `Chart data.csv` | `chart_data` (auxiliary) | Time series for the chart above the table |
| `Totals.csv` | `totals` (auxiliary) | Single summary row for the selected range |
| `Audience retention.csv` | `retention_member` | Retention curve, not a metric table |

The filename is part of the contract: `inferPackageMemberRole` (`csvImportDetector.ts`) derives package role from it, and `extractDateRangeFromName` / `inferAnalyticsWindowFromName` derive the reporting window from names such as `Past 90 days` or `2025-09-01 to 2025-11-30`. Auxiliary members are kept for package completeness but never override primary table data during merge.

### 3.2 Value encodings

Studio writes values in human format, not API format. The format model in `src/services/analytics/studio-csv/studioCsvSchema.ts` parses each encoding explicitly:

| Encoding | Example | Parser | Canonical result |
| --- | --- | --- | --- |
| Count with separators | `1,234,567` | `parseStudioCsvNumber` | `1234567` |
| Percent column | `4.2%` / `0.42%` | `parseStudioCsvNumber` | `4.2` / `0.42` (percent-scaled, never re-scaled) |
| Money | `$1,234.56` | `parseStudioCsvNumber` | `1234.56` |
| Clock duration | `0:42`, `1:02:03` | `parseStudioCsvDurationSeconds` | `42`, `3723` seconds |
| Missing | `-`, `—`, `N/A`, empty | both parsers | `null` → `unavailable` cell, never `0` |
| Footer | `# Date range: …` | `isStudioCsvCommentRow` | row rejected before merge |

Percent handling is the single most error-prone part of the format. A Studio percent column is already percent-scaled, so re-applying a fraction-to-percent conversion would turn a real 0.42% thumbnail CTR into 42%. The Studio path therefore trusts the column unit; only non-CSV sources may carry fraction-scaled percentages.

### 3.3 Dimensions

`identifyStudioDimension` maps Studio headers to stable dimension ids used for row identity, shape detection, and dataset routing:

| Dimension id | Studio header(s) |
| --- | --- |
| `videoId` | `Video ID`, `Video`, `Content`, `Dimension` |
| `videoTitle` | `Video title`, `Title` |
| `publishTime` | `Video publish time`, `Upload date` |
| `duration` | `Duration`, `Length` |
| `date` | `Date`, `Day` |
| `trafficSource` / `trafficSourceType` | `Traffic source`, `Source title` / `Source type` |
| `country` / `city` | `Geography`, `Country` / `City name`, `Cities` |
| `deviceType` / `operatingSystem` | `Device type` / `Operating system` |
| `ageGroup` / `gender` | `Viewer age` / `Viewer gender` |
| `subscriptionStatus` / `subscriptionSource` | `Subscription status` / `Subscription source` |
| `sharingService`, `playlist`, `cardType`, `endScreenElementType` | matching Studio labels |
| `contentType`, `videoInfoLanguage`, `subtitlesCc`, `translationUse` | matching Studio labels |
| `playbackLocation` | `Playback location`, `Playback location detail` |
| `videoPosition` | `Video position (%)` |
| `watchBehavior`, `newReturningViewers`, `audienceType` | audience behaviour exports |

### 3.4 Report shapes and the Shorts signal

`detectStudioCsvShape` classifies each file as `video_table`, `date_series`, `traffic`, `geography`, `device`, `audience`, `surface`, `retention`, or `unknown`, and records whether the CSV-critical columns are present.

The Shorts surface is detected structurally: **`Stayed to watch (%)` is only emitted by Studio for Shorts**, so its presence marks Shorts evidence, while long-form card and end-screen columns (`Card clicks`, `Card impressions`, `Clicks per card shown (%)`, `End screen element …`) mark long-form evidence. Presence of both yields `mixed`. This mirrors the detector signature `content_shorts_stw` / `content_longform_cards_end_screens` used by `csvImportDetector.ts`.

---

## 4. Metric mapping and merge priority

### 4.1 Header-to-metric resolution

`buildStudioCsvMetricMapping` resolves each Studio header through `resolveAlias` into a canonical `CanonicalMetricKey`, then parses the value using the canonical unit from `METRIC_REGISTRY`. There is no second metric list; Studio headers are aliases only.

### 4.2 CSV-critical metrics

These four carry the highest merge priority (`STUDIO_CSV_PRIORITY_METRICS` in `studioCsvMetricMapping.ts`) because they are either CSV-only or frequently missing from an API sync:

| Priority | Canonical key | Studio CSV header | Unit | Master contract policy | Merge authority |
| --- | --- | --- | --- | --- | --- |
| 1 | `stw` | `Stayed to watch (%)` (also `STW %`, `stayedToWatch0:30`) | percent | `csv_only` | CSV always |
| 2 | `ctr` | `Impressions click-through rate (%)` | percent | `api_first` | API when present, CSV otherwise |
| 3 | `impressions` | `Impressions` | count | `api_first` | API when present, CSV otherwise |
| 4 | `avp` | `Average percentage viewed (%)` | percent | `api_first` | API when present, CSV otherwise |

`Stayed to watch` is the metric that makes CSV import non-optional: the Analytics API has no equivalent statistic, so a Shorts watch-through signal exists only after a Studio upload. CTR and impressions exist in both sources — the API is preferred for consistency with the rest of the synced snapshot, and CSV covers accounts or windows where the API returned nothing.

### 4.3 Full Studio metric map

| Studio header | Canonical key | Unit |
| --- | --- | --- |
| `Views` | `views` | count |
| `Watch time (hours)` | `watchHours` | hours |
| `Average view duration` | `avdSeconds` | seconds (parsed from `m:ss`) |
| `Average percentage viewed (%)` | `avp` | percent |
| `Impressions` | `impressions` | count |
| `Impressions click-through rate (%)` | `ctr` | percent |
| `Stayed to watch (%)` | `stw` | percent |
| `Engaged views` | `engagedViews` | count |
| `Likes`, `Dislikes`, `Comments added`, `Shares` | `likes`, `dislikes`, `comments`, `shares` | count |
| `Subscribers gained` / `Subscribers lost` / `Subscribers` | `subscribersGained` / `subscribersLost` / `subscribersNet` | count |
| `Estimated revenue (USD)` | `revenue` | currency |
| `Ad Revenue` / `Estimated Ad Revenue`, `CPM (USD)`, `Playback Based CPM` | `estimatedAdRevenue`, `cpm`, `playbackBasedCpm` | currency |
| `Ad impressions`, `Monetized playbacks` | `adImpressions`, `monetizedPlaybacks` | count |
| `Unique viewers`, `New viewers`, `Returning viewers`, `Casual viewers`, `Regular viewers` | `uniqueViewers`, `newViewers`, `returningViewers`, `casualViewers`, `regularViewers` | count |
| `Card teaser impressions`, `Card clicks`, `Card click rate (%)`, `Clicks per card shown (%)` | `cardTeaserImpressions`, `cardClicks`, `cardClickRate`, `clicksPerCardShown` | count / percent |
| `End screen impressions`, `End screen clicks`, `Clicks per end screen element shown (%)` | `endScreenImpressions`, `endScreenClicks`, `clicksPerEndScreenElementShown` | count / percent |

Headers not claimed by `METRIC_REGISTRY` are reported as unmapped rather than silently dropped, so an unexpected Studio column surfaces in review instead of disappearing.

### 4.4 Merge algorithm (read path)

`Selectors.csvRowsForWindow` builds CSV canonical rows only from video-safe categories (`content_*`, `daily_metrics`, `retention_curve`, `stw_procedure`, …), prefers `table_data` over chart/totals members, rejects total rows and comment footers, and derives row identity from `Video ID` (falling back to title). `mergeRowsForHybrid` then reconciles each API row with its CSV counterpart by identity:

1. Exact `videoId` match → `hybrid_complete`; title-only match → `hybrid_partial`.
2. Per metric, `chooseBetterMetricCell` applies `METRIC_ARBITRATION_POLICY`: `csv_authoritative` (STW, unique/new/returning/casual/regular viewers) takes CSV when present; `api_authoritative` takes API when present; otherwise actual beats derived beats unavailable, non-null beats null, and API wins ties.
3. A CSV row with no API counterpart is kept as `csv_only`; an unmatched CSV row is retained under a distinct key instead of being discarded.
4. `enrichDerivedMetricCells` computes derived metrics (RPM, rates per 1k views, lifts) from whatever survived.

Every merged row keeps `originalData` and `supplementalData`, so a reviewer can always trace a value back to the Studio column or API metric that produced it.

### 4.5 Merge audit

`buildStudioCsvMergeAudit` (`studioCsvMergeAudit.ts`) explains the outcome of a merge without changing it: per canonical metric it counts API-, CSV-, and hybrid-sourced cells, reports missing cells, and states the contract authority (`api` for `api_first` / `max_total` / `identity_locked`, `csv` for `csv_only`, `none` for `derived_only`). `summarizeStudioCsvMergeCoverage` narrows that to STW, CTR, impressions, and AVP for import review, which is how a CSV upload is proven to have reached the master tables.

---

## 5. Master data tables

CSV and API values converge on the same master rows. `MasterMetricContract` (`src/services/masterTable/contracts.ts`) declares, per canonical metric, its aliases, supported windows, Shorts/long-form applicability, source policy, merge rule, capability gate, and provenance label. `shouldAcceptMasterMetricFromSource` enforces the gate: a `csv_only` metric such as `stw` is accepted from `csv_table`/`hybrid` and refused from `api`; `api_first` metrics accept either side with API precedence; `derived_only` metrics must be computed, never copied.

`buildMasterTableBundle` (`src/services/masterTables.ts`) assembles the master tables from merged canonical rows, and `canonicalRowsToMasterTableRows` projects metric cells into Master Video columns while preserving `_coverageState`, `_rowMatchConfidence`, `_csvPresent`, `_apiPresent`, `_originalData`, and `_supplementalData` for auditability.

Coverage states are part of the contract, not a UI detail:

| State | Meaning |
| --- | --- |
| `api_only` | Row exists only in the API snapshot |
| `csv_only` | Row exists only in an uploaded Studio CSV |
| `hybrid_complete` | API and CSV rows matched on `videoId` |
| `hybrid_partial` | API and CSV rows matched on title only |

---

## 6. Front-end surfaces

The import flow is exposed on the capability route `/capabilities/csv-document-analytics`, whose page now renders the Studio CSV import workspace instead of the original scaffold.

| Layer | Module | Responsibility |
| --- | --- | --- |
| Page | `src/features/capabilities/csv-document-analytics/CsvDocumentAnalyticsPage.tsx` | Mounts the workspace inside the capability shell (flag gate, audit banner) |
| Workspace | `.../StudioCsvImportWorkspace.tsx` | Drop zone, file picker, window selector, package cards, merge result table, column reveal panel |
| Import plan | `.../studioCsvImportSummary.ts` | Groups files into report packages and reports per-file shape, surface, priority metrics, mapped metric count, unmapped headers, warnings |
| Column reveal | `src/services/analytics/masterTableColumnReveal.ts` | Decides which master columns can be filled from the current rows, and which an upload newly revealed |

Uploads are written into the shared CSV store (`channelyticsState.csvFiles`, mirrored to `researchLabState`), which is the same store the master data tables and Performance Hub read from. An upload therefore feeds the master tables immediately rather than living only inside this page.

Upload orchestration stays on the canonical path: `expandCsvAndZipFiles` expands a ZIP or file list, `buildCsvFilesWithTags` parses and tags each file, `getMasterRows(window, "hybrid", csvFiles)` produces the merged canonical rows, and `canonicalRowsToMasterTableRows` projects them into master table rows. The page performs no parsing or merging of its own.

### 6.1 What the workspace shows

1. **Organised packages.** One card per Studio export, with sibling files (table data, chart data, totals, retention) listed under the package they belong to, primary table data first.
2. **Per-file classification.** Detected tag, category, report shape, content surface (Shorts, long-form, mixed), window, row and column counts, mapped metric count, and any unmapped Studio columns.
3. **CSV-critical coverage.** Which of Stayed to watch, thumbnail CTR, impressions, and average percentage viewed the upload supplies, and in how many files.
4. **Merge result.** For each CSV-critical metric: the contract authority, how many rows took the API value, how many took the CSV value, how many are missing, and coverage percentage of the inspected row set.
5. **Column reveal.** Which master columns are fillable at the selected window, which of them this upload reveals, and which remain hidden. A CSV-only metric such as Stayed to watch appears here only once a Studio export supplies it.

### 6.2 Column reveal contract

`evaluateMasterColumnReveal` reads column identity from `MASTER_VIDEO_COLUMNS` in `src/services/performanceHubTableRegistry.ts` and checks each row for a renderable value against the column header, its aliases, its canonical metric key, and `__metricCells`. `0` counts as data; null, empty strings, `-`, `N/A`, and `==` do not. Identity columns (title, id, date, length, format) always stay visible. `diffMasterColumnReveal` reports the headers an import unlocked, which is how the UI can state that this upload revealed Stayed to watch rather than only that data exists.

Because the reveal is driven by row values rather than by a static column list, a statistic arriving later - an API sync adding impressions, or a CSV upload adding Stayed to watch - makes its column appear without any manual column configuration.

## 7. Code map

| Concern | Module |
| --- | --- |
| Studio CSV format model (columns, units, shapes, parsing) | `src/services/analytics/studio-csv/studioCsvSchema.ts` |
| Studio header → canonical metric cells, priority, coverage | `src/services/analytics/studio-csv/studioCsvMetricMapping.ts` |
| Merge provenance audit for CSV-critical metrics | `src/services/analytics/studio-csv/studioCsvMergeAudit.ts` |
| CSV detection, tagging, package assembly | `src/services/csvImportDetector.ts`, `csvPackageIngestion.ts`, `csvTaxonomy.ts` |
| CSV parsing primitives | `src/services/csvImportUtils.ts` |
| Metric registry, cells, canonical store | `src/services/analytics/DataStore.ts` |
| Read-path merge and arbitration | `src/services/analytics/Selectors.ts` |
| Master metric contracts | `src/services/masterTable/contracts.ts`, `src/services/masterTables.ts` |
| API report matrix and fetching | `src/services/youtube/analyticsReportMatrix.ts`, `youtubeAnalyticsFetcher.ts`, `analyticsMetricSanitizer.ts` |
| Server-side canonical sync | `src/services/canonicalSync/*` |
| Reporting API CSV canonical ingest | `src/services/analytics/reportingCsvIngest.ts` |
| Master column reveal | `src/services/analytics/masterTableColumnReveal.ts` |
| CSV import workspace (UI) | `src/features/capabilities/csv-document-analytics/StudioCsvImportWorkspace.tsx` |
| Import plan model (UI) | `src/features/capabilities/csv-document-analytics/studioCsvImportSummary.ts` |

## 8. Verification

```bash
npx vitest run src/services/analytics/studio-csv
npx vitest run src/services/analytics/masterTableColumnReveal.test.ts \
  src/features/capabilities/csv-document-analytics
npx vitest run src/services/analytics src/services/canonicalSync \
  src/services/__tests__/analyticsSelectors.masterVisibility.test.ts \
  src/services/__tests__/csvImportDetector.test.ts \
  src/features/vt-sync-local/adapters/manualImports.test.ts
```

The `studio-csv` suite pins the behaviours this document promises: sub-1% CTR survives as 0.42, `0:42` becomes 42 seconds, `Stayed to watch (%)` maps to `stw` with CSV authority, missing columns stay unavailable instead of zero, non-Studio CSVs fall back to generic inference, and the audit reports which source won each CSV-critical metric.

## 9. Known limits

1. **Percent assumption.** Studio CSVs are assumed to be percent-scaled. A third-party CSV that writes fractions for percent columns will be under-scaled; such files are not Studio exports and should route through their own adapter.
2. **Window mismatch.** A CSV covering a different range than the synced window is merged as-is; `analyticsWindow` is inferred from the filename, so a renamed export without a date hint lands in the lifetime window.
3. **Shorts detection is structural.** `Stayed to watch (%)` is the only CSV-side Shorts marker; a trimmed export without it falls back to duration and content-type evidence.
4. **Title-only matches.** Rows matched by title are marked `hybrid_partial` and must not be treated as exact.
5. **API precedence for CTR/impressions/AVP.** When both sources exist, master tables show the API value; the CSV value remains in the row's original data for comparison.
