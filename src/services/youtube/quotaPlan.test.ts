import { describe, expect, it } from "vitest"
import {
 estimateVideoManagerSaveQuota,
 estimateVideoPublishQuota,
 estimateYouTubeQuota,
 summarizeQuotaBudget,
} from "./quotaPlan"

describe("YouTube Data API quota planner", () => {
 it("keeps cheap reads cheap and search expensive", () => {
  expect(estimateYouTubeQuota([{ operation: "videos.list" }, { operation: "playlistItems.list" }])).toBe(2)
  expect(estimateYouTubeQuota([{ operation: "search.list" }])).toBe(100)
 })

 it("estimates a full publish workflow", () => {
  expect(estimateVideoPublishQuota({ thumbnail: true, captions: 1, finalMetadataUpdate: true })).toBe(2100)
 })

 it("estimates Video Manager mutations by actual changed operations", () => {
  expect(estimateVideoManagerSaveQuota({
   metadataChanged: true,
   thumbnailChanged: true,
   playlistsAdded: 2,
   playlistsRemoved: 1,
  })).toBe(250)
 })

 it("summarizes healthy, watch, and critical quota usage", () => {
  expect(summarizeQuotaBudget(2_000)).toMatchObject({ usedUnits: 2_000, remainingUnits: 8_000, percentUsed: 20, level: "ok", overLimit: false })
  expect(summarizeQuotaBudget(7_000).level).toBe("watch")
  expect(summarizeQuotaBudget(9_600).level).toBe("critical")
 })

 it("clamps negative and non-finite usage and operation counts", () => {
  expect(summarizeQuotaBudget(-5).usedUnits).toBe(0)
  expect(summarizeQuotaBudget(Number.NaN).usedUnits).toBe(0)
  expect(summarizeQuotaBudget(Number.POSITIVE_INFINITY).usedUnits).toBe(0)
  expect(estimateYouTubeQuota([{ operation: "videos.list", count: Number.NaN }])).toBe(0)
  expect(estimateYouTubeQuota([{ operation: "videos.list", count: Number.POSITIVE_INFINITY }])).toBe(0)
  expect(estimateYouTubeQuota([{ operation: "videos.list" }])).toBe(1)
 })

 it("falls back for invalid limits and flags usage above the limit", () => {
  expect(summarizeQuotaBudget(500, 0).dailyLimit).toBe(10_000)
  expect(summarizeQuotaBudget(500, Number.NaN).dailyLimit).toBe(10_000)
  expect(summarizeQuotaBudget(500, Number.POSITIVE_INFINITY).dailyLimit).toBe(10_000)
  expect(summarizeQuotaBudget(12_000, 10_000)).toMatchObject({
   usedUnits: 12_000,
   remainingUnits: 0,
   percentUsed: 120,
   level: "critical",
   overLimit: true,
  })
 })
})
