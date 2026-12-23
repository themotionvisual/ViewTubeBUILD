/** Exclusive group + multi project link helpers (organization simplification). */
import type { VaultAsset } from "@/types"
import { updateVaultAsset } from "./vaultAdapter"

/** Exclusive group assignment: asset lives in at most one group. */
export const setVaultAssetGroup = (
  id: string,
  groupId: string | null,
): VaultAsset | null => updateVaultAsset(id, { groupId })

/** Tag-like multi project links on an asset. */
export const setVaultAssetProjectIds = (
  id: string,
  projectIds: string[],
): VaultAsset | null => {
  const unique = Array.from(new Set(projectIds.map((v) => String(v).trim()).filter(Boolean)))
  return updateVaultAsset(id, { projectIds: unique })
}

export const assetMatchesProjectIds = (
  asset: Pick<VaultAsset, "projectId" | "projectName" | "projectIds">,
  projectIds: string[],
): boolean => {
  if (!projectIds.length) return true
  const wanted = new Set(projectIds.map(String))
  const linked = Array.isArray(asset.projectIds) ? asset.projectIds : []
  return Boolean(
    (asset.projectId && wanted.has(String(asset.projectId)))
    || (asset.projectName && wanted.has(String(asset.projectName)))
    || linked.some((id) => wanted.has(String(id))),
  )
}

export const assetMatchesGroupId = (
  asset: Pick<VaultAsset, "groupId">,
  groupId: string | null | undefined,
  ungrouped?: boolean,
): boolean => {
  if (ungrouped) return !asset.groupId
  if (groupId == null || groupId === "") return true
  return asset.groupId === groupId
}
