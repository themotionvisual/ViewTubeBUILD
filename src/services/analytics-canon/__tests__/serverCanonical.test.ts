import { describe, expect, it } from "vitest"
import { describeCanonicalCoverage, hasMetric, type CanonicalAnalyticsRead } from "../serverCanonical"

const base: CanonicalAnalyticsRead = {
  ok: true,
  rows: [{ date: "2026-12-01", views: 10 }],
  freshness: {
    fetchedAt: "2026-12-09T06:00:00.000Z",
    ingestedAt: "2026-12-09T07:00:00.000Z",
    staleAfter: "2026-12-10T19:00:00.000Z",
    ageSeconds: 3600,
    stale: false,
  },
  provenance: { source: "youtube_analytics_api", fetchedAt: "2026-12-09T06:00:00.000Z", ingestedAt: "2026-12-09T07:00:00.000Z", importer: "simple-analytics", note: null },
  missingMetrics: ["revenue"],
}

describe("canonical coverage copy", () => {
  it("names the metrics that were not reported", () => {
    expect(describeCanonicalCoverage(base)).toContain("Not reported: revenue.")
  })

  it("says when data is stale instead of presenting it as current", () => {
    const stale = { ...base, freshness: { ...base.freshness!, stale: true } }
    expect(describeCanonicalCoverage(stale)).toContain("stale")
  })

  it("says nothing arrived rather than reporting zeros", () => {
    const empty: CanonicalAnalyticsRead = { ok: false, reason: "no_data", rows: [], freshness: null, provenance: null, missingMetrics: ["views"] }
    expect(describeCanonicalCoverage(empty)).toBe("No analytics have arrived for this window yet.")
  })

  it("flags a CSV import as an import", () => {
    const csv = { ...base, provenance: { ...base.provenance!, source: "csv_import" } }
    expect(describeCanonicalCoverage(csv)).toContain("Imported from a CSV file.")
  })

  it("only allows a metric to render when it was reported", () => {
    expect(hasMetric(base, "views")).toBe(true)
    expect(hasMetric(base, "revenue")).toBe(false)
    expect(hasMetric({ ...base, ok: false }, "views")).toBe(false)
  })
})
