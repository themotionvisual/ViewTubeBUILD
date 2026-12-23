import { describe, expect, it } from "vitest"
import {
  buildPerformanceBaseline,
  extractBaselineVideos,
  measureTitleFeature,
  predictVideoPerformance,
} from "./performancePredictor"

const DAY_MS = 24 * 60 * 60 * 1000
const NOW = new Date("2026-12-17T12:00:00.000Z")

const video = (i: number, title: string, views: number, ageDays: number) => ({
  videoId: `v${i}`,
  title,
  publishedAt: new Date(NOW.getTime() - ageDays * DAY_MS).toISOString(),
  analyticsMetrics: { views, likes: Math.round(views * 0.04), comments: Math.round(views * 0.01) },
  isShort: false,
})

const LONG_WITH_NUMBER = "5 Forgotten Battles That Changed History Forever"
const LONG_WITHOUT_NUMBER = "Forgotten Battles That Changed History Forever"

const videos = [
  video(1, LONG_WITH_NUMBER, 20000, 40),
  video(2, LONG_WITH_NUMBER, 20000, 40),
  video(3, LONG_WITH_NUMBER, 20000, 40),
  video(4, LONG_WITH_NUMBER, 20000, 40),
  video(5, LONG_WITHOUT_NUMBER, 5000, 40),
  video(6, LONG_WITHOUT_NUMBER, 5000, 40),
  video(7, LONG_WITHOUT_NUMBER, 5000, 40),
  video(8, LONG_WITHOUT_NUMBER, 5000, 40),
]

describe("extractBaselineVideos", () => {
  it("keeps only finite, non-negative, dated videos", () => {
    const samples = extractBaselineVideos([
      ...videos,
      { videoId: "bad", title: "no views", publishedAt: new Date(NOW.getTime() - 40 * DAY_MS).toISOString() },
      { title: "no id", analyticsMetrics: { views: 10 }, publishedAt: "2026-01-01T00:00:00.000Z" },
      { videoId: "old", title: "too old", analyticsMetrics: { views: 10 }, publishedAt: "2001-01-01T00:00:00.000Z" },
      { videoId: "short", title: "short", analyticsMetrics: { views: 10 }, publishedAt: "2026-12-01T00:00:00.000Z", isShort: true },
    ], { excludeShorts: true }, NOW)
    expect(samples).toHaveLength(8)
    expect(samples.every(sample => sample.videoId.startsWith("v"))).toBe(true)
  })
})

describe("buildPerformanceBaseline", () => {
  it("summarizes the channel's own views-per-day distribution", () => {
    const baseline = buildPerformanceBaseline(videos, {}, NOW)
    expect(baseline.sampleCount).toBe(8)
    expect(baseline.medianViewsPerDay).toBeCloseTo((500 + 125) / 2)
    expect(baseline.p25ViewsPerDay).toBe(125)
    expect(baseline.p75ViewsPerDay).toBe(500)
    expect(baseline.medianEngagementRate).toBeCloseTo(0.05)
  })
})

describe("measureTitleFeature", () => {
  it("reports the channel's own delta for a title pattern", () => {
    const measurement = measureTitleFeature("hasNumber", extractBaselineVideos(videos, {}, NOW), NOW)
    expect(measurement.verdict).toBe("helps")
    expect(measurement.deltaPercent).toBe(300)
    expect(measurement.sampleWith).toBe(4)
    expect(measurement.sampleWithout).toBe(4)
  })

  it("refuses to generalize from thin samples", () => {
    const measurement = measureTitleFeature("hasNumber", extractBaselineVideos(videos.slice(0, 2), {}, NOW), NOW)
    expect(measurement.verdict).toBe("not-enough-data")
    expect(measurement.deltaPercent).toBeNull()
  })
})

describe("predictVideoPerformance", () => {
  it("predicts a clamped, baseline-grounded range", () => {
    const prediction = predictVideoPerformance({ title: "5 New Battles", videos, horizonDays: 28, now: NOW })
    expect(prediction.version).toBe("performance-prediction-v1")
    expect(prediction.trainedOn).toBe(8)
    expect(prediction.confidence).toBe("medium")
    expect(prediction.predictedViews).toBeGreaterThan(0)
    expect(prediction.predictedRange.low!).toBeLessThanOrEqual(prediction.predictedViews!)
    expect(prediction.predictedRange.high!).toBeGreaterThanOrEqual(prediction.predictedViews!)
    const hasNumber = prediction.titleEffects.find(effect => effect.feature.includes("number"))
    expect(hasNumber?.verdict).toBe("helps")
  })

  it("says nothing when there is no synchronized history", () => {
    const prediction = predictVideoPerformance({ title: "Anything", videos: [], now: NOW })
    expect(prediction.predictedViews).toBeNull()
    expect(prediction.notes.some(note => note.includes("No synchronized video history"))).toBe(true)
  })
})
