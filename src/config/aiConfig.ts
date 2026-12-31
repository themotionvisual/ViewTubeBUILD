import {
  DEFAULT_GEMINI_TEXT_MODEL,
  GEMINI_MODEL_REGISTRY,
  isGeminiModelSelectable,
  type GeminiModelFamily as GovernanceModelFamily,
  type GeminiModelTier as GovernanceModelTier,
} from "@/services/geminiModelGovernance"

// These aliases are re-exported rather than re-declared so the UI projection
// cannot drift from the canonical registry's family/tier vocabulary again.
export type GeminiModelFamily = GovernanceModelFamily
export type GeminiModelTier = GovernanceModelTier

export interface GeminiModel {
  id: string
  name: string
  family: GeminiModelFamily
  tier: GeminiModelTier
  costMultiplier: number
  description: string
}

/**
 * UI compatibility projection of the canonical governance registry.
 * Do not add model IDs here; add reviewed metadata to geminiModelGovernance.ts.
 *
 * Only selectable registry entries are projected. Catalogue candidates live in
 * GEMINI_CANDIDATE_MODELS and must never appear in a model picker, because a
 * picker entry reads as "available" to the user.
 */
export const GEMINI_MODELS: GeminiModel[] = Object.values(GEMINI_MODEL_REGISTRY)
  .filter((model) => isGeminiModelSelectable(model.id) && !model.capabilities.every((capability) => capability === "tts"))
  .map((model) => ({
    id: model.id,
    name: model.displayName,
    family: model.family,
    tier: model.tier,
    costMultiplier: model.costMultiplier,
    description: model.capabilities.includes("image")
      ? "Image generation and multimodal image tasks."
      : model.capabilities.includes("thinking")
        ? "Reasoning and complex analysis tasks."
        : model.lifecycle === "legacy"
          ? "Legacy compatibility model; availability must be verified for the active key."
          : "Text and multimodal generation; availability depends on provider access.",
  }))

export const DEFAULT_MODEL_ID = DEFAULT_GEMINI_TEXT_MODEL
