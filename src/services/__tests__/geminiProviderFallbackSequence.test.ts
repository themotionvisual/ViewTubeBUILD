import { describe, expect, it, vi } from "vitest"

vi.mock("@google/genai", () => ({
  GoogleGenAI: class {
    models = {
      generateContent: vi.fn(),
      generateContentStream: vi.fn(),
    }
  },
  Type: new Proxy({}, { get: (_target, key) => String(key) }),
  ThinkingLevel: {},
  GenerateContentResponse: class {},
}))

import { getProviderModelSequence } from "../gemini"
import { DEPRECATED_GEMINI_MODEL_MIGRATIONS } from "../geminiModelGovernance"

const ACTIVE_TEXT_MODELS = ["gemini-3.5-flash-lite", "gemini-3.6-flash", "gemini-3.8-flash"] as const
const DEPRECATED_FALLBACK_IDS = Object.keys(DEPRECATED_GEMINI_MODEL_MIGRATIONS)

describe("Gemini provider compatibility fallbacks", () => {
  it("does not fall gemini-3.5-flash-lite back to deprecated gemini-3.1-flash-lite", () => {
    const sequence = getProviderModelSequence("gemini-3.5-flash-lite")
    expect(sequence[0]).toBe("gemini-3.5-flash-lite")
    expect(sequence).toEqual(["gemini-3.5-flash-lite", "gemini-3.6-flash", "gemini-3.8-flash"])
    expect(sequence).not.toContain("gemini-3.1-flash-lite")
    expect(sequence.some((id) => id.startsWith("gemini-3.1-"))).toBe(false)
  })

  it("keeps active text models off deprecated Gemini fallback IDs", () => {
    for (const modelId of ACTIVE_TEXT_MODELS) {
      const sequence = getProviderModelSequence(modelId)
      expect(sequence[0]).toBe(modelId)
      for (const candidate of sequence) {
        expect(DEPRECATED_FALLBACK_IDS).not.toContain(candidate)
        expect(candidate).not.toBe("gemini-3.1-flash-lite")
      }
    }
  })
})
