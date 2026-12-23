import type { SuperToolActionPacket, SuperToolId } from "../../types"
import {
 createSuperToolActionPacket,
 type CreateSuperToolActionPacketInput,
} from "../superToolActionPackets"
import type { EvidenceAssessment } from "./BrainEvidenceAssessment"
import { checkRequiredEvidenceOwners } from "./EvidenceProducerRegistry"
import type { EvidenceOwner, EvidenceRecord } from "./EvidenceRecord"

/**
 * Binds a proposed action to the evidence that supports it.
 *
 * The bridge never executes anything and never approves anything: a supported proposal
 * becomes a handoff packet in the pending approval state, and an unsupported one becomes a
 * refusal naming the exact blocker. Refusal order is a safety property — contradiction
 * outranks insufficiency, so a creator is never told to add data when the real problem is
 * that two sources disagree.
 */
export type EvidenceActionRefusalReason =
 | "insufficient_evidence"
 | "contradictory_evidence"
 | "unsupported_claim"
 | "scope_mismatch"

export interface EvidenceActionProposal {
 /** What the creator would do. Plain language, no execution. */
 title: string
 summary: string
 /** Record ids the proposal claims to rest on. Must be a subset of the supplied records. */
 evidenceIds: readonly string[]
 /** Owners this kind of action cannot be taken without. */
 requiredOwners: readonly EvidenceOwner[]
 toolId: SuperToolId
 moduleId: string
 outputs: Record<string, unknown>
 handoffTargets: readonly string[]
 workflowTitle: string
 workflowGoal: string
 workflowSteps: CreateSuperToolActionPacketInput["workflowSteps"]
 confidence: SuperToolActionPacket["confidence"]
 channelId?: string | null
 projectId?: string | null
 contentBuildId?: string | null
 recommendationId?: string | null
}

export type EvidenceActionResult =
 | { status: "ready"; packet: SuperToolActionPacket; recordId: string; evidenceIds: string[] }
 | {
  status: "refused"
  reason: EvidenceActionRefusalReason
  missingOwners: EvidenceOwner[]
  conflictingOwners: EvidenceOwner[]
  message: string
 }

const UNUSABLE_CITED_STATES = ["MISSING", "STALE", "CONFLICTING"]

const list = (values: readonly string[]): string => values.join(", ")

const refused = (
 reason: EvidenceActionRefusalReason,
 message: string,
 owners: { missingOwners?: EvidenceOwner[]; conflictingOwners?: EvidenceOwner[] } = {},
): EvidenceActionResult => ({
 status: "refused",
 reason,
 missingOwners: owners.missingOwners ?? [],
 conflictingOwners: owners.conflictingOwners ?? [],
 message,
})

export const proposeEvidenceAction = (input: {
 proposal: EvidenceActionProposal
 records: readonly EvidenceRecord[]
 assessment: EvidenceAssessment
}): EvidenceActionResult => {
 const { proposal, records, assessment } = input

 // 1. Required owners are recomputed from the records, never trusted from the caller's
 // assessment: a stale assessment must not be able to bypass the gate.
 const required = checkRequiredEvidenceOwners(records, proposal.requiredOwners)
 if (required.conflicting.length > 0) {
  return refused(
   "contradictory_evidence",
   `Cannot propose this action: ${list(required.conflicting)} has conflicting evidence.`,
   { conflictingOwners: required.conflicting },
  )
 }
 if (required.missing.length > 0) {
  return refused(
   "insufficient_evidence",
   `Cannot propose this action: ${list(required.missing)} has no usable evidence yet.`,
   { missingOwners: required.missing },
  )
 }

 // 2. A contradictory packet must not produce an action even when the required owners look
 // satisfied, because the disagreement itself is the blocker.
 if (assessment.verdict === "contradictory" && records.some((record) => record.epistemicState === "CONFLICTING")) {
  return refused(
   "contradictory_evidence",
   "Cannot propose this action: the evidence contains unresolved contradictions.",
  )
 }

 // 3. An action must rest on evidence that actually exists in this turn.
 if (proposal.evidenceIds.length === 0) {
  return refused("unsupported_claim", "Cannot propose this action: it cites no evidence.")
 }
 const byId = new Map(records.map((record) => [record.id, record]))
 const unknownIds = proposal.evidenceIds.filter((id) => !byId.has(id))
 if (unknownIds.length > 0) {
  return refused("unsupported_claim", `Cannot propose this action: ${list(unknownIds)} is not evidence in this turn.`)
 }

 // 4. Citing an unusable record is refused rather than silently dropped, so the proposal is
 // never weakened behind the creator's back.
 const unusableIds = Array.from(new Set(proposal.evidenceIds.filter((id) => {
  const state = byId.get(id)?.epistemicState
  return state !== undefined && UNUSABLE_CITED_STATES.includes(state)
 })))
 if (unusableIds.length > 0) {
  const contradictory = unusableIds.some((id) => byId.get(id)?.epistemicState === "CONFLICTING")
  const message = `Cannot propose this action: ${list(unusableIds)} is not usable evidence.`
  return contradictory
   ? refused("contradictory_evidence", message)
   : refused("insufficient_evidence", message)
 }

 // 5. Supported. The packet is created for creator approval; it grants nothing by itself.
 const evidenceIds = Array.from(new Set(proposal.evidenceIds))
 const { packet, recordId } = createSuperToolActionPacket({
  toolId: proposal.toolId,
  moduleId: proposal.moduleId,
  title: proposal.title,
  summary: proposal.summary,
  contentBuildId: proposal.contentBuildId ?? null,
  projectId: proposal.projectId ?? null,
  channelId: proposal.channelId ?? null,
  inputs: {},
  outputs: proposal.outputs,
  confidence: proposal.confidence,
  evidence: evidenceIds,
  missingInputs: [],
  handoffTargets: [...proposal.handoffTargets],
  workflowTitle: proposal.workflowTitle,
  workflowGoal: proposal.workflowGoal,
  workflowSteps: proposal.workflowSteps,
  recommendationId: proposal.recommendationId ?? null,
  approvalState: "pending",
 })
 return { status: "ready", packet, recordId, evidenceIds }
}
