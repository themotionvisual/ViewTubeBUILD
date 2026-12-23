import { describe, expect, it } from "vitest"
import {
 buildKnowledgeReviewEntries,
 explainKnowledgeEntry,
 groupKnowledgeReviewEntries,
} from "../ChannelKnowledgeReview"
import type {
 ChannelKnowledgeProjection,
 ChannelKnowledgeRecord,
} from "../ChannelKnowledgeProjection"

const base: ChannelKnowledgeRecord = {
 id: "claim-1",
 channelId: "channel-1",
 knowledgeClass: "CREATOR_PREFERENCE",
 lifecycleState: "active",
 statement: "Prefers calm, measured narration",
 confidence: "high" as ChannelKnowledgeRecord["confidence"],
 evidenceRefs: ["creator-answer:channel-1:channelContext.brand.voice"],
 source: "brain_memory_claim",
 sourceId: "claim-1",
 scope: "creator",
 createdAt: "2026-12-01T00:00:00.000Z",
 updatedAt: "2026-12-10T00:00:00.000Z",
 validFrom: "2026-12-01T00:00:00.000Z",
 validTo: null,
 confirmationState: "explicit",
 supersedesId: null,
 supersededById: null,
 contradiction: false,
 metadata: {},
}

const make = (overrides: Partial<ChannelKnowledgeRecord>): ChannelKnowledgeRecord => ({ ...base, ...overrides })

const projection = (records: ChannelKnowledgeRecord[]): ChannelKnowledgeProjection => ({
 version: "vt-channel-knowledge-projection-v1",
 channelId: "channel-1",
 generatedAt: "2026-12-16T00:00:00.000Z",
 records,
})

describe("buildKnowledgeReviewEntries", () => {
 it("sorts records into sections with the allowed actions", () => {
  const entries = buildKnowledgeReviewEntries(projection([
   make({ id: "explicit" }),
   make({ id: "inferred", confirmationState: "inferred" as ChannelKnowledgeRecord["confirmationState"] }),
   make({ id: "hyp", source: "channel_knowledge_model", lifecycleState: "hypothesis", knowledgeClass: "HYPOTHESIS", confirmationState: null }),
   make({ id: "cand", source: "learning_candidate", lifecycleState: "candidate", knowledgeClass: "LEARNING_CANDIDATE", confirmationState: null }),
  ]))
  const bySection = groupKnowledgeReviewEntries(entries)
  expect(bySection.creator_stated.map((e) => e.record.id)).toEqual(["explicit"])
  expect(bySection.creator_stated[0].actions).toEqual(["edit", "retire"])
  expect(bySection.inferred[0].actions).toEqual(["confirm", "edit", "retire"])
  expect(bySection.hypotheses[0].actions).toEqual(["confirm"])
  expect(bySection.learning_candidates[0].actions).toEqual([])
 })

 it("hides superseded, undone and rejected entries unless asked", () => {
  const records = [
   make({ id: "a" }),
   make({ id: "b", lifecycleState: "superseded" }),
   make({ id: "c", lifecycleState: "undone" }),
   make({ id: "d", source: "learning_candidate", lifecycleState: "rejected", knowledgeClass: "REJECTED_LEARNING", confirmationState: null }),
  ]
  expect(buildKnowledgeReviewEntries(projection(records)).map((e) => e.record.id)).toEqual(["a"])
  const all = buildKnowledgeReviewEntries(projection(records), { includeInactive: true })
  expect(all.map((e) => e.record.id).sort()).toEqual(["a", "b", "c", "d"])
  expect(all.filter((e) => e.section === "inactive").every((e) => e.actions.length === 0)).toBe(true)
 })

 it("orders by confidence then recency within a section", () => {
  const entries = buildKnowledgeReviewEntries(projection([
   make({ id: "low", confidence: "low" as ChannelKnowledgeRecord["confidence"] }),
   make({ id: "old-high", updatedAt: "2026-11-01T00:00:00.000Z" }),
   make({ id: "new-high", updatedAt: "2026-12-15T00:00:00.000Z" }),
  ]))
  expect(entries.map((e) => e.record.id)).toEqual(["new-high", "old-high", "low"])
 })

 it("flags contradiction, staleness, inference and missing evidence", () => {
  const [entry] = buildKnowledgeReviewEntries(projection([
   make({ id: "x", contradiction: true, lifecycleState: "stale", confirmationState: "inferred" as ChannelKnowledgeRecord["confirmationState"], evidenceRefs: [] }),
  ]))
  expect(entry.caveats).toEqual(expect.arrayContaining([
   "Conflicts with other knowledge; resolve before relying on it.",
   "Past its validity window.",
   "Inferred, not confirmed by the creator.",
   "No evidence references attached.",
  ]))
 })

 it("ignores records from another channel", () => {
  const entries = buildKnowledgeReviewEntries(projection([make({ id: "mine" }), make({ id: "theirs", channelId: "channel-2" })]))
  expect(entries.map((e) => e.record.id)).toEqual(["mine"])
 })
})

describe("explainKnowledgeEntry", () => {
 it("resolves known evidence labels and keeps unresolved ids visible", () => {
  const [entry] = buildKnowledgeReviewEntries(projection([
   make({ evidenceRefs: ["known", "unknown", "known"] }),
  ]))
  const explanation = explainKnowledgeEntry(entry, { known: "Brand voice answer" })
  expect(explanation.evidence).toEqual([
   { id: "known", label: "Brand voice answer", resolved: true },
   { id: "unknown", label: null, resolved: false },
  ])
  expect(explanation.section).toBe("creator_stated")
 })
})
