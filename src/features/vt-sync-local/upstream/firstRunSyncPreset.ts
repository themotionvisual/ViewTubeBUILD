// Add to src/features/vt-sync-local/upstream/syncCategoryRegistry.ts (or import from it).
// IDs come from the existing registry; verify each exists before merging.
export const FIRST_RUN_SYNC_CATEGORIES = [
  "channel_metadata",
  "uploads_playlist",
  "video_metadata",
  "videos_analytics",
  "channel_totals",
  "daily_metrics",
  "traffic_overview",
  "audience_demographics",
  "geography_country",
  "creator_content_type",
] as const

export type FirstRunSyncCategory = (typeof FIRST_RUN_SYNC_CATEGORIES)[number]

// Revenue categories stay opt-in (owner mode).
export const FIRST_RUN_OPTIONAL_CATEGORIES = ["revenue_source", "ad_type"] as const
