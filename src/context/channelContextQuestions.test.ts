import { describe, expect, it } from "vitest"
import {
  CHANNEL_CONTEXT_QUESTIONS,
  CHANNEL_CONTEXT_ONBOARDING_QUESTIONS,
  CHANNEL_CONTEXT_OPENING_QUESTIONS,
  CHANNEL_CONTEXT_PROGRESSIVE_QUESTIONS,
} from "./channelContextQuestions"

describe("canonical creator context question registry", () => {
  it("keeps one complete registry and a staged 20-question guided projection", () => {
    expect(CHANNEL_CONTEXT_QUESTIONS).toHaveLength(30)
    expect(CHANNEL_CONTEXT_ONBOARDING_QUESTIONS).toHaveLength(20)
    expect(CHANNEL_CONTEXT_OPENING_QUESTIONS).toHaveLength(8)
    expect(CHANNEL_CONTEXT_PROGRESSIVE_QUESTIONS).toHaveLength(12)
  })

  it("keeps question IDs and profile field paths unique", () => {
    const ids = CHANNEL_CONTEXT_QUESTIONS.map((question) => question.id)
    expect(new Set(ids).size).toBe(ids.length)
    const guided = CHANNEL_CONTEXT_ONBOARDING_QUESTIONS
    expect(new Set(guided.map((question) => question.contextField)).size).toBe(guided.length)
    expect(guided.slice(0, 8).every((question) => question.onboardingStage === "opening")).toBe(true)
    expect(guided.slice(8).every((question) => question.onboardingStage === "progressive")).toBe(true)
  })

  it("keeps access preferences outside the guided onboarding permission boundary", () => {
    expect(CHANNEL_CONTEXT_ONBOARDING_QUESTIONS.some((question) =>
      question.contextField === "intelligence.sources" || question.contextField === "intelligence.capabilities",
    )).toBe(false)
    expect(CHANNEL_CONTEXT_QUESTIONS.some((question) => question.contextField === "intelligence.sources")).toBe(true)
    expect(CHANNEL_CONTEXT_QUESTIONS.some((question) => question.contextField === "intelligence.capabilities")).toBe(true)
  })
})
