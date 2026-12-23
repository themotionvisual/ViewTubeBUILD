import type { ContentBuildMetadataHistoryEntry } from "../asset-engine/contracts"
import type { EvidenceProducer } from "./EvidenceProducer"
import type { EvidenceRecord } from "./EvidenceRecord"

export const MAX_METADATA_CHANGE_RECORDS = 20
export const MAX_METADATA_FIELD_NAME_LENGTH = 60
export const MAX_METADATA_FIELDS_LISTED = 10

/**
 * A metadata history entry carries a ContentBuild id but no channel id. The caller resolves
 * the channel from that same ContentBuild and passes both, so this producer never reads a
 * store and never guesses the channel. A ContentBuild id mismatch fails closed.
 */
export interface MetadataChangeEvidenceInput {
 entry: ContentBuildMetadataHistoryEntry
 contentBuildId: string | null | undefined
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

const changedFieldNames = (entry: ContentBuildMetadataHistoryEntry): string[] => {
 if (!Array.isArray(entry.fields)) return []
 const names = entry.fields
  .map((field) => clean(field?.field).slice(0, MAX_METADATA_FIELD_NAME_LENGTH))
  .filter(Boolean)
 return Array.from(new Set(names)).slice(0, MAX_METADATA_FIELDS_LISTED)
}

/**
 * Projects ContentBuild metadata history into the shared evidence contract, owned by
 * publishing. Each record states that a change to named fields was logged, with its
 * operation and time. Before and after values are not copied. The record says nothing about
 * performance; before/after analytics comparisons are a derived signal over analytics-canon.
 */
export const buildMetadataChangeEvidenceRecords = (
 inputs: readonly MetadataChangeEvidenceInput[] | null | undefined,
 channelId: string | null | undefined,
 options: { maximumRecords?: number } = {},
): EvidenceRecord[] => {
 const scope = clean(channelId)
 if (!scope || !Array.isArray(inputs)) return []
 const maximumRecords = options.maximumRecords ?? MAX_METADATA_CHANGE_RECORDS
 const ordered = inputs
  .filter((input) => {
   const entry = input?.entry
   if (!entry || !clean(entry.metadataVersionId)) return false
   const build = clean(entry.contentBuildId)
   return clean(input.channelId) === scope && build !== "" && build === clean(input.contentBuildId)
  })
  .sort((left, right) => (Date.parse(right.entry.occurredAt) || 0) - (Date.parse(left.entry.occurredAt) || 0))

 const seen = new Set<string>()
 const records: EvidenceRecord[] = []
 for (const input of ordered) {
  if (records.length >= maximumRecords) break
  const entry = input.entry
  const versionId = clean(entry.metadataVersionId)
  const names = changedFieldNames(entry)
  const id = `publishing:${scope}:metadata:${versionId}`
  if (!names.length || seen.has(id)) continue
  seen.add(id)
  const snapshotId = clean(entry.approvedSnapshotId) || null
  const occurredAt = isoFrom(entry.occurredAt)
  const entryEvidenceIds = Array.isArray(entry.evidenceIds)
   ? entry.evidenceIds.map((value: unknown) => clean(value)).filter(Boolean)
   : []
  records.push({
   id,
   owner: "publishing",
   sourceRef: `metadata-version:${versionId}`,
   sourceSnapshotId: snapshotId,
   channelId: scope,
   projectId: clean(input.projectId) || null,
   contentBuildId: clean(entry.contentBuildId),
   videoId: clean(entry.publishedVideoId) || null,
   entityType: "metadata-version",
   entityId: versionId,
   metric: "metadata_change",
   value: `${clean(entry.operation) || "change"}: ${names.join(", ")}`,
   unit: null,
   freshness: "unknown",
   epistemicState: "OBSERVED",
   confidence: null,
   observedAt: occurredAt,
   updatedAt: occurredAt,
   limitations: [
    "Records that a metadata change was logged on the ContentBuild; it is not verified against YouTube and says nothing about performance.",
    "Only the names of changed fields are copied; before and after values are not.",
   ],
   provenance: {
    evidenceIds: Array.from(new Set([id, ...(snapshotId ? [snapshotId] : []), ...entryEvidenceIds])),
    sourceRoute: "content-build-metadata-history",
    sourceVersion: "metadata-change-evidence-v1",
   },
  })
 }
 return records
}

/** Adapter for the publishing owner. Requires channel scope. */
export const metadataChangeEvidenceProducer: EvidenceProducer<readonly MetadataChangeEvidenceInput[] | null | undefined> = {
 owner: "publishing",
 requiredScope: ["channelId"],
 project: (inputs, scope) => buildMetadataChangeEvidenceRecords(inputs, scope.channelId),
}
