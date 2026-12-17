/**
 * Model-identity adapter (item: split gemini.ts / route Brain AI through the
 * adapter layer).
 *
 * Brain orchestration needs the creator's selected model id for provenance
 * *before* any generation happens, so this read is synchronous by contract.
 * The provider module stays behind this adapter: Brain-core code imports
 * `getActiveTextModel`, never `services/gemini` (enforced by eslint for
 * `src/services/brain/**`).
 */
import { getActiveModel } from "../gemini"

/** The creator's currently served text model id (governance-substituted). */
export const getActiveTextModel = (): string => getActiveModel("text")
