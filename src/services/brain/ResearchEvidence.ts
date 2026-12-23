import type { BrainResponseCitation } from "../../types"
import type { EvidenceProducer } from "./EvidenceProducer"
import type { EvidenceRecord } from "./EvidenceRecord"

/**
 * Grounded external research projected as evidence. Each record owns exactly one citation:
 * the citation URL is the source reference and the citation id is declared in provenance, so
 * an answer's external claims are auditable next to the channel's own evidence.
 *
 * These records are channel-less on purpose. They say what an external source states; they
 * never measure this channel's performance, and attributing them to a channel would be the
 * misattribution the evidence contract forbids. Uncited research text produces no record:
 * text without a source is not evidence.
 */
export interface ResearchEvidenceInput {
 /** Text the grounded researcher returned, when available. */
 text?: string | null
 citations: readonly BrainResponseCitation[]
}

export const RESEARCH_EVIDENCE_LIMITATIONS = {
 external: "External source; not measured channel performance.",
 communityEdited: "Community-edited source; verify before relying on specifics.",
} as const

export const RESEARCH_EVIDENCE_MAX_AGE_DAYS = 30

const clean = (value: unknown): string => (typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "")

const parsedTime = (value: unknown): number | null => {
 if (typeof value !== "string") return null
 const parsed = Date.parse(value)
 return Number.isFinite(parsed) ? parsed : null
}

export const buildResearchEvidenceRecords = (
 input: ResearchEvidenceInput | null | undefined,
): EvidenceRecord[] => {
 const citations = input?.citations ?? []
 const entries = citations
  .filter((citation) => citation && clean(citation.url))
  .map((citation) => ({ citation, url: clean(citation.url), accessed: parsedTime(citation.accessedAt) }))
 if (!entries.length) return []

 const newestAccess = entries
  .map((entry) => entry.accessed)
  .filter((time): time is number => time !== null)
  .sort((left, right) => right - left)[0]
 const maximumAge = RESEARCH_EVIDENCE_MAX_AGE_DAYS * 24 * 60 * 60 * 1000

 return entries
  .sort((left, right) => left.url.localeCompare(right.url))
  .map(({ citation, url, accessed }) => {
   const observedAt = accessed === null ? null : new Date(accessed).toISOString()
   const fresh = accessed !== null && newestAccess !== undefined && newestAccess - accessed <= maximumAge
   const limitations: string[] = [RESEARCH_EVIDENCE_LIMITATIONS.external]
   if (citation.source === "wikipedia") limitations.push(RESEARCH_EVIDENCE_LIMITATIONS.communityEdited)
   return {
    id: `research:${url}`,
    owner: "research",
    sourceRef: url,
    sourceSnapshotId: citation.id,
    channelId: null,
    metric: "external_source",
    value: citation.title,
    unit: null,
    observedAt,
    freshness: fresh ? "fresh" : "unknown",
    epistemicState: "KNOWN",
    confidence: 0.6,
    coverage: null,
    missingness: ["no_channel_scope"],
    limitations,
    provenance: { evidenceIds: [citation.id], sourceRoute: citation.source, sourceVersion: null },
   } satisfies EvidenceRecord
  })
}

/** Research needs no channel or project scope: it is external by definition. */
export const researchEvidenceProducer: EvidenceProducer<ResearchEvidenceInput | null | undefined> = {
 owner: "research",
 requiredScope: [],
 project: (input) => buildResearchEvidenceRecords(input),
}
