import type { BrainRecommendationDecision } from "./BrainRecommendationDecisionLedger"

export interface RejectedDirection {
 recommendationId: string
 recommendationEventId: string
 originalOutputRef: string | null
 note: string | null
 decidedAt: number
 evidenceIds: string[]
}

export interface RecommendationCandidate {
 recommendationId?: string | null
 outputRef?: string | null
}

/**
 * Directions the creator rejected for a project. The latest decision on a
 * recommendation wins, so a later accept, modify or defer lifts the rejection.
 * Reads decisions already recorded by the decision ledger; stores nothing.
 */
export const getRejectedDirections = (
 decisions: BrainRecommendationDecision[],
 input: { channelId: string; projectId: string | null },
): RejectedDirection[] => {
 const latest = new Map<string, BrainRecommendationDecision>()
 for (const decision of decisions) {
  if (decision.channelId !== input.channelId) continue
  if ((decision.projectId ?? null) !== input.projectId) continue
  const current = latest.get(decision.recommendationId)
  if (!current || decision.decidedAt > current.decidedAt) latest.set(decision.recommendationId, decision)
 }
 return [...latest.values()]
  .filter((decision) => decision.decision === "reject")
  .sort((left, right) => right.decidedAt - left.decidedAt)
  .map((decision) => ({
   recommendationId: decision.recommendationId,
   recommendationEventId: decision.recommendationEventId,
   originalOutputRef: decision.originalOutputRef,
   note: decision.note,
   decidedAt: decision.decidedAt,
   evidenceIds: [...decision.evidenceIds],
  }))
}

/** Split new candidates into kept and excluded (previously rejected) ones. */
export const filterRejectedRecommendations = <T extends RecommendationCandidate>(
 candidates: T[],
 rejected: RejectedDirection[],
): { kept: T[]; excluded: Array<{ candidate: T; reason: string }> } => {
 const ids = new Set(rejected.map((item) => item.recommendationId))
 const refs = new Set(rejected.map((item) => item.originalOutputRef).filter((ref): ref is string => Boolean(ref)))
 const kept: T[] = []
 const excluded: Array<{ candidate: T; reason: string }> = []
 for (const candidate of candidates) {
  const matchesId = Boolean(candidate.recommendationId && ids.has(candidate.recommendationId))
  const matchesRef = Boolean(candidate.outputRef && refs.has(candidate.outputRef))
  if (matchesId || matchesRef) excluded.push({ candidate, reason: "Previously rejected for this project." })
  else kept.push(candidate)
 }
 return { kept, excluded }
}
