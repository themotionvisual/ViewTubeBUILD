import { describe, expect, it } from "vitest"
import { buildProjectEvidenceRecords } from "../ProjectEvidence"
import { isEvidenceRecord } from "../EvidenceRecord"
import type { AlgorithmProjectContext } from "../AlgorithmIntelligenceOrchestrator"

const project = {
 channelId: "channel-1",
 projectId: "project-9",
 contentBuildId: "build-3",
 title: "The Siege of Vienna",
 topic: "Ottoman history",
 format: "long",
 plannedPublishAt: "2026-12-30",
 targetAudience: ["History fans", "Students"],
 evidenceIds: [],
} as unknown as AlgorithmProjectContext

describe("buildProjectEvidenceRecords", () => {
 it("projects plan fields into scoped project-owned evidence", () => {
  const records = buildProjectEvidenceRecords(project, "channel-1")
  expect(records.map((record) => record.id)).toEqual([
   "project-fact:channel-1:project-9:title",
   "project-fact:channel-1:project-9:topic",
   "project-fact:channel-1:project-9:format",
   "project-fact:channel-1:project-9:plannedPublishAt",
   "project-fact:channel-1:project-9:targetAudience",
  ])
  expect(records.every((record) => record.owner === "project" && record.epistemicState === "USER_PROVIDED")).toBe(true)
  expect(records.every((record) => record.channelId === "channel-1" && record.projectId === "project-9" && record.contentBuildId === "build-3")).toBe(true)
  expect(records.find((record) => record.id.endsWith(":targetAudience"))?.value).toBe("History fans, Students")
  expect(records.every((record) => isEvidenceRecord(record))).toBe(true)
  expect(records.every((record) => record.provenance.evidenceIds.includes(record.id))).toBe(true)
 })

 it("states that plan facts are not measured evidence", () => {
  const records = buildProjectEvidenceRecords(project, "channel-1")
  expect(records.every((record) => record.limitations?.some((item) => item.includes("not measured")))).toBe(true)
  expect(records.every((record) => record.freshness === "unknown" && record.observedAt === null)).toBe(true)
 })

 it("fails closed without a project, channel scope, or when the channel does not match", () => {
  expect(buildProjectEvidenceRecords(null, "channel-1")).toEqual([])
  expect(buildProjectEvidenceRecords(project, null)).toEqual([])
  expect(buildProjectEvidenceRecords(project, "channel-2")).toEqual([])
 })

 it("skips empty fields instead of recording blanks or zeros", () => {
  const sparse = { ...project, topic: "  ", format: null, targetAudience: [] } as unknown as AlgorithmProjectContext
  const ids = buildProjectEvidenceRecords(sparse, "channel-1").map((record) => record.id)
  expect(ids).toEqual([
   "project-fact:channel-1:project-9:title",
   "project-fact:channel-1:project-9:plannedPublishAt",
  ])
 })

 it("requires a project id", () => {
  const noId = { ...project, projectId: "" } as unknown as AlgorithmProjectContext
  expect(buildProjectEvidenceRecords(noId, "channel-1")).toEqual([])
 })
})
