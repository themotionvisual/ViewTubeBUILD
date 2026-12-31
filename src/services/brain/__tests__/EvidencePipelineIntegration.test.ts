import { describe, expect, it } from "vitest"
import type { ContentBuildMetadataHistoryEntry } from "../../asset-engine/contracts"
import type { ContentBuildPublishTransaction } from "../../asset-engine/PublishTransaction"
import type { AlgorithmProjectContext } from "../AlgorithmIntelligenceOrchestrator"
import { assessBrainEvidence } from "../BrainEvidenceAssessment"
import { resolveBrainEvidenceIntake } from "../BrainEvidenceIntake"
import type { BrainOutcomeRecord } from "../BrainOutcomeLedger"
import { resolveProducerEvidenceSection } from "../BrainProducerEvidence"
import { DEFAULT_BRAIN_USER_CONTROLS, type BrainUserControls } from "../BrainUserControls"
import {
 formatEvidenceRecordForPrompt,
 getEvidenceRecordsActuallyRendered,
 type EvidenceRecord,
} from "../EvidenceRecord"

const CHANNEL = "channel-1"
const BUILD = "build-1"
const PROJECT = "project-1"

const controls = (over: Partial<BrainUserControls> = {}): BrainUserControls => ({
 ...DEFAULT_BRAIN_USER_CONTROLS,
 ...over,
})

const project = {
 channelId: CHANNEL,
 projectId: PROJECT,
 contentBuildId: BUILD,
 title: "Working title",
} as unknown as AlgorithmProjectContext

const outcome = {
 id: "outcome-1",
 channelId: CHANNEL,
 sourceToolId: "studio",
 targetToolId: null,
 outcome: "completed",
 summary: "summary",
 evidence: [],
 confidence: "medium",
 createdAt: Date.UTC(2026, 11, 1),
} as unknown as BrainOutcomeRecord

const transaction = {
 id: "transaction-1",
 contentBuildId: BUILD,
 approvedSnapshotId: "snapshot-1",
 approvedSnapshotHash: "hash-1",
 status: "running",
 steps: {},
 assetLock: { scheduledAt: null },
 updatedAt: "2026-12-01T10:00:00.000Z",
} as unknown as ContentBuildPublishTransaction

const metadataEntry = {
 schemaVersion: 1,
 contentBuildId: BUILD,
 metadataVersionId: "version-1",
 operationId: "operation-1",
 operation: "edit",
 fields: [],
 actorType: "creator",
 actorId: null,
 sourceToolId: null,
 generationRecordId: null,
 promptRecipeId: null,
 promptRecipeVersion: null,
 sourceAssetIds: [],
 resultingAssetIds: [],
} as unknown as ContentBuildMetadataHistoryEntry

const vaultAsset = {
 id: "asset-1",
 name: "Thumbnail",
 kind: "image" as const,
 source: "upload",
 projectId: PROJECT,
 projectName: null,
 toolId: null,
 generationId: null,
 tags: [],
 updatedAt: Date.UTC(2026, 11, 1),
}

const intakeInput = {
 channelId: CHANNEL,
 projectId: PROJECT,
 contentBuildId: BUILD,
 project,
 controls: controls(),
 readContentBuild: () => ({ channelId: CHANNEL }),
 readOutcomes: () => [outcome],
 readPublishTransactions: () => [transaction],
 readMetadataHistory: () => [metadataEntry],
 readVault: () => ({ assets: [vaultAsset], evidence: [] }),
 readYouTubeCatalog: async () => ({ channel: { channelId: CHANNEL, title: "History Channel", description: "History", tags: [], syncedAt: "2026-12-23T10:00:00.000Z" } as any, videos: [], playlists: [] }),
}

const record = (overrides: Partial<EvidenceRecord> = {}): EvidenceRecord => ({
 id: "analytics:views",
 owner: "analytics-canon",
 sourceRef: "vt-sync",
 freshness: "fresh",
 epistemicState: "OBSERVED",
 provenance: { evidenceIds: ["analytics:views"] },
 ...overrides,
})

const creatorAnswer = record({
 id: "creator-confirmed:niche",
 owner: "creator-confirmed",
 sourceRef: "channel-context",
 epistemicState: "USER_PROVIDED",
 provenance: { evidenceIds: ["creator-confirmed:niche"] },
})

/** The full pipeline: intake reads, producer projection, prompt rendering, assessment. */
const buildPacket = async () => {
 const intake = await resolveBrainEvidenceIntake(intakeInput)
 const section = resolveProducerEvidenceSection({
  controls: controls(),
  channelId: CHANNEL,
  projectId: PROJECT,
  inputs: intake.inputs,
 })
 const supplied = [record(), creatorAnswer, ...section.records]
 const assessment = assessBrainEvidence({ records: supplied })
 return { intake, section, supplied, assessment }
}

describe("evidence pipeline", () => {
 it("renders, assesses and keeps every claimed record visible in the prompt", async () => {
  const { section, supplied, assessment } = await buildPacket()
  expect(section.text.length).toBeGreaterThan(0)
  expect(section.records.length).toBeGreaterThan(0)
  for (const rendered of section.records) {
   expect(section.text).toContain(formatEvidenceRecordForPrompt(rendered))
  }
  expect(assessment.total).toBeGreaterThan(0)
  expect(["complete", "partial"]).toContain(assessment.verdict)
  // A control mistake would silently remove an owner, so name the failure mode directly.
  for (const owner of ["project", "outcomes", "publishing", "vault", "youtube-read"]) {
   expect(section.omittedSections).not.toContain(`producer_evidence_${owner}_disabled`)
  }
  expect(supplied.some((item) => item.owner === "outcomes")).toBe(true)
  expect(supplied.some((item) => item.owner === "publishing")).toBe(true)
  expect(supplied.some((item) => item.owner === "vault")).toBe(true)
  expect(supplied.some((item) => item.owner === "youtube-read")).toBe(true)
 })

 it("names exactly the records that survived prompt rendering", async () => {
  const { section, supplied } = await buildPacket()
  const unrendered = record({ id: "analytics:never-rendered" })
  const rendered = getEvidenceRecordsActuallyRendered(section.text, [...supplied, unrendered])
  const renderedIds = rendered.map((item) => item.id).sort()
  expect(renderedIds).toEqual(section.records.map((item) => item.id).sort())
  expect(renderedIds).not.toContain("analytics:never-rendered")
 })

 it("reports a record that cannot fit the budget as omitted, not as evidence", async () => {
  const intake = await resolveBrainEvidenceIntake(intakeInput)
  const full = resolveProducerEvidenceSection({
   controls: controls(),
   channelId: CHANNEL,
   projectId: PROJECT,
   inputs: intake.inputs,
  })
  expect(full.records.length).toBeGreaterThan(0)
  const droppedId = full.records[0].id
  const tight = resolveProducerEvidenceSection({
   controls: controls(),
   channelId: CHANNEL,
   projectId: PROJECT,
   inputs: intake.inputs,
   maximumCharacters: 1,
  })
  expect(tight.omittedSections).toContain("producer_evidence_does_not_fit")
  expect(tight.records.map((item) => item.id)).not.toContain(droppedId)
  expect(tight.text).toBe("")
 })

 it("marks required sources that are stale or missing as degraded rather than complete", async () => {
  const stale = record({ id: "outcomes:stale", owner: "outcomes", epistemicState: "STALE", freshness: "stale" })
  const assessment = assessBrainEvidence({
   records: [stale],
   requiredOwners: ["outcomes", "publishing"],
  })
  expect(assessment.verdict).toBe("insufficient")
  expect(assessment.byOwnerRecord.outcomes?.usability).toBe("stale")
  // Nothing was supplied for publishing, so it has no dossier and its gap is reported instead.
  expect(assessment.byOwnerRecord.publishing).toBeUndefined()
  expect(assessment.meaning.join(" ")).toContain("Missing sources: publishing")
 })
})
