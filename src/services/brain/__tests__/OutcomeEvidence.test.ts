import { describe, expect, it } from "vitest"
import type { BrainOutcomeRecord } from "../BrainOutcomeLedger"
import { runEvidenceProducer } from "../EvidenceProducer"
import { isEvidenceRecord } from "../EvidenceRecord"
import { buildOutcomeEvidenceRecords, outcomesEvidenceProducer } from "../OutcomeEvidence"

const outcome = (over: Partial<BrainOutcomeRecord> = {}): BrainOutcomeRecord => ({
 id: "o1",
 channelId: "channel-1",
 sourceToolId: "studio",
 targetToolId: null,
 outcome: "accepted",
 summary: "private creator wording",
 evidence: [],
 confidence: "medium",
 createdAt: Date.UTC(2026, 11, 1, 12, 0, 0),
 ...over,
} as unknown as BrainOutcomeRecord)

describe("buildOutcomeEvidenceRecords", () => {
 it("returns nothing without a channel scope or outcomes", () => {
  expect(buildOutcomeEvidenceRecords([outcome()], "")).toEqual([])
  expect(buildOutcomeEvidenceRecords([outcome()], null)).toEqual([])
  expect(buildOutcomeEvidenceRecords(null, "channel-1")).toEqual([])
  expect(buildOutcomeEvidenceRecords(undefined, "channel-1")).toEqual([])
 })

 it("drops outcomes from another channel or with no channel", () => {
  const records = buildOutcomeEvidenceRecords([
   outcome({ id: "a", channelId: "channel-2" }),
   outcome({ id: "b", channelId: null }),
   outcome({ id: "c" }),
  ], "channel-1")
  expect(records.map((record) => record.id)).toEqual(["outcome:channel-1:c"])
 })

 it("projects an outcome as a user-provided outcomes record that is valid evidence", () => {
  const [record] = buildOutcomeEvidenceRecords([outcome({ projectId: "p1", contentBuildId: "b1" })], "channel-1")
  expect(isEvidenceRecord(record)).toBe(true)
  expect(record).toMatchObject({
   owner: "outcomes",
   channelId: "channel-1",
   projectId: "p1",
   contentBuildId: "b1",
   metric: "outcome",
   value: "accepted",
   epistemicState: "USER_PROVIDED",
   observedAt: "2026-12-01T12:00:00.000Z",
  })
  expect(record.limitations?.join(" ")).toContain("not measured audience performance")
  expect(record.limitations?.join(" ")).toContain("capped at 500")
 })

 it("does not copy free-text summaries", () => {
  const records = buildOutcomeEvidenceRecords([outcome()], "channel-1")
  expect(JSON.stringify(records)).not.toContain("private creator wording")
 })

 it("flags a published video id that has no publish transaction", () => {
  const unverified = buildOutcomeEvidenceRecords([outcome({ publishedVideoId: "vid1" })], "channel-1")[0]
  expect(unverified.videoId).toBe("vid1")
  expect(unverified.limitations?.join(" ")).toContain("lineage is unverified")
  const verified = buildOutcomeEvidenceRecords([outcome({ publishedVideoId: "vid1", publishTransactionId: "tx1" })], "channel-1")[0]
  expect(verified.limitations?.join(" ")).not.toContain("lineage is unverified")
 })

 it("orders newest first and bounds the record count", () => {
  const outcomes = [1, 2, 3, 4].map((n) => outcome({ id: `o${n}`, createdAt: Date.UTC(2026, 11, n) }))
  const records = buildOutcomeEvidenceRecords(outcomes, "channel-1", { maximumRecords: 2 })
  expect(records.map((record) => record.entityId)).toEqual(["o4", "o3"])
 })

 it("keeps linked evidence and checkpoint ids in provenance without duplicates", () => {
  const [record] = buildOutcomeEvidenceRecords([
   outcome({ evidenceIds: ["e1", "e2"], analyticsCheckpointIds: ["e2", "c1"] }),
  ], "channel-1")
  expect(record.provenance.evidenceIds).toEqual(["outcome:channel-1:o1", "e1", "e2", "c1"])
 })

 it("leaves observedAt null when the ledger timestamp is unusable", () => {
  const [record] = buildOutcomeEvidenceRecords([outcome({ createdAt: Number.NaN })], "channel-1")
  expect(record.observedAt).toBeNull()
 })
})

describe("outcomesEvidenceProducer", () => {
 it("fails closed without channel scope and returns records with it", () => {
  expect(runEvidenceProducer(outcomesEvidenceProducer, [outcome()], {})).toEqual([])
  expect(runEvidenceProducer(outcomesEvidenceProducer, [outcome()], { channelId: "channel-1" })).toHaveLength(1)
  expect(runEvidenceProducer(outcomesEvidenceProducer, [outcome()], { channelId: "channel-2" })).toEqual([])
 })
})
