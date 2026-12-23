import { describe, expect, it } from "vitest"
import { runEvidenceProducer } from "../EvidenceProducer"
import { isEvidenceRecord } from "../EvidenceRecord"
import { collectProducerEvidence } from "../EvidenceProducerRegistry"
import {
 MAX_METADATA_FIELDS_LISTED,
 type MetadataChangeEvidenceInput,
 buildMetadataChangeEvidenceRecords,
 metadataChangeEvidenceProducer,
} from "../MetadataChangeEvidence"

const entry = (over: Record<string, unknown> = {}) => ({
 schemaVersion: 1,
 contentBuildId: "cb-1",
 metadataVersionId: "mv-1",
 operationId: "op-1",
 operation: "edit",
 fields: [
  { field: "title", before: "SECRET OLD TITLE", after: "SECRET NEW TITLE" },
  { field: "description", before: "old", after: "new" },
 ],
 actorType: "creator",
 actorId: null,
 sourceToolId: null,
 generationRecordId: null,
 promptRecipeId: null,
 promptRecipeVersion: null,
 sourceAssetIds: [],
 resultingAssetIds: [],
 publishTransactionId: null,
 approvedSnapshotId: "snap-1",
 approvedSnapshotHash: null,
 publishedVideoId: "video-1",
 analyticsCheckpointIds: [],
 evidenceIds: ["ev-1"],
 occurredAt: "2026-12-01T12:00:00.000Z",
 ...over,
})

const input = (over: Record<string, unknown> = {}, entryOver: Record<string, unknown> = {}): MetadataChangeEvidenceInput =>
 ({ entry: entry(entryOver), contentBuildId: "cb-1", channelId: "channel-1", projectId: "p1", ...over } as unknown as MetadataChangeEvidenceInput)

describe("buildMetadataChangeEvidenceRecords", () => {
 it("fails closed without scope, input, channel match or ContentBuild match", () => {
  expect(buildMetadataChangeEvidenceRecords([input()], "")).toEqual([])
  expect(buildMetadataChangeEvidenceRecords(null, "channel-1")).toEqual([])
  expect(buildMetadataChangeEvidenceRecords([input({ channelId: "channel-2" })], "channel-1")).toEqual([])
  expect(buildMetadataChangeEvidenceRecords([input({ channelId: null })], "channel-1")).toEqual([])
  expect(buildMetadataChangeEvidenceRecords([input({ contentBuildId: "cb-other" })], "channel-1")).toEqual([])
  expect(buildMetadataChangeEvidenceRecords([input({ contentBuildId: null })], "channel-1")).toEqual([])
 })

 it("projects a logged change as an observed publishing record without before/after values", () => {
  const [record] = buildMetadataChangeEvidenceRecords([input()], "channel-1")
  expect(isEvidenceRecord(record)).toBe(true)
  expect(record).toMatchObject({
   id: "publishing:channel-1:metadata:mv-1",
   owner: "publishing",
   channelId: "channel-1",
   projectId: "p1",
   contentBuildId: "cb-1",
   videoId: "video-1",
   metric: "metadata_change",
   value: "edit: title, description",
   epistemicState: "OBSERVED",
   observedAt: "2026-12-01T12:00:00.000Z",
   sourceSnapshotId: "snap-1",
  })
  expect(JSON.stringify(record)).not.toContain("SECRET")
  expect(record.provenance?.evidenceIds).toEqual(["publishing:channel-1:metadata:mv-1", "snap-1", "ev-1"])
  expect(record.limitations?.join(" ")).toContain("says nothing about performance")
 })

 it("skips entries with no changed field names and dedupes versions", () => {
  const records = buildMetadataChangeEvidenceRecords([
   input({}, { metadataVersionId: "empty", fields: [] }),
   input({}, { metadataVersionId: "dup" }),
   input({}, { metadataVersionId: "dup" }),
  ], "channel-1")
  expect(records.map((record) => record.entityId)).toEqual(["dup"])
 })

 it("lists a bounded number of unique field names", () => {
  const fields = Array.from({ length: 15 }, (_, index) => ({ field: `field-${index}`, before: null, after: null }))
  const [record] = buildMetadataChangeEvidenceRecords([input({}, { fields })], "channel-1")
  expect(String(record.value).split(", ")).toHaveLength(MAX_METADATA_FIELDS_LISTED)
 })

 it("orders newest first and bounds the record count", () => {
  const inputs = [1, 2, 3].map((day) => input({}, { metadataVersionId: `mv-${day}`, occurredAt: `2026-12-0${day}T00:00:00.000Z` }))
  const records = buildMetadataChangeEvidenceRecords(inputs, "channel-1", { maximumRecords: 2 })
  expect(records.map((record) => record.entityId)).toEqual(["mv-3", "mv-2"])
 })
})

describe("metadataChangeEvidenceProducer", () => {
 it("requires channel scope", () => {
  expect(runEvidenceProducer(metadataChangeEvidenceProducer, [input()], {})).toEqual([])
  expect(runEvidenceProducer(metadataChangeEvidenceProducer, [input()], { channelId: "channel-1" })).toHaveLength(1)
  expect(runEvidenceProducer(metadataChangeEvidenceProducer, [input()], { channelId: "channel-2" })).toEqual([])
 })

 it("is collected through collectProducerEvidence under the publishing owner", () => {
  const records = collectProducerEvidence({ metadataChanges: [input()] }, { channelId: "channel-1" })
  expect(records.map((record) => record.owner)).toEqual(["publishing"])
  expect(collectProducerEvidence({ metadataChanges: [input()] }, { channelId: "channel-2" })).toEqual([])
 })
})
