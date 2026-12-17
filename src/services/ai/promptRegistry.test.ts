import { beforeEach, describe, expect, it } from "vitest"
import {
  PromptRegistryError,
  getPrompt,
  registerPrompt,
  renderRegisteredPrompt,
  resetPromptRegistryForTests,
} from "./promptRegistry"

describe("prompt registry", () => {
  beforeEach(() => resetPromptRegistryForTests())

  it("renders the newest version by default and pinned versions on demand", () => {
    registerPrompt({ id: "title-score", version: 1, template: "Score this title: {title}" })
    registerPrompt({ id: "title-score", version: 2, template: "Score this title for {channel}: {title}" })
    expect(renderRegisteredPrompt("title-score", { title: "T", channel: "C" })).toBe("Score this title for C: T")
    expect(renderRegisteredPrompt("title-score", { title: "T" }, 1)).toBe("Score this title: T")
  })

  it("rejects duplicate versions", () => {
    registerPrompt({ id: "x", version: 1, template: "a" })
    expect(() => registerPrompt({ id: "x", version: 1, template: "b" })).toThrow(PromptRegistryError)
  })

  it("rejects unknown prompts and versions", () => {
    expect(() => getPrompt("missing")).toThrow(PromptRegistryError)
    registerPrompt({ id: "x", version: 1, template: "a" })
    expect(() => getPrompt("x", 9)).toThrow(PromptRegistryError)
  })

  it("errors when a template variable is not supplied", () => {
    registerPrompt({ id: "x", version: 1, template: "Hello {name} from {channel}" })
    expect(() => renderRegisteredPrompt("x", { name: "N" })).toThrow(/channel/)
  })

  it("errors when declared required variables are missing from the variables bag", () => {
    registerPrompt({ id: "y", version: 1, template: "Use {a}", requiredVariables: ["a", "b"] })
    expect(() => renderRegisteredPrompt("y", { a: "A" })).toThrow(/b/)
  })
})
