import type { BrainAudienceAnalyticsEvidence, BrainAudienceEvidencePacket, BrainEvidenceItem } from "../../types"
// src/services/brain/CreatorOnboardingProfileBuilder.ts
// Two layers: deterministic facts (no LLM) -> LLM interpretation (structured, evidence-bound) -> validation -> fallback.
import type { DeterministicAnalyticsInsight } from "./DeterministicAnalyticsInsights"
import { runBrainJsonTask } from "./runtime/BrainJsonTask"
import type { BrainJsonTaskRequest } from "./runtime/BrainJsonTask"
import { auditNumericClaims } from "./numericClaims"
import {
  validateProfile,
  type Confidence,
  type CreatorOnboardingProfile,
  type ProfileClaim,
  type Trajectory,
} from "./CreatorOnboardingProfile"
import type { GuidedAnswer } from "../onboarding/guidedOnboarding"
import { PROFILE_SYSTEM } from "./onboarding/OnboardingPrompts"
import { createOnboardingGateway, ONBOARDING_GENERATION_SETTINGS, ONBOARDING_GEMINI_MODEL } from "./onboarding/onboardingGeminiConfig"

export const PROFILE_PROMPT_VERSION = "creator-onboarding-profile-v1"

export interface ProfileVideoFact {
  videoId: string
  title: string
  publishedAt?: string
  format?: "short" | "long" | string
  views?: number
  performanceScore?: number
  avgViewDurationSec?: number
  ctrPercent?: number
  impressions?: number
  comments?: number
  likes?: number
  description?: string
  thumbnailUrl?: string
  tags?: string[]
}

export interface ProfileBuilderInput {
  channelId: string
  channelTitle?: string
  channelDescription?: string
  videos: ProfileVideoFact[]
  findings: DeterministicAnalyticsInsight[]        // from buildPeriodComparison/Trend/Traffic insights
  answers: GuidedAnswer[]                          // 2-6 onboarding answers
  questionText?: Record<string, string>            // questionId -> prompt, gives answers meaning
  knownEvidenceIds?: string[]                      // ids from ChannelEvidencePacket
  evidenceItems?: BrainEvidenceItem[]
  audienceAnalytics?: BrainAudienceAnalyticsEvidence[]
  evidenceLimitations?: string[]
  syncStatus?: string
  audienceEvidence?: BrainAudienceEvidencePacket | null
  gateway?: BrainJsonTaskRequest["gateway"]
  now?: () => string
}

export interface DeterministicFacts {
  videoCount: number
  shortsShare: number | null
  uploadsLast30d: number
  uploadsPrev30d: number
  daysSinceLastUpload: number | null
  medianViews: number | null
  topVideos: ProfileVideoFact[]
  recentVideos: ProfileVideoFact[]
  bottomVideos: ProfileVideoFact[]
  outliers: { videoId: string; multipleOfMedian: number }[]
  trajectory: Trajectory
  trajectoryEvidence: string[]
}

const DAY = 86_400_000
const median = (xs: number[]) => {
  if (!xs.length) return null
  const s = [...xs].sort((a, b) => a - b)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

export const computeDeterministicFacts = (input: ProfileBuilderInput, nowMs = Date.now()): DeterministicFacts => {
  const vids = input.videos
  const dated = vids.filter(v => v.publishedAt && !Number.isNaN(Date.parse(v.publishedAt)) && Date.parse(v.publishedAt) <= nowMs)
  const t = (v: ProfileVideoFact) => Date.parse(v.publishedAt as string)
  const last30 = dated.filter(v => nowMs - t(v) >= 0 && nowMs - t(v) <= 30 * DAY).length
  const prev30 = dated.filter(v => nowMs - t(v) > 30 * DAY && nowMs - t(v) <= 60 * DAY).length
  const latest = dated.length ? Math.max(...dated.map(t)) : null
  const withViews = vids.filter(v => typeof v.views === "number") as (ProfileVideoFact & { views: number })[]
  const med = median(withViews.map(v => v.views))
  const sorted = [...withViews].sort((a, b) =>
    (Number.isFinite(b.performanceScore) ? b.performanceScore as number : b.views) -
    (Number.isFinite(a.performanceScore) ? a.performanceScore as number : a.views),
  )
  const recentVideos = [...dated].sort((a, b) => Date.parse(b.publishedAt as string) - Date.parse(a.publishedAt as string)).slice(0, 10)
  const formatted = vids.filter(v => v.format)

  // Trajectory comes only from validated deterministic findings on views/watch time.
  const trend = input.findings.filter(f => /view|watch/i.test(f.metric) && f.relativeDeltaPercent !== null)
  let trajectory: Trajectory = "insufficient_data"
  if (trend.length) {
    const avg = trend.reduce((a, f) => a + (f.relativeDeltaPercent as number), 0) / trend.length
    trajectory = avg > 10 ? "growing" : avg < -10 ? "declining" : "flat"
    const hasDirDecline = trend.some(f => f.trend?.direction === "decreasing")
    if (trajectory === "growing" && hasDirDecline) trajectory = "recovering"
  }

  return {
    videoCount: vids.length,
    shortsShare: formatted.length ? formatted.filter(v => v.format === "short").length / formatted.length : null,
    uploadsLast30d: last30,
    uploadsPrev30d: prev30,
    daysSinceLastUpload: latest === null ? null : Math.floor((nowMs - latest) / DAY),
    medianViews: med,
    topVideos: sorted.slice(0, 10),
    recentVideos,
    bottomVideos: sorted.slice(-3),
    outliers: med ? sorted.filter(v => v.views >= med * 3).slice(0, 5).map(v => ({ videoId: v.videoId, multipleOfMedian: Math.round((v.views / med) * 10) / 10 })) : [],
    trajectory,
    trajectoryEvidence: trend.flatMap(f => f.evidenceRefs).slice(0, 8),
  }
}

const claimSchema = {
  type: "object",
  properties: {
    text: { type: "string" },
    evidenceIds: { type: "array", items: { type: "string" } },
    confidence: { type: "string", enum: ["high", "medium", "low"] },
    isHypothesis: { type: "boolean" },
  },
  required: ["text", "evidenceIds", "confidence", "isHypothesis"],
}

export const PROFILE_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    creatorType: claimSchema,
    channel: claimSchema,
    contentStyle: claimSchema,
    audience: claimSchema,
    goals: claimSchema,
    recentActivity: { type: "array", items: claimSchema },
    inferredReasons: { type: "array", items: claimSchema },
    trajectory: {
      type: "object",
      properties: { label: { type: "string", enum: ["growing", "flat", "declining", "recovering", "insufficient_data"] }, claim: claimSchema },
      required: ["label", "claim"],
    },
  },
  required: ["creatorType", "channel", "contentStyle", "audience", "goals", "recentActivity", "inferredReasons", "trajectory"],
}



const buildEvidenceIndex = (input: ProfileBuilderInput, facts: DeterministicFacts) => {
  const ids = new Set<string>(input.knownEvidenceIds || [])
  input.videos.forEach(v => ids.add(`video:${v.videoId}`))
  input.evidenceItems?.forEach(item => ids.add(item.id))
  input.audienceAnalytics?.forEach(item => ids.add(item.id))
  input.findings.forEach(f => { ids.add(f.id); f.evidenceRefs.forEach(r => ids.add(r)) })
  input.answers.forEach(a => ids.add(`answer:${a.questionId}`))
  facts.trajectoryEvidence.forEach(r => ids.add(r))
  input.audienceEvidence?.comments.forEach(comment => {
    ids.add(`comment:${comment.id}`)
    comment.replies.forEach(reply => ids.add(`reply:${reply.id}`))
  })
  input.audienceEvidence?.activities.forEach(activity => ids.add(`activity:${activity.id}`))
  ids.add(`channel:${input.channelId}`)
  return ids
}

const claim = (text: string, evidenceIds: string[], confidence: Confidence, isHypothesis = false): ProfileClaim =>
  ({ text, evidenceIds, confidence, isHypothesis })

/** Deterministic fallback: used when the model is unavailable, key missing, or output fails validation. */
export const buildFallbackProfile = (input: ProfileBuilderInput, facts: DeterministicFacts, id: string, at: string): CreatorOnboardingProfile => {
  const ch = [`channel:${input.channelId}`]
  const top = facts.topVideos[0]
  const goal = input.answers.find(a => a.questionId === "primary_goal" && !a.skipped)
  const vEv = input.videos.slice(0, 3).map(v => `video:${v.videoId}`)
  return {
    id, channelId: input.channelId, createdAt: at,
    creatorType: claim("Not enough evidence yet to classify the creator type.", ch, "low", true),
    channel: claim(`${input.channelTitle || "This channel"} has ${facts.videoCount} videos synced.`, ch, "medium"),
    contentStyle: claim(
      facts.shortsShare === null ? "Format mix is not available yet." : `About ${Math.round(facts.shortsShare * 100)}% of synced videos are Shorts.`,
      vEv.length ? vEv : ch, facts.shortsShare === null ? "low" : "medium"),
    audience: claim("Audience details need the audience datasets to finish syncing.", ch, "low", true),
    goals: claim(goal ? `You said your main goal is: ${goal.value}` : "No goal stated yet.", goal ? ["answer:primary_goal"] : ch, goal ? "high" : "low"),
    recentActivity: [claim(
      facts.daysSinceLastUpload === null ? "Upload dates are unavailable." : `${facts.uploadsLast30d} uploads in the last 30 days; last upload ${facts.daysSinceLastUpload} days ago.`,
      vEv.length ? vEv : ch, "medium")],
    inferredReasons: top ? [claim(`Your top video so far is "${top.title}".`, [`video:${top.videoId}`], "medium", true)] : [],
    trajectory: { label: facts.trajectory, claim: claim(`Trajectory: ${facts.trajectory.replace("_", " ")}.`, facts.trajectoryEvidence.length ? facts.trajectoryEvidence : ch, facts.trajectory === "insufficient_data" ? "low" : "medium") },
    userCorrections: [],
  }
}

const collectText = (p: CreatorOnboardingProfile) =>
  [p.creatorType, p.channel, p.contentStyle, p.audience, p.goals, ...p.recentActivity, ...p.inferredReasons, p.trajectory.claim].map(c => c.text).join(" ")

export interface ProfileBuildResult {
  profile: CreatorOnboardingProfile
  source: "model" | "fallback"
  facts: DeterministicFacts
  problems: string[]
}

export const buildCreatorOnboardingProfile = async (input: ProfileBuilderInput): Promise<ProfileBuildResult> => {
  const at = (input.now || (() => new Date().toISOString()))()
  const id = `profile_${input.channelId}_${Date.parse(at) || 0}`
  const facts = computeDeterministicFacts(input, Date.parse(at) || Date.now())
  const known = buildEvidenceIndex(input, facts)
  const fallback = () => buildFallbackProfile(input, facts, id, at)

  const evidencePayload = {
    facts,
    syncStatus: input.syncStatus || "unknown",
    limitations: input.evidenceLimitations || [],
    channelEvidence: (input.evidenceItems || []).slice(0, 80).map(item => ({
      id: item.id, source: item.source, label: item.label, summary: item.summary,
      confidence: item.confidence, videoId: item.videoId, observedAt: item.observedAt,
    })),
    audienceAnalytics: (input.audienceAnalytics || []).slice(0, 40).map(item => ({
      id: item.id, source: item.source, label: item.label, summary: item.summary,
      confidence: item.confidence, observedAt: item.observedAt,
    })),
    findings: input.findings.map(f => ({ id: f.id, label: f.label, metric: f.metric, observedFact: f.observedFact, trend: f.trend, evidenceRefs: f.evidenceRefs, limitations: f.limitations })),
    videos: Array.from(new Map([...facts.topVideos, ...facts.recentVideos].map(video => [video.videoId, video])).values()),
    channel: { id: input.channelId, title: input.channelTitle, description: input.channelDescription?.slice(0, 600) },
    answers: input.answers.filter(a => !a.skipped).map(a => ({ id: `answer:${a.questionId}`, question: input.questionText?.[a.questionId], answer: a.value })),
    audienceEvidence: input.audienceEvidence ? {
      comments: input.audienceEvidence.comments.map(comment => ({
        id: `comment:${comment.id}`, videoId: comment.videoId, text: comment.text,
        likeCount: comment.likeCount, publishedAt: comment.publishedAt,
        replies: comment.replies.map(reply => ({ id: `reply:${reply.id}`, text: reply.text, likeCount: reply.likeCount, publishedAt: reply.publishedAt })),
      })),
      activities: input.audienceEvidence.activities.map(activity => ({ id: `activity:${activity.id}`, type: activity.type, title: activity.title, text: activity.text, publishedAt: activity.publishedAt })),
      coverage: input.audienceEvidence.coverage,
    } : null,
    evidenceIds: [...known],
  }

  const attempt = async (repairNote?: string) => {
    const res = await runBrainJsonTask<Omit<CreatorOnboardingProfile, "id" | "channelId" | "createdAt" | "userCorrections">>({
      channelId: input.channelId,
      surface: "onboarding",
      assetType: "onboarding-profile",
      capability: "analysis",
      systemInstruction: PROFILE_SYSTEM,
      userText: ["PROMPT FAMILY: analytics", `PROMPT VERSION: ${PROFILE_PROMPT_VERSION}`,
        "Describe the creator, channel, content style, audience, goals, recent activity, likely reasons, and trajectory.",
        repairNote ? `REPAIR: ${repairNote}` : "", "EVIDENCE:", JSON.stringify(evidencePayload)].join("\n"),
      responseSchema: PROFILE_RESPONSE_SCHEMA,
      model: ONBOARDING_GEMINI_MODEL,
      generation: ONBOARDING_GENERATION_SETTINGS.profile,
      gateway: input.gateway ?? createOnboardingGateway(),
    })
    const v = res.value
    const profile: CreatorOnboardingProfile = {
      id, channelId: input.channelId, createdAt: at, userCorrections: [],
      ...v,
      inferredReasons: (v.inferredReasons || []).map(c => ({ ...c, isHypothesis: true, confidence: c.confidence === "high" ? "medium" : c.confidence })),
    }
    const problems = validateProfile(profile, known).problems
    const audit = auditNumericClaims({ text: collectText(profile), evidence: evidencePayload })
    audit.fabricated.forEach(c => problems.push(`unsupported number: ${c.token}`))
    return { profile, problems }
  }

  try {
    let r = await attempt()
    if (r.problems.length) r = await attempt(r.problems.slice(0, 6).join("; "))
    if (r.problems.length) return { profile: fallback(), source: "fallback", facts, problems: r.problems }
    return { profile: r.profile, source: "model", facts, problems: [] }
  } catch (e) {
    return { profile: fallback(), source: "fallback", facts, problems: [e instanceof Error ? e.message : "model error"] }
  }
}
