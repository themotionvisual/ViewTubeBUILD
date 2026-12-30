import { describe, expect, it } from "vitest"
import type { CsvFileWithTag } from "../../../types"
import { summarizeStudioCsvFile, summarizeStudioCsvPackages } from "./studioCsvImportSummary"

const studioRow = {
  "Video ID": "abc123xyz00",
  "Video title": "A Short",
  Views: "12,400",
  Impressions: "98,200",
  "Impressions click-through rate (%)": "4.2%",
  "Stayed to watch (%)": "48.37%",
  "Average percentage viewed (%)": "62.5%",
  "Average view duration": "0:42",
}

const studioFile = (overrides: Partial<CsvFileWithTag> = {}): CsvFileWithTag =>
  ({
    id: "file-1",
    name: "Table data.csv",
    tag: "shorts",
    data: [studioRow],
    detectedCategory: "content_shorts",
    detectionConfidence: "high",
    packageId: "pkg-1",
    packageName: "Channel analytics · Past 90 days",
    packageMemberRole: "table_data",
    exportKind: "table_data",
    analyticsWindow: "90d",
    ...overrides,
  }) as CsvFileWithTag

describe("studioCsvImportSummary", () => {
  it("recognises a Studio table as video data with every CSV-critical metric", () => {
    const summary = summarizeStudioCsvFile(studioFile())

    expect(summary.studioShaped).toBe(true)
    expect(summary.shape).toBe("video_table")
    expect(summary.contentSurface).toBe("shorts")
    expect(summary.priority).toEqual({
      stw: true,
      ctr: true,
      impressions: true,
      avp: true,
    })
    expect(summary.mappedMetricCount).toBeGreaterThan(0)
    expect(summary.rowCount).toBe(1)
    expect(summary.isPrimaryTableData).toBe(true)
    expect(summary.windowLabel).toBe("90d")
  })

  it("flags a non-Studio CSV instead of force-fitting it", () => {
    const summary = summarizeStudioCsvFile(
      studioFile({
        id: "file-2",
        name: "random.csv",
        data: [{ Name: "a", Amount: "5" }],
        detectedCategory: undefined,
        packageId: undefined,
        packageMemberRole: undefined,
        exportKind: "unknown",
        analyticsWindow: undefined,
      }),
    )

    expect(summary.studioShaped).toBe(false)
    expect(summary.priority.stw).toBe(false)
    expect(summary.warnings.join(" ")).toContain("Not recognised as a YouTube Studio export")
  })

  it("groups sibling report files into one package with the primary table first", () => {
    const plan = summarizeStudioCsvPackages([
      studioFile({ id: "chart", name: "Chart data.csv", packageMemberRole: "chart_data", exportKind: "chart" }),
      studioFile({ id: "totals", name: "Totals.csv", packageMemberRole: "totals", exportKind: "totals" }),
      studioFile(),
      studioFile({ id: "loose", name: "extra.csv", packageId: undefined, packageName: undefined }),
    ])

    expect(plan.packageCount).toBe(2)
    expect(plan.fileCount).toBe(4)
    const channelPackage = plan.packages.find((pack) => pack.packageId === "pkg-1")
    expect(channelPackage?.files[0].id).toBe("file-1")
    expect(channelPackage?.primaryFileCount).toBe(1)
    expect(channelPackage?.priorityCoverage.stw).toBe(3)
    expect(plan.priorityCoverage.ctr).toBe(4)
    expect(plan.totalRows).toBe(4)
    expect(plan.warnings.some((warning) => warning.includes("Chart data.csv"))).toBe(true)
  })

  it("reports an empty upload without inventing coverage", () => {
    const plan = summarizeStudioCsvPackages([])
    expect(plan.packageCount).toBe(0)
    expect(plan.fileCount).toBe(0)
    expect(plan.priorityCoverage).toEqual({ stw: 0, ctr: 0, impressions: 0, avp: 0 })
  })
})
