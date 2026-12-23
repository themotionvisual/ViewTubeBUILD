import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import type { AIBrainConversationTurn } from "../../types"
import { BrainTurnEvidenceInspector } from "./BrainTurnEvidenceInspector"

const turn = (overrides: Partial<AIBrainConversationTurn> = {}): AIBrainConversationTurn => ({
 id: "turn-a1",
 threadId: "thread-a",
 channelId: "channel-a",
 createdAt: "2026-12-22T10:00:00.000Z",
 updatedAt: "2026-12-22T10:01:00.000Z",
 status: "complete",
 userText: "Why did views fall?",
 assistantText: "The available evidence is thin.",
 answerModules: [],
 questionAnswers: [],
 learningEntryIds: [],
 metadata: {
  interactionLog: [{
   type: "model_input_snapshot",
   direction: "outbound",
   at: "2026-12-22T10:00:30.000Z",
   modelInputSnapshot: {
    evidenceRecords: [{ id: "ev-1", owner: "analytics-canon", metric: "views", value: 120 }],
    evidenceSourceReads: [{ sourceId: "youtube-analytics", status: "read", recordCount: 1 }],
   },
   evidenceAssessment: { verdict: "thin", usableRecordCount: 1 },
   evidenceQuestionPlan: { questions: [{ id: "q-1", question: "Which videos changed?" }] },
  }],
 },
 ...overrides,
})

describe("BrainTurnEvidenceInspector", () => {
 it("shows the saved turn and exact model-input evidence receipt", () => {
  const html = renderToStaticMarkup(<BrainTurnEvidenceInspector activeChannelId="channel-a" turns={[turn()]} />)
  expect(html).toContain("BRAIN TURN EVIDENCE INSPECTOR")
  expect(html).toContain("Why did views fall?")
  expect(html).toContain("ev-1")
  expect(html).toContain("youtube-analytics")
  expect(html).toContain("thin")
  expect(html).toContain("Which videos changed?")
  expect(html).toContain("MODEL-VISIBLE ANALYTICS EVIDENCE · 1")
  expect(html).toContain("SOURCE READ RECEIPTS · 1")
 })

 it("fails closed without an active channel and excludes other channels", () => {
  const foreign = turn({ id: "turn-b", channelId: "channel-b", userText: "private other channel" })
  const html = renderToStaticMarkup(<BrainTurnEvidenceInspector activeChannelId="channel-a" turns={[foreign]} />)
  expect(html).not.toContain("private other channel")
  expect(html).toContain("No saved Brain turns are available")
  const noChannel = renderToStaticMarkup(<BrainTurnEvidenceInspector activeChannelId={null} turns={[turn()]} />)
  expect(noChannel).toContain("Select an active Brain channel")
  expect(noChannel).not.toContain("ev-1")
 })

 it("distinguishes missing receipt fields from explicitly recorded empty arrays", () => {
  const empty = turn({ metadata: { interactionLog: [{ type: "model_input_snapshot", direction: "outbound", at: "2026-12-22T10:00:30.000Z", modelInputSnapshot: { evidenceRecords: [], evidenceSourceReads: [] } }] } })
  const html = renderToStaticMarkup(<BrainTurnEvidenceInspector activeChannelId="channel-a" turns={[empty]} />)
  expect(html).toContain("Explicitly recorded empty array (0)")
  expect(html).toContain("MODEL-VISIBLE ANALYTICS EVIDENCE · 0")
 })

 it("shows storage read failures separately from an empty saved history", () => {
  const html = renderToStaticMarkup(<BrainTurnEvidenceInspector activeChannelId="channel-a" turns={[]} loadState="error" />)
  expect(html).toContain("storage error, not an empty conversation history")
 })

 it("does not imply a successful source read when the turn has no source-read receipt", () => {
  const noReceipt = turn({ metadata: { interactionLog: [] } })
  const html = renderToStaticMarkup(<BrainTurnEvidenceInspector activeChannelId="channel-a" turns={[noReceipt]} />)
  expect(html).toContain("No model-input evidence receipt was saved for this turn")
  expect(html).not.toContain("Source returned zero records")
 })
})
