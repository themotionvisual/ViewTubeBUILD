import { describe, expect, it } from "vitest"
import type { KnowledgeReviewAction, KnowledgeReviewEntry } from "../ChannelKnowledgeReview"
import type { ChannelKnowledgeRecord } from "../ChannelKnowledgeProjection"
import { MAX_KNOWLEDGE_STATEMENT_LENGTH, buildKnowledgeActionRequest } from "../KnowledgeReviewActions"

const entry = (actions: KnowledgeReviewAction[] = ["confirm", "edit", "retire"]): KnowledgeReviewEntry => ({
 record: { id: "claim-1", channelId: "channel-1", statement: "Audience prefers short intros", evidenceRefs: [] } as unknown as ChannelKnowledgeRecord,
 section: "inferred",
 actions,
 caveats: [],
})

describe("buildKnowledgeActionRequest", () => {
 it("requires a channel scope and rejects another channel", () => {
  expect(buildKnowledgeActionRequest(entry(), "confirm", { expectedChannelId: null })).toEqual({ ok: false, reason: "A channel scope is required." })
  expect(buildKnowledgeActionRequest(entry(), "confirm", { expectedChannelId: "channel-2" })).toEqual({ ok: false, reason: "This entry belongs to another channel." })
 })

 it("rejects an action the entry does not allow", () => {
  const result = buildKnowledgeActionRequest(entry(["confirm"]), "retire", { expectedChannelId: "channel-1" })
  expect(result.ok).toBe(false)
 })

 it("builds confirm and retire requests", () => {
  expect(buildKnowledgeActionRequest(entry(), "confirm", { expectedChannelId: "channel-1" })).toEqual({
   ok: true,
   request: { kind: "confirm", recordId: "claim-1", channelId: "channel-1" },
  })
  expect(buildKnowledgeActionRequest(entry(), "retire", { expectedChannelId: "channel-1" })).toEqual({
   ok: true,
   request: { kind: "retire", recordId: "claim-1", channelId: "channel-1" },
  })
 })

 it("validates edited statements", () => {
  const attempt = (statement?: string) => buildKnowledgeActionRequest(entry(), "edit", { expectedChannelId: "channel-1", statement })
  expect(attempt("   ").ok).toBe(false)
  expect(attempt("Audience   prefers short intros").ok).toBe(false)
  expect(attempt("x".repeat(MAX_KNOWLEDGE_STATEMENT_LENGTH + 1)).ok).toBe(false)
  expect(attempt("  Audience prefers  long intros ")).toEqual({
   ok: true,
   request: { kind: "edit", recordId: "claim-1", channelId: "channel-1", statement: "Audience prefers long intros" },
  })
 })
})
