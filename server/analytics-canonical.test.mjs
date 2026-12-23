// Task 18 — the canonical ingestion path.
//
// These tests are the contract: a batch without provenance is refused, a batch
// is stamped with freshness, a newer fetch cannot be overwritten by an older
// one, and a missing metric is reported as missing rather than as zero.

import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  CANONICAL_METRICS,
  buildCanonicalBatch,
  createCanonicalAnalyticsStore,
  isStale,
  summarizeBatch,
  validateIngestPayload,
} from "./analytics-canonical.mjs";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vt-analytics-canon-"));
test.after(() => fs.rmSync(dir, { recursive: true, force: true }));

const rows = [
  { date: "2026-12-01", views: 1200, watchTimeMinutes: 3400, impressions: 9000, likes: 40 },
  { date: "2026-12-02", views: 1500, watchTimeMinutes: 4100, impressions: 11000, likes: 55 },
];

const payload = (overrides = {}) => ({
  channelId: "UC_test",
  window: "last_28_days",
  source: "youtube_analytics_api",
  fetchedAt: "2026-12-09T06:00:00.000Z",
  rows,
  importer: "simple-analytics",
  ...overrides,
});

test("an ingest without provenance is refused", () => {
  assert.equal(validateIngestPayload({}).ok, false);
  const missingSource = validateIngestPayload(payload({ source: undefined }));
  assert.equal(missingSource.ok, false);
  assert.ok(missingSource.errors.some((message) => message.includes("source")));
  const badTime = validateIngestPayload(payload({ fetchedAt: "yesterday" }));
  assert.equal(badTime.ok, false);
  assert.ok(badTime.errors.some((message) => message.includes("fetchedAt")));
  const unknownSource = validateIngestPayload(payload({ source: "vibes" }));
  assert.equal(unknownSource.ok, false);
});

test("a valid ingest is stamped with fetch, ingest and stale-after times", () => {
  const batch = buildCanonicalBatch(payload(), { now: "2026-12-09T07:00:00.000Z" });
  assert.equal(batch.provenance.source, "youtube_analytics_api");
  assert.equal(batch.provenance.importer, "simple-analytics");
  assert.equal(batch.freshness.fetchedAt, "2026-12-09T06:00:00.000Z");
  assert.equal(batch.freshness.ingestedAt, "2026-12-09T07:00:00.000Z");
  assert.equal(batch.freshness.ageSeconds, 3600);
  assert.equal(batch.freshness.staleAfter, "2026-12-10T19:00:00.000Z");
  assert.equal(isStale(batch, Date.parse("2026-12-10T19:00:01.000Z")), true);
  assert.equal(isStale(batch, Date.parse("2026-12-09T12:00:00.000Z")), false);
});

test("metrics the batch did not report are listed and never zero-filled", () => {
  const batch = buildCanonicalBatch(payload());
  assert.ok(batch.missingMetrics.includes("revenue"));
  assert.ok(batch.missingMetrics.includes("subscribersGained"));
  assert.equal(batch.partial, true);
  assert.equal(batch.rows[0].revenue, undefined, "an absent metric must not appear as a number");
  const summary = summarizeBatch(batch);
  assert.equal(summary.totals.views, 2700);
  assert.equal(summary.totals.watchTimeMinutes, 7500);
  assert.equal("revenue" in summary.totals, false);
  assert.ok(summary.missingMetrics.includes("revenue"));
});

test("a batch reporting every metric is not marked partial", () => {
  const complete = payload({
    rows: [Object.fromEntries([["date", "2026-12-01"], ...CANONICAL_METRICS.map((metric) => [metric, 1])])],
  });
  const batch = buildCanonicalBatch(complete);
  assert.deepEqual(batch.missingMetrics, []);
  assert.equal(batch.partial, false);
});

test("the store refuses invalid payloads instead of writing them", () => {
  const store = createCanonicalAnalyticsStore({ dir });
  const result = store.ingest({ channelId: "UC_test" });
  assert.equal(result.ok, false);
  assert.equal(result.reason, "invalid_payload");
});

test("ingest then read returns the batch with freshness and provenance", () => {
  const store = createCanonicalAnalyticsStore({ dir });
  const written = store.ingest(payload());
  assert.equal(written.ok, true);

  const read = store.read({ channelId: "UC_test", window: "last_28_days", at: Date.parse("2026-12-09T12:00:00.000Z") });
  assert.equal(read.ok, true);
  assert.equal(read.rows.length, 2);
  assert.equal(read.freshness.stale, false);
  assert.equal(read.provenance.importer, "simple-analytics");
  assert.equal(read.partial, true);
  assert.equal(read.summary.totals.views, 2700);
});

test("reading a window that never arrived says so, with every metric missing", () => {
  const store = createCanonicalAnalyticsStore({ dir });
  const read = store.read({ channelId: "UC_test", window: "last_7_days" });
  assert.equal(read.ok, false);
  assert.equal(read.reason, "no_data");
  assert.deepEqual(read.missingMetrics, [...CANONICAL_METRICS]);
  assert.deepEqual(read.rows, []);
  assert.equal(read.freshness, null);
});

test("a stale batch is flagged on read rather than hidden", () => {
  const store = createCanonicalAnalyticsStore({ dir });
  const read = store.read({ channelId: "UC_test", window: "last_28_days", at: Date.parse("2026-12-20T00:00:00.000Z") });
  assert.equal(read.freshness.stale, true);
  assert.equal(read.rows.length, 2, "stale data is still returned, with its age attached");
});

test("replaying the same fetch is idempotent", () => {
  const store = createCanonicalAnalyticsStore({ dir });
  const first = store.ingest(payload());
  const second = store.ingest(payload());
  assert.equal(first.ok, true);
  assert.equal(second.ok, true);
  assert.equal(store.inventory({ channelId: "UC_test" }).length, 1);
});

test("an older fetch cannot overwrite a newer one", () => {
  const store = createCanonicalAnalyticsStore({ dir });
  store.ingest(payload({ fetchedAt: "2026-12-09T09:00:00.000Z" }));
  const older = store.ingest(payload({ fetchedAt: "2026-12-08T09:00:00.000Z" }));
  assert.equal(older.ok, false);
  assert.equal(older.reason, "older_than_incumbent");
  const read = store.read({ channelId: "UC_test", window: "last_28_days" });
  assert.equal(read.freshness.fetchedAt, "2026-12-09T09:00:00.000Z");
});

test("two sources for one window are kept separately and the newest read wins", () => {
  const store = createCanonicalAnalyticsStore({ dir });
  store.ingest(payload({ source: "csv_import", fetchedAt: "2026-12-09T08:00:00.000Z", importer: "csv" }));
  const read = store.read({ channelId: "UC_test", window: "last_28_days" });
  assert.equal(read.provenance.source, "youtube_analytics_api");
  const bySource = store.read({ channelId: "UC_test", window: "last_28_days", source: "csv_import" });
  assert.equal(bySource.provenance.importer, "csv");
  assert.equal(store.inventory({ channelId: "UC_test" }).length, 2);
});
