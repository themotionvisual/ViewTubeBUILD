// Task 18 — one canonical analytics ingestion path.
//
// Before this module, analytics arrived wherever it arrived: a sync bundle wrote
// to IndexedDB, a CSV import wrote elsewhere, and each reader joined them at
// render time. That made two questions unanswerable — "how old is this number?"
// and "is this zero because it is zero, or because nothing arrived?".
//
// This module is the server-side answer:
//
//   * an ingest accepts a batch only with provenance (where it came from, when
//     it was fetched) and stamps it with an ingest time and a stale-after time;
//   * a read returns the batch plus its freshness and the list of metrics the
//     batch did not contain, so a consumer can say "not reported" instead of
//     drawing a zero;
//   * ingestion is idempotent per (channel, window, source, fetchedAt) so a
//     retry replaces rather than duplicates.

import fs from "node:fs";
import path from "node:path";

/** The metric set the dashboard and Brain read. Anything else is passed through. */
export const CANONICAL_METRICS = Object.freeze([
  "views",
  "watchTimeMinutes",
  "impressions",
  "impressionsClickThroughRate",
  "subscribersGained",
  "subscribersLost",
  "likes",
  "comments",
  "shares",
  "revenue",
]);

export const INGEST_SOURCES = Object.freeze(["youtube_analytics_api", "vt_sync_bundle", "csv_import", "manual"]);

/** A batch older than this is reported as stale rather than silently trusted. */
export const DEFAULT_STALE_AFTER_MS = 36 * 60 * 60 * 1000;

const nowIso = () => new Date().toISOString();

const isIsoDate = (value) => typeof value === "string" && Number.isFinite(Date.parse(value));

const toNumber = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

/**
 * Validates an ingest before anything is written. A batch without provenance is
 * rejected, not defaulted: an unattributed number is worse than no number.
 */
export const validateIngestPayload = (payload) => {
  const errors = [];
  const body = payload && typeof payload === "object" ? payload : {};

  if (!String(body.channelId ?? "").trim()) errors.push("channelId is required");
  if (!String(body.window ?? "").trim()) errors.push("window is required");
  if (!INGEST_SOURCES.includes(String(body.source ?? ""))) {
    errors.push(`source must be one of ${INGEST_SOURCES.join(", ")}`);
  }
  if (!isIsoDate(body.fetchedAt)) errors.push("fetchedAt must be an ISO timestamp");
  if (body.rows !== undefined && !Array.isArray(body.rows)) errors.push("rows must be an array");
  if (!Array.isArray(body.rows) || body.rows.length === 0) errors.push("rows must contain at least one row");

  for (const [index, row] of (Array.isArray(body.rows) ? body.rows : []).entries()) {
    if (!row || typeof row !== "object") errors.push(`row ${index} is not an object`);
    else if (!String(row.date ?? "").trim()) errors.push(`row ${index} is missing a date`);
    else if (!Number.isFinite(Date.parse(row.date))) errors.push(`row ${index} has an unparseable date`);
  }

  return { ok: errors.length === 0, errors };
};

/**
 * Normalises a validated batch into its stored shape. Missing metrics stay
 * missing: they are recorded as null and listed, never coerced to 0.
 */
export const buildCanonicalBatch = (payload, { now = nowIso(), staleAfterMs = DEFAULT_STALE_AFTER_MS } = {}) => {
  const rows = payload.rows.map((row) => {
    const metrics = {};
    for (const [key, value] of Object.entries(row)) {
      if (key === "date") continue;
      if (key === "videoId" || key === "title") {
        metrics[key] = value ?? null;
        continue;
      }
      metrics[key] = toNumber(value);
    }
    return { date: row.date, ...metrics };
  });

  const reported = new Set();
  for (const row of rows) {
    for (const [key, value] of Object.entries(row)) {
      if (key !== "date" && value !== null && value !== undefined) reported.add(key);
    }
  }
  const missingMetrics = CANONICAL_METRICS.filter((metric) => !reported.has(metric));

  const ingestedAt = now;
  const fetchedAt = payload.fetchedAt;

  return {
    id: `${payload.channelId}:${payload.window}:${payload.source}:${fetchedAt}`,
    channelId: String(payload.channelId),
    window: String(payload.window),
    source: String(payload.source),
    // Where the numbers came from, in enough detail to answer a support question.
    provenance: {
      source: String(payload.source),
      fetchedAt,
      ingestedAt,
      importer: String(payload.importer ?? "unknown"),
      note: payload.note ? String(payload.note) : null,
    },
    freshness: {
      fetchedAt,
      ingestedAt,
      staleAfter: new Date(Date.parse(ingestedAt) + staleAfterMs).toISOString(),
      ageSeconds: Math.max(0, Math.round((Date.parse(ingestedAt) - Date.parse(fetchedAt)) / 1000)),
    },
    rows,
    missingMetrics,
    // An import that covers a subset of metrics is partial, and says so.
    partial: missingMetrics.length > 0,
  };
};

export const isStale = (batch, at = Date.now()) => {
  const staleAfter = Date.parse(batch?.freshness?.staleAfter ?? "");
  return Number.isFinite(staleAfter) ? at >= staleAfter : true;
};

/** Canonical totals. Missing metrics are omitted from the object, not zeroed. */
export const summarizeBatch = (batch) => {
  if (!batch) return { totals: {}, missingMetrics: CANONICAL_METRICS, rows: 0 };
  const totals = {};
  for (const metric of CANONICAL_METRICS) {
    if (batch.missingMetrics?.includes(metric)) continue;
    let total = 0;
    let sawValue = false;
    for (const row of batch.rows) {
      const value = row[metric];
      if (typeof value === "number" && Number.isFinite(value)) {
        total += value;
        sawValue = true;
      }
    }
    if (sawValue) totals[metric] = total;
  }
  return { totals, missingMetrics: batch.missingMetrics ?? [], rows: batch.rows.length };
};

/**
 * File-backed store. One JSON document, keyed by channel, holding the newest
 * batch per (window, source). Ingestion is idempotent: the same
 * (channel, window, source, fetchedAt) replaces the previous copy.
 */
export const createCanonicalAnalyticsStore = ({ dir } = {}) => {
  const root = dir || process.env.ACCOUNT_STORE_DIR || path.join(process.cwd(), ".viewtube-data");
  const file = path.join(root, "analytics-canonical.json");

  const load = () => {
    try {
      return JSON.parse(fs.readFileSync(file, "utf8"));
    } catch {
      return { version: 1, channels: {} };
    }
  };

  const save = (db) => {
    fs.mkdirSync(root, { recursive: true });
    fs.writeFileSync(file, JSON.stringify(db, null, 2));
  };

  return {
    file,
    ingest(payload, options = {}) {
      const validation = validateIngestPayload(payload);
      if (!validation.ok) return { ok: false, reason: "invalid_payload", errors: validation.errors };

      const batch = buildCanonicalBatch(payload, options);
      const db = load();
      const channel = (db.channels[batch.channelId] ||= { windows: {} });
      const slot = (channel.windows[batch.window] ||= {});
      const existing = slot[batch.source];

      // Replaying an older fetch must not overwrite a newer one.
      if (existing && Date.parse(existing.freshness.fetchedAt) > Date.parse(batch.freshness.fetchedAt)) {
        return { ok: false, reason: "older_than_incumbent", incumbentFetchedAt: existing.freshness.fetchedAt };
      }

      slot[batch.source] = batch;
      save(db);
      return { ok: true, batch };
    },

    read({ channelId, window: windowKey, source = null, at = Date.now() } = {}) {
      const db = load();
      const slot = db.channels?.[channelId]?.windows?.[windowKey];
      if (!slot) {
        return {
          ok: false,
          reason: "no_data",
          channelId,
          window: windowKey,
          // The whole point: nothing arrived, so say that instead of zero.
          missingMetrics: [...CANONICAL_METRICS],
          rows: [],
          freshness: null,
          provenance: null,
        };
      }
      const batch = source ? slot[source] : Object.values(slot).sort((a, b) => Date.parse(b.freshness.fetchedAt) - Date.parse(a.freshness.fetchedAt))[0];
      if (!batch) return { ok: false, reason: "no_data", channelId, window: windowKey, missingMetrics: [...CANONICAL_METRICS], rows: [], freshness: null, provenance: null };

      return {
        ok: true,
        batch,
        rows: batch.rows,
        freshness: { ...batch.freshness, stale: isStale(batch, at) },
        provenance: batch.provenance,
        missingMetrics: batch.missingMetrics,
        partial: batch.partial,
        summary: summarizeBatch(batch),
      };
    },

    /** Every batch a channel holds, for an admin view or a coverage report. */
    inventory({ channelId } = {}) {
      const db = load();
      const channel = db.channels?.[channelId];
      if (!channel) return [];
      return Object.entries(channel.windows).flatMap(([windowKey, sources]) =>
        Object.values(sources).map((batch) => ({
          window: windowKey,
          source: batch.source,
          fetchedAt: batch.freshness.fetchedAt,
          ingestedAt: batch.freshness.ingestedAt,
          rows: batch.rows.length,
          missingMetrics: batch.missingMetrics,
        })),
      );
    },
  };
};
