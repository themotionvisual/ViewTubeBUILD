import { describe, expect, it } from "vitest"
import {
  certifyAnswerCitations,
  certifyBrainFirstRun,
  keyStateFromValidation,
} from "../firstRunCertification"

const evidence = { evidenceIds: ["ev_abcd1234", "ev_efgh5678"] }

describe("Brain first-run states", () => {
  it("missing key blocks with a key instruction", () => {
    const cert = certifyBrainFirstRun({ keyState: "absent", evidence })
    expect(cert.state).toBe("no_key")
    expect(cert.blocking).toBe(true)
    expect(cert.action).toMatch(/key/i)
  })

  it("an invalid key says the key was rejected, not that the Brain is broken", () => {
    const cert = certifyBrainFirstRun({ keyState: "invalid", evidence })
    expect(cert.state).toBe("invalid_key")
    expect(cert.headline).toMatch(/rejected/i)
    expect(cert.detail).toMatch(/revoked|restricted|pasted/i)
  })

  it("HTTP 403 permission denial is distinct from a rejected key", () => {
    const cert = certifyBrainFirstRun({ keyState: "permission_denied", evidence })
    expect(cert.state).toBe("permission_denied")
    expect(cert.headline).toMatch(/blocked/i)
    expect(cert.detail).toMatch(/403|billing|referrer/i)
    expect(cert.blocking).toBe(true)
  })

  it("quota exhaustion is its own state with its own remedy", () => {
    const cert = certifyBrainFirstRun({ keyState: "quota_exhausted", evidence })
    expect(cert.state).toBe("quota_exhausted")
    expect(cert.action).toMatch(/quota|limit/i)
  })

  it("zero credits reads as quota exhaustion, not as a key problem", () => {
    const cert = certifyBrainFirstRun({ keyState: "valid", evidence, creditsAvailable: false })
    expect(cert.state).toBe("quota_exhausted")
    expect(cert.headline).toMatch(/credits/i)
  })

  it("a valid key with no evidence refuses to pretend it can answer", () => {
    const cert = certifyBrainFirstRun({ keyState: "valid", evidence: { evidenceIds: [] } })
    expect(cert.state).toBe("insufficient_evidence")
    expect(cert.starterQuestion).toBeNull()
    expect(cert.detail).toMatch(/invented/i)
  })

  it("a ready Brain offers a starter question it can actually answer", () => {
    const cert = certifyBrainFirstRun({ keyState: "valid", evidence })
    expect(cert.state).toBe("ready")
    expect(cert.blocking).toBe(false)
    expect(cert.starterQuestion).toMatch(/watch time|channel this month/)
  })

  it("a single evidence row gets the narrower starter question", () => {
    const cert = certifyBrainFirstRun({ keyState: "valid", evidence: { evidenceIds: ["ev_only1234"] } })
    expect(cert.starterQuestion).toMatch(/this month/)
  })
})

describe("answer citation certification", () => {
  it("passes when the answer cites supplied evidence", () => {
    const check = certifyAnswerCitations("Watch time rose because ev_abcd1234 carried 80% of views.", evidence.evidenceIds)
    expect(check.ok).toBe(true)
    expect(check.citedIds).toEqual(["ev_abcd1234"])
  })

  it("fails when the answer cites nothing", () => {
    const check = certifyAnswerCitations("Watch time rose because your thumbnails improved.", evidence.evidenceIds)
    expect(check.ok).toBe(false)
    expect(check.message).toMatch(/does not cite/)
  })

  it("fails when the answer invents a citation", () => {
    const check = certifyAnswerCitations("See ev_zzzz9999 for proof.", evidence.evidenceIds)
    expect(check.ok).toBe(false)
    expect(check.unknownCitations).toEqual(["ev_zzzz9999"])
  })

  it("reports which supplied rows went uncited", () => {
    const check = certifyAnswerCitations("ev_abcd1234 explains it.", evidence.evidenceIds)
    expect(check.uncitedIds).toEqual(["ev_efgh5678"])
  })
})

describe("key state from validation", () => {
  it("maps the validation outcomes", () => {
    expect(keyStateFromValidation({ hasKey: false })).toBe("absent")
    expect(keyStateFromValidation({ hasKey: true })).toBe("valid")
    expect(keyStateFromValidation({ hasKey: true, validationError: "rejected" })).toBe("invalid")
    expect(keyStateFromValidation({ hasKey: true, validationError: "Google denied verification (HTTP 403)" })).toBe("permission_denied")
    expect(keyStateFromValidation({ hasKey: true, quotaExhausted: true })).toBe("quota_exhausted")
  })

  it("keeps a temporary verification rate-limit from looking like exhausted generation quota", () => {
    expect(keyStateFromValidation({
      hasKey: true,
      failureClass: "rate_limited",
      validationError: "Key saved locally, but Google rate-limited verification. Retry later; generation quota is checked separately when an AI feature runs.",
    })).toBe("unknown")
    expect(keyStateFromValidation({
      hasKey: true,
      failureClass: "provider_unavailable",
      validationError: "Key saved locally, but Gemini is temporarily unavailable. Retry verification when the provider is reachable.",
    })).toBe("unknown")
    expect(keyStateFromValidation({
      hasKey: true,
      failureClass: "permission_denied",
      validationError: "Key saved locally, but Google denied verification. HTTP 403 usually means billing is suspended, the Gemini API is not enabled, or the key has HTTP referrer or API restrictions.",
    })).toBe("permission_denied")
    expect(keyStateFromValidation({
      hasKey: true,
      quotaExhausted: true,
      validationError: "Google reported the generation quota as exhausted.",
    })).toBe("quota_exhausted")
    expect(certifyBrainFirstRun({
      keyState: keyStateFromValidation({
        hasKey: true,
        failureClass: "rate_limited",
        validationError: "Key saved locally, but Google rate-limited verification. Retry later; generation quota is checked separately when an AI feature runs.",
      }),
      evidence,
    }).state).toBe("ready")
  })
})
