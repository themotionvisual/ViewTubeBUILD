// @vitest-environment jsdom

import { beforeEach, describe, expect, it } from "vitest"
import {
  appendContentBuildEvent,
  bindYouTubeVideo,
  createContentBuild,
  recordContentBuildMetadataChange,
  resetContentBuildRepositoryForTests,
} from "./asset-engine/ContentBuildRepository"
import { listMetadataHistory } from "./metadataHistory"
import {
  buildPublisherPostPublishLearning,
  linkPublisherMetadataVersionsToAnalyticsWindows,
} from "./publisherPostPublishLearning"
import type { CanonicalVideoRow } from "./analytics-canon"

const metric = (value: number) => ({
  value,
  status: "actual" as const,
  source: "api" as const,
  availability: "available" as const,
  confidence: "raw_direct" as const,
})

const row = (): CanonicalVideoRow => ({
  id: "youtube-learn-1",
  videoId: "youtube-learn-1",
  title: "Published title",
  uploadDate: "2026-12-01",
  format: "long",
  durationSeconds: 600,
  sourceMode: "api",
  metrics: {
    views: metric(1200),
    watchHours: metric(40),
    likes: metric(10),
    dislikes: metric(0),
    comments: metric(3),
    shares: metric(1),
    saves: metric(0),
    subscribersGained: metric(2),
    subscribersLost: metric(0),
    subscribersNet: metric(2),
    impressions: metric(8000),
    revenue: metric(0),
    cpm: metric(0),
    rpm: metric(0),
    ctr: metric(4.8),
  } as CanonicalVideoRow["metrics"],
})

describe("Publisher post-publication learning", () => {
  beforeEach(() => {
    localStorage.clear()
    resetContentBuildRepositoryForTests()
    createContentBuild({
      id: "cb-learning",
      legacyProjectId: "project-learning",
      channelId: "channel-learning",
    })
  })

  it("labels measured values, associations, and hypotheses without causal overclaims", () => {
    bindYouTubeVideo({
      contentBuildId: "cb-learning",
      videoId: "youtube-learn-1",
      channelId: "channel-learning",
      status: "published",
      publishedAt: "2026-12-01T00:00:00.000Z",
    })
    recordContentBuildMetadataChange({
      contentBuildId: "cb-learning",
      metadataVersionId: "mv-title-1",
      operationId: "op-title-1",
      operation: "edit",
      actorType: "creator",
      sourceToolId: "video-publisher",
      publishedVideoId: "youtube-learn-1",
      fields: [{ field: "title", before: "Old title", after: "New title" }],
      occurredAt: "2026-12-02T00:00:00.000Z",
    })
    appendContentBuildEvent({
      contentBuildId: "cb-learning",
      eventType: "analytics.checkpoint",
      entityType: "analytics-checkpoint",
      entityId: "checkpoint-7d",
      actorType: "analytics",
      timestamp: "2026-12-09T00:00:00.000Z",
      metadata: { checkpointId: "7d", checkpointAt: Date.parse("2026-12-09T00:00:00.000Z"), videoId: "youtube-learn-1" },
    })

    const view = buildPublisherPostPublishLearning({
      contentBuildId: "cb-learning",
      channelId: "channel-learning",
      projectId: "project-learning",
      selectedWindow: "7d",
      canonicalRows: [row()],
    })

    expect(view.published).toBe(true)
    expect(view.findings.some(finding => finding.label === "MEASURED" && finding.statement.includes("views 1200"))).toBe(true)
    expect(view.findings.some(finding => finding.layer === "observed" && finding.statement.includes("Metadata change logged"))).toBe(true)
    expect(view.findings.some(finding => finding.layer === "associated" && finding.statement.includes("time association"))).toBe(true)
    expect(view.findings.some(finding => finding.layer === "hypothesized" && finding.statement.includes("hypothesis"))).toBe(true)
    expect(view.findings.every(finding => !/\bcaused\b/i.test(finding.statement))).toBe(true)
    expect(view.findings.every(finding => finding.layer !== "concluded")).toBe(true)
    expect(view.note).toContain("not causal conclusions")
  })

  it("links metadata versions to analytics checkpoints as references only", () => {
    bindYouTubeVideo({
      contentBuildId: "cb-learning",
      videoId: "youtube-learn-1",
      channelId: "channel-learning",
      status: "published",
    })
    recordContentBuildMetadataChange({
      contentBuildId: "cb-learning",
      metadataVersionId: "mv-package-1",
      operationId: "op-package-1",
      operation: "publish",
      publishedVideoId: "youtube-learn-1",
      fields: [
        { field: "title", before: null, after: "Published title" },
        { field: "description", before: null, after: "Published description" },
      ],
      occurredAt: "2026-12-01T00:00:00.000Z",
    })
    appendContentBuildEvent({
      contentBuildId: "cb-learning",
      eventType: "analytics.checkpoint",
      entityType: "analytics-checkpoint",
      entityId: "checkpoint-28d",
      actorType: "analytics",
      timestamp: "2026-12-29T00:00:00.000Z",
      metadata: { checkpointId: "28d", checkpointAt: Date.parse("2026-12-29T00:00:00.000Z") },
    })

    expect(linkPublisherMetadataVersionsToAnalyticsWindows({ contentBuildId: "cb-learning", projectId: "project-learning" })).toBe(1)
    expect(linkPublisherMetadataVersionsToAnalyticsWindows({ contentBuildId: "cb-learning", projectId: "project-learning" })).toBe(0)

    const association = listMetadataHistory("cb-learning").find(event => event.entityType === "metadata-outcome-observation")
    expect(association?.metadata).toEqual(expect.objectContaining({
      analyticsSource: "analytics-canon",
      causality: "unknown",
      videoId: "youtube-learn-1",
    }))
    expect(String((association?.metadata as Record<string, unknown>)?.note || "")).toContain("references and interpretation only")
  })
})
