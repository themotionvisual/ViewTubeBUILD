import type { VaultAssetKind } from "@/types"
import { listVaultCollections } from "./vaultManualCollections"
import { migrateSelectedTags } from "./vaultLibraryFilters"
import { migrateVaultOrganizationExclusiveGroups } from "./vaultOrganizationMigration"

export type VaultWorkspaceViewMode = "grid" | "masonry" | "filmstrip" | "lineage" | "list" | "timeline"
export type VaultWorkspaceSort = "updated-desc" | "updated-asc" | "name-asc" | "name-desc" | "created-desc" | "created-asc" | "kind-asc" | "kind-desc" | "size-desc" | "size-asc" | "tags-asc"
export type VaultWorkspaceDensity = "comfortable" | "compact"
export type VaultAssetOperationsMode = "search" | "batch" | "groups" | "tools"
export type VaultImportTagsMode = "tags" | "import"
export type VaultWorkspaceModuleId =
 | "navigator"
 | "explorer"
 | "workspace-notes"
 | "asset-operations"
 | "import-tags"
 | "text-editor"
 | "asset-library"
 | "image-workbench"
 | "video-workbench"
 | "compare-versions"
 | "task-center"
 | "health-center"
 | "relationship-review"
 | "inspector"

// Organization simplification 2026-12-23: library + specialist workbenches.
// Retired from default order: import-tags, health-center, relationship-review, inspector, workspace-notes.
export const DEFAULT_VAULT_MODULE_ORDER: VaultWorkspaceModuleId[] = [
 "asset-library",
 "image-workbench",
 "video-workbench",
 "compare-versions",
 "text-editor",
 "task-center",
]

/** Modules removed from Vault chrome (typed for migration of saved workspaces). */
export const RETIRED_VAULT_MODULES: VaultWorkspaceModuleId[] = [
 "import-tags",
 "health-center",
 "relationship-review",
 "inspector",
 "workspace-notes",
 "navigator",
 "explorer",
 "asset-operations",
]

export const DEFAULT_VAULT_VISIBLE_MODULES: VaultWorkspaceModuleId[] = [
 "asset-library",
 "text-editor",
]

export const VAULT_WORKSPACE_PICKER_MODULES: VaultWorkspaceModuleId[] = DEFAULT_VAULT_MODULE_ORDER.filter(
 (id) => id !== "workspace-notes",
)

const PREVIOUS_DEFAULT_VAULT_VISIBLE_MODULES = [
 "asset-library",
 "image-workbench",
 "video-workbench",
 "compare-versions",
 "import-tags",
 "text-editor",
 "workspace-notes",
 "task-center",
 "health-center",
 "relationship-review",
 "inspector",
].join("|")

const PREVIOUS_DEFAULT_VAULT_MODULE_ORDER = [
 "workspace-notes", "import-tags", "text-editor", "asset-library", "image-workbench", "video-workbench",
 "compare-versions", "task-center", "health-center", "relationship-review", "inspector",
].join("|")

const LEGACY_FULL_PAGE_MODULES = new Set<VaultWorkspaceModuleId>([
 "navigator",
 "explorer",
 "asset-operations",
])

export interface VaultWorkspaceState {
 query: string
 /** @deprecated Read-only migration field; use selectedTags. */
 selectedTag: string | null
 selectedTags: string[]
 customTags: string[]
 tagRenames: Record<string, string>
 selectedGroupIds: string[]
 tagMatch: "any" | "all"
 filterKind: "all" | VaultAssetKind
 source: "all" | "local" | "drive" | "generated" | "project" | "imported"
 sort: VaultWorkspaceSort
 special: "active" | "recent" | "generated" | "inbox" | "favorites" | "archive" | "trash"
 filterLifecycle: string
 filterOrientation: "all" | "landscape" | "portrait" | "square"
 filterUpdatedFrom: string
 filterUpdatedTo: string
 filterMimeType: string
 filterMinWidth: string
 filterMinHeight: string
 filterMinDuration: string
 filterMaxDuration: string
 filterMinBytesMb: string
 filterMaxBytesMb: string
 assetOperationsMode: VaultAssetOperationsMode
 importTagsMode: VaultImportTagsMode
 viewMode: VaultWorkspaceViewMode
 density: VaultWorkspaceDensity
 arrangeMode: boolean
 visibleModules: VaultWorkspaceModuleId[]
 moduleOrder: VaultWorkspaceModuleId[]
}

const STORAGE_KEY = "vt_creator_vault_workspace_v1"

export const DEFAULT_VAULT_WORKSPACE_STATE: VaultWorkspaceState = {
 query: "",
 selectedTag: null,
 selectedTags: [],
 customTags: [],
 tagRenames: {},
 selectedGroupIds: [],
 tagMatch: "any",
 filterKind: "all",
 source: "all",
 sort: "updated-desc",
 special: "active",
 filterLifecycle: "all",
 filterOrientation: "all",
 filterUpdatedFrom: "",
 filterUpdatedTo: "",
 filterMimeType: "",
 filterMinWidth: "",
 filterMinHeight: "",
 filterMinDuration: "",
 filterMaxDuration: "",
 filterMinBytesMb: "",
 filterMaxBytesMb: "",
 assetOperationsMode: "search",
 importTagsMode: "tags",
 viewMode: "grid",
 density: "comfortable",
 arrangeMode: false,
 visibleModules: [...DEFAULT_VAULT_VISIBLE_MODULES],
 moduleOrder: [...DEFAULT_VAULT_MODULE_ORDER],
}

const canUseStorage = () => typeof window !== "undefined" && typeof localStorage !== "undefined"

export const readVaultWorkspaceState = (): VaultWorkspaceState => {
 if (!canUseStorage()) return DEFAULT_VAULT_WORKSPACE_STATE
 try {
  try { migrateVaultOrganizationExclusiveGroups() } catch { /* one-time org migration */ }
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return DEFAULT_VAULT_WORKSPACE_STATE
  const parsed = JSON.parse(raw) as Partial<VaultWorkspaceState>
  const normalizeModules = (items: unknown[]): VaultWorkspaceModuleId[] => {
   const next: VaultWorkspaceModuleId[] = []
   for (const raw of items) {
    const id = String(raw)
    const normalized = id === "spectrum-tags" || id === "import-station"
     ? "import-tags"
     : id === "batch-processor"
      ? "asset-operations"
      : id
    if (LEGACY_FULL_PAGE_MODULES.has(normalized as VaultWorkspaceModuleId)) continue
    if (!DEFAULT_VAULT_MODULE_ORDER.includes(normalized as VaultWorkspaceModuleId)) continue
    if (!next.includes(normalized as VaultWorkspaceModuleId)) next.push(normalized as VaultWorkspaceModuleId)
   }
   return next
  }

  const rawVisible = Array.isArray(parsed.visibleModules) ? parsed.visibleModules : [...DEFAULT_VAULT_VISIBLE_MODULES]
  const rawOrder = Array.isArray(parsed.moduleOrder) ? parsed.moduleOrder : []
  const RETIRED_MODULE_IDS = new Set(["navigator", "explorer", "asset-operations", "spectrum-tags", "import-station", "batch-processor"])
  const legacyWorkspace = parsed.importTagsMode == null
   || [...rawVisible, ...rawOrder].some((id) => RETIRED_MODULE_IDS.has(String(id)))
  const visibleSeed = legacyWorkspace
   ? [...rawVisible, "text-editor", "image-workbench", "video-workbench"]
   : rawVisible
  const orderSeed = legacyWorkspace
   ? [...rawOrder, "text-editor"]
   : rawOrder
  const stripRetired = (items: VaultWorkspaceModuleId[]) =>
   items.filter((id) => !RETIRED_VAULT_MODULES.includes(id) && DEFAULT_VAULT_MODULE_ORDER.includes(id))
  let visibleModules = stripRetired(
   rawVisible.join("|") === PREVIOUS_DEFAULT_VAULT_VISIBLE_MODULES
    ? [...DEFAULT_VAULT_VISIBLE_MODULES]
    : normalizeModules(visibleSeed),
  )
  if (!visibleModules.includes("asset-library")) visibleModules = ["asset-library", ...visibleModules]
  const storedOrder = normalizeModules(orderSeed)
  const moduleOrderRaw = storedOrder.length > 0 && storedOrder.join("|") !== PREVIOUS_DEFAULT_VAULT_MODULE_ORDER
   ? storedOrder
   : [...DEFAULT_VAULT_MODULE_ORDER]
  const moduleOrder = stripRetired(moduleOrderRaw).length
   ? stripRetired(moduleOrderRaw)
   : [...DEFAULT_VAULT_MODULE_ORDER]

  const rawOperationsMode = String(parsed.assetOperationsMode || "")
  const assetOperationsMode: VaultAssetOperationsMode = (
   ["search", "batch", "groups", "tools"] as VaultAssetOperationsMode[]
  ).includes(rawOperationsMode as VaultAssetOperationsMode)
   ? rawOperationsMode as VaultAssetOperationsMode
   : "search"
  const rawImportTagsMode = String(parsed.importTagsMode || "")
  const importTagsMode: VaultImportTagsMode = rawImportTagsMode === "import"
   || rawOperationsMode === "import"
   ? "import"
   : "tags"

  const selectedTags = migrateSelectedTags(parsed.selectedTag, parsed.selectedTags)
  const customTags = Array.from(new Set((Array.isArray(parsed.customTags) ? parsed.customTags : []).map((tag) => String(tag).trim()).filter(Boolean)))
  const tagRenames = parsed.tagRenames && typeof parsed.tagRenames === "object" && !Array.isArray(parsed.tagRenames)
   ? Object.fromEntries(Object.entries(parsed.tagRenames).map(([key, value]) => [String(key), String(value).trim()]).filter(([, value]) => value))
   : {}
  const availableGroupIds = new Set(listVaultCollections().map((group) => group.id))
  const selectedGroupIds = Array.from(new Set(
   (Array.isArray(parsed.selectedGroupIds) ? parsed.selectedGroupIds : [])
    .map((id) => String(id))
    .filter((id) => id === "ungrouped" || availableGroupIds.has(id)),
  ))
  const tagMatch = parsed.tagMatch === "all" ? "all" : "any"

  return {
   ...DEFAULT_VAULT_WORKSPACE_STATE,
   ...parsed,
   selectedTags,
   customTags,
   tagRenames,
   selectedGroupIds,
   tagMatch,
   assetOperationsMode,
   importTagsMode,
   visibleModules,
   moduleOrder,
  }
 } catch {
  return DEFAULT_VAULT_WORKSPACE_STATE
 }
}

export const writeVaultWorkspaceState = (state: VaultWorkspaceState): void => {
 if (!canUseStorage()) return
 localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

/** Add a contextual module to the current visible set without reordering or duplicating existing entries. */
export const revealVaultWorkspaceModule = (
 visibleModules: VaultWorkspaceModuleId[],
 moduleId: VaultWorkspaceModuleId,
): VaultWorkspaceModuleId[] => (
 visibleModules.includes(moduleId) ? visibleModules : [...visibleModules, moduleId]
)
