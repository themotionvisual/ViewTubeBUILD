import type { BrainAudienceAnalyticsEvidence, BrainAudienceEvidencePacket, ChannelKnowledgeModel } from "../../types"
import type { ChannelContextProfile } from "../../context/ChannelContextProfile"
import { createCreatorProfileSyncClient, type CreatorProfileSyncResult } from "../brain/creatorProfileSync"
import { selectGuidedQuestions } from "../../context/guidedQuestions"
import { readYouTubeAnalyticsCache } from "../analytics/DataStore"
import { getVtSyncSnapshot } from "../../features/vt-sync-local"
import { getLatestBrainOnboardingSnapshot, runFirstRunBrainOnboardingBootstrap } from "../brain/OnboardingBootstrap"
import {
  buildCreatorOnboardingProfile,
  type ProfileVideoFact,
  type ProfileBuildResult,
} from "../brain/CreatorOnboardingProfileBuilder"
import type { CreatorOnboardingProfile } from "../brain/CreatorOnboardingProfile"
import { buildCurrentCanonicalAnalyticsInsights } from "../brain/CurrentCanonicalAnalyticsInsights"
import { scoreVideoPerformance } from "../brain/videoPerformanceScore"
import type { DeterministicAnalyticsInsight } from "../brain/DeterministicAnalyticsInsights"
import { runBrainJsonTask } from "../brain/runtime/BrainJsonTask"
import {
  buildQuestionsUserText,
  QUESTIONS_SCHEMA,
  QUESTIONS_SYSTEM,
  GAMEPLAN_SCHEMA,
  GAMEPLAN_SYSTEM,
  buildGamePlanUserText,
} from "../brain/onboarding/OnboardingPrompts"
import { createOnboardingGateway, ONBOARDING_GENERATION_SETTINGS } from "../brain/onboarding/onboardingGeminiConfig"
import type { GuidedAnswer } from "./guidedOnboarding"
import { readFirstRunCommentConsent } from "./firstRunState"

export interface GuidedQuestionCopy {
  questionId: string
  text: string
  chips: string[]
  evidenceIds: string[]
}

export interface GuidedGamePlanStep {
  id: string
  title: string
  studioTool: string
  action: string
  whyItMatters: string
  successMetric: string
  checkInDays: number
  impact: 1 | 2 | 3
  effort: 1 | 2 | 3
  evidenceIds: string[]
  insightId?: string
}

export interface GuidedGamePlan {
  summaryLine: string
  steps: GuidedGamePlanStep[]
  limitations: string[]
}

export interface GuidedQuestionSet {
  greeting: string
  nextStepLine: string
  questions: GuidedQuestionCopy[]
  source: "model" | "fallback"
}

export interface GuidedProfileBuild {
  result: ProfileBuildResult
  gamePlan: GuidedGamePlan
  gamePlanSource: "model" | "fallback"
  channelStats: { lifetimeViews: number | null; subscribers: number | null; totalVideos: number | null }
  audienceAnalytics: BrainAudienceAnalyticsEvidence[]
  profileSync: CreatorProfileSyncResult
}

const asRecord = (value: unknown): Record<string, any> =>
  value && typeof value === "object" ? value as Record<string, any> : {}

const clean = (value: unknown): string => String(value ?? "").replace(/\\s+/g, " ").trim()

const metric = (video: Record<string, any>, ...keys: string[]): number | undefined => {
  const containers = [video, video.metrics, video.statistics, video.dataApiStats, video.metricsByWindow?.lifetime, video.metricsByWindow?.["365d"], video.metricsByWindow?.["90d"], video.metricsByWindow?.["28d"]].filter(Boolean)
  for (const container of containers) {
    for (const key of keys) {
      const raw = container[key] && typeof container[key] === "object" && "value" in container[key] ? container[key].value : container[key]
      if (raw === null || raw === undefined || raw === "") continue
      const parsed = Number(String(raw).replace(/[$,% ,]/g, ""))
      if (Number.isFinite(parsed)) return parsed
    }
  }
  return undefined
}

const collectVideoFacts = (channelId: string): ProfileVideoFact[] => {
  const cache = asRecord(readYouTubeAnalyticsCache())
  const cacheProfile = asRecord(cache.profile || cache.channelBaseline)
  const cacheChannelId = clean(cacheProfile.id || cacheProfile.channelId || cache.channelId)
  const vt = getVtSyncSnapshot()
  const cacheMatches = cacheChannelId === channelId
  const syncMatches = clean(vt.channelId) === channelId
  const byId = new Map<string, Record<string, any>>()
  const cacheVideos = cacheMatches && Array.isArray(cache.videos) ? cache.videos : []
  const syncVideos = syncMatches && Array.isArray(vt.videos) ? vt.videos : []
  for (const [index, raw] of cacheVideos.entries()) {
    const video = asRecord(raw)
    const id = clean(video.videoId || video.id) || `cache-video-${index}`
    byId.set(id, { ...video, videoId: id })
  }
  for (const [index, raw] of syncVideos.entries()) {
    const video = asRecord(raw)
    const id = clean(video.id || video.videoId) || `sync-video-${index}`
    const old = byId.get(id) || {}
    byId.set(id, {
      ...old, ...video, videoId: id,
      description: clean(video.description || video.descriptionSnippet || old.description),
      tags: Array.isArray(video.tags) && video.tags.length ? video.tags : old.tags,
      metrics: { ...asRecord(old.metrics), ...asRecord(video.metrics) },
    })
  }
  return Array.from(byId.values()).map(video => ({
    videoId: clean(video.videoId),
    title: clean(video.title),
    publishedAt: clean(video.publishedAt || video.uploadDate) || undefined,
    format: clean(video.format || video.creatorContentType || video.contentType || (video.isShort ? "short" : "")) || undefined,
    views: metric(video, "views", "viewCount", "estimatedViews"),
    performanceScore: scoreVideoPerformance({
      views: metric(video, "views", "viewCount", "estimatedViews"),
      watchTime: metric(video, "watchTime", "watchTimeHours", "watch_time", "estimatedMinutesWatched"),
      subscribers: metric(video, "subscribers", "subscribersGained", "netSubscribers"),
      revenue: metric(video, "revenue", "estimatedRevenue"),
      ctr: metric(video, "ctr", "impressionClickThroughRate", "impressionsClickThroughRate"),
      retention: metric(video, "averagePercentageViewed", "avgPercentageViewed", "retention"),
      publishedAt: clean(video.publishedAt || video.uploadDate) || null,
    }),
    avgViewDurationSec: metric(video, "averageViewDuration", "avgViewDurationSec"),
    ctrPercent: metric(video, "ctr", "impressionClickThroughRate"),
    impressions: metric(video, "impressions", "impressionCount"),
    comments: metric(video, "comments", "commentCount"),
    likes: metric(video, "likes", "likeCount"),
    description: clean(video.description || video.descriptionSnippet) || undefined,
    thumbnailUrl: clean(video.thumbnailUrl || video.thumbnail) || undefined,
    tags: Array.isArray(video.tags) ? video.tags.map(clean).filter(Boolean) : [],
  })).filter(video => video.videoId && video.title)
}

const evidenceHints = (model: ChannelKnowledgeModel | null, channelId: string) => {
  if (!model) return []
  const groups = [...(model.niche || []), ...(model.contentPillars || []), ...(model.audience || []), ...(model.contentFormats || [])]
  return groups.slice(0, 8).flatMap(item => {
    const evidenceId = item.evidenceIds?.[0]
    return evidenceId ? [{ text: item.summary || item.label, evidenceId, confidence: item.confidence as "high" | "medium" | "low" }] : []
  }).filter(item => Boolean(item.text))
}

export const createFallbackGuidedQuestions = (
  selected: { id: string; canonicalText: string }[],
): GuidedQuestionCopy[] => selected.map(question => ({
  questionId: question.id,
  text: question.canonicalText,
  chips: [],
  evidenceIds: [],
}))

export const validateGuidedQuestionCopy = (
  value: unknown,
  selected: { id: string; canonicalText: string }[],
  knownEvidenceIds: Set<string>,
): { ok: boolean; greeting: string; nextStepLine: string; questions: GuidedQuestionCopy[] } => {
  const raw = asRecord(value)
  const questions = Array.isArray(raw.questions) ? raw.questions : []
  const ids = questions.map(question => clean(asRecord(question).questionId))
  const expected = selected.map(question => question.id)
  const validQuestions = questions.map(question => {
    const item = asRecord(question)
    const evidenceIds = Array.isArray(item.evidenceIds) ? item.evidenceIds.map(clean) : []
    return {
      questionId: clean(item.questionId),
      text: clean(item.text),
      chips: Array.isArray(item.chips) ? item.chips.map(clean).filter(Boolean).slice(0, 4) : [],
      evidenceIds,
    }
  }) as GuidedQuestionCopy[]
  const ok =
    typeof raw.greeting === "string" && Boolean(clean(raw.greeting)) &&
    typeof raw.nextStepLine === "string" && Boolean(clean(raw.nextStepLine)) &&
    validQuestions.length === expected.length &&
    ids.length === new Set(ids).size &&
    expected.every((id, index) => ids[index] === id) &&
    validQuestions.every(question =>
      question.text.length > 0 && question.text.length <= 220 &&
      question.evidenceIds.every(id => knownEvidenceIds.has(id)),
    )
  return {
    ok,
    greeting: clean(raw.greeting),
    nextStepLine: clean(raw.nextStepLine),
    questions: validQuestions,
  }
}

const getChannelScopedBrainSnapshot = async (channelId: string) => {
  let snapshot = await getLatestBrainOnboardingSnapshot(channelId)
  if (snapshot.run?.channelId === channelId && snapshot.evidencePacket?.channelId === channelId && snapshot.run.status === "complete") return snapshot

  const cache = asRecord(readYouTubeAnalyticsCache())
  const cacheProfile = asRecord(cache.profile || cache.channelBaseline)
  const cacheChannelId = clean(cacheProfile.id || cacheProfile.channelId || cache.channelId)
  const vt = getVtSyncSnapshot()
  const syncChannelId = clean(vt.channelId)
  if (cacheChannelId && syncChannelId && cacheChannelId !== syncChannelId) return snapshot
  const sourceChannelId = cacheChannelId || syncChannelId
  if (sourceChannelId !== channelId) return snapshot

  const hasInitialData = Boolean(vt.syncManifest?.completed_at) ||
    (syncChannelId === channelId && vt.videos.length > 0) ||
    (cacheChannelId === channelId && Array.isArray(cache.videos) && cache.videos.length > 0)
  if (!hasInitialData) return snapshot

  try {
    const candidate = await runFirstRunBrainOnboardingBootstrap({
      source: "auth_boot",
      confirmCommentRead: readFirstRunCommentConsent(),
    })
    if (candidate.run?.channelId === channelId && candidate.evidencePacket?.channelId === channelId) {
      snapshot = candidate
    }
  } catch {
    // A failed/partial sync must not block the conversational fallback path.
  }
  return snapshot
}

export const prepareGuidedQuestions = async (input: {
  channelId: string
  creatorName?: string
}): Promise<{ questions: GuidedQuestionSet; channelTitle: string; channelSummary: string; evidencePacketId: string | null; syncStatus: "complete" | "partial" | "failed"; sourceVideoCount: number }> => {
  const snapshot = await getChannelScopedBrainSnapshot(input.channelId)

  const cache = asRecord(readYouTubeAnalyticsCache())
  const vt = getVtSyncSnapshot()
  const channelProfile = asRecord(cache.profile || cache.channelBaseline)
  const cacheMatches = clean(channelProfile.id || channelProfile.channelId || cache.channelId) === input.channelId
  const syncMatches = clean(vt.channelId) === input.channelId
  const snapshotMatches = snapshot.run?.channelId === input.channelId && snapshot.evidencePacket?.channelId === input.channelId
  const matchedKnowledge = snapshot.knowledgeModel?.channelId === input.channelId ? snapshot.knowledgeModel : null
  const matchedPacket = snapshotMatches ? snapshot.evidencePacket : null
  const channelTitle = clean((cacheMatches ? channelProfile.title || channelProfile.name : "") || (syncMatches ? vt.channelName : "")) || "your channel"
  const channelSummary = snapshotMatches && snapshot.toolContextPack?.channelId === input.channelId && snapshot.toolContextPack.summary
    ? snapshot.toolContextPack.summary
    : matchedKnowledge?.summary || clean((cacheMatches ? channelProfile.description || channelProfile.snippet?.description : "") || (syncMatches ? vt.channelDescription : ""))

  const modelConfidence = (items: Array<{ confidence: "high" | "medium" | "low" }> | undefined) =>
    items?.[0]?.confidence || "low"
  const confidences = [
    { questionId: "primary_niche", confidence: modelConfidence(matchedKnowledge?.niche || []), source: "analytics" as const },
    { questionId: "content_types", confidence: modelConfidence(matchedKnowledge?.contentFormats || []), source: "analytics" as const },
    { questionId: "most_successful_video", confidence: matchedKnowledge?.topEvidenceVideos?.length ? "high" as const : "none" as const, source: "analytics" as const },
  ]
  const selected = selectGuidedQuestions(confidences, 4).map(question => ({ id: question.id, canonicalText: question.title }))
  const knownEvidenceIds = new Set([
    ...(matchedPacket?.evidence || []).map(item => item.id),
    ...(matchedPacket?.audienceAnalytics || []).map(item => item.id),
    ...(matchedKnowledge?.niche || []).flatMap(item => item.evidenceIds || []),
    ...(matchedKnowledge?.secondaryNiches || []).flatMap(item => item.evidenceIds || []),
    ...(matchedKnowledge?.contentPillars || []).flatMap(item => item.evidenceIds || []),
    ...(matchedKnowledge?.topicClusters || []).flatMap(item => item.evidenceIds || []),
    ...(matchedKnowledge?.contentFormats || []).flatMap(item => item.evidenceIds || []),
    ...(matchedKnowledge?.audience || []).flatMap(item => item.evidenceIds || []),
    ...(matchedKnowledge?.visualIdentity || []).flatMap(item => item.evidenceIds || []),
    ...(matchedKnowledge?.creatorCommunication || []).flatMap(item => item.evidenceIds || []),
    ...(matchedKnowledge?.growthOpportunities || []).flatMap(item => item.evidenceIds || []),
    ...(matchedKnowledge?.successDrivers || []).flatMap(item => item.evidenceIds || []),
    ...(matchedKnowledge?.searchLanguage || []).flatMap(item => item.evidenceIds || []),
    `channel:${input.channelId}`,
  ])
  const hints = [
    ...evidenceHints(matchedKnowledge, input.channelId),
    ...(matchedPacket?.audienceAnalytics || []).map(item => ({ text: `${item.label}: ${item.summary}`, evidenceId: item.id, confidence: "high" as const })),
  ]
  const fallback = createFallbackGuidedQuestions(selected)
  let questions: GuidedQuestionSet = {
    greeting: `Welcome${input.creatorName ? `, ${input.creatorName}` : ""}. I've started getting to know ${channelTitle}.`,
    nextStepLine: "I have a few questions to understand what you want to build and where you'd like the channel to go.",
    questions: fallback,
    source: "fallback",
  }

  try {
    const response = await runBrainJsonTask({
      channelId: input.channelId,
      surface: "onboarding",
      assetType: "guided-questions",
      capability: "analysis",
      systemInstruction: QUESTIONS_SYSTEM,
      userText: buildQuestionsUserText({
        creatorName: input.creatorName,
        channelTitle,
        selected,
        hints,
        syncStatus: snapshotMatches ? snapshot.run?.status || "unavailable" : "unavailable",
      }),
      responseSchema: QUESTIONS_SCHEMA,
      generation: ONBOARDING_GENERATION_SETTINGS.questions,
      gateway: createOnboardingGateway(),
    })
    const validated = validateGuidedQuestionCopy(response.value, selected, knownEvidenceIds)
    if (validated.ok) questions = { ...validated, source: "model" }
  } catch {
    // The deterministic canonical questions remain available when model access is unavailable.
  }

  const sourceVideoCount = matchedPacket?.sourceCounts.videos || 0
  const syncStatus = snapshotMatches && snapshot.run?.status === "complete" && sourceVideoCount > 0
    ? "complete"
    : snapshotMatches && snapshot.run?.status === "complete" ? "partial" : "failed"
  return { questions, channelTitle, channelSummary, evidencePacketId: matchedPacket?.id || null, syncStatus, sourceVideoCount }
}

const splitList = (value: string): string[] =>
  value.split(/[\\n,;]+/).map(item => item.trim()).filter(Boolean).slice(0, 12)

const answerFor = (answers: GuidedAnswer[], questionId: string): string => {
  const answer = answers.find(item => item.questionId === questionId && !item.skipped)
  return clean(answer?.value)
}

export const mapGuidedProfileToChannelContext = (input: {
  channelId: string
  channelTitle?: string
  channelDescription?: string
  profile: CreatorOnboardingProfile
  answers: GuidedAnswer[]
  existingProfile?: ChannelContextProfile | null
  topVideoTitle?: string
}): ChannelContextProfile => {
  const existing = input.existingProfile || {
    identity: {}, goals: {}, audience: {}, content: {}, brand: {}, intelligence: {},
  }
  const identity = asRecord(existing.identity)
  const goals = asRecord(existing.goals)
  const audience = asRecord(existing.audience)
  const content = asRecord(existing.content)
  const brand = asRecord(existing.brand)
  const intelligence = asRecord(existing.intelligence)
  const explicit = (id: string, fallback: unknown): string => answerFor(input.answers, id) || clean(fallback)
  const explicitList = (id: string, fallback: unknown): string[] => {
    const answer = answerFor(input.answers, id)
    return answer ? splitList(answer) : Array.isArray(fallback) ? fallback.filter((item): item is string => typeof item === "string") : []
  }
  return {
    identity: {
      ...identity,
      name: clean(input.channelTitle) || clean(identity.name),
      description: clean(input.channelDescription) || clean(identity.description),
      niche: clean(identity.niche) || input.profile.creatorType.text,
      subNiches: Array.isArray(identity.subNiches) ? identity.subNiches : [],
      competitors: Array.isArray(identity.competitors) ? identity.competitors : [],
    },
    goals: {
      ...goals,
      primaryGoal: explicit("primary_goal", goals.primaryGoal || input.profile.goals.text),
      successDefinition: explicit("success_definition", goals.successDefinition || input.profile.goals.text),
      priorityRanking: Array.isArray(goals.priorityRanking) ? goals.priorityRanking : [],
      offers: Array.isArray(goals.offers) ? goals.offers : [],
      primaryCTA: clean(goals.primaryCTA),
    },
    audience: {
      ...audience,
      idealViewer: explicit("ideal_viewer", audience.idealViewer || input.profile.audience.text),
      experienceLevel: clean(audience.experienceLevel),
      transformation: explicit("audience_transformation", audience.transformation),
      problem: explicit("audience_problem", audience.problem),
      segments: Array.isArray(audience.segments) ? audience.segments : [],
    },
    content: {
      ...content,
      types: explicitList("content_types", content.types),
      frequency: clean(content.frequency),
      bestFormats: explicitList("best_formats", content.bestFormats),
      priorityThemes: Array.isArray(content.priorityThemes) ? content.priorityThemes : [],
      blockedThemes: explicitList("blocked_themes", content.blockedThemes),
      recurringSeriesName: clean(content.recurringSeriesName),
      recurringSeriesDescription: clean(content.recurringSeriesDescription),
      biggestWeakness: explicit("biggest_weakness", content.biggestWeakness),
      mostSuccessfulVideo: explicit("most_successful_video", content.mostSuccessfulVideo || input.topVideoTitle),
    },
    brand: {
      ...brand,
      voice: explicit("brand_voice", brand.voice),
      influences: Array.isArray(brand.influences) ? brand.influences : [],
      creativity: typeof brand.creativity === "number" ? brand.creativity : undefined,
    },
    intelligence: {
      ...intelligence,
      sources: [...new Set([...(Array.isArray(intelligence.sources) ? intelligence.sources : []), "guided_creator_onboarding"])],
      capabilities: Array.isArray(intelligence.capabilities) ? intelligence.capabilities : [],
      signupReason: explicit("signup_reason", intelligence.signupReason),
    },
  }
}

export const buildGuidedCreatorProfile = async (input: {
  channelId: string
  answers: GuidedAnswer[]
  questionText: Record<string, string>
}): Promise<GuidedProfileBuild> => {
  const cache = asRecord(readYouTubeAnalyticsCache())
  const vt = getVtSyncSnapshot()
  const rawProfile = asRecord(cache.profile || cache.channelBaseline)
  const cacheMatches = clean(rawProfile.id || rawProfile.channelId || cache.channelId) === input.channelId
  const syncMatches = clean(vt.channelId) === input.channelId
  const profile = cacheMatches ? rawProfile : {}
  const lifetimeSummary = cacheMatches ? asRecord(cache.channelLifetimeSummary) : {}
  const snapshot = await getChannelScopedBrainSnapshot(input.channelId)
  const snapshotMatches = snapshot.run?.channelId === input.channelId && snapshot.evidencePacket?.channelId === input.channelId
  const matchedKnowledge = snapshot.knowledgeModel?.channelId === input.channelId ? snapshot.knowledgeModel : null
  const videoFacts = collectVideoFacts(input.channelId)
  const analytics = buildCurrentCanonicalAnalyticsInsights({ channelId: input.channelId })
  const channelStats = {
    lifetimeViews: metric(profile, "viewCount", "views", "lifetimeViews") ?? metric(lifetimeSummary, "lifetimeViews", "views") ?? (syncMatches ? metric(asRecord(vt), "channelViewCount") ?? null : null),
    subscribers: metric(profile, "subscriberCount", "subscribers", "currentSubscribers") ?? metric(lifetimeSummary, "currentSubscribers", "subscribers") ?? (syncMatches ? metric(asRecord(vt), "subscriberCount") ?? null : null),
    totalVideos: metric(profile, "videoCount", "totalVideos") ?? metric(lifetimeSummary, "videoCount", "totalVideos") ?? (syncMatches ? metric(asRecord(vt), "channelVideoCount") ?? null : null),
  }
  const channelTitle = clean(profile.title || profile.name || (syncMatches ? vt.channelName : "")) || undefined
  const channelDescription = clean(profile.description || profile.snippet?.description || (syncMatches ? vt.channelDescription : "")) || undefined
  const result = await buildCreatorOnboardingProfile({
    channelId: input.channelId,
    channelTitle,
    channelDescription,
    videos: videoFacts,
    findings: analytics.findings,
    answers: input.answers,
    questionText: input.questionText,
    knownEvidenceIds: [
      ...(snapshotMatches ? (snapshot.evidencePacket?.evidence || []).map(item => item.id) : []),
      ...(matchedKnowledge?.niche || []).flatMap(item => item.evidenceIds || []),
      ...(matchedKnowledge?.secondaryNiches || []).flatMap(item => item.evidenceIds || []),
      ...(matchedKnowledge?.contentPillars || []).flatMap(item => item.evidenceIds || []),
      ...(matchedKnowledge?.topicClusters || []).flatMap(item => item.evidenceIds || []),
      ...(matchedKnowledge?.contentFormats || []).flatMap(item => item.evidenceIds || []),
      ...(matchedKnowledge?.audience || []).flatMap(item => item.evidenceIds || []),
      ...(matchedKnowledge?.visualIdentity || []).flatMap(item => item.evidenceIds || []),
      ...(matchedKnowledge?.creatorCommunication || []).flatMap(item => item.evidenceIds || []),
      ...(matchedKnowledge?.growthOpportunities || []).flatMap(item => item.evidenceIds || []),
      ...(matchedKnowledge?.successDrivers || []).flatMap(item => item.evidenceIds || []),
      ...(matchedKnowledge?.searchLanguage || []).flatMap(item => item.evidenceIds || []),
    ],
    evidenceItems: snapshotMatches ? snapshot.evidencePacket?.evidence || [] : [],
    audienceAnalytics: snapshotMatches ? snapshot.evidencePacket?.audienceAnalytics || [] : [],
    evidenceLimitations: snapshotMatches ? (snapshot.evidencePacket?.skippedInputs || []).map(item => item.reason) : ["Channel evidence packet is unavailable or does not match the connected channel."],
    syncStatus: snapshotMatches ? snapshot.run?.status || "unknown" : "unavailable",
    audienceEvidence: snapshotMatches ? snapshot.evidencePacket?.audienceEvidence as BrainAudienceEvidencePacket | undefined : undefined,
  })
  const gamePlan = await buildGuidedGamePlan({
    channelId: input.channelId,
    profile: result.profile,
    facts: result.facts,
    findings: analytics.findings,
    analyticsLimitations: analytics.limitations,
    knownEvidenceIds: new Set([
      `channel:${input.channelId}`,
      ...videoFacts.map(video => `video:${video.videoId}`),
      ...(snapshotMatches ? (snapshot.evidencePacket?.evidence || []).map(item => item.id) : []),
      ...(snapshotMatches ? (snapshot.evidencePacket?.audienceAnalytics || []).map(item => item.id) : []),
      ...analytics.findings.flatMap(finding => [finding.id, ...finding.evidenceRefs]),
      ...result.profile.goals.evidenceIds,
      ...result.profile.channel.evidenceIds,
      ...result.profile.contentStyle.evidenceIds,
      ...result.profile.audience.evidenceIds,
      ...result.profile.creatorType.evidenceIds,
      ...result.profile.recentActivity.flatMap(claim => claim.evidenceIds),
      ...result.profile.inferredReasons.flatMap(claim => claim.evidenceIds),
      ...result.profile.trajectory.claim.evidenceIds,
    ]),
  })
  // ChannelContextProfile remains the canonical reusable creator context. The onboarding
  // artifact is only the resumable first-read report; edits are persisted through its
  // existing revisioned sync client and are never described as durable while queued.
  let profileSync: CreatorProfileSyncResult = { status: "error", message: "The canonical channel context has not been synced." }
  try {
    const syncClient = createCreatorProfileSyncClient()
    const hydrated = await syncClient.hydrate(input.channelId)
    const canonicalProfile = mapGuidedProfileToChannelContext({
      channelId: input.channelId,
      channelTitle,
      channelDescription,
      profile: result.profile,
      answers: input.answers,
      existingProfile: hydrated.localProfile || hydrated.serverProfile || null,
      topVideoTitle: result.facts.topVideos[0]?.title,
    })
    syncClient.queueProfile(input.channelId, canonicalProfile, hydrated.revision ?? 0)
    profileSync = await syncClient.sync(input.channelId)
  } catch (error) {
    profileSync = { status: "error", message: error instanceof Error ? error.message : "The canonical channel context could not be queued." }
  }

  return {
    result,
    gamePlan: gamePlan.value,
    gamePlanSource: gamePlan.source,
    channelStats,
    audienceAnalytics: snapshotMatches ? snapshot.evidencePacket?.audienceAnalytics || [] : [],
    profileSync,
  }
}

const validateGuidedGamePlan = (
  value: unknown,
  knownEvidenceIds: Set<string>,
): { ok: boolean; plan: GuidedGamePlan } => {
  const raw = asRecord(value)
  const rawSteps = Array.isArray(raw.steps) ? raw.steps : []
  const steps = rawSteps.map(step => {
    const item = asRecord(step)
    return {
      id: clean(item.id),
      title: clean(item.title),
      studioTool: clean(item.studioTool),
      action: clean(item.action),
      whyItMatters: clean(item.whyItMatters),
      successMetric: clean(item.successMetric),
      checkInDays: Number(item.checkInDays),
      impact: Number(item.impact) as 1 | 2 | 3,
      effort: Number(item.effort) as 1 | 2 | 3,
      evidenceIds: Array.isArray(item.evidenceIds) ? item.evidenceIds.map(clean) : [],
      ...(item.insightId ? { insightId: clean(item.insightId) } : {}),
    }
  })
  const plan: GuidedGamePlan = {
    summaryLine: clean(raw.summaryLine),
    steps,
    limitations: Array.isArray(raw.limitations) ? raw.limitations.map(clean).filter(Boolean) : [],
  }
  const allowedTools = new Set([
    "Studio > Analytics > Reach", "Studio > Analytics > Engagement", "Studio > Analytics > Audience",
    "Studio > Content > Test & compare (thumbnails/titles)",
    "Studio > Content > Video details (title, description, tags, chapters)",
    "Studio > Content > Editor (end screens, cards)", "Studio > Playlists",
    "Studio > Customization > Channel layout", "Studio > Community (posts)", "Studio > Comments",
  ])
  const ok =
    plan.summaryLine.length > 0 &&
    steps.length >= 3 && steps.length <= 5 &&
    new Set(steps.map(step => step.id)).size === steps.length &&
    steps.every(step =>
      allowedTools.has(step.studioTool) &&
      Boolean(step.id && step.title && step.studioTool && step.action && step.whyItMatters && step.successMetric) &&
      Number.isInteger(step.checkInDays) && step.checkInDays >= 7 && step.checkInDays <= 28 &&
      [1, 2, 3].includes(step.impact) && [1, 2, 3].includes(step.effort) &&
      step.evidenceIds.length > 0 && step.evidenceIds.every(id => knownEvidenceIds.has(id)),
    )
  return { ok, plan }
}

const buildGuidedGamePlan = async (input: {
  channelId: string
  profile: CreatorOnboardingProfile
  facts: ProfileBuildResult["facts"]
  knownEvidenceIds: Set<string>
  findings: DeterministicAnalyticsInsight[]
  analyticsLimitations: string[]
}): Promise<{ value: GuidedGamePlan; source: "model" | "fallback" }> => {
  const evidenceIds = [...input.knownEvidenceIds]
  const goal = input.profile.goals.text
  const fallbackEvidence = input.facts.topVideos[0]?.videoId
    ? [`video:${input.facts.topVideos[0].videoId}`]
    : [`channel:${input.channelId}`]
  const fallback: GuidedGamePlan = {
    summaryLine: "Start with a few focused reviews, then use the results to choose what to improve next.",
    steps: [
      {
        id: "review-packaging", title: "Review your strongest video", studioTool: "Studio > Content > Video details (title, description, tags, chapters)",
        action: input.facts.topVideos[0]?.title
          ? `Review the title, thumbnail, and description of “${input.facts.topVideos[0].title}” and note one packaging choice worth testing.`
          : "Choose one representative video and review its title, thumbnail, and description before changing anything.",
        whyItMatters: "A clear baseline helps distinguish a deliberate experiment from an unmeasured change.",
        successMetric: "Record the current title, thumbnail, impressions, and click-through rate where available.",
        checkInDays: 14, impact: 2, effort: 1, evidenceIds: fallbackEvidence,
      },
      {
        id: "review-audience", title: "Listen for audience questions", studioTool: "Studio > Comments",
        action: "Review recent viewer comments and note recurring questions or requests before planning the next video.",
        whyItMatters: "Audience language can reveal what viewers want clarified without assuming every comment represents the whole audience.",
        successMetric: "Save three recurring questions or mark this input unavailable if comments are not accessible.",
        checkInDays: 14, impact: 2, effort: 1,
        evidenceIds: input.profile.audience.evidenceIds.length ? input.profile.audience.evidenceIds : [`channel:${input.channelId}`],
      },
      {
        id: "review-goal", title: "Choose one measurable priority", studioTool: "Studio > Analytics > Engagement",
        action: `Use your stated priority (“${goal.replace(/^You said your main goal is: /, "").slice(0, 160)}”) to select one metric to review weekly.`,
        whyItMatters: "A single agreed priority makes the next review more useful than chasing several unrelated metrics.",
        successMetric: "Record the baseline metric and review it again in 14 days.",
        checkInDays: 14, impact: 3, effort: 1, evidenceIds: input.profile.goals.evidenceIds.length ? input.profile.goals.evidenceIds : [`channel:${input.channelId}`],
      },
    ],
    limitations: [
      "This is a starter plan, not a forecast or a promise of growth.",
      ...(input.analyticsLimitations.length ? input.analyticsLimitations : input.findings.length ? [] : ["Canonical time-series findings are not available for this channel yet."]),
    ],
  }
  try {
    const response = await runBrainJsonTask({
      channelId: input.channelId,
      surface: "onboarding",
      assetType: "guided-game-plan",
      capability: "analysis",
      systemInstruction: GAMEPLAN_SYSTEM,
      userText: buildGamePlanUserText({
        profile: input.profile,
        facts: input.facts,
        findings: input.findings,
        goal,
        insightLibrary: [],
        evidenceIds,
      }),
      responseSchema: GAMEPLAN_SCHEMA,
      generation: ONBOARDING_GENERATION_SETTINGS.gamePlan,
      gateway: createOnboardingGateway(),
    })
    const validated = validateGuidedGamePlan(response.value, input.knownEvidenceIds)
    if (validated.ok) return { value: validated.plan, source: "model" }
  } catch {
    // Keep the evidence-linked deterministic plan available when model access is unavailable.
  }
  return { value: fallback, source: "fallback" }
}

export { validateGuidedGamePlan }
