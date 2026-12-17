import type { KnowledgeReviewEntry } from "./ChannelKnowledgeReview"

export const KNOWLEDGE_EXPORT_VERSION = "vt-channel-knowledge-export-v1"

export interface KnowledgeEntryPermissions {
 /** When false the entry is kept but must not be sent to the model. */
 aiUse: boolean
 /** When false the entry is left out of exports. */
 exportable: boolean
}

export interface KnowledgeExportEntry {
 id: string
 statement: string
 knowledgeClass: string
 scope: string
 confidence: string
 evidenceRefs: string[]
 confirmationState: string | null
 aiUse: boolean
}

export interface KnowledgeExport {
 version: typeof KNOWLEDGE_EXPORT_VERSION
 channelId: string
 exportedAt: string
 entries: KnowledgeExportEntry[]
}

const EXPORTABLE_SECTIONS = new Set(["creator_stated", "inferred"])

/**
 * Builds a portable snapshot of confirmed and inferred knowledge. Hypotheses,
 * candidates and inactive entries are never exported as knowledge.
 */
export const buildKnowledgeExport = (
 entries: KnowledgeReviewEntry[],
 input: {
  channelId: string
  exportedAt: string
  permissions?: Record<string, Partial<KnowledgeEntryPermissions>>
 },
): KnowledgeExport => ({
 version: KNOWLEDGE_EXPORT_VERSION,
 channelId: input.channelId,
 exportedAt: input.exportedAt,
 entries: entries
  .filter((entry) => EXPORTABLE_SECTIONS.has(entry.section) && entry.record.channelId === input.channelId)
  .filter((entry) => input.permissions?.[entry.record.id]?.exportable !== false)
  .map((entry) => ({
   id: entry.record.id,
   statement: entry.record.statement,
   knowledgeClass: entry.record.knowledgeClass,
   scope: entry.record.scope,
   confidence: String(entry.record.confidence),
   evidenceRefs: [...entry.record.evidenceRefs],
   confirmationState: entry.record.confirmationState,
   aiUse: input.permissions?.[entry.record.id]?.aiUse !== false,
  })),
})

export interface KnowledgeImportResult {
 /** Proposals for creator review. Importing never promotes knowledge. */
 proposals: KnowledgeExportEntry[]
 rejected: Array<{ index: number; reason: string }>
 error: string | null
}

const CONFIDENCE_VALUES = new Set(["high", "medium", "low"])

const isRecord = (value: unknown): value is Record<string, unknown> =>
 value !== null && typeof value === "object" && !Array.isArray(value)

export const parseKnowledgeImport = (raw: unknown, expectedChannelId: string): KnowledgeImportResult => {
 const fail = (error: string): KnowledgeImportResult => ({ proposals: [], rejected: [], error })
 if (!isRecord(raw)) return fail("Import file is not a valid export.")
 if (raw.version !== KNOWLEDGE_EXPORT_VERSION) return fail("Unsupported export version.")
 if (raw.channelId !== expectedChannelId) return fail("Export belongs to a different channel.")
 if (!Array.isArray(raw.entries)) return fail("Export has no entries list.")

 const proposals: KnowledgeExportEntry[] = []
 const rejected: Array<{ index: number; reason: string }> = []
 const seen = new Set<string>()
 raw.entries.forEach((item, index) => {
  if (!isRecord(item)) return void rejected.push({ index, reason: "Entry is not an object." })
  const id = typeof item.id === "string" ? item.id.trim() : ""
  const statement = typeof item.statement === "string" ? item.statement.trim() : ""
  if (!id) return void rejected.push({ index, reason: "Missing id." })
  if (!statement) return void rejected.push({ index, reason: "Missing statement." })
  if (seen.has(id)) return void rejected.push({ index, reason: "Duplicate id." })
  if (typeof item.confidence !== "string" || !CONFIDENCE_VALUES.has(item.confidence)) {
   return void rejected.push({ index, reason: "Invalid confidence." })
  }
  if (!Array.isArray(item.evidenceRefs) || !item.evidenceRefs.every((ref) => typeof ref === "string")) {
   return void rejected.push({ index, reason: "Invalid evidence references." })
  }
  seen.add(id)
  proposals.push({
   id,
   statement,
   knowledgeClass: typeof item.knowledgeClass === "string" ? item.knowledgeClass : "FACT",
   scope: typeof item.scope === "string" ? item.scope : "channel",
   confidence: item.confidence,
   evidenceRefs: item.evidenceRefs as string[],
   confirmationState: typeof item.confirmationState === "string" ? item.confirmationState : null,
   aiUse: item.aiUse !== false,
  })
 })
 return { proposals, rejected, error: null }
}
