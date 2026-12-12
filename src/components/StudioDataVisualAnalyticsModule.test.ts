import { describe, expect, it } from "vitest"
import type { CanonicalVideoRow } from "../services/analytics-canon"
import { buildStudioDataVisualRows, sumAvailableStudioDataMetric } from "./StudioDataVisualAnalyticsModule"
import { dataVisualModuleContract, isRegisteredDataVisualModuleId } from "./dataVisualModuleContract"

const row = (
  id: string,
  title: string,
  value: number | null,
): CanonicalVideoRow => ({
  id,
  videoId: id,
  title,
  uploadDate: "2026-01-01",
  format: "long",
  durationSeconds: 120,
  sourceMode: "api",
  metrics: {
    views: { value, status: value === null ? "unavailable" : "actual", source: "api", availability: value === null ? "unavailable" : "available", confidence: value === null ? "unavailable" : "raw_direct" },
  } as CanonicalVideoRow["metrics"],
})

describe("buildStudioDataVisualRows", () => {
  it("ranks available metric values descending and preserves video identity", () => {
    const result = buildStudioDataVisualRows(
      [row("a", "Alpha", 12), row("b", "Bravo", 30), row("c", "Charlie", 18)],
      "views",
    )

    expect(result).toEqual([
      { videoId: "b", label: "Bravo", value: 30 },
      { videoId: "c", label: "Charlie", value: 18 },
      { videoId: "a", label: "Alpha", value: 12 },
    ])
  })

  it("omits unavailable values rather than drawing them as zero", () => {
    const result = buildStudioDataVisualRows(
      [row("a", "Available", 4), row("b", "Unavailable", null)],
      "views",
    )

    expect(result).toEqual([{ videoId: "a", label: "Available", value: 4 }])
  })

  it("preserves real zero values instead of treating them as missing", () => {
    expect(buildStudioDataVisualRows([row("zero", "Zero views", 0)], "views")).toEqual([
      { videoId: "zero", label: "Zero views", value: 0 },
    ])
  })

  it("returns null for a metric with no available observations, but preserves a real zero sum", () => {
    expect(sumAvailableStudioDataMetric([row("missing", "Missing", null)], "views")).toBeNull()
    expect(sumAvailableStudioDataMetric([row("zero", "Zero", 0)], "views")).toBe(0)
    expect(sumAvailableStudioDataMetric([row("a", "A", 5), row("b", "B", 7)], "views")).toBe(12)
  })

  it("returns no invented marks when no rows have the selected metric", () => {
    expect(buildStudioDataVisualRows([row("a", "Missing", null)], "views")).toEqual([])
  })
})

describe("video performance canvas registration", () => {
  it("registers the module as a bounded spatial chart", () => {
    expect(isRegisteredDataVisualModuleId("video-performance")).toBe(true)
    expect(dataVisualModuleContract("video-performance")).toMatchObject({
      id: "video-performance",
      family: "spatial",
      canvasAspect: "16:9",
      density: "normal",
      overflow: "clip",
      densityProfile: { desktop: 20, landscape: 12, portrait: 8 },
      markInteraction: "field",
    })
  })
})
