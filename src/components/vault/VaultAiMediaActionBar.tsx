import React, { useEffect, useMemo, useRef, useState } from "react"
import { Sparkles } from "lucide-react"
import { StudioSpectrumTag, StudioTextBox } from "../../studio-ui/primitives/StudioControls"
import { SubToolboxInnerActionButton } from "../Toolbox"
import { SubToolboxStatePanel } from "../subtoolbox/SubToolboxPrimitives"
import type { VaultAsset } from "../../types"
import { createImportedVaultAsset, updateVaultAsset } from "../../services/vaultAdapter"
import { compressMediaForAnalysis, type AnalysisCompressionResult } from "../../services/analysisCompression"
import { requestVaultLocalTranscript, requestVaultTagSuggestions } from "../../services/vaultIntelligenceClient"
import { loadVaultAssetSourceBlob } from "../../services/vaultMediaSource"
import { saveVaultMediaBinary } from "../../services/vaultMediaBinaryStore"
import {
  acceptVaultMetadataSuggestions,
  proposeVaultMetadataSuggestions,
  type VaultMetadataSuggestion,
} from "../../services/vaultReviewGovernance"
import {
  fetchVaultServerCapabilities,
  UNCHECKED_VAULT_SERVER_CAPABILITIES,
  type VaultServerCapabilities,
} from "../../services/vaultServerCapabilities"
import { isVaultLocalTranscriptEligible, runVaultLocalTranscriptTask } from "../../services/vaultTranscriptTask"
import {
  formatVaultMediaBytes,
  formatVaultMediaRequestError,
  VERCEL_CLIENT_UPLOAD_LIMIT_BYTES,
  vaultRequestBodyTooLargeError,
} from "../../services/vaultMediaRequestErrors"

export type VaultAiMediaActionId = "transcribe" | "suggest-tags" | "compress"

export type VaultAiMediaActionAvailability = {
  visible: boolean
  enabled: boolean
  reason?: string
}

export type VaultAiMediaActionStates = Record<VaultAiMediaActionId, VaultAiMediaActionAvailability>

const mimeOf = (asset: Pick<VaultAsset, "kind" | "mimeType">) => String(asset.mimeType || "").toLowerCase()

const TRANSCRIBE_MIME = new Set(["audio/mpeg", "audio/mp3", "audio/mp4", "audio/m4a", "audio/x-m4a", "audio/wav", "audio/x-wav", "audio/wave", "audio/webm", "audio/ogg", "audio/flac", "audio/aac", "video/mp4", "video/quicktime", "video/webm", "video/x-matroska", "video/ogg", "video/mpeg"])
const VISION_MIME = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/heic", "image/heif"])
const COMPRESS_MIME = new Set(["video/mp4", "video/quicktime", "video/webm", "video/x-matroska", "audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav", "audio/mp4", "audio/x-m4a", "audio/aac", "audio/ogg", "audio/webm"])

export const isVaultAiMediaImageAsset = (asset: Pick<VaultAsset, "kind" | "mimeType">): boolean =>
  asset.kind === "image" || mimeOf(asset).startsWith("image/")

export const isVaultAiMediaCompressibleAsset = (asset: Pick<VaultAsset, "kind" | "mimeType">): boolean => {
  const mime = mimeOf(asset)
  return asset.kind === "video" || asset.kind === "audio" || mime.startsWith("video/") || mime.startsWith("audio/")
}

const unsupportedMimeReason = (mime: string, allowed: Set<string>, action: string): string | undefined => {
  if (!mime || allowed.has(mime)) return undefined
  return `${action} does not accept ${mime}.`
}

const tighterLimit = (capabilityMax?: number): number => {
  if (typeof capabilityMax === "number" && Number.isFinite(capabilityMax) && capabilityMax > 0) {
    return Math.min(capabilityMax, VERCEL_CLIENT_UPLOAD_LIMIT_BYTES)
  }
  return VERCEL_CLIENT_UPLOAD_LIMIT_BYTES
}

const oversizeReason = (sourceBytes: number | null | undefined, maxBytes: number): string | undefined => {
  if (typeof sourceBytes !== "number" || !Number.isFinite(sourceBytes) || sourceBytes <= maxBytes) return undefined
  return vaultRequestBodyTooLargeError(sourceBytes, maxBytes).message + " " + vaultRequestBodyTooLargeError(sourceBytes, maxBytes).action
}

export const resolveVaultAiMediaActionStates = (input: {
  asset: Pick<VaultAsset, "kind" | "mimeType">
  capabilities: VaultServerCapabilities
  sourceBytes?: number | null
}): VaultAiMediaActionStates => {
  const { asset, capabilities, sourceBytes } = input
  const checking = !capabilities.checked
  const checkingReason = capabilities.transcription.reason || "Checking the Vault API server…"

  const transcribeVisible = isVaultLocalTranscriptEligible(asset)
  const suggestVisible = isVaultAiMediaImageAsset(asset)
  const compressVisible = isVaultAiMediaCompressibleAsset(asset)

  const transcribeLimit = tighterLimit(capabilities.transcription.maxBytes)
  const visionLimit = tighterLimit(capabilities.visionTags.maxBytes)
  const compressLimit = VERCEL_CLIENT_UPLOAD_LIMIT_BYTES
  const mime = mimeOf(asset)

  let transcribeReason: string | undefined
  if (!transcribeVisible) transcribeReason = "Only audio or video assets can be transcribed."
  else if (unsupportedMimeReason(mime, TRANSCRIBE_MIME, "Transcription")) transcribeReason = unsupportedMimeReason(mime, TRANSCRIBE_MIME, "Transcription")
  else if (checking) transcribeReason = checkingReason
  else if (!capabilities.transcription.available) transcribeReason = capabilities.transcription.reason || "Transcription is unavailable."
  else if ((asset.kind === "video" || mime.startsWith("video/")) && capabilities.transcription.videoInput === false) {
    transcribeReason = capabilities.videoProcessor.reason
      || "FFmpeg is required on the API server to transcribe video files."
  } else transcribeReason = oversizeReason(sourceBytes, transcribeLimit)

  let suggestReason: string | undefined
  if (!suggestVisible) suggestReason = "Tag suggestions accept image assets."
  else if (unsupportedMimeReason(mime, VISION_MIME, "Tag suggestions")) suggestReason = unsupportedMimeReason(mime, VISION_MIME, "Tag suggestions")
  else if (checking) suggestReason = checkingReason
  else if (!capabilities.visionTags.available) suggestReason = capabilities.visionTags.reason || "Tag suggestions are unavailable."
  else suggestReason = oversizeReason(sourceBytes, visionLimit)

  let compressReason: string | undefined
  if (!compressVisible) compressReason = "Compression accepts audio or video assets."
  else if (unsupportedMimeReason(mime, COMPRESS_MIME, "Compression")) compressReason = unsupportedMimeReason(mime, COMPRESS_MIME, "Compression")
  else if (checking) compressReason = checkingReason
  else if (!capabilities.videoProcessor.available) {
    compressReason = capabilities.videoProcessor.reason
      || "FFmpeg is not installed on the API server, so compression cannot run."
  } else compressReason = oversizeReason(sourceBytes, compressLimit)

  return {
    transcribe: { visible: transcribeVisible, enabled: transcribeVisible && !transcribeReason, reason: transcribeReason },
    "suggest-tags": { visible: suggestVisible, enabled: suggestVisible && !suggestReason, reason: suggestReason },
    compress: { visible: compressVisible, enabled: compressVisible && !compressReason, reason: compressReason },
  }
}

export type VaultAiMediaActionBarProps = {
  asset: VaultAsset
  fetchImpl?: typeof fetch
  loadSource?: (asset: VaultAsset, fetchImpl: typeof fetch) => Promise<Blob>
  onAssetChanged?: () => void
  onSelectAsset?: (assetId: string) => void
}

type SuggestionState = {
  proposal: VaultMetadataSuggestion | null
  description: string
  status: "idle" | "loading" | "ready" | "error"
  message: string
}

const defaultSaveCompressed = async (input: {
  asset: VaultAsset
  result: AnalysisCompressionResult
}): Promise<VaultAsset> => {
  const audioSource = input.asset.kind === "audio" || mimeOf(input.asset).startsWith("audio/")
  const outputName = `${input.asset.name.replace(/\.[^.]+$/, "")}-compressed.${audioSource ? "m4a" : "mp4"}`
  const mimeType = audioSource ? "audio/mp4" : (input.result.mimeType || "video/mp4")
  const binary = await saveVaultMediaBinary({
    blob: input.result.file,
    name: outputName,
    mimeType,
    sourceAssetId: input.asset.id,
    operation: "compress-analysis",
    parameters: { compressionProfile: input.result.compressionProfile },
  })
  const previewUrl = typeof URL !== "undefined" && typeof URL.createObjectURL === "function"
    ? URL.createObjectURL(input.result.file)
    : null
  return createImportedVaultAsset({
    name: outputName,
    kind: audioSource ? "audio" : "video",
    projectId: input.asset.projectId,
    projectName: input.asset.projectName,
    toolId: "creator-vault-os",
    url: previewUrl,
    previewUrl,
    mimeType,
    tags: [...new Set([...(input.asset.tags || []), "compressed", "derivative"])],
    metadata: {
      binaryStoreId: binary.id,
      derivativeOfAssetId: input.asset.id,
      sourceAssetId: input.asset.id,
      parentAssetIds: [input.asset.id],
      derivativeOperation: "compress-analysis",
      compressionProfile: input.result.compressionProfile,
      originalBytes: input.result.originalBytes,
      compressedBytes: input.result.compressedBytes,
      byteSize: input.result.compressedBytes,
      lifecycle: "CANDIDATE",
      storage: "indexeddb-local",
      durableAcrossReloads: true,
    },
  })
}

export const VaultAiMediaActionBar: React.FC<VaultAiMediaActionBarProps> = ({
  asset,
  fetchImpl = fetch,
  loadSource = loadVaultAssetSourceBlob,
  onAssetChanged,
  onSelectAsset,
}) => {
  const [capabilities, setCapabilities] = useState<VaultServerCapabilities>(UNCHECKED_VAULT_SERVER_CAPABILITIES)
  const [sourceBytes, setSourceBytes] = useState<number | null>(
    typeof asset.metadata?.byteSize === "number" ? asset.metadata.byteSize : null,
  )
  const [busy, setBusy] = useState<VaultAiMediaActionId | null>(null)
  const [status, setStatus] = useState("")
  const [error, setError] = useState("")
  const [suggestion, setSuggestion] = useState<SuggestionState | null>(null)
  const activeAssetIdRef = useRef(asset.id)
  activeAssetIdRef.current = asset.id

  useEffect(() => {
    let cancelled = false
    setCapabilities(UNCHECKED_VAULT_SERVER_CAPABILITIES)
    void fetchVaultServerCapabilities(fetchImpl).then((next) => {
      if (!cancelled) setCapabilities(next)
    })
    return () => { cancelled = true }
  }, [fetchImpl, asset.id])

  useEffect(() => {
    return () => { activeAssetIdRef.current = "" }
  }, [])

  useEffect(() => {
    let cancelled = false
    const known = typeof asset.metadata?.byteSize === "number" ? asset.metadata.byteSize : null
    setSourceBytes(known)
    if (known != null) return
    void loadSource(asset, fetchImpl).then((blob) => {
      if (!cancelled) setSourceBytes(blob.size)
    }).catch(() => {
      if (!cancelled) setSourceBytes(null)
    })
    return () => { cancelled = true }
  }, [asset.id, asset.kind, asset.mimeType, asset.url, asset.previewUrl, asset.metadata?.byteSize, asset.metadata?.binaryStoreId, asset.metadata?.serverBinaryId, fetchImpl, loadSource])

  const actions = useMemo(
    () => resolveVaultAiMediaActionStates({ asset, capabilities, sourceBytes }),
    [asset, capabilities, sourceBytes],
  )

  const runGuarded = async (action: VaultAiMediaActionId, work: () => Promise<void>) => {
    const state = actions[action]
    if (!state.enabled) {
      setError(state.reason || "This action is unavailable.")
      return
    }
    setBusy(action)
    setError("")
    setStatus("")
    try {
      await work()
    } catch (caught) {
      setError(formatVaultMediaRequestError(caught, "Vault media action failed."))
    } finally {
      setBusy(null)
    }
  }

  const transcribe = () => runGuarded("transcribe", async () => {
    const result = await runVaultLocalTranscriptTask({
      asset,
      transcribe: (target) => requestVaultLocalTranscript(target, fetchImpl),
    })
    if (result.task.status !== "completed" || !result.asset) {
      throw new Error(result.task.error || "Transcription failed.")
    }
    setStatus(`Transcript saved as ${result.asset.name}. The original asset was not changed.`)
    onAssetChanged?.()
    if (activeAssetIdRef.current === asset.id) onSelectAsset?.(result.asset.id)
  })

  const suggestTags = () => runGuarded("suggest-tags", async () => {
    setSuggestion({ proposal: null, description: "", status: "loading", message: "Requesting tag suggestions…" })
    try {
      const response = await requestVaultTagSuggestions(asset, fetchImpl)
      const proposal = proposeVaultMetadataSuggestions(asset, {
        tags: response.tags.filter((tag) => !(asset.tags || []).includes(tag)),
        metadata: response.description ? { aiDescription: response.description, aiDescriptionSource: response.source } : {},
      })
      const hasProposal = proposal.tags.length > 0 || Object.keys(proposal.metadata).length > 0
      setSuggestion({
        proposal,
        description: response.description,
        status: "ready",
        message: hasProposal
          ? "Review the proposal. Nothing is applied until you accept it."
          : "No new tags were suggested for this asset.",
      })
      setStatus("Tag suggestions are proposals only. Accept them to update this asset.")
    } catch (caught) {
      setSuggestion(null)
      throw caught
    }
  })

  const acceptSuggestions = () => {
    if (!suggestion?.proposal) return
    const result = acceptVaultMetadataSuggestions(asset, suggestion.proposal)
    if (!result.accepted) {
      setSuggestion({ ...suggestion, status: "error", message: result.reason || "The suggestion could not be applied." })
      setError(result.reason || "The suggestion could not be applied.")
      return
    }
    const updated = updateVaultAsset(asset.id, {
      tags: result.asset.tags,
      metadata: { ...(result.asset.metadata || {}), aiSuggestionAcceptedAt: Date.now() },
    })
    if (!updated) {
      setError("The accepted tags could not be written to this asset.")
      return
    }
    setSuggestion(null)
    setStatus("Accepted tag suggestions were applied to this asset.")
    onAssetChanged?.()
  }

  const compress = () => runGuarded("compress", async () => {
    const blob = await loadSource(asset, fetchImpl)
    if (blob.size > VERCEL_CLIENT_UPLOAD_LIMIT_BYTES) {
      throw vaultRequestBodyTooLargeError(blob.size)
    }
    const file = new File([blob], asset.name || "vault-asset", { type: blob.type || asset.mimeType || "application/octet-stream" })
    const result = await compressMediaForAnalysis(file)
    const created = await defaultSaveCompressed({ asset, result })
    setStatus(
      `Compressed ${formatVaultMediaBytes(result.originalBytes)} → ${formatVaultMediaBytes(result.compressedBytes)}. Saved as ${created.name}. The original asset was not changed.`,
    )
    onAssetChanged?.()
    if (activeAssetIdRef.current === asset.id) onSelectAsset?.(created.id)
  })

  const visibleActions = (["transcribe", "suggest-tags", "compress"] as VaultAiMediaActionId[]).filter((id) => actions[id].visible)
  if (!visibleActions.length) {
    return (
      <StudioTextBox size="standard" role="status" aria-live="polite">
        Select an image, audio, or video asset to use Vault AI media actions.
      </StudioTextBox>
    )
  }

  return (
    <section
      className="flex min-w-0 flex-col gap-3 rounded-md border-2 border-current p-3"
      data-vault-ai-media-action-bar
      aria-label="Vault AI media actions"
    >
      <header className="flex items-start gap-2">
        <Sparkles aria-hidden="true" className="mt-0.5 shrink-0" />
        <div>
          <h3 className="text-sm font-black uppercase">Vault AI Media Actions</h3>
          <p className="text-xs font-bold opacity-65">
            {actions["suggest-tags"].visible
              ? "Suggest tags for the selected image. Suggestions stay proposals until you accept them."
              : "Transcribe or compress the selected asset. The original file is never overwritten."}
          </p>
        </div>
      </header>
      {!capabilities.checked ? (
        <StudioTextBox size="standard" role="status" aria-live="polite">Checking the Vault API server…</StudioTextBox>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {actions.transcribe.visible ? (
          <SubToolboxInnerActionButton
            label={busy === "transcribe" ? "Transcribing…" : "Transcribe"}
            iconName="database"
            tone="green"
            disabled={!actions.transcribe.enabled || busy !== null}
            onClick={() => void transcribe()}
          />
        ) : null}
        {actions["suggest-tags"].visible ? (
          <SubToolboxInnerActionButton
            label={busy === "suggest-tags" ? "Suggesting…" : "Suggest Tags"}
            iconName="sparkles"
            tone="cyan"
            disabled={!actions["suggest-tags"].enabled || busy !== null}
            onClick={() => void suggestTags()}
          />
        ) : null}
        {actions.compress.visible ? (
          <SubToolboxInnerActionButton
            label={busy === "compress" ? "Compressing…" : "Compress"}
            iconName="refresh"
            tone="blue"
            disabled={!actions.compress.enabled || busy !== null}
            onClick={() => void compress()}
          />
        ) : null}
      </div>
      {visibleActions.map((id) => (
        !actions[id].enabled && actions[id].reason ? (
          <StudioTextBox key={id} size="standard" role="status" aria-live="polite">
            {`${id === "suggest-tags" ? "Suggest Tags" : id === "transcribe" ? "Transcribe" : "Compress"} is unavailable: ${actions[id].reason}`}
          </StudioTextBox>
        ) : null
      ))}
      {suggestion ? (
        <div role="status" aria-live="polite" className="flex flex-col gap-2" data-vault-ai-tag-proposal>
          <div className="text-[11px] font-bold opacity-75">{suggestion.message}</div>
          {suggestion.description ? <div className="text-xs">{suggestion.description}</div> : null}
          {suggestion.proposal && (suggestion.proposal.tags.length > 0 || Object.keys(suggestion.proposal.metadata).length > 0) ? (
            <>
              {suggestion.proposal.tags.length ? (
                <div className="flex flex-wrap gap-1">
                  {suggestion.proposal.tags.map((tag) => <StudioSpectrumTag key={tag} label={tag} spectrumKey={tag} />)}
                </div>
              ) : null}
              <div className="grid grid-cols-2 gap-2">
                <SubToolboxInnerActionButton label="Accept Suggestions" iconName="checklist" tone="green" onClick={acceptSuggestions} />
                <SubToolboxInnerActionButton label="Dismiss" iconName="x" tone="pink" onClick={() => setSuggestion(null)} />
              </div>
            </>
          ) : suggestion.status === "ready" ? (
            <SubToolboxInnerActionButton label="Dismiss" iconName="x" tone="pink" onClick={() => setSuggestion(null)} />
          ) : null}
        </div>
      ) : null}
      {error ? <SubToolboxStatePanel level="l1" state="error" message={error} /> : null}
      {status ? <SubToolboxStatePanel level="l1" state="ready" message={status} /> : null}
    </section>
  )
}

export default VaultAiMediaActionBar
