import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { MemoryRouter } from "react-router-dom"
import { describe, expect, it, vi } from "vitest"
import { formatGeminiProviderFailureNotice, markGeminiGatewayFailure } from "../../services/geminiProviderErrors"
import { resolveBrainSendCatch } from "../aiBrainSendFailure"
import { CreatorResponseCard, type ChatMessage } from "../AIBrainCommandInterface"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"

const notice = formatGeminiProviderFailureNotice({ status: 403, message: "PERMISSION_DENIED" })

const failureMessage: ChatMessage = {
  id: "turn-403",
  role: "model",
  text: "Use the strongest restoration evidence and rewrite one title.",
  response: {
    id: "response-403",
    mode: "strategy_brief",
    headline: "Channel strategy",
    keyInsight: "Use the strongest restoration evidence.",
    body: "Use the strongest restoration evidence and rewrite one title.",
    evidenceIds: [],
    evidenceChips: [],
    actions: ["Rewrite one title"],
    learningSummary: "",
    questions: [],
    confidence: "medium",
    generationPath: "basic_guidance",
    fallbackReason: "provider_error",
    providerFailureNotice: notice,
    modules: [{
      id: "next-move",
      title: "Next move",
      body: "Rewrite one title around the restoration lane.",
      tone: "white",
      source: "growth",
    }],
  },
}

describe("AI Brain provider failure notice", () => {
  it("renders the HTTP 403 notice once in the alert banner", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <CreatorResponseCard
          message={failureMessage}
          answeredQuestionIds={new Set()}
          onFeedback={vi.fn()}
          onAnswerQuestion={vi.fn()}
          onReviewHandoff={vi.fn()}
          onRetry={vi.fn()}
          onCorrectReceipt={vi.fn()}
          onRejectReceipt={vi.fn()}
          onCorrectContextItem={vi.fn()}
        />
      </MemoryRouter>,
    )

    expect(html).toContain('data-vt-brain-part="provider-failure-notice"')
    expect(html).toContain("Google blocked this Gemini request (HTTP 403)")
    expect(html.match(/Google blocked this Gemini request \(HTTP 403\)/g)).toHaveLength(1)
    expect(html).toContain("Use the strongest restoration evidence.")
    expect(html).not.toMatch(/HTTP 403[\s\S]*HTTP 403/)
  })

  it("keeps the catch-path fallback from prepending the provider notice into insight or body", () => {
    const source = readFileSync(resolve("src/views/AIBrainCommandInterface.tsx"), "utf8")
    expect(source).toContain("resolveBrainSendCatch")
    expect(source).toContain("generationSucceeded = true")
    expect(source).not.toContain("prependGeminiProviderFailureNotice")
    const orchestrator = readFileSync(resolve("src/services/brain/BrainOrchestrator.ts"), "utf8")
    expect(orchestrator).toContain("geminiProviderFailureNoticeFor(error)")
    expect(orchestrator).toContain("markGeminiGatewayFailure(error)")
    expect(orchestrator).not.toContain("prependGeminiProviderFailureNotice")
  })

  it("does not save a provider-failure fallback when conversation refresh fails after a successful turn", () => {
    expect(resolveBrainSendCatch({
      generationSucceeded: true,
      error: new Error("conversation refresh failed"),
    })).toEqual({ persistFallback: false })
  })

  it("attaches a Gemini notice only for tagged gateway failures", () => {
    const gateway = resolveBrainSendCatch({
      generationSucceeded: false,
      error: markGeminiGatewayFailure(Object.assign(new Error("PERMISSION_DENIED"), { status: 403 })),
    })
    expect(gateway.persistFallback).toBe(true)
    expect(gateway.providerFailureNotice).toMatch(/HTTP 403/)

    const local = resolveBrainSendCatch({
      generationSucceeded: false,
      error: new Error("failed to fetch conversation history"),
    })
    expect(local.persistFallback).toBe(true)
    expect(local.providerFailureNotice).toBeUndefined()
  })
})
