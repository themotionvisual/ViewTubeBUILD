/**
 * Evidence parity guard (Evidence System Unification, Phase 2).
 *
 * BrainContextBroker already compares the fingerprint of evidence rendered
 * into the prompt against the fingerprint of the graded evidence
 * (`parity=verified|MISMATCH`). This module classifies that comparison into a
 * strict verdict with reason codes so the orchestrator, evaluation ledger and
 * CI fixtures can treat MISMATCH as a degraded turn rather than a log line.
 */
export type EvidenceParityVerdict =
  | { parity: "verified"; reasonCodes: [] }
  | { parity: "degraded"; reasonCodes: Array<"fingerprint-mismatch" | "empty-prompt-evidence" | "grade-missing"> }

export interface EvidenceParityInput {
  promptFingerprint: string | null | undefined
  gradedFingerprint: string | null | undefined
  promptRecordCount: number
  hasGrade: boolean
}

export const classifyEvidenceParity = (input: EvidenceParityInput): EvidenceParityVerdict => {
  const reasonCodes: Extract<EvidenceParityVerdict, { parity: "degraded" }>["reasonCodes"] = []
  if (!input.hasGrade) reasonCodes.push("grade-missing")
  if (!input.promptRecordCount) reasonCodes.push("empty-prompt-evidence")
  const fingerprintsMatch =
    Boolean(input.promptFingerprint) &&
    input.promptFingerprint === input.gradedFingerprint
  if (!fingerprintsMatch) reasonCodes.push("fingerprint-mismatch")
  return reasonCodes.length ? { parity: "degraded", reasonCodes } : { parity: "verified", reasonCodes: [] }
}
