import { describe, expect, it } from "vitest"
import {
  GEMINI_CANDIDATE_MODELS,
  GEMINI_MODEL_REGISTRY,
  GEMINI_SDK_REQUIREMENTS,
  assessGeminiSdkCompatibility,
  compareSemver,
  getGeminiCandidateModel,
  isGeminiModelSelectable,
  listSelectableGeminiModels,
  parseSemver,
  resolveGeminiModel,
} from "../geminiModelGovernance"
import { DEFAULT_MODEL_ID, GEMINI_MODELS } from "../../config/aiConfig"

describe("Gemini model modernization", () => {
  it("catalogues the 4 and media families without making them selectable", () => {
    const ids = Object.keys(GEMINI_CANDIDATE_MODELS)
    expect(ids).toContain("gemini-4-hydrogen")
    expect(ids).toContain("gemini-4-carbon")
    expect(ids).toContain("gemini-nano-banana-3")
    expect(ids).toContain("gemini-omni-1.2-flash")
    expect(ids).toContain("gemini-3.8-live")
    expect(ids).toContain("gemini-embedding-2")
    expect(ids).not.toContain("gemini-3.8-flash")
    expect(ids).not.toContain("gemini-3.5-flash-lite")

    for (const model of Object.values(GEMINI_CANDIDATE_MODELS)) {
      expect(model.selectable).toBe(false)
      expect(model.lifecycle).toBe("candidate")
      expect(model.availability).toBe("unverified")
      // No rate may be invented for an unverified model.
      expect(model.pricing).toBeUndefined()
    }
  })

  it("keeps every selectable model inside the production registry", () => {
    const selectable = listSelectableGeminiModels()
    expect(selectable.length).toBeGreaterThan(0)
    for (const model of selectable) {
      expect(GEMINI_MODEL_REGISTRY[model.id]).toBeDefined()
      expect(isGeminiModelSelectable(model.id)).toBe(true)
    }
    for (const id of Object.keys(GEMINI_CANDIDATE_MODELS)) {
      expect(isGeminiModelSelectable(id)).toBe(false)
    }
  })

  it("diverts a requested candidate to the capability policy instead of serving it", () => {
    expect(getGeminiCandidateModel("models/gemini-4-carbon")?.id).toBe("gemini-4-carbon")

    const routed = resolveGeminiModel({ preference: "gemini-4-carbon", capability: "text" })
    expect(routed.requested).toBe("gemini-4-carbon")
    expect(routed.served).not.toBe("gemini-4-carbon")
    expect(routed.substituted).toBe(true)

    const image = resolveGeminiModel({ preference: "gemini-nano-banana-3", capability: "image" })
    expect(image.served).toBe("gemini-3.1-flash-image-preview")
  })

  it("still returns an unknown model untouched so callers see the real provider error", () => {
    expect(resolveGeminiModel({ preference: "gemini-future-model", capability: "text" }).served)
      .toBe("gemini-future-model")
  })

  it("parses and compares semver conservatively", () => {
    expect(parseSemver("1.46.0")).toEqual([1, 46, 0])
    expect(parseSemver("^3.8.2")).toEqual([3, 8, 2])
    expect(parseSemver("next")).toBeNull()
    expect(compareSemver("1.46.0", "3.8.0")).toBe(-1)
    expect(compareSemver("3.8.0", "3.8.0")).toBe(0)
    expect(compareSemver("4.0.1", "3.8.0")).toBe(1)
    expect(Number.isNaN(compareSemver("x", "3.8.0"))).toBe(true)
  })

  it("gates the Interactions API behind the SDK minimum and fails closed", () => {
    expect(assessGeminiSdkCompatibility("1.46.0")).toMatchObject({
      status: "interactions_api_blocked",
      required: GEMINI_SDK_REQUIREMENTS.minimumForInteractionsApi,
      supportedApis: ["generateContent"],
    })
    expect(assessGeminiSdkCompatibility("3.8.0").status).toBe("ok")
    expect(assessGeminiSdkCompatibility("4.2.1").supportedApis).toContain("interactions")
    expect(assessGeminiSdkCompatibility("not-a-version").status).toBe("unsupported")
  })

  it("projects only selectable models into the UI catalogue", () => {
    expect(GEMINI_MODELS.map((model) => model.id)).toContain(DEFAULT_MODEL_ID)
    expect(DEFAULT_MODEL_ID).toBe("gemini-3.5-flash-lite")
    expect(GEMINI_MODELS.map((model) => model.id)).toEqual(expect.arrayContaining([
      "gemini-3.5-flash-lite",
      "gemini-3.6-flash",
      "gemini-3.8-flash",
    ]))
    expect(GEMINI_MODELS.map((model) => model.id)).not.toContain("gemini-3.8-flash-tts")
    for (const id of Object.keys(GEMINI_CANDIDATE_MODELS)) {
      expect(GEMINI_MODELS.map((model) => model.id)).not.toContain(id)
    }
    for (const model of GEMINI_MODELS) {
      expect(isGeminiModelSelectable(model.id)).toBe(true)
    }
  })

  it("promotes active 3.5/3.6/3.8 text models into the production registry", () => {
    for (const id of ["gemini-3.5-flash-lite", "gemini-3.6-flash", "gemini-3.8-flash"]) {
      expect(GEMINI_MODEL_REGISTRY[id]?.selectable).toBe(true)
      expect(isGeminiModelSelectable(id)).toBe(true)
      expect(resolveGeminiModel({ preference: id, capability: "text" }).served).toBe(id)
    }
    expect(resolveGeminiModel({ preference: "gemini-3.1-pro", capability: "tts" }).served)
      .toBe("gemini-3.8-flash-tts")
  })

  // Family is a description of the model id, not a grouping convenience. The
  // first pass filed the 3.5 models under 3.8, which made "family" useless for
  // any expiry or deprecation rule keyed on it.
  it("candidate family matches the version in the model id", () => {
    const mediaFamilies = new Set([
      "gemini-nano-banana-3",
      "gemini-nano-banana-2.1",
      "gemini-3-pro-image",
      "gemini-omni-1.2-flash",
      "gemini-embedding-2",
      "gemini-3.1-flash-image-preview",
    ])
    const mismatched: string[] = []
    for (const model of Object.values(GEMINI_CANDIDATE_MODELS)) {
      if (mediaFamilies.has(model.id)) continue
      const match = /^gemini-(\d+)(?:\.(\d+))?-/.exec(model.id)
      if (!match) {
        mismatched.push(`${model.id}: unparseable id`)
        continue
      }
      const expected = `${match[1]}.${match[2] ?? "0"}`
      if (model.family !== expected) mismatched.push(`${model.id}: family ${model.family} != ${expected}`)
    }
    expect(mismatched).toEqual([])
  })
})
