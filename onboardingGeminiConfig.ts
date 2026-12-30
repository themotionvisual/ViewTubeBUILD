// src/services/brain/onboarding/onboardingGeminiConfig.ts
// Pins every onboarding generation to ONE Gemini model and routes it through the existing Brain gateway.
import { classifyGeminiFailure, getGeminiModel, resolveGeminiModel } from "../../geminiModelGovernance"
import { createBrainModelGateway, defaultBrainModelGateway, type BrainModelGateway, type BrainJsonGenerationInput } from "../runtime/BrainModelGateway"

/** gemini-3.8-flash: stable, declares text + fast-text + analysis, costMultiplier 2 (3.1-pro is 15). */
export const ONBOARDING_GEMINI_MODEL = "gemini-3.8-flash" as const
/** Used only if the pinned model is rejected as unsupported/transient for this key. Matches CAPABILITY_POLICY.analysis. */
export const ONBOARDING_GEMINI_FALLBACK_MODEL = "gemini-3.1-pro-preview" as const

export const ONBOARDING_GENERATION_SETTINGS = {
  questions: { temperature: 0.6, maxOutputTokens: 1024 },
  profile:   { temperature: 0.2, maxOutputTokens: 4096 },
  gamePlan:  { temperature: 0.3, maxOutputTokens: 4096 },
  correction:{ temperature: 0.2, maxOutputTokens: 2048 },
} as const

export type OnboardingJsonInput = BrainJsonGenerationInput & { model?: string }

/** Sanity check used at startup / in tests: the pinned model must declare the capability we ask for. */
export const assertOnboardingModelUsable = () => {
  const meta = getGeminiModel(ONBOARDING_GEMINI_MODEL)
  if (!meta || !meta.selectable) throw new Error(`${ONBOARDING_GEMINI_MODEL} is not selectable in GEMINI_MODEL_REGISTRY`)
  const r = resolveGeminiModel({ preference: ONBOARDING_GEMINI_MODEL, capability: "analysis" })
  if (r.substituted) throw new Error(`Onboarding model would be substituted: ${r.served}`)
  return { model: meta.id, availability: meta.availability } // "unverified" until certified for your key
}

/**
 * Gateway that always requests the pinned model. Requires the small gemini.ts patch
 * (generateBrainJsonObject accepts `model`). Falls back once on unsupported_model / transient errors only.
 * Authentication, permission, and quota errors are NOT retried on another model (classifyGeminiFailure).
 */
export const createOnboardingGateway = (base: BrainModelGateway = defaultBrainModelGateway): BrainModelGateway =>
  createBrainModelGateway({
    generateStructuredResponse: (i) => base.generateStructuredResponse(i),
    generateJsonObject: async (input: OnboardingJsonInput) => {
      const run = (model: string) => (base.generateJsonObject as (i: OnboardingJsonInput) => Promise<unknown>)({ ...input, model })
      try {
        return await run(ONBOARDING_GEMINI_MODEL)
      } catch (e) {
        const c = classifyGeminiFailure(e as any)
        if (!c.fallbackAllowed) throw e
        return run(ONBOARDING_GEMINI_FALLBACK_MODEL)
      }
    },
  })
