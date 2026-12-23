import { getYouTubeApiCallCounts, type YouTubeApiCallCounts } from "./youtubeApiClient"
import { estimateYouTubeQuota } from "./quotaPlan"

/**
 * Advisory quota usage derived from client-side API call accounting
 * (`getYouTubeApiCallCounts`). This is a planning estimate, not an
 * authoritative YouTube quota reading: unclassified data-API calls are billed
 * at read cost (1 unit), so write-heavy sessions can be understated.
 */
export interface QuotaUsageSnapshot {
  usedUnits: number
  rawCounts: YouTubeApiCallCounts
  collectedAt: string
}

const EMPTY_COUNTS: YouTubeApiCallCounts = {
  youtubeDataV3: { channels: 0, playlistItems: 0, videos: 0, search: 0, other: 0 },
  youtubeAnalyticsV2: { reports: 0, other: 0 },
  total: 0,
}

export const estimateUsedQuotaUnits = (counts: YouTubeApiCallCounts): number => {
  const data = counts.youtubeDataV3
  return estimateYouTubeQuota([
    { operation: "channels.list", count: data.channels },
    { operation: "videos.list", count: data.videos },
    { operation: "playlistItems.list", count: data.playlistItems },
    { operation: "search.list", count: data.search },
    // Unclassified /youtube/v3/* calls are costed at read price; the meter is
    // advisory and labels itself as an estimate.
    { operation: "channels.list", count: data.other },
  ])
}

export const readQuotaUsageSnapshot = (): QuotaUsageSnapshot => {
  try {
    const rawCounts = getYouTubeApiCallCounts()
    return {
      usedUnits: estimateUsedQuotaUnits(rawCounts),
      rawCounts: JSON.parse(JSON.stringify(rawCounts)) as YouTubeApiCallCounts,
      collectedAt: new Date().toISOString(),
    }
  } catch {
    return { usedUnits: 0, rawCounts: EMPTY_COUNTS, collectedAt: new Date().toISOString() }
  }
}
