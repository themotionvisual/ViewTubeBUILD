import { describe, expect, it, vi } from "vitest"
import type { ContentBuildMetadataHistoryEntry } from "../../asset-engine/contracts"
import type { ContentBuildPublishTransaction } from "../../asset-engine/PublishTransaction"
import type { AlgorithmProjectContext } from "../AlgorithmIntelligenceOrchestrator"
import { resolveBrainEvidenceIntake } from "../BrainEvidenceIntake"
import type { BrainOutcomeRecord } from "../BrainOutcomeLedger"
import { DEFAULT_BRAIN_USER_CONTROLS, type BrainUserControls } from "../BrainUserControls"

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

const base = {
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
}

const statusOf = (result: ReturnType<typeof resolveBrainEvidenceIntake>, owner: string, label?: string) =>
 result.sources.find((source) => source.owner === owner && (label ? source.label === label : true))

describe("brain evidence intake", () => {
 it("supplies every available source in one frozen packet", () => {
  const intake = resolveBrainEvidenceIntake(base)
  expect(statusOf(intake, "project")?.status).toBe("available")
  expect(statusOf(intake, "outcomes")?.status).toBe("available")
  expect(statusOf(intake, "outcomes")?.recordCount).toBe(1)
  expect(statusOf(intake, "publishing", "publish_transactions")?.status).toBe("available")
  expect(statusOf(intake, "publishing", "metadata_history")?.status).toBe("available")
  expect(statusOf(intake, "vault")?.status).toBe("available")
  expect(intake.inputs.project).toBe(project)
  expect(intake.inputs.outcomes).toHaveLength(1)
  expect(intake.inputs.publishing).toHaveLength(1)
  expect(intake.inputs.metadataChanges).toHaveLength(1)
  expect(intake.inputs.vault?.assets).toHaveLength(1)
  expect(Object.isFrozen(intake.inputs)).toBe(true)
 })

 it("refuses build-scoped reads when the ContentBuild belongs to another channel", () => {
  const readPublishTransactions = vi.fn(() => [transaction])
  const readMetadataHistory = vi.fn(() => [metadataEntry])
  const intake = resolveBrainEvidenceIntake({
   ...base,
   readContentBuild: () => ({ channelId: "channel-other" }),
   readPublishTransactions,
   readMetadataHistory,
  })
  expect(statusOf(intake, "publishing")?.status).toBe("unavailable")
  expect(statusOf(intake, "publishing")?.reason).toBe("content_build_channel_mismatch")
  expect(intake.inputs.publishing).toBeUndefined()
  expect(intake.inputs.metadataChanges).toBeUndefined()
  expect(readPublishTransactions).not.toHaveBeenCalled()
  expect(readMetadataHistory).not.toHaveBeenCalled()
 })

 it("reports a missing ContentBuild as unavailable, not empty", () => {
  const intake = resolveBrainEvidenceIntake({ ...base, readContentBuild: () => null })
  expect(statusOf(intake, "publishing")?.status).toBe("unavailable")
  expect(statusOf(intake, "publishing")?.reason).toBe("content_build_channel_mismatch")
 })

 it("records a failed read without throwing and keeps other sources", () => {
  const intake = resolveBrainEvidenceIntake({
   ...base,
   readOutcomes: () => {
    throw new Error("ledger unavailable")
   },
  })
  expect(statusOf(intake, "outcomes")?.status).toBe("failed")
  expect(statusOf(intake, "outcomes")?.reason).toBe("ledger unavailable")
  expect(intake.inputs.outcomes).toBeUndefined()
  expect(statusOf(intake, "vault")?.status).toBe("available")
 })

 it("keeps an empty successful read so producers can project missingness", () => {
  const intake = resolveBrainEvidenceIntake({
   ...base,
   readOutcomes: () => [],
   readVault: () => ({ assets: [], evidence: [] }),
  })
  expect(statusOf(intake, "outcomes")?.status).toBe("empty")
  expect(intake.inputs.outcomes).toEqual([])
  expect(statusOf(intake, "vault")?.status).toBe("empty")
  expect(intake.inputs.vault?.assets).toEqual([])
 })

 it("never reads Vault when the control is off", () => {
  const readVault = vi.fn(() => ({ assets: [vaultAsset], evidence: [] }))
  const intake = resolveBrainEvidenceIntake({
   ...base,
   controls: controls({ allowVault: false }),
   readVault,
  })
  expect(statusOf(intake, "vault")?.status).toBe("not_scoped")
  expect(statusOf(intake, "vault")?.reason).toBe("vault_disabled")
  expect(readVault).not.toHaveBeenCalled()
  expect(intake.inputs.vault).toBeUndefined()
 })

 it("does not read outcomes without an active project", () => {
  const readOutcomes = vi.fn(() => [outcome])
  const intake = resolveBrainEvidenceIntake({
   ...base,
   projectId: null,
   project: null,
   readOutcomes,
  })
  expect(statusOf(intake, "outcomes")?.status).toBe("not_scoped")
  expect(statusOf(intake, "outcomes")?.reason).toBe("no_active_project")
  expect(statusOf(intake, "project")?.reason).toBe("no_active_project")
  expect(readOutcomes).not.toHaveBeenCalled()
 })

 it("does not read outcomes when personalization is off", () => {
  const readOutcomes = vi.fn(() => [outcome])
  const intake = resolveBrainEvidenceIntake({
   ...base,
   controls: controls({ personalization: false }),
   readOutcomes,
  })
  expect(statusOf(intake, "outcomes")?.reason).toBe("personalization_disabled")
  expect(readOutcomes).not.toHaveBeenCalled()
 })

 it("forwards the channel id to the Vault read", () => {
  const readVault = vi.fn(() => ({ assets: [], evidence: [] }))
  resolveBrainEvidenceIntake({ ...base, readVault })
  expect(readVault).toHaveBeenCalledWith(expect.objectContaining({ channelId: CHANNEL, projectId: PROJECT }))
 })

 it("records no content build when the turn has none", () => {
  const intake = resolveBrainEvidenceIntake({ ...base, contentBuildId: null })
  expect(statusOf(intake, "publishing")?.status).toBe("not_scoped")
  expect(statusOf(intake, "publishing")?.reason).toBe("no_content_build")
  expect(intake.inputs.publishing).toBeUndefined()
 })
})
