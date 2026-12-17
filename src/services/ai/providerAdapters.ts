import type { BrainResponseCitation } from "@/types"
import type { Schema } from "@google/genai"
import type { GeminiCapability } from "../geminiModelGovernance"

/**
 * Provider adapters for AI generation entry points (item: route Brain AI
 * through the gateway / ai adapter layer).
 *
 * Each adapter lazily loads the legacy `services/gemini` module, keeping the
 * adapter layer the ONLY sanctioned static boundary to the provider SDK. New
 * Brain-core code must depend on these adapters (or the runtime
 * BrainModelGateway), never on `services/gemini` directly — enforced by the
 * `no-restricted-imports` rule for `src/services/brain/**` in
 * `eslint.config.js`.
 */
export interface GroundedResearchInput {
  canonicalNiche: string
  publicQuestion: string
}

export interface GroundedResearchResult {
  text: string
  citations: BrainResponseCitation[]
}

export type GroundedResearcher = (input: GroundedResearchInput) => Promise<GroundedResearchResult>

/** Google-search-grounded niche research, behind the provider-neutral contract. */
export const defaultGroundedResearcher: GroundedResearcher = async (input) => {
  const { groundCurrentNicheResearch } = await import("../gemini")
  return groundCurrentNicheResearch(input)
}

export interface StructuredAssetGenerationInput {
  userText: string
  systemInstruction: string
  responseSchema: Schema
  capability?: GeminiCapability
  mediaAttachments?: string[]
  tools?: Array<Record<string, unknown>>
}

/**
 * Schema-constrained JSON generation used by the governed asset model runner.
 * Returns requested/served model identity so callers keep model-routing
 * provenance without importing the provider module.
 */
export const runStructuredAssetGeneration = async <TOutput = unknown>(
  input: StructuredAssetGenerationInput,
): Promise<{ output: TOutput; requestedModel: string; servedModel: string }> => {
  const { generateSchemaJsonObject } = await import("../gemini")
  return generateSchemaJsonObject<TOutput>({
    userText: input.userText,
    systemInstruction: input.systemInstruction,
    responseSchema: input.responseSchema,
    ...(input.capability ? { capability: input.capability } : {}),
    ...(input.mediaAttachments ? { mediaAttachments: input.mediaAttachments } : {}),
    ...(input.tools ? { tools: input.tools } : {}),
  } as Parameters<typeof generateSchemaJsonObject>[0])
}
