import { describe, expect, it } from "vitest"
import { estimateUsedQuotaUnits } from "./quotaUsage"

describe("estimateUsedQuotaUnits", () => {
  it("bills documented costs per data-API call and ignores analytics reports", () => {
    const counts = {
      youtubeDataV3: { channels: 10, playlistItems: 4, videos: 20, search: 3, other: 5 },
      youtubeAnalyticsV2: { reports: 100, other: 0 },
      total: 142,
    }
    // channels 10*1 + playlistItems 4*1 + videos 20*1 + search 3*100 + other 5*1
    expect(estimateUsedQuotaUnits(counts)).toBe(339)
  })

  it("treats an empty counter as zero", () => {
    const counts = {
      youtubeDataV3: { channels: 0, playlistItems: 0, videos: 0, search: 0, other: 0 },
      youtubeAnalyticsV2: { reports: 0, other: 0 },
      total: 0,
    }
    expect(estimateUsedQuotaUnits(counts)).toBe(0)
  })
})
