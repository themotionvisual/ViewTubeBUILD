export type VaultLibraryTagOption = {
  value: string
  label: string
  count: number
}

type TaggedAsset = { id: string; tags?: string[] }
/** Legacy multi-membership collections (assetIds on the group). */
type LegacyGroupRecord = { id: string; assetIds?: string[]; parentId?: string | null }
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
 * Resolve selected Groups to an asset allow-list across migration states.
 * A valid canonical asset.groupId wins; legacy membership is used only when
 * no valid canonical Group is present, with the first legacy Group winning.
 * "ungrouped" means no valid canonical or legacy Group placement exists.
 * Null means no Group filter is active.
 */
export const resolveGroupAllowList = (
 groups: LegacyGroupRecord[],
 selectedGroupIds: string[],
 assets: Array<{ id: string; groupId?: string | null }>,
): string[] | null => {
 if (!selectedGroupIds.length) return null
 const selected = new Set(selectedGroupIds)
 const liveGroupIds = new Set(groups.map((group) => group.id))
 const parentByGroup = new Map(groups.map((group) => [group.id, group.parentId || null]))
 const isWithinSelectedGroup = (groupId: string) => {
  let cursor: string | null = groupId
  const seen = new Set<string>()
  while (cursor && !seen.has(cursor)) {
   if (selected.has(cursor)) return true
   seen.add(cursor)
   cursor = parentByGroup.get(cursor) || null
  }
  return false
 }
 const legacyGroupByAsset = new Map<string, string>()
 for (const group of groups) {
  for (const id of group.assetIds || []) {
   if (id && !legacyGroupByAsset.has(id)) legacyGroupByAsset.set(id, group.id)
  }
 }
 const membership = new Set<string>()
 for (const asset of assets) {
  const canonicalId = asset.groupId ? String(asset.groupId) : ""
  const groupId = canonicalId && liveGroupIds.has(canonicalId)
   ? canonicalId
   : legacyGroupByAsset.get(asset.id) || ""
  if (groupId && isWithinSelectedGroup(groupId)) membership.add(asset.id)
  else if (!groupId && selected.has("ungrouped")) membership.add(asset.id)
 }
 return [...membership]
}

/** Live counts across canonical and legacy Group records without double-counting assets. */
export const countAssetsPerGroup = (
 groups: Array<{ id: string; assetIds?: string[]; parentId?: string | null }>,
 assets: ExclusiveGroupedAsset[],
): Map<string, number> => {
 const counts = new Map<string, number>()
 const liveGroupIds = new Set(groups.map((group) => group.id))
 const parentByGroup = new Map(groups.map((group) => [group.id, group.parentId || null]))
 for (const group of groups) counts.set(group.id, 0)
 const legacyGroupByAsset = new Map<string, string>()
 for (const group of groups) {
  for (const id of group.assetIds || []) {
   if (id && !legacyGroupByAsset.has(id)) legacyGroupByAsset.set(id, group.id)
  }
 }
 let ungrouped = 0
 for (const asset of assets) {
  const canonicalId = asset.groupId ? String(asset.groupId) : ""
  const groupId = canonicalId && liveGroupIds.has(canonicalId)
   ? canonicalId
   : legacyGroupByAsset.get(asset.id) || ""
  if (groupId) {
   let cursor: string | null = groupId
   const seen = new Set<string>()
   while (cursor && !seen.has(cursor)) {
    seen.add(cursor)
    counts.set(cursor, (counts.get(cursor) || 0) + 1)
    cursor = parentByGroup.get(cursor) || null
   }
  } else ungrouped += 1
 }
 counts.set("ungrouped", ungrouped)
 return counts
}
