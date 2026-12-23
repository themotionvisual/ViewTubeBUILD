import type { EvidenceAssessment } from "./BrainEvidenceAssessment"
import type { EvidenceSourceRead } from "./BrainEvidenceIntake"
import type { BrainEvidenceQuestionPlan } from "./BrainEvidenceQuestions"

/**
 * Pure readers for turn-bound evidence receipt fields stored on conversation turn metadata.
 * They never re-run intake or invent records. Malformed metadata yields null / empty, not guesses.
 */

const isObject = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value)

export const assessmentVerdictLabel = (verdict: EvidenceAssessment["verdict"] | string | undefined): string => {
  switch (verdict) {
    case "complete":
      return "Assessment: complete"
    case "partial":
      return "Assessment: partial"
    case "insufficient":
      return "Assessment: insufficient"
    case "contradictory":
      return "Assessment: contradictory"
    default:
      return "Assessment: unavailable"
  }
}

export const sourceReadStatusLabel = (status: EvidenceSourceRead["status"] | string | undefined): string => {
  switch (status) {
    case "available":
      return "Available"
    case "empty":
      return "Empty"
    case "not_scoped":
      return "Not scoped"
    case "unavailable":
      return "Unavailable"
    case "failed":
      return "Failed"
    default:
      return "Unknown"
  }
}

export const readTurnEvidenceSourceReads = (metadata: unknown): EvidenceSourceRead[] | null => {
  if (!isObject(metadata)) return null
  const value = metadata.evidenceSourceReads
  if (!Array.isArray(value)) return null
  const rows: EvidenceSourceRead[] = []
  for (const entry of value) {
    if (!isObject(entry)) continue
    const owner = entry.owner
    const status = entry.status
    if (typeof owner !== "string" || typeof status !== "string") continue
    const recordCount = typeof entry.recordCount === "number" && Number.isFinite(entry.recordCount) ? entry.recordCount : 0
    const row: EvidenceSourceRead = {
      owner: owner as EvidenceSourceRead["owner"],
      status: status as EvidenceSourceRead["status"],
      recordCount,
    }
    if (typeof entry.reason === "string" && entry.reason) row.reason = entry.reason
    if (typeof entry.label === "string" && entry.label) row.label = entry.label
    rows.push(row)
  }
  return rows
}

export const readTurnEvidenceAssessment = (metadata: unknown): EvidenceAssessment | null => {
  if (!isObject(metadata)) return null
  const value = metadata.evidenceAssessment
  if (!isObject(value)) return null
  if (typeof value.verdict !== "string") return null
  if (typeof value.total !== "number") return null
  if (!Array.isArray(value.byOwner)) return null
  if (typeof value.value !== "string") return null
  if (!Array.isArray(value.meaning)) return null
  return value as unknown as EvidenceAssessment
}

export const readTurnEvidenceQuestionPlan = (metadata: unknown): BrainEvidenceQuestionPlan | null => {
  if (!isObject(metadata)) return null
  const value = metadata.evidenceQuestionPlan
  if (!isObject(value)) return null
  if (typeof value.channelId !== "string") return null
  if (!Array.isArray(value.questions)) return null
  if (!Array.isArray(value.blockedOwners)) return null
  if (!Array.isArray(value.degradedOwners)) return null
  return value as unknown as BrainEvidenceQuestionPlan
}

export const readTurnFallbackReason = (metadata: unknown): string | null => {
  if (!isObject(metadata)) return null
  const value = metadata.fallbackReason
  return typeof value === "string" && value ? value : null
}
