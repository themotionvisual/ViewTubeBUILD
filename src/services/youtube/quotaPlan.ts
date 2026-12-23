export const YOUTUBE_DATA_QUOTA_COST = Object.freeze({
 "channels.list": 1,
 "videos.list": 1,
 "playlists.list": 1,
 "playlistItems.list": 1,
 "commentThreads.list": 1,
 "comments.list": 1,
 "search.list": 100,
 "comments.insert": 50,
 "comments.setModerationStatus": 50,
 "comments.markAsSpam": 50,
 "videos.update": 50,
 "playlists.insert": 50,
 "playlistItems.insert": 50,
 "playlistItems.update": 50,
 "playlistItems.delete": 50,
 "thumbnails.set": 50,
 "captions.list": 50,
 "captions.insert": 400,
 "captions.update": 450,
 "captions.download": 200,
 "captions.delete": 50,
 "videos.insert": 1600,
} as const)

export type YouTubeQuotaOperation = keyof typeof YOUTUBE_DATA_QUOTA_COST

export const DEFAULT_DAILY_QUOTA_UNITS = 10_000
export const QUOTA_EXTENSION_WATCH_RATIO = 0.7
export const QUOTA_EXTENSION_CRITICAL_RATIO = 0.95

export type QuotaBudgetLevel = "ok" | "watch" | "critical"

export type QuotaBudgetSummary = {
 usedUnits: number
 dailyLimit: number
 remainingUnits: number
 percentUsed: number
 level: QuotaBudgetLevel
 overLimit: boolean
}

/** Sanitizes an operation count before applying the documented unit cost. */
const safeOperationCount = (count: number | undefined) => {
 const normalizedCount = count ?? 1
 return Number.isFinite(normalizedCount) ? Math.max(0, Math.floor(normalizedCount)) : 0
}

export const estimateYouTubeQuota = (
 operations: ReadonlyArray<{ operation: YouTubeQuotaOperation; count?: number }>,
) => operations.reduce((sum, entry) => (
 sum + YOUTUBE_DATA_QUOTA_COST[entry.operation] * safeOperationCount(entry.count)
), 0)

export const estimateVideoPublishQuota = (options: {
 thumbnail?: boolean
 captions?: number
 finalMetadataUpdate?: boolean
}) => estimateYouTubeQuota([
 { operation: "videos.insert" },
 ...(options.thumbnail ? [{ operation: "thumbnails.set" as const }] : []),
 ...(options.captions ? [{ operation: "captions.insert" as const, count: options.captions }] : []),
 ...(options.finalMetadataUpdate ? [{ operation: "videos.update" as const }] : []),
])

export const estimateVideoManagerSaveQuota = (options: {
 metadataChanged?: boolean
 thumbnailChanged?: boolean
 playlistsAdded?: number
 playlistsRemoved?: number
}) => estimateYouTubeQuota([
 ...(options.metadataChanged ? [{ operation: "videos.update" as const }] : []),
 ...(options.thumbnailChanged ? [{ operation: "thumbnails.set" as const }] : []),
 ...(options.playlistsAdded ? [{ operation: "playlistItems.insert" as const, count: options.playlistsAdded }] : []),
 ...(options.playlistsRemoved ? [{ operation: "playlistItems.delete" as const, count: options.playlistsRemoved }] : []),
])

/**
 * Produces a local planning summary, not an authoritative live YouTube quota
 * reading. The 70% and 95% bands are ViewTube advisory thresholds.
 */
export const summarizeQuotaBudget = (
 usedUnits: number,
 dailyLimit = DEFAULT_DAILY_QUOTA_UNITS,
): QuotaBudgetSummary => {
 const safeUsedUnits = Number.isFinite(usedUnits) ? Math.max(0, usedUnits) : 0
 const safeDailyLimit = Number.isFinite(dailyLimit) && dailyLimit > 0
  ? dailyLimit
  : DEFAULT_DAILY_QUOTA_UNITS
 const remainingUnits = Math.max(0, safeDailyLimit - safeUsedUnits)
 const percentUsed = (safeUsedUnits / safeDailyLimit) * 100
 const ratio = safeUsedUnits / safeDailyLimit
 const level: QuotaBudgetLevel = ratio >= QUOTA_EXTENSION_CRITICAL_RATIO
  ? "critical"
  : ratio >= QUOTA_EXTENSION_WATCH_RATIO
   ? "watch"
   : "ok"

 return {
  usedUnits: safeUsedUnits,
  dailyLimit: safeDailyLimit,
  remainingUnits,
  percentUsed,
  level,
  overLimit: safeUsedUnits > safeDailyLimit,
 }
}
