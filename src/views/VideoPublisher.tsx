import React, { useEffect, useRef, useState } from "react"
import { BarChart3, Check, Copy, FileText, RefreshCcw, Send, ShieldCheck, Sparkles, Type, Upload, Zap } from "lucide-react"
import JSZip from "jszip"
import { useBrain } from "../context/useBrain"
import { hasGeminiKey } from "../services/gemini"
import { assertMetadataGenerationContextCurrent, assertMetadataGenerationSelectable, generateVideoPublisherSeoField, generateVideoPublisherSeoPackage } from "../services/brain/creatorAssets"
import {
 addAssetVariant,
 createAssetVariantGroup,
 createVersionedAsset,
} from "../services/assetEngine"
import {
 resolveWorkspaceContentBuildToolContext,
} from "../services/asset-engine/ToolContext"
import {
 prepareGenerationRequest,
 recordToolReceipt,
} from "../services/asset-engine/GenerationWorkflow"
import { nexusSyncService } from "../services/nexusSyncService"
import { findVideoPackageByProject } from "../services/video-package/VideoPackageRepository"
import { projectPublishingPackage } from "../services/asset-engine/PublishingPackageProjection"
import {
  applyPublishCaptions,
  applyPublishMetadata,
  applyPublishRouting,
  applyPublishSchedulePrivacy,
  applyPublishThumbnail,
  beginYouTubePublishing,
  publishAndTrackVideo,
  skipOptionalPublishStep,
  uploadPublishTransactionVideo,
  verifyPublishTransactionRemoteState,
} from "../services/youtube/PublishTransactionYouTubeBridge"
import { completePublishTransaction, listPublishTransactions, resolveAmbiguousPublishStepAsApplied, resolveAmbiguousPublishStepAsNotApplied, type PublishTransactionStep } from "../services/asset-engine/PublishTransaction"
import { recordPostPublishIdentity } from "../services/asset-engine/PostPublishAnalyticsBridge"
import { listContentBuildMetadataHistory, recordContentBuildMetadataChange } from "../services/asset-engine/ContentBuildRepository"
import { sheetsService } from "../services/sheetsService"
import type { SeoResult } from "../types"
import BrainLiveToolInbox from "../components/brain/BrainLiveToolInbox"
import { ViewTubeHandoffReceiver } from "../components/ViewTubeHandoffReceiver"
import type { ViewTubeActionPacket } from "../services/viewTubeToolChains"
import { PostActionReflection } from "../components/PostActionReflection"
import { CanonicalMetadataSections, YOUTUBE_CATEGORY_OPTIONS } from "../components/metadata/CanonicalMetadataSections"
import { fetchSimplePlaylists, type SimplePlaylist } from "../services/simpleYouTubeApi"
import { savePublisherMetadataToProject } from "../services/publisherMetadataProjectPersistence"
import {
  getLastSavedPublisherMetadataPackage,
  type PublisherMetadataPackageOption,
} from "../services/publisherMetadataPackageOptions"
import {
  readPublisherToolPreferences,
  readPublisherWorkingState,
  writePublisherToolPreferences,
  writePublisherWorkingState,
} from "../services/publisherWorkingState"
import { linkPublisherMetadataVersionsToAnalyticsWindows } from "../services/publisherPostPublishLearning"
import {
  applyPublisherMetadataCandidateToWorkingInput,
  applyPublisherMetadataCompleteSetToWorkingInputs,
  createPublisherMetadataCandidatesFromSeoResult,
  createPublisherMetadataCandidatesFromValues,
  createPublisherMetadataCompleteSetsFromSeoResult,
  isPublisherMetadataCandidateField,
  listPublisherMetadataCandidates,
  PUBLISHER_METADATA_CANDIDATE_FIELDS,
  rebuildPublisherMetadataCompleteSets,
  recordPublisherMetadataCandidates,
  type PublisherMetadataCandidate,
  type PublisherMetadataCandidateField,
  type PublisherMetadataCandidateOperation,
  type PublisherMetadataCompleteSet,
} from "../services/publisherMetadataCandidates"
import { PublisherFieldCandidateDropdown } from "../components/metadata/PublisherFieldCandidateDropdown"
import { PublisherCompleteSetsPanel } from "../components/metadata/PublisherCompleteSetsPanel"
import { listVaultAssets } from "../services/vaultAdapter"
import PublisherMetadataPackageOptions from "../components/PublisherMetadataPackageOptions"
import MetadataMaster from "./MetadataMaster"
import ProjectManifestation from "../components/projects/ProjectManifestation"
import { SubToolbox, SubToolboxGridActionButton, ToolboxScaffold } from "../components/Toolbox"
import { SubToolboxActions, SubToolboxGrid, SubToolboxStack } from "../components/subtoolbox/SubToolboxLayouts"
import { ToolboxBodyModeSwitch } from "../components/subtoolbox/ToolboxBodyModeSwitch"
import {
  SubToolboxButton,
  SubToolboxFileTarget,
  SubToolboxInput,
  SubToolboxLinkButton,
  SubToolboxOutputCard,
  SubToolboxStatePanel,
  SubToolboxTextArea,
  SubToolboxToggle,
} from "../components/subtoolbox/SubToolboxPrimitives"

const fileToDataUrl = (file: File): Promise<string> => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Could not read the selected thumbnail file."))
  reader.onerror = () => reject(reader.error || new Error("Could not read the selected thumbnail file."))
  reader.readAsDataURL(file)
})

const CopyBox: React.FC<{
  label: string
  content: string
  multiline?: boolean
  icon?: React.ReactNode
}> = ({ label, content, multiline = false, icon }) => {
  const [copied, setCopied] = useState(false)
  const handleCopy = () => {
    void navigator.clipboard.writeText(content)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  return (
    <SubToolboxOutputCard
      title={label}
      icon={icon}
      scroll
      action={
        <SubToolboxButton aria-label={`Copy ${label}`} size="compact" tone="ink" icon={copied ? <Check size={18} /> : <Copy size={18} />} onClick={handleCopy} className="!w-10 shrink-0" />
      }
    >
      <div className={multiline ? "whitespace-pre-wrap font-mono text-sm leading-relaxed" : "text-xl font-black tracking-tight"}>{content}</div>
    </SubToolboxOutputCard>
  )
}

const ConsolidatedCopyBox: React.FC<{
  label: string
  items: string[]
  icon?: React.ReactNode
}> = ({ label, items, icon }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)
  const handleCopy = (text: string, index: number) => {
    void navigator.clipboard.writeText(text)
    setCopiedIndex(index)
    window.setTimeout(() => setCopiedIndex(null), 2000)
  }

  if (!items.length) return null

  return (
    <SubToolboxOutputCard title={label} icon={icon} badge={items.length} scroll>
      <SubToolboxStack density="dense">
        {items.map((item, index) => (
          <div key={`${index}-${item}`} className="flex items-start gap-3 border-b-2 border-black/10 pb-2 last:border-0 last:pb-0">
            <span className="mt-2 font-black text-black/25">{index + 1}</span>
            <div className="min-w-0 flex-1 py-2 text-sm font-bold leading-tight">{item}</div>
            <SubToolboxButton aria-label={`Copy title option ${index + 1}`} size="compact" tone="ink" icon={copiedIndex === index ? <Check size={14} /> : <Copy size={14} />} onClick={() => handleCopy(item, index)} className="!w-10 shrink-0" />
          </div>
        ))}
      </SubToolboxStack>
    </SubToolboxOutputCard>
  )
}

interface VideoPublisherProps {
  embedded?: boolean
  collapsible?: boolean
  isOpenInitial?: boolean
  paletteIndex?: number
}

const VideoPublisher: React.FC<VideoPublisherProps> = ({ embedded = false, collapsible = false, isOpenInitial = true, paletteIndex }) => {
  const basePalette = paletteIndex ?? 0
  const { brain, updateBrain, updateProject, setActiveProject, registerProvider, unregisterProvider, setSeoState, authState } = useBrain()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<SeoResult | null>(null)
  const [isExporting, setIsExporting] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)
  const [exportUrl, setExportUrl] = useState<string | null>(null)
  const [concept, setConcept] = useState(brain.coreConcept)
  const [niche, setNiche] = useState(brain.targetNiche)
  const [audience, setAudience] = useState("")
  const [script, setScript] = useState("")
  const [videoLength, setVideoLength] = useState("10:00")
  const [channelHandle, setChannelHandle] = useState("https://youtube.com/@yourchannel")
  const [resourceLinks, setResourceLinks] = useState("")
  const [durationStats, setDurationStats] = useState("Avg. Views")
  const [formatMode, setFormatMode] = useState<"longform" | "shorts">("longform")
  const [isOpen, setIsOpen] = useState(isOpenInitial)
  const [workspaceMode, setWorkspaceMode] = useState<"write" | "create">("write")
  const [missingFields, setMissingFields] = useState({ concept: false, niche: false })
  const [insightsImported, setInsightsImported] = useState(false)
  const [publishRefresh, setPublishRefresh] = useState(0)
  const [publishHandoffIdentity, setPublishHandoffIdentity] = useState<Pick<ViewTubeActionPacket, "operationId" | "workflowId" | "id" | "recommendationId" | "experimentId"> | null>(null)
  const [publishBusy, setPublishBusy] = useState(false)
  const [publishError, setPublishError] = useState<string | null>(null)
  const [manualRecoveryVideoId, setManualRecoveryVideoId] = useState("")
  const [manualRecoveryOperator, setManualRecoveryOperator] = useState("")
  const [manualRecoveryEvidence, setManualRecoveryEvidence] = useState("")
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null)
  const [publisherThumbnailAsset, setPublisherThumbnailAsset] = useState<{ id: string; name: string; url?: string | null; previewUrl?: string | null; mimeType?: string | null } | null>(null)
  const [savedThumbnailPreview, setSavedThumbnailPreview] = useState<string | null>(null)
  const [captionFile, setCaptionFile] = useState<File | null>(null)
  const [publishTitle, setPublishTitle] = useState("")
  const [publishDescription, setPublishDescription] = useState("")
  const [publishTags, setPublishTags] = useState("")
  const [fieldCandidates, setFieldCandidates] = useState<PublisherMetadataCandidate[]>([])
  const [completeSets, setCompleteSets] = useState<PublisherMetadataCompleteSet[]>([])
  const [focusedCompleteSetId, setFocusedCompleteSetId] = useState<string | null>(null)
  const [showFieldActions, setShowFieldActions] = useState(() => readPublisherToolPreferences().showFieldActions)
  const [playlistIds, setPlaylistIds] = useState("")
  const [channelPlaylists, setChannelPlaylists] = useState<SimplePlaylist[]>([])
  const [channelPlaylistsLoading, setChannelPlaylistsLoading] = useState(false)
  const [privacyStatus, setPrivacyStatus] = useState<"public"|"private"|"unlisted">("private")
  const [publishAt, setPublishAt] = useState("")
  const [publishCategory, setPublishCategory] = useState("22")
  const [publishAudience, setPublishAudience] = useState<boolean | null>(null)
  const [publishTimestamps, setPublishTimestamps] = useState("")
  const [publishLocation, setPublishLocation] = useState("")
  const [publishCommunity, setPublishCommunity] = useState(false)
  const [publishAiUse, setPublishAiUse] = useState(true)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [projectSaveStatus, setProjectSaveStatus] = useState<string | null>(null)
  const [projectSaveBusy, setProjectSaveBusy] = useState(false)
  const workingStateReadyRef = useRef(false)

  const handleVideoFileChange = (file: File | null) => {
    setVideoFile(file)
    if (!file) {
      setFormatMode("longform")
      return
    }

    // Infer Shorts from the actual uploaded media, not a user-facing mode toggle.
    // YouTube Shorts can be square or portrait and this tool's requested limit is < 3:00.
    const objectUrl = URL.createObjectURL(file)
    const media = document.createElement("video")
    media.preload = "metadata"
    const cleanup = () => URL.revokeObjectURL(objectUrl)
    media.onloadedmetadata = () => {
      const isShort = Number.isFinite(media.duration)
        && media.duration < 180
        && media.videoHeight >= media.videoWidth
      setFormatMode(isShort ? "shorts" : "longform")
      cleanup()
    }
    media.onerror = () => {
      setFormatMode("longform")
      cleanup()
    }
    media.src = objectUrl
  }

  const applyWorkingMetadataState = (state: {
    title: string
    description: string
    tags: string
    category?: string
    visibility?: string
    publishAt?: string | null
    audience?: boolean | null
    timestamps?: string
    location?: string
    community?: boolean
    aiUse?: boolean
    playlistIds?: string
  }) => {
    setPublishTitle(state.title || "")
    setPublishDescription(state.description || "")
    setPublishTags(state.tags || "")
    setPublishCategory(state.category || "22")
    setPrivacyStatus(state.visibility === "public" || state.visibility === "unlisted" ? state.visibility : "private")
    setPublishAt(state.publishAt || "")
    setPublishAudience(state.audience ?? null)
    setPublishTimestamps(state.timestamps || "")
    setPublishLocation(state.location || "")
    setPublishCommunity(Boolean(state.community))
    setPublishAiUse(state.aiUse !== false)
    setPlaylistIds(state.playlistIds || "")
  }

  const currentWorkingMetadataState = () => ({
    title: publishTitle,
    description: publishDescription,
    tags: publishTags,
    category: publishCategory,
    visibility: privacyStatus,
    publishAt: publishAt || "",
    audience: publishAudience,
    timestamps: publishTimestamps,
    location: publishLocation,
    community: publishCommunity,
    aiUse: publishAiUse,
    playlistIds,
  })

  const restoreProjectCandidateHistory = (contentBuildId: string | null | undefined) => {
    if (!contentBuildId) {
      setFieldCandidates([])
      setCompleteSets([])
      return
    }
    const candidates = listPublisherMetadataCandidates(contentBuildId)
    setFieldCandidates(candidates)
    setCompleteSets(rebuildPublisherMetadataCompleteSets(candidates))
  }

  const handleProjectManifestLoad = (project: typeof brain.projects[number]) => {
    if (brain.activeProjectId) {
      writePublisherWorkingState(brain.activeProjectId, currentWorkingMetadataState())
    }
    setActiveProject(project.id)
    setConcept(project.plan?.concept || project.concept || project.videoTitle || project.name || "")
    setNiche(project.plan?.niche || project.niche || brain.targetNiche || "")
    setAudience(project.plan?.targetAudience || "")
    setScript(project.script || "")
    const workingDraft = readPublisherWorkingState(project.id)
    if (workingDraft) {
      applyWorkingMetadataState(workingDraft)
    } else {
      applyWorkingMetadataState({
        title: project.videoTitle || "",
        description: project.description || "",
        tags: project.tags || "",
        category: project.plan?.publishingMetadata?.category || "22",
        visibility: project.plan?.publishingMetadata?.visibility || "private",
        publishAt: project.plan?.publishingMetadata?.publishAt || "",
        audience: project.plan?.publishingMetadata?.audience ?? null,
        timestamps: project.plan?.publishingMetadata?.timestamps || "",
        location: project.plan?.publishingMetadata?.location || "",
        community: Boolean(project.plan?.publishingMetadata?.community),
        aiUse: project.plan?.publishingMetadata?.aiUse !== false,
        playlistIds: project.plan?.publishingMetadata?.playlistIds || "",
      })
    }
    restoreProjectCandidateHistory(project.contentBuildId)
    setInsightsImported(true)
    setPublisherThumbnailAsset(null)
    setThumbnailFile(null)
    setSavedThumbnailPreview(null)
    setPublishRefresh(value => value + 1)
  }

  const persistPublisherProject = async (
    project: typeof brain.projects[number],
    mode: "current" | "option" = "current",
  ) => {
    const channelId = (authState as any)?.channelId || null
    setProjectSaveBusy(true)
    setProjectSaveStatus(null)
    try {
      const selectedThumbnail = publishState.videoPackage?.packaging.thumbnailVariants.find(
        item => item.id === publishState.videoPackage?.packaging.selectedThumbnailId,
      ) || null
      let selectedThumbnailAsset = publisherThumbnailAsset
      if (thumbnailFile && !selectedThumbnailAsset) {
        const dataUrl = await fileToDataUrl(thumbnailFile)
        const created = createVersionedAsset({
          sourceToolId: "video-publisher",
          sourceKind: "studio-tool",
          payloadKind: "thumbnail",
          name: thumbnailFile.name || "Publisher thumbnail",
          summary: `Selected publisher thumbnail (${thumbnailFile.type || "image"}, ${thumbnailFile.size} bytes)`,
          kind: "image",
          url: dataUrl,
          mimeType: thumbnailFile.type || "image/*",
          tags: ["thumbnail", "publishing", "content-build", "publisher"],
          slot: "thumbnail",
          label: thumbnailFile.name || "Publisher thumbnail",
          context: {
            contentBuildId: project.contentBuildId,
            projectId: project.id,
            projectName: project.name,
            stage: "metadata",
          },
          metadata: { fileName: thumbnailFile.name, byteSize: thumbnailFile.size, locallyPersistedDataUrl: true },
        })
        selectedThumbnailAsset = {
          id: created.asset.id,
          name: created.asset.name,
          url: created.asset.url || dataUrl,
          previewUrl: created.asset.previewUrl || created.asset.url || dataUrl,
          mimeType: created.asset.mimeType || thumbnailFile.type || null,
        }
        setPublisherThumbnailAsset(selectedThumbnailAsset)
        setSavedThumbnailPreview(dataUrl)
      }
      if (!selectedThumbnailAsset && selectedThumbnail?.vaultAssetId) {
        selectedThumbnailAsset = {
          id: selectedThumbnail.vaultAssetId,
          name: selectedThumbnail.label,
          url: typeof selectedThumbnail.metadata?.url === "string" ? selectedThumbnail.metadata.url : null,
          previewUrl: typeof selectedThumbnail.metadata?.previewUrl === "string" ? selectedThumbnail.metadata.previewUrl : null,
          mimeType: typeof selectedThumbnail.metadata?.mimeType === "string" ? selectedThumbnail.metadata.mimeType : null,
        }
      }
      const finalVideoAssetId = publishState.projection?.finalRenderAssetId || null
      const finalVideoVaultAsset = finalVideoAssetId
        ? listVaultAssets().find(asset => asset.id === finalVideoAssetId) || null
        : null
      const result = savePublisherMetadataToProject(project, channelId, {
        title: publishTitle,
        description: publishDescription,
        tags: publishTags,
        category: publishCategory,
        visibility: publishAt ? "scheduled" : privacyStatus,
        publishAt: publishAt || null,
        audience: publishAudience,
        timestamps: publishTimestamps,
        location: publishLocation,
        community: publishCommunity,
        aiUse: publishAiUse,
        playlistIds,
        thumbnailAssetId: selectedThumbnailAsset?.id || null,
        finalVideoAssetId: publishState.projection?.finalRenderAssetId || null,
      }, {
        mode,
        sourceToolId: "video-publisher",
        thumbnailAsset: selectedThumbnailAsset,
        finalVideoAsset: finalVideoVaultAsset ? {
          id: finalVideoVaultAsset.id,
          name: finalVideoVaultAsset.name,
          url: finalVideoVaultAsset.url,
          previewUrl: finalVideoVaultAsset.previewUrl,
          mimeType: finalVideoVaultAsset.mimeType,
        } : null,
      })
      if (mode === "current") {
        updateProject(project.id, {
        videoTitle: publishTitle,
        description: publishDescription,
        tags: publishTags,
        script,
        thumbnailUrl: publishState.videoPackage?.packaging.thumbnailVariants.find(
          item => item.id === publishState.videoPackage?.packaging.selectedThumbnailId,
        )?.metadata?.previewUrl as string | undefined || project.thumbnailUrl,
        plan: {
          ...(project.plan || {}),
          concept: project.plan?.concept || concept,
          niche: project.plan?.niche || niche,
          targetAudience: audience,
          publishingMetadata: {
            category: publishCategory,
            visibility: publishAt ? "scheduled" : privacyStatus,
            publishAt: publishAt || null,
            audience: publishAudience,
            timestamps: publishTimestamps,
            location: publishLocation,
            community: publishCommunity,
            aiUse: publishAiUse,
            playlistIds,
          },
        },
        })
        setActiveProject(project.id)
      }
      const previousVersion = listContentBuildMetadataHistory(result.contentBuildId).slice(-1)[0] || null
      const previousFields = Object.fromEntries((previousVersion?.fields || []).map(field => [field.field, field.after]))
      recordContentBuildMetadataChange({
        contentBuildId: result.contentBuildId,
        metadataVersionId: `publisher-package:${result.packageOptionAssetId}`,
        operationId: `publisher-save:${result.packageOptionAssetId}`,
        operation: mode === "option" ? "create" : previousVersion ? "edit" : "create",
        actorType: "creator",
        sourceToolId: "video-publisher",
        resultingAssetIds: [result.packageOptionAssetId],
        fields: [
          { field: "title", before: previousFields.title ?? null, after: publishTitle },
          { field: "description", before: previousFields.description ?? null, after: publishDescription },
          { field: "tags", before: previousFields.tags ?? null, after: publishTags },
          { field: "category", before: previousFields.category ?? null, after: publishCategory },
        ],
      })
      if (brain.activeProjectId) writePublisherWorkingState(brain.activeProjectId, currentWorkingMetadataState())
      setProjectSaveStatus(mode === "option"
        ? "Metadata option saved to this Project. Working inputs were not replaced."
        : "Package saved. Publishing remains a separate step.")
      setPublishRefresh(value => value + 1)
      return result
    } catch (error) {
      setProjectSaveStatus(error instanceof Error ? error.message : String(error))
      throw error
    } finally {
      setProjectSaveBusy(false)
    }
  }

  const saveProjectManifestState = (project: typeof brain.projects[number]) => {
    void persistPublisherProject(project, "current").catch(() => undefined)
  }

  const publishState = React.useMemo(() => {
    const videoPackage = brain.activeProjectId
      ? findVideoPackageByProject(brain.activeProjectId, brain.projects?.find(project => project.id === brain.activeProjectId)?.contentBuildId || null)
      : null
    if (!videoPackage) return { videoPackage: null, projection: null, transaction: null }
    try {
      const projection = projectPublishingPackage(videoPackage)
      return { videoPackage, projection, transaction: listPublishTransactions(projection.contentBuildId)[0] || null }
    } catch {
      return { videoPackage, projection: null, transaction: null }
    }
  }, [publishRefresh])

  useEffect(() => {
    writePublisherToolPreferences({ showFieldActions })
  }, [showFieldActions])

  useEffect(() => {
    const project = (brain.projects || []).find(item => item.id === brain.activeProjectId)
    if (!workingStateReadyRef.current) {
      const draft = readPublisherWorkingState(brain.activeProjectId)
      if (draft) applyWorkingMetadataState(draft)
      restoreProjectCandidateHistory(project?.contentBuildId)
      workingStateReadyRef.current = true
      return
    }
    restoreProjectCandidateHistory(project?.contentBuildId)
  }, [brain.activeProjectId])

  useEffect(() => {
    if (!workingStateReadyRef.current || !brain.activeProjectId) return
    writePublisherWorkingState(brain.activeProjectId, currentWorkingMetadataState())
  }, [brain.activeProjectId, publishTitle, publishDescription, publishTags, publishCategory, privacyStatus, publishAt, publishAudience, publishTimestamps, publishLocation, publishCommunity, publishAiUse, playlistIds])

  useEffect(() => {
    if (readPublisherWorkingState(brain.activeProjectId)) return
    if (!publishTitle && publishState.videoPackage?.identity.workingTitle) setPublishTitle(publishState.videoPackage.identity.workingTitle)
  }, [publishState.videoPackage?.id])

  useEffect(() => {
    let active = true
    setChannelPlaylistsLoading(true)
    fetchSimplePlaylists()
      .then(items => { if (active) setChannelPlaylists(items) })
      .catch(() => { if (active) setChannelPlaylists([]) })
      .finally(() => { if (active) setChannelPlaylistsLoading(false) })
    return () => { active = false }
  }, [(authState as any)?.channelId])

  const beginOrResumePublishing = () => {
    if (!publishState.projection) return
    try {
      beginYouTubePublishing(publishState.projection, publishHandoffIdentity ? {
        operationId: publishHandoffIdentity.operationId || `legacy:${publishHandoffIdentity.id}`,
        workflowId: publishHandoffIdentity.workflowId || `legacy:${publishHandoffIdentity.id}`,
        actionPacketId: publishHandoffIdentity.id,
        recommendationId: publishHandoffIdentity.recommendationId || null,
        experimentId: publishHandoffIdentity.experimentId || null,
      } : undefined)
      setPublishError(null)
      setPublishRefresh(value => value + 1)
    } catch (error) {
      setPublishError(error instanceof Error ? error.message : String(error))
    }
  }

  const requireTransaction = () => {
    const transaction = listPublishTransactions(publishState.projection?.contentBuildId || "")[0] || publishState.transaction
    if (!transaction) throw new Error("Start the publishing transaction first.")
    return transaction
  }

  const runPublishAction = async (action: () => Promise<unknown>) => {
    setPublishBusy(true)
    try {
      await action()
      setPublishError(null)
      setPublishRefresh(value => value + 1)
    } catch (error) {
      setPublishError(error instanceof Error ? error.message : String(error))
    } finally {
      setPublishBusy(false)
    }
  }

  const ambiguousPublishStep = publishState.transaction
    ? Object.entries(publishState.transaction.steps).find(([, step]) => step?.status === "ambiguous")?.[0] as PublishTransactionStep | undefined
    : undefined

  const resolveAmbiguousPublishAsApplied = () => runPublishAction(async () => {
    const transaction = requireTransaction()
    if (!ambiguousPublishStep) throw new Error("No ambiguous publishing step is awaiting recovery.")
    resolveAmbiguousPublishStepAsApplied({
      transactionId: transaction.id,
      step: ambiguousPublishStep,
      checkedBy: manualRecoveryOperator,
      evidence: manualRecoveryEvidence,
      youtubeVideoId: manualRecoveryVideoId.trim() || undefined,
    })
    setManualRecoveryEvidence("")
  })

  const resolveAmbiguousPublishAsNotApplied = () => runPublishAction(async () => {
    const transaction = requireTransaction()
    if (!ambiguousPublishStep) throw new Error("No ambiguous publishing step is awaiting recovery.")
    resolveAmbiguousPublishStepAsNotApplied({
      transactionId: transaction.id,
      step: ambiguousPublishStep,
      checkedBy: manualRecoveryOperator,
      evidence: manualRecoveryEvidence,
    })
    setManualRecoveryEvidence("")
  })

  const uploadVideo = () => runPublishAction(async () => {
    const transaction = requireTransaction()
    if (!videoFile && !transaction.youtubeVideoId) throw new Error("Choose the final video file before uploading.")
    if (transaction.youtubeVideoId) return
    await uploadPublishTransactionVideo({
      transactionId: transaction.id,
      file: videoFile!,
      metadata: { title: publishTitle || publishState.videoPackage?.identity.workingTitle || "ViewTube video", description: publishDescription, tags: publishTags.split(",").map(tag => tag.trim()).filter(Boolean), privacyStatus: "private" },
      onProgress: setUploadProgress,
    })
  })

  const applyMetadata = () => runPublishAction(async () => {
    const transaction = requireTransaction()
    await applyPublishMetadata(transaction.id, { title: publishTitle, description: publishDescription, tags: publishTags.split(",").map(tag => tag.trim()).filter(Boolean), privacyStatus: "private" })
  })
  const applyThumbnail = () => runPublishAction(async () => {
    if (!thumbnailFile) throw new Error("Choose a thumbnail file first.")
    await applyPublishThumbnail(requireTransaction().id, thumbnailFile)
  })
  const applyCaptions = () => runPublishAction(async () => {
    const transaction = requireTransaction()
    if (captionFile) await applyPublishCaptions(transaction.id, captionFile)
    else await skipOptionalPublishStep(transaction.id, "apply-captions", "No captions selected.")
  })
  const applyRouting = () => runPublishAction(async () => {
    const transaction = requireTransaction()
    const ids = playlistIds.split(/[\n,]/).map(value => value.trim()).filter(Boolean)
    if (ids.length) await applyPublishRouting(transaction.id, ids)
    else await skipOptionalPublishStep(transaction.id, "apply-routing", "No playlists selected.")
  })
  const applySchedule = () => runPublishAction(async () => {
    if (publishAt && new Date(publishAt).getTime() <= Date.now()) throw new Error("Choose a future publication date and time.")
    await applyPublishSchedulePrivacy(requireTransaction().id, {
      title: publishTitle,
      description: publishDescription,
      tags: publishTags.split(",").map(tag => tag.trim()).filter(Boolean),
      privacyStatus,
      publishAt: publishAt ? new Date(publishAt).toISOString() : null,
    })
  })

  const oneClickPublish = () => runPublishAction(async () => {
    const transaction = requireTransaction()
    if (!videoFile && !transaction.youtubeVideoId) throw new Error("Choose the final video file before uploading.")
    if (publishAt && new Date(publishAt).getTime() <= Date.now()) throw new Error("Choose a future publication date and time.")
    await publishAndTrackVideo({
      transactionId: transaction.id,
      file: videoFile!,
      metadata: { title: publishTitle || publishState.videoPackage?.identity.workingTitle || "ViewTube video", description: publishDescription, tags: publishTags.split(",").map(tag => tag.trim()).filter(Boolean), privacyStatus: "private" },
      onProgress: setUploadProgress,
      metadataDetails: { title: publishTitle, description: publishDescription, tags: publishTags.split(",").map(tag => tag.trim()).filter(Boolean), privacyStatus: "private" },
      thumbnailFile,
      captions: captionFile ? { file: captionFile } : null,
      playlistIds: playlistIds.split(/[\n,]/).map(value => value.trim()).filter(Boolean),
      schedule: { privacyStatus, publishAt: publishAt ? new Date(publishAt).toISOString() : null, title: publishTitle, description: publishDescription, tags: publishTags.split(",").map(tag => tag.trim()).filter(Boolean), categoryId: publishCategory || undefined },
    })
  })

  const verifyAndCompletePublishing = async () => {
    if (!publishState.transaction) return
    setPublishBusy(true)
    try {
      await verifyPublishTransactionRemoteState(publishState.transaction.id)
      const completed = completePublishTransaction(publishState.transaction.id)
      setPublishError(null)
      if (completed.youtubeVideoId) {
        try {
          const receipt = recordPostPublishIdentity({
            transactionId: completed.id,
            videoId: completed.youtubeVideoId,
            correlationId: completed.id,
          })
          recordContentBuildMetadataChange({
            contentBuildId: receipt.contentBuildId,
            metadataVersionId: `published-metadata:${completed.id}`,
            operationId: `publish-metadata:${completed.id}`,
            operation: "publish",
            actorType: "creator",
            sourceToolId: "video-publisher",
            sourceAssetIds: receipt.selectedVariantAssetIds,
            resultingAssetIds: receipt.selectedVariantAssetIds,
            publishTransactionId: completed.id,
            approvedSnapshotId: receipt.approvedSnapshotId,
            approvedSnapshotHash: receipt.approvedSnapshotHash,
            publishedVideoId: receipt.videoId,
            analyticsCheckpointIds: [],
            evidenceIds: [receipt.event.id],
            fields: [
              { field: "title", before: null, after: publishTitle },
              { field: "description", before: null, after: publishDescription },
              { field: "tags", before: null, after: publishTags.split(",").map(tag => tag.trim()).filter(Boolean) },
              { field: "category", before: null, after: publishCategory },
            ],
            occurredAt: completed.completedAt || new Date().toISOString(),
          })
          linkPublisherMetadataVersionsToAnalyticsWindows({
            contentBuildId: receipt.contentBuildId,
            projectId: receipt.projectId,
          })
        } catch (identityError) {
          const message = identityError instanceof Error ? identityError.message : String(identityError)
          setPublishError(`Publication completed, but ContentBuild lineage receipt failed: ${message}`)
        }
      }
      setPublishRefresh(value => value + 1)
    } catch (error) {
      setPublishError(error instanceof Error ? error.message : String(error))
    } finally {
      setPublishBusy(false)
    }
  }

  useEffect(() => {
    registerProvider("VIDEO_PUBLISHER")
    return () => unregisterProvider("VIDEO_PUBLISHER")
  }, [])

  const handleMetadataMasterHandoff = (packet: ViewTubeActionPacket) => {
    if (packet.sourceToolId !== "metadata-master") return
    setPublishHandoffIdentity(packet)
    const payload = packet.payload as { title?: string; description?: string; tags?: string[] }
    if (payload.title) setPublishTitle(payload.title)
    if (payload.description) setPublishDescription(payload.description)
    if (payload.tags) setPublishTags(payload.tags.join(", "))
    setPublishRefresh(value => value + 1)
  }

  const applyPrefill = (payload: Record<string, unknown>) => {
    const prefill = payload as Record<string, any>
    if (prefill.concept) setConcept(String(prefill.concept))
    if (prefill.niche) setNiche(String(prefill.niche))
    if (prefill.audience) setAudience(String(prefill.audience))
    if (prefill.script) setScript(String(prefill.script))
    if (prefill.videoLength) setVideoLength(String(prefill.videoLength))
    if (prefill.channelHandle) setChannelHandle(String(prefill.channelHandle))
    if (prefill.formatMode === "shorts" || prefill.formatMode === "longform") setFormatMode(prefill.formatMode)
    const insights = [prefill.analysis, prefill.strategicAnalysis, prefill.resourceLinks].filter(Boolean).join("\n\n")
    if (insights) setResourceLinks((previous) => [previous, insights].filter(Boolean).join("\n\n"))
    setInsightsImported(true)
  }

  useEffect(() => {
    const onInsights = (event: Event) => applyPrefill((event as CustomEvent<Record<string, unknown>>).detail || {})
    window.addEventListener("vt_media_analysis_insights_ready", onInsights as EventListener)
    try {
      const cached = localStorage.getItem("vt_video_publisher_prefill")
      if (cached) applyPrefill(JSON.parse(cached))
    } catch {
      // Ignore malformed legacy prefill data.
    }
    return () => window.removeEventListener("vt_media_analysis_insights_ready", onInsights as EventListener)
  }, [])

  const handleGenerate = async (targetField?: string, fieldOperation: PublisherMetadataCandidateOperation = "generate") => {
    const generatedField = isPublisherMetadataCandidateField(targetField) ? targetField : undefined
    if ((!concept || !niche) && !generatedField) {
      setMissingFields({ concept: !concept, niche: !niche })
      return
    }
    setLoading(true)
    try {
      updateBrain({ coreConcept: concept, targetNiche: niche })
      const contentContext = resolveWorkspaceContentBuildToolContext(
        brain,
        "video-publisher",
        generatedField
          ? ["script", generatedField]
          : ["script", "title", "thumbnail", "description", "tags"],
      )
      const activeVideoPackage = contentContext?.build.legacyProjectId
        ? findVideoPackageByProject(contentContext.build.legacyProjectId, contentContext.contentBuildId)
        : null
      const generationRequest = contentContext
        ? prepareGenerationRequest({
            contentBuildId: contentContext.contentBuildId,
            channelId: contentContext.build.channelId || null,
            projectId: contentContext.build.legacyProjectId || null,
            toolId: "video-publisher",
            scope: generatedField ? "field" : "package",
            operationType: generatedField ? fieldOperation : "generate",
            targetField: generatedField || null,
            videoPackageId: activeVideoPackage?.id || null,
            videoPackageVersion: activeVideoPackage?.version,
            videoPackageContentBuildRevision: activeVideoPackage?.contentBuildRevision,
            videoId: activeVideoPackage?.videoId || contentContext.build.youtube?.videoId || null,
            operation: generatedField ? `${fieldOperation}-field` : "generate-package",
            targetSlot: generatedField || "title",
            mode: "new-option",
            creatorIntent: generatedField
              ? `${fieldOperation === "refine" ? "Refine" : "Generate"} only the ${generatedField} metadata field.`
              : "Generate publishing metadata from the active ContentBuild package.",
            requestedSlots: generatedField
              ? [generatedField]
              : ["script", "title", "thumbnail", "description", "tags"],
            sourceAssetIds: Object.values(contentContext.selectedAssets).filter(Boolean).map(asset => asset!.id),
            evidenceIds: contentContext.evidenceIds,
            constraints: { concept, niche, formatMode, videoLength },
            outputSpec: generatedField
              ? { field: generatedField, candidateCount: 3, fieldOnly: true }
              : { titleCandidates: 6, description: true, tags: true },
            parentAssetId: contentContext.selectedAssets[generatedField || "title"]?.id || null,
          })
        : null

      const suppliedHandle = channelHandle.trim()
      const publicHandleIdentity = suppliedHandle && !/yourchannel/i.test(suppliedHandle)
        ? `public-channel:${suppliedHandle.toLowerCase()}`
        : ""
      const channelId = contentContext?.build.channelId || (authState as any)?.channelId || publicHandleIdentity
      const generationInputs = {
        concept: concept || publishTitle || "",
        niche: niche || "general audience",
        audience,
        script: script || publishDescription,
        videoLength,
        channelHandle,
        resourceLinks,
        stats: durationStats,
        videoFormat: formatMode === "longform" ? "Longform" as const : "Shorts" as const,
        videoTitle: publishTitle,
      }

      if (generatedField) {
        const currentValue = generatedField === "title"
          ? publishTitle
          : generatedField === "description"
            ? publishDescription
            : publishTags
        const generatedFieldResult = await generateVideoPublisherSeoField({
          context: {
            channelId,
            channelName: channelHandle.trim() || undefined,
            recentVideoTitles: [publishTitle].filter(Boolean),
          },
          field: generatedField,
          operationType: fieldOperation,
          currentValue,
          instruction: fieldOperation === "refine"
            ? `Refine only the existing ${generatedField} field. Preserve its factual meaning and do not change other fields.`
            : `Generate only new ${generatedField} field candidates. Do not create a complete package.`,
          inputs: generationInputs,
          projectId: contentContext?.build.legacyProjectId || undefined,
          contentBuildId: contentContext?.contentBuildId,
          contextRevision: contentContext?.build.revision,
          operationId: generationRequest?.request.operationId,
          workflowId: generationRequest?.request.workflowId,
          videoPackageId: activeVideoPackage?.id || null,
          videoPackageVersion: activeVideoPackage?.version,
          videoPackageContentBuildRevision: activeVideoPackage?.contentBuildRevision,
          videoId: activeVideoPackage ? (activeVideoPackage.videoId || contentContext?.build.youtube?.videoId || null) : null,
        })
        assertMetadataGenerationSelectable(generatedFieldResult.record)
        assertMetadataGenerationContextCurrent(generatedFieldResult.record)
        const sourceSetId = generationRequest?.request.operationId || generatedFieldResult.record.id || null
        const nextCandidates = recordPublisherMetadataCandidates(createPublisherMetadataCandidatesFromValues({
          values: generatedFieldResult.output.values,
          field: generatedField,
          operation: fieldOperation,
          sourceSetId,
          projectId: contentContext?.build.legacyProjectId || brain.activeProjectId || null,
          contentBuildId: contentContext?.contentBuildId || null,
          operationId: generationRequest?.request.operationId || null,
          workflowId: generationRequest?.request.workflowId || null,
          traceId: generatedFieldResult.record.traceId || null,
          provider: "creator-asset-generator",
          model: generatedFieldResult.record.promptReceipt?.servedModel || null,
        }))
        setFieldCandidates(current => [
          ...nextCandidates,
          ...current.filter(candidate => candidate.field !== generatedField),
        ])
        if (contentContext && generationRequest) {
          recordToolReceipt({
            request: generationRequest.request,
            outputAssetIds: nextCandidates.map(candidate => candidate.assetId).filter((id): id is string => Boolean(id)),
            generationRecordId: generatedFieldResult.record.id,
            versionIds: nextCandidates.map(candidate => candidate.versionId).filter((id): id is string => Boolean(id)),
            variantGroupId: nextCandidates[0]?.variantGroupId || null,
            relationshipIds: [],
            traceId: generatedFieldResult.record.traceId,
            promptReceipt: generatedFieldResult.record.promptReceipt || null,
            summary: `Created ${nextCandidates.length} candidates for the ${generatedField} field only.`,
            metadata: {
              providerPath: "creator-asset-generator",
              assetRecordId: generatedFieldResult.record.id,
              scope: "field",
              targetField: generatedField,
              operationType: fieldOperation,
            },
          })
        }
        return
      }

      const generated = await generateVideoPublisherSeoPackage({
        context: {
          channelId,
          channelName: channelHandle.trim() || undefined,
          recentVideoTitles: [publishTitle].filter(Boolean),
        },
        instruction: "Generate the complete Video Publisher SEO package for the active video. Preserve all requested package sections and ground channel-specific claims in supplied evidence.",
        inputs: generationInputs,
        projectId: contentContext?.build.legacyProjectId || undefined,
        contentBuildId: contentContext?.contentBuildId,
        contextRevision: contentContext?.build.revision,
        operationId: generationRequest?.request.operationId,
        workflowId: generationRequest?.request.workflowId,
        scope: "package",
        operationType: "generate",
        targetField: null,
        videoPackageId: activeVideoPackage?.id || null,
        videoPackageVersion: activeVideoPackage?.version,
        videoPackageContentBuildRevision: activeVideoPackage?.contentBuildRevision,
        videoId: activeVideoPackage ? (activeVideoPackage.videoId || contentContext?.build.youtube?.videoId || null) : null,
      })
      assertMetadataGenerationSelectable(generated.record)
      assertMetadataGenerationContextCurrent(generated.record)
      const data = generated.output
      const sourceSetId = generationRequest?.request.operationId || generated.record.id || null
      const candidateContext = {
        result: data,
        operation: fieldOperation,
        sourceSetId,
        projectId: contentContext?.build.legacyProjectId || brain.activeProjectId || null,
        contentBuildId: contentContext?.contentBuildId || null,
        operationId: generationRequest?.request.operationId || null,
        workflowId: generationRequest?.request.workflowId || null,
        traceId: generated.record.traceId || null,
        provider: "creator-asset-generator",
        model: generated.record.promptReceipt?.servedModel || null,
      }
      const fieldsToRecord = generatedField ? [generatedField] : [...PUBLISHER_METADATA_CANDIDATE_FIELDS]
      const nextCandidates = fieldsToRecord.flatMap(field => recordPublisherMetadataCandidates(createPublisherMetadataCandidatesFromSeoResult({
        ...candidateContext,
        field,
      })))
      setFieldCandidates(current => [
        ...nextCandidates,
        ...current.filter(candidate => !fieldsToRecord.includes(candidate.field)),
      ])
      const nextCompleteSets = createPublisherMetadataCompleteSetsFromSeoResult({
        ...candidateContext,
        fieldCandidates: nextCandidates,
      })
      if (nextCompleteSets.length) {
        setCompleteSets(current => [
          ...nextCompleteSets,
          ...current.filter(set => set.sourceSetId !== nextCompleteSets[0].sourceSetId),
        ])
      }
      setResult(data)
      setSeoState({ winningTitle: data.titleSets[0].title, winningKeywords: data.tags.split(",").map((keyword) => keyword.trim()).slice(0, 5), descriptionDraft: data.description })

      if (contentContext && generationRequest) {
        const titleGroup = createAssetVariantGroup({
          contentBuildId: contentContext.contentBuildId,
          slot: "title",
          label: "Publisher title candidates",
          sourceToolId: "video-publisher",
        })
        const titleAssets = data.titleSets.map((titleSet, index) => {
          const created = createVersionedAsset({
            sourceToolId: "video-publisher",
            sourceKind: "studio-tool",
            payloadKind: "metadata",
            name: `Title candidate ${index + 1}`,
            summary: titleSet.title,
            kind: "document",
            payload: titleSet,
            tags: ["title", "candidate", "publishing", "content-build"],
            slot: "title",
            label: `Title ${index + 1}`,
            parentAssetId: contentContext.selectedAssets.title?.id || null,
            context: {
              contentBuildId: contentContext.contentBuildId,
              projectId: contentContext.build.legacyProjectId || null,
              projectName: contentContext.build.legacyProjectName || null,
              videoId: contentContext.build.youtube?.videoId || null,
              stage: "metadata",
              parentAssetIds: contentContext.selectedAssets.title ? [contentContext.selectedAssets.title.id] : [],
            },
          })
          addAssetVariant({
            contentBuildId: contentContext.contentBuildId,
            groupId: titleGroup.id,
            assetId: created.asset.id,
            versionId: created.version?.id || null,
            label: `Candidate ${index + 1}`,
            sourceToolId: "video-publisher",
          })
          return created
        })
        const descriptionAsset = createVersionedAsset({
          sourceToolId: "video-publisher",
          sourceKind: "studio-tool",
          payloadKind: "metadata",
          name: "Publishing description",
          summary: data.description,
          kind: "document",
          payload: { description: data.description },
          tags: ["description", "publishing", "content-build"],
          slot: "description",
          label: "Generated description",
          parentAssetId: contentContext.selectedAssets.description?.id || null,
          context: {
            contentBuildId: contentContext.contentBuildId,
            projectId: contentContext.build.legacyProjectId || null,
            projectName: contentContext.build.legacyProjectName || null,
            videoId: contentContext.build.youtube?.videoId || null,
            stage: "metadata",
          },
        })
        const tagsAsset = createVersionedAsset({
          sourceToolId: "video-publisher",
          sourceKind: "studio-tool",
          payloadKind: "metadata",
          name: "Publishing tags",
          summary: data.tags,
          kind: "document",
          payload: { tags: data.tags },
          tags: ["tags", "publishing", "content-build"],
          slot: "tags",
          label: "Generated tags",
          parentAssetId: contentContext.selectedAssets.tags?.id || null,
          context: {
            contentBuildId: contentContext.contentBuildId,
            projectId: contentContext.build.legacyProjectId || null,
            projectName: contentContext.build.legacyProjectName || null,
            videoId: contentContext.build.youtube?.videoId || null,
            stage: "metadata",
          },
        })
        const versionIds = [
          ...titleAssets.map(item => item.version?.id),
          descriptionAsset.version?.id,
          tagsAsset.version?.id,
        ].filter((id): id is string => Boolean(id))
        recordToolReceipt({
          request: generationRequest.request,
          outputAssetIds: [...titleAssets.map(item => item.asset.id), descriptionAsset.asset.id, tagsAsset.asset.id],
          generationRecordId: null,
          versionIds: versionIds,
          variantGroupId: titleGroup.id,
          relationshipIds: [],
          traceId: generated.record.traceId,
          promptReceipt: generated.record.promptReceipt || null,
          summary: `Created ${titleAssets.length} title variants plus description and tags for the active ContentBuild.`,
          metadata: {
            providerPath: "creator-asset-generator",
            assetRecordId: generated.record.id,
            titleVariantGroupId: titleGroup.id,
          },
        })
      }
    } catch (error: any) {
      console.error(error)
      alert(`SEO Protocols failed: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const applyFieldCandidate = (candidate: PublisherMetadataCandidate) => {
    const workingInput = applyPublisherMetadataCandidateToWorkingInput(candidate)
    if (workingInput.field === "title") setPublishTitle(workingInput.value)
    if (workingInput.field === "description") setPublishDescription(workingInput.value)
    if (workingInput.field === "tags") setPublishTags(workingInput.value)
  }

  const applyCompleteSet = (
    set: PublisherMetadataCompleteSet,
    fields: PublisherMetadataCandidateField[] = [...PUBLISHER_METADATA_CANDIDATE_FIELDS],
  ) => {
    const workingInputs = applyPublisherMetadataCompleteSetToWorkingInputs(set, fields)
    if (workingInputs.title !== undefined) setPublishTitle(workingInputs.title)
    if (workingInputs.description !== undefined) setPublishDescription(workingInputs.description)
    if (workingInputs.tags !== undefined) setPublishTags(workingInputs.tags)
  }

  const applySavedPackageOptionToWorkingInputs = (option: PublisherMetadataPackageOption) => {
    const payload = option.payload
    applyWorkingMetadataState({
      title: payload.title || "",
      description: payload.description || "",
      tags: payload.tags || "",
      category: payload.category || "22",
      visibility: payload.visibility || "private",
      publishAt: payload.publishAt || "",
      audience: payload.audience ?? null,
      timestamps: payload.timestamps || "",
      location: payload.location || "",
      community: Boolean(payload.community),
      aiUse: payload.aiUse !== false,
      playlistIds: payload.playlistIds || "",
    })
    const savedThumbnailAsset = payload.thumbnailAssetId
      ? listVaultAssets().find(asset => asset.id === payload.thumbnailAssetId) || null
      : null
    const savedThumbnailUrl = savedThumbnailAsset?.previewUrl || savedThumbnailAsset?.url || payload.thumbnailPreviewUrl || null
    setPublisherThumbnailAsset(savedThumbnailAsset ? {
      id: savedThumbnailAsset.id,
      name: savedThumbnailAsset.name,
      url: savedThumbnailAsset.url,
      previewUrl: savedThumbnailAsset.previewUrl || savedThumbnailAsset.url,
      mimeType: savedThumbnailAsset.mimeType,
    } : null)
    setSavedThumbnailPreview(savedThumbnailUrl)
    setThumbnailFile(null)
    setProjectSaveStatus("Saved package applied to working inputs. Candidate history was kept, and nothing was published.")
  }

  const reapplyLastSavedPackage = () => {
    const project = (brain.projects || []).find(item => item.id === brain.activeProjectId)
    if (!project?.contentBuildId) {
      setProjectSaveStatus("Select a Project before reapplying the last saved package.")
      return
    }
    const lastSaved = getLastSavedPublisherMetadataPackage(project.contentBuildId)
    if (!lastSaved) {
      setProjectSaveStatus("No saved package is available to reapply.")
      return
    }
    applySavedPackageOptionToWorkingInputs(lastSaved)
    setProjectSaveStatus("Last saved package reapplied to working inputs. Candidate history was kept.")
  }

  const saveFieldCandidateAsOption = (candidate: PublisherMetadataCandidate) => {
    const project = (brain.projects || []).find(item => item.id === brain.activeProjectId)
    if (!project) {
      setProjectSaveStatus("Select a Project before saving a candidate as an option.")
      return
    }
    try {
      savePublisherMetadataToProject(project, (authState as any)?.channelId || null, {
        title: candidate.field === "title" ? candidate.value : publishTitle,
        description: candidate.field === "description" ? candidate.value : publishDescription,
        tags: candidate.field === "tags" ? candidate.value : publishTags,
        category: publishCategory,
        visibility: publishAt ? "scheduled" : privacyStatus,
        publishAt: publishAt || null,
        audience: publishAudience,
        timestamps: publishTimestamps,
        location: publishLocation,
        community: publishCommunity,
        aiUse: publishAiUse,
        playlistIds,
      }, {
        mode: "option",
        sourceToolId: "video-publisher",
      })
      setProjectSaveStatus("Candidate saved as a metadata option. Working inputs were not changed.")
      setPublishRefresh(value => value + 1)
    } catch (error) {
      setProjectSaveStatus(error instanceof Error ? error.message : String(error))
    }
  }

  const handleExport = async () => {
    if (!result) return
    setIsExporting(true)
    try {
      const exportResult = await sheetsService.exportSeoResult(concept, result)
      setExportUrl(exportResult.spreadsheetUrl)
    } catch (error) {
      console.error(error)
      alert("Sheets Export failed. Check connection.")
    } finally {
      setIsExporting(false)
    }
  }

  const handleSyncToDrive = async () => {
    if (!result) return
    setIsSyncing(true)
    try {
      await nexusSyncService.syncSeoToDrive(concept, result)
      alert("SEO Assets synced to Cloud Vault!")
    } catch (error: any) {
      console.error(error)
      alert(`Cloud Sync failed: ${error.message}`)
    } finally {
      setIsSyncing(false)
    }
  }

  const handleDownloadZip = async () => {
    if (!result) return
    const zip = new JSZip()
    zip.file("seo_report.txt", `VIEW TUBE SEO REPORT\nConcept: ${concept}\n\nTITLES:\n${result.titleSets.map((title) => title.title).join("\n")}\n\nDESCRIPTION:\n${result.description}`)
    const content = await zip.generateAsync({ type: "blob" })
    const url = URL.createObjectURL(content)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = `viewtube_seo_${Date.now()}.zip`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <ToolboxScaffold
      title="VIDEO PUBLISHER"
      subtitle="Create SEO optimized titles, descriptions, tags + more for all your new + published content"
      icon={<Zap size={40} strokeWidth={3} className="text-black" />}
      paletteIndex={paletteIndex}
      collapsible={collapsible}
      isOpen={isOpen}
      onToggle={() => setIsOpen(!isOpen)}
      embedded={embedded}
      helpText="Create a full metadata package for your video. Generate titles, descriptions, tags, and packaging prompts from your concept."
      shellClassName="animate-fade-in"
      contentClassName={embedded ? "p-0" : "p-8"}
    >
      <ToolboxBodyModeSwitch
        value={workspaceMode}
        ariaLabel="Video Publisher page"
        options={[
          { value: "write", label: "Write", icon: <FileText aria-hidden="true" /> },
          { value: "create", label: "Create / Generate", icon: <Sparkles aria-hidden="true" /> },
        ]}
        onValueChange={(value) => setWorkspaceMode(value === "create" ? "create" : "write")}
      />
      <ViewTubeHandoffReceiver targetToolId="video-publisher" onPacket={handleMetadataMasterHandoff} />
      <ProjectManifestation
       projects={brain.projects || []}
       activeProjectId={brain.activeProjectId}
       onLoadProject={handleProjectManifestLoad}
       onSaveProject={saveProjectManifestState}
       paletteIndex={basePalette}
      />
      {workspaceMode === "write" ? (
        <>
              <SubToolboxToggle
                pressed={showFieldActions}
                label={showFieldActions ? "HIDE FIELD ACTIONS" : "SHOW FIELD ACTIONS"}
                onClick={() => setShowFieldActions(current => !current)}
              />
              <CanonicalMetadataSections
                showFieldActions={showFieldActions}
                fieldCandidateSlots={{
                  title: (
                    <PublisherFieldCandidateDropdown
                      field="title"
                      candidates={fieldCandidates}
                      currentValue={publishTitle}
                      completeSets={completeSets}
                      canSave={Boolean(brain.activeProjectId)}
                      onApply={applyFieldCandidate}
                      onSave={saveFieldCandidateAsOption}
                      onOpenFullSet={setFocusedCompleteSetId}
                    />
                  ),
                  description: (
                    <PublisherFieldCandidateDropdown
                      field="description"
                      candidates={fieldCandidates}
                      currentValue={publishDescription}
                      completeSets={completeSets}
                      canSave={Boolean(brain.activeProjectId)}
                      onApply={applyFieldCandidate}
                      onSave={saveFieldCandidateAsOption}
                      onOpenFullSet={setFocusedCompleteSetId}
                    />
                  ),
                  tags: (
                    <PublisherFieldCandidateDropdown
                      field="tags"
                      candidates={fieldCandidates}
                      currentValue={publishTags}
                      completeSets={completeSets}
                      canSave={Boolean(brain.activeProjectId)}
                      onApply={applyFieldCandidate}
                      onSave={saveFieldCandidateAsOption}
                      onOpenFullSet={setFocusedCompleteSetId}
                    />
                  ),
                }}
                title={publishTitle}
                description={publishDescription}
                tags={publishTags}
                category={publishCategory}
                categoryOptions={YOUTUBE_CATEGORY_OPTIONS.map(option => ({ value: option.value, label: option.label }))}
                playlists={playlistIds}
                playlistOptions={channelPlaylists.map(playlist => ({ value: playlist.id, label: playlist.title, disabled: false }))}
                playlistLoading={channelPlaylistsLoading}
                selectedPlaylistIds={playlistIds.split(/[\n,]/).map(value => value.trim()).filter(id => channelPlaylists.some(playlist => playlist.id === id))}
                onPlaylistToggle={(playlistId) => setPlaylistIds(current => {
                  const ids = current.split(/[\n,]/).map(value => value.trim()).filter(Boolean)
                  return (ids.includes(playlistId) ? ids.filter(id => id !== playlistId) : [...ids, playlistId]).join(",")
                })}
                videoFile={videoFile}
                thumbnailFile={thumbnailFile}
                thumbnailPreview={savedThumbnailPreview}
                visibility={publishAt ? "scheduled" : privacyStatus}
                showScheduledVisibility
                publishAt={publishAt}
                onPublishAtChange={setPublishAt}
                audience={publishAudience}
                timestamps={publishTimestamps}
                location={publishLocation}
                community={publishCommunity}
                aiUse={publishAiUse}
                onTitleChange={setPublishTitle}
                onDescriptionChange={setPublishDescription}
                onTagsChange={setPublishTags}
                onCategoryChange={setPublishCategory}
                onPlaylistsChange={setPlaylistIds}
                onVideoFileChange={handleVideoFileChange}
                onThumbnailFileChange={(file) => { setThumbnailFile(file); setPublisherThumbnailAsset(null); if (file) setSavedThumbnailPreview(null) }}
                onVisibilityChange={(value) => {
                  if (value === "scheduled") {
                    setPrivacyStatus("private")
                    setPublishAt(current => current || new Date(Date.now() + 60 * 60 * 1000 - new Date().getTimezoneOffset() * 60 * 1000).toISOString().slice(0, 16))
                  } else {
                    setPrivacyStatus(value as "public" | "private" | "unlisted")
                    setPublishAt("")
                  }
                }}
                onAudienceChange={setPublishAudience}
                onTimestampsChange={setPublishTimestamps}
                onLocationChange={setPublishLocation}
                onCommunityChange={setPublishCommunity}
                onAiUseChange={setPublishAiUse}
                onGenerate={(field) => { if (isPublisherMetadataCandidateField(field)) void handleGenerate(field, "generate") }}
                onRefine={(field) => { if (isPublisherMetadataCandidateField(field)) void handleGenerate(field, "refine") }}
                onAnalyze={(field) => { if (isPublisherMetadataCandidateField(field)) setSeoState({ winningTitle: publishTitle, winningKeywords: publishTags.split(",").map(tag => tag.trim()).filter(Boolean).slice(0, 5), descriptionDraft: publishDescription }) }}
                actionFields={["title", "description", "tags"]}
                videoUploadLabel={videoFile ? <>{videoFile.name}<br />FINAL VIDEO SELECTED</> : <>DROP FILE OR CLICK<br />UPLOAD FINAL VIDEO</>}
                thumbnailActions={
                  <SubToolboxButton level="l2" onClick={() => undefined} disabled={!thumbnailFile}>
                    SELECTED
                  </SubToolboxButton>
                }
              />
              <PublisherCompleteSetsPanel
                sets={completeSets}
                current={{ title: publishTitle, description: publishDescription, tags: publishTags }}
                focusedSetId={focusedCompleteSetId}
                onApplyAll={(set) => applyCompleteSet(set)}
                onApplySelected={(set, fields) => applyCompleteSet(set, fields)}
              />

              <PublisherMetadataPackageOptions
                contentBuildId={(brain.projects || []).find(item => item.id === brain.activeProjectId)?.contentBuildId || null}
                projectId={brain.activeProjectId}
                channelId={(authState as any)?.channelId || null}
                canSave={Boolean(brain.activeProjectId)}
                saveBusy={projectSaveBusy}
                saveStatus={projectSaveStatus}
                refreshKey={publishRefresh}
                onSavePackage={() => {
                  const project = (brain.projects || []).find(item => item.id === brain.activeProjectId)
                  if (project) void persistPublisherProject(project, "current").catch(() => undefined)
                }}
                onSaveAsOption={() => {
                  const project = (brain.projects || []).find(item => item.id === brain.activeProjectId)
                  if (project) void persistPublisherProject(project, "option").catch(() => undefined)
                }}
                onReapplyLastSave={reapplyLastSavedPackage}
                onApplyOption={applySavedPackageOptionToWorkingInputs}
              />

        </>
      ) : null}
      {workspaceMode === "write" ? (
        <>
      {publishState.projection ? (
        <SubToolboxStack density="comfortable">
          <SubToolbox title="Publishing Control" icon={<Send size={20} strokeWidth={3} />} paletteIndex={basePalette + 1} collapsible isOpenInitial>
            <SubToolboxStack density="comfortable">
              <SubToolboxGrid minItemWidth="compact">
                <SubToolboxOutputCard title="PREFLIGHT" icon={<ShieldCheck size={18} />}>
                  <div className="text-xl font-black">{publishState.projection.ready ? "READY" : publishState.projection.missing.length + " MISSING"}</div>
                  <div>{publishState.projection.ready ? "Canonical package approved." : publishState.projection.missing.join(" · ")}</div>
                </SubToolboxOutputCard>
                <SubToolboxOutputCard title="TRANSACTION" icon={<RefreshCcw size={18} />}>
                  <div className="text-xl font-black">{publishState.transaction?.status.toUpperCase() || "NOT STARTED"}</div>
                  <div>{publishState.transaction ? Object.values(publishState.transaction.steps).filter(step => step?.status === "completed").length + "/10 STEPS COMPLETE" : "Start only after preflight is ready."}</div>
                </SubToolboxOutputCard>
              </SubToolboxGrid>

              {ambiguousPublishStep ? (
                <SubToolbox title="Manual Publish Recovery" icon={<ShieldCheck size={18} />} collapsible isOpenInitial>
                  <SubToolboxStatePanel state="error" message={`The ${ambiguousPublishStep.replaceAll("-", " ")} step has an ambiguous provider result. Check YouTube/provider state before resolving; do not blindly retry.`} />
                  <SubToolboxInput aria-label="Recovery operator" value={manualRecoveryOperator} onChange={(event) => setManualRecoveryOperator(event.target.value)} placeholder="Operator / creator identity" />
                  <SubToolboxInput aria-label="Recovered YouTube video ID" value={manualRecoveryVideoId} onChange={(event) => setManualRecoveryVideoId(event.target.value)} placeholder="YouTube video ID (required for upload recovery)" />
                  <SubToolboxTextArea aria-label="Recovery evidence" value={manualRecoveryEvidence} onChange={(event) => setManualRecoveryEvidence(event.target.value)} placeholder="Describe the remote check and evidence used to establish the outcome" height="standard" />
                  <SubToolboxActions columns={2}>
                    <SubToolboxButton tone="success" disabled={publishBusy || !manualRecoveryOperator.trim() || !manualRecoveryEvidence.trim() || (ambiguousPublishStep === "upload-video" && !manualRecoveryVideoId.trim())} onClick={() => void resolveAmbiguousPublishAsApplied()}>CONFIRM APPLIED</SubToolboxButton>
                    <SubToolboxButton tone="warning" disabled={publishBusy || !manualRecoveryOperator.trim() || !manualRecoveryEvidence.trim()} onClick={() => void resolveAmbiguousPublishAsNotApplied()}>CONFIRM NOT APPLIED</SubToolboxButton>
                  </SubToolboxActions>
                </SubToolbox>
              ) : null}
              {publishError ? <SubToolboxStatePanel state="error" message={publishError} /> : null}
              {uploadProgress > 0 && uploadProgress < 100 ? <SubToolboxStatePanel state="loading" message={"VIDEO UPLOAD " + Math.round(uploadProgress) + "%"} /> : null}

              <SubToolbox title="10-Step Transaction" icon={<RefreshCcw size={20}/>} collapsible isOpenInitial>
                <SubToolboxGrid minItemWidth="compact" density="dense" aria-label="Publishing transaction progress">
                  {(["validate-package","creator-approval","upload-video","bind-youtube","apply-metadata","apply-thumbnail","apply-captions","apply-routing","apply-schedule-privacy","verify-remote-state"] as const).map((step,index) => (
                    <SubToolboxOutputCard key={step} title={(index+1).toString().padStart(2,"0")+" · "+step.replaceAll("-"," ").toUpperCase()}>
                      <strong>{publishState.transaction?.steps[step]?.status?.toUpperCase() || "PENDING"}</strong>
                    </SubToolboxOutputCard>
                  ))}
                </SubToolboxGrid>
              </SubToolbox>

              <SubToolboxActions columns={3}>
                <SubToolboxButton tone={publishState.projection.ready ? "success" : "warning"} disabled={!publishState.projection.ready || publishBusy} onClick={beginOrResumePublishing}>{publishState.transaction ? "RESUME" : "START"}</SubToolboxButton>
                <SubToolboxButton disabled={!publishState.transaction || publishBusy} onClick={()=>void uploadVideo()}>{publishState.transaction?.youtubeVideoId ? "VIDEO BOUND" : "UPLOAD VIDEO"}</SubToolboxButton>
                <SubToolboxButton disabled={!publishState.transaction?.youtubeVideoId || publishBusy} onClick={()=>void applyMetadata()}>APPLY METADATA</SubToolboxButton>
                <SubToolboxButton disabled={!publishState.transaction?.youtubeVideoId || publishBusy} onClick={()=>void applyThumbnail()}>THUMBNAIL</SubToolboxButton>
                <SubToolboxButton disabled={!publishState.transaction?.youtubeVideoId || publishBusy} onClick={()=>void applyCaptions()}>{captionFile ? "CAPTIONS" : "SKIP CAPTIONS"}</SubToolboxButton>
                <SubToolboxButton disabled={!publishState.transaction?.youtubeVideoId || publishBusy} onClick={()=>void applyRouting()}>{playlistIds.trim() ? "PLAYLISTS" : "SKIP ROUTING"}</SubToolboxButton>
                <SubToolboxButton disabled={!publishState.transaction?.youtubeVideoId || publishBusy} onClick={()=>void applySchedule()}>PRIVACY / SCHEDULE</SubToolboxButton>
                <SubToolboxButton tone="success" disabled={!publishState.transaction?.youtubeVideoId || publishBusy} onClick={() => void verifyAndCompletePublishing()}>{publishBusy ? "WORKING…" : "VERIFY + COMPLETE"}</SubToolboxButton>
                <SubToolboxButton tone="success" disabled={publishBusy || (!videoFile && !publishState.transaction?.youtubeVideoId)} onClick={() => void oneClickPublish()}>PUBLISH &amp; TRACK</SubToolboxButton>
                <SubToolboxButton tone="neutral" onClick={() => setPublishRefresh(value => value + 1)}>REFRESH</SubToolboxButton>
              </SubToolboxActions>
            </SubToolboxStack>
          </SubToolbox>
        </SubToolboxStack>
      ) : (
        <SubToolboxStatePanel state="empty" message="No canonical Publishing Package is available. Finish the active Project package before publishing." />
      )}
        </>
      ) : null}
      {workspaceMode === "create" ? (
        <>
      {!result ? (
        <SubToolboxStack density="comfortable">
      <BrainLiveToolInbox destinationToolId="video-publisher" channelId={(authState as any)?.channelId ?? null} onPrefill={applyPrefill} />
          {insightsImported ? <SubToolboxStatePanel state="ready" message="Incoming Brain/tool context loaded. Review before generating or publishing." /> : null}
          <SubToolboxGrid minItemWidth="wide">
            <SubToolbox title="Video Upload" icon={<Upload size={20} strokeWidth={3} />} collapsible isOpenInitial>
              <SubToolboxFileTarget label={videoFile ? <>{videoFile.name}<br />Final video selected</> : <>Drop files or click to upload<br />Upload video</>} icon={<Upload size={28} strokeWidth={3} />} accept="video/*" onFiles={files => handleVideoFileChange(files?.[0] || null)} />
            </SubToolbox>
            <SubToolbox title="Video Script" icon={<FileText size={20} strokeWidth={3} />} collapsible isOpenInitial>
              <SubToolboxTextArea aria-label="Video script" value={script} onChange={(event) => setScript(event.target.value)} placeholder="Paste your script here..." height="standard" className="text-base" />
            </SubToolbox>
          </SubToolboxGrid>
          <SubToolbox title="Video Info" icon={<Sparkles size={20} strokeWidth={3} />} collapsible isOpenInitial>
            <SubToolboxStack>
              <SubToolboxGrid minItemWidth="compact">
                <SubToolboxInput aria-label="Video concept" aria-invalid={missingFields.concept} value={concept} onChange={(event) => setConcept(event.target.value)} placeholder="Video concept" />
                <SubToolboxInput aria-label="Target niche" aria-invalid={missingFields.niche} value={niche} onChange={(event) => setNiche(event.target.value)} placeholder="Target niche" />
                <SubToolboxInput aria-label="Intended audience" value={audience} onChange={(event) => setAudience(event.target.value)} placeholder="Intended audience" />
                <SubToolboxInput aria-label="Video length" value={videoLength} onChange={(event) => setVideoLength(event.target.value)} placeholder="10:45" />
                <SubToolboxInput aria-label="Channel URL" value={channelHandle} onChange={(event) => setChannelHandle(event.target.value)} placeholder="Channel URL" />
                <SubToolboxInput aria-label="Current statistics" value={durationStats} onChange={(event) => setDurationStats(event.target.value)} placeholder="Current stats" />
              </SubToolboxGrid>
              <SubToolboxInput aria-label="Description links or imported context" value={resourceLinks} onChange={(event) => setResourceLinks(event.target.value)} placeholder="Description links / imported context" />
            </SubToolboxStack>
          </SubToolbox>
          <SubToolbox title="Generate Assets" icon={<Zap size={20} strokeWidth={3} />} paletteIndex={basePalette + 3} collapsible isOpenInitial>
           {!hasGeminiKey() ? (
            <SubToolboxButton size="action" tone="warning" onClick={() => { window.location.href = "/settings" }}>Missing AI Key: Connect in Settings</SubToolboxButton>
           ) : (
            <SubToolboxGridActionButton onClick={handleGenerate} disabled={loading} tone="yellow" iconName="zap" showIconSection label={loading ? "Generating..." : "Generate All Assets"} />
           )}
          </SubToolbox>
        </SubToolboxStack>
      ) : (
        <SubToolboxStack density="comfortable">
          <SubToolboxActions columns={4}>
            <SubToolboxButton tone="neutral" onClick={() => setResult(null)}>Back</SubToolboxButton>
            <SubToolboxButton disabled={isExporting} onClick={handleExport}>{isExporting ? "Exporting…" : "Export"}</SubToolboxButton>
            <SubToolboxButton tone="success" disabled={isSyncing} onClick={handleSyncToDrive}>{isSyncing ? "Syncing…" : "Vault"}</SubToolboxButton>
            <SubToolboxButton tone="warning" onClick={handleDownloadZip}>ZIP</SubToolboxButton>
          </SubToolboxActions>
          <SubToolbox title="Generated Assets" icon={<Sparkles size={20} strokeWidth={3} />} paletteIndex={basePalette + 4} collapsible isOpenInitial>
           <SubToolboxStack density="comfortable">
            <ConsolidatedCopyBox label="Title Options" items={result.titleSets.map((title) => title.title)} icon={<Type size={20} />} />
            <CopyBox label="Description" content={result.description} multiline icon={<FileText size={20} />} />
            <CopyBox label="Tags" content={result.tags} multiline icon={<BarChart3 size={20} />} />
            {exportUrl ? <SubToolboxLinkButton href={exportUrl} target="_blank" rel="noreferrer">Open exported sheet</SubToolboxLinkButton> : null}
           </SubToolboxStack>
          </SubToolbox>
          <PostActionReflection toolId="VIDEO_PUBLISHER" />
        </SubToolboxStack>
      )}
          <SubToolbox title="ADVANCED METADATA INTELLIGENCE" icon={<Sparkles size={20} strokeWidth={3} />} paletteIndex={basePalette + 2} collapsible isOpenInitial={false}>
            <MetadataMaster embedded collapsible={false} paletteIndex={basePalette + 2} />
          </SubToolbox>
        </>
      ) : null}
    </ToolboxScaffold>
  )
}

export default VideoPublisher