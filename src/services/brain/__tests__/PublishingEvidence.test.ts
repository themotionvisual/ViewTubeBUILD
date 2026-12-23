import { describe, expect, it } from "vitest"
import type { ContentBuildPublishTransaction } from "../../asset-engine/PublishTransaction"
import { runEvidenceProducer } from "../EvidenceProducer"
import { isEvidenceRecord } from "../EvidenceRecord"
import {
 type PublishingEvidenceInput,
 buildPublishingEvidenceRecords,
 publishingEvidenceProducer,
} from "../PublishingEvidence"

const transaction = (over: Record<string, unknown> = {}): ContentBuildPublishTransaction => ({
 id: "t1",
 contentBuildId: "b1",
 videoPackageId: "pkg1",
 idempotencyKey: "k1",
 approvedSnapshotId: "s1",
 approvedSnapshotHash: "hash1",
 status: "completed",
 steps: {
  "creator-approval": { status: "completed", completedAt: "2026-12-01T10:00:00.000Z" },
  "upload-video": { status: "completed", completedAt: "2026-12-01T10:30:00.000Z" },
  "bind-youtube": { status: "completed", completedAt: "2026-12-01T10:40:00.000Z" },
  "verify-remote-state": { status: "completed", completedAt: "2026-12-01T11:00:00.000Z" },
 },
 assetLock: { scheduledAt: null },
 youtubeVideoId: "vid1",
 startedAt: "2026-12-01T09:00:00.000Z",
 updatedAt: "2026-12-01T11:00:00.000Z",
 completedAt: "2026-12-01T11:00:00.000Z",
 ...over,
} as unknown as ContentBuildPublishTransaction)

const input = (over: Record<string, unknown> = {}, channelId: string | null = "channel-1"): PublishingEvidenceInput => ({
 transaction: transaction(over),
 channelId,
 projectId: "p1",
})

describe("buildPublishingEvidenceRecords", () => {
 it("returns nothing without a channel scope or inputs", () => {
  expect(buildPublishingEvidenceRecords([input()], "")).toEqual([])
  expect(buildPublishingEvidenceRecords([input()], null)).toEqual([])
  expect(buildPublishingEvidenceRecords(null, "channel-1")).toEqual([])
 })

 it("drops transactions whose resolved channel does not match", () => {
  expect(buildPublishingEvidenceRecords([input({}, "channel-2"), input({ id: "t2" }, null)], "channel-1")).toEqual([])
 })

 it("projects a verified transaction as status, video id and approved snapshot records", () => {
  const records = buildPublishingEvidenceRecords([input()], "channel-1")
  expect(records.every((record) => isEvidenceRecord(record) && record.owner === "publishing")).toBe(true)
  expect(records.map((record) => record.metric)).toEqual(["publication_status", "youtube_video_id", "approved_snapshot_hash"])
  const [status, video, snapshot] = records
  expect(status).toMatchObject({ value: "completed", epistemicState: "OBSERVED", confidence: 1, videoId: "vid1", projectId: "p1", contentBuildId: "b1", observedAt: "2026-12-01T11:00:00.000Z" })
  expect(video).toMatchObject({ value: "vid1", epistemicState: "OBSERVED" })
  expect(snapshot).toMatchObject({ value: "hash1", epistemicState: "USER_PROVIDED", sourceSnapshotId: "s1" })
 })

 it("reports an ambiguous provider write as MISSING with no value and emits no video record", () => {
  const records = buildPublishingEvidenceRecords([
   input({ status: "failed", steps: { "upload-video": { status: "ambiguous" }, "creator-approval": { status: "completed" } } }),
  ], "channel-1")
  const status = records.find((record) => record.metric === "publication_status")
  expect(status).toMatchObject({ epistemicState: "MISSING", value: null, missingness: ["upload-video"] })
  expect(records.some((record) => record.metric === "youtube_video_id")).toBe(false)
  expect(status?.limitations?.join(" ")).toContain("ambiguous")
 })

 it("marks an unverified in-flight transaction and gives it no observation time", () => {
  const [status] = buildPublishingEvidenceRecords([
   input({ status: "running", steps: { "creator-approval": { status: "completed" } }, youtubeVideoId: null }),
  ], "channel-1")
  expect(status).toMatchObject({ value: "running", observedAt: null, confidence: null })
  expect(status.limitations?.join(" ")).toContain("not verified")
 })

 it("does not claim a video id that no completed step confirms", () => {
  const records = buildPublishingEvidenceRecords([input({ steps: { "creator-approval": { status: "completed" } } })], "channel-1")
  expect(records.some((record) => record.metric === "youtube_video_id")).toBe(false)
 })

 it("adds a scheduled time only when the lock holds a valid date", () => {
  const scheduled = buildPublishingEvidenceRecords([input({ assetLock: { scheduledAt: "2026-12-10T15:00:00Z" } })], "channel-1")
  expect(scheduled.find((record) => record.metric === "scheduled_publish_at")).toMatchObject({ value: "2026-12-10T15:00:00.000Z", epistemicState: "USER_PROVIDED" })
  const invalid = buildPublishingEvidenceRecords([input({ assetLock: { scheduledAt: "not a date" } })], "channel-1")
  expect(invalid.some((record) => record.metric === "scheduled_publish_at")).toBe(false)
 })

 it("orders newest first and bounds the number of transactions", () => {
  const older = input({ id: "old", updatedAt: "2026-11-01T00:00:00.000Z" })
  const newer = input({ id: "new", updatedAt: "2026-12-02T00:00:00.000Z" })
  const records = buildPublishingEvidenceRecords([older, newer], "channel-1", { maximumTransactions: 1 })
  expect(new Set(records.map((record) => record.entityId))).toEqual(new Set(["new"]))
 })
})

describe("publishingEvidenceProducer", () => {
 it("fails closed without channel scope and for another channel", () => {
  expect(runEvidenceProducer(publishingEvidenceProducer, [input()], {})).toEqual([])
  expect(runEvidenceProducer(publishingEvidenceProducer, [input()], { channelId: "channel-2" })).toEqual([])
  expect(runEvidenceProducer(publishingEvidenceProducer, [input()], { channelId: "channel-1" }).length).toBeGreaterThan(0)
 })
})
