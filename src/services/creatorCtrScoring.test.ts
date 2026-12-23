import { describe, expect, it } from "vitest"
import { buildChannelTitleInsights, scoreTitleAgainstChannelHistory } from "./creatorCtrScoring"

const DAY_MS = 24 * 60 * 60 * 1000
const NOW = new Date("2026-12-17T12:00:00.000Z")

const video = (i: number, title: string, views: number, ageDays: number) => ({
  videoId: `v${i}`,
  title,
  publishedAt: new Date(NOW.getTime() - ageDays * DAY_MS).toISOString(),
  analyticsMetrics: { views, likes: Math.round(views * 0.04), comments: Math.round(views * 0.01) },
  isShort: false,
})

const WITH_NUMBER = "5 Forgotten Battles That Changed History Forever"
const WITHOUT_NUMBER = "Forgotten Battles That Changed History Forever"

const videos = [
  video(1, WITH_NUMBER, 20000, 40),
  video(2, WITH_NUMBER, 20000, 40),
  video(3, WITH_NUMBER, 20000, 40),
  video(4, WITH_NUMBER, 20000, 40),
  video(5, WITHOUT_NUMBER, 5000, 40),
  video(6, WITHOUT_NUMBER, 5000, 40),
  video(7, WITHOUT_NUMBER, 5000, 40),
  video(8, WITHOUT_NUMBER, 5000, 40),
]

describe("buildChannelTitleInsights", () => {
  it("reports per-feature channel deltas and marks unsupported patterns", () => {
    const insights = buildChannelTitleInsights(videos, NOW)
    const hasNumber = insights.find(insight => insight.key === "hasNumber")
    expect(hasNumber?.verdict).toBe("helps")
    expect(hasNumber?.deltaPercent).toBe(300)
    // All sample titles are long, so "short title" has no comparison group.
    const shortTitle = insights.find(insight => insight.key === "shortTitle")
    expect(shortTitle?.verdict).toBe("not-enough-data")
  })
})

describe("scoreTitleAgainstChannelHistory", () => {
  it("raises the score when the draft matches a pattern that helps this channel", () => {
    const score = scoreTitleAgainstChannelHistory("5 New Forgotten Battles", videos, NOW)
    expect(score.trainedOn).toBe(8)
    expect(score.score).toBe(62)
    expect(score.grade).toBe("mixed")
    expect(score.summary).toContain("of your videos")
    expect(score.summary).toContain("+300% views/day")
  })

  it("stays honest with a small channel history", () => {
    const score = scoreTitleAgainstChannelHistory("5 Battles", videos.slice(0, 2), NOW)
    expect(score.grade).toBe("not-enough-data")
    expect(score.score).toBe(50)
    expect(score.summary).toContain("needs more published videos")
  })
})
