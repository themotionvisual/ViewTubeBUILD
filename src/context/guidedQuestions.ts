// Adaptive first-run projection over the canonical channel-context registry.
import { CHANNEL_CONTEXT_QUESTIONS, type ChannelContextQuestion } from "./channelContextQuestions"

export const GUIDED_MIN = 2
export const GUIDED_MAX = 6

export interface HypothesisConfidence {
  questionId: string
  confidence: "high" | "medium" | "low" | "none"
  /** Provenance matters: analytics cannot answer creator intent or preferences. */
  source?: "creator" | "analytics" | "model"
}

const CREATOR_INTENT_QUESTIONS = new Set([
  "primary_goal", "ideal_viewer", "success_definition", "blocked_themes",
  "brand_voice", "signup_reason",
])
const PRIORITY_ORDER = [
  "primary_goal", "ideal_viewer", "primary_niche", "biggest_weakness",
  "success_definition", "content_types", "publish_frequency", "brand_voice",
  "most_successful_video", "priority_themes", "blocked_themes", "best_formats",
  "viewer_problem", "transformation", "signup_reason",
]

const isResolved = (questionId: string, confidence: HypothesisConfidence | undefined): boolean => {
  if (!confidence || confidence.confidence !== "high") return false
  if (CREATOR_INTENT_QUESTIONS.has(questionId)) return confidence.source === "creator"
  return true
}

/**
 * Selects 2–6 high-value questions without asking the creator to repeat facts
 * already established by reliable evidence. Analytics/model confidence never
 * substitutes for creator-stated goals, audience intent, or preferences.
 */
export const selectGuidedQuestions = (
  confidences: HypothesisConfidence[] = [],
  max = GUIDED_MAX,
): ChannelContextQuestion[] => {
  const limit = Math.max(GUIDED_MIN, Math.min(GUIDED_MAX, Math.floor(Number.isFinite(max) ? max : GUIDED_MAX)))
  const byId = new Map(CHANNEL_CONTEXT_QUESTIONS.map(question => [question.id, question]))
  const confidenceById = new Map(confidences.map(item => [item.questionId, item]))
  const selected: string[] = []
  const add = (id: string) => {
    if (selected.length >= limit || selected.includes(id) || !byId.has(id)) return
    const confidence = confidenceById.get(id)
    if (isResolved(id, confidence)) return
    selected.push(id)
  }

  // Creator intent is the one thing channel analytics cannot decide for them.
  PRIORITY_ORDER.forEach(add)

  // If reliable creator answers already cover the initial questions, still use
  // the smallest number of useful clarification prompts rather than an empty chat.
  if (selected.length < GUIDED_MIN) {
    for (const id of ["offers", "cta", "segments", "recurring_series_name", "competitors", "creativity_scale"]) {
      add(id)
      if (selected.length >= GUIDED_MIN) break
    }
  }

  return selected.map(id => byId.get(id)).filter((question): question is ChannelContextQuestion => Boolean(question))
}
