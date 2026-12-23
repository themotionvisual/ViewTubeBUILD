import type { ContentBuildPublishTransaction } from "../asset-engine/PublishTransaction"
import type { EvidenceProducer } from "./EvidenceProducer"
import type { EvidenceRecord } from "./EvidenceRecord"

export const MAX_PUBLISHING_EVIDENCE_TRANSACTIONS = 10

/**
 * A publish transaction does not carry a channel id; the ContentBuild does. The caller
 * resolves the channel from the ContentBuild and passes it with the transaction, so this
 * producer never reads a store and never guesses the channel.
 */
export interface PublishingEvidenceInput {
 transaction: ContentBuildPublishTransaction
 channelId: string | null | undefined
 projectId?: string | null
}

const clean = (value: unknown): string => (typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "")

const isoFrom = (value: unknown): string | null => {
 const text = clean(value)
 if (!text) return null
 const parsed = Date.parse(text)
 return Number.isFinite(parsed) ? new Date(parsed).toISOString() : null
}

type StepName = "creator-approval" | "upload-video" | "bind-youtube" | "verify-remote-state"

const stepStatus = (transaction: ContentBuildPublishTransaction, step: StepName): string =>
 clean((transaction.steps as Record<string, { status?: unknown } | undefined> | undefined)?.[step]?.status)

const stepCompletedAt = (transaction: ContentBuildPublishTransaction, step: StepName): string | null =>
 isoFrom((transaction.steps as Record<string, { completedAt?: unknown } | undefined> | undefined)?.[step]?.completedAt)

const ambiguousSteps = (transaction: ContentBuildPublishTransaction): string[] =>
 Object.entries((transaction.steps || {}) as Record<string, { status?: unknown } | undefined>)
  .filter(([, state]) => clean(state?.status) === "ambiguous")
  .map(([name]) => name)

/**
 * Projects local publish transactions into the shared evidence contract. Records describe
 * what the transaction recorded: its status, the approved snapshot, the YouTube video id and
 * the scheduled time. An ambiguous provider write is reported as MISSING (not applied, not
 * confirmed) until it is manually reconciled. Nothing here claims audience results.
 */
export const buildPublishingEvidenceRecords = (
 inputs: readonly PublishingEvidenceInput[] | null | undefined,
 channelId: string | null | undefined,
 options: { maximumTransactions?: number } = {},
): EvidenceRecord[] => {
 const scope = clean(channelId)
 if (!scope || !inputs) return []
 const maximumTransactions = options.maximumTransactions ?? MAX_PUBLISHING_EVIDENCE_TRANSACTIONS
 const ordered = [...inputs]
  .filter((input) => input?.transaction && clean(input.transaction.id) && clean(input.channelId) === scope)
  .sort((left, right) => (Date.parse(right.transaction.updatedAt) || 0) - (Date.parse(left.transaction.updatedAt) || 0))

 const seen = new Set<string>()
 const records: EvidenceRecord[] = []
 let transactions = 0
 for (const input of ordered) {
  if (transactions >= maximumTransactions) break
  const transaction = input.transaction
  const transactionId = clean(transaction.id)
  if (seen.has(transactionId)) continue
  seen.add(transactionId)
  transactions += 1

  const contentBuildId = clean(transaction.contentBuildId) || null
  const projectId = clean(input.projectId) || null
  const snapshotId = clean(transaction.approvedSnapshotId) || null
  const videoId = clean(transaction.youtubeVideoId) || null
  const base = `publishing:${scope}:${transactionId}`
  const common = {
   owner: "publishing" as const,
   sourceRef: `publish-transaction:${transactionId}`,
   sourceSnapshotId: snapshotId,
   channelId: scope,
   projectId,
   contentBuildId,
   entityType: "publish-transaction",
   entityId: transactionId,
   unit: null,
   updatedAt: isoFrom(transaction.updatedAt),
   freshness: "unknown" as const,
  }
  const provenanceFor = (id: string) => ({
   evidenceIds: Array.from(new Set([id, ...(snapshotId ? [snapshotId] : [])])),
   sourceRoute: "publisher",
   sourceVersion: "publishing-evidence-v1",
  })

  const status = clean(transaction.status)
  const ambiguous = ambiguousSteps(transaction)
  const verified = status === "completed" && stepStatus(transaction, "verify-remote-state") === "completed"
  const statusId = `${base}:status`
  const stateLimit = "Publish transaction state is recorded in browser storage; it is not server-authoritative."

  if (ambiguous.length) {
   records.push({
    ...common,
    id: statusId,
    videoId,
    metric: "publication_status",
    value: null,
    epistemicState: "MISSING",
    confidence: 0,
    observedAt: null,
    missingness: ambiguous,
    limitations: [
     `Provider write outcome is ambiguous for: ${ambiguous.join(", ")}. It is not confirmed applied or not applied until manually reconciled.`,
     stateLimit,
    ],
    provenance: provenanceFor(statusId),
   })
  } else if (status) {
   records.push({
    ...common,
    id: statusId,
    videoId,
    metric: "publication_status",
    value: status,
    epistemicState: "OBSERVED",
    confidence: verified ? 1 : null,
    observedAt: verified ? stepCompletedAt(transaction, "verify-remote-state") || isoFrom(transaction.completedAt) : null,
    limitations: verified ? [stateLimit] : [stateLimit, "Remote YouTube state is not verified for this transaction."],
    provenance: provenanceFor(statusId),
   })
  }

  const uploadDone = stepStatus(transaction, "upload-video") === "completed" || stepStatus(transaction, "bind-youtube") === "completed"
  if (videoId && uploadDone && !ambiguous.length) {
   const videoRecordId = `${base}:youtube-video`
   records.push({
    ...common,
    id: videoRecordId,
    videoId,
    metric: "youtube_video_id",
    value: videoId,
    epistemicState: "OBSERVED",
    confidence: verified ? 1 : null,
    observedAt: stepCompletedAt(transaction, "bind-youtube") || stepCompletedAt(transaction, "upload-video"),
    limitations: [stateLimit],
    provenance: provenanceFor(videoRecordId),
   })
  }

  const snapshotHash = clean(transaction.approvedSnapshotHash)
  if (snapshotHash && stepStatus(transaction, "creator-approval") === "completed") {
   const hashRecordId = `${base}:approved-snapshot`
   records.push({
    ...common,
    id: hashRecordId,
    videoId,
    metric: "approved_snapshot_hash",
    value: snapshotHash,
    epistemicState: "USER_PROVIDED",
    confidence: 1,
    observedAt: stepCompletedAt(transaction, "creator-approval"),
    limitations: ["The creator approved this exact snapshot; approval is not evidence of publication or performance."],
    provenance: provenanceFor(hashRecordId),
   })
  }

  const scheduledAt = isoFrom(transaction.assetLock?.scheduledAt)
  if (scheduledAt) {
   const scheduleRecordId = `${base}:scheduled-at`
   records.push({
    ...common,
    id: scheduleRecordId,
    videoId,
    metric: "scheduled_publish_at",
    value: scheduledAt,
    epistemicState: "USER_PROVIDED",
    confidence: 1,
    observedAt: null,
    limitations: ["Planned publish time from the approved snapshot; the video may have been published at a different time."],
    provenance: provenanceFor(scheduleRecordId),
   })
  }
 }
 return records
}

/** Adapter registered in EvidenceProducerRegistry. Requires channel scope. */
export const publishingEvidenceProducer: EvidenceProducer<readonly PublishingEvidenceInput[] | null | undefined> = {
 owner: "publishing",
 requiredScope: ["channelId"],
 project: (inputs, scope) => buildPublishingEvidenceRecords(inputs, scope.channelId),
}
