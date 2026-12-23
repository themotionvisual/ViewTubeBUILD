import { describe, expect, it } from "vitest"
import { filterRejectedRecommendations, getRejectedDirections } from "../RejectedDirections"
import type { BrainRecommendationDecision } from "../BrainRecommendationDecisionLedger"

const decision = (overrides: Partial<BrainRecommendationDecision>): BrainRecommendationDecision => ({
 schemaVersion: "brain-recommendation-decision-v1",
 id: "d1",
 idempotencyKey: "k1",
 channelId: "channel-1",
 projectId: "project-1",
 recommendationEventId: "event-1",
 recommendationId: "rec-1",
 originalOutputRef: "output-1",
 decision: "reject",
 note: null,
 modification: null,
 evidenceIds: ["e1"],
 traceId: null,
 promptReceipt: null,
 decidedAt: 1000,
 ...overrides,
})

describe("getRejectedDirections", () => {
 it("returns rejected recommendations for the project", () => {
  const result = getRejectedDirections([decision({})], { channelId: "channel-1", projectId: "project-1" })
  expect(result.map((item) => item.recommendationId)).toEqual(["rec-1"])
  expect(result[0].evidenceIds).toEqual(["e1"])
 })

 it("lets a later non-reject decision lift the rejection", () => {
  const result = getRejectedDirections(
   [decision({ decidedAt: 1000 }), decision({ id: "d2", decision: "accept", decidedAt: 2000 })],
   { channelId: "channel-1", projectId: "project-1" },
  )
  expect(result).toEqual([])
 })

 it("keeps a later reject over an earlier accept", () => {
  const result = getRejectedDirections(
   [decision({ decision: "accept", decidedAt: 1000 }), decision({ id: "d2", decidedAt: 2000 })],
   { channelId: "channel-1", projectId: "project-1" },
  )
  expect(result).toHaveLength(1)
 })

 it("does not leak across channels or projects", () => {
  const decisions = [
   decision({}),
   decision({ id: "d2", channelId: "channel-2", recommendationId: "rec-2" }),
   decision({ id: "d3", projectId: "project-2", recommendationId: "rec-3" }),
   decision({ id: "d4", projectId: null, recommendationId: "rec-4" }),
  ]
  const result = getRejectedDirections(decisions, { channelId: "channel-1", projectId: "project-1" })
  expect(result.map((item) => item.recommendationId)).toEqual(["rec-1"])
 })
})

describe("filterRejectedRecommendations", () => {
 it("excludes candidates matching a rejected id or output reference", () => {
  const rejected = getRejectedDirections([decision({})], { channelId: "channel-1", projectId: "project-1" })
  const { kept, excluded } = filterRejectedRecommendations(
   [{ recommendationId: "rec-1" }, { outputRef: "output-1" }, { recommendationId: "rec-9", outputRef: "output-9" }],
   rejected,
  )
  expect(kept).toEqual([{ recommendationId: "rec-9", outputRef: "output-9" }])
  expect(excluded).toHaveLength(2)
  expect(excluded.every((item) => item.reason.includes("rejected"))).toBe(true)
 })

 it("keeps everything when nothing was rejected", () => {
  const { kept, excluded } = filterRejectedRecommendations([{ recommendationId: "a" }], [])
  expect(kept).toHaveLength(1)
  expect(excluded).toEqual([])
 })
})
