import { describe, expect, it } from "vitest"
import { buildBrainContextPack } from "../BrainContextBroker"
import { buildBrainEvidenceRecordQuality } from "../BrainEvidenceQuality"
import { DEFAULT_BRAIN_USER_CONTROLS } from "../BrainUserControls"
import { resolveProducerEvidenceSection, type BrainProducerEvidenceInputs } from "../BrainProducerEvidence"

const snapshot = {
 brain: { identityAndAspirations: "Build a serious history channel.", contentDNA: "Primary sources.", futureStateMap: "Weekly longform." },
 channel: { label: "History Channel" },
 conversations: { recentFacts: [] },
 inferredProfile: { niche: "Napoleonic history", contentPillars: ["Napoleon"], topicClusters: ["Austerlitz"], videoCount: 12, topEvidenceVideos: [] },
 evidencePack: { missingInputs: [], evidenceIds: [] },
} as any

const metadataEntry = (over: Record<string, unknown> = {}) => ({
 schemaVersion: 1,
 contentBuildId: "cb-1",
 metadataVersionId: "mv-1",
 operationId: "op-1",
 operation: "edit",
 fields: [{ field: "title", before: "SECRET OLD TITLE", after: "SECRET NEW TITLE" }],
 actorType: "creator",
 actorId: null,
 sourceToolId: null,
 generationRecordId: null,
 promptRecipeId: null,
 promptRecipeVersion: null,
 sourceAssetIds: [],
 resultingAssetIds: [],
 publishTransactionId: null,
 approvedSnapshotId: null,
 approvedSnapshotHash: null,
 publishedVideoId: "video-1",
 analyticsCheckpointIds: [],
 evidenceIds: [],
 occurredAt: "2026-12-01T12:00:00.000Z",
 ...over,
})

const metadataChanges = (channelId: string | null = "channel-1") =>
 [{ entry: metadataEntry(), contentBuildId: "cb-1", channelId, projectId: "p1" }] as unknown as BrainProducerEvidenceInputs["metadataChanges"]

const vault = (vaultAccessAllowed = true) => ({
 assets: [{ id: "a1", name: "Thumb draft", kind: "image", source: "upload", projectId: "p1", projectName: null, toolId: null, generationId: null, tags: [], updatedAt: Date.UTC(2026, 11, 1) }],
 vaultAccessAllowed,
}) as unknown as BrainProducerEvidenceInputs["vault"]

const creatorContextWith = (controls: Record<string, boolean>) => ({
 version: "vt-creator-context-v1",
 channelId: "channel-1",
 controls: { ...DEFAULT_BRAIN_USER_CONTROLS, allowAnalytics: false, ...controls },
 profile: null,
 channelKnowledge: null,
 styleProfile: null,
 project: null,
 surface: null,
 selection: null,
 evidenceRefs: [],
 provenance: { profileLoadedAt: null, selectionUpdatedAt: null, projectSource: null },
}) as any

const base = { channelId: "channel-1", systemPrompt: "SYSTEM", snapshot, recentTurns: [] as any[], userText: "Help improve this project." }

describe("BrainContextBroker producer evidence", () => {
 it("renders producer records in their own labelled section with the not-performance policy", () => {
  const result = buildBrainContextPack({ ...base, producerEvidence: { metadataChanges: metadataChanges() } })
  const prompt = result.systemInstruction
  expect(prompt).toContain("PRODUCER EVIDENCE (RECORDED STATE; NOT AUDIENCE PERFORMANCE)")
  expect(prompt).toContain("publishing:channel-1:metadata:mv-1")
  expect(prompt).toContain("not a substitute for YouTube Analytics API metrics")
  expect(prompt).not.toContain("SECRET")
 })

 it("renders nothing when no producer inputs are supplied", () => {
  const result = buildBrainContextPack({ ...base })
  expect(result.systemInstruction).not.toContain("PRODUCER EVIDENCE")
 })

 it("fails closed without an active channel", () => {
  const result = buildBrainContextPack({ ...base, channelId: null, producerEvidence: { metadataChanges: metadataChanges() } })
  expect(result.systemInstruction).not.toContain("publishing:channel-1:metadata:mv-1")
  expect(result.budget.omittedSections).toContain("producer_evidence_unscoped")
 })

 it("never renders records resolved for another channel", () => {
  const result = buildBrainContextPack({ ...base, producerEvidence: { metadataChanges: metadataChanges("channel-2") } })
  expect(result.systemInstruction).not.toContain("metadata:mv-1")
 })

 it("removes publishing records when the publisher control is off", () => {
  const result = buildBrainContextPack({
   ...base,
   creatorContext: creatorContextWith({ allowPublisher: false }),
   producerEvidence: { metadataChanges: metadataChanges() },
  })
  expect(result.systemInstruction).not.toContain("publishing:channel-1:metadata:mv-1")
  expect(result.budget.omittedSections).toContain("producer_evidence_publishing_disabled")
 })

 it("removes everything when the Brain is disabled", () => {
  const result = buildBrainContextPack({
   ...base,
   creatorContext: creatorContextWith({ enabled: false }),
   producerEvidence: { metadataChanges: metadataChanges(), vault: vault() },
  })
  expect(result.systemInstruction).not.toContain("PRODUCER EVIDENCE")
 })

 it("renders Vault records only with the Vault control on, project scope and Vault access", () => {
  const allowed = buildBrainContextPack({ ...base, producerProjectId: "p1", producerEvidence: { vault: vault() } })
  expect(allowed.systemInstruction).toContain("vault-asset:channel-1:p1:a1")

  const controlOff = buildBrainContextPack({
   ...base,
   producerProjectId: "p1",
   creatorContext: creatorContextWith({ allowVault: false }),
   producerEvidence: { vault: vault() },
  })
  expect(controlOff.systemInstruction).not.toContain("vault-asset:")
  expect(controlOff.budget.omittedSections).toContain("producer_evidence_vault_disabled")

  const noProject = buildBrainContextPack({ ...base, producerEvidence: { vault: vault() } })
  expect(noProject.systemInstruction).not.toContain("vault-asset:")

  const noAccess = buildBrainContextPack({ ...base, producerProjectId: "p1", producerEvidence: { vault: vault(false) } })
  expect(noAccess.systemInstruction).not.toContain("vault-asset:")
 })

 it("includes imported YouTube catalog evidence only while analytics access is enabled", () => {
  const youtubeRead = [{
   id: "youtube-read:channel-1:channel:channel-1:channel_title",
   owner: "youtube-read",
   sourceRef: "youtube-data-api:channels/channel-1",
   channelId: "channel-1",
   metric: "channel_title",
   value: "History Channel",
   freshness: "fresh",
   epistemicState: "OBSERVED",
   provenance: { evidenceIds: ["youtube-data-api:channels/channel-1"] },
  }] as any
  const allowed = buildBrainContextPack({
   ...base,
   creatorContext: creatorContextWith({ allowAnalytics: true }),
   producerEvidence: { youtubeRead },
  })
  expect(allowed.systemInstruction).toContain("History Channel")
  const blocked = buildBrainContextPack({
   ...base,
   creatorContext: creatorContextWith({ allowAnalytics: false }),
   producerEvidence: { youtubeRead },
  })
  expect(blocked.systemInstruction).not.toContain("youtube-read:channel-1")
  expect(blocked.budget.omittedSections).toContain("producer_evidence_youtube-read_disabled")
 })


 it("ranks imported channel evidence against the current question", () => {
  const records = [
   { id: "yt-unrelated", owner: "youtube-read", sourceRef: "youtube-data-api:videos/other", channelId: "channel-1", videoId: "other", metric: "video_title", value: "Unrelated Upload", freshness: "fresh", epistemicState: "OBSERVED", provenance: { evidenceIds: ["yt-unrelated"] } },
   { id: "yt-relevant", owner: "youtube-read", sourceRef: "youtube-data-api:videos/austerlitz", channelId: "channel-1", videoId: "austerlitz", metric: "video_title", value: "The Battle of Austerlitz", freshness: "fresh", epistemicState: "OBSERVED", provenance: { evidenceIds: ["yt-relevant"] } },
  ] as any
  const section = resolveProducerEvidenceSection({
   controls: DEFAULT_BRAIN_USER_CONTROLS,
   channelId: "channel-1",
   userText: "Tell me about Austerlitz",
   inputs: { youtubeRead: records },
  })
  expect(section.records[0].id).toBe("yt-relevant")
 })

 it("does not disturb the analytics evidence grade parity", () => {
  const record = {
   id: "analytics:snapshot-1:channel_summary:views",
   owner: "analytics-canon",
   sourceRef: "channel_summary",
   sourceSnapshotId: "snapshot-1",
   channelId: "channel-1",
   metric: "views",
   value: 2800,
   unit: "count",
   freshness: "fresh",
   observedAt: null,
   updatedAt: "2026-10-19T00:00:00.000Z",
   epistemicState: "OBSERVED",
   availability: "available",
   confidence: 1,
   provenance: { evidenceIds: ["evidence:channel-summary"] },
  } as any
  const result = buildBrainContextPack({
   ...base,
   userText: "How many views?",
   evidenceRecords: [record],
   evidenceRecordQuality: buildBrainEvidenceRecordQuality([record], { expectedChannelId: "channel-1" }),
   producerEvidence: { metadataChanges: metadataChanges() },
  })
  expect(result.systemInstruction).toContain("parity=verified")
  expect(result.systemInstruction).not.toContain("MISMATCH")
  expect(result.systemInstruction).toContain("value=2800")
  expect(result.systemInstruction).toContain("publishing:channel-1:metadata:mv-1")
 })
})
