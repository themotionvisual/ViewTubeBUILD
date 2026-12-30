// src/context/guidedQuestions.ts
import { CHANNEL_CONTEXT_QUESTIONS, type ChannelContextQuestion } from "./channelContextQuestions"

export const GUIDED_MIN = 2
export const GUIDED_MAX = 6

export interface HypothesisConfidence { questionId: string; confidence: "high" | "medium" | "low" | "none" }

// Always ask these first; the rest are chosen where evidence is weak.
const ALWAYS = ["primary_goal", "ideal_viewer"]
const CANDIDATES = ["primary_niche", "most_successful_video", "biggest_weakness", "publish_frequency", "brand_voice", "signup_reason"]

export const selectGuidedQuestions = (
  confidences: HypothesisConfidence[],
  max = GUIDED_MAX,
): ChannelContextQuestion[] => {
  const byId = new Map(CHANNEL_CONTEXT_QUESTIONS.map(q => [q.id, q]))
  const conf = new Map(confidences.map(c => [c.questionId, c.confidence]))
  const chosen: string[] = [...ALWAYS]
  for (const id of CANDIDATES) {
    if (chosen.length >= Math.min(max, GUIDED_MAX)) break
    const c = conf.get(id) ?? "none"
    if (c === "high") continue            // evidence already answers it
    chosen.push(id)
  }
  const out = chosen.map(id => byId.get(id)).filter((q): q is ChannelContextQuestion => Boolean(q))
  return out.slice(0, GUIDED_MAX).length >= GUIDED_MIN ? out.slice(0, GUIDED_MAX) : out
}
