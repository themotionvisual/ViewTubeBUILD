import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import type { CanonicalIntelligenceEvidenceBundle } from "../../services/analytics-canon"
import { BrainDatasetHealthExplorer, filterBrainDatasetHealthManifest } from "./BrainDatasetHealthExplorer"

const bundle = (overrides: Partial<CanonicalIntelligenceEvidenceBundle> = {}): CanonicalIntelligenceEvidenceBundle => ({
 version: "vt-intelligence-evidence-v1",
 snapshotId: "snapshot-channel-a-2026-12-22",
 channelId: "channel-a",
 channelName: "Channel A",
 capturedAt: "2026-12-22T12:00:00.000Z",
 selectedWindow: "28d",
 generatedAt: "2026-12-22T12:01:00.000Z",
 coverage: { total: 3, available: 1, partial: 1, stale: 0, failed: 1, unavailable: 0, represented: 3 },
 datasets: [
  {
   id: "videos",
   label: "Videos",
   description: "Video metadata and metrics",
   categoryIds: ["videos"],
   status: "available",
   rowCount: 12,
   updatedAt: "2026-12-22T11:30:00.000Z",
   sources: ["youtube_data_v3"],
   missingMetrics: [],
   columns: [{ key: "views", label: "Views", format: "number" }],
   evidenceRefs: ["snapshot-channel-a-2026-12-22:videos:1"],
   metrics: { views: { count: 12, sum: 1200, average: 100, minimum: 10, maximum: 250 } },
   sampleRows: [],
  },
  {
   id: "daily",
   label: "Daily Stats",
   description: "Daily analytics",
   categoryIds: ["time"],
   status: "partial",
   rowCount: 5,
   updatedAt: "2026-12-21T11:30:00.000Z",
   sources: ["youtube_analytics_v2"],
   missingMetrics: ["impressions", "watchTime"],
   columns: [],
   evidenceRefs: [],
   metrics: {},
   sampleRows: [],
  },
  {
   id: "revenue",
   label: "Revenue",
   description: "Revenue and ad types",
   categoryIds: ["revenue"],
   status: "failed",
   rowCount: 0,
   updatedAt: "2026-12-20T11:30:00.000Z",
   sources: ["youtube_analytics_v2"],
   missingMetrics: ["estimatedRevenue"],
   columns: [],
   evidenceRefs: [],
   metrics: {},
   sampleRows: [],
  },
 ],
 requestedSectionIds: [],
 omittedDatasetIds: [],
 contextText: "",
 ...overrides,
})

describe("BrainDatasetHealthExplorer", () => {
 it("filters by canonical status and searches metric, source and dataset metadata", () => {
  const datasets = bundle().datasets
  expect(filterBrainDatasetHealthManifest(datasets, "impressions", "all").map((dataset) => dataset.id)).toEqual(["daily"])
  expect(filterBrainDatasetHealthManifest(datasets, "", "failed").map((dataset) => dataset.id)).toEqual(["revenue"])
  expect(filterBrainDatasetHealthManifest(datasets, "not-present", "all")).toEqual([])
  expect(filterBrainDatasetHealthManifest(datasets, "snapshot-channel-a-2026-12-22:videos:1", "all")).toHaveLength(1)
  expect(filterBrainDatasetHealthManifest(datasets, "views", "all")).toHaveLength(1)
 })

 it("shows canonical snapshot identity, coverage and per-dataset health details", () => {
  const html = renderToStaticMarkup(<BrainDatasetHealthExplorer activeChannelId="channel-a" bundle={bundle()} />)
  expect(html).toContain("VT-SYNC DATASET HEALTH")
  expect(html).toContain("snapshot-channel-a-2026-12-22")
  expect(html).toContain("AVAILABLE")
  expect(html).toContain("PARTIAL")
  expect(html).toContain("FAILED")
  expect(html).toContain(">1</p>")
  expect(html).toContain("Videos")
  expect(html).toContain("Daily Stats")
  expect(html).toContain("impressions")
  expect(html).toContain("estimatedRevenue")
  expect(html).toContain("youtube_data_v3")
 })

 it("matches a channel handle only when authenticated channel ID and handle both agree", () => {
  const html = renderToStaticMarkup(<BrainDatasetHealthExplorer activeChannelId="@channel-a-handle" authenticatedChannel={{ channelId: "channel-a", channelHandle: "channel-a-handle" }} bundle={bundle()} />)
  expect(html).toContain("Daily Stats")
  const mismatch = renderToStaticMarkup(<BrainDatasetHealthExplorer activeChannelId="@other" authenticatedChannel={{ channelId: "channel-a", channelHandle: "channel-a-handle" }} bundle={bundle()} />)
  expect(mismatch).toContain("snapshot belongs to a different channel")
  expect(mismatch).not.toContain("Daily Stats")
 })

 it("fails closed when no active channel is selected", () => {
  const html = renderToStaticMarkup(<BrainDatasetHealthExplorer activeChannelId={null} bundle={bundle()} />)
  expect(html).toContain("Select an active Brain channel")
  expect(html).not.toContain("Daily Stats")
 })

 it("does not display a snapshot from a different channel", () => {
  const html = renderToStaticMarkup(<BrainDatasetHealthExplorer activeChannelId="channel-a" bundle={bundle({ channelId: "channel-b" })} />)
  expect(html).toContain("snapshot belongs to a different channel")
  expect(html).not.toContain("Daily Stats")
  expect(html).not.toContain("snapshot-channel-a-2026-12-22")
 })

 it("distinguishes no channel-bound snapshot from an unavailable dataset", () => {
  const html = renderToStaticMarkup(<BrainDatasetHealthExplorer activeChannelId="channel-a" bundle={bundle({ channelId: null })} />)
  expect(html).toContain("cannot verify its channel identity")
  expect(html).not.toContain("Daily Stats")
 })

 it("does not call an unavailable dataset a successful empty source read", () => {
  const failedDataset = bundle().datasets[2]
  const unavailableDataset = { ...failedDataset, status: "unavailable" as const, missingMetrics: [] }
  const unavailable = bundle({ datasets: [unavailableDataset] })
  const html = renderToStaticMarkup(<BrainDatasetHealthExplorer activeChannelId="channel-a" bundle={unavailable} />)
  expect(html).toContain("UNAVAILABLE")
  expect(html).toContain("zero visible rows")
  expect(html).not.toContain("successfully returned an empty result")
 })
})
