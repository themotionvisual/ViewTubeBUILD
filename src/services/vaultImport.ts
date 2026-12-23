/**
 * Vault asset import system.
 * Stage files → optional review (tags / one group / project links) → commit to vault.
 * Organization: many tags, one exclusive groupId, many projectIds.
 */
import type { VaultAsset, VaultAssetKind } from "../types"
import { createImportedVaultAssets, findVaultDuplicateByHash, listVaultAssets } from "./vaultAdapter"

export type PendingVaultImport = {
  id: string
  name: string
  kind: VaultAssetKind
  mimeType: string | null
  size: number
  tags: string[]
  /** Exclusive folder location (one group). */
  groupId: string | null
  /** @deprecated multi-group staging; prefer groupId. Kept for migration of in-flight UI. */
  groupIds: string[]
  projectIds: string[]
  projectId: string | null
  projectName: string | null
  metadata: Record<string, unknown>
  previewUrl: string | null
}

export type VaultImportStageOptions = {
  tags?: string[]
  groupId?: string | null
  projectId?: string | null
  projectName?: string | null
  projectIds?: string[]
  /** Skip staging tray and write assets immediately. */
  skipReview?: boolean
}

export type VaultImportCommitResult = {
  created: VaultAsset[]
  skipped: PendingVaultImport[]
  errors: Array<{ id: string; message: string }>
}

const EXTENSION_KIND: Record<string, VaultAssetKind> = {
  avif: "image", bmp: "image", gif: "image", heic: "image", jpeg: "image", jpg: "image",
  png: "image", svg: "image", tif: "image", tiff: "image", webp: "image",
  mov: "video", mp4: "video", m4v: "video", mkv: "video", webm: "video", avi: "video",
  mp3: "audio", m4a: "audio", aac: "audio", flac: "audio", ogg: "audio", wav: "audio",
  ttf: "font", otf: "font", woff: "font", woff2: "font",
  json: "json",
  csv: "document", doc: "document", docx: "document", md: "document", pdf: "document",
  rtf: "document", txt: "document", xls: "document", xlsx: "document", zip: "document",
  srt: "document", vtt: "document",
}

const kindFromMimeType = (mimeType: string): VaultAssetKind | null => {
  const mime = mimeType.toLowerCase().trim()
  if (!mime || mime === "application/octet-stream" || mime === "binary/octet-stream") return null
  if (mime.startsWith("image/")) return "image"
  if (mime.startsWith("video/")) return "video"
  if (mime.startsWith("audio/")) return "audio"
  if (mime.startsWith("font/") || mime.includes("font") || mime.includes("woff")) return "font"
  if (mime.includes("json")) return "json"
  if (
    mime.startsWith("text/")
    || mime.includes("pdf")
    || mime.includes("zip")
    || mime.includes("word")
    || mime.includes("spreadsheet")
  ) return "document"
  return null
}

export const inferVaultAssetKind = (file: File): VaultAssetKind => {
  const mimeKind = kindFromMimeType(file.type)
  if (mimeKind) return mimeKind
  const extension = file.name.split(".").pop()?.toLowerCase() || ""
  return EXTENSION_KIND[extension] || "other"
}

/** Byte-signature fallback for files whose MIME and extension are missing or generic. */
export const inferVaultAssetKindFromFile = async (file: File): Promise<VaultAssetKind> => {
  const inferred = inferVaultAssetKind(file)
  if (inferred !== "other" || typeof file.slice !== "function") return inferred
  let bytes: Uint8Array
  try {
    bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer())
  } catch {
    return inferred
  }
  const ascii = (start: number, length: number) => String.fromCharCode(...bytes.slice(start, start + length))
  if (bytes[0] === 0x89 && ascii(1, 3) === "PNG") return "image"
  if (ascii(0, 3) === "GIF") return "image"
  if (ascii(0, 2) === "BM") return "image"
  if (ascii(0, 4) === "RIFF" && ascii(8, 4) === "WEBP") return "image"
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image"
  if (bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04) return "document"
  if (ascii(0, 4) === "%PDF") return "document"
  if (ascii(0, 4) === "wOFF" || ascii(0, 4) === "wOF2") return "font"
  if (ascii(0, 4) === "OTTO" || ascii(0, 4) === "true" || ascii(0, 4) === "typ1") return "font"
  if (bytes[0] === 0x00 && bytes[1] === 0x01 && bytes[2] === 0x00 && bytes[3] === 0x00) return "font"
  if (ascii(0, 3) === "ID3" || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)) return "audio"
  if (ascii(0, 4) === "OggS" || ascii(0, 4) === "fLaC") return "audio"
  if (ascii(4, 4) === "ftyp") return "video"
  return "other"
}

export const normalizeVaultTag = (tag: string): string => tag.trim().toLocaleLowerCase()

const mergeTags = (current: string[], additions: string[]): string[] => {
  const next = [...current]
  const seen = new Set(current.map(normalizeVaultTag).filter(Boolean))
  for (const raw of additions) {
    const tag = raw.trim()
    const key = normalizeVaultTag(tag)
    if (!key || seen.has(key)) continue
    seen.add(key)
    next.push(tag)
  }
  return next
}

const resolveExclusiveGroupId = (
  groupId: string | null | undefined,
  groupIds: string[] | undefined,
): string | null => {
  if (groupId) return groupId
  if (groupIds && groupIds.length) return groupIds[0] || null
  return null
}

export const addTagsToPending = (
  items: PendingVaultImport[],
  ids: string[] | null,
  tags: string[],
): PendingVaultImport[] => {
  const targets = ids ? new Set(ids) : null
  return items.map((item) =>
    targets && !targets.has(item.id)
      ? item
      : { ...item, tags: mergeTags(item.tags, tags) },
  )
}

/** Apply one exclusive group to staged rows (ids null = all). */
export const setGroupOnPending = (
  items: PendingVaultImport[],
  ids: string[] | null,
  groupId: string | null,
): PendingVaultImport[] => {
  const targets = ids ? new Set(ids) : null
  return items.map((item) =>
    targets && !targets.has(item.id)
      ? item
      : {
          ...item,
          groupId,
          groupIds: groupId ? [groupId] : [],
        },
  )
}

/** @deprecated multi-group; uses first id only. Prefer setGroupOnPending. */
export const addGroupsToPending = (
  items: PendingVaultImport[],
  ids: string[] | null,
  groupIds: string[],
): PendingVaultImport[] => setGroupOnPending(items, ids, groupIds[0] || null)

export const setProjectsOnPending = (
  items: PendingVaultImport[],
  ids: string[] | null,
  projectIds: string[],
  projectName?: string | null,
): PendingVaultImport[] => {
  const targets = ids ? new Set(ids) : null
  const unique = Array.from(new Set(projectIds.map(String).filter(Boolean)))
  return items.map((item) =>
    targets && !targets.has(item.id)
      ? item
      : {
          ...item,
          projectIds: unique,
          projectId: unique[0] || item.projectId,
          projectName: projectName ?? item.projectName,
        },
  )
}

export const createPendingVaultImport = (
  file: File,
  tags: string[] = [],
  id: string = crypto.randomUUID(),
  metadata: Record<string, unknown> = {},
  previewUrl: string | null = null,
  detectedKind: VaultAssetKind = inferVaultAssetKind(file),
  options: {
    groupId?: string | null
    projectId?: string | null
    projectName?: string | null
    projectIds?: string[]
  } = {},
): PendingVaultImport => {
  const groupId = options.groupId ?? null
  const projectIds = Array.from(
    new Set([...(options.projectIds || []), options.projectId].filter(Boolean).map(String)),
  )
  return {
    id,
    name: file.name,
    kind: detectedKind,
    mimeType: file.type || null,
    size: file.size,
    tags: mergeTags([], tags),
    groupId,
    groupIds: groupId ? [groupId] : [],
    projectIds,
    projectId: options.projectId || projectIds[0] || null,
    projectName: options.projectName || null,
    metadata: { ...metadata },
    previewUrl,
  }
}

export const updatePendingVaultImport = (
  item: PendingVaultImport,
  patch: Partial<Omit<PendingVaultImport, "id" | "kind">>,
): PendingVaultImport => {
  const groupId =
    patch.groupId !== undefined
      ? patch.groupId
      : patch.groupIds
        ? resolveExclusiveGroupId(null, patch.groupIds)
        : item.groupId
  return {
    ...item,
    ...patch,
    id: item.id,
    kind: item.kind,
    tags: patch.tags ? mergeTags([], patch.tags) : item.tags,
    groupId,
    groupIds: groupId ? [groupId] : [],
    projectIds: patch.projectIds
      ? Array.from(new Set(patch.projectIds.map(String).filter(Boolean)))
      : item.projectIds || [],
    metadata: patch.metadata ? { ...item.metadata, ...patch.metadata } : item.metadata,
  }
}

const hashFile = async (file: File): Promise<string | null> => {
  if (typeof crypto === "undefined" || !crypto.subtle) return null
  try {
    const buffer = await file.arrayBuffer()
    const digest = await crypto.subtle.digest("SHA-256", buffer)
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")
  } catch {
    return null
  }
}

const previewForFile = (file: File): string | null => {
  if (typeof URL === "undefined" || !URL.createObjectURL) return null
  const kind = inferVaultAssetKind(file)
  if (kind === "image" || kind === "video" || kind === "audio") {
    try {
      return URL.createObjectURL(file)
    } catch {
      return null
    }
  }
  return null
}

/** Stage files into pending rows with type inference, optional hash duplicate check, previews. */
export const stageVaultFiles = async (
  files: FileList | File[] | null,
  options: VaultImportStageOptions = {},
): Promise<{ pending: PendingVaultImport[]; filesById: Map<string, File> }> => {
  const list = files ? Array.from(files as FileList | File[]) : []
  const filesById = new Map<string, File>()
  const pending: PendingVaultImport[] = []
  const defaultTags = options.tags || []

  for (const file of list) {
    if (!(file instanceof File) || file.size < 0) continue
    const id = crypto.randomUUID()
    const kind = await inferVaultAssetKindFromFile(file)
    const contentHash = await hashFile(file)
    const metadata: Record<string, unknown> = {
      byteSize: file.size,
      originalName: file.name,
    }
    if (contentHash) {
      metadata.contentHash = contentHash
      const dup = findVaultDuplicateByHash(contentHash)
      if (dup) {
        metadata.duplicateAssetId = dup.id
        metadata.duplicateAssetName = dup.name
      }
    }
    if (file.size === 0) metadata.preflightError = "Empty file"
    if (file.size > 500 * 1024 * 1024) metadata.preflightWarning = "Very large file (>500MB)"

    const item = createPendingVaultImport(
      file,
      defaultTags,
      id,
      metadata,
      previewForFile(file),
      kind,
      {
        groupId: options.groupId ?? null,
        projectId: options.projectId ?? null,
        projectName: options.projectName ?? null,
        projectIds: options.projectIds,
      },
    )
    filesById.set(id, file)
    pending.push(item)
  }

  return { pending, filesById }
}

/** Commit ready staged rows into the Vault as imported assets. */
export const commitPendingVaultImports = (
  items: PendingVaultImport[],
  mode: "direct" | "staged" = "staged",
): VaultImportCommitResult => {
  const ready = items.filter(
    (item) => !item.metadata?.duplicateAssetId && !item.metadata?.preflightError,
  )
  const skipped = items.filter(
    (item) => item.metadata?.duplicateAssetId || item.metadata?.preflightError,
  )
  const errors: VaultImportCommitResult["errors"] = []

  try {
    const created = createImportedVaultAssets(
      ready.map((item) => {
        const groupId = resolveExclusiveGroupId(item.groupId, item.groupIds)
        return {
          name: item.name,
          kind: item.kind,
          source: "imported" as const,
          projectId: item.projectId || null,
          projectName: item.projectName || null,
          projectIds: item.projectIds || [],
          groupId,
          toolId: "creator-vault-os" as const,
          generationId: null,
          driveFileId: null,
          folderId: null,
          url: item.previewUrl,
          previewUrl: item.previewUrl,
          mimeType: item.mimeType,
          tags: mergeTags(item.tags, mode === "direct" ? [] : []),
          metadata: {
            ...item.metadata,
            importMode: mode,
            importedAt: Date.now(),
          },
        }
      }),
    )
    return { created, skipped, errors }
  } catch (e) {
    errors.push({
      id: "batch",
      message: e instanceof Error ? e.message : "Import commit failed",
    })
    return { created: [], skipped, errors }
  }
}

export const revokePendingPreview = (item: PendingVaultImport): void => {
  if (item.previewUrl && typeof URL !== "undefined" && URL.revokeObjectURL) {
    try {
      URL.revokeObjectURL(item.previewUrl)
    } catch {
      /* ignore */
    }
  }
}

export const clearPendingPreviews = (items: PendingVaultImport[]): void => {
  items.forEach(revokePendingPreview)
}

/** Human-readable size for the tray. */
export const formatImportBytes = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`
}

/** Quick stats for YouTuber-facing feedback after ingest. */
export const summarizeImportKinds = (items: PendingVaultImport[]): Record<string, number> => {
  const counts: Record<string, number> = {}
  for (const item of items) {
    counts[item.kind] = (counts[item.kind] || 0) + 1
  }
  return counts
}

/** Existing library size — useful for quota warnings before a large drop. */
export const estimateVaultAssetCount = (): number => listVaultAssets().length
