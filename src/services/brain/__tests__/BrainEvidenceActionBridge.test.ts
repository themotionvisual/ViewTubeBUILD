import { beforeEach, describe, expect, it, vi } from "vitest"
import type { EvidenceAssessment } from "../BrainEvidenceAssessment"
import { assessBrainEvidence } from "../BrainEvidenceAssessment"
import {
 proposeEvidenceAction,
 type EvidenceActionProposal,
} from "../BrainEvidenceActionBridge"
import type { EvidenceOwner, EvidenceRecord } from "../EvidenceRecord"

const createSuperToolActionPacket = vi.fn()

vi.mock("../../superToolActionPackets", () => ({
 createSuperToolActionPacket: (...args: unknown[]) => createSuperToolActionPacket(...args),
}))

const record = (overrides: Partial<EvidenceRecord> = {}): EvidenceRecord => ({
 id: "analytics:one",
 owner: "analytics-canon",
 sourceRef: "youtube-analytics",
 freshness: "fresh",
 epistemicState: "OBSERVED",
 provenance: { evidenceIds: ["analytics:one"] },
 ...overrides,
})

const proposal = (overrides: Partial<EvidenceActionProposal> = {}): EvidenceActionProposal => ({
 title: "Rebuild the thumbnail around the promise",
 summary: "The current thumbnail underperforms the promise of the title.",
 evidenceIds: ["analytics:one"],
 requiredOwners: ["analytics-canon"],
 toolId: "packaging-lab-pro",
 moduleId: "packaging",
 outputs: {},
 handoffTargets: ["packaging-lab-pro"],
 workflowTitle: "Thumbnail rebuild",
 workflowGoal: "Lift click-through rate on the next upload",
 workflowSteps: [{ title: "Draft", surface: "studio", toolId: "packaging-lab-pro", details: "Draft three variants" }],
 confidence: "medium",
 channelId: "channel-1",
 projectId: "project-1",
 ...overrides,
})

const assessment = (records: readonly EvidenceRecord[], verdict?: EvidenceAssessment["verdict"]): EvidenceAssessment => {
 const base = assessBrainEvidence({ records })
 return verdict ? { ...base, verdict } : base
}

describe("evidence action bridge", () => {
 beforeEach(() => {
  createSuperToolActionPacket.mockReset()
  createSuperToolActionPacket.mockReturnValue({ packet: { id: "packet-1" }, recordId: "record-1", artifactId: "a", chain: {} })
 })

 it("produces a pending handoff packet grounded in the cited records", () => {
  const records = [record()]
  const result = proposeEvidenceAction({ proposal: proposal(), records, assessment: assessment(records) })
  expect(result.status).toBe("ready")
  if (result.status !== "ready") throw new Error("expected ready")
  expect(result.recordId).toBe("record-1")
  expect(result.evidenceIds).toEqual(["analytics:one"])
  const call = createSuperToolActionPacket.mock.calls[0][0]
  expect(call.evidence).toEqual(["analytics:one"])
  expect(call.missingInputs).toEqual([])
  expect(call.approvalState).toBe("pending")
  expect(call.channelId).toBe("channel-1")
  expect(call.projectId).toBe("project-1")
 })

 it("refuses when a required owner has no usable evidence", () => {
  const records = [record({ id: "project:one", owner: "project" })]
  const result = proposeEvidenceAction({ proposal: proposal(), records, assessment: assessment(records) })
  expect(result.status).toBe("refused")
  if (result.status !== "refused") throw new Error("expected refused")
  expect(result.reason).toBe("insufficient_evidence")
  expect(result.missingOwners).toEqual(["analytics-canon"])
  expect(createSuperToolActionPacket).not.toHaveBeenCalled()
 })

 it("refuses when a required owner is conflicting", () => {
  const records = [record({ epistemicState: "CONFLICTING" })]
  const result = proposeEvidenceAction({ proposal: proposal(), records, assessment: assessment(records) })
  expect(result.status).toBe("refused")
  if (result.status !== "refused") throw new Error("expected refused")
  expect(result.reason).toBe("contradictory_evidence")
  expect(result.conflictingOwners).toEqual(["analytics-canon"])
  expect(createSuperToolActionPacket).not.toHaveBeenCalled()
 })

 it("refuses a citation that is not evidence in this turn", () => {
  const records = [record()]
  const result = proposeEvidenceAction({
   proposal: proposal({ evidenceIds: ["analytics:missing-id"] }),
   records,
   assessment: assessment(records),
  })
  expect(result.status).toBe("refused")
  if (result.status !== "refused") throw new Error("expected refused")
  expect(result.reason).toBe("unsupported_claim")
  expect(result.message).toContain("analytics:missing-id")
  expect(createSuperToolActionPacket).not.toHaveBeenCalled()
 })

 it("refuses a proposal that cites no evidence", () => {
  const records = [record()]
  const result = proposeEvidenceAction({ proposal: proposal({ evidenceIds: [] }), records, assessment: assessment(records) })
  expect(result.status).toBe("refused")
  if (result.status !== "refused") throw new Error("expected refused")
  expect(result.reason).toBe("unsupported_claim")
  expect(createSuperToolActionPacket).not.toHaveBeenCalled()
 })

 it("refuses an unusable citation instead of dropping it", () => {
  // The owner stays satisfied through another usable record, so the citation itself is what
  // fails the usability check: a cited MISSING record must not be quietly dropped.
  const missingRecords = [record({ id: "analytics:gone", epistemicState: "MISSING" }), record()]
  const missing = proposeEvidenceAction({
   proposal: proposal({ evidenceIds: ["analytics:gone", "analytics:one"] }),
   records: missingRecords,
   assessment: assessment(missingRecords),
  })
  expect(missing.status).toBe("refused")
  if (missing.status !== "refused") throw new Error("expected refused")
  expect(missing.reason).toBe("insufficient_evidence")
  expect(missing.message).toContain("analytics:gone")

  const stale = proposeEvidenceAction({
   proposal: proposal(),
   records: [record({ epistemicState: "STALE" })],
   assessment: assessment([record({ epistemicState: "STALE" })]),
  })
  expect(stale.status).toBe("refused")
  if (stale.status !== "refused") throw new Error("expected refused")
  expect(stale.reason).toBe("insufficient_evidence")
  expect(stale.message).toContain("analytics:one")

  const conflictingRecords = [record({ epistemicState: "CONFLICTING" })]
  const conflicting = proposeEvidenceAction({
   proposal: proposal(),
   records: conflictingRecords,
   assessment: assessment(conflictingRecords),
  })
  expect(conflicting.status).toBe("refused")
  if (conflicting.status !== "refused") throw new Error("expected refused")
  expect(conflicting.reason).toBe("contradictory_evidence")
  expect(createSuperToolActionPacket).not.toHaveBeenCalled()
 })

 it("refuses on a contradictory assessment even when required owners look satisfied", () => {
  const records = [record(), record({ id: "youtube:other", owner: "youtube-read", epistemicState: "CONFLICTING" })]
  const result = proposeEvidenceAction({
   proposal: proposal(),
   records,
   assessment: assessment(records, "contradictory"),
  })
  expect(result.status).toBe("refused")
  if (result.status !== "refused") throw new Error("expected refused")
  expect(result.reason).toBe("contradictory_evidence")
  expect(createSuperToolActionPacket).not.toHaveBeenCalled()
 })

 it("recomputes required owners rather than trusting a stale assessment", () => {
  const records = [record({ id: "project:one", owner: "project" })]
  const result = proposeEvidenceAction({
   proposal: proposal(),
   records,
   assessment: assessment(records, "complete"),
  })
  expect(result.status).toBe("refused")
  if (result.status !== "refused") throw new Error("expected refused")
  expect(result.reason).toBe("insufficient_evidence")
  expect(result.missingOwners).toEqual(["analytics-canon"])
  expect(createSuperToolActionPacket).not.toHaveBeenCalled()
 })

 it("deduplicates cited ids without reordering them", () => {
  const records: EvidenceRecord[] = [record(), record({ id: "analytics:two" })]
  const owners: EvidenceOwner[] = ["analytics-canon"]
  const result = proposeEvidenceAction({
   proposal: proposal({ evidenceIds: ["analytics:two", "analytics:one", "analytics:two"], requiredOwners: owners }),
   records,
   assessment: assessment(records),
  })
  expect(result.status).toBe("ready")
  if (result.status !== "ready") throw new Error("expected ready")
  expect(result.evidenceIds).toEqual(["analytics:two", "analytics:one"])
  expect(createSuperToolActionPacket.mock.calls[0][0].evidence).toEqual(["analytics:two", "analytics:one"])
 })
})
