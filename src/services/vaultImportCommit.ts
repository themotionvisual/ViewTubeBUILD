/**
 * Commit staged Vault imports to permanent assets.
 * Prefer this over inline CreatorVaultOS createImportedRecords so exclusive
 * groups and project links stay consistent with the organization model.
 */
import type { VaultAsset } from "../types"
import { createImportedVaultAssets } from "./vaultAdapter"
import { setVaultAssetGroup, setVaultAssetProjectIds } from "./vaultAssetOrganization"
import { assignVaultAssetsToGroups } from "./vaultManualCollections"
import type { PendingVaultImport } from "./vaultImport"

export type MaterializeImportContext = {
  /** Map project id → display name when resolving staged metadata. */
  resolveProjectName?: (projectId: string) => string | null
  /** Also mirror exclusive group into legacy collection membership lists. */
  syncLegacyCollections?: boolean
}

const exclusiveGroupId = (item: PendingVaultImport): string | null => {
  if (item.groupId) return item.groupId
  if (item.groupIds?.length) return item.groupIds[0] || null
  return null
}

/**
 * Write ready pending rows into the Vault.
 * Skips rows with duplicateAssetId or preflightError (caller should filter, but we double-check).
 */
export const materializePendingVaultImports = (
  items: PendingVaultImport[],
  mode: "direct" | "staged",
  ctx: MaterializeImportContext = {},
): { created: VaultAsset[]; held: PendingVaultImport[] } => {
  const ready = items.filter(
    (item) => !item.metadata?.duplicateAssetId && !item.metadata?.preflightError,
  )
  const held = items.filter(
    (item) => item.metadata?.duplicateAssetId || item.metadata?.preflightError,
  )
  if (!ready.length) return { created: [], held }

  const created = createImportedVaultAssets(
    ready.map((item) => {
      const metaProjectId =
        typeof item.metadata?.projectId === "string" ? item.metadata.projectId : null
      const projectId = item.projectId || metaProjectId
      const projectName =
        item.projectName
        || (projectId && ctx.resolveProjectName ? ctx.resolveProjectName(projectId) : null)
        || (typeof item.metadata?.projectName === "string" ? item.metadata.projectName : null)
      const groupId = exclusiveGroupId(item)
      const projectIds = Array.from(
        new Set([...(item.projectIds || []), projectId].filter(Boolean).map(String)),
      )

      return {
        name: item.name,
        kind: item.kind,
        source: "imported" as const,
        projectId: projectId || null,
        projectName: projectName || null,
        projectIds,
        groupId,
        toolId: "creator-vault-os" as const,
        generationId: null,
        driveFileId: null,
        folderId: null,
        url: item.previewUrl,
        previewUrl: item.previewUrl,
        mimeType: item.mimeType,
        tags: item.tags,
        metadata: {
          ...item.metadata,
          byteSize: item.size,
          ingestSource: "vault-import",
          importMode: mode,
          importedAt: Date.now(),
        },
      }
    }),
  )

  // Harden exclusive group + projects on the written records
  ready.forEach((item, index) => {
    const asset = created[index]
    if (!asset) return
    const groupId = exclusiveGroupId(item)
    if (groupId) setVaultAssetGroup(asset.id, groupId)
    const projectIds = Array.from(
      new Set([...(item.projectIds || []), item.projectId].filter(Boolean).map(String)),
    )
    if (projectIds.length) setVaultAssetProjectIds(asset.id, projectIds)
  })

  if (ctx.syncLegacyCollections !== false) {
    const byGroup = new Map<string, string[]>()
    ready.forEach((item, index) => {
      const groupId = exclusiveGroupId(item)
      const asset = created[index]
      if (!groupId || !asset) return
      const list = byGroup.get(groupId) || []
      list.push(asset.id)
      byGroup.set(groupId, list)
    })
    if (byGroup.size) {
      assignVaultAssetsToGroups(
        [...byGroup.entries()].map(([groupId, assetIds]) => ({ groupId, assetIds })),
      )
    }
  }

  return { created, held }
}

export const importSummaryLine = (created: number, held: PendingVaultImport[]): string => {
  const dups = held.filter((i) => i.metadata?.duplicateAssetId).length
  const failed = held.filter((i) => i.metadata?.preflightError).length
  return `${created} imported · ${dups} duplicates to review · ${failed} failed`
}
