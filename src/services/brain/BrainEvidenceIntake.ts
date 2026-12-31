import type { ContentBuildMetadataHistoryEntry } from "../asset-engine/contracts"
import { getContentBuild, listContentBuildMetadataHistory } from "../asset-engine/ContentBuildRepository"
import { listPublishTransactions, type ContentBuildPublishTransaction } from "../asset-engine/PublishTransaction"
import type { AlgorithmProjectContext } from "./AlgorithmIntelligenceOrchestrator"
import { listBrainOutcomes, type BrainOutcomeRecord } from "./BrainOutcomeLedger"
import type { BrainProducerEvidenceInputs } from "./BrainProducerEvidence"
import { canBrainUseCapability, type BrainUserControls } from "./BrainUserControls"
import { searchVaultForBrain, type BrainVaultSearchInput, type BrainVaultSearchResult } from "./BrainVaultAdapter"
import type { EvidenceOwner } from "./EvidenceRecord"
import { listCanonicalChannelRecords, listCanonicalVideoRecords, listCanonicalPlaylistRecords } from "../canonicalSync/storage"
import type { CanonicalVideoRecord, CanonicalPlaylistRecord } from "../canonicalSync/contracts"
import { buildYouTubeReadEvidenceRecords, type YouTubeReadEvidenceSnapshot } from "./YouTubeReadEvidence"

/**
 * Whether a source could be read at all. `not_scoped` and `unavailable` must never be
 * reported as `empty`: an absent read is evidence of absence, an unread source is not.
 */
export type EvidenceSourceReadStatus =
 | "not_scoped"
 | "unavailable"
 | "failed"
 | "empty"
 | "available"

export interface EvidenceSourceRead {
 owner: EvidenceOwner
 status: EvidenceSourceReadStatus
 /** Count of source items supplied for this owner before projection. */
 recordCount: number
 /** Why the source was not read, or which sub-source a row describes. */
 reason?: string
 /** Distinguishes rows for an owner with more than one source, such as publishing. */
 label?: string
}

export interface BrainEvidenceIntake {
 inputs: BrainProducerEvidenceInputs
 sources: EvidenceSourceRead[]
 contentBuildId: string | null
 projectId: string | null
}

const readFailureReason = (error: unknown): string => {
 if (error instanceof Error && error.message) return error.message
 return "unknown_read_failure"
}

/**
 * Resolve every recorded-state evidence source for one turn, once. The result is frozen so
 * both context builds in a turn observe the same inputs and no downstream code can add a
 * source after the fact. A failed read is recorded as failed and supplies nothing; it is
 * never converted into an empty success.
 */
export const resolveBrainEvidenceIntake = async (input: {
 channelId: string
 userText?: string
 projectId?: string | null
 contentBuildId?: string | null
 project?: AlgorithmProjectContext | null
 controls: BrainUserControls
 readOutcomes?: (channelId: string) => readonly BrainOutcomeRecord[]
 readPublishTransactions?: (contentBuildId: string) => readonly ContentBuildPublishTransaction[]
 readMetadataHistory?: (contentBuildId: string) => readonly ContentBuildMetadataHistoryEntry[]
 readContentBuild?: (contentBuildId: string) => { channelId?: string | null } | null
 readVault?: (input: BrainVaultSearchInput) => BrainVaultSearchResult
 readYouTubeCatalog?: (channelId: string) => Promise<YouTubeReadEvidenceSnapshot>
}): Promise<BrainEvidenceIntake> => {
 const channelId = String(input.channelId || "").trim()
 const projectId = String(input.projectId || "").trim() || null
 const contentBuildId = String(input.contentBuildId || "").trim() || null
 const controls = input.controls
 const sources: EvidenceSourceRead[] = []
 const inputs: BrainProducerEvidenceInputs = {}

 const record = (
  owner: EvidenceOwner,
  status: EvidenceSourceReadStatus,
  recordCount = 0,
  reason?: string,
  label?: string,
 ): void => {
  const entry: EvidenceSourceRead = { owner, status, recordCount }
  if (reason) entry.reason = reason
  if (label) entry.label = label
  sources.push(entry)
 }

 // Imported YouTube channel metadata, video inventory and playlists are read from the
 // canonical sync stores. This is metadata context; analytics metrics remain owned by EV-01.
 if (!channelId) {
  record("youtube-read", "not_scoped", 0, "no_channel_scope")
 } else if (!canBrainUseCapability(controls, "analytics")) {
  record("youtube-read", "not_scoped", 0, "analytics_disabled")
 } else {
  const readYouTubeCatalog = input.readYouTubeCatalog ?? (async (scopeChannelId: string): Promise<YouTubeReadEvidenceSnapshot> => {
   const [channels, videos, playlists] = await Promise.all([
    listCanonicalChannelRecords(),
    listCanonicalVideoRecords(scopeChannelId),
    listCanonicalPlaylistRecords(scopeChannelId),
   ])
   return {
    channel: channels.find((item) => item.channelId === scopeChannelId) || null,
    videos,
    playlists,
   }
  })
  try {
   const snapshot = await readYouTubeCatalog(channelId)
   const channelMatches = snapshot.channel?.channelId === channelId
   const videos = snapshot.videos.filter((item: CanonicalVideoRecord) => item.channelId === channelId)
   const playlists = snapshot.playlists.filter((item: CanonicalPlaylistRecord) => item.channelId === channelId)
   if (!channelMatches) {
    record("youtube-read", "unavailable", 0, "channel_bootstrap_not_found")
   } else {
    inputs.youtubeRead = buildYouTubeReadEvidenceRecords(snapshot, channelId, input.userText || "")
    record("youtube-read", inputs.youtubeRead.length ? "available" : "empty", 1 + videos.length + playlists.length, undefined, "channel_video_playlist_catalog")
   }
  } catch (error) {
   record("youtube-read", "failed", 0, readFailureReason(error), "channel_video_playlist_catalog")
  }
 }

 // Project: the caller resolves it from the channel-scoped CreatorContext.
 if (input.project) {
  inputs.project = input.project
  record("project", "available", 1)
 } else {
  record("project", "not_scoped", 0, "no_active_project")
 }

 // Outcomes: gated exactly as the producer evidence renderer gates them. Recorded outcomes
 // only mean something alongside the project they belong to, so no project means no read.
 const outcomesAllowed = controls.enabled && controls.personalization
 if (!outcomesAllowed) {
  record("outcomes", "not_scoped", 0, "personalization_disabled")
 } else if (!projectId) {
  record("outcomes", "not_scoped", 0, "no_active_project")
 } else {
  const readOutcomes = input.readOutcomes ?? ((scopeChannelId: string) => listBrainOutcomes(scopeChannelId))
  try {
   const outcomes = readOutcomes(channelId)
   inputs.outcomes = outcomes
   record("outcomes", outcomes.length ? "available" : "empty", outcomes.length)
  } catch (error) {
   record("outcomes", "failed", 0, readFailureReason(error))
  }
 }

 // Publishing and metadata history are ContentBuild-scoped. The build must exist and belong
 // to this channel before either source is read, so build-scoped records never cross a
 // channel boundary.
 const publishingAllowed = canBrainUseCapability(controls, "publisher")
 if (!contentBuildId) {
  record("publishing", "not_scoped", 0, "no_content_build")
 } else if (!publishingAllowed) {
  record("publishing", "not_scoped", 0, "publisher_disabled")
 } else {
  const readContentBuild = input.readContentBuild ?? ((id: string) => getContentBuild(id))
  let buildChannelId: string | null = null
  let buildAvailable = false
  try {
   const build = readContentBuild(contentBuildId)
   buildAvailable = Boolean(build)
   buildChannelId = String(build?.channelId || "").trim() || null
  } catch (error) {
   record("publishing", "failed", 0, readFailureReason(error))
  }
  if (!sources.some((source) => source.owner === "publishing")) {
   if (!buildAvailable || buildChannelId !== channelId) {
    record("publishing", "unavailable", 0, "content_build_channel_mismatch")
   } else {
    const readPublishTransactions = input.readPublishTransactions ?? ((id: string) => listPublishTransactions(id))
    const readMetadataHistory = input.readMetadataHistory ?? ((id: string) => listContentBuildMetadataHistory(id))
    try {
     const transactions = readPublishTransactions(contentBuildId)
     inputs.publishing = transactions.map((transaction) => ({ transaction, channelId, projectId }))
     record("publishing", transactions.length ? "available" : "empty", transactions.length, undefined, "publish_transactions")
    } catch (error) {
     record("publishing", "failed", 0, readFailureReason(error), "publish_transactions")
    }
    try {
     const entries = readMetadataHistory(contentBuildId)
     inputs.metadataChanges = entries.map((entry) => ({ entry, contentBuildId, channelId, projectId }))
     record("publishing", entries.length ? "available" : "empty", entries.length, undefined, "metadata_history")
    } catch (error) {
     record("publishing", "failed", 0, readFailureReason(error), "metadata_history")
    }
   }
  }
 }

 // Vault assets carry no channel id, so scope comes from the project. The capability check
 // is the only gate: the adapter re-reads controls, so pass the channel so it reads the
 // same channel-scoped setting.
 const vaultAllowed = canBrainUseCapability(controls, "vault")
 if (!vaultAllowed) {
  record("vault", "not_scoped", 0, "vault_disabled")
 } else {
  const readVault = input.readVault ?? ((search: BrainVaultSearchInput) => searchVaultForBrain(search))
  try {
   const result = readVault({ projectId, channelId })
   const assets = result?.assets || []
   inputs.vault = { assets, vaultAccessAllowed: vaultAllowed }
   record("vault", assets.length ? "available" : "empty", assets.length)
  } catch (error) {
   record("vault", "failed", 0, readFailureReason(error))
  }
 }

 return {
  inputs: Object.freeze(inputs),
  sources,
  contentBuildId,
  projectId,
 }
}
