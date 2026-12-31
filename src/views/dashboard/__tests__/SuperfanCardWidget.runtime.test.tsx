// @vitest-environment jsdom
import "fake-indexeddb/auto"
import React, { act } from "react"
import { createRoot } from "react-dom/client"
import { afterEach, describe, expect, it, vi } from "vitest"
import { fallbackContext } from "../../../context/GlobalDataContextTypes"
import { saveChannelEvidencePacketDB } from "../../../services/brain/Persistence"
import { DASHBOARD_WIDGET_BY_ID } from "../WidgetRegistry"
import { SuperfanCardWidget } from "../widgets/SuperfanCardWidget"
import type { DashboardData } from "../useDashboardData"

vi.mock("../useVideoComments", () => ({
  useVideoComments: () => ({ comments: [], loading: false }),
}))

const widget = DASHBOARD_WIDGET_BY_ID["superfan-card"]

const dashboardData = (channelId: string): DashboardData => ({
  ...fallbackContext,
  authState: { ...fallbackContext.authState, channelId, channelName: "History Workshop" },
  brain: { ...fallbackContext.brain },
  recentUploads: [],
  canonicalRows: [],
} as unknown as DashboardData)

describe("SuperfanCardWidget persisted audience evidence", () => {
  afterEach(() => {
    document.body.innerHTML = ""
  })

  class ResizeObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
  }

  it("ranks advocates from the persisted audience-evidence packet", async () => {
    const channelId = `superfan-${Date.now()}`
    await saveChannelEvidencePacketDB({
      id: `packet-${channelId}`,
      runId: `run-${channelId}`,
      channelId,
      createdAt: new Date().toISOString(),
      sourceCounts: {
        videos: 2,
        shorts: 0,
        longForm: 2,
        tags: 0,
        descriptions: 0,
        thumbnails: 0,
        comments: 2,
        transcripts: 0,
        mediaAnalyses: 0,
      },
      skippedInputs: [],
      evidence: [],
      audienceEvidence: {
        id: `audience-${channelId}`,
        channelId,
        createdAt: new Date().toISOString(),
        targets: [],
        comments: [
          {
            id: "c1",
            videoId: "video-a",
            author: "Alder Fan",
            text: "The cavalry breakdown was excellent.",
            likeCount: 4,
            publishedAt: "2026-12-01T00:00:00.000Z",
            replyCount: 0,
            replies: [],
          },
          {
            id: "c2",
            videoId: "video-b",
            author: "Alder Fan",
            text: "Please cover artillery next.",
            likeCount: 2,
            publishedAt: "2026-12-02T00:00:00.000Z",
            replyCount: 0,
            replies: [],
          },
        ],
        activities: [],
        coverage: {
          selectedVideos: 2,
          commentThreadsPerVideoCap: 20,
          activityCap: 10,
          commentsCollected: 2,
          repliesCollected: 0,
          activitiesCollected: 0,
          missing: [],
        },
      },
    })

    const host = document.body.appendChild(document.createElement("div"))
    const root = createRoot(host)
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true)
    vi.stubGlobal("ResizeObserver", ResizeObserverStub)
    await act(async () => {
      root.render(
        <SuperfanCardWidget
          widget={widget}
          instance={{ collapsed: false, size: "half", height: "tall" }}
          editMode={false}
          canEdit={false}
          onToggleCollapse={() => {}}
          onCycleSize={() => {}}
          onDecSize={() => {}}
          onCycleHeight={() => {}}
          onDecHeight={() => {}}
          onRemove={() => {}}
          data={dashboardData(channelId)}
        />,
      )
    })
    await act(async () => {
      await Promise.resolve()
      await Promise.resolve()
    })

    expect(host.textContent).toContain("Alder Fan")
    expect(host.textContent).toContain("MULTI-VIDEO EVIDENCE")
    expect(host.textContent).not.toContain("COMMENT RESPONDER")
    expect(host.textContent).not.toContain("ASK BRAIN")

    await act(async () => root.unmount())
    host.remove()
    vi.unstubAllGlobals()
  })
})
