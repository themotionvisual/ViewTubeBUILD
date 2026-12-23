import type { VaultAsset } from "../types"
import { acquireYouTubeAssets } from "./youtubeAcquisition"
import { addVaultAsset } from "./vaultAdapter"
import { requestVaultLocalTranscript, type VaultLocalTranscript } from "./vaultIntelligenceClient"
import {
 createVaultTask,
 getVaultTask,
 updateVaultTask,
 type VaultTask,
} from "./vaultTaskCenter"

type TranscriptAcquire = typeof acquireYouTubeAssets

export const runVaultTranscriptTask = async (input: {
 asset: VaultAsset
 videoId: string
 taskId?: string | null
 acquire?: TranscriptAcquire
}): Promise<{ task: VaultTask; asset: VaultAsset | null }> => {
 const acquire = input.acquire || acquireYouTubeAssets
 let task = input.taskId ? getVaultTask(input.taskId) : null
 if (!task) {
  task = createVaultTask({
   type: "transcript",
   label: `Transcript · ${input.asset.name}`,
   assetName: input.asset.name,
   targetAssetId: input.asset.id,
   detail: "Queued for YouTube transcript acquisition.",
  })
 }
 task = updateVaultTask(task.id, {
  status: "processing",
  progress: 25,
  detail: "Requesting transcript from the canonical YouTube acquisition service.",
 }) || task

 try {
  const response = await acquire({ videoId: input.videoId })
  const transcript = response.transcript
  if (!transcript || transcript.status !== "available" || !transcript.text?.trim()) {
   task = updateVaultTask(task.id, {
    status: "failed",
    progress: 100,
    detail: transcript?.warning || transcript?.error || "No transcript is available for this video.",
    error: transcript?.warning || transcript?.error || "No transcript is available for this video.",
   }) || task
   return { task, asset: null }
  }

  const transcriptAsset = addVaultAsset({
   name: `${input.asset.name} · Transcript`,
   kind: "document",
   source: input.asset.source,
   projectId: input.asset.projectId || null,
   projectName: input.asset.projectName || null,
   toolId: "creator-vault-os",
   generationId: input.asset.generationId || null,
   driveFileId: null,
   folderId: input.asset.folderId || null,
   url: null,
   previewUrl: null,
   mimeType: "text/plain",
   tags: Array.from(new Set([...(input.asset.tags || []), "transcript"])),
   metadata: {
    parentAssetIds: [input.asset.id],
    transcriptText: transcript.text,
    transcriptSource: transcript.source,
    transcriptLanguageCode: transcript.languageCode || null,
    youtubeVideoId: input.videoId,
    createdFromAssetId: input.asset.id,
   },
  })

  task = updateVaultTask(task.id, {
   status: "completed",
   progress: 100,
   detail: `Transcript saved as Vault asset ${transcriptAsset.name}.`,
   error: null,
   resultAssetId: transcriptAsset.id,
   resultAssetName: transcriptAsset.name,
  }) || task
  return { task, asset: transcriptAsset }
 } catch (error) {
  task = updateVaultTask(task.id, {
   status: "failed",
   progress: 100,
   detail: error instanceof Error ? error.message : "Transcript acquisition failed.",
   error: error instanceof Error ? error.message : "Transcript acquisition failed.",
  }) || task
  return { task, asset: null }
 }
}


export const resolveVaultTranscriptVideoId = (input: {
 asset: Pick<VaultAsset, "metadata">
 contentBuildVideoId?: string | null
}): string | null => {
 const metadata = input.asset.metadata || {}
 const candidates = [
  metadata.youtubeVideoId,
  metadata.videoId,
  metadata.youtubeId,
  input.contentBuildVideoId,
 ]
 for (const candidate of candidates) {
  if (typeof candidate === "string" && candidate.trim()) return candidate.trim()
 }
 return null
}

type LocalTranscribe = (asset: VaultAsset) => Promise<VaultLocalTranscript>

export const isVaultLocalTranscriptEligible = (asset: Pick<VaultAsset, "kind" | "mimeType">): boolean => {
 const mime = String(asset.mimeType || "").toLowerCase()
 return asset.kind === "video" || asset.kind === "audio" || mime.startsWith("video/") || mime.startsWith("audio/")
}

/**
 * RH-C050: transcribe a local Vault audio/video file (no YouTube video id
 * required). Mirrors runVaultTranscriptTask: Task Center receipt, transcript
 * saved as a child document asset with lineage back to the source.
 */
export const runVaultLocalTranscriptTask = async (input: {
 asset: VaultAsset
 taskId?: string | null
 transcribe?: LocalTranscribe
}): Promise<{ task: VaultTask; asset: VaultAsset | null }> => {
 const transcribe = input.transcribe || requestVaultLocalTranscript
 let task = input.taskId ? getVaultTask(input.taskId) : null
 if (!task) {
  task = createVaultTask({
   type: "transcript",
   label: `Transcript · ${input.asset.name}`,
   assetName: input.asset.name,
   targetAssetId: input.asset.id,
   detail: "Queued for local-file transcription.",
  })
 }
 if (!isVaultLocalTranscriptEligible(input.asset)) {
  const message = "Only audio or video assets can be transcribed."
  task = updateVaultTask(task.id, { status: "failed", progress: 100, detail: message, error: message }) || task
  return { task, asset: null }
 }
 task = updateVaultTask(task.id, {
  status: "processing",
  progress: 25,
  detail: "Uploading the source file to the authenticated Vault transcription service.",
 }) || task
 try {
  const transcript = await transcribe(input.asset)
  if (transcript.status !== "available" || !transcript.text.trim()) {
   const message = "No intelligible speech was found in this file."
   task = updateVaultTask(task.id, { status: "failed", progress: 100, detail: message, error: message }) || task
   return { task, asset: null }
  }
  const transcriptAsset = addVaultAsset({
   name: `${input.asset.name} · Transcript`,
   kind: "document",
   source: input.asset.source,
   projectId: input.asset.projectId || null,
   projectName: input.asset.projectName || null,
   toolId: "creator-vault-os",
   generationId: input.asset.generationId || null,
   driveFileId: null,
   folderId: input.asset.folderId || null,
   url: null,
   previewUrl: null,
   mimeType: "text/plain",
   tags: Array.from(new Set([...(input.asset.tags || []), "transcript"])),
   metadata: {
    parentAssetIds: [input.asset.id],
    transcriptText: transcript.text,
    transcriptSource: transcript.source,
    transcriptModel: transcript.model || null,
    transcriptLanguageCode: transcript.languageCode || null,
    createdFromAssetId: input.asset.id,
   },
  })
  task = updateVaultTask(task.id, {
   status: "completed",
   progress: 100,
   detail: `Transcript saved as Vault asset ${transcriptAsset.name}.`,
   error: null,
   resultAssetId: transcriptAsset.id,
   resultAssetName: transcriptAsset.name,
  }) || task
  return { task, asset: transcriptAsset }
 } catch (error) {
  const message = error instanceof Error ? error.message : "Local-file transcription failed."
  task = updateVaultTask(task.id, { status: "failed", progress: 100, detail: message, error: message }) || task
  return { task, asset: null }
 }
}
