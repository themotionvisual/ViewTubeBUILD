export type PublisherWorkingMetadataState = {
  projectId: string
  title: string
  description: string
  tags: string
  category: string
  visibility: "public" | "private" | "unlisted"
  publishAt: string
  audience: boolean | null
  timestamps: string
  location: string
  community: boolean
  aiUse: boolean
  playlistIds: string
  updatedAt: string
}

export type PublisherToolPreferences = {
  showFieldActions: boolean
  workspaceMode: "write" | "create"
}

const WORKING_STATE_KEY = "viewtube:publisher-working-state:v1"
const TOOL_PREFERENCES_KEY = "viewtube:publisher-tool-preferences:v1"

const canUseStorage = () => {
  try {
    return typeof localStorage !== "undefined"
  } catch {
    return false
  }
}

const readJson = <T,>(key: string, fallback: T): T => {
  if (!canUseStorage()) return fallback
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

const writeJson = (key: string, value: unknown) => {
  if (!canUseStorage()) return
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Working drafts are convenience state. Canonical package writes stay on Project/ContentBuild/Video Package.
  }
}

const asVisibility = (value: unknown): PublisherWorkingMetadataState["visibility"] =>
  value === "public" || value === "unlisted" ? value : "private"

export const normalizePublisherWorkingState = (
  projectId: string,
  input: Partial<PublisherWorkingMetadataState> = {},
): PublisherWorkingMetadataState => ({
  projectId,
  title: typeof input.title === "string" ? input.title : "",
  description: typeof input.description === "string" ? input.description : "",
  tags: typeof input.tags === "string" ? input.tags : "",
  category: typeof input.category === "string" && input.category.trim() ? input.category : "22",
  visibility: asVisibility(input.visibility),
  publishAt: typeof input.publishAt === "string" ? input.publishAt : "",
  audience: input.audience === true || input.audience === false ? input.audience : null,
  timestamps: typeof input.timestamps === "string" ? input.timestamps : "",
  location: typeof input.location === "string" ? input.location : "",
  community: Boolean(input.community),
  aiUse: input.aiUse !== false,
  playlistIds: typeof input.playlistIds === "string" ? input.playlistIds : "",
  updatedAt: typeof input.updatedAt === "string" ? input.updatedAt : new Date().toISOString(),
})

export const readPublisherWorkingState = (projectId: string | null | undefined): PublisherWorkingMetadataState | null => {
  if (!projectId) return null
  const store = readJson<Record<string, PublisherWorkingMetadataState>>(WORKING_STATE_KEY, {})
  const stored = store[projectId]
  if (!stored || stored.projectId !== projectId) return null
  return normalizePublisherWorkingState(projectId, stored)
}

export const writePublisherWorkingState = (
  projectId: string,
  input: Partial<PublisherWorkingMetadataState>,
): PublisherWorkingMetadataState => {
  const next = normalizePublisherWorkingState(projectId, { ...input, updatedAt: new Date().toISOString() })
  const store = readJson<Record<string, PublisherWorkingMetadataState>>(WORKING_STATE_KEY, {})
  store[projectId] = next
  writeJson(WORKING_STATE_KEY, store)
  return next
}

export const readPublisherToolPreferences = (): PublisherToolPreferences => {
  const stored = readJson<Partial<PublisherToolPreferences>>(TOOL_PREFERENCES_KEY, {})
  return {
    showFieldActions: stored.showFieldActions !== false,
    workspaceMode: stored.workspaceMode === "create" ? "create" : "write",
  }
}

export const writePublisherToolPreferences = (
  input: Partial<PublisherToolPreferences>,
): PublisherToolPreferences => {
  const next = {
    ...readPublisherToolPreferences(),
    ...input,
    workspaceMode: input.workspaceMode === "create" ? "create" as const : input.workspaceMode === "write" ? "write" as const : readPublisherToolPreferences().workspaceMode,
  }
  writeJson(TOOL_PREFERENCES_KEY, next)
  return next
}

export const resetPublisherWorkingStateForTests = () => {
  if (!canUseStorage()) return
  localStorage.removeItem(WORKING_STATE_KEY)
  localStorage.removeItem(TOOL_PREFERENCES_KEY)
}
