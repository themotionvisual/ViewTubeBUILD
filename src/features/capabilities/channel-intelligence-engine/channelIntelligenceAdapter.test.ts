/**
 * Tests for the canonical-analytics adapter behind the Channel Intelligence Engine.
 * Run: vitest run src/features/capabilities/channel-intelligence-engine/channelIntelligenceAdapter.test.ts
 */
import { afterEach, describe, expect, it, vi } from "vitest"

import type {
  CanonicalIntelligenceEvidenceBundle,
  CanonicalVideoRow,
} from "../../../services/analytics-canon"
import type { BrainEvidenceQualityReport } from "../../../services/brain/BrainEvidenceQuality"
import {
  clearCapabilityAdapter,
  loadChannelIntelligence,
} from "../shared/capabilityAdapter"
import {
  createChannelIntelligenceAnalyticsAdapter,
  registerChannelIntelligenceAnalyticsAdapter,
  toBrainEvidenceQualityView,
} from "./channelIntelligenceAdapter"

const bundle = (
  overrides: Partial<CanonicalIntelligenceEvidenceBundle> = {},
): CanonicalIntelligenceEvidenceBundle => ({
  version: "vt-intelligence-evidence-v1",
  snapshotId: "snap_1",
  channelId: "UC_test",
  channelName: "Test Channel",
  capturedAt: "2026-01-04T00:00:00.000Z",
  selectedWindow: "28d",
  generatedAt: "2026-01-04T00:00:00.000Z",
  coverage: {
    total: 1,
    available: 1,
    partial: 0,
    stale: 0,
    failed: 0,
    unavailable: 0,
    represented: 1,
  },
  datasets: [],
  requestedSectionIds: ["executive-summary"],
  omittedDatasetIds: [],
  contextText: "",
  ...overrides,
})

const row = (
  videoId: string,
  views: number | null,
  uploadDate: string,
  title = `Video ${videoId}`,
): CanonicalVideoRow => ({
  id: videoId,
  videoId,
  title,
  uploadDate,
  format: "long",
  durationSeconds: 60,
  sourceMode: "api",
  metrics: {
    views: {
      value: views,
      status: views === null ? "missing" : "available",
      source: "api",
      availability: views === null ? "missing" : "available",
      confidence: "high",
    },
  } as unknown as CanonicalVideoRow["metrics"],
})

const report = (
  overrides: Partial<BrainEvidenceQualityReport> = {},
): BrainEvidenceQualityReport => ({
  version: "vt-brain-evidence-quality-v1",
  generatedAt: "2026-01-04T00:00:00.000Z",
  sourceSnapshotId: "snap_1",
  channelId: "UC_test",
  selectedWindow: "28d",
  requestedSectionIds: ["executive-summary"],
  evaluatedDatasetIds: ["videos"],
  scopeMatch: "exact",
  confidence: "high",
  coverageRatio: 1,
  evidenceReferenceCount: 3,
  datasets: [],
  freshness: { staleDatasetIds: [], newestDatasetAt: null },
  missingness: {
    unavailableDatasetIds: [],
    failedDatasetIds: [],
    partialDatasetIds: [],
    omittedDatasetIds: [],
  },
  limitations: [],
  ...overrides,
})

const signal = () => new AbortController().signal

afterEach(() => {
  clearCapabilityAdapter("channel-intelligence-engine")
})

describe("channel intelligence canonical adapter", () => {
  it("maps canonical bundle identity and video rows, preserving null views", async () => {
    const buildQuality = vi.fn(() => report())
    const adapter = createChannelIntelligenceAnalyticsAdapter({
      getEvidence: () => bundle(),
      getVideoRows: () => [
        row("v1", 100, "2026-01-02T00:00:00.000Z"),
        row("v2", null, "2026-01-03T00:00:00.000Z"),
        row("v3", 0, "2026-01-01T00:00:00.000Z"),
      ],
      buildQuality,
    })

    const result = await adapter({ channelId: null, signal: signal() })

    expect(result.snapshot.channel).toEqual({ channelId: "UC_test", label: "Test Channel" })
    expect(result.snapshot.evidencePack.packId).toBe("snap_1")
    expect(result.snapshot.evidencePack.videos.map((video) => video.videoId)).toEqual([
      "v2",
      "v1",
      "v3",
    ])
    expect(result.snapshot.evidencePack.videos.map((video) => video.views)).toEqual([null, 100, 0])
    expect(result.snapshot.inferredProfile).toEqual({
      niche: null,
      contentPillars: [],
      videoCount: 3,
      topEvidenceVideos: [],
    })
    expect(result.snapshot.evidencePack.missingInputs).toEqual([])
    expect(buildQuality).toHaveBeenCalledWith(expect.objectContaining({ snapshotId: "snap_1" }), {
      expectedChannelId: undefined,
    })
    expect(result.evidenceQuality).toMatchObject({
      confidence: "high",
      scopeMatch: "exact",
      coverageRatio: 1,
    })
  })

  it("strips lifetime views instead of presenting them as the selected window", async () => {
    const getVideoRows = vi.fn((window: string) =>
      window === "lifetime"
        ? [row("v1", 5000, "2026-01-02T00:00:00.000Z"), row("v2", 700, "2026-01-01T00:00:00.000Z")]
        : [],
    )
    const adapter = createChannelIntelligenceAnalyticsAdapter({
      getEvidence: () => bundle({ selectedWindow: "28d" }),
      getVideoRows,
      buildQuality: () => report(),
    })

    const result = await adapter({ channelId: null, signal: signal() })

    expect(getVideoRows.mock.calls.map(([window]) => window)).toEqual(["28d", "lifetime"])
    expect(result.snapshot.evidencePack.videos).toHaveLength(2)
    expect(result.snapshot.evidencePack.videos.map((video) => video.views)).toEqual([null, null])
    expect(result.snapshot.inferredProfile.videoCount).toBe(2)
    expect(result.snapshot.evidencePack.missingInputs).toEqual(["windowed per-video views"])
  })

  it("returns an honest empty snapshot when canon has no videos", async () => {
    const adapter = createChannelIntelligenceAnalyticsAdapter({
      getEvidence: () => bundle({ channelId: null, channelName: null }),
      getVideoRows: () => [],
      buildQuality: () =>
        report({
          channelId: null,
          scopeMatch: "unscoped",
          confidence: "insufficient",
          coverageRatio: 0,
        }),
    })

    const result = await adapter({ channelId: null, signal: signal() })

    expect(result.snapshot.channel).toEqual({ channelId: null, label: "Unknown channel" })
    expect(result.snapshot.evidencePack.videos).toEqual([])
    expect(result.snapshot.inferredProfile.videoCount).toBeNull()
    expect(result.snapshot.evidencePack.missingInputs).toEqual(["synced video inventory"])
    expect(result.evidenceQuality).toMatchObject({ confidence: "low", scopeMatch: "none" })
  })

  it("forwards a requested channel and reports the scope gap without relabelling evidence", async () => {
    const buildQuality = vi.fn(() =>
      report({
        scopeMatch: "mismatch",
        confidence: "insufficient",
        limitations: ["Canonical evidence belongs to a different channel than the active Brain task."],
      }),
    )
    const adapter = createChannelIntelligenceAnalyticsAdapter({
      getEvidence: () => bundle(),
      getVideoRows: () => [row("v1", 10, "2026-01-02T00:00:00.000Z")],
      buildQuality,
    })

    const result = await adapter({ channelId: "UC_other", signal: signal() })

    expect(buildQuality).toHaveBeenCalledWith(expect.anything(), { expectedChannelId: "UC_other" })
    expect(result.snapshot.channel.channelId).toBe("UC_test")
    expect(result.evidenceQuality).toMatchObject({
      confidence: "low",
      scopeMatch: "none",
      limitations: ["Canonical evidence belongs to a different channel than the active Brain task."],
    })
  })

  it("honours an already-aborted signal without touching canonical reads", async () => {
    const getEvidence = vi.fn(() => bundle())
    const adapter = createChannelIntelligenceAnalyticsAdapter({
      getEvidence,
      getVideoRows: () => [],
      buildQuality: () => report(),
    })
    const controller = new AbortController()
    controller.abort()

    await expect(adapter({ channelId: null, signal: controller.signal })).rejects.toMatchObject({
      name: "AbortError",
    })
    expect(getEvidence).not.toHaveBeenCalled()
  })

  it("registration makes the capability boundary load from the injected canonical source", async () => {
    registerChannelIntelligenceAnalyticsAdapter({
      getEvidence: () => bundle({ channelId: "UC_registered", channelName: "Registered" }),
      getVideoRows: () => [row("v1", 42, "2026-01-02T00:00:00.000Z")],
      buildQuality: () => report(),
    })

    const source = await loadChannelIntelligence({ channelId: null, signal: signal() })

    expect(source.snapshot.channel).toEqual({ channelId: "UC_registered", label: "Registered" })
    expect(source.snapshot.evidencePack.videos).toHaveLength(1)
  })
})

describe("toBrainEvidenceQualityView", () => {
  it("fails insufficient confidence closed to low and keeps report limitations", () => {
    const view = toBrainEvidenceQualityView(
      report({
        confidence: "insufficient",
        scopeMatch: "unscoped",
        missingness: {
          unavailableDatasetIds: ["audience_demo"],
          failedDatasetIds: ["retention"],
          partialDatasetIds: ["ctr"],
          omittedDatasetIds: ["ignored_by_view"],
        },
        freshness: { staleDatasetIds: ["subs_daily"], newestDatasetAt: "2026-01-01" },
        limitations: ["Canonical evidence could not be matched to a concrete active channel."],
      }),
    )

    expect(view).toEqual({
      confidence: "low",
      coverageRatio: 1,
      scopeMatch: "none",
      evidenceReferenceCount: 3,
      missingness: {
        unavailableDatasetIds: ["audience_demo"],
        failedDatasetIds: ["retention"],
        partialDatasetIds: ["ctr"],
      },
      freshness: { staleDatasetIds: ["subs_daily"] },
      limitations: ["Canonical evidence could not be matched to a concrete active channel."],
    })
  })
})
