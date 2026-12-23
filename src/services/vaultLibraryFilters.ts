export type VaultLibraryTagOption = {
  value: string
  label: string
  count: number
}

type TaggedAsset = { id: string; tags?: string[] }
/** Legacy multi-membership collections (assetIds on the group). */
type LegacyGroupRecord = { id: string; assetIds: string[] }
/** Exclusive-location assets (groupId on the asset). */
type ExclusiveGroupedAsset = { id: string; groupId?: string | null }

export const normalizeVaultLibraryTag = (tag: string): string =>
  tag.trim().toLocaleLowerCase()

export const buildVaultTagOptions = (
  assets: TaggedAsset[],
): VaultLibraryTagOption[] => {
  const options = new Map<string, VaultLibraryTagOption>()
  for (const asset of assets) {
    const seenOnAsset = new Set<string>()
    for (const rawTag of asset.tags || []) {
      const value = normalizeVaultLibraryTag(String(rawTag))
      if (!value || seenOnAsset.has(value)) continue
      seenOnAsset.add(value)
      const current = options.get(value)
      if (current) current.count += 1
      else options.set(value, { value, label: String(rawTag).trim(), count: 1 })
    }
  }
  return [...options.values()].sort((a, b) => a.value.localeCompare(b.value))
}

export const migrateSelectedTags = (
  legacyTag: string | null | undefined,
  selectedTags: string[] | null | undefined,
): string[] => {
  const values = [legacyTag || "", ...(selectedTags || [])]
  const seen = new Set<string>()
  const result: string[] = []
  for (const raw of values) {
    const label = String(raw || "").trim()
    const key = normalizeVaultLibraryTag(label)
    if (!key || seen.has(key)) continue
    seen.add(key)
    result.push(label)
  }
  return result
}

/**
 * Resolve selected groups to an asset allow-list.
 * Prefers exclusive asset.groupId when any asset carries it; otherwise falls
 * back to legacy collection assetIds membership.
 * "ungrouped" means assets with no groupId / not in any live group.
 * Null means no group filter is active.
 */
export const resolveGroupAllowList = (
  groups: LegacyGroupRecord[],
  selectedGroupIds: string[],
  assets: Array<{ id: string; groupId?: string | null }>,
): string[] | null => {
  if (!selectedGroupIds.length) return null
  const selected = new Set(selectedGroupIds)
  const includeUngrouped = selected.has("ungrouped")
  const usesExclusive = assets.some((asset) => asset.groupId != null && String(asset.groupId).length > 0)

  if (usesExclusive) {
    const membership = new Set<string>()
    for (const asset of assets) {
      const gid = asset.groupId ? String(asset.groupId) : ""
      if (gid && selected.has(gid)) membership.add(asset.id)
      else if (includeUngrouped && !gid) membership.add(asset.id)
    }
    return [...membership]
  }

  const liveAssetIds = new Set(assets.map((asset) => asset.id))
  const membership = new Set<string>()
  for (const group of groups) {
    if (!selected.has(group.id)) continue
    for (const id of group.assetIds || []) {
      if (liveAssetIds.has(id)) membership.add(id)
    }
  }
  if (includeUngrouped) {
    const groupedIds = new Set(groups.flatMap((group) => group.assetIds || []))
    for (const asset of assets) if (!groupedIds.has(asset.id)) membership.add(asset.id)
  }
  return [...membership]
}

/** Live counts for exclusive groupId assets (preferred) or legacy membership. */
export const countAssetsPerGroup = (
  groups: Array<{ id: string; assetIds?: string[] }>,
  assets: ExclusiveGroupedAsset[],
): Map<string, number> => {
  const counts = new Map<string, number>()
  for (const g of groups) counts.set(g.id, 0)
  let ungrouped = 0
  const usesExclusive = assets.some((a) => a.groupId != null && String(a.groupId).length > 0)
  if (usesExclusive) {
    for (const asset of assets) {
      const gid = asset.groupId ? String(asset.groupId) : ""
      if (!gid) {
        ungrouped += 1
        continue
      }
      counts.set(gid, (counts.get(gid) || 0) + 1)
    }
  } else {
    const live = new Set(assets.map((a) => a.id))
    for (const g of groups) {
      const n = (g.assetIds || []).filter((id) => live.has(id)).length
      counts.set(g.id, n)
    }
    const grouped = new Set(groups.flatMap((g) => g.assetIds || []))
    ungrouped = assets.filter((a) => !grouped.has(a.id)).length
  }
  counts.set("ungrouped", ungrouped)
  return counts
}
