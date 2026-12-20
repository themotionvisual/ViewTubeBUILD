import React, { useEffect, useMemo, useRef, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { StudioLegendMultiDropdown, StudioSpectrumTag, StudioTextArea, StudioTextBox, StudioTextInput, StudioUploadFrame } from "../studio-ui/primitives/StudioControls"
import { StudioSegmentedButton } from "../studio-ui"
import {
 Archive,
 Database,
 FileAudio,
 FileImage,
 FileText,
 Filter,
 Tag,
 UploadCloud,
 Video,
} from "lucide-react"
import {
 StandardInput,
 SubToolbox,
 SubToolboxDropdownControl,
 SubToolboxInnerActionButton,
 Toolbox,
} from "../components/Toolbox"
import {
 SubToolboxDataTable,
 type SubToolboxDataTableColumn,
 SubToolboxInput,
 SubToolboxSegmentedToggle,
 SubToolboxSelect,
 SubToolboxTagEditor,
} from "../components/subtoolbox/SubToolboxPrimitives"
import {
 createImportedVaultAssets,
 deleteVaultAsset,
 findVaultDuplicateByHash,
 listVaultAssets,
 searchVaultAssets,
 setVaultAssetAttention,
 setVaultAssetLifecycle,
 setVaultAssetProtection,
 setVaultAssetState,
 updateVaultAsset,
 type VaultAssetLifecycle,
} from "../services/vaultAdapter"
import {
 readVaultWorkspaceState,
 revealVaultWorkspaceModule,
 writeVaultWorkspaceState,
 DEFAULT_VAULT_MODULE_ORDER,
 VAULT_WORKSPACE_PICKER_MODULES,
 type VaultAssetOperationsMode,
 type VaultWorkspaceDensity,
 type VaultWorkspaceModuleId,
 type VaultWorkspaceSort,
 type VaultWorkspaceViewMode,
} from "../services/vaultWorkspaceState"
import { addGroupsToPending, addTagsToPending, createPendingVaultImport, inferVaultAssetKindFromFile, normalizeVaultTag, updatePendingVaultImport, type PendingVaultImport } from "../services/vaultImport"
import { buildVaultTagOptions, resolveGroupAllowList } from "../services/vaultLibraryFilters"
import { extractVaultFileMetadata } from "../services/vaultFileMetadata"
import { computeVaultFileHash } from "../services/vaultFileHash"
import { extractVaultVideoThumbnail } from "../services/vaultVideoThumbnail"
import { extractVaultImagePreview } from "../services/vaultImagePreview"
import { extractVaultExifMetadata } from "../services/vaultExif"
import {
 computeVaultImagePerceptualHash,
 findVaultSimilarAssets,
 hammingDistanceHex,
} from "../services/vaultImageSimilarity"
import { computeVaultImagePalette } from "../services/vaultImagePalette"
import { getVaultAttentionReasons } from "../services/vaultAttention"
import { buildVaultExplorerGroups } from "../services/vaultExplorer"
import { getAssetLineage } from "../services/assetEngine"
import {
 detachVaultAssetVersion,
 getVaultAssetVersionStack,
} from "../services/vaultVersions"
import {
 clearCompletedVaultTasks,
 createVaultTask,
 getVaultTask,
 listVaultTasks,
 retryVaultTask,
 updateVaultTask,
} from "../services/vaultTaskCenter"
import { resolveVaultSelection } from "../services/vaultSelection"
import { canMutateVaultAsset, isVaultAssetProtected } from "../services/vaultMutationPolicy"
import { resolveVaultComparePair } from "../services/vaultCompare"
import {
 createVaultSmartCollection,
 deleteVaultSmartCollection,
 listVaultSmartCollections,
 type VaultSmartCollection,
} from "../services/vaultCollections"
import {
 addAssetsToVaultCollection,
 assignVaultAssetsToGroups,
 createVaultBrandKit,
 createVaultCollection,
 deleteVaultCollection,
 listVaultCollections,
 removeAssetFromVaultCollection,
 renameVaultCollection,
 setVaultCollectionRole,
} from "../services/vaultManualCollections"
import { resolveVaultKeyboardCommand, resolveVaultTagHotkey } from "../services/vaultKeyboard"
import { SubToolboxMediaInspector, SubToolboxMediaPlayer } from "../components/subtoolbox/SubToolboxMediaPrimitives"
import { VaultAssetModule, type VaultAssetModuleKind, type VaultAssetModuleVariant } from "../components/subtoolbox/VaultAssetModule"
import { useBrain } from "../context/useBrain"
import { initializeProjectContentIdentity } from "../services/projects/ProjectContentIdentityService"
import {
 attachAssetToContentBuild,
 getContentBuild,
} from "../services/asset-engine/ContentBuildRepository"
import {
 attachVaultAssetIdsToProject,
 buildVaultSelectionProjectDraft,
} from "../services/vaultProjectHandoff"
import { getVaultAssetUsage, getVaultAssetUsageIndex } from "../services/vaultUsage"
import { resolveVaultAssetDeepLink } from "../services/vaultAssetDeepLink"
import {
 createVaultSelectionManifest,
 serializeVaultSelectionManifest,
} from "../services/vaultManifest"
import {
 serializeVaultAssetsCsv,
 serializeVaultAssetsJson,
} from "../services/vaultMetadataExport"
import {
 createVaultScratchpad,
 deleteVaultScratchpad,
 listVaultScratchpads,
} from "../services/vaultScratchpads"
import { serializeVaultScratchpadExport } from "../services/vaultScratchpadExport"
import {
 createVaultChecklistItem,
 deleteVaultChecklistItem,
 listVaultChecklistItems,
 toggleVaultChecklistItem,
} from "../services/vaultChecklists"
import {
 captionLinesToSrt,
 captionLinesToVtt,
 createCaptionAsset,
 transcriptToScriptAsset,
 type VaultCaptionLine,
} from "../services/vaultCaptions"
import {
 createVaultAssetHandoff,
 getVaultAssetToolTargets,
} from "../services/vaultToolLauncher"
import {
 createVaultCustomField,
 deleteVaultCustomField,
 listVaultCustomFields,
 setVaultCustomFieldValue,
 type VaultCustomFieldType,
} from "../services/vaultCustomFields"
import {
 resolveVaultTranscriptVideoId,
 runVaultTranscriptTask,
 runVaultLocalTranscriptTask,
} from "../services/vaultTranscriptTask"
import {
 createVaultTextDocument,
 saveVaultTextDocument,
 type VaultTextFormat,
} from "../services/vaultTextDocuments"
import type { VaultAsset, VaultAssetKind } from "../types"
import { resolveVaultMediaCapabilities, type VaultMediaKind } from "../features/vault-workbench/capabilities"
import { VaultAdaptiveWorkbenchHost } from "../features/vault-workbench/VaultAdaptiveWorkbenchHost"
import { inspectVaultAsset } from "../services/vaultInspection"
import { acceptVaultMetadataSuggestions, evaluateVaultRights, proposeVaultMetadataSuggestions, type VaultMetadataSuggestion } from "../services/vaultReviewGovernance"
import { fetchVaultServerCapabilities, UNCHECKED_VAULT_SERVER_CAPABILITIES, type VaultServerCapabilities } from "../services/vaultServerCapabilities"
import { requestVaultTagSuggestions } from "../services/vaultIntelligenceClient"
import { runVaultProxyDerivativeTask } from "../services/vaultVideoDerivative"
import { compareVaultAssets } from "../services/vaultReviewGovernance"
import { listVaultOperations } from "../services/vaultOperationLedger"
import { VaultImageWorkbench } from "./vault/VaultImageWorkbench"
import { VaultVideoWorkbench } from "./vault/VaultVideoWorkbench"

const VAULT_MODULE_LABELS: Record<VaultWorkspaceModuleId, string> = {
 navigator: "Navigator",
 explorer: "Explorer",
 "workspace-notes": "Workspace Notes",
 "asset-operations": "Asset Operations",
 "import-tags": "Import & Tags",
 "text-editor": "Text Editor",
 "asset-library": "Asset Library",
 "image-workbench": "Image Workbench",
 "video-workbench": "Video Workbench",
 "compare-versions": "Compare Assets",
 "task-center": "Activity",
 "health-center": "Asset Health",
 "relationship-review": "Similarity & Usage Review",
 inspector: "Inspector",
}

const CORE_TAGS = [
 "B-Roll",
 "Brand",
 "Draft",
 "Map",
 "Music",
 "Reference",
 "Research",
 "Script",
 "SFX",
 "Thumbnail",
 "imported",
] as const

const vaultPreviewAspectRatio = (asset: VaultAsset): number => {
 const metadata = asset.metadata || {}
 const width = Number(metadata.width ?? metadata.pixelWidth ?? metadata.previewWidth ?? 0)
 const height = Number(metadata.height ?? metadata.pixelHeight ?? metadata.previewHeight ?? 0)
 if (width > 0 && height > 0) return width / height
 const explicitRatio = Number(metadata.aspectRatio ?? 0)
 if (Number.isFinite(explicitRatio) && explicitRatio > 0) return explicitRatio
 return 16 / 9
}

const vaultModuleKind = (asset: VaultAsset): VaultAssetModuleKind => {
 if (asset.kind === "audio") return "audio"
 if (asset.kind === "document" || asset.kind === "font" || asset.kind === "template" || asset.kind === "json") return "document"
 if (asset.kind === "video") return "video"
 return "image"
}

const vaultModuleVariant = (asset: VaultAsset): VaultAssetModuleVariant => {
 const metadataVariant = String(asset.metadata?.vaultModuleVariant || "")
 if ([
  "landscape",
  "landscape-swapped",
  "portrait-single",
  "portrait-double",
  "audio",
  "document",
 ].includes(metadataVariant)) return metadataVariant as VaultAssetModuleVariant

 const kind = vaultModuleKind(asset)
 if (kind === "audio") return "audio"
 if (kind === "document") return "document"
 if (vaultPreviewAspectRatio(asset) < 0.9) return "portrait-single"
 return "landscape"
}

const formatVaultBytes = (bytes: number) => {
 if (bytes < 1024) return `${bytes} B`
 if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
 if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`
 return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`
}

const assetIcon = (asset: VaultAsset) => {
 if (asset.kind === "video") return <Video />
 if (asset.kind === "audio") return <FileAudio />
 if (asset.kind === "document" || asset.kind === "font" || asset.kind === "template") return <FileText />
 return <FileImage />
}

const CreatorVaultOS: React.FC = () => {
 const navigate = useNavigate()
 const location = useLocation()
 const { brain, addProject, updateProject, setActiveProject, channelIdentity } = useBrain()
 const initialWorkspace = useMemo(() => readVaultWorkspaceState(), [])
 const [refreshTick, setRefreshTick] = useState(0)
 const [query, setQuery] = useState(initialWorkspace.query)
 const [filterKind, setFilterKind] = useState<"all" | VaultAssetKind>(initialWorkspace.filterKind)
 const [libraryLimit, setLibraryLimit] = useState(100)
 const [selectedTags, setSelectedTags] = useState<string[]>(initialWorkspace.selectedTags.map(normalizeVaultTag))
 const [customTags, setCustomTags] = useState<string[]>(initialWorkspace.customTags || [])
 const [tagRenames, setTagRenames] = useState<Record<string, string>>(initialWorkspace.tagRenames || {})
 const [selectedGroupIds, setSelectedGroupIds] = useState<string[]>(initialWorkspace.selectedGroupIds)
 const [tagMatch, setTagMatch] = useState<"any" | "all">(initialWorkspace.tagMatch)
 const [source, setSource] = useState(initialWorkspace.source)
 const [sort, setSort] = useState<VaultWorkspaceSort>(initialWorkspace.sort)
 const [special, setSpecial] = useState(initialWorkspace.special)
 const [healthIssue, setHealthIssue] = useState<"unassigned" | "untagged" | "flagged" | "missing-preview" | null>(null)
 const [assetOperationsMode, setAssetOperationsMode] = useState<VaultAssetOperationsMode>(initialWorkspace.assetOperationsMode)
 const [filterLifecycle, setFilterLifecycle] = useState(initialWorkspace.filterLifecycle)
 const [filterOrientation, setFilterOrientation] = useState(initialWorkspace.filterOrientation)
 const [filterUpdatedFrom, setFilterUpdatedFrom] = useState(initialWorkspace.filterUpdatedFrom)
 const [filterUpdatedTo, setFilterUpdatedTo] = useState(initialWorkspace.filterUpdatedTo)
 const [filterMimeType, setFilterMimeType] = useState(initialWorkspace.filterMimeType)
 const [filterMinWidth, setFilterMinWidth] = useState(initialWorkspace.filterMinWidth)
 const [filterMinHeight, setFilterMinHeight] = useState(initialWorkspace.filterMinHeight)
 const [filterMinDuration, setFilterMinDuration] = useState(initialWorkspace.filterMinDuration)
 const [filterMaxDuration, setFilterMaxDuration] = useState(initialWorkspace.filterMaxDuration)
 const [filterMinBytesMb, setFilterMinBytesMb] = useState(initialWorkspace.filterMinBytesMb)
 const [filterMaxBytesMb, setFilterMaxBytesMb] = useState(initialWorkspace.filterMaxBytesMb)
 const [viewMode, setViewMode] = useState<VaultWorkspaceViewMode>(initialWorkspace.viewMode)
 const [density, setDensity] = useState<VaultWorkspaceDensity>(initialWorkspace.density)
 const [arrangeMode, setArrangeMode] = useState(initialWorkspace.arrangeMode)
 const [workspaceSettingsOpen, setWorkspaceSettingsOpen] = useState(false)
 const [libraryNavigationOpen, setLibraryNavigationOpen] = useState(false)
 const [libraryFiltersOpen, setLibraryFiltersOpen] = useState(false)
 const [visibleModules, setVisibleModules] = useState<VaultWorkspaceModuleId[]>(initialWorkspace.visibleModules)
 const [moduleOrder, setModuleOrder] = useState<VaultWorkspaceModuleId[]>(initialWorkspace.moduleOrder)
 const [selectedAssetIds, setSelectedAssetIds] = useState<string[]>([])
  const [deepLinkNotice, setDeepLinkNotice] = useState<{ tone: "status" | "alert"; message: string } | null>(null)
  const [deepLinkTargetId, setDeepLinkTargetId] = useState<string | null>(null)
 const [selectionAnchorId, setSelectionAnchorId] = useState<string | null>(null)
 const selectionShiftRef = useRef(false)
 const [batchTag, setBatchTag] = useState("")
 const [batchPrefix, setBatchPrefix] = useState("")
 const [pending, setPending] = useState<PendingVaultImport[]>([])
 const [skipReview, setSkipReview] = useState(false)
 const [importProjectId, setImportProjectId] = useState("")
 const [importTags, setImportTags] = useState<string[]>(["imported"])
 const [importGroupIds, setImportGroupIds] = useState<string[]>([])
 const [importTagDraft, setImportTagDraft] = useState("")
 const [bulkTagDraft, setBulkTagDraft] = useState("")
 const [tagDraft, setTagDraft] = useState("")
 const [tagEditMode, setTagEditMode] = useState(false)
 const [editingTagKey, setEditingTagKey] = useState<string | null>(null)
 const [bulkGroupIds, setBulkGroupIds] = useState<string[]>([])
 const [pendingSelectedIds, setPendingSelectedIds] = useState<string[]>([])
 const [importSummary, setImportSummary] = useState<string | null>(null)
 const pendingSourceFilesRef = useRef<Map<string, File>>(new Map())
 const [quickLookCurrent, setQuickLookCurrent] = useState(0)
 const [quickLookPlaying, setQuickLookPlaying] = useState(false)
 const [serverCapabilities, setServerCapabilities] = useState<VaultServerCapabilities>(UNCHECKED_VAULT_SERVER_CAPABILITIES)
 const [tagSuggestion, setTagSuggestion] = useState<{ assetId: string; proposal: VaultMetadataSuggestion | null; description: string; status: "idle" | "loading" | "ready" | "error"; message: string } | null>(null)
 useEffect(() => {
  let cancelled = false
  void fetchVaultServerCapabilities().then((capabilities) => { if (!cancelled) setServerCapabilities(capabilities) })
  return () => { cancelled = true }
 }, [])
 const [quickLookMuted, setQuickLookMuted] = useState(false)
 const [quickLookVolume, setQuickLookVolume] = useState(0.8)
 const [quickLookSpeed, setQuickLookSpeed] = useState(1)
 const [quickLookOpen, setQuickLookOpen] = useState(true)
 const [compareReveal, setCompareReveal] = useState(50)
 const [smartCollectionName, setSmartCollectionName] = useState("")
 const [collectionRefresh, setCollectionRefresh] = useState(0)
 const [manualCollectionName, setManualCollectionName] = useState("")
 const [collectionRename, setCollectionRename] = useState("")
 const [manualCollectionRefresh, setManualCollectionRefresh] = useState(0)
 const [activeCollectionId, setActiveCollectionId] = useState<string | null>(null)
 const [targetCollectionId, setTargetCollectionId] = useState("")
 const [taskRefresh, setTaskRefresh] = useState(0)
 const [showVaultTaskHistory, setShowVaultTaskHistory] = useState(false)
 const [inspectedTaskId, setInspectedTaskId] = useState<string | null>(null)
 const [scratchpadRefresh, setScratchpadRefresh] = useState(0)
 const [scratchpadTitle, setScratchpadTitle] = useState("")
 const [scratchpadContent, setScratchpadContent] = useState("")
 const [checklistRefresh, setChecklistRefresh] = useState(0)
 const [checklistText, setChecklistText] = useState("")
 const [selectionProjectName, setSelectionProjectName] = useState("")
 const [existingProjectId, setExistingProjectId] = useState("")
 const [captionLines, setCaptionLines] = useState<VaultCaptionLine[]>([])
 const [customFieldRefresh, setCustomFieldRefresh] = useState(0)
 const [customFieldName, setCustomFieldName] = useState("")
 const [attentionNoteDraft, setAttentionNoteDraft] = useState("")
 const [textEditorTitle, setTextEditorTitle] = useState("Untitled Text Document")
 const [textEditorContent, setTextEditorContent] = useState("")
 const [textEditorFormat, setTextEditorFormat] = useState<VaultTextFormat>("plain")
 const [customFieldType, setCustomFieldType] = useState<VaultCustomFieldType>("text")
 const [explorerProject, setExplorerProject] = useState<"all" | "unassigned" | string>("all")
 const searchInputRef = useRef<HTMLInputElement | null>(null)
 const selectionProjectInputRef = useRef<HTMLInputElement | null>(null)
 const batchTagInputRef = useRef<HTMLInputElement | null>(null)
 const assetLibraryRef = useRef<HTMLDivElement | null>(null)
 const inspectorRef = useRef<HTMLDivElement | null>(null)
 const compareVersionsRef = useRef<HTMLDivElement | null>(null)
 const imageWorkbenchRef = useRef<HTMLDivElement | null>(null)
 const videoWorkbenchRef = useRef<HTMLDivElement | null>(null)
 const textEditorRef = useRef<HTMLDivElement | null>(null)

 const allAssets = useMemo(() => listVaultAssets(), [refreshTick])
  const assetDeepLink = useMemo(
   () => resolveVaultAssetDeepLink({
    search: location.search,
    assets: allAssets,
    getBuildAssetIds: (contentBuildId) => getContentBuild(contentBuildId)?.assetIds ?? null,
   }),
   [location.search, allAssets],
  )
 const vaultTagLibrary = useMemo(
  () => Array.from(new Set([
   ...CORE_TAGS.map((tag) => normalizeVaultTag(tag)),
   ...allAssets.flatMap((asset) => (asset.tags || []).map(normalizeVaultTag)),
  ])).filter(Boolean),
  [allAssets],
 )
 const smartCollections = useMemo(() => listVaultSmartCollections(), [collectionRefresh])
 const manualCollections = useMemo(() => listVaultCollections(), [manualCollectionRefresh])
 const groupLegendOptions = useMemo(() => {
  const liveIds = new Set(allAssets.map((asset) => asset.id))
  const groupedIds = new Set(manualCollections.flatMap((group) => group.assetIds.filter((id) => liveIds.has(id))))
  return [
   ...manualCollections.map((group) => ({
    value: group.id,
    label: `${group.name.toUpperCase()} · ${group.assetIds.filter((id) => liveIds.has(id)).length}`,
   })),
   { value: "ungrouped", label: `UNGROUPED · ${allAssets.filter((asset) => !groupedIds.has(asset.id)).length}` },
  ]
 }, [manualCollections, allAssets])
 const effectiveGroupIds = selectedGroupIds.length ? selectedGroupIds : activeCollectionId ? [activeCollectionId] : []
 const effectiveGroupIdsKey = effectiveGroupIds.join("|")
 const groupAllowList = useMemo(
  () => resolveGroupAllowList(manualCollections, effectiveGroupIdsKey ? effectiveGroupIdsKey.split("|") : [], allAssets),
  [manualCollections, effectiveGroupIdsKey, allAssets],
 )
 useEffect(() => {
  const liveGroupIds = new Set(manualCollections.map((group) => group.id))
  setSelectedGroupIds((current) => current.filter((id) => id === "ungrouped" || liveGroupIds.has(id)))
  setImportGroupIds((current) => current.filter((id) => liveGroupIds.has(id)))
  setBulkGroupIds((current) => current.filter((id) => liveGroupIds.has(id)))
 }, [manualCollections])
 const brandKit = useMemo(
  () => manualCollections.find((collection) => collection.role === "brand-kit") || null,
  [manualCollections],
 )
 const tasks = useMemo(() => listVaultTasks(), [taskRefresh])
 const activeVaultTasks = tasks.filter((task) => task.status === "queued" || task.status === "processing")
 const failedVaultTasks = tasks.filter((task) => task.status === "failed")
 const completedVaultTasks = tasks.filter((task) => task.status === "completed")
 const vaultHealthGroups = useMemo(() => [
  {
   id: "unassigned",
   label: "Unassigned assets",
   description: "Assets without a project connection.",
   assets: allAssets.filter((asset) => !asset.metadata?.archivedAt && !asset.metadata?.trashedAt && !asset.projectId && !asset.projectName),
  },
  {
   id: "untagged",
   label: "Untagged assets",
   description: "Assets without reusable search and organization tags.",
   assets: allAssets.filter((asset) => !asset.metadata?.archivedAt && !asset.metadata?.trashedAt && !(asset.tags || []).some((tag) => String(tag).trim())),
  },
  {
   id: "flagged",
   label: "Flagged for review",
   description: "Assets explicitly marked as needing attention.",
   assets: allAssets.filter((asset) => !asset.metadata?.archivedAt && !asset.metadata?.trashedAt && asset.metadata?.needsAttention === true),
  },
  {
   id: "missing-preview",
   label: "Missing previews",
   description: "Media assets without a generated preview.",
   assets: allAssets.filter((asset) =>
    !asset.metadata?.archivedAt && !asset.metadata?.trashedAt
    && ["image", "video", "audio"].includes(asset.kind) && !asset.previewUrl,
   ),
  },
 ], [allAssets])
 const relationshipReview = useMemo(() => {
  const byHash = new Map<string, VaultAsset[]>()
  allAssets.forEach((asset) => {
   const hash = String(asset.metadata?.contentHash || "").trim().toLowerCase()
   if (!hash) return
   const group = byHash.get(hash) || []
   group.push(asset)
   byHash.set(hash, group)
  })
  const exactDuplicateGroups = Array.from(byHash.entries())
   .filter(([, assets]) => assets.length > 1)
   .map(([hash, assets]) => ({ hash, assets: [...assets].sort((a, b) => a.name.localeCompare(b.name)) }))
   .sort((a, b) => b.assets.length - a.assets.length)
  const indexedImages = allAssets.filter((asset) => asset.kind === "image" && /^[0-9a-f]{16}$/i.test(String(asset.metadata?.perceptualHash || "")))
  const similarPairs: Array<{ left: VaultAsset; right: VaultAsset; distance: number }> = []
  for (let leftIndex = 0; leftIndex < indexedImages.length && similarPairs.length < 50; leftIndex += 1) {
   const left = indexedImages[leftIndex]
   for (let rightIndex = leftIndex + 1; rightIndex < indexedImages.length && similarPairs.length < 50; rightIndex += 1) {
    const right = indexedImages[rightIndex]
    if (String(left.metadata?.contentHash || "") && left.metadata?.contentHash === right.metadata?.contentHash) continue
    const distance = hammingDistanceHex(String(left.metadata?.perceptualHash || ""), String(right.metadata?.perceptualHash || ""))
    if (distance > 8) continue
    similarPairs.push({ left, right, distance })
   }
  }
  similarPairs.sort((a, b) => a.distance - b.distance || a.left.name.localeCompare(b.left.name))
  const usageIndex = getVaultAssetUsageIndex()
  const usageReview = allAssets
   .filter((asset) => !(usageIndex.get(asset.id) || []).length && !asset.metadata?.archivedAt && !asset.metadata?.trashedAt)
   .map((asset) => ({ asset }))
   .sort((a, b) => b.asset.updatedAt - a.asset.updatedAt)
  return { exactDuplicateGroups, similarPairs, usageReview }
 }, [allAssets, refreshTick])
 const scratchpads = useMemo(() => listVaultScratchpads(), [scratchpadRefresh])
 const checklistItems = useMemo(() => listVaultChecklistItems(), [checklistRefresh])
 const customFields = useMemo(() => listVaultCustomFields(), [customFieldRefresh])
 const explorerGroups = useMemo(() => buildVaultExplorerGroups(allAssets), [allAssets])
 const librarySearchInput = useMemo(() => ({
  query,
  kind: filterKind === "all" ? null : filterKind,
  tags: selectedTags.filter((tag) => tag !== "__untagged__"),
  tagMode: tagMatch,
  untagged: selectedTags.includes("__untagged__"),
  assetIds: groupAllowList,
  projectName: explorerProject !== "all" && explorerProject !== "unassigned" ? explorerProject : null,
  unassigned: explorerProject === "unassigned",
  source: source === "all" ? null : source,
  sort,
  special,
  healthIssue,
  lifecycle: filterLifecycle === "all" ? null : filterLifecycle,
  orientation: filterOrientation === "all" ? null : filterOrientation,
  updatedAfter: filterUpdatedFrom ? new Date(`${filterUpdatedFrom}T00:00:00`).getTime() : null,
  updatedBefore: filterUpdatedTo ? new Date(`${filterUpdatedTo}T23:59:59.999`).getTime() : null,
  mimeType: filterMimeType.trim() || null,
  minWidth: filterMinWidth ? Number(filterMinWidth) : null,
  minHeight: filterMinHeight ? Number(filterMinHeight) : null,
  minDurationSec: filterMinDuration ? Number(filterMinDuration) : null,
  maxDurationSec: filterMaxDuration ? Number(filterMaxDuration) : null,
  minBytes: filterMinBytesMb ? Number(filterMinBytesMb) * 1024 * 1024 : null,
  maxBytes: filterMaxBytesMb ? Number(filterMaxBytesMb) * 1024 * 1024 : null,
 }), [
  query, filterKind, selectedTags, tagMatch, groupAllowList, explorerProject, source, sort, special, healthIssue,
  filterLifecycle, filterOrientation, filterUpdatedFrom, filterUpdatedTo, filterMimeType,
  filterMinWidth, filterMinHeight, filterMinDuration, filterMaxDuration, filterMinBytesMb,
  filterMaxBytesMb,
 ])
 const visibleAssets = useMemo(
  () => searchVaultAssets({ ...librarySearchInput, limit: libraryLimit }),
  [librarySearchInput, libraryLimit, refreshTick],
 )
 const filteredAssetCount = useMemo(
  () => searchVaultAssets({ ...librarySearchInput, limit: 100000 }).length,
  [librarySearchInput, refreshTick],
 )

 useEffect(() => {
  writeVaultWorkspaceState({
   query,
   selectedTag: selectedTags[0] || null,
   selectedTags,
   customTags,
   tagRenames,
   selectedGroupIds,
   tagMatch,
   filterKind,
   source,
   sort,
   special,
   filterLifecycle,
   filterOrientation,
   filterUpdatedFrom,
   filterUpdatedTo,
   filterMimeType,
   filterMinWidth,
   filterMinHeight,
   filterMinDuration,
   filterMaxDuration,
   filterMinBytesMb,
   filterMaxBytesMb,
   assetOperationsMode,
   importTagsMode: "import",
   viewMode,
   density,
   arrangeMode,
   visibleModules,
   moduleOrder,
  })
 }, [
  query,
  selectedTags,
  customTags,
  tagRenames,
  selectedGroupIds,
  tagMatch,
  filterKind,
  source,
  sort,
  special,
  filterLifecycle,
  filterOrientation,
  filterUpdatedFrom,
  filterUpdatedTo,
  filterMimeType,
  filterMinWidth,
  filterMinHeight,
  filterMinDuration,
  filterMaxDuration,
  filterMinBytesMb,
  filterMaxBytesMb,
  assetOperationsMode,
  viewMode,
  density,
  arrangeMode,
  visibleModules,
  moduleOrder,
 ])

 const advancedFilterCount = [
  filterUpdatedFrom,
  filterUpdatedTo,
  filterMinWidth,
  filterMinHeight,
  filterMinDuration,
  filterMaxDuration,
  filterMinBytesMb,
  filterMaxBytesMb,
 ].filter((value) => String(value).trim()).length

 const selectedAsset = useMemo(
  () => allAssets.find((asset) => asset.id === selectedAssetIds[0]) || null,
  [allAssets, selectedAssetIds],
 )

  useEffect(() => {
   if (assetDeepLink.status === "none") {
    setDeepLinkNotice(null)
    setDeepLinkTargetId(null)
    return
   }
   if (assetDeepLink.status === "resolved") {
    const asset = allAssets.find((candidate) => candidate.id === assetDeepLink.assetId)
    if (!asset) return
    setSelectedAssetIds([asset.id])
    setVisibleModules((current) => current.includes("inspector") ? current : [...current, "inspector"])
    setDeepLinkTargetId(asset.id)
    setDeepLinkNotice({
     tone: "status",
     message: assetDeepLink.contentBuildId
      ? `Opened ${asset.name} from Brain and verified it against ContentBuild ${assetDeepLink.contentBuildId}. Your library filters were preserved.`
      : `Opened ${asset.name} from a direct asset link. ContentBuild scope was not supplied.`,
    })
    return
   }
   const message = assetDeepLink.status === "asset-not-found"
    ? `Brain linked asset ${assetDeepLink.assetId}, but that ID is not present in the canonical Vault inventory. No asset was selected.`
    : assetDeepLink.status === "build-not-found"
     ? `ContentBuild ${assetDeepLink.contentBuildId} is unavailable. The linked asset was not selected because its scope could not be verified.`
     : `Asset ${assetDeepLink.assetId} does not belong to ContentBuild ${assetDeepLink.contentBuildId}. The linked asset was not selected.`
   setDeepLinkNotice({ tone: "alert", message })
  }, [assetDeepLink, allAssets])

  useEffect(() => {
   if (!deepLinkTargetId || selectedAsset?.id !== deepLinkTargetId) return
   inspectorRef.current?.scrollIntoView({ behavior: "auto", block: "start" })
   inspectorRef.current?.focus({ preventScroll: true })
   setDeepLinkTargetId(null)
  }, [deepLinkTargetId, selectedAsset])
 const selectedMediaCapabilities = useMemo(() => {
  const selectedRecords = selectedAssetIds
   .map((id) => allAssets.find((asset) => asset.id === id))
   .filter((asset): asset is VaultAsset => Boolean(asset))
  const kinds = selectedRecords.map((asset): VaultMediaKind => (
   asset.kind === "image" || asset.kind === "video" || asset.kind === "audio"
    ? asset.kind
    : "document"
  ))
  /* Local lifecycle policy drives UI eligibility; server/account authorization remains separate. */
  const canArchiveSelection = selectedRecords.length > 0
   && selectedRecords.every((asset) => canMutateVaultAsset(asset, "archive"))
  const canDeleteSelection = selectedRecords.length > 0
   && selectedRecords.every((asset) => canMutateVaultAsset(asset, "permanent-delete"))
  const canEditSelectedMetadata = selectedRecords.length === 1
   && canMutateVaultAsset(selectedRecords[0], "metadata-edit")
  /* The current handoff handler accepts one selected asset and requires a registered compatible target. */
  const canSendSelectedAsset = selectedRecords.length === 1
   && getVaultAssetToolTargets(selectedRecords[0].kind).length > 0
  return resolveVaultMediaCapabilities({
   kinds,
   videoProcessorAvailable: serverCapabilities.videoProcessor.available,
   videoProcessorReason: serverCapabilities.videoProcessor.reason,
   audioProcessorAvailable: false,
   eligibility: {
    archive: canArchiveSelection,
    delete: canDeleteSelection,
    metadataEdit: canEditSelectedMetadata,
    sendTo: canSendSelectedAsset,
   },
  })
 }, [allAssets, selectedAssetIds, serverCapabilities.videoProcessor.available, serverCapabilities.videoProcessor.reason])
 const editableTextAsset = useMemo(() => {
  if (!selectedAsset || selectedAsset.kind !== "document") return null
  const hasTextContent = typeof selectedAsset.metadata?.textContent === "string"
  const textMime = typeof selectedAsset.mimeType === "string" && selectedAsset.mimeType.startsWith("text/")
  return hasTextContent || textMime ? selectedAsset : null
 }, [selectedAsset])
 const attentionReasons = useMemo(
  () => selectedAsset ? getVaultAttentionReasons(selectedAsset) : [],
  [selectedAsset, refreshTick],
 )
 const selectedAssetInspection = useMemo(
  () => selectedAsset ? inspectVaultAsset(selectedAsset) : null,
  [selectedAsset, refreshTick],
 )
 const selectedAssetRightsFindings = useMemo(
  () => selectedAsset ? evaluateVaultRights(selectedAsset) : [],
  [selectedAsset, refreshTick],
 )
 const selectedAssetOperations = useMemo(
  () => selectedAsset
   ? listVaultOperations().filter((operation) => (
    operation.inputAssetIds.includes(selectedAsset.id) || operation.outputAssetIds.includes(selectedAsset.id)
   )).slice(0, 5)
   : [],
  [selectedAsset, refreshTick],
 )
 const selectedCollectionMemberships = useMemo(
  () => selectedAsset
   ? manualCollections.filter((collection) => collection.assetIds.includes(selectedAsset.id))
   : [],
  [selectedAsset, manualCollections],
 )
 const rightsLicense = selectedAsset ? String(selectedAsset.metadata?.license || "") : ""
 const rightsSource = selectedAsset ? String(selectedAsset.metadata?.rightsSource || selectedAsset.metadata?.sourceAttribution || "") : ""
 const rightsExpiry = selectedAsset ? String(selectedAsset.metadata?.rightsExpiry || "") : ""
 const rightsRestrictions = selectedAsset ? String(selectedAsset.metadata?.rightsRestrictions || selectedAsset.metadata?.rights || "") : ""
 const comparePair = useMemo(
  () => resolveVaultComparePair({ selectedIds: selectedAssetIds, assets: allAssets }),
  [selectedAssetIds, allAssets],
 )
 const finderListRows = useMemo(() => visibleAssets.map((asset) => {
  const customValues = asset.metadata?.customFields
  const customFieldValues = customValues && typeof customValues === "object" && !Array.isArray(customValues)
   ? customValues as Record<string, unknown>
   : {}
  const schemaValues = Object.fromEntries(customFields.map((field) => {
   const value = customFieldValues[field.id]
   const display = value == null || value === ""
    ? "—"
    : typeof value === "boolean"
     ? (value ? "TRUE" : "FALSE")
     : String(value)
   return [`custom_${field.id}`, display]
  }))

  return {
   select: (
    <input
     type="checkbox"
     aria-label={`Select ${asset.name}`}
     checked={selectedAssetIds.includes(asset.id)}
     onChange={(event) => {
      const checked = event.target.checked
      setSelectedAssetIds((current) => checked
       ? Array.from(new Set([...current, asset.id]))
       : current.filter((id) => id !== asset.id))
      setSelectionAnchorId(asset.id)
     }}
    />
   ),
   preview: (
    <div className="h-10 w-16 overflow-hidden border-[2px] border-current">
     {asset.previewUrl || asset.url ? (
      <img src={asset.previewUrl || asset.url || undefined} alt="" className="h-full w-full object-cover" />
     ) : (
      <div className="flex h-full items-center justify-center">{assetIcon(asset)}</div>
     )}
    </div>
   ),
   name: <strong className="block max-w-[220px] truncate" title={asset.name}>{asset.name}</strong>,
   type: asset.kind.toUpperCase(),
   project: asset.projectName || "UNASSIGNED",
   source: asset.source.toUpperCase(),
   dimensions: typeof asset.metadata?.width === "number" && typeof asset.metadata?.height === "number"
    ? `${asset.metadata.width}×${asset.metadata.height}`
    : "—",
   duration: typeof asset.metadata?.durationSeconds === "number"
    ? `${Number(asset.metadata.durationSeconds).toFixed(1)}s`
    : "—",
   size: typeof asset.metadata?.byteSize === "number"
    ? formatVaultBytes(Number(asset.metadata.byteSize))
    : "—",
   lifecycle: String(asset.metadata?.lifecycle || "DRAFT"),
   updated: new Date(asset.updatedAt).toLocaleDateString(),
   ...schemaValues,
   assetId: asset.id,
  }
 }), [visibleAssets, selectedAssetIds, customFields])

 const finderListColumns = useMemo<SubToolboxDataTableColumn<(typeof finderListRows)[number]>[]>(() => [
  { key: "select", label: "" },
  { key: "preview", label: "PREVIEW" },
  { key: "name", label: "NAME" },
  { key: "type", label: "TYPE" },
  { key: "project", label: "PROJECT" },
  { key: "source", label: "SOURCE" },
  { key: "dimensions", label: "DIMENSIONS" },
  { key: "duration", label: "DURATION" },
  { key: "size", label: "SIZE" },
  { key: "lifecycle", label: "LIFECYCLE" },
  ...customFields.map((field) => ({
   key: `custom_${field.id}` as keyof (typeof finderListRows)[number],
   label: field.name.toUpperCase(),
  })),
  { key: "updated", label: "UPDATED" },
 ], [customFields])

 const selectedVersionStack = useMemo(
  () => selectedAsset ? getVaultAssetVersionStack(selectedAsset.id) : [],
  [selectedAsset, refreshTick],
 )
 const selectedVersionRecord = useMemo(
  () => selectedAsset
   ? selectedVersionStack.find((version) => version.assetId === selectedAsset.id) || null
   : null,
  [selectedAsset, selectedVersionStack],
 )
 const selectedLineage = useMemo(
  () => selectedAsset ? getAssetLineage(selectedAsset.id) : [],
  [selectedAsset, refreshTick],
 )
 const selectedUsage = useMemo(
  () => selectedAsset ? getVaultAssetUsage(selectedAsset.id) : [],
  [selectedAsset, refreshTick],
 )
 const selectedSimilarAssets = useMemo(
  () => selectedAsset ? findVaultSimilarAssets(selectedAsset, 8) : [],
  [selectedAsset, refreshTick],
 )
 const selectedProject = useMemo(
  () => selectedAsset?.projectId
   ? brain.projects.find((project) => project.id === selectedAsset.projectId) || null
   : null,
  [selectedAsset, brain.projects],
 )
 const selectedToolTargets = useMemo(
  () => selectedAsset ? getVaultAssetToolTargets(selectedAsset.kind) : [],
  [selectedAsset],
 )
 const selectedContentBuild = useMemo(
  () => selectedProject?.contentBuildId ? getContentBuild(selectedProject.contentBuildId) : null,
  [selectedProject],
 )
 const selectedYouTubeVideoId = useMemo(() => {
  if (!selectedAsset) return null
  const direct = resolveVaultTranscriptVideoId({
   asset: selectedAsset,
   contentBuildVideoId: selectedContentBuild?.youtube?.videoId || null,
  })
  if (direct) return direct
  for (const usage of selectedUsage) {
   const usageVideoId = getContentBuild(usage.contentBuildId)?.youtube?.videoId || null
   const resolved = resolveVaultTranscriptVideoId({
    asset: selectedAsset,
    contentBuildVideoId: usageVideoId,
   })
   if (resolved) return resolved
  }
  return null
 }, [selectedAsset, selectedContentBuild, selectedUsage])
 const activeCaptionAsset = useMemo(() => {
  if (!selectedAsset) return null
  if (selectedAsset.metadata?.captionFormat === "timed-lines") return selectedAsset
  if (selectedAsset.kind !== "video" && selectedAsset.kind !== "audio") return null
  return allAssets.find((asset) => (
   asset.metadata?.captionFormat === "timed-lines"
   && Array.isArray(asset.metadata?.parentAssetIds)
   && asset.metadata.parentAssetIds.includes(selectedAsset.id)
  )) || null
 }, [selectedAsset, allAssets])
 const captionSourceAsset = useMemo(() => {
  if (!selectedAsset) return null
  if (selectedAsset.kind === "video" || selectedAsset.kind === "audio") return selectedAsset
  if (selectedAsset.metadata?.captionFormat === "timed-lines" && Array.isArray(selectedAsset.metadata?.parentAssetIds)) {
   const parentId = selectedAsset.metadata.parentAssetIds.find((id): id is string => typeof id === "string")
   return parentId ? allAssets.find((asset) => asset.id === parentId) || null : null
  }
  return null
 }, [selectedAsset, allAssets])

 const tagOptions = useMemo(() => buildVaultTagOptions(allAssets), [allAssets])
 const availableTags = useMemo(() => {
  const labels = new Map<string, string>()
  for (const tag of CORE_TAGS) labels.set(normalizeVaultTag(tag), tag)
  for (const option of tagOptions) if (!labels.has(option.value)) labels.set(option.value, option.label)
  for (const tag of customTags) {
   const key = normalizeVaultTag(tag)
   if (key && !labels.has(key)) labels.set(key, tag)
  }
  const renamed = [...labels.entries()].map(([key, label]) => [key, tagRenames[key] || label] as const)
  const coreLabels = CORE_TAGS.map((tag) => tagRenames[normalizeVaultTag(tag)] || tag)
  const coreKeys = new Set(coreLabels.map(normalizeVaultTag))
  const extras = renamed.filter(([key]) => !coreKeys.has(normalizeVaultTag(tagRenames[key] || key))).map(([, label]) => label).sort((a, b) => a.localeCompare(b))
  return [...new Map([...coreLabels, ...extras].map((tag) => [normalizeVaultTag(tag), tag])).values()]
 }, [tagOptions, customTags, tagRenames])
 useEffect(() => {
  setAttentionNoteDraft(
   selectedAsset && typeof selectedAsset.metadata?.attentionNote === "string"
    ? selectedAsset.metadata.attentionNote
    : "",
  )
 }, [selectedAsset?.id])

 useEffect(() => {
  if (!editableTextAsset) return
  setTextEditorTitle(editableTextAsset.name)
  setTextEditorContent(String(editableTextAsset.metadata?.textContent || ""))
  setTextEditorFormat(editableTextAsset.metadata?.textFormat === "markdown" ? "markdown" : "plain")
 }, [editableTextAsset?.id])

 useEffect(() => {
  const stored = activeCaptionAsset?.metadata?.captionLines
  if (Array.isArray(stored) && stored.length) {
   setCaptionLines(stored.filter((line): line is VaultCaptionLine => (
    Boolean(line)
    && typeof line === "object"
    && typeof (line as VaultCaptionLine).id === "string"
    && typeof (line as VaultCaptionLine).startMs === "number"
    && typeof (line as VaultCaptionLine).endMs === "number"
    && typeof (line as VaultCaptionLine).text === "string"
   )).map((line) => ({ ...line })))
   return
  }
  if (captionSourceAsset) {
   setCaptionLines([{ id: crypto.randomUUID(), startMs: 0, endMs: 3000, text: "" }])
   return
  }
  setCaptionLines([])
 }, [activeCaptionAsset?.id, captionSourceAsset?.id])

 const createManualCollection = () => {
  const name = manualCollectionName.trim()
  if (!name) return
  const collection = createVaultCollection(name)
  if (selectedAssetIds.length) addAssetsToVaultCollection(collection.id, selectedAssetIds)
  setManualCollectionName("")
  setActiveCollectionId(collection.id)
  setTargetCollectionId(collection.id)
  setManualCollectionRefresh((value) => value + 1)
 }

 const addSelectionToCollection = () => {
  if (!targetCollectionId || !selectedAssetIds.length) return
  addAssetsToVaultCollection(targetCollectionId, selectedAssetIds)
  setManualCollectionRefresh((value) => value + 1)
 }

 const addSelectedAssetToCollection = () => {
  if (!selectedAsset || !targetCollectionId) return
  addAssetsToVaultCollection(targetCollectionId, [selectedAsset.id])
  setManualCollectionRefresh((value) => value + 1)
 }

 const removeSelectedAssetFromCollection = (collectionId: string) => {
  if (!selectedAsset) return
  removeAssetFromVaultCollection(collectionId, selectedAsset.id)
  setManualCollectionRefresh((value) => value + 1)
 }

 const removeSelectedAssetFromActiveCollection = () => {
  if (!activeCollectionId || !selectedAsset) return
  removeAssetFromVaultCollection(activeCollectionId, selectedAsset.id)
  setManualCollectionRefresh((value) => value + 1)
 }

 const renameManualCollection = (id: string, nextName: string) => {
  const updated = renameVaultCollection(id, nextName)
  if (!updated) return
  setManualCollectionRefresh((value) => value + 1)
 }

 const createBrandKitFromSelection = () => {
  const kit = createVaultBrandKit(selectedAssetIds)
  setActiveCollectionId(kit.id)
  setTargetCollectionId(kit.id)
  setManualCollectionRefresh((value) => value + 1)
 }

 const makeBrandKit = (id: string) => {
  setVaultCollectionRole(id, "brand-kit")
  setManualCollectionRefresh((value) => value + 1)
 }

 const addSelectionToBrandKit = () => {
  if (!brandKit || !selectedAssetIds.length) return
  addAssetsToVaultCollection(brandKit.id, selectedAssetIds)
  setManualCollectionRefresh((value) => value + 1)
 }

 const removeManualCollection = (id: string) => {
  deleteVaultCollection(id)
  if (activeCollectionId === id) setActiveCollectionId(null)
  setSelectedGroupIds((current) => current.filter((groupId) => groupId !== id))
  if (targetCollectionId === id) setTargetCollectionId("")
  setManualCollectionRefresh((value) => value + 1)
 }

 const saveSmartCollection = () => {
  const name = smartCollectionName.trim()
  if (!name) return
  createVaultSmartCollection({
   name,
   query,
   tags: selectedTags.filter((tag) => tag !== "__untagged__"),
   kind: filterKind,
   source,
   lifecycle: filterLifecycle,
   orientation: filterOrientation,
   updatedFrom: filterUpdatedFrom,
   updatedTo: filterUpdatedTo,
   mimeType: filterMimeType,
   minWidth: filterMinWidth,
   minHeight: filterMinHeight,
   minDuration: filterMinDuration,
   maxDuration: filterMaxDuration,
   minBytesMb: filterMinBytesMb,
   maxBytesMb: filterMaxBytesMb,
  })
  setSmartCollectionName("")
  setCollectionRefresh((value) => value + 1)
 }

 const applySmartCollection = (collection: VaultSmartCollection) => {
  setQuery(collection.query)
  setSelectedTags(collection.tags.map(normalizeVaultTag))
  setFilterKind(collection.kind)
  setSource(collection.source)
  setFilterLifecycle(collection.lifecycle)
  setFilterOrientation(collection.orientation)
  setFilterUpdatedFrom(collection.updatedFrom)
  setFilterUpdatedTo(collection.updatedTo)
  setFilterMimeType(collection.mimeType)
  setFilterMinWidth(collection.minWidth)
  setFilterMinHeight(collection.minHeight)
  setFilterMinDuration(collection.minDuration)
  setFilterMaxDuration(collection.maxDuration)
  setFilterMinBytesMb(collection.minBytesMb)
  setFilterMaxBytesMb(collection.maxBytesMb)
 }

 const removeSmartCollection = (id: string) => {
  deleteVaultSmartCollection(id)
  setCollectionRefresh((value) => value + 1)
 }

 const persistTagRegistry = (nextTags: string[], nextRenames: Record<string, string> = tagRenames) => {
  const normalized = Array.from(new Map(nextTags.map((tag) => [normalizeVaultTag(tag), tag.trim()])).values()).filter(Boolean)
  const workspace = readVaultWorkspaceState()
  writeVaultWorkspaceState({ ...workspace, customTags: normalized, tagRenames: nextRenames })
  setCustomTags(normalized)
  setTagRenames(nextRenames)
 }

 const commitTagDraft = () => {
  const next = tagDraft.trim().replace(/\\s+/g, " ")
  if (!next) return
  const customTags = [...(readVaultWorkspaceState().customTags || [])]
  if (editingTagKey) {
   const previous = availableTags.find((tag) => normalizeVaultTag(tag) === editingTagKey)
   if (!previous || normalizeVaultTag(previous) === normalizeVaultTag(next)) {
    setEditingTagKey(null)
    setTagDraft("")
    setTagEditMode(false)
    return
   }
   for (const asset of allAssets) {
    if (!(asset.tags || []).some((tag) => normalizeVaultTag(tag) === editingTagKey)) continue
    updateVaultAsset(asset.id, { tags: (asset.tags || []).map((tag) => normalizeVaultTag(tag) === editingTagKey ? next : tag) })
   }
   const isCoreTag = CORE_TAGS.some((tag) => normalizeVaultTag(tag) === editingTagKey)
   const renamedKeys = Object.fromEntries(Object.entries(tagRenames).map(([key, value]) => [key, normalizeVaultTag(value) === editingTagKey ? next : value]))
   if (!Object.values(renamedKeys).some((value) => normalizeVaultTag(value) === normalizeVaultTag(next)) && isCoreTag) renamedKeys[editingTagKey] = next
   const nextCustomTags = customTags.filter((tag) => normalizeVaultTag(tag) !== editingTagKey)
   persistTagRegistry(isCoreTag ? nextCustomTags : [...nextCustomTags, next], renamedKeys)
   setSelectedTags((current) => current.map((tag) => tag === editingTagKey ? normalizeVaultTag(next) : tag))
   setEditingTagKey(null)
   setTagDraft("")
   setTagEditMode(false)
   setRefreshTick((value) => value + 1)
   return
  }
  if (availableTags.some((tag) => normalizeVaultTag(tag) === normalizeVaultTag(next))) return
  persistTagRegistry([...customTags, next])
  setTagDraft("")
  setRefreshTick((value) => value + 1)
 }

 const applySelectedTagsToAssets = () => {
  if (!selectedTags.length || !selectedAssetIds.length) return
  const selectedKeys = new Set(selectedTags.map(normalizeVaultTag))
  for (const assetId of selectedAssetIds) {
   const asset = allAssets.find((candidate) => candidate.id === assetId)
   if (!asset) continue
   const existing = asset.tags || []
   const additions = availableTags.filter((tag) => selectedKeys.has(normalizeVaultTag(tag)))
   updateVaultAsset(assetId, { tags: Array.from(new Map([...existing, ...additions].map((tag) => [normalizeVaultTag(tag), tag])).values()) })
  }
  setRefreshTick((value) => value + 1)
 }

 const applyTagToSelection = (tag: string) => {
  if (!tag || !selectedAssetIds.length) return
  for (const assetId of selectedAssetIds) {
   const asset = allAssets.find((candidate) => candidate.id === assetId)
   if (!asset) continue
   updateVaultAsset(assetId, {
    tags: Array.from(new Set([...(asset.tags || []), tag])),
   })
  }
  setRefreshTick((value) => value + 1)
 }

 useEffect(() => {
  const handleKeyDown = (event: KeyboardEvent) => {
   const target = event.target as HTMLElement | null
   const isTyping = target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.isContentEditable
   const tagIndex = resolveVaultTagHotkey({
    key: event.key,
    metaKey: event.metaKey,
    ctrlKey: event.ctrlKey,
   })
   if (!isTyping && tagIndex != null && selectedAssetIds.length) {
    const tag = availableTags[tagIndex]
    if (tag) {
     event.preventDefault()
     applyTagToSelection(tag)
    }
    return
   }

   const command = resolveVaultKeyboardCommand({
    key: event.key,
    metaKey: event.metaKey,
    ctrlKey: event.ctrlKey,
   })
   if (!command) return
   if (isTyping && command !== "focus-search" && command !== "close-transient") return

   if (command === "focus-search") {
    event.preventDefault()
    searchInputRef.current?.focus()
    return
   }
   if (command === "project-selection" && selectedAssetIds.length) {
    event.preventDefault()
    // The project input only renders inside Group Builder; open it first.
    setAssetOperationsMode("groups")
    window.requestAnimationFrame(() => selectionProjectInputRef.current?.focus())
    return
   }
   if (command === "toggle-quick-look" && selectedAsset) {
    event.preventDefault()
    setQuickLookOpen((open) => !open)
    return
   }
   if (command === "toggle-mute" && selectedAsset && (selectedAsset.kind === "video" || selectedAsset.kind === "audio")) {
    event.preventDefault()
    setQuickLookMuted((muted) => !muted)
    return
   }
   if (command === "focus-inspector" && selectedAsset) {
    event.preventDefault()
    inspectorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    inspectorRef.current?.focus({ preventScroll: true })
    return
   }
   if (command === "close-transient") {
    // Close the top-most transient surface first: dialog, then sheets, then Quick Look.
    if (workspaceSettingsOpen) { setWorkspaceSettingsOpen(false); return }
    if (libraryFiltersOpen) { setLibraryFiltersOpen(false); return }
    if (libraryNavigationOpen) { setLibraryNavigationOpen(false); return }
    setQuickLookOpen(false)
   }
  }
  window.addEventListener("keydown", handleKeyDown)
  return () => window.removeEventListener("keydown", handleKeyDown)
 }, [selectedAsset, selectedAssetIds, availableTags, allAssets, workspaceSettingsOpen, libraryFiltersOpen, libraryNavigationOpen])

 const createImportedRecords = (items: PendingVaultImport[], mode: "direct" | "staged") => {
  if (!items.length) return []
  const created = createImportedVaultAssets(items.map((item) => ({
   name: item.name,
   kind: item.kind,
   source: "imported" as const,
   projectId: typeof item.metadata.projectId === "string" && brain.projects.some((project) => project.id === item.metadata.projectId) ? item.metadata.projectId : null,
   projectName: brain.projects.find((project) => project.id === item.metadata.projectId)?.name || null,
   toolId: "creator-vault-os",
   generationId: null,
   driveFileId: null,
   folderId: null,
   url: null,
   previewUrl: item.previewUrl,
   mimeType: item.mimeType,
   tags: item.tags,
   metadata: {
    ...item.metadata,
    byteSize: item.size,
    ingestSource: "vault-import-station",
    importMode: mode,
   },
  })))
  const groupAssignments = new Map<string, string[]>()
  items.forEach((item, index) => {
   for (const groupId of item.groupIds || []) {
    const ids = groupAssignments.get(groupId) || []
    ids.push(created[index].id)
    groupAssignments.set(groupId, ids)
   }
  })
  assignVaultAssetsToGroups([...groupAssignments].map(([groupId, assetIds]) => ({ groupId, assetIds })))
  if (groupAssignments.size) setManualCollectionRefresh((value) => value + 1)
  return created
 }

 const createImportedRecord = (item: PendingVaultImport, mode: "direct" | "staged") =>
  createImportedRecords([item], mode)[0]

 const stageFiles = async (
  files: FileList | null,
  forcedTags: string[] = [],
  overrides: { tags?: string[]; groupIds?: string[]; projectId?: string | null; projectName?: string | null } = {},
 ) => {
  if (!files?.length) return
  const filesToStage = Array.from(files)
  const initialTags = Array.from(new Set([...(overrides.tags ?? importTags), ...forcedTags]))
  const groupsForStage = overrides.groupIds ?? importGroupIds
  const projectForStageId = overrides.projectId ?? (importProjectId || null)
  const projectForStage = overrides.projectName ?? brain.projects.find((project) => project.id === projectForStageId)?.name ?? null
  setImportSummary(null)
  const prepared = await Promise.all(filesToStage.map(async (file) => {
   const detectedKind = await inferVaultAssetKindFromFile(file)
   const task = createVaultTask({
    type: "ingest-preflight",
    label: `Preflight · ${file.name}`,
    assetName: file.name,
    detail: "Queued for metadata, hash and preview extraction.",
   })
   setTaskRefresh((value) => value + 1)
   updateVaultTask(task.id, {
    status: "processing",
    progress: 20,
    detail: "Reading browser file metadata.",
   })
   setTaskRefresh((value) => value + 1)

   try {
    const exifTask = /^image\/(jpeg|jpg)$/i.test(file.type) || /\.jpe?g$/i.test(file.name)
     ? createVaultTask({
      type: "metadata",
      label: `EXIF · ${file.name}`,
      assetName: file.name,
      detail: "Queued for factual JPEG EXIF extraction.",
     })
     : null
    if (exifTask) {
     updateVaultTask(exifTask.id, {
      status: "processing",
      progress: 20,
      detail: "Reading EXIF metadata.",
     })
     setTaskRefresh((value) => value + 1)
    }

    const [metadata, contentHash, imagePreviewUrl, videoPreviewUrl, exif, perceptualHash, imagePalette] = await Promise.all([
     extractVaultFileMetadata(file),
     computeVaultFileHash(file),
     extractVaultImagePreview(file),
     extractVaultVideoThumbnail(file),
     extractVaultExifMetadata(file),
     computeVaultImagePerceptualHash(file),
     computeVaultImagePalette(file),
    ])
    const previewUrl = imagePreviewUrl || videoPreviewUrl

    if (exifTask) {
     updateVaultTask(exifTask.id, {
      status: "completed",
      progress: 100,
      detail: Object.keys(exif).length ? "EXIF metadata extracted." : "No EXIF metadata found.",
     })
     setTaskRefresh((value) => value + 1)
    }
    const duplicate = contentHash ? findVaultDuplicateByHash(contentHash) : null
    updateVaultTask(task.id, {
     status: "completed",
     progress: 100,
     detail: duplicate
      ? `Exact duplicate found: ${duplicate.name}`
      : "Metadata, content hash and preview are ready.",
    })
    setTaskRefresh((value) => value + 1)
    const pendingItem = createPendingVaultImport(
     file,
     initialTags,
     crypto.randomUUID(),
     {
      ...metadata,
      projectId: projectForStageId,
      projectName: projectForStage,
      contentHash,
      exifMake: exif.make || null,
      exifModel: exif.model || null,
      exifOrientation: exif.orientation || null,
      exifDateTime: exif.dateTime || null,
      exifDateTimeOriginal: exif.dateTimeOriginal || null,
      exifImageWidth: exif.imageWidth || exif.pixelWidth || null,
      exifImageHeight: exif.imageHeight || exif.pixelHeight || null,
      duplicateAssetId: duplicate?.id || null,
      duplicateAssetName: duplicate?.name || null,
     },
     previewUrl,
     detectedKind,
    )
    return { ...pendingItem, groupIds: [...groupsForStage] }
   } catch (error) {
    updateVaultTask(task.id, {
     status: "failed",
     progress: 100,
     detail: error instanceof Error ? error.message : "Preflight failed.",
    })
    setTaskRefresh((value) => value + 1)
    const errorMessage = error instanceof Error ? error.message : "Preflight failed."
    return { ...createPendingVaultImport(file, initialTags, crypto.randomUUID(), { projectId: projectForStageId, projectName: projectForStage, preflightError: errorMessage }, null, detectedKind), groupIds: [...groupsForStage] }
   }
  }))
  prepared.forEach((item, index) => pendingSourceFilesRef.current.set(item.id, filesToStage[index]))
  if (skipReview) {
   const duplicates = prepared.filter((item) => item.metadata.duplicateAssetId)
   const failed = prepared.filter((item) => item.metadata.preflightError)
   const unique = prepared.filter((item) => !item.metadata.duplicateAssetId && !item.metadata.preflightError)
   createImportedRecords(unique, "direct")
   unique.forEach((item) => pendingSourceFilesRef.current.delete(item.id))
   const held = [...duplicates, ...failed]
   if (held.length) setPending((current) => [...current, ...held])
   setImportSummary(`${unique.length} imported · ${duplicates.length} duplicates to review · ${failed.length} failed`)
   setRefreshTick((value) => value + 1)
   return
  }
  setPending((current) => [...current, ...prepared])
 }

 const toggleImportTag = (tag: string) => {
  if (!tag.trim()) return
  const key = normalizeVaultTag(tag)
  setImportTags((current) => current.some((value) => normalizeVaultTag(value) === key)
   ? current.filter((value) => normalizeVaultTag(value) !== key)
   : [...current, tag])
 }

 const ingestOne = (item: PendingVaultImport) => {
  if (item.metadata.duplicateAssetId || item.metadata.preflightError) return
  createImportedRecord(item, "staged")
  pendingSourceFilesRef.current.delete(item.id)
  setPending((current) => current.filter((candidate) => candidate.id !== item.id))
  setPendingSelectedIds((current) => current.filter((value) => value !== item.id))
  setRefreshTick((value) => value + 1)
 }

 const resolvePendingDuplicate = (item: PendingVaultImport) => {
  const duplicateId = typeof item.metadata.duplicateAssetId === "string"
   ? item.metadata.duplicateAssetId
   : ""
  if (!duplicateId) return
  const existing = allAssets.find((asset) => asset.id === duplicateId)
  if (!existing) return
  pendingSourceFilesRef.current.delete(item.id)
  setPending((current) => current.filter((candidate) => candidate.id !== item.id))
  setPendingSelectedIds((current) => current.filter((value) => value !== item.id))
  setSelectedAssetIds([duplicateId])
  setSelectionAnchorId(duplicateId)
  setRefreshTick((value) => value + 1)
 }

 const applyBatchTag = () => {
  const tag = batchTag.trim()
  if (!tag || !selectedAssetIds.length) return
  selectedAssetIds.forEach((assetId) => {
   const asset = allAssets.find((candidate) => candidate.id === assetId)
   if (!asset) return
   updateVaultAsset(asset.id, {
    tags: Array.from(new Set([...(asset.tags || []), tag])),
   })
  })
  setBatchTag("")
  setRefreshTick((value) => value + 1)
 }

 const applyBatchPrefix = () => {
  const prefix = batchPrefix.trim()
  if (!prefix || !selectedAssetIds.length) return
  selectedAssetIds.forEach((assetId) => {
   const asset = allAssets.find((candidate) => candidate.id === assetId)
   if (!asset) return
   updateVaultAsset(asset.id, { name: `${prefix}${asset.name}` })
  })
  setBatchPrefix("")
  setRefreshTick((value) => value + 1)
 }

 const renameActiveCollection = () => {
  if (!activeCollectionId || !collectionRename.trim()) return
  renameManualCollection(activeCollectionId, collectionRename.trim())
  setCollectionRename("")
 }

 const openSelectedQuickLook = () => {
  if (!selectedAsset) return
  // quickLookCurrent is the media playhead in seconds, not a list index.
  setQuickLookCurrent(0)
  setQuickLookPlaying(false)
  setQuickLookOpen(true)
  inspectorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
 }

 const openSelectedInspector = () => {
  if (!selectedAsset) return
  inspectorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  inspectorRef.current?.focus({ preventScroll: true })
 }

 const copySelectedAssetId = () => {
  if (!selectedAsset || typeof navigator === "undefined" || !navigator.clipboard) return
  void navigator.clipboard.writeText(selectedAsset.id)
 }

 const isModuleVisible = (id: VaultWorkspaceModuleId) => visibleModules.includes(id)

 const revealAndOpenModule = (id: VaultWorkspaceModuleId, node: HTMLElement | null) => {
  setVisibleModules((current) => revealVaultWorkspaceModule(current, id))
  // Let React commit the visibility change before scrolling to the contextual tool.
  window.setTimeout(() => scrollToVaultSurface(node), 0)
 }

 const toggleModuleVisibility = (id: VaultWorkspaceModuleId) => {
  setVisibleModules((current) => current.includes(id)
   ? current.filter((item) => item !== id)
   : [...current, id])
 }

 const moveModule = (id: VaultWorkspaceModuleId, direction: -1 | 1) => {
  setModuleOrder((current) => {
   const normalized = [...current, ...DEFAULT_VAULT_MODULE_ORDER.filter((item) => !current.includes(item))]
   const index = normalized.indexOf(id)
   const target = index + direction
   if (index < 0 || target < 0 || target >= normalized.length) return normalized
   const next = [...normalized]
   const [item] = next.splice(index, 1)
   next.splice(target, 0, item)
   return next
  })
 }

 const moduleStyle = (id: VaultWorkspaceModuleId): React.CSSProperties => ({
  // Modules added after a workspace was saved are absent from moduleOrder.
  // indexOf() would return -1 and float them above the Asset Library, so
  // place them after the saved order in their default sequence instead.
  order: moduleOrder.includes(id)
   ? moduleOrder.indexOf(id)
   : moduleOrder.length + DEFAULT_VAULT_MODULE_ORDER.indexOf(id),
  display: id === "workspace-notes" || !isModuleVisible(id) ? "none" : undefined,
 })

 const sendSelectedAssetToTool = (targetToolId: string) => {
  if (!selectedAsset) return
  const result = createVaultAssetHandoff({
   asset: selectedAsset,
   targetToolId,
   contentBuildId: selectedProject?.contentBuildId || null,
   projectId: selectedProject?.id || selectedAsset.projectId || null,
   channelId: channelIdentity.channelId || null,
  })
  navigate(result.route)
 }

 const resolveAssetYouTubeVideoId = (asset: VaultAsset): string | null => {
  const usage = getVaultAssetUsage(asset.id)
  for (const item of usage) {
   const contentBuildVideoId = getContentBuild(item.contentBuildId)?.youtube?.videoId || null
   const videoId = resolveVaultTranscriptVideoId({ asset, contentBuildVideoId })
   if (videoId) return videoId
  }
  return resolveVaultTranscriptVideoId({ asset })
 }

 const acquireTranscriptForAsset = async (asset: VaultAsset, taskId?: string | null) => {
  const videoId = resolveAssetYouTubeVideoId(asset)
  if (!videoId && !serverCapabilities.transcription.available) return
  /* YouTube captions first when the asset has a video identity; otherwise RH-C050 local-file STT. */
  const result = videoId
   ? await runVaultTranscriptTask({ asset, videoId, taskId: taskId || null })
   : await runVaultLocalTranscriptTask({ asset, taskId: taskId || null })
  setTaskRefresh((value) => value + 1)
  setRefreshTick((value) => value + 1)
  if (result.asset) setSelectedAssetIds([result.asset.id])
 }

 const generateProxyForAsset = async (asset: VaultAsset, taskId?: string | null) => {
  if (!serverCapabilities.videoProcessor.available) return
  const pending = runVaultProxyDerivativeTask({ asset, taskId: taskId || null })
  setTaskRefresh((value) => value + 1)
  const result = await pending
  setTaskRefresh((value) => value + 1)
  setRefreshTick((value) => value + 1)
  if (result.asset) setSelectedAssetIds([result.asset.id])
 }

 const retryTask = async (taskId: string) => {
  const existing = getVaultTask(taskId)
  if (!existing) return
  if (existing.type === "proxy" && existing.targetAssetId) {
   const asset = allAssets.find((candidate) => candidate.id === existing.targetAssetId)
   if (!asset || !serverCapabilities.videoProcessor.available) return
   if (!retryVaultTask(taskId)) return
   setTaskRefresh((value) => value + 1)
   await generateProxyForAsset(asset, taskId)
   return
  }
  if (existing.type === "transcript" && existing.targetAssetId) {
   const asset = allAssets.find((candidate) => candidate.id === existing.targetAssetId)
   if (!asset) return
   const videoId = resolveAssetYouTubeVideoId(asset)
   if (!videoId && !serverCapabilities.transcription.available) return
   const retried = retryVaultTask(taskId)
   if (!retried) return
   setTaskRefresh((value) => value + 1)
   await acquireTranscriptForAsset(asset, taskId)
   return
  }
  const task = retryVaultTask(taskId)
  if (!task) return
  setTaskRefresh((value) => value + 1)
 }

 const patchCaptionLine = (id: string, patch: Partial<VaultCaptionLine>) => {
  setCaptionLines((current) => current.map((line) => line.id === id ? { ...line, ...patch, id } : line))
 }

 const addCaptionLine = () => {
  const previous = captionLines[captionLines.length - 1]
  const startMs = previous ? previous.endMs : 0
  setCaptionLines((current) => [...current, {
   id: crypto.randomUUID(),
   startMs,
   endMs: startMs + 3000,
   text: "",
  }])
 }

 const removeCaptionLine = (id: string) => {
  setCaptionLines((current) => current.filter((line) => line.id !== id))
 }

 const saveCaptionArtifact = () => {
  if (!captionSourceAsset || !captionLines.length) return
  if (activeCaptionAsset) {
   updateVaultAsset(activeCaptionAsset.id, {
    metadata: {
     ...(activeCaptionAsset.metadata || {}),
     captionFormat: "timed-lines",
     captionLines: captionLines.map((line) => ({ ...line })),
     transcriptText: captionLines.map((line) => line.text.trim()).filter(Boolean).join("\n"),
    },
   })
  } else {
   createCaptionAsset(captionSourceAsset, captionLines)
  }
  setRefreshTick((value) => value + 1)
 }

 const downloadCaptionText = (format: "srt" | "vtt") => {
  if (!captionLines.length) return
  const content = format === "srt" ? captionLinesToSrt(captionLines) : captionLinesToVtt(captionLines)
  const blob = new Blob([content], { type: format === "srt" ? "application/x-subrip" : "text/vtt" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  const baseName = (captionSourceAsset?.name || selectedAsset?.name || "captions").replace(/\.[^.]+$/, "")
  link.href = url
  link.download = `${baseName}.${format}`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
 }

 const createScriptFromTranscript = () => {
  const source = activeCaptionAsset || captionSourceAsset
  if (!source || !captionLines.length) return
  const script = transcriptToScriptAsset(source, captionLines)
  setRefreshTick((value) => value + 1)
  setSelectedAssetIds([script.id])
 }

 const createCustomField = () => {
  if (!customFieldName.trim()) return
  createVaultCustomField({ name: customFieldName, type: customFieldType })
  setCustomFieldName("")
  setCustomFieldRefresh((value) => value + 1)
 }

 const removeCustomField = (fieldId: string) => {
  deleteVaultCustomField(fieldId)
  setCustomFieldRefresh((value) => value + 1)
  setRefreshTick((value) => value + 1)
 }

 const updateCustomFieldValue = (
  asset: VaultAsset,
  fieldId: string,
  type: VaultCustomFieldType,
  rawValue: string | boolean,
 ) => {
  const value = type === "number"
   ? (rawValue === "" ? null : Number(rawValue))
   : type === "boolean"
    ? Boolean(rawValue)
    : rawValue
  setVaultCustomFieldValue(asset.id, fieldId, value)
  setRefreshTick((current) => current + 1)
 }

 const updateAssetRights = (
  asset: VaultAsset,
  patch: {
   license?: string
   rightsSource?: string
   rightsExpiry?: string
   rightsRestrictions?: string
  },
 ) => {
  const metadata = { ...(asset.metadata || {}) }
  for (const [key, value] of Object.entries(patch)) {
   const trimmed = String(value || "").trim()
   if (trimmed) metadata[key] = trimmed
   else delete metadata[key]
  }
  updateVaultAsset(asset.id, { metadata })
  setRefreshTick((value) => value + 1)
 }

 const flagSelectedAssetForReview = () => {
  if (!selectedAsset) return
  setVaultAssetAttention(selectedAsset.id, true, attentionNoteDraft)
  setRefreshTick((value) => value + 1)
 }

 const clearSelectedAssetReviewFlag = () => {
  if (!selectedAsset) return
  setVaultAssetAttention(selectedAsset.id, false)
  setAttentionNoteDraft("")
  setRefreshTick((value) => value + 1)
 }

 const updateAssetTitle = (asset: VaultAsset, nextName: string) => {
  const name = nextName.trim()
  if (!name || name === asset.name) return
  updateVaultAsset(asset.id, { name })
  setRefreshTick((value) => value + 1)
 }



 const updateAssetLifecycle = (asset: VaultAsset, lifecycle: VaultAssetLifecycle) => {
  setVaultAssetLifecycle(asset.id, lifecycle)
  setRefreshTick((value) => value + 1)
 }

 const toggleAssetProtection = (asset: VaultAsset) => {
  const lifecycle = String(asset.metadata?.lifecycle || "").toUpperCase()
  const isProtected = asset.metadata?.protected === true || (lifecycle === "GOLDEN" && asset.metadata?.protected !== false)
  setVaultAssetProtection(asset.id, !isProtected)
  setRefreshTick((value) => value + 1)
 }

 const assignAssetToProject = (asset: VaultAsset, projectId: string) => {
  if (!projectId) {
   updateVaultAsset(asset.id, { projectId: null, projectName: null })
   setRefreshTick((value) => value + 1)
   return
  }
  const project = brain.projects.find((candidate) => candidate.id === projectId)
  if (!project) return
  const identity = attachVaultAssetIdsToProject({
   project,
   assetIds: [asset.id],
   channelId: channelIdentity.channelId || null,
  })
  if (identity.project.contentBuildId !== project.contentBuildId) {
   updateProject(project.id, { contentBuildId: identity.project.contentBuildId })
  }
  updateVaultAsset(asset.id, {
   projectId: project.id,
   projectName: project.name,
  })
  setRefreshTick((value) => value + 1)
 }

 const suggestTagsForAsset = async (asset: VaultAsset) => {
  setTagSuggestion({ assetId: asset.id, proposal: null, description: "", status: "loading", message: "Requesting tag suggestions…" })
  try {
   const response = await requestVaultTagSuggestions(asset)
   const proposal = proposeVaultMetadataSuggestions(asset, {
    tags: response.tags.filter((tag) => !(asset.tags || []).includes(tag)),
    metadata: response.description ? { aiDescription: response.description, aiDescriptionSource: response.source } : {},
   })
   setTagSuggestion({
    assetId: asset.id,
    proposal,
    description: response.description,
    status: "ready",
    message: proposal.tags.length ? "Review the proposal. Nothing is applied until you accept it." : "No new tags were suggested for this asset.",
   })
  } catch (error) {
   setTagSuggestion({ assetId: asset.id, proposal: null, description: "", status: "error", message: error instanceof Error ? error.message : "Tag suggestion failed." })
  }
 }

 const acceptTagSuggestion = (asset: VaultAsset) => {
  if (!tagSuggestion?.proposal || tagSuggestion.assetId !== asset.id) return
  const result = acceptVaultMetadataSuggestions(asset, tagSuggestion.proposal)
  if (!result.accepted) {
   setTagSuggestion({ ...tagSuggestion, status: "error", message: result.reason || "The suggestion could not be applied." })
   return
  }
  updateVaultAsset(asset.id, {
   tags: result.asset.tags,
   metadata: { ...(result.asset.metadata || {}), aiSuggestionAcceptedAt: Date.now() },
  })
  setTagSuggestion(null)
  setRefreshTick((value) => value + 1)
 }

 const toggleAssetFavorite = (asset: VaultAsset) => {
  setVaultAssetState(asset.id, { favorite: asset.metadata?.favorite !== true })
  setRefreshTick((value) => value + 1)
 }

 const archiveAsset = (asset: VaultAsset) => {
  const updated = setVaultAssetState(asset.id, { archived: true, trashed: false })
  if (!updated) return
  setSelectedAssetIds((current) => current.filter((id) => id !== asset.id))
  setRefreshTick((value) => value + 1)
 }

 const trashAsset = (asset: VaultAsset) => {
  const updated = setVaultAssetState(asset.id, { trashed: true, archived: false })
  if (!updated) return
  setSelectedAssetIds((current) => current.filter((id) => id !== asset.id))
  setRefreshTick((value) => value + 1)
 }

 const restoreAsset = (asset: VaultAsset) => {
  setVaultAssetState(asset.id, { archived: false, trashed: false })
  setRefreshTick((value) => value + 1)
 }

 const permanentlyDeleteAsset = (asset: VaultAsset) => {
  const accepted = typeof window === "undefined"
   ? false
   : window.confirm(`Permanently delete "${asset.name}"? This cannot be undone.`)
  if (!accepted) return
  if (!deleteVaultAsset(asset.id)) return
  setSelectedAssetIds((current) => current.filter((id) => id !== asset.id))
  setRefreshTick((value) => value + 1)
 }

 const replaceAssetPreview = async (asset: VaultAsset, file: File | null) => {
  if (!file) return
  const previewUrl = await extractVaultImagePreview(file)
  if (!previewUrl) return
  updateVaultAsset(asset.id, { previewUrl })
  setRefreshTick((value) => value + 1)
 }

 const updateAssetNotes = (asset: VaultAsset, notes: string) => {
  if (String(asset.metadata?.notes || "") === notes) return
  updateVaultAsset(asset.id, {
   metadata: {
    ...(asset.metadata || {}),
    notes,
   },
  })
  setRefreshTick((value) => value + 1)
 }

 const addChecklistItem = () => {
  const text = checklistText.trim()
  if (!text) return
  createVaultChecklistItem(text)
  setChecklistText("")
  setChecklistRefresh((value) => value + 1)
 }

 const toggleChecklistItem = (id: string) => {
  toggleVaultChecklistItem(id)
  setChecklistRefresh((value) => value + 1)
 }

 const removeChecklistItem = (id: string) => {
  deleteVaultChecklistItem(id)
  setChecklistRefresh((value) => value + 1)
 }

 const saveScratchpad = () => {
  if (!scratchpadTitle.trim() && !scratchpadContent.trim()) return
  createVaultScratchpad({
   title: scratchpadTitle,
   content: scratchpadContent,
  })
  setScratchpadTitle("")
  setScratchpadContent("")
  setScratchpadRefresh((value) => value + 1)
 }

 const removeScratchpad = (id: string) => {
  deleteVaultScratchpad(id)
  setScratchpadRefresh((value) => value + 1)
 }

 const exportVaultWorkspaceNotes = () => {
  const payload = {
   exportedAt: new Date().toISOString(),
   scratchpads: listVaultScratchpads(),
   checklistItems: listVaultChecklistItems(),
  }
  downloadVaultText(
   JSON.stringify(payload, null, 2),
   `viewtube-vault-workspace-notes-${new Date().toISOString().slice(0, 10)}.json`,
   "application/json",
  )
 }

 const exportWorkspaceNotes = () => {
  const date = new Date().toISOString().slice(0, 10)
  downloadVaultText(
   serializeVaultScratchpadExport({ scratchpads, checklistItems }),
   `viewtube-vault-notes-${date}.json`,
   "application/json",
  )
 }


 const downloadVaultText = (content: string, fileName: string, mimeType: string) => {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
 }

 const exportVaultMetadata = (assets: VaultAsset[], format: "json" | "csv") => {
  if (!assets.length) return
  const date = new Date().toISOString().slice(0, 10)
  if (format === "json") {
   downloadVaultText(
    serializeVaultAssetsJson(assets),
    `viewtube-vault-metadata-${date}.json`,
    "application/json",
   )
   return
  }
  downloadVaultText(
   serializeVaultAssetsCsv(assets),
   `viewtube-vault-metadata-${date}.csv`,
   "text/csv;charset=utf-8",
  )
 }

 const exportSelectionManifest = () => {
  const selected = allAssets.filter((asset) => selectedAssetIds.includes(asset.id))
  if (!selected.length) return
  const manifest = createVaultSelectionManifest({
   assets: selected,
   usageByAssetId: Object.fromEntries(
    selected.map((asset) => [asset.id, getVaultAssetUsage(asset.id)]),
   ),
  })
  const blob = new Blob([serializeVaultSelectionManifest(manifest)], {
   type: "application/json",
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = `viewtube-vault-selection-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
 }

 const toggleFavoriteSelection = () => {
  if (!selectedAssetIds.length) return
  const selected = allAssets.filter((asset) => selectedAssetIds.includes(asset.id))
  const shouldFavorite = selected.some((asset) => asset.metadata?.favorite !== true)
  selected.forEach((asset) => setVaultAssetState(asset.id, { favorite: shouldFavorite }))
  setRefreshTick((value) => value + 1)
 }

 const archiveSelection = () => {
  selectedAssetIds.forEach((id) => setVaultAssetState(id, { archived: true, trashed: false }))
  setSelectedAssetIds([])
  setRefreshTick((value) => value + 1)
 }

 const permanentlyDeleteSelection = () => {
  const deletable = allAssets.filter((asset) => selectedAssetIds.includes(asset.id) && canMutateVaultAsset(asset, "permanent-delete"))
  if (!deletable.length || typeof window === "undefined") return
  const accepted = window.confirm(`Permanently delete ${deletable.length} asset${deletable.length === 1 ? "" : "s"}? This cannot be undone.`)
  if (!accepted) return
  const deleted = new Set(deletable.filter((asset) => deleteVaultAsset(asset.id)).map((asset) => asset.id))
  setSelectedAssetIds((current) => current.filter((id) => !deleted.has(id)))
  setRefreshTick((value) => value + 1)
 }

 const scrollToVaultSurface = (node: HTMLElement | null) => {
  node?.scrollIntoView({ behavior: "smooth", block: "start" })
  node?.focus({ preventScroll: true })
 }

 const trashSelection = () => {
  selectedAssetIds.forEach((id) => setVaultAssetState(id, { trashed: true, archived: false }))
  setSelectedAssetIds([])
  setRefreshTick((value) => value + 1)
 }

 const restoreSelection = () => {
  selectedAssetIds.forEach((id) => setVaultAssetState(id, { archived: false, trashed: false }))
  setRefreshTick((value) => value + 1)
 }

 const detachSelectedVersion = () => {
  if (!selectedAsset || !selectedVersionRecord) return
  const detached = detachVaultAssetVersion(selectedAsset, {
   versionId: selectedVersionRecord.id,
  })
  setSelectedAssetIds([detached.id])
  setRefreshTick((value) => value + 1)
 }

 const attachSelectionToExistingProject = () => {
  const project = brain.projects.find((candidate) => candidate.id === existingProjectId)
  if (!project || !selectedAssetIds.length) return
  const identity = attachVaultAssetIdsToProject({
   project,
   assetIds: selectedAssetIds,
   channelId: channelIdentity.channelId || null,
  })
  if (identity.project.contentBuildId !== project.contentBuildId) {
   updateProject(project.id, { contentBuildId: identity.project.contentBuildId })
  }
  selectedAssetIds.forEach((assetId) => {
   updateVaultAsset(assetId, {
    projectId: project.id,
    projectName: project.name,
   })
  })
  setActiveProject(project.id)
  setRefreshTick((value) => value + 1)
 }

 const createProjectFromSelection = () => {
  const selected = allAssets.filter((asset) => selectedAssetIds.includes(asset.id))
  const projectName = selectionProjectName.trim()
  if (!selected.length || !projectName) return

  const draft = buildVaultSelectionProjectDraft({
   name: projectName,
   targetNiche: brain.targetNiche,
   assetNames: selected.map((asset) => asset.name),
  })

  const identity = initializeProjectContentIdentity(draft, {
   channelId: channelIdentity.channelId || null,
   sourceToolId: "creator-vault-os",
  })
  const project = identity.project

  selected.forEach((asset) => {
   attachAssetToContentBuild(identity.contentBuildId, asset.id, {
    toolId: "creator-vault-os",
    metadata: { source: "vault-selection-project" },
   })
   updateVaultAsset(asset.id, {
    projectId: project.id,
    projectName: project.name,
   })
  })

  addProject(project)
  setActiveProject(project.id)
  setSelectionProjectName("")
  setRefreshTick((value) => value + 1)
 }

 const createTextAssetFromEditor = () => {
  const created = createVaultTextDocument({
   name: textEditorTitle,
   text: textEditorContent,
   format: textEditorFormat,
   projectId: selectedAsset?.projectId || null,
   projectName: selectedAsset?.projectName || null,
  })
  setSelectedAssetIds([created.id])
  setSelectionAnchorId(created.id)
  setRefreshTick((value) => value + 1)
 }

 const saveSelectedTextAsset = () => {
  if (!editableTextAsset) return
  const saved = saveVaultTextDocument(editableTextAsset.id, {
   name: textEditorTitle,
   text: textEditorContent,
   format: textEditorFormat,
  })
  if (!saved) return
  setSelectedAssetIds([saved.id])
  setRefreshTick((value) => value + 1)
 }


 const patchPending = (id: string, patch: Partial<Omit<PendingVaultImport, "id" | "kind">>) => {
  setPending((current) => current.map((item) => (
   item.id === id ? updatePendingVaultImport(item, patch) : item
  )))
 }

 const togglePendingTag = (id: string, tag: string) => {
  const item = pending.find((candidate) => candidate.id === id)
  if (!item) return
  const key = normalizeVaultTag(tag)
  const nextTags = item.tags.some((value) => normalizeVaultTag(value) === key)
   ? item.tags.filter((value) => normalizeVaultTag(value) !== key)
   : [...item.tags, tag]
  patchPending(id, { tags: Array.from(new Set(nextTags)) })
 }

 const addPendingTag = (id: string, rawTag: string) => {
  const tag = rawTag.trim()
  if (!tag) return
  const item = pending.find((candidate) => candidate.id === id)
  if (!item || item.tags.some((value) => normalizeVaultTag(value) === normalizeVaultTag(tag))) return
  patchPending(id, { tags: [...item.tags, tag] })
 }

 const applyPendingTagsAndGroups = (ids: string[] | null) => {
  if (!bulkTagDraft.trim() && !bulkGroupIds.length) return
  setPending((current) => addGroupsToPending(
   addTagsToPending(current, ids, bulkTagDraft.trim() ? [bulkTagDraft.trim()] : []),
   ids,
   bulkGroupIds,
  ))
  if (ids) setPendingSelectedIds([])
  setBulkTagDraft("")
 }

 const rejectPending = (id: string) => {
  pendingSourceFilesRef.current.delete(id)
  setPending((current) => current.filter((item) => item.id !== id))
  setPendingSelectedIds((current) => current.filter((value) => value !== id))
 }

 const ingestAll = () => {
  const ready = pending.filter((item) => !item.metadata.duplicateAssetId && !item.metadata.preflightError)
  const held = pending.filter((item) => item.metadata.duplicateAssetId || item.metadata.preflightError)
  createImportedRecords(ready, "staged")
  ready.forEach((item) => pendingSourceFilesRef.current.delete(item.id))
  setPending(held)
  setPendingSelectedIds((current) => current.filter((id) => held.some((item) => item.id === id)))
  setImportSummary(`${ready.length} imported · ${held.filter((item) => item.metadata.duplicateAssetId).length} duplicates to review · ${held.filter((item) => item.metadata.preflightError).length} failed`)
  setRefreshTick((value) => value + 1)
 }

 const retryPendingPreflight = (item: PendingVaultImport) => {
  const file = pendingSourceFilesRef.current.get(item.id)
  if (!file) return
  pendingSourceFilesRef.current.delete(item.id)
  setPending((current) => current.filter((candidate) => candidate.id !== item.id))
  setPendingSelectedIds((current) => current.filter((id) => id !== item.id))
  void stageFiles([file] as unknown as FileList, item.tags, {
   tags: item.tags,
   groupIds: item.groupIds,
   projectId: typeof item.metadata.projectId === "string" ? item.metadata.projectId : null,
   projectName: typeof item.metadata.projectName === "string" ? item.metadata.projectName : null,
  })
 }

 return (
  <main
   onDragOver={(event) => {
    if (event.dataTransfer?.types?.includes("Files")) event.preventDefault()
   }}
   onDrop={(event) => {
    if (!event.dataTransfer?.files?.length) return
    event.preventDefault()
    void stageFiles(event.dataTransfer.files)
   }}
   className={density === "compact"
   ? "mx-auto flex w-full max-w-[1800px] min-w-0 flex-col gap-2 overflow-x-hidden p-2 sm:p-3 lg:p-4"
   : "mx-auto flex w-full max-w-[1800px] min-w-0 flex-col gap-4 overflow-x-hidden p-3 sm:p-4 lg:p-6"}>
   <Toolbox
    title="ViewTube Vault"
    subtitle="Canonical creator assets, intake, organization, inspection, and cross-tool reuse."
    icon={<Archive />}
    paletteIndex={7}
    collapsible
    isOpenInitial
    persistenceId="creator-vault-production"
    contentClassName="p-3 sm:p-4"
   >
    <div className="flex justify-end">
     <button
      type="button"
      aria-label="Open workspace layout settings"
      aria-expanded={workspaceSettingsOpen}
      className="inline-flex min-h-9 items-center gap-2 rounded-md border-2 border-[var(--vt-ink,#16161d)] bg-white px-3 text-xs font-black uppercase tracking-wide shadow-[3px_3px_0_var(--vt-ink,#16161d)]"
      onClick={() => setWorkspaceSettingsOpen(true)}
     >
      <Filter className="h-4 w-4" aria-hidden="true" />
      Workspace
     </button>
    </div>

    {deepLinkNotice ? (
      <div
       data-vt-vault-deep-link-status={deepLinkNotice.tone}
       role={deepLinkNotice.tone === "alert" ? "alert" : "status"}
       className={`mb-3 flex min-w-0 flex-wrap items-start gap-2 border-2 border-black p-3 text-xs font-bold leading-5 ${deepLinkNotice.tone === "alert" ? "bg-[#FF7AC8]" : "bg-[#C0F240]"}`}
      >
       <span className="min-w-0 flex-1 break-words">{deepLinkNotice.message}</span>
       <button type="button" className="min-h-11 border-2 border-black bg-white px-3 text-[10px] font-[1000] uppercase focus-visible:outline focus-visible:outline-2 focus-visible:outline-black" onClick={() => setDeepLinkNotice(null)}>Dismiss</button>
      </div>
     ) : null}

    {workspaceSettingsOpen ? (
     <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-black/25 p-2 sm:items-center sm:p-4"
      role="presentation"
      onMouseDown={(event) => {
       if (event.currentTarget === event.target) setWorkspaceSettingsOpen(false)
      }}
     >
      <section
       role="dialog"
       aria-modal="true"
       aria-label="Workspace layout settings"
       className="max-h-[82vh] w-full max-w-xl overflow-auto rounded-xl bg-white p-3 shadow-2xl"
      >
       <SubToolbox
        title="Workspace Layout"
        subtitle="Density, tool visibility, and Arrange Mode"
        icon={<Filter />}
        paletteIndex={5}
        isOpenInitial
        persistenceId="vault-workspace-layout"
       >
        <div className="flex flex-col gap-3">
     <div className="flex justify-end">
          <button
           type="button"
           className="min-h-8 rounded-md border-2 border-[var(--vt-ink,#16161d)] px-3 text-xs font-black uppercase"
           onClick={() => setWorkspaceSettingsOpen(false)}
          >
           Close
          </button>
         </div>
         <SubToolboxInnerActionButton
          label="Export Legacy Workspace Notes"
          iconName="download"
          tone="cyan"
          onClick={exportVaultWorkspaceNotes}
         />
         <SubToolboxSegmentedToggle
          level="l1"
          ariaLabel="Vault workspace density"
          value={density}
          onValueChange={(value) => setDensity(value as VaultWorkspaceDensity)}
          options={[
           { value: "comfortable", label: "COMFORTABLE" },
           { value: "compact", label: "COMPACT" },
          ]}
         />
         <SubToolboxInnerActionButton
          label={arrangeMode ? "Exit Arrange Mode" : "Enter Arrange Mode"}
          iconName="layers"
          tone={arrangeMode ? "pink" : "cyan"}
          onClick={() => setArrangeMode((current) => !current)}
         />
         <div className="flex flex-col gap-2">
          {VAULT_WORKSPACE_PICKER_MODULES.map((id) => (
           <div key={id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
            <SubToolboxInnerActionButton
             label={`${isModuleVisible(id) ? "Hide" : "Show"} · ${VAULT_MODULE_LABELS[id]}`}
             iconName={isModuleVisible(id) ? "eye-off" : "plus"}
             tone={isModuleVisible(id) ? "cyan" : "green"}
             onClick={() => toggleModuleVisibility(id)}
            />
            {arrangeMode ? (
             <div className="grid grid-cols-2 gap-1">
              <SubToolboxInnerActionButton label="↑" iconName="layers" tone="yellow" onClick={() => moveModule(id, -1)} />
              <SubToolboxInnerActionButton label="↓" iconName="layers" tone="yellow" onClick={() => moveModule(id, 1)} />
             </div>
            ) : null}
           </div>
          ))}
         </div>
        </div>
       </SubToolbox>
      </section>
     </div>
    ) : null}

    <div className={density === "compact"
     ? "grid grid-cols-1 gap-2 xl:grid-cols-[minmax(220px,0.72fr)_minmax(0,2.1fr)_minmax(260px,0.9fr)]"
     : "grid grid-cols-1 gap-4 xl:grid-cols-[minmax(220px,0.72fr)_minmax(0,2.1fr)_minmax(260px,0.9fr)]"} data-vault-layout-grid>
     <div className="flex min-w-0 flex-col gap-4">
      <section aria-label="Vault library toolbar" className="flex flex-col gap-2">
       <div data-vault-search-row className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <button
         type="button"
         aria-label="Open library navigation"
         data-vault-library-trigger
         aria-expanded={libraryNavigationOpen}
         className="min-h-9 rounded-md border-2 border-current px-3 text-xs font-black uppercase"
         onClick={() => {
          setLibraryFiltersOpen(false)
          setLibraryNavigationOpen((open) => !open)
         }}
        >
         Library
        </button>
        <StudioTextInput
         sizeVariant="standard"
         ref={searchInputRef}
         value={query}
         onChange={(event) => setQuery(event.target.value)}
         placeholder="Search…"
         aria-label="Search Vault assets"
         data-vault-search-field
        />
        <button
         type="button"
         aria-label="Clear Vault search"
         data-vault-search-clear
         disabled={!query}
         className="min-h-9 min-w-9 rounded-md border-2 border-current px-2 text-xs font-black uppercase disabled:opacity-30"
         onClick={() => setQuery("")}
        >
         ×
        </button>
       </div>
       <div data-vault-tags-module>
       <SubToolbox
        title="Tags"
        icon={<Tag />}
        paletteIndex={3}
        isOpenInitial
        persistenceId="vault-tag-filter-module"
       >
        <div className="flex flex-col gap-2" data-vt-studio-tag-edit-mode={tagEditMode ? "true" : "false"}>
         <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-1" data-vault-tag-entry>
          <StandardInput
           value={tagDraft}
           onChange={(event) => setTagDraft(event.target.value)}
           placeholder="ADD TAG"
           aria-label="New tag name"
          />
          <SubToolboxInnerActionButton
           label={editingTagKey ? "Save tag" : "Add tag"}
           tone="cyan"
           onClick={commitTagDraft}
           disabled={!tagDraft.trim()}
          />
          <SubToolboxInnerActionButton
           label={tagEditMode ? "Done" : "Edit tags"}
           tone="green"
           onClick={() => {
            setTagEditMode((editing) => !editing)
            setEditingTagKey(null)
            setTagDraft("")
           }}
          />
         </div>
         <div className="flex flex-wrap gap-1">
          {availableTags.map((tag) => {
           const key = normalizeVaultTag(tag)
           const selected = selectedTags.includes(key)
           return (
            <StudioSpectrumTag
             key={key}
             label={tag}
             spectrumKey={tag}
             size="20px"
             selected={selected}
             ariaLabel={tagEditMode ? `Edit tag ${tag}` : `Select tag ${tag}`}
             onClick={() => {
              if (tagEditMode) {
               setEditingTagKey(key)
               setTagDraft(tag)
               return
              }
              setSelectedTags((current) => current.includes(key)
               ? current.filter((value) => value !== key)
               : [...current, key])
             }}
            />
           )
          })}
          <StudioSpectrumTag
           label="UNTAGGED"
           spectrumKey="untagged"
           size="20px"
           selected={selectedTags.includes("__untagged__")}
           ariaLabel="Select untagged assets"
           onClick={() => setSelectedTags((current) => current.includes("__untagged__")
            ? current.filter((value) => value !== "__untagged__")
            : [...current, "__untagged__"])}
          />
         </div>
         <div className="flex items-center justify-between gap-2 border-t border-current/30 pt-2">
          <span className="text-[10px] font-black uppercase opacity-65">Match tags</span>
          <SubToolboxSegmentedToggle
           level="l1"
           ariaLabel="Tag filter matching mode"
           value={tagMatch}
           onValueChange={(value) => setTagMatch(value as "any" | "all")}
           options={[{ value: "any", label: "ANY" }, { value: "all", label: "ALL" }]}
          />
         </div>
         <div className="flex items-center justify-between gap-2 border-t-2 border-current pt-2" data-vault-apply-tags>
          <span className="text-[10px] font-black uppercase opacity-65">{selectedAssetIds.length} assets · {selectedTags.length} tags selected</span>
          <SubToolboxInnerActionButton
           label="Apply tags to selected assets"
           tone="green"
           onClick={applySelectedTagsToAssets}
           disabled={!selectedAssetIds.length || !selectedTags.length}
          />
         </div>
        </div>
       </SubToolbox>
       </div>
       <div data-vault-toolbar-secondary className="grid grid-cols-2 items-start gap-2 xl:grid-cols-1">
        <div className="min-w-0">
        <button
         type="button"
         aria-label="Open Vault filters"
         aria-expanded={libraryFiltersOpen}
         className="min-h-9 rounded-md border-2 border-current px-3 text-xs font-black uppercase"
         onClick={() => {
          setLibraryNavigationOpen(false)
          setLibraryFiltersOpen((open) => !open)
         }}
        >
         Filters
        </button>
        </div>
        <div data-vault-group-tag-filters className="grid min-w-0 grid-cols-1 gap-2">
         <StudioLegendMultiDropdown
          className="vault-sort-state-view-dropdown"
          sizeVariant="compact"
          label="Groups"
          accessibleLabel="Filter assets by groups"
          selectionMode="multiple"
          value={selectedGroupIds.length ? selectedGroupIds : activeCollectionId ? [activeCollectionId] : []}
          onChange={(values) => { setActiveCollectionId(null); setSelectedGroupIds(values) }}
          placeholder="ALL GROUPS"
          clearLabel="SHOW ALL"
          options={groupLegendOptions}
         />
        </div>
        <div data-vault-sort-state-view-stack className="grid min-w-0 grid-cols-1 gap-2">
        <StudioLegendMultiDropdown
         className="vault-sort-state-view-dropdown"
         sizeVariant="compact"
         label="Sort"
         accessibleLabel="Sort assets"
         selectionMode="single"
         value={[sort]}
         onChange={(values) => {
          const next = values[0]
          if (next) setSort(next as VaultWorkspaceSort)
         }}
         options={[
          { value: "name-asc", label: "TITLE A–Z" },
          { value: "name-desc", label: "TITLE Z–A" },
          { value: "created-desc", label: "DATE NEWEST" },
          { value: "created-asc", label: "DATE OLDEST" },
          { value: "kind-asc", label: "TYPE A–Z" },
          { value: "kind-desc", label: "TYPE Z–A" },
          { value: "size-desc", label: "SIZE LARGEST" },
          { value: "size-asc", label: "SIZE SMALLEST" },
          { value: "updated-desc", label: "LAST EDITED NEWEST" },
          { value: "updated-asc", label: "LAST EDITED OLDEST" },
          { value: "tags-asc", label: "TAGS A–Z" },
         ]}
        />
        <StudioLegendMultiDropdown
         className="vault-sort-state-view-dropdown"
         sizeVariant="compact"
         label="View"
         accessibleLabel="Vault view"
         selectionMode="single"
         value={[viewMode]}
         onChange={(values) => {
          const next = values[0]
          if (next) setViewMode(next as VaultWorkspaceViewMode)
         }}
         options={[
          { value: "grid", label: "GRID" },
          { value: "masonry", label: "MASONRY" },
          { value: "list", label: "LIST" },
          { value: "filmstrip", label: "FILMSTRIP" },
          { value: "lineage", label: "LINEAGE" },
          { value: "timeline", label: "TIMELINE" },
         ]}
        />
        <StudioLegendMultiDropdown
         className="vault-sort-state-view-dropdown"
         sizeVariant="compact"
         label="State"
         accessibleLabel="Vault state"
         selectionMode="single"
         value={[special]}
         onChange={(values) => {
          const next = values[0]
          if (next) setSpecial(next as typeof special)
         }}
         options={[
          { value: "active", label: "ACTIVE" },
          { value: "recent", label: "RECENT" },
          { value: "generated", label: "GENERATED" },
          { value: "inbox", label: "INBOX" },
          { value: "favorites", label: "FAVORITES" },
          { value: "archive", label: "ARCHIVE" },
          { value: "trash", label: "TRASH" },
         ]}
        />
        </div>
       </div>
       <div className="vault-media-type-filter-row" data-vault-media-type-filter>
        <StudioSegmentedButton
         className="vault-media-type-filter"
         sizeVariant="standard"
         ariaLabel="Vault media type"
         value={filterKind}
         onValueChange={(value) => setFilterKind(value as "all" | VaultAssetKind)}
         options={[
          { value: "all", label: "ALL" },
          { value: "video", label: "VIDEO" },
          { value: "image", label: "IMAGE" },
          { value: "audio", label: "AUDIO" },
          { value: "document", label: "DOCS" },
         ]}
        />
       </div>
      </section>

      {selectedTags.length > 0 || effectiveGroupIds.length > 0 || source !== "all" || filterKind !== "all" || special !== "active" || healthIssue !== null || explorerProject !== "all" || filterLifecycle !== "all" || filterOrientation !== "all" || filterMimeType.trim() || advancedFilterCount ? (
       <section aria-label="Vault active filters" className="flex flex-wrap gap-1">
        {healthIssue ? (
         <button type="button" onClick={() => setHealthIssue(null)} aria-label="Clear Asset Health filter">
          <StudioSpectrumTag label={"HEALTH · " + healthIssue.replace("-", " ") + " ×"} spectrumKey="advanced" />
         </button>
        ) : null}
        {selectedTags.map((tag) => (
         <button key={tag} type="button" onClick={() => setSelectedTags((current) => current.filter((value) => value !== tag))} aria-label={`Clear tag filter ${tag}`}>
          <StudioSpectrumTag label={`TAG · ${tag === "__untagged__" ? "UNTAGGED" : tag} ×`} spectrumKey={tag} />
         </button>
        ))}
        {effectiveGroupIds.map((groupId) => {
         const group = manualCollections.find((item) => item.id === groupId)
         const label = group?.name || (groupId === "ungrouped" ? "Ungrouped" : groupId)
         return (
          <button key={groupId} type="button" onClick={() => { setSelectedGroupIds((current) => current.filter((id) => id !== groupId)); if (activeCollectionId === groupId) setActiveCollectionId(null) }} aria-label={`Clear group filter ${label}`}>
           <StudioSpectrumTag label={`GROUP · ${label} ×`} spectrumKey={groupId} />
          </button>
         )
        })}
        {source !== "all" ? (
         <button type="button" onClick={() => setSource("all")} aria-label={`Clear source filter ${source}`}>
          <StudioSpectrumTag label={`SOURCE · ${source} ×`} spectrumKey={source} />
         </button>
        ) : null}
        {filterLifecycle !== "all" ? (
         <button type="button" onClick={() => setFilterLifecycle("all")} aria-label={`Clear lifecycle filter ${filterLifecycle}`}>
          <StudioSpectrumTag label={`STATE · ${filterLifecycle} ×`} spectrumKey={filterLifecycle} />
         </button>
        ) : null}
        {filterOrientation !== "all" ? (
         <button type="button" onClick={() => setFilterOrientation("all")} aria-label={`Clear orientation filter ${filterOrientation}`}>
          <StudioSpectrumTag label={`ORIENTATION · ${filterOrientation} ×`} spectrumKey={filterOrientation} />
         </button>
        ) : null}
        {filterMimeType.trim() ? (
         <button type="button" onClick={() => setFilterMimeType("")} aria-label={`Clear MIME filter ${filterMimeType}`}>
          <StudioSpectrumTag label={`MIME · ${filterMimeType} ×`} spectrumKey={filterMimeType} />
         </button>
        ) : null}
        {advancedFilterCount ? (
         <button
          type="button"
          aria-label="Clear advanced Vault metadata filters"
          onClick={() => {
           setFilterUpdatedFrom("")
           setFilterUpdatedTo("")
           setFilterMinWidth("")
           setFilterMinHeight("")
           setFilterMinDuration("")
           setFilterMaxDuration("")
           setFilterMinBytesMb("")
           setFilterMaxBytesMb("")
          }}
         >
          <StudioSpectrumTag
           label={`ADVANCED · ${advancedFilterCount} ×`}
           spectrumKey="advanced"
          />
         </button>
        ) : null}
        <button
         type="button"
         aria-label="Clear all Vault library filters"
         onClick={() => {
          setQuery("")
          setSelectedTags([])
          setSelectedGroupIds([])
          setTagMatch("any")
          setActiveCollectionId(null)
          setSource("all")
          setFilterKind("all")
          setSpecial("active")
          setHealthIssue(null)
          setFilterLifecycle("all")
          setFilterOrientation("all")
          setFilterUpdatedFrom("")
          setFilterUpdatedTo("")
          setFilterMimeType("")
          setFilterMinWidth("")
          setFilterMinHeight("")
          setFilterMinDuration("")
          setFilterMaxDuration("")
          setFilterMinBytesMb("")
          setFilterMaxBytesMb("")
          setExplorerProject("all")
         }}
         className="min-h-7 rounded-md border border-current px-2 text-[10px] font-black uppercase"
        >
         Clear all
        </button>
       </section>
      ) : null}
      {(selectedTags.length > 0 || effectiveGroupIds.length > 0 || healthIssue !== null) ? (
       <div data-vault-filter-summary className="border-l-[3px] border-current px-3 py-2 text-[10px] font-black uppercase opacity-75" role="status" aria-live="polite">
        Showing {visibleAssets.length} of {filteredAssetCount} matching assets · {allAssets.length} total assets
       </div>
      ) : null}

      {libraryNavigationOpen ? (
       <section
        aria-label="Vault library navigation"
        data-vault-mobile-sheet="library-navigation"
        className="fixed inset-x-2 bottom-2 z-50 max-h-[70vh] overflow-y-auto rounded-lg border-[3px] border-current bg-white p-3 shadow-[4px_4px_0_currentColor] xl:static xl:max-h-none xl:overflow-visible"
       >
        <div className="mb-2 flex items-center justify-between gap-2">
         <div className="text-xs font-black uppercase">Projects & Smart Collections</div>
         <button type="button" aria-label="Close library navigation" className="min-h-11 rounded-md border-2 border-current px-3 text-xs font-black uppercase xl:hidden" onClick={() => setLibraryNavigationOpen(false)}>Done</button>
        </div>
        <div className="flex flex-wrap gap-2">
         <SubToolboxInnerActionButton
          label={`All Assets · ${allAssets.length}`}
          iconName="collection"
          tone={explorerProject === "all" && !activeCollectionId ? "pink" : "cyan"}
          onClick={() => { setActiveCollectionId(null); setSelectedGroupIds([]); setExplorerProject("all") }}
         />
         {explorerGroups.unassignedCount ? (
          <SubToolboxInnerActionButton
           label={`Unassigned · ${explorerGroups.unassignedCount}`}
           iconName="collection"
           tone={explorerProject === "unassigned" ? "pink" : "cyan"}
           onClick={() => { setActiveCollectionId(null); setSelectedGroupIds([]); setExplorerProject("unassigned") }}
          />
         ) : null}
         {explorerGroups.projects.map((project) => (
          <SubToolboxInnerActionButton
           key={project.name}
           label={`${project.name} · ${project.count}`}
           iconName="collection"
           tone={explorerProject === project.name ? "pink" : "cyan"}
           onClick={() => { setActiveCollectionId(null); setSelectedGroupIds([]); setExplorerProject(project.name) }}
          />
         ))}
         {smartCollections.map((collection) => (
          <SubToolboxInnerActionButton
           key={collection.id}
           label={collection.name}
           iconName="collection"
           tone="cyan"
           onClick={() => applySmartCollection(collection)}
          />
         ))}
        </div>
       </section>
      ) : null}

      {libraryFiltersOpen ? (
       <section
        aria-label="Vault filters"
        data-vault-mobile-sheet="filters"
        className="fixed inset-x-2 bottom-2 z-50 max-h-[70vh] overflow-y-auto rounded-lg border-[3px] border-current bg-white p-3 shadow-[4px_4px_0_currentColor] xl:static xl:max-h-none xl:overflow-visible"
       >
        <div className="mb-2 flex items-center justify-between gap-2">
         <div className="text-xs font-black uppercase">Filters</div>
         <button type="button" aria-label="Close Vault filters" className="min-h-11 rounded-md border-2 border-current px-3 text-xs font-black uppercase xl:hidden" onClick={() => setLibraryFiltersOpen(false)}>Done</button>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
         <SubToolboxDropdownControl
          label="Asset kind"
          value={filterKind}
          onChange={(value) => setFilterKind(value as "all" | VaultAssetKind)}
          options={["all", "image", "video", "audio", "document", "font", "template", "generated", "other"]}
         />
         <SubToolboxDropdownControl
          label="Source"
          value={source}
          onChange={(value) => setSource(value as typeof source)}
          options={["all", "local", "drive", "generated", "project", "imported"]}
         />
         <SubToolboxDropdownControl
          label="Lifecycle"
          value={filterLifecycle}
          onChange={setFilterLifecycle}
          options={["all", "DRAFT", "CANDIDATE", "APPROVED", "FINAL", "GOLDEN", "SUPERSEDED", "ARCHIVED", "TRASHED"]}
         />
         <SubToolboxDropdownControl
          label="Orientation"
          value={filterOrientation}
          onChange={(value) => setFilterOrientation(value as typeof filterOrientation)}
          options={["all", "landscape", "portrait", "square"]}
         />
        </div>
        <section aria-label="Asset readiness filters" className="mt-2">
         <div className="mb-1 text-[10px] font-black uppercase opacity-60">Asset Readiness</div>
         <div className="grid grid-cols-2 gap-2">
          {vaultHealthGroups.map((group) => (
           <button key={group.id} type="button" data-vault-health-filter={group.id} aria-pressed={healthIssue === group.id} className="min-h-10 border-2 border-current/30 px-2 py-2 text-left text-[10px] font-black uppercase" onClick={() => {
            setHealthIssue((current) => current === group.id ? null : group.id as "unassigned" | "untagged" | "flagged" | "missing-preview")
            setSpecial("active")
           }}>
            {group.label} · {group.assets.length}
           </button>
          ))}
         </div>
        </section>
        <section aria-label="Advanced Metadata Filters" className="mt-2">
         <div className="mb-1 text-[10px] font-black uppercase opacity-60">Advanced Metadata Filters</div>
         <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
          <label className="flex min-w-0 flex-col gap-1 col-span-2 lg:col-span-1">
           <span className="text-[10px] font-black uppercase opacity-70">MIME TYPE</span>
           <StandardInput value={filterMimeType} onChange={(event) => setFilterMimeType(event.target.value)} placeholder="MIME type" aria-label="Vault MIME type filter" />
          </label>
          <label className="flex min-w-0 flex-col gap-1">
           <span className="text-[10px] font-black uppercase opacity-70">UPDATED FROM</span>
           <StandardInput type="date" value={filterUpdatedFrom} onChange={(event) => setFilterUpdatedFrom(event.target.value)} aria-label="Vault updated from filter" />
          </label>
          <label className="flex min-w-0 flex-col gap-1">
           <span className="text-[10px] font-black uppercase opacity-70">UPDATED TO</span>
           <StandardInput type="date" value={filterUpdatedTo} onChange={(event) => setFilterUpdatedTo(event.target.value)} aria-label="Vault updated to filter" />
          </label>
          <label className="flex min-w-0 flex-col gap-1">
           <span className="text-[10px] font-black uppercase opacity-70">MIN WIDTH</span>
           <StandardInput type="number" min="0" value={filterMinWidth} onChange={(event) => setFilterMinWidth(event.target.value)} placeholder="px" aria-label="Vault minimum width filter" />
          </label>
          <label className="flex min-w-0 flex-col gap-1">
           <span className="text-[10px] font-black uppercase opacity-70">MIN HEIGHT</span>
           <StandardInput type="number" min="0" value={filterMinHeight} onChange={(event) => setFilterMinHeight(event.target.value)} placeholder="px" aria-label="Vault minimum height filter" />
          </label>
          <label className="flex min-w-0 flex-col gap-1">
           <span className="text-[10px] font-black uppercase opacity-70">MIN DURATION S</span>
           <StandardInput type="number" min="0" step="0.1" value={filterMinDuration} onChange={(event) => setFilterMinDuration(event.target.value)} placeholder="sec" aria-label="Vault minimum duration filter" />
          </label>
          <label className="flex min-w-0 flex-col gap-1">
           <span className="text-[10px] font-black uppercase opacity-70">MAX DURATION S</span>
           <StandardInput type="number" min="0" step="0.1" value={filterMaxDuration} onChange={(event) => setFilterMaxDuration(event.target.value)} placeholder="sec" aria-label="Vault maximum duration filter" />
          </label>
          <label className="flex min-w-0 flex-col gap-1">
           <span className="text-[10px] font-black uppercase opacity-70">MIN SIZE MB</span>
           <StandardInput type="number" min="0" step="0.1" value={filterMinBytesMb} onChange={(event) => setFilterMinBytesMb(event.target.value)} placeholder="MB" aria-label="Vault minimum size filter" />
          </label>
          <label className="flex min-w-0 flex-col gap-1">
           <span className="text-[10px] font-black uppercase opacity-70">MAX SIZE MB</span>
           <StandardInput type="number" min="0" step="0.1" value={filterMaxBytesMb} onChange={(event) => setFilterMaxBytesMb(event.target.value)} placeholder="MB" aria-label="Vault maximum size filter" />
          </label>
         </div>
        </section>
        <div className="mt-2 flex flex-wrap gap-2">
         <SubToolboxInnerActionButton
          label="Clear Metadata Filters"
          iconName="x"
          tone="cyan"
          onClick={() => {
           setFilterLifecycle("all"); setFilterOrientation("all"); setFilterUpdatedFrom(""); setFilterUpdatedTo("");
           setFilterMimeType(""); setFilterMinWidth(""); setFilterMinHeight(""); setFilterMinDuration("");
           setFilterMaxDuration(""); setFilterMinBytesMb(""); setFilterMaxBytesMb("")
          }}
         />
        </div>
        <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
         <StandardInput
          value={smartCollectionName}
          onChange={(event) => setSmartCollectionName(event.target.value)}
          placeholder="Name current smart filter"
          aria-label="Smart collection name"
         />
         <SubToolboxInnerActionButton
          label="Save Smart Collection"
          iconName="collection"
          tone="green"
          onClick={saveSmartCollection}
          disabled={!smartCollectionName.trim()}
         />
        </div>
       </section>
      ) : null}




     </div>

     <div className="flex min-w-0 flex-col gap-4">
      {selectedAssetIds.length && assetOperationsMode === "batch" ? (
       <section aria-label="Vault batch actions" className="rounded-lg border-[3px] border-current p-3">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
         <StandardInput ref={batchTagInputRef} value={batchTag} onChange={(event) => setBatchTag(event.target.value)} placeholder="Add tag to selection" aria-label="Batch tag" />
         <SubToolboxInnerActionButton label="Apply Tag" iconName="tag" tone="pink" onClick={applyBatchTag} disabled={!batchTag.trim()} />
         <StandardInput value={batchPrefix} onChange={(event) => setBatchPrefix(event.target.value)} placeholder="Rename prefix, e.g. EP01_" aria-label="Batch rename prefix" />
         <SubToolboxInnerActionButton label="Apply Prefix" iconName="edit" tone="orange" onClick={applyBatchPrefix} disabled={!batchPrefix.trim()} />
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
         <SubToolboxInnerActionButton label="Toggle Favorite" iconName="sparkles" tone="yellow" onClick={toggleFavoriteSelection} />
         <SubToolboxInnerActionButton label="Archive Selection" iconName="archive" tone="cyan" onClick={archiveSelection} />
         <SubToolboxInnerActionButton label="Trash Selection" iconName="x" tone="pink" onClick={trashSelection} />
         <SubToolboxInnerActionButton label="Restore Selection" iconName="checklist" tone="green" onClick={restoreSelection} />
        </div>
       </section>
      ) : null}

      {selectedAssetIds.length && assetOperationsMode === "groups" ? (
       <section aria-label="Vault group builder" className="rounded-lg border-[3px] border-current p-3">
        <section data-vault-project-assignment className="-mx-3 border-y-[2px] border-current px-3 py-2">
         <div className="mb-2 text-xs font-black uppercase">Projects</div>
         <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {brain.projects.length ? (
           <SubToolboxSelect value={existingProjectId} onChange={(event) => setExistingProjectId(event.target.value)} aria-label="Existing project for selected Vault assets">
            <option value="">Attach to existing project…</option>
            {brain.projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
           </SubToolboxSelect>
          ) : null}
          <SubToolboxInnerActionButton label="Attach Selection to Project" iconName="link" tone="blue" onClick={attachSelectionToExistingProject} disabled={!existingProjectId} />
          <StandardInput ref={selectionProjectInputRef} value={selectionProjectName} onChange={(event) => setSelectionProjectName(event.target.value)} placeholder="New project from selection" aria-label="New project from selected assets" />
          <SubToolboxInnerActionButton label="Create Project From Selection" iconName="checklist" tone="purple" onClick={createProjectFromSelection} disabled={!selectionProjectName.trim()} />
         </div>
        </section>
        <section data-vault-group-management className="-mx-3 border-b-[2px] border-current px-3 py-2">
         <div className="mb-2 text-xs font-black uppercase">Groups</div>
         <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <StandardInput value={manualCollectionName} onChange={(event) => setManualCollectionName(event.target.value)} placeholder="New group name" aria-label="New Vault group name" />
          <SubToolboxInnerActionButton label="Create Group From Selection" iconName="collection" tone="green" onClick={createManualCollection} disabled={!manualCollectionName.trim()} />
          <SubToolboxInnerActionButton label="Create Brand Kit From Selection" iconName="sparkles" tone="yellow" onClick={createBrandKitFromSelection} />
          <SubToolboxInnerActionButton label="Add Selection to Brand Kit" iconName="sparkles" tone="yellow" onClick={addSelectionToBrandKit} disabled={!brandKit || !selectedAssetIds.length} />
          <SubToolboxSelect value={targetCollectionId} onChange={(event) => setTargetCollectionId(event.target.value)} aria-label="Target Vault group">
           <option value="">Target group…</option>
           {manualCollections.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}
          </SubToolboxSelect>
          <SubToolboxInnerActionButton label="Add Selection to Group" iconName="collection" tone="cyan" onClick={addSelectionToCollection} disabled={!targetCollectionId} />
          <SubToolboxInnerActionButton label="Set Target Group as Brand Kit" iconName="sparkles" tone="yellow" onClick={() => targetCollectionId && makeBrandKit(targetCollectionId)} disabled={!targetCollectionId} />
          <SubToolboxInnerActionButton label="Remove Selected Asset From Active Group" iconName="x" tone="pink" onClick={removeSelectedAssetFromActiveCollection} disabled={!activeCollectionId || !selectedAsset} />
          <StandardInput value={collectionRename} onChange={(event) => setCollectionRename(event.target.value)} placeholder="Rename active group" aria-label="Rename active Vault group" />
          <SubToolboxInnerActionButton label="Rename Active Group" iconName="edit" tone="orange" onClick={renameActiveCollection} disabled={!activeCollectionId || !collectionRename.trim()} />
          <SubToolboxInnerActionButton label="Delete Active Group" iconName="x" tone="pink" onClick={() => activeCollectionId && removeManualCollection(activeCollectionId)} disabled={!activeCollectionId} />
         </div>
        </section>
       </section>
      ) : null}

      {selectedAssetIds.length && assetOperationsMode === "tools" ? (
       <section aria-label="Send to ViewTube" className="rounded-lg border-[3px] border-current p-3">
        <div className="mb-2 text-xs font-black uppercase">Send to ViewTube…</div>
        {selectedAssetIds.length === 1 && selectedAsset && selectedToolTargets.length ? (
         <div className="flex flex-wrap gap-2">
          {selectedToolTargets.map((target) => (
           <SubToolboxInnerActionButton key={target.id} label={target.label} iconName="link" tone="blue" onClick={() => sendSelectedAssetToTool(target.id)} />
          ))}
         </div>
        ) : (
         <StudioTextBox size="standard" role="status" aria-live="polite">{"Select one compatible asset to reveal ViewTube handoff destinations."}</StudioTextBox>
        )}
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
         <SubToolboxInnerActionButton label="Export Selected Metadata JSON" iconName="database" tone="cyan" onClick={() => exportVaultMetadata(allAssets.filter((asset) => selectedAssetIds.includes(asset.id)), "json")} />
         <SubToolboxInnerActionButton label="Export Selected Metadata CSV" iconName="database" tone="cyan" onClick={() => exportVaultMetadata(allAssets.filter((asset) => selectedAssetIds.includes(asset.id)), "csv")} />
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
         <SubToolboxInnerActionButton label="Open Quick Look" iconName="eye" tone="cyan" onClick={openSelectedQuickLook} disabled={!selectedAsset} />
         <SubToolboxInnerActionButton label="Open Filmstrip" iconName="layers" tone="orange" onClick={() => { setViewMode("filmstrip"); assetLibraryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }) }} />
         <SubToolboxInnerActionButton label="Open Lineage" iconName="layers" tone="purple" onClick={() => { setViewMode("lineage"); assetLibraryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }) }} disabled={!selectedAsset} />
         <SubToolboxInnerActionButton label="Copy Asset ID" iconName="link" tone="yellow" onClick={copySelectedAssetId} disabled={!selectedAsset} />
         <SubToolboxInnerActionButton label="Open Inspector" iconName="database" tone="green" onClick={openSelectedInspector} disabled={!selectedAsset} />
        </div>
       </section>
      ) : null}

      <div ref={assetLibraryRef} tabIndex={-1} data-vault-first-viewport="library" data-vault-asset-library style={moduleStyle("asset-library" as VaultWorkspaceModuleId)}>
       <div className="flex flex-col gap-3">
        {selectedAssetIds.length ? (
         <section
          aria-label="Vault selection actions"
          data-vault-selection-toolbar
          className="grid grid-cols-2 items-center gap-2 rounded-md border-2 border-current bg-white p-2 sm:grid-cols-4 xl:grid-cols-4"
         >
          <div className="col-span-full mr-auto min-w-[5.5rem] text-xs font-black uppercase">{selectedAssetIds.length} Selected</div>
          <SubToolboxInnerActionButton label="Tag" iconName="tag" tone="pink" onClick={() => { setAssetOperationsMode("batch"); window.requestAnimationFrame(() => batchTagInputRef.current?.focus()) }} />
          <SubToolboxInnerActionButton label="Batch" iconName="edit" tone="orange" onClick={() => setAssetOperationsMode("batch")} />
          <SubToolboxInnerActionButton label="Group" iconName="collection" tone="green" onClick={() => setAssetOperationsMode("groups")} />
          <div className="col-span-full grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-1">
           <SubToolboxSelect
            value={targetCollectionId}
            aria-label="Quick add selected assets to collection"
            onChange={(event) => setTargetCollectionId(event.target.value)}
           >
            <option value="">ADD TO COLLECTION…</option>
            {manualCollections.map((collection) => (
             <option key={collection.id} value={collection.id}>{collection.name}</option>
            ))}
           </SubToolboxSelect>
           <SubToolboxInnerActionButton
            label="Add"
            iconName="plus"
            tone="green"
            onClick={addSelectionToCollection}
            disabled={!targetCollectionId || !selectedAssetIds.length}
           />
          </div>

          <SubToolboxInnerActionButton
           label="Compare"
           iconName="layers"
           tone="purple"
           onClick={() => compareVersionsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
           disabled={selectedAssetIds.length !== 2}
          />
          <SubToolboxInnerActionButton label="Metadata" iconName="database" tone="cyan" onClick={openSelectedInspector} disabled={!selectedAsset} />
          <SubToolboxInnerActionButton label="Export" iconName="database" tone="yellow" onClick={exportSelectionManifest} />
          <SubToolboxInnerActionButton label="Send to ViewTube" iconName="link" tone="blue" onClick={() => setAssetOperationsMode("tools")} />
          <SubToolboxInnerActionButton label="Clear" iconName="x" tone="cyan" onClick={() => setSelectedAssetIds([])} />
         </section>
        ) : null}
        {viewMode === "lineage" ? (
         <div>
          <div className="mb-2 text-xs font-black uppercase opacity-60">Vault Lineage</div>
          {selectedAsset ? (
           selectedLineage.length ? (
            <div className="flex gap-3 overflow-x-auto pb-3">
             {selectedLineage.map((asset, index) => (
              <button
               key={asset.id}
               type="button"
               onClick={() => {
                setSelectedAssetIds([asset.id])
                setSelectionAnchorId(asset.id)
               }}
               className="w-52 shrink-0 border-[3px] border-current p-2 text-left"
              >
               <div className="mb-1 text-[10px] font-black uppercase opacity-60">
                {index === 0 ? "CURRENT" : `PARENT ${index}`}
               </div>
               <div className="aspect-video overflow-hidden border-[2px] border-current">
                {asset.previewUrl || asset.url ? (
                 <img
                  src={asset.previewUrl || asset.url || undefined}
                  alt=""
                  className="h-full w-full object-cover"
                 />
                ) : (
                 <div className="flex h-full items-center justify-center">{assetIcon(asset)}</div>
                )}
               </div>
               <div className="mt-1 truncate text-xs font-black uppercase" title={asset.name}>
                {asset.name}
               </div>
              </button>
             ))}
            </div>
           ) : (
            <StudioTextBox size="standard" role="status" aria-live="polite">{"No canonical parent lineage is recorded for this asset."}</StudioTextBox>
           )
          ) : (
           <StudioTextBox size="standard" role="status" aria-live="polite">{"Select an asset to view its canonical lineage."}</StudioTextBox>
          )}
         </div>
        ) : visibleAssets.length ? (
         viewMode === "filmstrip" ? (
          <div>
           <div className="mb-2 text-xs font-black uppercase opacity-60">Vault Filmstrip</div>
           <div className="flex gap-2 overflow-x-auto pb-3">
            {visibleAssets.map((asset) => {
             const selected = selectedAssetIds.includes(asset.id)
             return (
              <button
               key={asset.id}
               type="button"
               aria-pressed={selected}
               onClick={(event) => {
                const next = resolveVaultSelection({
                 visibleIds: visibleAssets.map((item) => item.id),
                 selectedIds: selectedAssetIds,
                 clickedId: asset.id,
                 nextSelected: !selected,
                 anchorId: selectionAnchorId,
                 shiftKey: event.shiftKey,
                })
                setSelectedAssetIds(next.selectedIds)
                setSelectionAnchorId(next.anchorId)
               }}
               className={`w-44 shrink-0 border-[3px] border-current p-1 text-left ${selected ? "outline outline-[3px] outline-offset-2" : ""}`}
              >
               <div className="aspect-video overflow-hidden border-[2px] border-current">
                {asset.previewUrl || asset.url ? (
                 <img
                  src={asset.previewUrl || asset.url || undefined}
                  alt=""
                  className="h-full w-full object-cover"
                 />
                ) : (
                 <div className="flex h-full items-center justify-center">{assetIcon(asset)}</div>
                )}
               </div>
               <div className="mt-1 truncate text-[11px] font-black uppercase" title={asset.name}>
                {asset.name}
               </div>
               <div className="truncate text-[9px] font-bold uppercase opacity-60">
                {asset.kind} · {asset.projectName || "UNASSIGNED"}
               </div>
              </button>
             )
            })}
           </div>
          </div>
         ) : viewMode === "list" ? (
          <div className="overflow-x-auto">
           <div className="min-w-[1080px]">
            <SubToolboxDataTable
             level="l1"
             columns={finderListColumns}
             rows={finderListRows}
             getRowKey={(row) => String(row.assetId)}
            />
           </div>
          </div>
         ) : (
         <div className={viewMode === "grid"
          ? "grid grid-cols-[repeat(auto-fill,276px)] justify-start gap-3"
          : viewMode === "masonry"
           ? "columns-1 gap-3 sm:columns-2 2xl:columns-3"
           : "flex flex-col gap-4 border-l-[4px] border-current pl-4"}
         >
          {visibleAssets.map((asset, assetIndex) => (
           <React.Fragment key={asset.id}>
           {viewMode === "timeline" ? (
            <time
             data-vault-timeline-entry
             dateTime={new Date(asset.updatedAt || asset.createdAt).toISOString()}
             className="-mb-2 text-[10px] font-black uppercase opacity-70"
            >
             {new Date(asset.updatedAt || asset.createdAt).toLocaleString()} · {asset.kind.toUpperCase()} · {asset.projectName || "UNASSIGNED"}
            </time>
           ) : null}
           <VaultAssetModule
            level="l1"
            className={viewMode === "masonry" ? "mb-3 break-inside-avoid" : undefined}
            kind={vaultModuleKind(asset)}
            variant={vaultModuleVariant(asset)}
            title={asset.name}
            previewUrl={asset.previewUrl || asset.url || null}
            mediaUrl={asset.url || null}
            mimeType={asset.mimeType}
            documentExcerpt={typeof asset.metadata?.textContent === "string" ? asset.metadata.textContent : null}
            durationLabel={typeof asset.metadata?.durationSeconds === "number"
             ? `${Number(asset.metadata.durationSeconds).toFixed(1)}s`
             : null}
            paletteIndex={assetIndex}
            selected={selectedAssetIds.includes(asset.id)}
            tags={asset.tags || []}
            sharedTags={vaultTagLibrary}
            mediaFit="cover"
            onTitleChange={(nextTitle) => updateAssetTitle(asset, nextTitle)}
            onTagsChange={(tags) => {
             updateVaultAsset(asset.id, { tags })
             setRefreshTick((value) => value + 1)
            }}
            onClickCapture={(event) => {
             selectionShiftRef.current = event.shiftKey
            }}
            onSelectedChange={(selected) => {
             const next = resolveVaultSelection({
              visibleIds: visibleAssets.map((item) => item.id),
              selectedIds: selectedAssetIds,
              clickedId: asset.id,
              nextSelected: selected,
              anchorId: selectionAnchorId,
              shiftKey: selectionShiftRef.current,
             })
             selectionShiftRef.current = false
             setSelectedAssetIds(next.selectedIds)
             setSelectionAnchorId(next.anchorId)
            }}
            onPreviewAction={() => {
             setSelectedAssetIds([asset.id])
             setSelectionAnchorId(asset.id)
             setQuickLookCurrent(0)
             setQuickLookPlaying(false)
             setQuickLookOpen(true)
            }}
           />
           </React.Fragment>
          ))}
         </div>
         )
        ) : (
         <StudioTextBox size="standard" role="status" aria-live="polite">{allAssets.length
           ? "No Vault assets match the current search and filters."
           : "No Vault assets yet. Use Import Station to stage your first batch."}</StudioTextBox>
        )}
       </div>
        {visibleAssets.length < filteredAssetCount ? (
         <div className="mt-3 flex justify-center" data-vault-library-load-more>
          <button
           type="button"
           className="min-h-9 border-2 border-current px-3 text-[10px] font-black uppercase"
           onClick={() => setLibraryLimit((current) => Math.min(current + 100, filteredAssetCount))}
          >
           Load 100 more · {filteredAssetCount - visibleAssets.length} remaining
          </button>
         </div>
        ) : null}
      </div>

      <div ref={imageWorkbenchRef} tabIndex={-1} data-vault-image-workbench-module style={moduleStyle("image-workbench" as VaultWorkspaceModuleId)}>
      <SubToolbox
       title="Image Workbench"
       subtitle="Transform, crop, resize, optimize, extract palette, and save image derivatives"
       icon={<FileImage />}
       paletteIndex={5}
       isOpenInitial={selectedAsset?.kind === "image"}
       persistenceId="vault-image-workbench"
      >
       {selectedAsset?.kind === "image" ? (
        <VaultImageWorkbench
         key={selectedAsset.id}
         asset={selectedAsset}
         onDerivativeCreated={() => setRefreshTick((current) => current + 1)}
         onOperationUpdated={() => setRefreshTick((current) => current + 1)}
        />
       ) : (
        <StudioTextBox size="standard" role="status" aria-live="polite">
         Select one image asset in Asset Library to reveal its image editing and derivative tools.
        </StudioTextBox>
       )}
      </SubToolbox>
      </div>

      <div ref={videoWorkbenchRef} tabIndex={-1} data-vault-video-workbench-module style={moduleStyle("video-workbench" as VaultWorkspaceModuleId)}>
      <SubToolbox
       title="Video Workbench"
       subtitle="Trim, create proxies, transcode, extract frames or audio, and save video derivatives"
       icon={<Video />}
       paletteIndex={6}
       isOpenInitial={selectedAsset?.kind === "video"}
       persistenceId="vault-video-workbench"
      >
       {selectedAsset?.kind === "video" ? (
        <VaultVideoWorkbench
         key={selectedAsset.id}
         asset={selectedAsset}
         onDerivativeCreated={() => setRefreshTick((current) => current + 1)}
         onOperationUpdated={() => setRefreshTick((current) => current + 1)}
        />
       ) : (
        <StudioTextBox size="standard" role="status" aria-live="polite">
         Select one video asset in Asset Library to reveal its video processing and derivative tools.
        </StudioTextBox>
       )}
      </SubToolbox>
      </div>

      <SubToolbox
       style={moduleStyle("compare-versions" as VaultWorkspaceModuleId)}
       title="Compare Assets"
       subtitle="Compare two selected assets"
       icon={<Database />}
       paletteIndex={4}
       isOpenInitial={Boolean(comparePair)}
       persistenceId="vault-compare-versions"
      >
       <div ref={compareVersionsRef} tabIndex={-1} data-vault-compare-versions className="flex flex-col gap-3">
         {comparePair ? (
          <div>
           <div className="mb-2 text-xs font-black uppercase opacity-60">Compare Selection</div>
           <div className="flex gap-3 overflow-x-auto pb-2">
            {comparePair.map((asset, index) => (
             <div key={asset.id} className="min-w-[260px] flex-1 border-[3px] border-current p-2">
              <div className="mb-2 text-xs font-black uppercase opacity-60">
               {index === 0 ? "A" : "B"} · {asset.kind.toUpperCase()}
              </div>
              <div className="text-sm font-black uppercase">{asset.name}</div>
              <div className="mt-2 aspect-video overflow-hidden border-[3px] border-current">
               {asset.previewUrl || asset.url ? (
                <img
                 src={asset.previewUrl || asset.url || undefined}
                 alt=""
                 className="h-full w-full object-cover"
                />
               ) : (
                <div className="flex h-full items-center justify-center">{assetIcon(asset)}</div>
               )}
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 text-[10px] font-bold">
               <div>
                <div className="font-black uppercase opacity-60">Project</div>
                <div>{asset.projectName || "UNASSIGNED"}</div>
               </div>
               <div>
                <div className="font-black uppercase opacity-60">Source</div>
                <div>{asset.source.toUpperCase()}</div>
               </div>
               <div>
                <div className="font-black uppercase opacity-60">Dimensions</div>
                <div>
                 {typeof asset.metadata?.width === "number" && typeof asset.metadata?.height === "number"
                  ? `${asset.metadata.width}×${asset.metadata.height}`
                  : "—"}
                </div>
               </div>
               <div>
                <div className="font-black uppercase opacity-60">Size</div>
                <div>
                 {typeof asset.metadata?.byteSize === "number"
                  ? formatVaultBytes(Number(asset.metadata.byteSize))
                  : "—"}
                </div>
               </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
               {(asset.tags || []).map((tag) => (
                <StudioSpectrumTag key={tag} label={tag} spectrumKey={tag} />
               ))}
              </div>
             </div>
            ))}
           </div>
          </div>
         ) : null}
         {comparePair
          && comparePair.every((asset) => asset.kind === "image" && (asset.previewUrl || asset.url)) ? (
          <div>
           <div className="mb-2 text-xs font-black uppercase opacity-60">Before / After</div>
           <div className="relative aspect-video overflow-hidden border-[3px] border-current">
            <img
             src={comparePair[0].previewUrl || comparePair[0].url || undefined}
             alt=""
             className="absolute inset-0 h-full w-full object-cover"
            />
            <img
             src={comparePair[1].previewUrl || comparePair[1].url || undefined}
             alt=""
             className="absolute inset-0 h-full w-full object-cover"
             style={{ clipPath: `inset(0 ${100 - compareReveal}% 0 0)` }}
            />
            <div
             aria-hidden="true"
             className="absolute inset-y-0 w-[3px] bg-current"
             style={{ left: `calc(${compareReveal}% - 1px)` }}
            />
           </div>
           <SubToolboxInput
            type="range"
            min={0}
            max={100}
            value={compareReveal}
            aria-label="Before after reveal"
            onChange={(event) => setCompareReveal(Number(event.target.value))}
           />
          </div>
         ) : null}

        {comparePair ? (
         <section aria-label="Asset comparison differences" className="border-t-[3px] border-current pt-3">
          <div className="mb-2 text-xs font-black uppercase opacity-60">Differences</div>
          <div className="flex flex-col gap-1">
           {compareVaultAssets(comparePair[0], comparePair[1]).map((difference) => {
            const formatValue = (value: unknown) => value == null || value === ""
             ? "—"
             : typeof value === "string" || typeof value === "number" || typeof value === "boolean"
              ? String(value)
              : JSON.stringify(value)
            const left = formatValue(difference.left)
            const right = formatValue(difference.right)
            return (
             <div key={difference.field} className="grid grid-cols-[minmax(80px,auto)_minmax(0,1fr)_minmax(0,1fr)] gap-2 border-b border-current/20 py-1 text-xs">
              <span className="font-black uppercase opacity-60">{difference.field}</span>
              <span className={left === right ? "font-bold" : "font-black"}>{left}</span>
              <span className={left === right ? "font-bold" : "font-black"}>{right}</span>
             </div>
            )
           })}
          </div>
         </section>
        ) : (
         <StudioTextBox size="standard" role="status" aria-live="polite">{"Select exactly two assets to compare their previews and metadata differences."}</StudioTextBox>
        )}


       </div>
      </SubToolbox>

      <SubToolbox
       style={moduleStyle("import-tags" as VaultWorkspaceModuleId)}
       title="Import & Tags"
       subtitle="Stage files, apply tags and groups, then add them to the asset library"
       icon={<UploadCloud />}
       paletteIndex={11}
       isOpenInitial={false}
       persistenceId="vault-import-tags"
      >
       <div className="flex flex-col gap-4">
        <div className="text-xs font-black uppercase opacity-60">Import Station</div>
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.1fr)_minmax(260px,0.9fr)]">
         <StudioUploadFrame
          sizeVariant="standard"
          multiple
          aria-label="Vault asset import"
          prompt="Drop or choose files · file types are detected automatically"
          onFilesChange={(files) => { void stageFiles(files) }}
         />
         <div className="flex min-w-0 flex-col gap-3">
          <SubToolboxSelect
           value={importProjectId}
           onChange={(event) => setImportProjectId(event.target.value)}
           aria-label="Assign imported assets to a project"
          >
           <option value="">NO PROJECT</option>
           {brain.projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
          </SubToolboxSelect>
          <StudioLegendMultiDropdown
           className="vault-sort-state-view-dropdown"
           sizeVariant="compact"
           label="Default groups"
           accessibleLabel="Groups assigned to newly staged assets"
           selectionMode="multiple"
           value={importGroupIds}
           onChange={setImportGroupIds}
           placeholder="NO GROUPS"
           clearLabel="CLEAR GROUPS"
           options={manualCollections.map((group) => ({
            value: group.id,
            label: group.name.toUpperCase(),
           }))}
          />
          <label className="flex items-center gap-2 border border-current/30 px-3 py-2 text-[10px] font-black uppercase">
           <input type="checkbox" checked={skipReview} onChange={(event) => setSkipReview(event.target.checked)} />
           Skip review for unique files
          </label>
          <div>
           <div className="mb-2 text-xs font-black uppercase tracking-wide">Default import tags</div>
           <div className="flex flex-wrap gap-2">
            {CORE_TAGS.map((tag) => {
             const selected = importTags.some((value) => normalizeVaultTag(value) === normalizeVaultTag(tag))
             return (
              <button
               key={tag}
               type="button"
               aria-pressed={selected}
               aria-label={`Zone Tag import ${tag}. Drop files here to stage with this tag.`}
               onClick={() => toggleImportTag(tag)}
               onDragOver={(event) => { if (event.dataTransfer?.types?.includes("Files")) event.preventDefault() }}
               onDrop={(event) => {
                if (!event.dataTransfer?.files?.length) return
                event.preventDefault()
                event.stopPropagation()
                void stageFiles(event.dataTransfer.files, [tag])
               }}
               className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
              >
               <StudioSpectrumTag label={selected ? `× ${tag}` : `+ ${tag}`} spectrumKey={tag} />
              </button>
             )
            })}
           </div>
           <div className="mt-2 flex gap-2">
            <StandardInput
             value={importTagDraft}
             onChange={(event) => setImportTagDraft(event.target.value)}
             onKeyDown={(event) => {
              if (event.key !== "Enter") return
              event.preventDefault()
              toggleImportTag(importTagDraft.trim())
              setImportTagDraft("")
             }}
             placeholder="Add custom default tag · Enter"
             aria-label="Custom default import tag"
            />
           </div>
          </div>
          <SubToolboxInnerActionButton
           label={pending.length ? `Ingest All (${pending.length})` : "Ingest All"}
           iconName="database"
           tone="green"
           onClick={ingestAll}
           disabled={!pending.some((item) => !item.metadata.duplicateAssetId && !item.metadata.preflightError)}
          />
         </div>
        </div>

        {importSummary ? <StudioTextBox size="standard" role="status" aria-live="polite">{importSummary}</StudioTextBox> : null}
        {pending.length ? (
         <section aria-label="Staged import bulk actions" className="flex flex-col gap-3 border-2 border-current p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
           <div className="text-xs font-black uppercase">Staging tray · {pending.length} files</div>
           <div className="text-[10px] font-bold uppercase opacity-65">{pendingSelectedIds.length} selected</div>
          </div>
          <div className="grid grid-cols-1 gap-2 lg:grid-cols-[minmax(0,1fr)_minmax(220px,0.8fr)_auto_auto]">
           <StandardInput
            value={bulkTagDraft}
            onChange={(event) => setBulkTagDraft(event.target.value)}
            placeholder="Tag to apply"
            aria-label="Bulk staged asset tag"
           />
           <StudioLegendMultiDropdown
            className="vault-sort-state-view-dropdown"
            sizeVariant="compact"
            label="Groups to apply"
            accessibleLabel="Groups to apply to staged assets"
            selectionMode="multiple"
            value={bulkGroupIds}
            onChange={setBulkGroupIds}
            placeholder="NO GROUPS"
            clearLabel="CLEAR GROUPS"
            options={manualCollections.map((group) => ({ value: group.id, label: group.name.toUpperCase() }))}
           />
           <SubToolboxInnerActionButton
            label="Apply to all"
            iconName="checklist"
            tone="cyan"
            onClick={() => applyPendingTagsAndGroups(null)}
            disabled={!bulkTagDraft.trim() && !bulkGroupIds.length}
           />
           <SubToolboxInnerActionButton
            label={`Apply to ${pendingSelectedIds.length} selected`}
            iconName="checklist"
            tone="green"
            onClick={() => applyPendingTagsAndGroups(pendingSelectedIds)}
            disabled={!pendingSelectedIds.length || (!bulkTagDraft.trim() && !bulkGroupIds.length)}
           />
          </div>
         </section>
        ) : null}

        <div className="flex flex-col gap-2">
         {pending.length ? pending.map((item) => {
          const selected = pendingSelectedIds.includes(item.id)
          const groupLabels = item.groupIds.map((id) => manualCollections.find((group) => group.id === id)?.name || "Deleted group")
          return (
           <div key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 border border-current/30 p-3">
            <div className="min-w-0 flex flex-col gap-2">
             <label className="flex items-center gap-2 text-[10px] font-black uppercase">
              <input
               type="checkbox"
               checked={selected}
               onChange={(event) => setPendingSelectedIds((current) => event.target.checked
                ? [...current, item.id]
                : current.filter((id) => id !== item.id))}
              />
              Select this asset
             </label>
             {item.previewUrl ? (
              <SubToolboxMediaInspector
               level="l1"
               title="Staged Preview"
               poster={item.previewUrl}
               items={[
                { label: "TYPE", value: item.kind.toUpperCase() },
                { label: "STATUS", value: item.metadata.preflightError ? "FAILED" : item.metadata.duplicateAssetId ? "DUPLICATE REVIEW" : "READY" },
               ]}
              />
             ) : null}
             <StandardInput
              value={item.name}
              onChange={(event) => patchPending(item.id, { name: event.target.value })}
              aria-label={`Pending asset name ${item.name}`}
             />
             <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex w-fit items-center gap-2 border border-current/30 px-2 py-1 text-[10px] font-black uppercase tracking-wide">
               DETECTED TYPE · {item.kind}
              </div>
              <div className="inline-flex w-fit items-center border border-current/30 px-2 py-1 text-[10px] font-black uppercase tracking-wide">
               {item.metadata.preflightError ? "FAILED" : item.metadata.duplicateAssetId ? "DUPLICATE" : "READY"}
              </div>
             </div>
             <div>
              <div className="mb-2 text-[10px] font-black uppercase opacity-60">Pending tags for {item.name}</div>
              <div className="mb-2 flex flex-wrap gap-1">
               {item.tags.map((tag) => (
                <button key={tag} type="button" aria-label={`Remove pending tag ${tag}`} onClick={() => togglePendingTag(item.id, tag)}>
                 <StudioSpectrumTag label={`× ${tag}`} spectrumKey={tag} />
                </button>
               ))}
              </div>
              <SubToolboxInput
               placeholder="+ TAG"
               aria-label={`Pending tags for ${item.name}`}
               onKeyDown={(event) => {
                if (event.key !== "Enter") return
                event.preventDefault()
                addPendingTag(item.id, event.currentTarget.value)
                event.currentTarget.value = ""
               }}
              />
             </div>
             <StudioLegendMultiDropdown
              className="vault-sort-state-view-dropdown"
              sizeVariant="compact"
              label="Groups"
              accessibleLabel={`Groups assigned to ${item.name}`}
              selectionMode="multiple"
              value={item.groupIds.filter((id) => manualCollections.some((group) => group.id === id))}
              onChange={(values) => patchPending(item.id, { groupIds: values })}
              placeholder="NO GROUPS"
              clearLabel="CLEAR GROUPS"
              options={manualCollections.map((group) => ({ value: group.id, label: group.name.toUpperCase() }))}
             />
             {groupLabels.some((label) => label === "Deleted group") ? <StudioTextBox size="standard" role="status">A selected group was deleted. It will be skipped when this asset is imported.</StudioTextBox> : null}
             {groupLabels.length ? (
              <div className="flex flex-wrap gap-1" aria-label={`Groups assigned to ${item.name}`}>
               {groupLabels.map((label, index) => <StudioSpectrumTag key={`${item.groupIds[index]}-${label}`} label={`GROUP · ${label}`} spectrumKey={label} />)}
              </div>
             ) : null}
             {item.metadata.preflightError ? (
              <>
               <StudioTextBox size="standard" role="alert" aria-live="assertive">{String(item.metadata.preflightError)}</StudioTextBox>
               <SubToolboxInnerActionButton label="Retry preflight" iconName="refresh-cw" tone="yellow" onClick={() => retryPendingPreflight(item)} disabled={!pendingSourceFilesRef.current.has(item.id)} />
              </>
             ) : null}
             {item.metadata.duplicateAssetId ? (
              <>
               <StudioTextBox size="standard" role="status" aria-live="polite">{`Exact duplicate of ${String(item.metadata.duplicateAssetName || "an existing Vault asset")}. Review before ingesting.`}</StudioTextBox>
               <SubToolboxInnerActionButton label="Use Existing Duplicate" iconName="link" tone="purple" onClick={() => resolvePendingDuplicate(item)} />
              </>
             ) : null}
             <div className="text-xs font-bold opacity-60">
              {(item.size / 1024 / 1024).toFixed(2)} MB
              {typeof item.metadata.width === "number" && typeof item.metadata.height === "number" ? ` · ${item.metadata.width}×${item.metadata.height}` : ""}
              {typeof item.metadata.durationSeconds === "number" ? ` · ${Number(item.metadata.durationSeconds).toFixed(1)}s` : ""}
             </div>
            </div>
            <div className="grid grid-cols-1 gap-2">
             <SubToolboxInnerActionButton label="Ingest" iconName="plus" tone="cyan" onClick={() => ingestOne(item)} disabled={Boolean(item.metadata.duplicateAssetId || item.metadata.preflightError)} />
             <SubToolboxInnerActionButton label="Reject" iconName="x" tone="pink" onClick={() => rejectPending(item.id)} />
            </div>
           </div>
          )
         }) : (
          <StudioTextBox size="standard" role="status" aria-live="polite">{"Import Station is ready for a batch."}</StudioTextBox>
         )}
        </div>
       </div>
      </SubToolbox>

      <div ref={textEditorRef} tabIndex={-1} data-vault-text-editor-module style={moduleStyle("text-editor" as VaultWorkspaceModuleId)}>
      <SubToolbox
       title="Text Editor"
       subtitle="Create and edit canonical Vault text and Markdown documents"
       icon={<FileText />}
       paletteIndex={4}
       isOpenInitial={false}
       persistenceId="vault-text-editor"
      >
         <div className="flex flex-col gap-3">
          <div className="text-xs font-black uppercase opacity-60">Text Editor</div>
          <StandardInput
           value={textEditorTitle}
           onChange={(event) => setTextEditorTitle(event.target.value)}
           placeholder="Text asset title"
           aria-label="Text asset title"
          />
          <SubToolboxSelect
           value={textEditorFormat}
           aria-label="Text asset format"
           onChange={(event) => setTextEditorFormat(event.target.value as VaultTextFormat)}
          >
           <option value="plain">PLAIN TEXT</option>
           <option value="markdown">MARKDOWN</option>
          </SubToolboxSelect>
          <StudioTextArea
           value={textEditorContent}
           onChange={(event) => setTextEditorContent(event.target.value)}
           placeholder="Write notes, copy, research, script fragments, prompts, or documentation…"
           aria-label="Vault Text Editor"
           rows={12}
          />
          {editableTextAsset ? (
           <SubToolboxInnerActionButton
            label="Save Selected Text Asset"
            iconName="edit"
            tone="green"
            onClick={saveSelectedTextAsset}
           />
          ) : (
           <StudioTextBox size="standard" role="status" aria-live="polite">
            Create a new text asset, or select a text/Markdown document in the library to edit it here.
           </StudioTextBox>
          )}
          <SubToolboxInnerActionButton
           label="Create New Text Asset"
           iconName="plus"
           tone="purple"
           onClick={createTextAssetFromEditor}
          />
         </div>
      </SubToolbox>
      </div>

      <SubToolbox
       style={moduleStyle("workspace-notes" as VaultWorkspaceModuleId)}
       title="Workspace Notes"
       subtitle="Saved Vault scratchpads that do not become assets or Brain memory"
       icon={<FileText />}
       paletteIndex={6}
       isOpenInitial={false}
       persistenceId="vault-workspace-notes"
      >
       <div className="flex flex-col gap-3">
        <SubToolboxInnerActionButton
         label="Export Notes & Checklist"
         iconName="database"
         tone="cyan"
         onClick={exportWorkspaceNotes}
        />
        <StandardInput
         value={scratchpadTitle}
         onChange={(event) => setScratchpadTitle(event.target.value)}
         placeholder="Note title"
         aria-label="Vault note title"
        />
        <StudioTextArea
         value={scratchpadContent}
         onChange={(event) => setScratchpadContent(event.target.value)}
         placeholder="Write a Vault workspace note…"
         aria-label="Vault note content"
         rows={4}
        />
        <SubToolboxInnerActionButton
         label="Save Workspace Note"
         iconName="archive"
         tone="yellow"
         onClick={saveScratchpad}
         disabled={!scratchpadTitle.trim() && !scratchpadContent.trim()}
        />
        {scratchpads.map((note) => (
         <div key={note.id} className="flex flex-col gap-2">
          <div className="text-sm font-black uppercase">{note.title}</div>
          <div className="whitespace-pre-wrap text-xs font-bold opacity-70">{note.content}</div>
          <SubToolboxInnerActionButton
           label="Delete Note"
           iconName="eye-off"
           tone="pink"
           onClick={() => removeScratchpad(note.id)}
          />
         </div>
        ))}
        <div className="mt-2 border-t-[3px] border-current pt-3">
         <div className="mb-2 text-xs font-black uppercase opacity-60">Workspace Checklist</div>
         <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
          <StandardInput
           value={checklistText}
           onChange={(event) => setChecklistText(event.target.value)}
           placeholder="Add checklist item"
           aria-label="Vault checklist item"
           onKeyDown={(event) => {
            if (event.key === "Enter") addChecklistItem()
           }}
          />
          <SubToolboxInnerActionButton
           label="+"
           iconName="plus"
           tone="green"
           onClick={addChecklistItem}
           disabled={!checklistText.trim()}
          />
         </div>
         <div className="mt-2 flex flex-col gap-2">
          {checklistItems.map((item) => (
           <div key={item.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2">
            <button
             type="button"
             aria-label={item.done ? "Mark checklist item incomplete" : "Mark checklist item complete"}
             onClick={() => toggleChecklistItem(item.id)}
             className="text-lg font-black"
            >
             {item.done ? "☒" : "☐"}
            </button>
            <div className={item.done ? "text-xs font-bold line-through opacity-45" : "text-xs font-bold"}>
             {item.text}
            </div>
            <SubToolboxInnerActionButton
             label="×"
             iconName="x"
             tone="pink"
             onClick={() => removeChecklistItem(item.id)}
            />
           </div>
          ))}
         </div>
        </div>
       </div>
      </SubToolbox>




     </div>

     <div className="flex min-w-0 flex-col gap-4">
      <SubToolbox
       style={moduleStyle("task-center" as VaultWorkspaceModuleId)}
       title="Activity"
       subtitle={activeVaultTasks.length ? `${activeVaultTasks.length} active · ${failedVaultTasks.length} failed` : failedVaultTasks.length ? `${failedVaultTasks.length} failed · open to review` : tasks.some((task) => task.status === "completed") ? `${tasks.filter((task) => task.status === "completed").length} completed · no active jobs` : "No active jobs"}
       icon={<Database />}
       paletteIndex={2}
       isOpenInitial={Boolean(activeVaultTasks.length || failedVaultTasks.length)}
       persistenceId="vault-task-center"
      >
       <div className="flex flex-col gap-2">
        {activeVaultTasks.length || failedVaultTasks.length || completedVaultTasks.length ? [...failedVaultTasks, ...activeVaultTasks, ...(showVaultTaskHistory ? completedVaultTasks : [])].slice(0, showVaultTaskHistory ? 100 : 12).map((task) => (
         <React.Fragment key={task.id}>
         <div data-vault-task-status={task.status} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="min-w-0">
           <div className="truncate text-sm font-black uppercase">{task.label}</div>
           <div className="text-xs font-bold opacity-60">
            {task.status.toUpperCase()} · {Math.round(task.progress)}%
            {task.detail ? ` · ${task.detail}` : ""}
           </div>
           <div
            role="progressbar"
            aria-label={`${task.label} progress`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(task.progress)}
            data-vault-task-progress
            className="mt-2 h-2 w-full overflow-hidden border border-current/30 bg-black/5"
           >
            <div
             className="h-full bg-current transition-[width] duration-200"
             style={{ width: `${Math.round(task.progress)}%` }}
            />
           </div>
          </div>
          <div className="flex flex-col items-end gap-2">
           <div className="text-xs font-black uppercase">{task.type.replace("-", " ")}</div>
           <SubToolboxInnerActionButton
            label={inspectedTaskId === task.id ? "Hide Details" : "Inspect Task"}
            iconName="search"
            tone="cyan"
            onClick={() => setInspectedTaskId((current) => current === task.id ? null : task.id)}
           />
           {task.status === "failed" && (task.type === "transcript" || task.type === "proxy") ? (
            <SubToolboxInnerActionButton
             label="Retry Task"
             iconName="checklist"
             tone="orange"
             onClick={() => void retryTask(task.id)}
            />
           ) : null}
          </div>
         </div>
         {inspectedTaskId === task.id ? (
          <div className="col-span-full mt-1 grid gap-2 border border-current/25 p-3 text-xs" data-vault-task-details={task.id}>
           <div className="font-black uppercase">Task Details</div>
           <div><span className="font-bold opacity-60">Task ID:</span> <code className="break-all">{task.id}</code></div>
           <div><span className="font-bold opacity-60">Target:</span> {task.assetName || "No source asset recorded"}</div>
           <div><span className="font-bold opacity-60">Created:</span> {new Date(task.createdAt).toLocaleString()}</div>
           <div><span className="font-bold opacity-60">Last updated:</span> {new Date(task.updatedAt).toLocaleString()}</div>
           <div><span className="font-bold opacity-60">Retry attempts:</span> {task.retryCount}</div>
           {task.resultAssetName ? (
            <div className="flex flex-wrap items-center gap-2">
             <span><span className="font-bold opacity-60">Result:</span> {task.resultAssetName}</span>
             {task.resultAssetId ? (
              <SubToolboxInnerActionButton
               label="Select Result Asset"
               iconName="file"
               tone="green"
               onClick={() => {
                setSelectedAssetIds([task.resultAssetId as string])
                setInspectedTaskId(null)
                inspectorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
               }}
              />
             ) : null}
            </div>
           ) : null}
           {task.error ? <div role="alert" className="break-words font-bold text-red-600">Error: {task.error}</div> : null}
           <div className="break-words"><span className="font-bold opacity-60">Latest detail:</span> {task.detail || "No additional details recorded."}</div>
          </div>
         ) : null}
         </React.Fragment>
        )) : (
         <StudioTextBox size="standard" role="status" aria-live="polite">{"No Vault background tasks yet."}</StudioTextBox>
        )}
        {completedVaultTasks.length ? (
         <div className="flex flex-wrap items-center gap-2" data-vault-task-history>
          <span className="text-xs font-bold opacity-60">{completedVaultTasks.length} completed task{completedVaultTasks.length === 1 ? "" : "s"}</span>
          <SubToolboxInnerActionButton
           label={showVaultTaskHistory ? "Hide Task History" : "View Task History"}
           iconName="search"
           tone="cyan"
           onClick={() => setShowVaultTaskHistory((current) => !current)}
          />
         </div>
        ) : null}
        {showVaultTaskHistory && tasks.some((task) => task.status === "completed") ? (
         <SubToolboxInnerActionButton
          label="Clear Completed"
          iconName="checklist"
          tone="cyan"
          onClick={() => {
           clearCompletedVaultTasks()
           setTaskRefresh((value) => value + 1)
          }}
         />
        ) : null}
       </div>
      </SubToolbox>

      <SubToolbox
       style={moduleStyle("health-center" as VaultWorkspaceModuleId)}
       title="Asset Health"
       subtitle="Review organization gaps and media readiness across the Vault"
       icon={<Database />}
       paletteIndex={8}
       isOpenInitial={false}
       persistenceId="vault-asset-health"
      >
       <div className="flex flex-col gap-3" data-vault-health-center>
        <div className="grid grid-cols-2 gap-2">
         {vaultHealthGroups.map((group) => (
          <div key={group.id} className="border border-current/25 p-3" data-vault-health-group={group.id}>
           <button type="button" className="w-full text-left" onClick={() => {
            setHealthIssue(group.id as "unassigned" | "untagged" | "flagged" | "missing-preview")
            setSpecial("active")
            setLibraryLimit(100)
            assetLibraryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
           }}>
            <div className="text-xs font-black uppercase">{group.label}</div>
            <div className="my-1 text-2xl font-black">{group.assets.length}</div>
            <div className="text-[10px] font-bold opacity-60">{group.description}</div>
            <div className="mt-1 text-[10px] font-black uppercase">Show matching assets in Library →</div>
           </button>
           {group.assets.length ? (
            <div className="mt-2 flex flex-col gap-2">
             {group.assets.slice(0, 3).map((asset) => (
              <SubToolboxInnerActionButton
               key={asset.id}
               label={asset.name.length > 28 ? `${asset.name.slice(0, 25)}…` : asset.name}
               iconName="search"
               tone="cyan"
               onClick={() => {
                setSelectedAssetIds([asset.id])
                inspectorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
                inspectorRef.current?.focus({ preventScroll: true })
               }}
              />
             ))}
             {group.assets.length > 3 ? (
              <div className="text-[10px] font-bold opacity-60">Showing 3 of {group.assets.length}; filter the Library to review all matching assets.</div>
             ) : null}
            </div>
           ) : (
            <div className="mt-2 text-[10px] font-black uppercase opacity-55">No issues found</div>
           )}
          </div>
         ))}
        </div>
        <div className="text-[10px] font-bold opacity-55">
         Health checks are read-only. Select an asset to inspect it; this panel does not alter metadata automatically.
        </div>
       </div>
      </SubToolbox>
      <SubToolbox
       style={moduleStyle("relationship-review" as VaultWorkspaceModuleId)}
       title="Similarity & Usage Review"
       subtitle="Review visual similarity and unreferenced asset signals"
       icon={<Database />}
       paletteIndex={9}
       isOpenInitial={false}
       persistenceId="vault-relationship-review"
      >
       <div className="flex flex-col gap-4" data-vault-relationship-review>
        <section data-vault-similar-pairs>
         <div className="mb-2 flex items-center justify-between gap-2"><div className="text-xs font-black uppercase">Visually Similar Images</div><span className="text-xs font-black">{relationshipReview.similarPairs.length}{relationshipReview.similarPairs.length === 50 ? "+" : ""}</span></div>
         {relationshipReview.similarPairs.length ? (
          <div className="flex flex-col gap-2">
           {relationshipReview.similarPairs.slice(0, 8).map(({ left, right, distance }) => (
            <div key={left.id + ":" + right.id} className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 border border-current/20 p-2">
             <button type="button" className="truncate text-left text-xs font-bold underline underline-offset-2" title={left.name} onClick={() => { setSelectedAssetIds([left.id]); inspectorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }) }}>{left.name}</button>
             <span className="text-[10px] font-black opacity-60">D{distance}</span>
             <button type="button" className="truncate text-left text-xs font-bold underline underline-offset-2" title={right.name} onClick={() => { setSelectedAssetIds([right.id]); inspectorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }) }}>{right.name}</button>
             <div className="col-span-full flex justify-end"><SubToolboxInnerActionButton label="Compare Pair" iconName="layers" tone="cyan" onClick={() => setSelectedAssetIds([left.id, right.id])} /></div>
            </div>
           ))}
          </div>
         ) : <StudioTextBox size="standard" role="status" aria-live="polite">{"No similar-image pairs are currently indexed."}</StudioTextBox>}
        </section>
        <section data-vault-unreferenced-assets>
         <div className="mb-2 flex items-center justify-between gap-2"><div className="text-xs font-black uppercase">No Recorded Content Build Usage</div><span className="text-xs font-black">{relationshipReview.usageReview.length}</span></div>
         <div className="mb-2 text-[10px] font-bold opacity-60">No usage was found in current Content Build snapshots; this does not prove an asset is safe to delete.</div>
         {relationshipReview.usageReview.length ? (
          <div className="flex flex-col gap-2">
           {relationshipReview.usageReview.slice(0, 8).map(({ asset }) => (
            <div key={asset.id} className="flex min-w-0 items-center justify-between gap-2 border border-current/20 p-2">
             <button type="button" className="min-w-0 truncate text-left text-xs font-bold underline underline-offset-2" title={asset.name} onClick={() => { setSelectedAssetIds([asset.id]); inspectorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }) }}>{asset.name}</button>
             <SubToolboxInnerActionButton label="Inspect" iconName="search" tone="cyan" onClick={() => { setSelectedAssetIds([asset.id]); inspectorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }) }} />
            </div>
           ))}
          </div>
         ) : <StudioTextBox size="standard" role="status" aria-live="polite">{"No candidate assets found, or all assets have recorded usage."}</StudioTextBox>}
        </section>
        <div className="text-[10px] font-bold opacity-55">Similarity is a review signal, not proof of duplication. No assets are deleted, merged, or replaced automatically.</div>
       </div>
      </SubToolbox>
      <div
        ref={inspectorRef}
        tabIndex={-1}
        data-vault-workbench-module="inspector"
        className="min-w-0"
        style={moduleStyle("inspector" as VaultWorkspaceModuleId)}
       >
       <SubToolbox
       title="Inspector"
       subtitle="Selected asset details and provenance"
       icon={<Database />}
       paletteIndex={0}
       isOpenInitial
       persistenceId="vault-inspector"
      >
       {selectedAsset ? (
        <div className="flex flex-col gap-3">
         <div>
          <div className="mb-2 text-xs font-black uppercase opacity-60">Quick Look</div>
          {!quickLookOpen ? (
           <StudioTextBox size="standard" role="status" aria-live="polite">{"Quick Look is closed. Press Space to reopen it."}</StudioTextBox>
          ) : selectedAsset.kind === "image" && (selectedAsset.previewUrl || selectedAsset.url) ? (
           <SubToolboxMediaInspector
            level="l1"
            title="Quick Look"
            poster={selectedAsset.previewUrl || selectedAsset.url || undefined}
            items={[
             { label: "KIND", value: selectedAsset.kind.toUpperCase() },
             { label: "PROJECT", value: selectedAsset.projectName || "UNASSIGNED" },
            ]}
           />
          ) : (selectedAsset.kind === "video" || selectedAsset.kind === "audio") && (selectedAsset.url || selectedAsset.previewUrl) ? (
           <SubToolboxMediaPlayer
            level="l1"
            title="Quick Look"
            meta={`${selectedAsset.kind.toUpperCase()} · ${selectedAsset.projectName || "UNASSIGNED"}`}
            src={selectedAsset.url || selectedAsset.previewUrl || undefined}
            poster={selectedAsset.previewUrl || undefined}
            current={quickLookCurrent}
            duration={Number(selectedAsset.metadata?.durationSeconds || selectedAsset.metadata?.duration || 0)}
            playing={quickLookPlaying}
            muted={quickLookMuted}
            volume={quickLookVolume}
            speed={quickLookSpeed}
            onCurrentChange={setQuickLookCurrent}
            onPlayingChange={setQuickLookPlaying}
            onMutedChange={setQuickLookMuted}
            onVolumeChange={setQuickLookVolume}
            onSpeedChange={setQuickLookSpeed}
           />
          ) : (
           <StudioTextBox size="standard" role="status" aria-live="polite">{"This Vault record does not have a compatible preview source yet."}</StudioTextBox>
          )}
         </div>
         {selectedMediaCapabilities.length ? (
          <VaultAdaptiveWorkbenchHost
           capabilities={selectedMediaCapabilities}
           selectionCount={selectedAssetIds.length}
           actions={{
            inspect: openSelectedInspector,
            "metadata-edit": openSelectedInspector,
            organize: () => { setAssetOperationsMode("groups"); scrollToVaultSurface(assetLibraryRef.current) },
            lineage: () => { setViewMode("lineage"); scrollToVaultSurface(assetLibraryRef.current) },
            "send-to": () => { setAssetOperationsMode("tools"); scrollToVaultSurface(assetLibraryRef.current) },
            archive: archiveSelection,
            delete: permanentlyDeleteSelection,
            compare: () => revealAndOpenModule("compare-versions", compareVersionsRef.current),
            "image-edit": () => revealAndOpenModule("image-workbench", imageWorkbenchRef.current),
            "video-process": () => revealAndOpenModule("video-workbench", videoWorkbenchRef.current),
           }}
          />
         ) : null}
         {editableTextAsset ? (
          <SubToolboxInnerActionButton
           label="Edit Text Document"
           iconName="edit"
           tone="cyan"
           onClick={() => revealAndOpenModule("text-editor", textEditorRef.current)}
          />
         ) : null}
         <div>
          <div className="text-xs font-black uppercase opacity-60">Name</div>
          <div className="text-lg font-black uppercase">{selectedAsset.name}</div>
         </div>
         <div className="grid grid-cols-2 gap-3">
          <div>
           <div className="text-xs font-black uppercase opacity-60">Kind</div>
           <div className="text-sm font-black uppercase">{selectedAsset.kind}</div>
          </div>
          <div>
           <div className="text-xs font-black uppercase opacity-60">Source</div>
           <div className="text-sm font-black uppercase">{selectedAsset.source}</div>
          </div>
         </div>
         <section aria-label="Asset organization" data-vault-inspector-organization className="flex flex-col gap-2">
          <div className="text-xs font-black uppercase opacity-60">Project</div>
          {brain.projects.length ? (
           <SubToolboxSelect
            value={selectedAsset.projectId || ""}
            aria-label="Asset project assignment"
            onChange={(event) => assignAssetToProject(selectedAsset, event.target.value)}
           >
            <option value="">Unassigned</option>
            {brain.projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
           </SubToolboxSelect>
          ) : (
           <div className="text-sm font-black uppercase">{selectedAsset.projectName || "Unassigned"} <span className="text-[10px] font-bold normal-case opacity-60">· create a Project to assign assets</span></div>
          )}
          <div className="grid grid-cols-2 gap-2">
           <button
            type="button"
            aria-label="Toggle asset favorite"
            aria-pressed={selectedAsset.metadata?.favorite === true}
            className="min-h-11 rounded-md border-2 border-current px-2 text-xs font-black uppercase focus-visible:outline focus-visible:outline-2 aria-pressed:bg-[#FFD84D]"
            onClick={() => toggleAssetFavorite(selectedAsset)}
           >
            {selectedAsset.metadata?.favorite === true ? "★ Favorited" : "☆ Favorite"}
           </button>
           <label className="flex min-h-11 cursor-pointer items-center justify-center rounded-md border-2 border-current px-2 text-center text-xs font-black uppercase focus-within:outline focus-within:outline-2">
            Replace Preview
            <input
             type="file"
             accept="image/*"
             className="sr-only"
             aria-label="Replace asset preview image"
             onChange={(event) => {
              void replaceAssetPreview(selectedAsset, event.target.files?.[0] || null)
              event.target.value = ""
             }}
            />
           </label>
          </div>
         </section>
         {selectedAssetInspection ? (
          <section aria-label="Asset inspection summary" className="border-t-[3px] border-current pt-3">
           <div className="mb-2 text-xs font-black uppercase opacity-60">Inspection & Health</div>
           <div className="grid grid-cols-2 gap-2 text-xs font-bold">
            <div><div className="font-black uppercase opacity-60">MIME</div><div>{selectedAssetInspection.technical.mimeType || "Unknown"}</div></div>
            <div><div className="font-black uppercase opacity-60">Size</div><div>{selectedAssetInspection.technical.byteSize == null ? "Unknown" : formatVaultBytes(selectedAssetInspection.technical.byteSize)}</div></div>
            <div><div className="font-black uppercase opacity-60">Dimensions</div><div>{selectedAssetInspection.technical.dimensions || "Not recorded"}</div></div>
            <div><div className="font-black uppercase opacity-60">Duration</div><div>{selectedAssetInspection.technical.durationSeconds == null ? "—" : selectedAssetInspection.technical.durationSeconds.toFixed(1) + "s"}</div></div>
           </div>
           {selectedAssetInspection.lineage.parentAssetIds.length ? (
            <div className="mt-2 text-xs font-bold"><span className="font-black uppercase opacity-60">Parents · </span>{selectedAssetInspection.lineage.parentAssetIds.join(", ")}</div>
           ) : null}
           {selectedAssetInspection.findings.length ? (
            <div className="mt-2 flex flex-col gap-1">
             {selectedAssetInspection.findings.map((finding) => (
              <div key={finding.code} data-finding={finding.code} data-severity={finding.severity} className="border border-current/30 px-2 py-1 text-xs font-bold">
               <span className="font-black uppercase">{finding.severity} · </span>{finding.message}
              </div>
             ))}
            </div>
           ) : <div className="mt-2 text-xs font-black uppercase">No inspection findings.</div>}
          </section>
         ) : null}
         <section aria-label="Exact duplicates" data-vault-inspector-duplicates className="border-t-[3px] border-current pt-3">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
           <div className="text-xs font-black uppercase opacity-60">Exact Duplicates</div>
           <span className="text-xs font-black">{relationshipReview.exactDuplicateGroups.filter((group) => group.assets.some((asset) => asset.id === selectedAsset.id)).length} groups</span>
          </div>
          {relationshipReview.exactDuplicateGroups.filter((group) => group.assets.some((asset) => asset.id === selectedAsset.id)).length ? (
           <div className="flex flex-col gap-2">
            {relationshipReview.exactDuplicateGroups.filter((group) => group.assets.some((asset) => asset.id === selectedAsset.id)).map((group) => (
             <div key={group.hash} className="border border-current/25 p-3">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
               <span className="text-xs font-black">{group.assets.length} assets share one SHA-256 hash</span>
               <SubToolboxInnerActionButton label="Compare Group" iconName="layers" tone="purple" onClick={() => setSelectedAssetIds(group.assets.slice(0, 2).map((asset) => asset.id))} />
              </div>
              <div className="flex flex-col gap-1">
               {group.assets.map((asset) => (
                <button key={asset.id} type="button" className="flex min-w-0 items-center gap-2 text-left text-xs font-bold underline underline-offset-2" onClick={() => setSelectedAssetIds([asset.id])}>
                 <span className="truncate">{asset.name}</span><span className="shrink-0 opacity-55">{asset.kind}</span>
                </button>
               ))}
              </div>
             </div>
            ))}
           </div>
          ) : <StudioTextBox size="standard" role="status" aria-live="polite">No exact duplicates are recorded for this asset.</StudioTextBox>}
         </section>
         <section aria-label="Version history" data-vault-inspector-version-history className="border-t-[3px] border-current pt-3">
          <div className="mb-2 text-xs font-black uppercase opacity-60">Version History</div>
          {selectedVersionStack.length ? (
           <>
            <div className="flex gap-2 overflow-x-auto pb-1">
            {selectedVersionStack.map((version) => {
             const asset = allAssets.find((candidate) => candidate.id === version.assetId)
             return (
              <SubToolboxInnerActionButton
               key={version.id}
               label={`V${version.version} · ${version.label || asset?.name || version.assetId}`}
               iconName="layers"
               tone={version.assetId === selectedAsset?.id ? "pink" : "cyan"}
               onClick={() => setSelectedAssetIds([version.assetId])}
              />
             )
            })}
            </div>
            {selectedVersionRecord ? (
             <SubToolboxInnerActionButton
              label="Detach Version as Independent Asset"
              iconName="layers"
              tone="purple"
              onClick={detachSelectedVersion}
             />
            ) : null}
           </>
          ) : (
           <StudioTextBox size="standard" role="status" aria-live="polite">{"No canonical version stack is recorded for this asset."}</StudioTextBox>
          )}
         </section>
         <div>
          <div className="mb-2 text-xs font-black uppercase opacity-60">Notes</div>
          <StudioTextArea
           key={selectedAsset.id}
           sizeVariant="compact"
           defaultValue={String(selectedAsset.metadata?.notes || "")}
           placeholder="Asset notes…"
           aria-label="Asset notes"
           onBlur={(event) => updateAssetNotes(selectedAsset, event.target.value)}
          />
         </div>
         <div>
          <div className="mb-2 text-xs font-black uppercase opacity-60">Recovery & Lifecycle</div>
          {isVaultAssetProtected(selectedAsset) ? (
           <div role="note" data-vault-protected-reason className="mb-2 text-[11px] font-bold opacity-75">
            Protected asset: archive, trash and permanent delete are disabled until protection is removed in Lifecycle & Protection.
           </div>
          ) : null}
          <div className="flex flex-wrap gap-2">
           {selectedAsset.metadata?.trashedAt || String(selectedAsset.metadata?.lifecycle || "").toUpperCase() === "TRASHED" ? (
            <>
             <SubToolboxInnerActionButton label="Restore from Trash" iconName="checklist" tone="green" onClick={() => restoreAsset(selectedAsset)} />
             <SubToolboxInnerActionButton label="Delete Permanently" iconName="x" tone="pink" onClick={() => permanentlyDeleteAsset(selectedAsset)} disabled={!canMutateVaultAsset(selectedAsset, "permanent-delete")} />
            </>
           ) : selectedAsset.metadata?.archivedAt || String(selectedAsset.metadata?.lifecycle || "").toUpperCase() === "ARCHIVED" ? (
            <>
             <SubToolboxInnerActionButton label="Restore from Archive" iconName="checklist" tone="green" onClick={() => restoreAsset(selectedAsset)} />
             <SubToolboxInnerActionButton label="Move to Trash" iconName="x" tone="pink" onClick={() => trashAsset(selectedAsset)} disabled={!canMutateVaultAsset(selectedAsset, "trash")} />
            </>
           ) : (
            <>
             <SubToolboxInnerActionButton label="Archive Asset" iconName="archive" tone="cyan" onClick={() => archiveAsset(selectedAsset)} disabled={!canMutateVaultAsset(selectedAsset, "archive")} />
             <SubToolboxInnerActionButton label="Move to Trash" iconName="x" tone="pink" onClick={() => trashAsset(selectedAsset)} disabled={!canMutateVaultAsset(selectedAsset, "trash")} />
            </>
           )}
          </div>
         </div>
         <div>
          <div className="mb-2 text-xs font-black uppercase opacity-60">Collection Membership</div>
          <div className="flex flex-col gap-2">
           {selectedCollectionMemberships.length ? selectedCollectionMemberships.map((collection) => (
            <div key={collection.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
             <SubToolboxInnerActionButton
              label={`${collection.role === "brand-kit" ? "★ " : ""}${collection.name}`}
              iconName="collection"
              tone={collection.role === "brand-kit" ? "yellow" : "cyan"}
              onClick={() => setActiveCollectionId(collection.id)}
             />
             <SubToolboxInnerActionButton
              label="Remove from Collection"
              iconName="x"
              tone="pink"
              onClick={() => removeSelectedAssetFromCollection(collection.id)}
             />
            </div>
           )) : (
            <StudioTextBox size="standard" role="status" aria-live="polite">{"This asset is not in a manual collection yet."}</StudioTextBox>
           )}
           {manualCollections.length ? (
            <>
             <SubToolboxSelect
              value={targetCollectionId}
              aria-label="Collection for selected asset"
              onChange={(event) => setTargetCollectionId(event.target.value)}
             >
              <option value="">SELECT COLLECTION</option>
              {manualCollections.map((collection) => (
               <option key={collection.id} value={collection.id}>
                {collection.role === "brand-kit" ? "★ " : ""}{collection.name}
               </option>
              ))}
             </SubToolboxSelect>
             <SubToolboxInnerActionButton
              label="Add Asset to Collection"
              iconName="plus"
              tone="green"
              onClick={addSelectedAssetToCollection}
              disabled={!targetCollectionId}
             />
            </>
           ) : null}
          </div>
         </div>
         <div>
          <div className="mb-2 text-xs font-black uppercase opacity-60">Needs Attention</div>
          {attentionReasons.length ? (
           <div className="mb-2 flex flex-col gap-1">
            {attentionReasons.map((reason) => (
             <div key={reason} className="text-xs font-bold">• {reason}</div>
            ))}
           </div>
          ) : (
           <StudioTextBox size="standard" role="status" aria-live="polite">{"No current organization or review issues."}</StudioTextBox>
          )}
          <div className="mt-2 flex flex-col gap-2">
           <StudioTextArea
            sizeVariant="compact"
            value={attentionNoteDraft}
            placeholder="Review note…"
            aria-label="Vault review note"
            onChange={(event) => setAttentionNoteDraft(event.target.value)}
           />
           {selectedAsset.metadata?.needsAttention === true ? (
            <SubToolboxInnerActionButton
             label="Clear Review Flag"
             iconName="checklist"
             tone="green"
             onClick={clearSelectedAssetReviewFlag}
            />
           ) : (
            <SubToolboxInnerActionButton
             label="Flag for Review"
             iconName="flag"
             tone="orange"
             onClick={flagSelectedAssetForReview}
            />
           )}
          </div>
         </div>
         <div>
          <div className="mb-2 text-xs font-black uppercase opacity-60">Spectrum Tags</div>
          <div className="flex flex-wrap gap-1">
           {(selectedAsset.tags || []).map((tag) => (
            <StudioSpectrumTag key={tag} label={tag} spectrumKey={tag} />
           ))}
          </div>
         </div>
         {selectedAsset.kind === "image" || String(selectedAsset.mimeType || "").startsWith("image/") ? (
          <section aria-label="Suggested tags" data-vault-suggested-tags className="flex flex-col gap-2">
           <div className="text-xs font-black uppercase opacity-60">Suggested Tags</div>
           {serverCapabilities.visionTags.available ? (
            <SubToolboxInnerActionButton
             label={tagSuggestion?.assetId === selectedAsset.id && tagSuggestion.status === "loading" ? "Suggesting…" : "Suggest Tags"}
             iconName="sparkles"
             tone="cyan"
             disabled={tagSuggestion?.assetId === selectedAsset.id && tagSuggestion.status === "loading"}
             onClick={() => void suggestTagsForAsset(selectedAsset)}
            />
           ) : (
            <StudioTextBox size="standard" role="status">{`Tag suggestions are unavailable: ${serverCapabilities.visionTags.reason || "the Vault API server did not report them."}`}</StudioTextBox>
           )}
           {tagSuggestion?.assetId === selectedAsset.id ? (
            <div role="status" aria-live="polite" className="flex flex-col gap-2">
             <div className="text-[11px] font-bold opacity-75">{tagSuggestion.message}</div>
             {tagSuggestion.description ? <div className="text-xs">{tagSuggestion.description}</div> : null}
             {tagSuggestion.proposal?.tags.length ? (
              <>
               <div className="flex flex-wrap gap-1">
                {tagSuggestion.proposal.tags.map((tag) => <StudioSpectrumTag key={tag} label={tag} spectrumKey={tag} />)}
               </div>
               <div className="grid grid-cols-2 gap-2">
                <SubToolboxInnerActionButton label="Accept Suggestions" iconName="checklist" tone="green" onClick={() => acceptTagSuggestion(selectedAsset)} />
                <SubToolboxInnerActionButton label="Dismiss" iconName="x" tone="pink" onClick={() => setTagSuggestion(null)} />
               </div>
              </>
             ) : null}
            </div>
           ) : null}
          </section>
         ) : null}
         {selectedAsset?.kind === "video" ? (
          <section aria-label="Proxy derivative" data-vault-proxy-task className="flex flex-col gap-2">
           <div className="text-xs font-black uppercase opacity-60">Proxy Derivative</div>
           {serverCapabilities.videoProcessor.available ? (
            <SubToolboxInnerActionButton label="Generate Proxy" iconName="layers" tone="blue" onClick={() => void generateProxyForAsset(selectedAsset)} />
           ) : (
            <StudioTextBox size="standard" role="status">{`Proxy generation is unavailable: ${serverCapabilities.videoProcessor.reason || "the Vault API server did not report a video processor."}`}</StudioTextBox>
           )}
          </section>
         ) : null}
         {selectedAsset && (selectedAsset.kind === "video" || selectedAsset.kind === "audio") ? (
          <div>
           <div className="mb-2 text-xs font-black uppercase opacity-60">Transcript Acquisition</div>
           {selectedYouTubeVideoId ? (
            <div className="flex flex-col gap-2">
             <div className="text-xs font-bold opacity-60">
              YOUTUBE VIDEO · {selectedYouTubeVideoId}
             </div>
             <SubToolboxInnerActionButton
              label="Acquire YouTube Transcript"
              iconName="database"
              tone="green"
              onClick={() => void acquireTranscriptForAsset(selectedAsset)}
             />
            </div>
           ) : (
            serverCapabilities.transcription.available ? (
             <div className="flex flex-col gap-2">
              <div className="text-xs font-bold opacity-60">LOCAL FILE · server speech-to-text{serverCapabilities.transcription.model ? ` · ${serverCapabilities.transcription.model}` : ""}</div>
              <SubToolboxInnerActionButton
               label="Transcribe Local File"
               iconName="database"
               tone="green"
               onClick={() => void acquireTranscriptForAsset(selectedAsset)}
              />
             </div>
            ) : (
             <StudioTextBox size="standard" role="status" aria-live="polite">{`No YouTube video ID is available for this asset, and local-file transcription is unavailable: ${serverCapabilities.transcription.reason || "the Vault API server did not report it."}`}</StudioTextBox>
            )
           )}
          </div>
         ) : null}
         {(captionSourceAsset || activeCaptionAsset) ? (
          <div>
           <div className="mb-2 text-xs font-black uppercase opacity-60">Captions & Transcript</div>
           <div className="flex flex-col gap-2">
            {captionLines.map((line, index) => (
             <div key={line.id} className="grid grid-cols-[72px_72px_minmax(0,1fr)_auto] gap-2">
              <SubToolboxInput
               type="number"
               min={0}
               step={100}
               value={line.startMs}
               aria-label={`Caption ${index + 1} start milliseconds`}
               onChange={(event) => patchCaptionLine(line.id, { startMs: Number(event.target.value) || 0 })}
              />
              <SubToolboxInput
               type="number"
               min={0}
               step={100}
               value={line.endMs}
               aria-label={`Caption ${index + 1} end milliseconds`}
               onChange={(event) => patchCaptionLine(line.id, { endMs: Number(event.target.value) || 0 })}
              />
              <SubToolboxInput
               value={line.text}
               placeholder={`Caption line ${index + 1}`}
               aria-label={`Caption ${index + 1} text`}
               onChange={(event) => patchCaptionLine(line.id, { text: event.target.value })}
              />
              <SubToolboxInnerActionButton
               label="×"
               iconName="x"
               tone="pink"
               onClick={() => removeCaptionLine(line.id)}
              />
             </div>
            ))}
            <SubToolboxInnerActionButton
             label="Add Caption Line"
             iconName="plus"
             tone="cyan"
             onClick={addCaptionLine}
            />
            <SubToolboxInnerActionButton
             label="Save Caption Artifact"
             iconName="archive"
             tone="green"
             onClick={saveCaptionArtifact}
             disabled={!captionLines.length}
            />
            <div className="grid grid-cols-2 gap-2">
             <SubToolboxInnerActionButton
              label="Export SRT"
              iconName="database"
              tone="yellow"
              onClick={() => downloadCaptionText("srt")}
              disabled={!captionLines.length}
             />
             <SubToolboxInnerActionButton
              label="Export VTT"
              iconName="database"
              tone="yellow"
              onClick={() => downloadCaptionText("vtt")}
              disabled={!captionLines.length}
             />
            </div>
            <SubToolboxInnerActionButton
             label="Create Script From Transcript"
             iconName="edit"
             tone="purple"
             onClick={createScriptFromTranscript}
             disabled={!captionLines.some((line) => line.text.trim())}
            />
           </div>
          </div>
         ) : null}
         {selectedAsset.kind === "image" ? (
          <div>
           <div className="mb-2 text-xs font-black uppercase opacity-60">Find Similar</div>
           {selectedAsset.metadata?.perceptualHash ? (
            selectedSimilarAssets.length ? (
             <div className="flex flex-col gap-2">
              {selectedSimilarAssets.slice(0, 8).map((asset) => (
               <SubToolboxInnerActionButton
                key={asset.id}
                label={asset.name}
                iconName="search"
                tone="cyan"
                onClick={() => setSelectedAssetIds([asset.id])}
               />
              ))}
             </div>
            ) : (
             <StudioTextBox size="standard" role="status" aria-live="polite">{"No visually similar imported images are currently indexed."}</StudioTextBox>
            )
           ) : (
            <StudioTextBox size="standard" role="status" aria-live="polite">{"This image predates local perceptual indexing. Re-import or replace its preview source to generate a similarity fingerprint."}</StudioTextBox>
           )}
          </div>
         ) : null}
         <div>
          <div className="mb-2 text-xs font-black uppercase opacity-60">Lineage</div>
          {selectedLineage.length > 1 ? (
           <div className="flex flex-col gap-2">
            {selectedLineage.map((asset, index) => (
             <SubToolboxInnerActionButton
              key={asset.id}
              label={`${index === 0 ? "CURRENT" : `PARENT ${index}`} · ${asset.name}`}
              iconName="layers"
              tone={index === 0 ? "pink" : "cyan"}
              onClick={() => setSelectedAssetIds([asset.id])}
             />
            ))}
           </div>
          ) : (
           <StudioTextBox size="standard" role="status" aria-live="polite">{"No parent lineage is recorded for this asset."}</StudioTextBox>
          )}
         </div>
         <div>
          <div className="mb-2 text-xs font-black uppercase opacity-60">Custom Fields</div>
          <div className="flex flex-col gap-2">
           <div className="grid grid-cols-[minmax(0,1fr)_120px] gap-2">
            <SubToolboxInput
             value={customFieldName}
             onChange={(event) => setCustomFieldName(event.target.value)}
             placeholder="FIELD NAME"
             aria-label="Custom field name"
             onKeyDown={(event) => {
              if (event.key === "Enter") createCustomField()
             }}
            />
            <SubToolboxSelect
             value={customFieldType}
             aria-label="Custom field type"
             onChange={(event) => setCustomFieldType(event.target.value as VaultCustomFieldType)}
            >
             <option value="text">TEXT</option>
             <option value="number">NUMBER</option>
             <option value="date">DATE</option>
             <option value="boolean">BOOLEAN</option>
            </SubToolboxSelect>
           </div>
           <SubToolboxInnerActionButton
            label="Create Custom Field"
            iconName="plus"
            tone="green"
            onClick={createCustomField}
            disabled={!customFieldName.trim()}
           />
           {customFields.map((field) => {
            const values = selectedAsset.metadata?.customFields
            const currentValue = values && typeof values === "object" && !Array.isArray(values)
             ? (values as Record<string, unknown>)[field.id]
             : undefined
            return (
             <div key={field.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
              <div className="min-w-0">
               <div className="mb-1 text-[10px] font-black uppercase opacity-60">{field.name}</div>
               {field.type === "boolean" ? (
                <SubToolboxSelect
                 value={currentValue === true ? "true" : currentValue === false ? "false" : ""}
                 aria-label={`Custom field ${field.name}`}
                 onChange={(event) => {
                  if (!event.target.value) {
                   setVaultCustomFieldValue(selectedAsset.id, field.id, null)
                   setRefreshTick((value) => value + 1)
                   return
                  }
                  updateCustomFieldValue(selectedAsset, field.id, field.type, event.target.value === "true")
                 }}
                >
                 <option value="">UNSET</option>
                 <option value="true">TRUE</option>
                 <option value="false">FALSE</option>
                </SubToolboxSelect>
               ) : (
                <SubToolboxInput
                 type={field.type === "number" ? "number" : field.type === "date" ? "date" : "text"}
                 value={currentValue == null ? "" : String(currentValue)}
                 aria-label={`Custom field ${field.name}`}
                 onChange={(event) => updateCustomFieldValue(
                  selectedAsset,
                  field.id,
                  field.type,
                  event.target.value,
                 )}
                />
               )}
              </div>
              <SubToolboxInnerActionButton
               label="×"
               iconName="x"
               tone="pink"
               onClick={() => removeCustomField(field.id)}
               aria-label={`Delete custom field ${field.name}`}
              />
             </div>
            )
           })}
          </div>
         </div>
         <div>
          <div className="mb-2 text-xs font-black uppercase opacity-60">Lifecycle & Protection</div>
          <div className="flex flex-col gap-2">
           <SubToolboxSelect
            value={String(selectedAsset.metadata?.lifecycle || "DRAFT")}
            aria-label="Asset lifecycle"
            onChange={(event) => updateAssetLifecycle(selectedAsset, event.target.value as VaultAssetLifecycle)}
           >
            {["DRAFT", "CANDIDATE", "APPROVED", "FINAL", "GOLDEN", "SUPERSEDED"].map((value) => (
             <option key={value} value={value}>{value}</option>
            ))}
           </SubToolboxSelect>
           <SubToolboxInnerActionButton
            label={(selectedAsset.metadata?.protected === true || (String(selectedAsset.metadata?.lifecycle || "").toUpperCase() === "GOLDEN" && selectedAsset.metadata?.protected !== false))
             ? "Unlock Protected Asset"
             : "Protect Asset"}
            iconName="checklist"
            tone="purple"
            onClick={() => toggleAssetProtection(selectedAsset)}
           />
          </div>
         </div>
         <div>
          <div className="mb-2 text-xs font-black uppercase opacity-60">Usage</div>
          {selectedUsage.length ? (
           <div className="flex flex-col gap-2">
            {selectedUsage.map((usage) => (
             <div key={usage.contentBuildId} className="text-xs font-bold">
              <div className="font-black uppercase">{usage.projectName || usage.contentBuildId}</div>
              <div className="opacity-60">
               {usage.stage.toUpperCase()}
               {usage.selectedSlots.length ? ` · SELECTED: ${usage.selectedSlots.join(", ").toUpperCase()}` : ""}
              </div>
             </div>
            ))}
           </div>
          ) : (
           <StudioTextBox size="standard" role="status" aria-live="polite">{"This asset is not attached to a ContentBuild yet."}</StudioTextBox>
          )}
         </div>
         {Array.isArray(selectedAsset.metadata?.imagePalette)
          && selectedAsset.metadata.imagePalette.length ? (
          <div>
           <div className="mb-2 text-xs font-black uppercase opacity-60">Color Palette</div>
           <div className="flex flex-wrap gap-2">
            {(selectedAsset.metadata.imagePalette as string[]).map((color) => (
             <button
              key={color}
              type="button"
              title={color}
              aria-label={`Copy palette color ${color}`}
              onClick={() => {
               if (navigator.clipboard?.writeText) void navigator.clipboard.writeText(color)
              }}
              className="flex items-center gap-2 border-[2px] border-current px-2 py-1 text-[10px] font-black uppercase"
             >
              <span
               aria-hidden="true"
               className="h-4 w-4 border-[2px] border-current"
               style={{ backgroundColor: color }}
              />
              {color}
             </button>
            ))}
           </div>
          </div>
         ) : null}
         {(selectedAsset.metadata?.exifMake
          || selectedAsset.metadata?.exifModel
          || selectedAsset.metadata?.exifDateTimeOriginal
          || typeof selectedAsset.metadata?.exifOrientation === "number") ? (
          <div>
           <div className="mb-2 text-xs font-black uppercase opacity-60">EXIF Metadata</div>
           <div className="grid grid-cols-2 gap-2 text-xs font-bold">
            {selectedAsset.metadata?.exifMake ? (
             <div><div className="font-black uppercase">Make</div><div className="opacity-60">{String(selectedAsset.metadata.exifMake)}</div></div>
            ) : null}
            {selectedAsset.metadata?.exifModel ? (
             <div><div className="font-black uppercase">Model</div><div className="opacity-60">{String(selectedAsset.metadata.exifModel)}</div></div>
            ) : null}
            {typeof selectedAsset.metadata?.exifOrientation === "number" ? (
             <div><div className="font-black uppercase">Orientation</div><div className="opacity-60">{String(selectedAsset.metadata.exifOrientation)}</div></div>
            ) : null}
            {selectedAsset.metadata?.exifDateTimeOriginal ? (
             <div><div className="font-black uppercase">Captured</div><div className="opacity-60">{String(selectedAsset.metadata.exifDateTimeOriginal)}</div></div>
            ) : null}
           </div>
          </div>
         ) : null}
         <div>
          <div className="mb-2 text-xs font-black uppercase opacity-60">Rights & License</div>
          <div className="flex flex-col gap-2">
           <SubToolboxInput
            defaultValue={rightsLicense}
            placeholder="LICENSE · owned / licensed / CC / public domain"
            aria-label="Asset license"
            onBlur={(event) => updateAssetRights(selectedAsset, { license: event.target.value })}
           />
           <SubToolboxInput
            defaultValue={rightsSource}
            placeholder="SOURCE / ATTRIBUTION"
            aria-label="Asset rights source"
            onBlur={(event) => updateAssetRights(selectedAsset, { rightsSource: event.target.value })}
           />
           <SubToolboxInput
            type="date"
            defaultValue={rightsExpiry}
            aria-label="Asset rights expiry"
            onBlur={(event) => updateAssetRights(selectedAsset, { rightsExpiry: event.target.value })}
           />
           <StudioTextArea
            sizeVariant="compact"
            defaultValue={rightsRestrictions}
            placeholder="Usage restrictions, territory, platform, attribution notes…"
            aria-label="Asset rights restrictions"
            onBlur={(event) => updateAssetRights(selectedAsset, { rightsRestrictions: event.target.value })}
           />
           {selectedAssetRightsFindings.length ? (
            <div className="flex flex-col gap-1" aria-label="Rights review findings">
             {selectedAssetRightsFindings.map((finding) => (
              <div key={finding.code} data-rights-finding={finding.code} className="border border-current/30 px-2 py-1 text-xs font-bold">
               <span className="font-black uppercase">{finding.severity} · </span>{finding.message}
              </div>
             ))}
            </div>
           ) : <div className="text-xs font-black uppercase">Rights fields have no current findings.</div>}
          </div>
         </div>
         {(typeof selectedAsset.metadata?.width === "number"
          || typeof selectedAsset.metadata?.durationSeconds === "number") ? (
          <div className="grid grid-cols-2 gap-3">
           {typeof selectedAsset.metadata?.width === "number" && typeof selectedAsset.metadata?.height === "number" ? (
            <div>
             <div className="text-xs font-black uppercase opacity-60">Dimensions</div>
             <div className="text-sm font-black uppercase">
              {String(selectedAsset.metadata.width)}×{String(selectedAsset.metadata.height)}
             </div>
            </div>
           ) : null}
           {typeof selectedAsset.metadata?.durationSeconds === "number" ? (
            <div>
             <div className="text-xs font-black uppercase opacity-60">Duration</div>
             <div className="text-sm font-black uppercase">
              {Number(selectedAsset.metadata.durationSeconds).toFixed(1)}s
             </div>
            </div>
           ) : null}
          </div>
         ) : null}
         {selectedAssetOperations.length ? (
          <section aria-label="Recent asset operation receipts" className="border-t-[3px] border-current pt-3">
           <div className="mb-2 text-xs font-black uppercase opacity-60">Recent Operation Receipts</div>
           {selectedAssetOperations.map((operation) => (
            <div key={operation.id} data-operation-status={operation.status} className="mb-1 border border-current/30 px-2 py-1 text-xs">
             <div className="font-black uppercase">{operation.label} · {operation.status}</div>
             <div className="opacity-70">{operation.receipt || operation.error || "No completion receipt yet."}</div>
            </div>
           ))}
          </section>
         ) : null}
         <div>
          <div className="text-xs font-black uppercase opacity-60">Updated</div>
          <div className="text-sm font-bold">{new Date(selectedAsset.updatedAt).toLocaleString()}</div>
         </div>
        </div>
       ) : (
        <StudioTextBox size="standard" role="status" aria-live="polite">{"Select an asset to inspect its metadata and provenance."}</StudioTextBox>
       )}
      </SubToolbox>
       </div>
     </div>
    </div>
   </Toolbox>
  </main>
 )
}

export default CreatorVaultOS