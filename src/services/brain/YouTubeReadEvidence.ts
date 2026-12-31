import type { CanonicalChannelRecord, CanonicalPlaylistRecord, CanonicalVideoRecord } from "../canonicalSync/contracts"
import type { EvidenceRecord } from "./EvidenceRecord"

export interface YouTubeReadEvidenceSnapshot {
 channel: CanonicalChannelRecord | null
 videos: CanonicalVideoRecord[]
 playlists: CanonicalPlaylistRecord[]
}

const clean = (value: unknown, maximum = 420): string | null => {
 if (value === null || value === undefined) return null
 const normalized = typeof value === "string" ? value.trim() : String(value)
 if (!normalized) return null
 return normalized.slice(0, maximum)
}

const freshnessFor = (syncedAt: string): EvidenceRecord["freshness"] => {
 const timestamp = Date.parse(syncedAt)
 if (!Number.isFinite(timestamp)) return "unknown"
 return Date.now() - timestamp > 30 * 24 * 60 * 60 * 1000 ? "stale" : "fresh"
}

const record = (input: {
 channelId: string
 entity: "channel" | "video" | "playlist"
 entityId: string
 field: string
 value: unknown
 syncedAt: string
 videoId?: string
 maximum?: number
}): EvidenceRecord | null => {
 const value = clean(input.value, input.maximum)
 if (value === null) return null
 const sourceRef = `youtube-data-api:${input.entity}s/${input.entityId}`
 return {
  id: `youtube-read:${input.channelId}:${input.entity}:${input.entityId}:${input.field}`,
  owner: "youtube-read",
  sourceRef,
  sourceSnapshotId: input.syncedAt || null,
  channelId: input.channelId,
  videoId: input.videoId || (input.entity === "video" ? input.entityId : null),
  metric: input.field,
  value,
  observedAt: input.syncedAt || null,
  updatedAt: input.syncedAt || null,
  freshness: freshnessFor(input.syncedAt),
  epistemicState: "OBSERVED",
  confidence: 1,
  provenance: {
   evidenceIds: [sourceRef],
   sourceRoute: "canonical-sync",
   sourceVersion: "youtube-read-v2",
  },
  limitations: ["Imported YouTube Data API metadata and public counters; not a substitute for YouTube Analytics API metrics."],
 }
}

/** Project the already-imported canonical YouTube channel, video and playlist catalog. */
export const buildYouTubeReadEvidenceRecords = (
 snapshot: YouTubeReadEvidenceSnapshot,
 expectedChannelId: string,
 query = "",
): EvidenceRecord[] => {
 const channelId = String(expectedChannelId || "").trim()
 if (!channelId || !snapshot.channel || snapshot.channel.channelId !== channelId) return []
 const records: EvidenceRecord[] = []
 const channel = snapshot.channel
 const channelFields: Array<[string, unknown]> = [
  ["channel_title", channel.title],
  ["channel_handle", channel.handle],
  ["channel_description", channel.description],
  ["channel_created_at", channel.publishedAt],
  ["channel_tags", channel.tags?.join(", ")],
  ["channel_country", channel.country],
  ["channel_default_language", channel.defaultLanguage],
  ["channel_category", channel.categoryName || channel.categoryId],
  ["channel_topic_details", JSON.stringify(channel.topicDetails || {})],
  ["channel_localized", JSON.stringify(channel.localized || {})],
  ["channel_localizations", JSON.stringify(channel.localizations || {})],
  ["channel_status", JSON.stringify(channel.status || {})],
  ["channel_url", channel.url],
  ["channel_uploads_playlist_id", channel.uploadsPlaylistId],
  ["channel_unsubscribed_trailer", channel.unsubscribedTrailer],
  ["channel_public_subscribers", channel.currentSubscribers],
  ["channel_public_video_count", channel.publicVideoCount],
  ["channel_public_view_count", channel.publicViewCount],
  // Inventory counts make the distinction between channel totals and the locally
  // imported catalog explicit; they are not silently treated as complete syncs.
  ["channel_imported_video_inventory_count", snapshot.videos.filter((video) => video.channelId === channelId).length],
  ["channel_imported_playlist_inventory_count", snapshot.playlists.filter((playlist) => playlist.channelId === channelId).length],
 ]
 for (const [field, value] of channelFields) {
  const maximum = field.includes("description") ? 1200 : field.includes("topic") || field.includes("localized") || field.includes("status") ? 900 : 420
  const item = record({ channelId, entity: "channel", entityId: channelId, field, value, syncedAt: channel.syncedAt, maximum })
  if (item) records.push(item)
 }

 const queryTerms = new Set(query.toLocaleLowerCase().replace(/[^a-z0-9]+/g, " ").split(/\s+/).filter((term) => term.length > 2))
 const videos = snapshot.videos
  .filter((video) => video.channelId === channelId && video.videoId)
  .map((video, index) => {
   const searchable = [
    video.title,
    video.description,
    video.fullDescription,
    ...(video.tags || []),
    video.categoryName,
    video.format,
    ...(video.topicDetails?.topicNames || []),
   ].filter(Boolean).join(" ").toLocaleLowerCase()
   const relevance = [...queryTerms].reduce((score, term) => score + (searchable.includes(term) ? 1 : 0), 0)
   return { video, index, relevance }
  })
  .sort((left, right) => right.relevance - left.relevance
   || right.video.publishedAt.localeCompare(left.video.publishedAt)
   || left.index - right.index)
  .slice(0, 12)
  .map(({ video }) => video)
 for (const video of videos) {
  const fields: Array<[string, unknown]> = [
   ["video_title", video.title],
   ["video_description", video.description],
   ["video_full_description", video.fullDescription],
   ["video_published_at", video.publishedAt],
   ["video_format", video.format],
   ["video_creator_content_type", video.creatorContentType],
   ["video_is_short", video.isShort],
   ["video_duration_raw", video.durationRaw],
   ["video_duration_seconds", video.durationSeconds],
   ["video_category", video.categoryName || video.categoryId],
   ["video_tags", video.tags?.join(", ")],
   ["video_language", video.defaultLanguage],
   ["video_audio_language", video.defaultAudioLanguage],
   ["video_privacy_status", video.privacyStatus],
   ["video_upload_status", video.uploadStatus],
   ["video_live_broadcast_status", video.liveBroadcastContent],
   ["video_caption_available", video.caption],
   ["video_definition", video.definition],
   ["video_dimension", video.dimension],
   ["video_license", video.license],
   ["video_made_for_kids", video.madeForKids],
   ["video_self_declared_made_for_kids", video.selfDeclaredMadeForKids],
   ["video_public_stats_viewable", video.publicStatsViewable],
   ["video_embeddable", video.embeddable],
   ["video_localized", JSON.stringify(video.localized || {})],
   ["video_localizations", JSON.stringify(video.localizations || {})],
   ["video_topic_details", JSON.stringify(video.topicDetails || {})],
  ]
  for (const [field, value] of fields) {
   const maximum = field.includes("description") ? 1200 : field.includes("topic") || field.includes("localized") || field.includes("tags") ? 900 : 420
   const item = record({ channelId, entity: "video", entityId: video.videoId, videoId: video.videoId, field, value, syncedAt: video.syncedAt, maximum })
   if (item) records.push(item)
  }
 }

 for (const playlist of snapshot.playlists) {
  if (playlist.channelId !== channelId) continue
  const fields: Array<[string, unknown]> = [
   ["playlist_title", playlist.title],
   ["playlist_description", playlist.description],
   ["playlist_item_count", playlist.itemCount],
   ["playlist_published_at", playlist.publishedAt],
  ]
  for (const [field, value] of fields) {
   const maximum = field.includes("description") ? 900 : 420
   const item = record({ channelId, entity: "playlist", entityId: playlist.playlistId, field, value, syncedAt: playlist.syncedAt, maximum })
   if (item) records.push(item)
  }
 }
 return records
}
