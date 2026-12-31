import { describe, expect, it } from "vitest"
import {
  buildStudioCsvMetricCellsOrNull,
  buildStudioCsvMetricCoverage,
  buildStudioCsvMetricMapping,
  getStudioCsvMetricPriority,
  summarizeStudioCsvPriorityCoverage,
} from "./studioCsvMetricMapping"

const studioShortsRow: Record<string, unknown> = {
  "Video title": "Shorts sample",
  "Video ID": "shorts12345A",
  Views: 15234,
  "Watch time (hours)": 87.5,
  "Average view duration": "0:42",
  "Average percentage viewed (%)": 55.5,
  Impressions: 1234567,
  "Impressions click-through rate (%)": 0.42,
  "Stayed to watch (%)": 48.37,
  "Engaged views": 9012,
}

describe("studioCsvMetricMapping", () => {
  it("keeps percent columns percent-scaled, including sub-1% CTR", () => {
    const mapping = buildStudioCsvMetricMapping(studioShortsRow)
    expect(mapping.metrics.ctr.value).toBe(0.42)
    expect(mapping.metrics.ctr.source).toBe("csv_table")
    expect(mapping.metrics.ctr.status).toBe("actual")
    expect(mapping.metrics.ctr.sourceField).toBe("Impressions click-through rate (%)")
  })

  it("maps the stayed-to-watch metric that only exists in Studio exports", () => {
    const mapping = buildStudioCsvMetricMapping(studioShortsRow)
    expect(mapping.metrics.stw.value).toBe(48.37)
    expect(mapping.metrics.stw.status).toBe("actual")
    expect(mapping.metrics.stw.confidence).toBe("raw_direct")
  })

  it("maps impressions and average percentage viewed into canonical cells", () => {
    const mapping = buildStudioCsvMetricMapping(studioShortsRow)
    expect(mapping.metrics.impressions.value).toBe(1234567)
    expect(mapping.metrics.avp.value).toBe(55.5)
    expect(mapping.metrics.views.value).toBe(15234)
    expect(mapping.metrics.watchHours.value).toBe(87.5)
    expect(mapping.metrics.engagedViews.value).toBe(9012)
  })

  it("converts clock-style average view duration to seconds", () => {
    const mapping = buildStudioCsvMetricMapping(studioShortsRow)
    expect(mapping.metrics.avdSeconds.value).toBe(42)
  })

  it("orders CSV-critical metrics first in the evidence trail", () => {
    const mapping = buildStudioCsvMetricMapping(studioShortsRow)
    expect(mapping.evidence.slice(0, 4).map((entry) => entry.metricKey)).toEqual([
      "stw",
      "ctr",
      "impressions",
      "avp",
    ])
    expect(getStudioCsvMetricPriority("stw")).toBeLessThan(getStudioCsvMetricPriority("likes"))
  })

  it("records missing metric columns as unavailable rather than zero", () => {
    const mapping = buildStudioCsvMetricMapping({
      "Video ID": "shorts99999X",
      Views: 10,
      "Stayed to watch (%)": "-",
    })
    expect(mapping.metrics.stw.status).toBe("unavailable")
    expect(mapping.metrics.stw.value).toBeNull()
    expect(mapping.metrics.likes.status).toBe("unavailable")
  })

  it("reports priority coverage for the CSV-critical metric set", () => {
    const mapping = buildStudioCsvMetricMapping(studioShortsRow)
    const coverage = buildStudioCsvMetricCoverage(mapping)
    const top = coverage.slice(0, 4).map((row) => row.metricKey)
    expect(top).toEqual(["stw", "ctr", "impressions", "avp"])
    expect(coverage.every((row) => row.present)).toBe(true)

    const summary = summarizeStudioCsvPriorityCoverage([
      { metrics: mapping.metrics } as never,
    ])
    expect(summary).toEqual({ stw: 1, ctr: 1, impressions: 1, avp: 1 })
  })

  it("falls back to null for CSVs that are not YouTube Studio exports", () => {
    expect(buildStudioCsvMetricCellsOrNull({ sessionSource: "google", sessions: 12 })).toBeNull()
    expect(
      buildStudioCsvMetricCellsOrNull({ "# Date range": "Nov 1 - Nov 30" }),
    ).toBeNull()
  })

  it("handles Studio rows that carry thousand separators", () => {
    const cells = buildStudioCsvMetricCellsOrNull({
      "Video ID": "vid12345678",
      Impressions: "2,048,000",
      "Impressions click-through rate (%)": "1.25%",
    })
    expect(cells?.impressions.value).toBe(2048000)
    expect(cells?.ctr.value).toBe(1.25)
  })
})
