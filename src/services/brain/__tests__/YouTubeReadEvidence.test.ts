import { describe, expect, it } from "vitest"
import { buildYouTubeReadEvidenceRecords } from "../YouTubeReadEvidence"

const channel = {
 channelId: "channel-1",
 title: "History Channel",
 description: "History explained",
 handle: "@history",
 tags: ["history", "military"],
 currentSubscribers: 1200,
 publicVideoCount: 50,
 publicViewCount: 250000,
 topicDetails: {},
 syncedAt: "2026-12-23T10:00:00.000Z",
} as any

const video = (over: Record<string, unknown> = {}) => ({
 channelId: "channel-1",
 videoId: "video-1",
 title: "The Battle of Austerlitz",
 description: "A detailed history.",
 fullDescription: "The complete imported video description.",
 publishedAt: "2026-12-20T10:00:00.000Z",
 tags: ["Napoleon", "Austerlitz"],
 creatorContentType: "VIDEO_ON_DEMAND",
 isShort: false,
 selfDeclaredMadeForKids: false,
 publicStatsViewable: true,
 embeddable: true,
 durationSeconds: 900,
 format: "longform",
 topicDetails: {},
 syncedAt: "2026-12-23T10:00:00.000Z",
 ...over,
} as any)

describe("YouTube read evidence", () => {
 it("projects imported channel identity and metadata as channel-scoped observed records", () => {
  const records = buildYouTubeReadEvidenceRecords({ channel, videos: [], playlists: [] }, "channel-1")
  expect(records.some((item) => item.metric === "channel_title" && item.value === "History Channel")).toBe(true)
  expect(records.every((item) => item.owner === "youtube-read" && item.channelId === "channel-1")).toBe(true)
  expect(records.find((item) => item.metric === "channel_public_view_count")?.value).toBe("250000")
  expect(records.find((item) => item.metric === "channel_imported_video_inventory_count")?.value).toBe("0")
  expect(records.find((item) => item.metric === "channel_imported_playlist_inventory_count")?.value).toBe("0")
 })

 it("projects imported video metadata with exact video identity and provenance", () => {
  const records = buildYouTubeReadEvidenceRecords({ channel, videos: [video()], playlists: [] }, "channel-1")
  expect(records.find((item) => item.metric === "channel_imported_video_inventory_count")?.value).toBe("1")
  const title = records.find((item) => item.metric === "video_title")
  expect(title?.videoId).toBe("video-1")
  expect(title?.value).toBe("The Battle of Austerlitz")
  expect(title?.sourceRef).toBe("youtube-data-api:videos/video-1")
  expect(title?.provenance.evidenceIds).toEqual(["youtube-data-api:videos/video-1"])
  expect(title?.provenance.sourceVersion).toBe("youtube-read-v2")
  expect(records.find((item) => item.metric === "video_full_description")?.value).toBe("The complete imported video description.")
  expect(records.find((item) => item.metric === "video_creator_content_type")?.value).toBe("VIDEO_ON_DEMAND")
  expect(records.find((item) => item.metric === "video_is_short")?.value).toBe("false")
  expect(records.find((item) => item.metric === "video_self_declared_made_for_kids")?.value).toBe("false")
  expect(records.find((item) => item.metric === "video_public_stats_viewable")?.value).toBe("true")
  expect(records.find((item) => item.metric === "video_embeddable")?.value).toBe("true")
 })

 it("includes playlist metadata and rejects records from other channels", () => {
  const playlist = { channelId: "channel-1", playlistId: "playlist-1", title: "Napoleonic Wars", description: "Campaigns", itemCount: 8, syncedAt: "2026-12-23T10:00:00.000Z" } as any
  const records = buildYouTubeReadEvidenceRecords({
   channel,
   videos: [video({ channelId: "channel-other", videoId: "foreign-video" })],
   playlists: [playlist, { ...playlist, channelId: "channel-other", playlistId: "foreign-playlist" }],
  }, "channel-1")
  expect(records.some((item) => item.value === "Napoleonic Wars")).toBe(true)
  expect(records.some((item) => item.videoId === "foreign-video")).toBe(false)
  expect(records.some((item) => item.sourceRef.includes("foreign-playlist"))).toBe(false)
 })


 it("retrieves a relevant older video ahead of newer unrelated uploads", () => {
  const videos = Array.from({ length: 15 }, (_, index) => video({
   videoId: `video-${index}`,
   title: `Unrelated history upload ${index}`,
   tags: ["Napoleon"],
   fullDescription: index === 14 ? "An account of the Battle of Austerlitz." : "Generic upload description.",
   publishedAt: new Date(Date.UTC(2026, 11, 20 - index)).toISOString(),
  }))
  const records = buildYouTubeReadEvidenceRecords({ channel, videos, playlists: [] }, "channel-1", "Austerlitz")
  expect(records.some((item) => item.videoId === "video-14" && item.metric === "video_title")).toBe(true)
 })

 it("fails closed without the exact expected channel identity", () => {
  expect(buildYouTubeReadEvidenceRecords({ channel, videos: [video()], playlists: [] }, "channel-other")).toEqual([])
 })
})
