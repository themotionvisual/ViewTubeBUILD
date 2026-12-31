import { describe, expect, it } from "vitest"
import {
  classifyGeminiProviderFailure,
  explainGeminiProviderFailure,
  formatGeminiProviderFailureNotice,
  prependGeminiProviderFailureNotice,
} from "../geminiProviderErrors"
import { migratePersistedGeminiModelId } from "../geminiModelGovernance"

describe("Gemini provider failure explanations", () => {
  it("explains HTTP 403 as billing, API, or referrer denial rather than a silent fallback", () => {
    const explanation = explainGeminiProviderFailure({ status: 403, message: "PERMISSION_DENIED" })
    expect(explanation.kind).toBe("permission")
    expect(explanation.headline).toMatch(/403/)
    expect(explanation.detail).toMatch(/billing/i)
    expect(explanation.detail).toMatch(/referrer/i)
    expect(formatGeminiProviderFailureNotice({ status: 403 })).toMatch(/local guidance only/)
  })

  it("keeps invalid-key and quota failures distinct from 403", () => {
    expect(classifyGeminiProviderFailure({ status: 401, message: "invalid api key" })).toBe("authentication")
    expect(classifyGeminiProviderFailure({ status: 400, message: "API_KEY_INVALID" })).toBe("authentication")
    expect(classifyGeminiProviderFailure({ status: 429, message: "quota exceeded" })).toBe("quota")
    expect(explainGeminiProviderFailure({ status: 401 }).action).toMatch(/fresh key/i)
    expect(explainGeminiProviderFailure({ status: 429 }).action).toMatch(/quota/i)
  })

  it("prepends the creator-facing notice to fallback guidance", () => {
    const text = prependGeminiProviderFailureNotice("Try rewriting the title.", { status: 403, message: "forbidden" })
    expect(text).toMatch(/HTTP 403/)
    expect(text).toContain("Try rewriting the title.")
  })

  it("keeps the creator-facing notice as a single formatted banner string", () => {
    const notice = formatGeminiProviderFailureNotice({ status: 403, message: "forbidden" })
    expect(notice).toMatch(/HTTP 403/)
    expect(notice.match(/HTTP 403/g)).toHaveLength(1)
  })
})

describe("persisted Gemini model migration", () => {
  it("moves deprecated stored defaults onto gemini-3.5-flash-lite", () => {
    expect(migratePersistedGeminiModelId("gemini-3.1-flash-lite")).toBe("gemini-3.5-flash-lite")
    expect(migratePersistedGeminiModelId("models/gemini-2.5-flash")).toBe("gemini-3.5-flash-lite")
    expect(migratePersistedGeminiModelId("gemini-3.5-flash")).toBe("gemini-3.6-flash")
    expect(migratePersistedGeminiModelId("gemini-3.7-flash")).toBe("gemini-3.8-flash")
    expect(migratePersistedGeminiModelId("gemini-3.8-flash")).toBe("gemini-3.8-flash")
    expect(migratePersistedGeminiModelId(null)).toBe("gemini-3.5-flash-lite")
  })
})
