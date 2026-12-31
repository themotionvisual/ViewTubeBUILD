import { DEFAULT_GEMINI_TEXT_MODEL, migratePersistedGeminiModelId } from "../services/geminiModelGovernance"

export const VT_AI_MODEL_STORAGE_KEY = "vt_ai_model"

export const readMigratedPersistedAiModel = (): string => {
  try {
    const stored = typeof localStorage === "undefined" ? null : localStorage.getItem(VT_AI_MODEL_STORAGE_KEY)
    return migratePersistedGeminiModelId(stored || DEFAULT_GEMINI_TEXT_MODEL)
  } catch {
    return DEFAULT_GEMINI_TEXT_MODEL
  }
}

export const persistMigratedAiModel = (model: string): void => {
  try {
    localStorage.setItem(VT_AI_MODEL_STORAGE_KEY, model)
  } catch {
    // Persistence is best-effort; in-memory state still uses the migrated ID.
  }
}
