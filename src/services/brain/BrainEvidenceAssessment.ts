import { checkRequiredEvidenceOwners, summarizeEvidenceCoverage } from "./EvidenceProducerRegistry"
import type { EvidenceEpistemicState, EvidenceOwner, EvidenceRecord } from "./EvidenceRecord"

export type EvidenceSourceUsability = "usable" | "thin" | "stale" | "conflicting" | "missing"

/**
 * A source needs at least this many usable records before it can support a claim on its
 * own. Below it the source reads as thin: present, but not enough to build on.
 */
export const MIN_USABLE_RECORDS_PER_SOURCE = 2

export interface EvidenceSourceDossier {
 owner: EvidenceOwner
 usability: EvidenceSourceUsability
 recordCount: number
 usableCount: number
 states: Partial<Record<EvidenceEpistemicState, number>>
 freshestAt: string | null
 stalestAt: string | null
 meanConfidence: number | null
 limitations: string[]
 missingness: string[]
}

export type EvidenceLinkStatus = "resolved" | "dangling" | "self"

export interface EvidenceCrossLink {
 fromId: string
 toId: string
 fromOwner: EvidenceOwner
 toOwner: EvidenceOwner | null
 status: EvidenceLinkStatus
}

export interface EvidenceAssessment {
 total: number
 byOwner: EvidenceSourceDossier[]
 byOwnerRecord: Partial<Record<EvidenceOwner, EvidenceSourceDossier>>
 links: EvidenceCrossLink[]
 unresolvedLinkCount: number
 unusableCount: number
 verdict: "complete" | "partial" | "insufficient" | "contradictory"
 value: string
 meaning: string[]
}

const UNUSABLE_STATES: readonly EvidenceEpistemicState[] = ["MISSING", "STALE", "CONFLICTING"]

const isUsable = (record: EvidenceRecord): boolean => !UNUSABLE_STATES.includes(record.epistemicState)

const parsedTime = (value: string | null | undefined): number | null => {
 if (!value) return null
 const parsed = Date.parse(value)
 return Number.isFinite(parsed) ? parsed : null
}

const uniqueSorted = (values: readonly (string | undefined | null)[]): string[] =>
 Array.from(new Set(values.filter((value): value is string => Boolean(value)))).sort()

const buildDossier = (owner: EvidenceOwner, records: readonly EvidenceRecord[]): EvidenceSourceDossier => {
 const scoped = records.filter((record) => record.owner === owner)
 const summary = summarizeEvidenceCoverage(scoped)
 const usable = scoped.filter(isUsable)
 const usableCount = usable.length

 const observed = scoped
  .map((record) => parsedTime(record.observedAt))
  .filter((time): time is number => time !== null)
  .sort((left, right) => left - right)
 const freshest = observed.length ? observed[observed.length - 1] : null
 const stalest = observed.length ? observed[0] : null

 const confidences = scoped
  .map((record) => record.confidence)
  .filter((confidence): confidence is number => typeof confidence === "number" && Number.isFinite(confidence))
 const meanConfidence = confidences.length
  ? confidences.reduce((total, confidence) => total + confidence, 0) / confidences.length
  : null

 // Precedence matters: contradiction outranks staleness, and staleness outranks thinness.
 // An owner whose only non-missing records are stale has evidence, so it is stale rather
 // than missing — the two states call for different creator action.
 const nonMissing = scoped.filter((record) => record.epistemicState !== "MISSING")
 let usability: EvidenceSourceUsability = "usable"
 if (scoped.some((record) => record.epistemicState === "CONFLICTING")) usability = "conflicting"
 else if (nonMissing.length === 0) usability = "missing"
 else if (nonMissing.every((record) => record.epistemicState === "STALE")) usability = "stale"
 else if (usableCount < MIN_USABLE_RECORDS_PER_SOURCE) usability = "thin"

 return {
  owner,
  usability,
  recordCount: summary.total,
  usableCount,
  // The state counts come from the shared summary so this module and the rest of the
  // Brain cannot disagree about how many records are in which state.
  states: { ...summary.byState },
  freshestAt: freshest === null ? null : new Date(freshest).toISOString(),
  stalestAt: stalest === null ? null : new Date(stalest).toISOString(),
  meanConfidence,
  limitations: uniqueSorted(scoped.flatMap((record) => record.limitations ?? [])),
  missingness: uniqueSorted(scoped.flatMap((record) => record.missingness ?? [])),
 }
}

/**
 * Assess one evidence packet as a whole: what each source is worth, how records refer to
 * each other, and what the packet supports. Pure and deterministic: no storage, no model,
 * no clock. The same records in the same order always produce the same assessment.
 */
export const assessBrainEvidence = (input: {
 records: readonly EvidenceRecord[]
 requiredOwners?: readonly EvidenceOwner[]
 expectedChannelId?: string | null
}): EvidenceAssessment => {
 const expectedChannelId = String(input.expectedChannelId || "").trim() || null
 let foreignChannelCount = 0
 // A record that names another channel is never assessed as if it belonged to this one.
 // A record with no channel id is kept: Vault and some project records are legitimately
 // channel-less, and their scoping is enforced upstream by project scope.
 const records = input.records.filter((record) => {
  if (!expectedChannelId || !record.channelId) return true
  if (record.channelId === expectedChannelId) return true
  foreignChannelCount += 1
  return false
 })
 const requiredOwners = input.requiredOwners ?? []

 const summary = summarizeEvidenceCoverage(records)
 const byOwner = summary.owners.map((owner) => buildDossier(owner, records))
 const byOwnerRecord: Partial<Record<EvidenceOwner, EvidenceSourceDossier>> = {}
 for (const dossier of byOwner) byOwnerRecord[dossier.owner] = dossier

 const byId = new Map(records.map((record) => [record.id, record]))
 const links: EvidenceCrossLink[] = []
 for (const record of records) {
  for (const toId of record.provenance?.evidenceIds ?? []) {
   if (toId === record.id) {
    links.push({ fromId: record.id, toId, fromOwner: record.owner, toOwner: record.owner, status: "self" })
    continue
   }
   const target = byId.get(toId)
   links.push({
    fromId: record.id,
    toId,
    fromOwner: record.owner,
    toOwner: target ? target.owner : null,
    status: target ? "resolved" : "dangling",
   })
  }
 }
 links.sort((left, right) => {
  const byFrom = left.fromId.localeCompare(right.fromId)
  return byFrom !== 0 ? byFrom : left.toId.localeCompare(right.toId)
 })
 const unresolvedLinkCount = links.filter((link) => link.status !== "resolved").length

 const required = checkRequiredEvidenceOwners(records, requiredOwners)
 const anyConflicting = byOwner.some((dossier) => dossier.usability === "conflicting")
 const allMissing = byOwner.length > 0 && byOwner.every((dossier) => dossier.usability === "missing")

 let verdict: EvidenceAssessment["verdict"] = "complete"
 if (anyConflicting || required.conflicting.length > 0) verdict = "contradictory"
 else if ((requiredOwners.length > 0 && required.missing.length > 0) || allMissing) verdict = "insufficient"
 else if (
  byOwner.some((dossier) => dossier.usability === "stale" || dossier.usability === "thin")
  || required.degraded.length > 0
  || unresolvedLinkCount > 0
 ) verdict = "partial"

 // An owner declared as required but absent from the packet has no dossier, so its gap is
 // taken from the requirement check; otherwise a required-but-missing source would be
 // invisible in the meaning statements.
 const missingOwners = Array.from(new Set([
  ...byOwner.filter((dossier) => dossier.usability === "missing").map((dossier) => dossier.owner),
  ...required.missing,
 ]))
 const conflictingOwners = byOwner.filter((dossier) => dossier.usability === "conflicting").map((dossier) => dossier.owner)
 const staleOwners = byOwner.filter((dossier) => dossier.usability === "stale").map((dossier) => dossier.owner)
 const thinOwners = byOwner.filter((dossier) => dossier.usability === "thin").map((dossier) => dossier.owner)

 const meaning: string[] = []
 const unusableCount = records.filter((record) => !isUsable(record)).length
 if (missingOwners.length) meaning.push(`Missing sources: ${missingOwners.join(", ")}; claims that depend on them cannot be supported.`)
 if (conflictingOwners.length) meaning.push(`Contradictory sources: ${conflictingOwners.join(", ")}; conflicts are not resolved automatically.`)
 if (staleOwners.length) meaning.push(`Stale sources: ${staleOwners.join(", ")}; treat their values as historical.`)
 if (thinOwners.length) meaning.push(`Thin sources: ${thinOwners.join(", ")}; too few usable records to support a claim alone.`)
 if (unresolvedLinkCount > 0) meaning.push(`${unresolvedLinkCount} evidence reference${unresolvedLinkCount === 1 ? "" : "s"} do not resolve inside this packet.`)
 if (foreignChannelCount > 0) meaning.push(`${foreignChannelCount} record${foreignChannelCount === 1 ? "" : "s"} from another channel were excluded from this assessment.`)

 const usableOwners = byOwner.filter((dossier) => dossier.usability === "usable" || dossier.usability === "thin").length
 const valueParts = [
  `${usableOwners} of ${byOwner.length} sources usable`,
  `${unusableCount} of ${records.length} records unusable`,
 ]
 if (unresolvedLinkCount > 0) valueParts.push(`${unresolvedLinkCount} unresolved reference${unresolvedLinkCount === 1 ? "" : "s"}`)
 if (foreignChannelCount > 0) valueParts.push(`${foreignChannelCount} foreign-channel record${foreignChannelCount === 1 ? "" : "s"} excluded`)
 const value = `${valueParts.join("; ")}.`

 return {
  total: records.length,
  byOwner,
  byOwnerRecord,
  links,
  unresolvedLinkCount,
  unusableCount,
  verdict,
  value,
  meaning: meaning.slice(0, 8),
 }
}
