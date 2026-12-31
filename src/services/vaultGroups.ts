/**
 * Vault Groups — exclusive folder locations (organization simplification 2026-12-23).
 *
 * Rules:
 * - An asset has at most one groupId (or null = ungrouped).
 * - Groups form a tree via parentId (subgroups).
 * - Moving an asset to a group is exclusive: it leaves any previous group.
 * - Membership is stored on the asset record (groupId), not as multi-list membership.
 *
 * Tags and project links remain multi-value and are not handled here.
 */

export type VaultGroup = {
  id: string
  name: string
  parentId: string | null
  color?: string
  createdAt: number
  updatedAt: number
}

const STORAGE_KEY = "vt_creator_vault_groups_v1"

const canUseStorage = () => typeof window !== "undefined" && typeof localStorage !== "undefined"

const readRaw = (): VaultGroup[] => {
  if (!canUseStorage()) return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    if (!Array.isArray(parsed)) return []
    return (parsed as Array<Partial<VaultGroup>>).map((item) => ({
      id: String(item.id || crypto.randomUUID()),
      name: String(item.name || "Untitled Group").trim() || "Untitled Group",
      parentId: item.parentId == null || item.parentId === "" ? null : String(item.parentId),
      color: typeof item.color === "string" ? item.color : undefined,
      createdAt: typeof item.createdAt === "number" ? item.createdAt : Date.now(),
      updatedAt: typeof item.updatedAt === "number" ? item.updatedAt : Date.now(),
    }))
  } catch {
    return []
  }
}

const writeGroups = (items: VaultGroup[]) => {
  if (!canUseStorage()) return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

export const listVaultGroups = (): VaultGroup[] => readRaw()

export const getVaultGroup = (id: string): VaultGroup | null =>
  listVaultGroups().find((g) => g.id === id) || null

/** Reject cycles and missing parents when setting parentId. */
export const wouldCreateGroupCycle = (groupId: string, nextParentId: string | null, groups = listVaultGroups()): boolean => {
  if (!nextParentId) return false
  if (nextParentId === groupId) return true
  const byId = new Map(groups.map((g) => [g.id, g]))
  let cursor: string | null = nextParentId
  const seen = new Set<string>()
  while (cursor) {
    if (cursor === groupId) return true
    if (seen.has(cursor)) return true
    seen.add(cursor)
    cursor = byId.get(cursor)?.parentId ?? null
  }
  return false
}

export const createVaultGroup = (
  name: string,
  parentId: string | null = null,
  id: string = crypto.randomUUID(),
): VaultGroup => {
  const groups = listVaultGroups()
  const existing = groups.find((group) => group.id === id)
  if (existing) return existing
  if (parentId && !groups.some((g) => g.id === parentId)) {
    throw new Error("Parent group does not exist.")
  }
  const normalizedName = name.trim() || "Untitled Group"
  const duplicate = groups.some((group) => (
    group.parentId === parentId && group.name.toLowerCase() === normalizedName.toLowerCase()
  ))
  if (duplicate) throw new Error("A Group with that name already exists under this parent.")
  const now = Date.now()
  const group: VaultGroup = {
    id,
    name: normalizedName,
    parentId,
    createdAt: now,
    updatedAt: now,
  }
  writeGroups([group, ...groups])
  return group
}

export const renameVaultGroup = (id: string, nextName: string): VaultGroup | null => {
  const name = nextName.trim()
  if (!name) return null
  const groups = listVaultGroups()
  const current = groups.find((g) => g.id === id)
  if (!current) return null
  const duplicate = groups.some((g) => g.id !== id && g.parentId === current.parentId && g.name.toLowerCase() === name.toLowerCase())
  if (duplicate) return null
  const updated: VaultGroup = { ...current, name, updatedAt: Date.now() }
  writeGroups(groups.map((g) => (g.id === id ? updated : g)))
  return updated
}

export const reparentVaultGroup = (id: string, parentId: string | null): VaultGroup | null => {
  const groups = listVaultGroups()
  const current = groups.find((g) => g.id === id)
  if (!current) return null
  if (parentId && !groups.some((g) => g.id === parentId)) return null
  if (wouldCreateGroupCycle(id, parentId, groups)) return null
  const updated: VaultGroup = { ...current, parentId, updatedAt: Date.now() }
  writeGroups(groups.map((g) => (g.id === id ? updated : g)))
  return updated
}

/** Delete group and its descendant groups. Callers must ungroup assets that pointed at them. */
export const deleteVaultGroupTree = (id: string): string[] => {
  const groups = listVaultGroups()
  const toRemove = new Set<string>()
  const visit = (gid: string) => {
    toRemove.add(gid)
    groups.filter((g) => g.parentId === gid).forEach((child) => visit(child.id))
  }
  if (!groups.some((g) => g.id === id)) return []
  visit(id)
  writeGroups(groups.filter((g) => !toRemove.has(g.id)))
  return Array.from(toRemove)
}

/** Depth-first tree ordered for sidebar display. */
export const buildVaultGroupTree = (groups = listVaultGroups()): Array<VaultGroup & { depth: number }> => {
  const byParent = new Map<string | null, VaultGroup[]>()
  for (const g of groups) {
    const key = g.parentId
    const list = byParent.get(key) || []
    list.push(g)
    byParent.set(key, list)
  }
  for (const list of byParent.values()) {
    list.sort((a, b) => a.name.localeCompare(b.name))
  }
  const out: Array<VaultGroup & { depth: number }> = []
  const walk = (parentId: string | null, depth: number) => {
    for (const g of byParent.get(parentId) || []) {
      out.push({ ...g, depth })
      walk(g.id, depth + 1)
    }
  }
  walk(null, 0)
  return out
}

export const getVaultGroupPath = (groupId: string | null, groups = listVaultGroups()): VaultGroup[] => {
  if (!groupId) return []
  const byId = new Map(groups.map((g) => [g.id, g]))
  const path: VaultGroup[] = []
  let cursor: string | null = groupId
  const seen = new Set<string>()
  while (cursor && !seen.has(cursor)) {
    seen.add(cursor)
    const g = byId.get(cursor)
    if (!g) break
    path.unshift(g)
    cursor = g.parentId
  }
  return path
}

/**
 * Migrate legacy multi-membership manual collections into exclusive groups.
 * Creates one group per collection name (flat). Does not rewrite assets —
 * callers should set asset.groupId using migrateAssetGroupIdFromCollections.
 */
export const seedGroupsFromManualCollections = (
  collections: Array<{ id: string; name: string }>,
): VaultGroup[] => {
  const existing = listVaultGroups()
  const byId = new Map(existing.map((group) => [group.id, group]))
  const now = Date.now()
  let changed = false
  for (const collection of collections) {
    const id = String(collection.id || "").trim()
    if (!id) continue
    const name = String(collection.name || "").trim() || "Untitled Group"
    const current = byId.get(id)
    if (current) {
      if (current.name !== name) {
        byId.set(id, { ...current, name, updatedAt: now })
        changed = true
      }
      continue
    }
    byId.set(id, {
      id,
      name,
      parentId: null,
      createdAt: now,
      updatedAt: now,
    })
    changed = true
  }
  const synced = [...byId.values()]
  if (changed) writeGroups(synced)
  return synced
}

/**
 * Given legacy collection membership maps (collectionId → assetIds),
 * pick one exclusive groupId per asset (first collection wins).
 */
export const resolveExclusiveGroupIdsFromMemberships = (
  memberships: Array<{ groupId: string; assetIds: string[] }>,
): Map<string, string> => {
  const out = new Map<string, string>()
  for (const { groupId, assetIds } of memberships) {
    for (const assetId of assetIds) {
      if (!assetId || out.has(assetId)) continue
      out.set(assetId, groupId)
    }
  }
  return out
}
