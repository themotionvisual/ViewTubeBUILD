import { describe, expect, it } from "vitest"
import type { ContentBuildPublishTransaction } from "../../asset-engine/PublishTransaction"
import type { AlgorithmProjectContext } from "../AlgorithmIntelligenceOrchestrator"
import type { BrainOutcomeRecord } from "../BrainOutcomeLedger"
import type { EvidenceRecord } from "../EvidenceRecord"
import {
 EVIDENCE_OWNER_COVERAGE,
 checkRequiredEvidenceOwners,
 collectProducerEvidence,
 getDeferredEvidenceOwners,
 getProducibleEvidenceOwners,
 mergeEvidenceRecords,
 projectEvidenceProducer,
 summarizeEvidenceCoverage,
} from "../EvidenceProducerRegistry"
import { runEvidenceProducer } from "../EvidenceProducer"
import type { VaultEvidenceInput } from "../VaultEvidence"

const record = (over: Partial<EvidenceRecord> & Pick<EvidenceRecord, "id" | "owner">): EvidenceRecord => ({
 sourceRef: "test-source",
 freshness: "fresh",
 epistemicState: "OBSERVED",
 provenance: { evidenceIds: [over.id] },
 ...over,
})

const project = {
 channelId: "channel-1",
 projectId: "project-1",
 contentBuildId: "build-1",
 title: "Working title",
 topic: "Topic",
} as unknown as AlgorithmProjectContext

const outcomeRecord = {
 id: "o1",
 channelId: "channel-1",
 sourceToolId: "studio",
 targetToolId: null,
 outcome: "completed",
 summary: "s",
 evidence: [],
 confidence: "medium",
 createdAt: Date.UTC(2026, 11, 1),
} as unknown as BrainOutcomeRecord

const publishTransaction = {
 id: "t1",
 contentBuildId: "build-1",
 approvedSnapshotId: "s1",
 approvedSnapshotHash: "h1",
 status: "running",
 steps: { "creator-approval": { status: "completed", completedAt: "2026-12-01T10:00:00.000Z" } },
 assetLock: { scheduledAt: null },
 updatedAt: "2026-12-01T10:00:00.000Z",
} as unknown as ContentBuildPublishTransaction

const vaultInput = (vaultAccessAllowed = true) => ({
 assets: [{ id: "a1", name: "Thumb", kind: "image", source: "upload", projectId: "project-1", projectName: null, toolId: null, generationId: null, tags: [], updatedAt: Date.UTC(2026, 11, 1) }],
 vaultAccessAllowed,
} as unknown as VaultEvidenceInput)

describe("EVIDENCE_OWNER_COVERAGE", () => {
 it("covers every declared owner exactly once with unique registry ids", () => {
  const owners = Object.keys(EVIDENCE_OWNER_COVERAGE)
  expect(owners).toHaveLength(11)
  const ids = owners.map((owner) => EVIDENCE_OWNER_COVERAGE[owner as keyof typeof EVIDENCE_OWNER_COVERAGE].registryId)
  expect(new Set(ids).size).toBe(ids.length)
 })

 it("splits owners into producible and deferred without overlap", () => {
  const producible = getProducibleEvidenceOwners()
  const deferred = getDeferredEvidenceOwners()
  expect(producible).toEqual(["analytics-canon", "creator-confirmed", "project", "outcomes", "publishing", "vault", "research", "youtube-read"])
  expect(producible.filter((owner) => deferred.includes(owner))).toEqual([])
  expect(producible.length + deferred.length).toBe(11)
 })

 it("gives every deferred owner a reason", () => {
  for (const owner of getDeferredEvidenceOwners()) {
   expect(EVIDENCE_OWNER_COVERAGE[owner].reason.trim().length).toBeGreaterThan(0)
  }
 })
})

describe("projectEvidenceProducer", () => {
 it("fails closed without channel and project scope", () => {
  expect(runEvidenceProducer(projectEvidenceProducer, project, { channelId: "channel-1" })).toEqual([])
  expect(runEvidenceProducer(projectEvidenceProducer, project, { projectId: "project-1" })).toEqual([])
 })

 it("drops records when the requested project does not match", () => {
  expect(runEvidenceProducer(projectEvidenceProducer, project, { channelId: "channel-1", projectId: "other" })).toEqual([])
 })

 it("projects plan fields as project-owned USER_PROVIDED records", () => {
  const records = runEvidenceProducer(projectEvidenceProducer, project, { channelId: "channel-1", projectId: "project-1" })
  expect(records.length).toBe(2)
  expect(records.every((item) => item.owner === "project" && item.epistemicState === "USER_PROVIDED")).toBe(true)
 })
})

describe("collectProducerEvidence", () => {
 it("returns nothing when no inputs are available", () => {
  expect(collectProducerEvidence({}, { channelId: "channel-1" })).toEqual([])
 })

 it("collects project evidence and ignores absent producers", () => {
  const records = collectProducerEvidence({ project }, { channelId: "channel-1", projectId: "project-1" })
  expect(records.map((item) => item.owner)).toEqual(["project", "project"])
 })

 it("collects outcome evidence and orders it after project evidence", () => {
  const records = collectProducerEvidence({ outcomes: [outcomeRecord], project }, { channelId: "channel-1", projectId: "project-1" })
  expect(records.map((item) => item.owner)).toEqual(["project", "project", "outcomes"])
 })

 it("drops outcome evidence for another channel", () => {
  expect(collectProducerEvidence({ outcomes: [outcomeRecord] }, { channelId: "channel-2" })).toEqual([])
 })

 it("collects publishing evidence after outcomes and drops it for another channel", () => {
  const publishing = [{ transaction: publishTransaction, channelId: "channel-1", projectId: "project-1" }]
  const records = collectProducerEvidence({ outcomes: [outcomeRecord], publishing }, { channelId: "channel-1" })
  expect(records.map((item) => item.owner)).toEqual(["outcomes", "publishing", "publishing"])
  expect(collectProducerEvidence({ publishing }, { channelId: "channel-2" })).toEqual([])
 })

 it("collects vault evidence last, only with project scope and Vault access", () => {
  const scope = { channelId: "channel-1", projectId: "project-1" }
  const records = collectProducerEvidence({ project, vault: vaultInput() }, scope)
  expect(records.map((item) => item.owner)).toEqual(["project", "project", "vault"])
  expect(collectProducerEvidence({ vault: vaultInput() }, { channelId: "channel-1" })).toEqual([])
  expect(collectProducerEvidence({ vault: vaultInput(false) }, scope)).toEqual([])
 })

 it("collects only YouTube catalog records scoped to the requested channel", () => {
  const youtubeRead = [
   record({ id: "yt-1", owner: "youtube-read", channelId: "channel-1", metric: "channel_title", value: "History Channel" }),
   record({ id: "yt-2", owner: "youtube-read", channelId: "channel-2", metric: "channel_title", value: "Other Channel" }),
  ]
  const records = collectProducerEvidence({ youtubeRead }, { channelId: "channel-1" })
  expect(records.map((item) => item.id)).toEqual(["yt-1"])
  expect(records[0].owner).toBe("youtube-read")
 })
})

describe("mergeEvidenceRecords", () => {
 it("flags a duplicate id with different content as conflicting and orders by owner", () => {
  const merged = mergeEvidenceRecords([
   [record({ id: "a", owner: "project" })],
   [record({ id: "b", owner: "analytics-canon" }), record({ id: "a", owner: "project", value: "later" })],
  ])
  expect(merged.map((item) => item.id)).toEqual(["b", "a"])
  expect(merged.find((item) => item.id === "a")?.epistemicState).toBe("CONFLICTING")
  expect(merged.find((item) => item.id === "a")?.value).toBeNull()
 })
})

describe("summarizeEvidenceCoverage", () => {
 it("counts owners and states and flags unusable records", () => {
  const summary = summarizeEvidenceCoverage([
   record({ id: "1", owner: "analytics-canon" }),
   record({ id: "2", owner: "analytics-canon", epistemicState: "MISSING" }),
   record({ id: "3", owner: "project", epistemicState: "STALE" }),
  ])
  expect(summary.total).toBe(3)
  expect(summary.byOwner["analytics-canon"]).toBe(2)
  expect(summary.owners).toEqual(["analytics-canon", "project"])
  expect(summary.unusableCount).toBe(2)
 })
})

describe("checkRequiredEvidenceOwners", () => {
 it("reports missing owners, treating MISSING-only records as absent", () => {
  const check = checkRequiredEvidenceOwners(
   [record({ id: "1", owner: "analytics-canon", epistemicState: "MISSING" })],
   ["analytics-canon", "project"],
  )
  expect(check.satisfied).toBe(false)
  expect(check.missing).toEqual(["analytics-canon", "project"])
 })

 it("reports stale-only owners as degraded but satisfied", () => {
  const check = checkRequiredEvidenceOwners(
   [record({ id: "1", owner: "analytics-canon", epistemicState: "STALE", freshness: "stale" })],
   ["analytics-canon"],
  )
  expect(check).toEqual({ satisfied: true, missing: [], degraded: ["analytics-canon"], conflicting: [] })
 })
})

describe("conflicting and duplicate evidence", () => {
 it("deduplicates identical duplicate ids without flagging a conflict", () => {
  const merged = mergeEvidenceRecords([
   [record({ id: "a", owner: "project" })],
   [record({ id: "a", owner: "project" })],
  ])
  expect(merged).toHaveLength(1)
  expect(merged[0].epistemicState).not.toBe("CONFLICTING")
 })

 it("never lets a conflicting owner satisfy a requirement", () => {
  const check = checkRequiredEvidenceOwners(
   [record({ id: "1", owner: "analytics-canon", epistemicState: "CONFLICTING" })],
   ["analytics-canon"],
  )
  expect(check.satisfied).toBe(false)
  expect(check.conflicting).toEqual(["analytics-canon"])
  expect(check.missing).toEqual([])
 })
})
