import { describe, expect, it } from "vitest"
import type { CanonicalVideoRow, MetricCell } from "../DataStore"
import { buildActualMetricCell, emptyMetricCells } from "../DataStore"
import {
  buildStudioCsvMergeAudit,
  explainStudioCsvMetricAuthority,
  summarizeStudioCsvMergeCoverage,
} from "./studioCsvMergeAudit"

const row = (
  overrides: Partial<CanonicalVideoRow> & {
    metrics: Record<string, MetricCell>
  },
): CanonicalVideoRow =>
  ({
    id: "row-1",
    videoId: "vid12345678",
    title: "Sample",
    uploadDate: "2025-11-01",
    format: "shorts",
    durationSeconds: 45,
    sourceMode: "csv_table",
    ...overrides,
  }) as unknown as CanonicalVideoRow

describe("studioCsvMergeAudit", () => {
  it("reports which source actually supplied each CSV-critical metric", () => {
    const csvMetrics = emptyMetricCells("csv_table")
    csvMetrics.stw = buildActualMetricCell(48.37, "csv_table", { sourceField: "Stayed to watch (%)" })
    csvMetrics.impressions = buildActualMetricCell(12000, "csv_table")

    const apiMetrics = emptyMetricCells("api")
    apiMetrics.ctr = buildActualMetricCell(4.1, "api")
    apiMetrics.impressions = buildActualMetricCell(13000, "api")

    const audit = buildStudioCsvMergeAudit([
      row({
        id: "hybrid",
        sourceMode: "hybrid",
        coverageState: "hybrid_complete",
        apiPresent: true,
        csvPresent: true,
        metrics: { ...apiMetrics, ...csvMetrics, ctr: apiMetrics.ctr, impressions: apiMetrics.impressions },
      }),
      row({
        id: "csv-only",
        coverageState: "csv_only",
        metrics: csvMetrics,
      }),
    ])

    expect(audit.rowCount).toBe(2)
    expect(audit.hybridRowCount).toBe(1)
    expect(audit.csvRowCount).toBe(1)

    const byKey = new Map(audit.metrics.map((metric) => [metric.metricKey, metric]))
    expect(byKey.get("stw")?.csvCount).toBe(2)
    expect(byKey.get("stw")?.authority).toBe("csv")
    expect(byKey.get("ctr")?.apiCount).toBe(1)
    expect(byKey.get("ctr")?.authority).toBe("api")
    expect(byKey.get("impressions")?.apiCount).toBe(1)
    expect(byKey.get("impressions")?.csvCount).toBe(1)
    expect(byKey.get("impressions")?.authority).toBe("api")
  })

  it("lists the CSV-critical metrics first in priority order", () => {
    const metrics = emptyMetricCells("csv_table")
    metrics.stw = buildActualMetricCell(50, "csv_table")
    metrics.ctr = buildActualMetricCell(2.5, "csv_table")
    metrics.impressions = buildActualMetricCell(5000, "csv_table")
    metrics.avp = buildActualMetricCell(62, "csv_table")
    metrics.likes = buildActualMetricCell(10, "csv_table")

    const audit = buildStudioCsvMergeAudit([row({ metrics })])
    expect(audit.metrics.slice(0, 4).map((metric) => metric.metricKey)).toEqual([
      "stw",
      "ctr",
      "impressions",
      "avp",
    ])
    expect(audit.prioritizedMetrics.map((metric) => metric.metricKey)).toEqual([
      "stw",
      "ctr",
      "impressions",
      "avp",
    ])
  })

  it("summarises coverage and authority for import review", () => {
    const metrics = emptyMetricCells("csv_table")
    metrics.stw = buildActualMetricCell(41.2, "csv_table")
    metrics.impressions = buildActualMetricCell(900, "csv_table")

    const audit = buildStudioCsvMergeAudit([
      row({ id: "a", metrics }),
      row({ id: "b", metrics: emptyMetricCells("csv_table") }),
    ])
    const summary = summarizeStudioCsvMergeCoverage(audit)
    const stw = summary.find((entry) => entry.metricKey === "stw")
    expect(stw?.presentCount).toBe(1)
    expect(stw?.coveragePct).toBe(50)
    expect(stw?.authority).toBe("csv")

    const ctr = summary.find((entry) => entry.metricKey === "ctr")
    expect(ctr?.presentCount).toBe(0)
    expect(ctr?.authority).toBe("api")
  })

  it("explains the contract authority behind each metric", () => {
    expect(explainStudioCsvMetricAuthority("stw")).toEqual({ policy: "csv_only", authority: "csv" })
    expect(explainStudioCsvMetricAuthority("ctr")).toEqual({ policy: "api_first", authority: "api" })
    expect(explainStudioCsvMetricAuthority("avp")).toEqual({ policy: "api_first", authority: "api" })
    expect(explainStudioCsvMetricAuthority("impressions")).toEqual({
      policy: "api_first",
      authority: "api",
    })
  })
})
