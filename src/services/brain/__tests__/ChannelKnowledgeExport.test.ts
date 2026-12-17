import { describe, expect, it } from "vitest"
import { buildKnowledgeExport, KNOWLEDGE_EXPORT_VERSION, parseKnowledgeImport } from "../ChannelKnowledgeExport"
import { buildKnowledgeReviewEntries } from "../ChannelKnowledgeReview"
import type { ChannelKnowledgeProjection, ChannelKnowledgeRecord } from "../ChannelKnowledgeProjection"

const base: ChannelKnowledgeRecord = {
 id: "claim-1",
 channelId: "channel-1",
 knowledgeClass: "CREATOR_PREFERENCE",
 lifecycleState: "active",
 statement: "Prefers calm narration",
 confidence: "high" as ChannelKnowledgeRecord["confidence"],
 evidenceRefs: ["e1"],
 source: "brain_memory_claim",
 sourceId: "claim-1",
 scope: "creator",
 createdAt: "2026-12-01T00:00:00.000Z",
 updatedAt: "2026-12-10T00:00:00.000Z",
 validFrom: null,
 validTo: null,
 confirmationState: "explicit",
 supersedesId: null,
 supersededById: null,
 contradiction: false,
 metadata: {},
}

const entriesFor = (records: ChannelKnowledgeRecord[]) => buildKnowledgeReviewEntries({
 version: "vt-channel-knowledge-projection-v1",
 channelId: "channel-1",
 generatedAt: "2026-12-16T00:00:00.000Z",
 records,
} as ChannelKnowledgeProjection)

describe("buildKnowledgeExport", () => {
 it("exports only creator-stated and inferred entries", () => {
  const entries = entriesFor([
   base,
   { ...base, id: "hyp", source: "channel_knowledge_model", lifecycleState: "hypothesis", confirmationState: null },
   { ...base, id: "cand", source: "learning_candidate", lifecycleState: "candidate", confirmationState: null },
  ])
  const result = buildKnowledgeExport(entries, { channelId: "channel-1", exportedAt: "2026-12-16T00:00:00.000Z" })
  expect(result.version).toBe(KNOWLEDGE_EXPORT_VERSION)
  expect(result.entries.map((entry) => entry.id)).toEqual(["claim-1"])
 })

 it("honors per-entry permissions", () => {
  const entries = entriesFor([base, { ...base, id: "private" }, { ...base, id: "no-ai" }])
  const result = buildKnowledgeExport(entries, {
   channelId: "channel-1",
   exportedAt: "2026-12-16T00:00:00.000Z",
   permissions: { private: { exportable: false }, "no-ai": { aiUse: false } },
  })
  expect(result.entries.map((entry) => entry.id).sort()).toEqual(["claim-1", "no-ai"])
  expect(result.entries.find((entry) => entry.id === "no-ai")?.aiUse).toBe(false)
 })
})

describe("parseKnowledgeImport", () => {
 const valid = (entries: unknown[]) => ({ version: KNOWLEDGE_EXPORT_VERSION, channelId: "channel-1", exportedAt: "x", entries })

 it("round-trips an export into review proposals", () => {
  const exported = buildKnowledgeExport(entriesFor([base]), { channelId: "channel-1", exportedAt: "2026-12-16T00:00:00.000Z" })
  const result = parseKnowledgeImport(JSON.parse(JSON.stringify(exported)), "channel-1")
  expect(result.error).toBeNull()
  expect(result.proposals.map((entry) => entry.statement)).toEqual(["Prefers calm narration"])
 })

 it("refuses a different channel, version or malformed file", () => {
  expect(parseKnowledgeImport(valid([]), "channel-2").error).toMatch(/different channel/)
  expect(parseKnowledgeImport({ ...valid([]), version: "old" }, "channel-1").error).toMatch(/version/)
  expect(parseKnowledgeImport("nope", "channel-1").error).toMatch(/not a valid export/)
 })

 it("rejects bad entries individually and keeps the good ones", () => {
  const result = parseKnowledgeImport(valid([
   { id: "ok", statement: "Fine", confidence: "medium", evidenceRefs: [] },
   { id: "", statement: "No id", confidence: "high", evidenceRefs: [] },
   { id: "bad-conf", statement: "x", confidence: "certain", evidenceRefs: [] },
   { id: "ok", statement: "Duplicate", confidence: "high", evidenceRefs: [] },
   { id: "refs", statement: "x", confidence: "high", evidenceRefs: [1] },
  ]), "channel-1")
  expect(result.proposals.map((entry) => entry.id)).toEqual(["ok"])
  expect(result.rejected.map((item) => item.index)).toEqual([1, 2, 3, 4])
 })
})
