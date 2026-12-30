import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { fallbackContext } from "../../context/GlobalDataContextTypes"
import {
 AI_BRAIN_INTAKE_QUESTIONS,
 dismissAiBrainIntake,
 hasCompletedAiBrainContext,
 loadAiBrainContext,
 saveAiBrainContext,
 saveChannelContextProfile,
 shouldShowAiBrainIntake,
} from "../aiBrainContext"
import {
 buildAIBrainContextSnapshot,
 formatCreatorBrainResponse,
} from "../aiBrainCommandInterface"
import {
 INITIAL_CREATOR_INSIGHT_DEFINITIONS,
 buildInitialCreatorInsights,
} from "../aiBrainInitialInsights"
import { CHANNEL_CONTEXT_QUESTIONS } from "../../context/channelContextQuestions"
import type { ChannelContextProfile } from "../../context/ChannelContextProfile"
import { buildCreatorAnswerEvidenceRecords } from "../brain/CreatorAnswerEvidence"
import {
 buildBrainAudienceEvidencePacket,
 collectBrainAudienceEvidenceWithYouTube,
 selectBrainAudienceEvidenceTargets,
} from "../brain/AudienceEvidenceCollector"

const createStorage = () => {
 const store = new Map<string, string>()
 return {
  getItem: vi.fn((key: string) => store.get(key) || null),
  setItem: vi.fn((key: string, value: string) => {
   store.set(key, value)
  }),
  removeItem: vi.fn((key: string) => {
   store.delete(key)
  }),
  clear: vi.fn(() => {
   store.clear()
  }),
 }
}

describe("AI Brain creator intelligence rebuild", () => {
 let storage: ReturnType<typeof createStorage>

 beforeEach(() => {
  storage = createStorage()
  vi.stubGlobal("localStorage", storage)
 })

 afterEach(() => {
  vi.unstubAllGlobals()
 })

 it("migrates the old three-field context into the ten-question creator profile shape", () => {
  storage.setItem("vt_ai_brain_context_v1", JSON.stringify({
   whatNext: "Grow long-form views",
   primaryGoal: "views",
   audienceNiche: "military history animation",
   completedAt: "2026-07-16T00:00:00.000Z",
  }))

  const context = loadAiBrainContext()

  expect(AI_BRAIN_INTAKE_QUESTIONS).toHaveLength(10)
  expect(context.version).toBe(2)
  expect(context.mainTopicFocus).toBe("military history animation")
  expect(context.successDefinition).toBe("Grow long-form views")
  expect(context.oneMonthGoals.map((goal) => goal.metric)).toContain("watch_hours")
 })

 it("supports skippable first-login intake and completion state", () => {
  storage.setItem("vt_signup_email", "creator@example.com")

  expect(shouldShowAiBrainIntake(true)).toBe(true)
  dismissAiBrainIntake()
  expect(shouldShowAiBrainIntake(true)).toBe(false)

  saveAiBrainContext({
   channelDescription: "I make cinematic history videos.",
   mainTopicFocus: "history animation",
   mainYoutubeGoal: "Increase subscribers from long-form videos.",
  })

  expect(hasCompletedAiBrainContext()).toBe(true)
  expect(shouldShowAiBrainIntake(true)).toBe(false)
 })

 it("selects quota-aware audience evidence targets by long, Shorts, and recent winners", () => {
  const targets = selectBrainAudienceEvidenceTargets([
   { videoId: "long-a", title: "Long A", format: "long", views: 1000, publishedAt: "2026-06-01" },
   { videoId: "long-b", title: "Long B", format: "long", views: 900, publishedAt: "2026-05-01" },
   { videoId: "long-c", title: "Long C", format: "long", views: 800, publishedAt: "2025-01-01" },
   { videoId: "long-d", title: "Long D", format: "long", views: 700, publishedAt: "2026-07-01" },
   { videoId: "short-a", title: "Short A", format: "shorts", views: 600, publishedAt: "2026-06-02" },
   { videoId: "short-b", title: "Short B", format: "short", views: 500, publishedAt: "2026-07-02" },
   { videoId: "short-c", title: "Short C", isShort: true, views: 400, publishedAt: "2025-01-02" },
   { videoId: "short-d", title: "Short D", durationSeconds: 45, views: 300, publishedAt: "2026-07-03" },
  ], new Date("2026-07-16T00:00:00.000Z"))

  expect(targets.map((target) => target.videoId)).toEqual(expect.arrayContaining(["long-a", "long-b", "long-c", "short-a", "short-b", "short-c"]))
  expect(targets.length).toBeLessThanOrEqual(20)

  const packet = buildBrainAudienceEvidencePacket({ channelId: "c1", videos: targets, commentThreadsPerVideoCap: 20, activityCap: 20 })
  expect(packet.coverage.commentThreadsPerVideoCap).toBe(20)
  expect(packet.coverage.activityCap).toBe(20)
 })

 it("selects ten highest-view videos plus ten newest videos for comment evidence", () => {
  const videos = Array.from({ length: 25 }, (_, index) => ({
   videoId: `audience-${index}`,
   title: `Video ${index}`,
   format: "long",
   views: index < 10 ? 100000 - index * 1000 : 100 + index,
   publishedAt: new Date(Date.UTC(2026, 0, index + 1)).toISOString(),
  }))
  const targets = selectBrainAudienceEvidenceTargets(videos, new Date("2026-12-30T00:00:00.000Z"))
  const ids = targets.map((target) => target.videoId)
  expect(ids).toHaveLength(20)
  expect(new Set(ids).size).toBe(20)
  expect(ids.slice(0, 10)).toEqual(Array.from({ length: 10 }, (_, index) => `audience-${index}`))
  expect(ids.slice(10)).toEqual(Array.from({ length: 10 }, (_, index) => `audience-${index + 15}`))
 })

 it("collects comment threads and replies without retaining commenter identities", async () => {
  const packet = await collectBrainAudienceEvidenceWithYouTube({
   channelId: "channel-1",
   videos: [{ videoId: "video-1", title: "Video 1", views: 500, publishedAt: "2026-12-01T00:00:00Z" }],
   requestYouTube: async (path) => path === "commentThreads" ? ({
    items: [{
     id: "thread-1",
     snippet: { totalReplyCount: 1, topLevelComment: { id: "comment-1", snippet: { authorDisplayName: "Viewer", textOriginal: "Please make another video about this." } } },
     replies: { comments: [{ id: "reply-1", snippet: { authorDisplayName: "Creator", textOriginal: "Thanks for watching." } }] },
    }],
   }) : { items: [] },
  })
  expect(packet.comments).toHaveLength(1)
  expect(packet.comments[0].text).toContain("Please make another video")
  expect(packet.comments[0].author).toBeNull()
  expect(packet.comments[0].replies[0].author).toBeNull()
  expect(packet.coverage.repliesCollected).toBe(1)
 })

 it("defines the full 30-insight opening library and returns creator-facing starter insights", () => {
  const snapshot = buildAIBrainContextSnapshot({
   brain: fallbackContext.brain,
   authState: fallbackContext.authState,
   channelConnection: fallbackContext.channelConnection,
   brainMemory: fallbackContext.getBrainMemory(),
  })

  const insights = buildInitialCreatorInsights(snapshot, "What is my best video?")

  expect(INITIAL_CREATOR_INSIGHT_DEFINITIONS).toHaveLength(30)
  expect(insights.length).toBeGreaterThan(0)
  expect(insights.flatMap((insight) => insight.modules).map((module) => module.title).join(" ")).not.toMatch(/Profile Confidence|What The Brain Learned|SEO Queue/)
 })

 it("formats creator chat without internal labels or technical failure language", () => {
  const snapshot = buildAIBrainContextSnapshot({
   brain: fallbackContext.brain,
   authState: fallbackContext.authState,
   channelConnection: fallbackContext.channelConnection,
   brainMemory: fallbackContext.getBrainMemory(),
  })

  const response = formatCreatorBrainResponse("VT-SYNC failed. **Finding:** Use a SEO queue.", snapshot, {
   requestText: "Help me improve my title and thumbnail.",
  })

  expect(response.modules?.map((module) => module.title)).toContain("Title/Thumbnail Test")
  expect(`${response.body} ${response.modules?.map((module) => `${module.title} ${module.body}`).join(" ")}`).not.toMatch(/VT-SYNC|failed|Profile Confidence|What The Brain Learned|SEO Queue|\*\*|`/)
 })
 it("persists every canonical questionnaire answer locally and projects each answer into evidence", () => {
  const profile: ChannelContextProfile = { identity: {}, goals: {}, audience: {}, content: {}, brand: {}, intelligence: {} }
  const mutable = profile as unknown as Record<string, Record<string, unknown>>
  const arrayFields = new Set(["subNiches", "competitors", "priorityRanking", "offers", "segments", "types", "bestFormats", "priorityThemes", "blockedThemes", "influences", "sources", "capabilities"])
  CHANNEL_CONTEXT_QUESTIONS.forEach((question) => {
   const [section, field] = question.contextField.split(".")
   mutable[section][field] = field === "creativity" ? 8 : arrayFields.has(field) ? [`answer-${question.id}`] : `answer-${question.id}`
  })
  const saved = saveChannelContextProfile(profile)
  const restored = loadAiBrainContext()
  expect(JSON.parse(storage.getItem("vt_ai_brain_context_v1") || "{}").channelContext).toEqual(saved.channelContext)
  expect(restored.channelContext).toEqual(saved.channelContext)
  const records = buildCreatorAnswerEvidenceRecords(restored, "channel-test-1")
  expect(records).toHaveLength(CHANNEL_CONTEXT_QUESTIONS.length)
  expect(records.every((record) => record.owner === "creator-confirmed" && record.epistemicState === "USER_PROVIDED")).toBe(true)
  expect(records.map((record) => record.id)).toContain("creator-answer:channel-test-1:channelContext.identity.name")
  expect(records.map((record) => record.id)).toContain("creator-answer:channel-test-1:channelContext.intelligence.capabilities")
 })

 it("does not let unchanged stale legacy aliases overwrite canonical questionnaire answers", () => {
  const saved = saveChannelContextProfile({
   identity: { name: "My Channel", description: "A clear description", niche: "History", subNiches: ["Naval history"] },
   goals: { primaryGoal: "Grow loyal viewers", successDefinition: "Publish better weekly videos" },
   audience: { idealViewer: "Curious adults" },
   content: { priorityThemes: ["Research"] },
   brand: { voice: "Clear and grounded" },
   intelligence: { capabilities: ["strategy"] },
  })
  const staleLegacyPayload = { ...saved, mainTopicFocus: "stale legacy niche", channelContext: { ...saved.channelContext, identity: { ...saved.channelContext.identity, niche: "Canonical niche" } } }
  storage.setItem("vt_ai_brain_context_v1", JSON.stringify(staleLegacyPayload))
  const updated = saveAiBrainContext({ ...staleLegacyPayload, channelDescription: "I make cinematic history explainers.", source: "wizard" })
  expect(updated.channelContext.identity.description).toBe("I make cinematic history explainers.")
  expect(updated.channelContext.identity.niche).toBe("Canonical niche")
  expect(updated.channelContext.identity.subNiches).toEqual(["Naval history"])
  expect(updated.channelContext.content.priorityThemes).toEqual(["Research"])
 })

})
