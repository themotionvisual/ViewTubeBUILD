// @vitest-environment jsdom
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { persistMigratedAiModel, readMigratedPersistedAiModel, VT_AI_MODEL_STORAGE_KEY } from "./persistedAiModel"

describe("persisted AI model hydration", () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    localStorage.clear()
  })

  it("migrates a stored gemini-2.0-flash preference to gemini-3.6-flash", () => {
    localStorage.setItem(VT_AI_MODEL_STORAGE_KEY, "gemini-2.0-flash")
    expect(readMigratedPersistedAiModel()).toBe("gemini-3.6-flash")
    persistMigratedAiModel(readMigratedPersistedAiModel())
    expect(localStorage.getItem(VT_AI_MODEL_STORAGE_KEY)).toBe("gemini-3.6-flash")
  })

  it("does not let GlobalDataContext persist the default model before hydration", () => {
    const source = readFileSync(resolve("src/context/GlobalDataContext.tsx"), "utf8")
    expect(source).toContain("useState<string>(() => readMigratedPersistedAiModel())")
    expect(source).toContain("if (!aiModelHydratedRef.current) return")
    expect(source).not.toContain('useState<string>(DEFAULT_GEMINI_TEXT_MODEL)')
  })
})
