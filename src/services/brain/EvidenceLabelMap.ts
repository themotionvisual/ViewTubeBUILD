import type { EvidenceRecord } from "./EvidenceRecord"

/**
 * Readable labels for evidence ids, for explainKnowledgeEntry and answer evidence links.
 * Records are never altered or dropped; an id with no record stays unresolved at the caller.
 */
export const buildEvidenceLabels = (records: readonly EvidenceRecord[]): Record<string, string> => {
 const labels = Object.create(null) as Record<string, string>
 for (const record of records) {
  if (Object.prototype.hasOwnProperty.call(labels, record.id)) continue
  const what = String(record.metric || record.sourceRef || record.id).trim()
  labels[record.id] = `${record.owner}: ${what} [${record.epistemicState}]`
 }
 return labels
}
