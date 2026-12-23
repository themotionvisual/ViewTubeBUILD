import type { BrainOutcomeRecord } from "./BrainOutcomeLedger"
import type { EvidenceProducer } from "./EvidenceProducer"
import type { EvidenceRecord } from "./EvidenceRecord"

export const MAX_OUTCOME_EVIDENCE_RECORDS = 20

const clean = (value: unknown): string => (typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "")

const isoFrom = (milliseconds: unknown): string | null => {
 if (typeof milliseconds !== "number" || !Number.isFinite(milliseconds) || milliseconds <= 0) return null
 const date = new Date(milliseconds)
 return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

const strings = (value: unknown): string[] =>
 Array.isArray(value) ? value.filter((item): item is string => typeof item === "string" && item.trim().length > 0) : []

/**
 * Projects the Brain outcome ledger into the shared evidence contract. Each record states
 * that a workflow outcome (accepted, rejected, corrected, completed, abandoned) was recorded.
 * It is not measured audience performance. Free-text summaries are deliberately not copied.
 * Fails closed: records without a matching channel id are dropped. No new storage.
 */
export const buildOutcomeEvidenceRecords = (
 outcomes: readonly BrainOutcomeRecord[] | null | undefined,
 channelId: string | null | undefined,
 options: { maximumRecords?: number } = {},
): EvidenceRecord[] => {
 const scope = clean(channelId)
 if (!scope || !outcomes) return []
 const maximumRecords = options.maximumRecords ?? MAX_OUTCOME_EVIDENCE_RECORDS
 const ordered = [...outcomes]
  .filter((outcome) => outcome && clean(outcome.id) && clean(outcome.channelId) === scope)
  .sort((left, right) => (right.createdAt || 0) - (left.createdAt || 0))

 const seen = new Set<string>()
 const records: EvidenceRecord[] = []
 for (const outcome of ordered) {
  if (records.length >= maximumRecords) break
  const outcomeId = clean(outcome.id)
  const kind = clean(outcome.outcome)
  const id = `outcome:${scope}:${outcomeId}`
  if (!kind || seen.has(id)) continue
  seen.add(id)

  const publishedVideoId = clean(outcome.publishedVideoId) || null
  const limitations = [
   "Recorded workflow outcome (creator decision or completion); not measured audience performance.",
   "The outcome ledger is browser-local and capped at 500 records; absence of an outcome is not evidence that none occurred.",
  ]
  if (publishedVideoId && !clean(outcome.publishTransactionId)) {
   limitations.push("A published video id is recorded without a publish transaction; publication lineage is unverified.")
  }

  records.push({
   id,
   owner: "outcomes",
   sourceRef: `brain-outcome:${outcomeId}`,
   sourceSnapshotId: null,
   channelId: scope,
   projectId: clean(outcome.projectId) || null,
   contentBuildId: clean(outcome.contentBuildId) || null,
   videoId: publishedVideoId,
   assetId: clean(outcome.assetId) || null,
   entityType: "brain-outcome",
   entityId: outcomeId,
   metric: "outcome",
   value: kind,
   unit: null,
   freshness: "unknown",
   epistemicState: "USER_PROVIDED",
   confidence: null,
   observedAt: isoFrom(outcome.createdAt),
   limitations,
   provenance: {
    evidenceIds: Array.from(new Set([id, ...strings(outcome.evidenceIds), ...strings(outcome.analyticsCheckpointIds)])),
    sourceRoute: "brain-outcomes",
    sourceVersion: "outcome-evidence-v1",
   },
  })
 }
 return records
}

/** Adapter registered in EvidenceProducerRegistry. Requires channel scope. */
export const outcomesEvidenceProducer: EvidenceProducer<readonly BrainOutcomeRecord[] | null | undefined> = {
 owner: "outcomes",
 requiredScope: ["channelId"],
 project: (outcomes, scope) => buildOutcomeEvidenceRecords(outcomes, scope.channelId),
}
