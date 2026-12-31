import type { AiBrainContext } from "../aiBrainContext"
import type { CanonicalIntelligenceEvidenceBundle } from "../analytics-canon"
import type { AlgorithmProjectContext } from "./AlgorithmIntelligenceOrchestrator"
import type { BrainOutcomeRecord } from "./BrainOutcomeLedger"
import {
 creatorConfirmedEvidenceProducer,
 runEvidenceProducer,
 type EvidenceProducer,
 type EvidenceProducerScope,
} from "./EvidenceProducer"
import {
 projectCanonicalEvidenceRecords,
 type EvidenceEpistemicState,
 type EvidenceOwner,
 type EvidenceRecord,
} from "./EvidenceRecord"
import { metadataChangeEvidenceProducer, type MetadataChangeEvidenceInput } from "./MetadataChangeEvidence"
import { outcomesEvidenceProducer } from "./OutcomeEvidence"
import { buildProjectEvidenceRecords } from "./ProjectEvidence"
import { publishingEvidenceProducer, type PublishingEvidenceInput } from "./PublishingEvidence"
import { researchEvidenceProducer, type ResearchEvidenceInput } from "./ResearchEvidence"
import { vaultEvidenceProducer, type VaultEvidenceInput } from "./VaultEvidence"

export type EvidenceOwnerCoverageStatus = "live" | "adapter-ready" | "deferred"

export interface EvidenceOwnerCoverage {
 status: EvidenceOwnerCoverageStatus
 registryId: string
 producerFile?: string
 testFile?: string
 reason: string
}

/**
 * One entry per declared EvidenceOwner. The Record type makes the compiler reject a new
 * owner that has no coverage decision. scripts/audit/evidence-registry-governance.mjs
 * parses this table, so keep one owner per line. Order is the deterministic merge order.
 */
export const EVIDENCE_OWNER_COVERAGE: Record<EvidenceOwner, EvidenceOwnerCoverage> = {
 "analytics-canon": { status: "live", registryId: "EV-01", producerFile: "src/services/brain/EvidenceRecord.ts", testFile: "src/services/brain/__tests__/EvidenceIntelligenceResolver.test.ts", reason: "VT-SYNC canonical analytics projected by projectCanonicalEvidenceRecords." },
 "creator-confirmed": { status: "live", registryId: "EV-02", producerFile: "src/services/brain/CreatorAnswerEvidence.ts", testFile: "src/services/brain/__tests__/CreatorAnswerEvidence.test.ts", reason: "Channel-context answers projected as USER_PROVIDED records." },
 "project": { status: "live", registryId: "EV-06", producerFile: "src/services/brain/ProjectEvidence.ts", testFile: "src/services/brain/__tests__/ProjectEvidence.test.ts", reason: "Project plan fields are resolved once from the channel-scoped CreatorContext and passed through both Brain context builds; final rendered records are captured in the turn snapshot." },
 "outcomes": { status: "live", registryId: "EV-08", producerFile: "src/services/brain/OutcomeEvidence.ts", testFile: "src/services/brain/__tests__/OutcomeEvidence.test.ts", reason: "Recorded workflow outcomes projected from the channel-scoped outcome ledger and supplied through the per-turn evidence intake; measured performance outcomes and server durability are still not covered." },
 "publishing": { status: "live", registryId: "EV-07", producerFile: "src/services/brain/PublishingEvidence.ts", testFile: "src/services/brain/__tests__/PublishingEvidence.test.ts", reason: "Local publish transactions and ContentBuild metadata-change history projected from their canonical owners, supplied through the per-turn evidence intake behind a verified ContentBuild-to-channel binding; server-authoritative receipts and remote reconciliation are still not covered." },
 "vault": { status: "live", registryId: "EV-05", producerFile: "src/services/brain/VaultEvidence.ts", testFile: "src/services/brain/__tests__/VaultEvidence.test.ts", reason: "Vault asset metadata projected from the Vault adapter behind the Vault Brain control and a channel-scoped control read, supplied through the per-turn evidence intake with project scope; assets carry no channel id, so scope still comes from the project." },
 "experiment": { status: "deferred", registryId: "EV-09", reason: "No experiment record store exists: experiment.started and experiment.completed are declared ContentBuild event types but nothing emits them, experimentId is only an identity link, and the A/B thumbnail widget uses simulated scores. Metadata before/after comparisons are a derived signal over analytics-canon, not experiment evidence." },
 "comments": { status: "deferred", registryId: "EV-03", reason: "Privacy controls, redaction and the capture-to-delete path must be verified first." },
 "transcript": { status: "deferred", registryId: "EV-04", reason: "Transcript storage owner not yet traced; same privacy gate as comments." },
 "research": { status: "live", registryId: "EV-10", producerFile: "src/services/brain/ResearchEvidence.ts", testFile: "src/services/brain/__tests__/ResearchEvidence.test.ts", reason: "Grounded external research with citation ownership projected as channel-less KNOWN records; records support audit and assessment, not channel performance claims." },
 "youtube-read": { status: "live", registryId: "EV-11", producerFile: "src/services/brain/YouTubeReadEvidence.ts", testFile: "src/services/brain/__tests__/YouTubeReadEvidence.test.ts", reason: "Canonical imported YouTube channel metadata, recent video catalog metadata and playlists are projected from the channel-scoped IndexedDB sync stores; analytics metrics remain owned by analytics-canon." },
}

const OWNER_ORDER = Object.keys(EVIDENCE_OWNER_COVERAGE) as EvidenceOwner[]

export const getProducibleEvidenceOwners = (): EvidenceOwner[] =>
 OWNER_ORDER.filter((owner) => EVIDENCE_OWNER_COVERAGE[owner].status !== "deferred")

export const getDeferredEvidenceOwners = (): EvidenceOwner[] =>
 OWNER_ORDER.filter((owner) => EVIDENCE_OWNER_COVERAGE[owner].status === "deferred")

/** Adapter over the canonical analytics projection. Records for another channel are dropped. */
export const analyticsCanonEvidenceProducer: EvidenceProducer<CanonicalIntelligenceEvidenceBundle | null | undefined> = {
 owner: "analytics-canon",
 requiredScope: ["channelId"],
 project: (bundle) => (bundle ? projectCanonicalEvidenceRecords(bundle) : []),
}

/** Adapter over the Project / ContentBuild plan projection. Requires channel and project scope. */
export const projectEvidenceProducer: EvidenceProducer<AlgorithmProjectContext | null | undefined> = {
 owner: "project",
 requiredScope: ["channelId", "projectId"],
 project: (project, scope) => buildProjectEvidenceRecords(project, scope.channelId),
}

export interface EvidenceProducerInputs {
 creatorContext?: AiBrainContext | null
 analyticsBundle?: CanonicalIntelligenceEvidenceBundle | null
 project?: AlgorithmProjectContext | null
 outcomes?: readonly BrainOutcomeRecord[] | null
 publishing?: readonly PublishingEvidenceInput[] | null
 metadataChanges?: readonly MetadataChangeEvidenceInput[] | null
 vault?: VaultEvidenceInput | null
 research?: ResearchEvidenceInput | null
 youtubeRead?: readonly EvidenceRecord[] | null
}

/**
 * Merge batches deterministically: first record wins on a duplicate id, then records are
 * ordered by owner coverage order. The sort is stable, so each producer keeps its own order.
 */
const canonicalEvidenceRecord = (record: EvidenceRecord): string => {
 const sortValue = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(sortValue)
  if (value && typeof value === "object") {
   const source = value as Record<string, unknown>
   return Object.keys(source).sort().reduce<Record<string, unknown>>((acc, key) => {
    acc[key] = sortValue(source[key])
    return acc
   }, {})
  }
  return value
 }
 return JSON.stringify(sortValue(record))
}

/**
 * Merge batches deterministically and order records by owner coverage order.
 * Identical duplicate ids deduplicate. A duplicate id with different content is not
 * silently resolved: the surviving record becomes CONFLICTING so it cannot satisfy a
 * required owner or read as usable evidence.
 */
export const mergeEvidenceRecords = (batches: readonly (readonly EvidenceRecord[])[]): EvidenceRecord[] => {
 const merged = new Map<string, EvidenceRecord>()
 for (const batch of batches) {
  for (const record of batch) {
   const existing = merged.get(record.id)
   if (!existing) {
    merged.set(record.id, record)
    continue
   }
   if (existing.epistemicState === "CONFLICTING") continue
   if (canonicalEvidenceRecord(existing) === canonicalEvidenceRecord(record)) continue
   merged.set(record.id, {
    ...existing,
    value: null,
    confidence: null,
    epistemicState: "CONFLICTING",
    limitations: [
     ...(existing.limitations ?? []),
     "duplicate evidence id with differing content; conflict is not resolved automatically",
    ],
   })
  }
 }
 return [...merged.values()].sort((left, right) => OWNER_ORDER.indexOf(left.owner) - OWNER_ORDER.indexOf(right.owner))
}

/**
 * Run every available producer, failing closed on scope. Missing inputs yield no records;
 * they are never replaced with zeros or defaults.
 */
export const collectProducerEvidence = (
 inputs: EvidenceProducerInputs,
 scope: EvidenceProducerScope,
): EvidenceRecord[] => mergeEvidenceRecords([
 inputs.analyticsBundle ? runEvidenceProducer(analyticsCanonEvidenceProducer, inputs.analyticsBundle, scope) : [],
 inputs.creatorContext ? runEvidenceProducer(creatorConfirmedEvidenceProducer, inputs.creatorContext, scope) : [],
 inputs.project ? runEvidenceProducer(projectEvidenceProducer, inputs.project, scope) : [],
 inputs.outcomes ? runEvidenceProducer(outcomesEvidenceProducer, inputs.outcomes, scope) : [],
 inputs.publishing ? runEvidenceProducer(publishingEvidenceProducer, inputs.publishing, scope) : [],
 inputs.metadataChanges ? runEvidenceProducer(metadataChangeEvidenceProducer, inputs.metadataChanges, scope) : [],
 inputs.vault ? runEvidenceProducer(vaultEvidenceProducer, inputs.vault, scope) : [],
 inputs.research ? runEvidenceProducer(researchEvidenceProducer, inputs.research, scope) : [],
 inputs.youtubeRead ? inputs.youtubeRead.filter((record) => record.owner === "youtube-read" && record.channelId === scope.channelId) : [],
])

export interface EvidenceCoverageSummary {
 total: number
 byOwner: Partial<Record<EvidenceOwner, number>>
 byState: Partial<Record<EvidenceEpistemicState, number>>
 owners: EvidenceOwner[]
 unusableCount: number
}

export const summarizeEvidenceCoverage = (records: readonly EvidenceRecord[]): EvidenceCoverageSummary => {
 const byOwner: Partial<Record<EvidenceOwner, number>> = {}
 const byState: Partial<Record<EvidenceEpistemicState, number>> = {}
 for (const record of records) {
  byOwner[record.owner] = (byOwner[record.owner] ?? 0) + 1
  byState[record.epistemicState] = (byState[record.epistemicState] ?? 0) + 1
 }
 return {
  total: records.length,
  byOwner,
  byState,
  owners: OWNER_ORDER.filter((owner) => (byOwner[owner] ?? 0) > 0),
  unusableCount: (byState.MISSING ?? 0) + (byState.STALE ?? 0) + (byState.CONFLICTING ?? 0),
 }
}

export interface RequiredOwnerCheck {
 satisfied: boolean
 missing: EvidenceOwner[]
 degraded: EvidenceOwner[]
 conflicting: EvidenceOwner[]
}

/**
 * An owner is missing when it has no records or only MISSING records, and conflicting when
 * any of its records is CONFLICTING. A conflicting owner never satisfies a requirement.
 * It is degraded when every usable record it has is STALE. Callers should state the gap
 * instead of answering from absent or contradictory evidence.
 */
export const checkRequiredEvidenceOwners = (
 records: readonly EvidenceRecord[],
 required: readonly EvidenceOwner[],
): RequiredOwnerCheck => {
 const missing: EvidenceOwner[] = []
 const degraded: EvidenceOwner[] = []
 const conflicting: EvidenceOwner[] = []
 for (const owner of required) {
  const scoped = records.filter((record) => record.owner === owner)
  if (scoped.some((record) => record.epistemicState === "CONFLICTING")) {
   conflicting.push(owner)
   continue
  }
  const usable = scoped.filter((record) => record.epistemicState !== "MISSING")
  if (usable.length === 0) missing.push(owner)
  else if (usable.every((record) => record.epistemicState === "STALE")) degraded.push(owner)
 }
 return { satisfied: missing.length === 0 && conflicting.length === 0, missing, degraded, conflicting }
}
