import type { BrainConfidenceLevel } from "../../types"
import type {
 ChannelKnowledgeProjection,
 ChannelKnowledgeRecord,
} from "./ChannelKnowledgeProjection"

export type KnowledgeReviewAction = "confirm" | "edit" | "retire"

export type KnowledgeReviewSection =
 | "creator_stated"
 | "inferred"
 | "hypotheses"
 | "learning_candidates"
 | "inactive"

export const KNOWLEDGE_REVIEW_SECTION_ORDER: readonly KnowledgeReviewSection[] = [
 "creator_stated",
 "inferred",
 "hypotheses",
 "learning_candidates",
 "inactive",
]

export interface KnowledgeReviewEntry {
 record: ChannelKnowledgeRecord
 section: KnowledgeReviewSection
 /**
  * Actions the creator may request. They are requests: edit supersedes (never
  * overwrites), retire uses undo, and confirm asks for review. None of them
  * promotes knowledge on its own.
  */
 actions: KnowledgeReviewAction[]
 caveats: string[]
}

export interface KnowledgeExplanation {
 id: string
 statement: string
 source: ChannelKnowledgeRecord["source"]
 scope: string
 section: KnowledgeReviewSection
 confirmationState: ChannelKnowledgeRecord["confirmationState"]
 supersedesId: string | null
 supersededById: string | null
 evidence: Array<{ id: string; label: string | null; resolved: boolean }>
 caveats: string[]
}

const INACTIVE_STATES = new Set<ChannelKnowledgeRecord["lifecycleState"]>([
 "superseded",
 "undone",
 "rejected",
])

const sectionFor = (record: ChannelKnowledgeRecord): KnowledgeReviewSection => {
 if (INACTIVE_STATES.has(record.lifecycleState)) return "inactive"
 if (record.source === "learning_candidate") return "learning_candidates"
 if (record.source === "channel_knowledge_model") return "hypotheses"
 return record.confirmationState === "explicit" ? "creator_stated" : "inferred"
}

const actionsFor = (
 record: ChannelKnowledgeRecord,
 section: KnowledgeReviewSection,
): KnowledgeReviewAction[] => {
 if (section === "hypotheses") return ["confirm"]
 if (record.source !== "brain_memory_claim") return []
 if (section === "inferred") return ["confirm", "edit", "retire"]
 if (section === "creator_stated") return ["edit", "retire"]
 return []
}

const caveatsFor = (
 record: ChannelKnowledgeRecord,
 section: KnowledgeReviewSection,
): string[] => {
 const caveats: string[] = []
 if (record.contradiction) caveats.push("Conflicts with other knowledge; resolve before relying on it.")
 if (record.lifecycleState === "stale") caveats.push("Past its validity window.")
 if (section === "inferred") caveats.push("Inferred, not confirmed by the creator.")
 if (section === "hypotheses") caveats.push("Hypothesis from channel analysis; not confirmed.")
 if (section === "learning_candidates") caveats.push("Learning candidate; not validated. Approval permits profile review only.")
 if (record.lifecycleState === "superseded") caveats.push("Replaced by a newer entry.")
 if (record.lifecycleState === "undone") caveats.push("Retired by the creator.")
 if (record.lifecycleState === "rejected") caveats.push("Rejected during review.")
 if (!record.evidenceRefs.length) caveats.push("No evidence references attached.")
 return caveats
}

const confidenceRank = (confidence: BrainConfidenceLevel): number =>
 confidence === "high" ? 3 : confidence === "medium" ? 2 : confidence === "low" ? 1 : 0

const timeValue = (value: string): number => {
 const parsed = Date.parse(value)
 return Number.isFinite(parsed) ? parsed : 0
}

/**
 * Pure view-model for the editable Channel Knowledge page. Reads a projection;
 * writes nothing and introduces no storage.
 */
export const buildKnowledgeReviewEntries = (
 projection: ChannelKnowledgeProjection,
 options: { includeInactive?: boolean } = {},
): KnowledgeReviewEntry[] => {
 const entries = projection.records
  .filter((record) => record.channelId === projection.channelId)
  .map((record) => {
   const section = sectionFor(record)
   return { record, section, actions: actionsFor(record, section), caveats: caveatsFor(record, section) }
  })
  .filter((entry) => options.includeInactive || entry.section !== "inactive")

 return entries.sort((left, right) => {
  const sectionDelta = KNOWLEDGE_REVIEW_SECTION_ORDER.indexOf(left.section) - KNOWLEDGE_REVIEW_SECTION_ORDER.indexOf(right.section)
  if (sectionDelta) return sectionDelta
  const confidenceDelta = confidenceRank(right.record.confidence) - confidenceRank(left.record.confidence)
  if (confidenceDelta) return confidenceDelta
  return timeValue(right.record.updatedAt) - timeValue(left.record.updatedAt)
 })
}

export const groupKnowledgeReviewEntries = (
 entries: KnowledgeReviewEntry[],
): Record<KnowledgeReviewSection, KnowledgeReviewEntry[]> => {
 const grouped: Record<KnowledgeReviewSection, KnowledgeReviewEntry[]> = {
  creator_stated: [],
  inferred: [],
  hypotheses: [],
  learning_candidates: [],
  inactive: [],
 }
 for (const entry of entries) grouped[entry.section].push(entry)
 return grouped
}

/**
 * Answers "why does the Brain think this?" for one entry. Evidence ids that
 * cannot be labeled stay visible as unresolved instead of being dropped.
 */
export const explainKnowledgeEntry = (
 entry: KnowledgeReviewEntry,
 evidenceLabels: Record<string, string> = {},
): KnowledgeExplanation => ({
 id: entry.record.id,
 statement: entry.record.statement,
 source: entry.record.source,
 scope: entry.record.scope,
 section: entry.section,
 confirmationState: entry.record.confirmationState,
 supersedesId: entry.record.supersedesId,
 supersededById: entry.record.supersededById,
 evidence: Array.from(new Set(entry.record.evidenceRefs)).map((id) => ({
  id,
  label: evidenceLabels[id] ?? null,
  resolved: Object.prototype.hasOwnProperty.call(evidenceLabels, id),
 })),
 caveats: entry.caveats,
})
