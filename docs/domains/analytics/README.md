# Analytics Domain

**Date:** 2026-12-30
**Status:** ACTIVE. Documentation index. Changes no runtime behavior.
**Parent authorities:** `docs/analytics/VIEWTUBE_ANALYTICS_VT_SYNC_MASTER_RESOURCE.md` (VT-SYNC datasets and analytics-canon boundary), `docs/domains/STUDIO_CONTROLS.md` (Studio design system).
**Registry ID:** DOC-DOMAIN-ANALYTICS-INDEX

## 1. Purpose

One index for how analytics numbers reach ViewTube: what the YouTube Analytics API returns, what a YouTube Studio CSV export contains, and how the two are merged into the master data tables without either source silently overwriting the other. This folder creates no second metric registry, no parallel analytics store, and no replacement sync path. Everything here documents the existing canonical pipeline.

## 2. Documents

| File | Class | Contents |
|---|---|---|
| `ANALYTICS_API_SYNC_AND_STUDIO_CSV_MERGE.md` | DOMAIN_AUTHORITY | API report families and video metric groups, canonical sync modules, YouTube Studio CSV format model, metric and dimension maps, per-metric merge precedence (STW, CTR, impressions, AVP first), master table contracts, the CSV import workspace and master column reveal contract, code map, verification, known limits |

## 3. Authority boundaries

1. **Metric vocabulary.** `METRIC_REGISTRY` in `src/services/analytics/DataStore.ts` is the only metric dictionary. API field names, Studio CSV headers, and UI labels are aliases resolved into it. No document or module may define a competing list.
2. **Merge law.** `METRIC_ARBITRATION_POLICY` in `src/services/analytics/Selectors.ts` decides which source wins a metric at read time; `MASTER_METRIC_CONTRACTS` in `src/services/masterTable/contracts.ts` decides which sources a master metric may accept. These two are the contract. Narrative documents describe them, they do not override them.
3. **CSV-only metrics.** `Stayed to watch (%)` (`stw`) has no Analytics API equivalent, so CSV import is the only path that can populate it. Any change that makes `stw` API-sourced breaks the contract.
4. **Percent scaling.** Studio CSV percent columns are already percent-scaled. A value such as `0.42%` must stay `0.42`, never become `42`.
5. **Columns follow data.** A master table column appears when rows can fill it. `masterTableColumnReveal` decides this from row values, so a statistic arriving from an API sync or a Studio CSV upload reveals its column without manual configuration.
6. **Provenance is mandatory.** Every merged value keeps its source (`api` | `csv_table` | `ga4` | `hybrid`), status, and for CSV the originating column, so a master table cell can always be traced back.

## 4. Related documents outside this folder

| Document | Relationship |
|---|---|
| `docs/analytics/VIEWTUBE_ANALYTICS_VT_SYNC_MASTER_RESOURCE.md` | Parent authority for VT-SYNC dataset and sync ownership |
| `docs/domains/STUDIO_CONTROLS.md` | Studio control design system governing analytics surfaces |
| `CSV_only_youtube_metrics_reference.md` | Metric vocabulary cross-reference (API name, CSV name, nickname) |
| `docs/DOCUMENTATION_GOVERNANCE.md` | Documentation classes, registry rules, audit expectations |
