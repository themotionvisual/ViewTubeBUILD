/**
 * Task 19 — the Brain first-run certification.
 *
 * A creator's first five minutes with the Brain either works or it does not, and
 * the failure modes are not interchangeable: no key, a rejected key, an exhausted
 * quota, and an evidence pack too thin to answer from all need different screens.
 *
 * This module turns those inputs into a single state with one instruction, a
 * starter question that is answerable in that state, and a citation check for
 * whatever the Brain actually says.
 */

export type BrainKeyState = "absent" | "valid" | "invalid" | "permission_denied" | "quota_exhausted" | "unknown"

export type BrainCertificationState =
  | "no_key"
  | "invalid_key"
  | "permission_denied"
  | "quota_exhausted"
  | "insufficient_evidence"
  | "ready"

export interface BrainEvidenceSummary {
  /** Rows the Brain could cite, by id. */
  evidenceIds: string[]
  /** Datasets that would be needed but are missing, by name. */
  missingDatasets?: string[]
}

export interface BrainCertificationInput {
  keyState: BrainKeyState
  evidence: BrainEvidenceSummary
  /** Whether the account has credits, when the browser cannot know. */
  creditsAvailable?: boolean
}

export interface BrainCertification {
  state: BrainCertificationState
  headline: string
  detail: string
  action: string
  /** The question to offer. Always answerable from the evidence listed. */
  starterQuestion: string | null
  /** True when the state blocks any answer at all. */
  blocking: boolean
}

const NO_KEY: BrainCertification = {
  state: "no_key",
  headline: "The Brain needs a key",
  detail: "No Gemini API key is saved in this browser, so the Brain cannot generate an answer.",
  action: "Add a key in Settings, or switch to a hosted plan if your account has one.",
  starterQuestion: null,
  blocking: true,
}

const INVALID_KEY: BrainCertification = {
  state: "invalid_key",
  headline: "That key was rejected",
  detail: "Google refused the saved key. It may have been revoked, restricted to another project, or pasted incompletely.",
  action: "Paste a fresh key from Google AI Studio. The old one stays saved until the new one validates.",
  starterQuestion: null,
  blocking: true,
}

const PERMISSION_DENIED: BrainCertification = {
  state: "permission_denied",
  headline: "Google blocked this key",
  detail: "The key is saved, but Google returned HTTP 403. Billing may be suspended, the Gemini API may be disabled, or the key may be restricted by HTTP referrer or API settings.",
  action: "Open Google AI Studio, check billing and API access, then review key restrictions for this site.",
  starterQuestion: null,
  blocking: true,
}

const QUOTA: BrainCertification = {
  state: "quota_exhausted",
  headline: "The key has no quota left",
  detail: "Google accepted the key but reported the quota as exhausted, so no answer will be generated until it resets or the limit is raised.",
  action: "Wait for the quota window to reset, raise the limit in Google AI Studio, or add a different key.",
  starterQuestion: null,
  blocking: true,
}

const THIN_EVIDENCE: BrainCertification = {
  state: "insufficient_evidence",
  headline: "Not enough data to answer yet",
  detail: "The Brain answers from your channel's evidence. Nothing has been imported for this window, so any answer would be invented.",
  action: "Connect your channel or import a CSV, then ask again.",
  starterQuestion: null,
  blocking: true,
}

/**
 * Ready states still get a starter question, chosen from what the evidence can
 * actually support: a channel-wide question when totals exist, a single-video
 * question only when there are videos to name.
 */
const readyState = (evidence: BrainEvidenceSummary): BrainCertification => {
  const hasRows = evidence.evidenceIds.length > 0
  const starter = !hasRows
    ? null
    : evidence.evidenceIds.length >= 2
      ? "Which of my recent videos gained the most watch time, and why do you think that is?"
      : "What does the data I have here show about my channel this month?"

  return {
    state: "ready",
    headline: "The Brain is ready",
    detail: "A key is saved and there is evidence to answer from. Answers will cite the rows they used.",
    action: starter
      ? "Ask the starter question, or your own."
      : "Import analytics to give the Brain something to cite.",
    starterQuestion: starter,
    blocking: false,
  }
}

export const certifyBrainFirstRun = (input: BrainCertificationInput): BrainCertification => {
  if (input.keyState === "absent") return NO_KEY
  if (input.keyState === "invalid") return INVALID_KEY
  if (input.keyState === "permission_denied") return PERMISSION_DENIED
  if (input.keyState === "quota_exhausted") return QUOTA
  if (input.creditsAvailable === false) {
    return {
      state: "quota_exhausted",
      headline: "No AI credits left",
      detail: "The account's AI credit balance is zero, so a hosted generation would be refused.",
      action: "Top up credits or use your own key.",
      starterQuestion: null,
      blocking: true,
    }
  }
  if (input.evidence.evidenceIds.length === 0) return THIN_EVIDENCE
  return readyState(input.evidence)
}

// --- Answer citation check -------------------------------------------------------

export interface AnswerCitationCheck {
  ok: boolean
  citedIds: string[]
  unknownCitations: string[]
  /** Ids that were supplied and could have been cited but were not. */
  uncitedIds: string[]
  message: string
}

const CITED_ID = /\bev[_-][a-z0-9]{4,}\b/gi

/**
 * Checks an answer against the evidence pack it was given. An answer that cites
 * nothing, or cites a row that was never supplied, fails: it is not grounded in
 * what the creator's data actually contains.
 */
export const certifyAnswerCitations = (answer: string, evidenceIds: string[]): AnswerCitationCheck => {
  const supplied = new Set(evidenceIds)
  const found = Array.from(new Set((String(answer).match(CITED_ID) ?? []).map((id) => id.toLowerCase())))
  const known = new Set(Array.from(supplied).map((id) => id.toLowerCase()))

  const citedIds = found.filter((id) => known.has(id))
  const unknownCitations = found.filter((id) => !known.has(id))
  const uncitedIds = Array.from(supplied).filter((id) => !found.includes(id.toLowerCase()))

  if (unknownCitations.length > 0) {
    return {
      ok: false,
      citedIds,
      unknownCitations,
      uncitedIds,
      message: `The answer cites evidence that was not supplied (${unknownCitations.join(", ")}).`,
    }
  }
  if (citedIds.length === 0) {
    return {
      ok: false,
      citedIds,
      unknownCitations,
      uncitedIds,
      message: "The answer does not cite any of the evidence it was given.",
    }
  }
  return {
    ok: true,
    citedIds,
    unknownCitations,
    uncitedIds,
    message: `The answer cites ${citedIds.length} of ${evidenceIds.length} evidence rows.`,
  }
}

export type BrainKeyValidationFailureClass =
  | "credential_rejected"
  | "permission_denied"
  | "rate_limited"
  | "provider_unavailable"
  | "verification_unavailable"
  | "unknown"

/** Key state from the context's validation outcome, for the certification call. */
export const keyStateFromValidation = (input: {
  hasKey: boolean
  validationError?: string | null
  quotaExhausted?: boolean
  failureClass?: BrainKeyValidationFailureClass | null
  keyStatus?: { state?: string } | null
}): BrainKeyState => {
  if (!input.hasKey) return "absent"
  if (input.quotaExhausted) return "quota_exhausted"
  if (input.failureClass === "permission_denied") return "permission_denied"
  if (input.failureClass === "credential_rejected") return "invalid"
  if (
    input.failureClass === "rate_limited" ||
    input.failureClass === "provider_unavailable" ||
    input.failureClass === "verification_unavailable" ||
    input.failureClass === "unknown"
  ) {
    return "unknown"
  }
  const error = String(input.validationError || "")
  if (/403|denied verification|permission|billing|referrer|referer/i.test(error)) return "permission_denied"
  if (/generation quota|quota exhausted|quota exceeded/i.test(error)) return "quota_exhausted"
  if (input.keyStatus?.state === "degraded") return "unknown"
  if (input.validationError) return "invalid"
  return "valid"
}
