import { describe, expect, it } from "vitest"
import {
  GEMINI_KEY_STATES,
  describeGeminiKeyStatus,
  initialGeminiKeyStatus,
  nextGeminiKeyStatus,
  type GeminiKeyEvent,
  type GeminiKeyStatus,
} from "./geminiKeyState"

const run = (start: GeminiKeyStatus, ...events: GeminiKeyEvent[]): GeminiKeyStatus =>
  events.reduce((status, event) => nextGeminiKeyStatus(status, event), start)

describe("Gemini key status", () => {
  it("starts empty or saved", () => {
    expect(initialGeminiKeyStatus(false)).toEqual({ state: "empty", hasStoredKey: false })
    expect(initialGeminiKeyStatus(true)).toEqual({ state: "saved", hasStoredKey: true })
  })

  it("verifies a submitted key", () => {
    const status = run(initialGeminiKeyStatus(false), { type: "key_submitted" }, { type: "validation_passed" })
    expect(status).toEqual({ state: "verified", hasStoredKey: true })
  })

  it("keeps a previously stored key when a new key is rejected", () => {
    const rejected: GeminiKeyEvent = { type: "validation_failed", failureClass: "credential_rejected" }
    expect(run(initialGeminiKeyStatus(true), { type: "key_submitted" }, rejected)).toEqual({ state: "invalid", hasStoredKey: true })
    expect(run(initialGeminiKeyStatus(false), { type: "key_submitted" }, rejected)).toEqual({ state: "invalid", hasStoredKey: false })
  })

  it("saves the key and reports degraded for every non-rejection failure", () => {
    for (const failureClass of ["permission_denied", "rate_limited", "provider_unavailable", "unknown"] as const) {
      const status = run(initialGeminiKeyStatus(false), { type: "key_submitted" }, { type: "validation_failed", failureClass })
      expect(status).toEqual({ state: "degraded", hasStoredKey: true })
    }
  })

  it("ignores results that arrive when no check is running", () => {
    const saved = initialGeminiKeyStatus(true)
    expect(nextGeminiKeyStatus(saved, { type: "validation_passed" })).toBe(saved)
    expect(nextGeminiKeyStatus(saved, { type: "validation_failed", failureClass: "credential_rejected" })).toBe(saved)
    const checking: GeminiKeyStatus = { state: "validating", hasStoredKey: false }
    expect(nextGeminiKeyStatus(checking, { type: "key_submitted" })).toBe(checking)
  })

  it("marks a stored key revoked only when one exists and no check is running", () => {
    expect(nextGeminiKeyStatus(initialGeminiKeyStatus(true), { type: "provider_revoked" }).state).toBe("revoked")
    const empty = initialGeminiKeyStatus(false)
    expect(nextGeminiKeyStatus(empty, { type: "provider_revoked" })).toBe(empty)
    const checking: GeminiKeyStatus = { state: "validating", hasStoredKey: true }
    expect(nextGeminiKeyStatus(checking, { type: "provider_revoked" })).toBe(checking)
  })

  it("clears from any state", () => {
    for (const state of GEMINI_KEY_STATES) {
      expect(nextGeminiKeyStatus({ state, hasStoredKey: true }, { type: "key_cleared" })).toEqual({ state: "empty", hasStoredKey: false })
    }
  })

  it("offers the right actions and never names a model", () => {
    expect(describeGeminiKeyStatus({ state: "empty", hasStoredKey: false }).actions).toEqual(["add"])
    expect(describeGeminiKeyStatus({ state: "verified", hasStoredKey: true }).actions).toEqual(["test", "rotate", "disconnect"])
    expect(describeGeminiKeyStatus({ state: "validating", hasStoredKey: true }).actions).toEqual([])
    expect(describeGeminiKeyStatus({ state: "invalid", hasStoredKey: false }).actions).toEqual(["add"])
    for (const state of GEMINI_KEY_STATES) {
      const view = describeGeminiKeyStatus({ state, hasStoredKey: true })
      expect(view.label).toBeTruthy()
      expect(view.message).not.toMatch(/gemini-\d|model/i)
    }
  })
})
