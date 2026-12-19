import { describe, expect, it } from "vitest"
import { classifyEvidenceParity } from "./BrainEvidenceParityGuard"

describe("classifyEvidenceParity", () => {
  it("verifies when fingerprints match over a non-empty graded prompt set", () => {
    expect(classifyEvidenceParity({
      promptFingerprint: "abc123",
      gradedFingerprint: "abc123",
      promptRecordCount: 5,
      hasGrade: true,
    })).toEqual({ parity: "verified", reasonCodes: [] })
  })

  it("degrades with fingerprint-mismatch when prompt and graded evidence diverge", () => {
    const verdict = classifyEvidenceParity({
      promptFingerprint: "abc123",
      gradedFingerprint: "def456",
      promptRecordCount: 5,
      hasGrade: true,
    })
    expect(verdict.parity).toBe("degraded")
    expect(verdict.reasonCodes).toContain("fingerprint-mismatch")
  })

  it("degrades when the prompt rendered no records or no grade exists", () => {
    expect(classifyEvidenceParity({
      promptFingerprint: "abc123",
      gradedFingerprint: "abc123",
      promptRecordCount: 0,
      hasGrade: true,
    }).reasonCodes).toContain("empty-prompt-evidence")
    expect(classifyEvidenceParity({
      promptFingerprint: "abc123",
      gradedFingerprint: null,
      promptRecordCount: 3,
      hasGrade: false,
    }).reasonCodes).toContain("grade-missing")
  })
})
