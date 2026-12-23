import { describe, expect, it } from "vitest"
import {
  assessmentVerdictLabel,
  readTurnEvidenceAssessment,
  readTurnEvidenceQuestionPlan,
  readTurnEvidenceSourceReads,
  readTurnFallbackReason,
  sourceReadStatusLabel,
} from "./BrainTurnEvidenceReceipt"

describe("BrainTurnEvidenceReceipt readers", () => {
  it("reads source reads and rejects non-arrays", () => {
    expect(readTurnEvidenceSourceReads(null)).toBeNull()
    expect(readTurnEvidenceSourceReads({ evidenceSourceReads: "nope" })).toBeNull()
    const rows = readTurnEvidenceSourceReads({
      evidenceSourceReads: [
        { owner: "analytics-canon", status: "available", recordCount: 3 },
        { owner: "vault", status: "not_scoped", recordCount: 0, reason: "vault_disabled" },
        { owner: 12, status: "available", recordCount: 1 },
      ],
    })
    expect(rows).toHaveLength(2)
    expect(rows?.[0].owner).toBe("analytics-canon")
    expect(rows?.[1].reason).toBe("vault_disabled")
  })

  it("reads assessment only when verdict shape is present", () => {
    expect(readTurnEvidenceAssessment({})).toBeNull()
    const assessment = readTurnEvidenceAssessment({
      evidenceAssessment: {
        total: 2,
        byOwner: [],
        byOwnerRecord: {},
        links: [],
        unresolvedLinkCount: 0,
        unusableCount: 1,
        verdict: "partial",
        value: "1 of 2 sources usable; 1 of 2 records unusable.",
        meaning: ["Thin sources: vault; too few usable records to support a claim alone."],
      },
    })
    expect(assessment?.verdict).toBe("partial")
    expect(assessmentVerdictLabel(assessment?.verdict)).toBe("Assessment: partial")
  })

  it("reads question plans and fallback reasons", () => {
    expect(readTurnEvidenceQuestionPlan({ evidenceQuestionPlan: { channelId: "c1" } })).toBeNull()
    const plan = readTurnEvidenceQuestionPlan({
      evidenceQuestionPlan: {
        channelId: "c1",
        questions: [{ id: "q1", owner: "analytics-canon", kind: "connect_source", question: "Sync analytics", rationale: "r", nextStep: "sync", priority: 1 }],
        blockedOwners: ["analytics-canon"],
        degradedOwners: [],
      },
    })
    expect(plan?.blockedOwners).toEqual(["analytics-canon"])
    expect(readTurnFallbackReason({ fallbackReason: "insufficient_evidence" })).toBe("insufficient_evidence")
    expect(sourceReadStatusLabel("empty")).toBe("Empty")
  })
})
