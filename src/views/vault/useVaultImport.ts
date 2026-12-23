/**
 * React hook wrapping the Vault import pipeline for CreatorVaultOS or the tray.
 * Keeps exclusive groupId / tags / projectIds rules in one place.
 */
import { useCallback, useRef, useState } from "react"
import {
  addTagsToPending,
  clearPendingPreviews,
  setGroupOnPending,
  setProjectsOnPending,
  stageVaultFiles,
  type PendingVaultImport,
  type VaultImportStageOptions,
} from "../../services/vaultImport"
import {
  importSummaryLine,
  materializePendingVaultImports,
  type MaterializeImportContext,
} from "../../services/vaultImportCommit"
import {
  collectFilesFromDataTransfer,
  filesFromFileList,
} from "../../services/vaultImportFiles"

export type VaultImportProgress = {
  phase: "idle" | "collecting" | "staging" | "committing"
  collected: number
  staged: number
  message: string | null
}

export type UseVaultImportOptions = {
  defaultTags?: string[]
  defaultGroupId?: string | null
  materializeContext?: MaterializeImportContext
  onImported?: (count: number) => void
}

export const useVaultImport = (options: UseVaultImportOptions = {}) => {
  const {
    defaultTags = [],
    defaultGroupId = null,
    materializeContext,
    onImported,
  } = options

  const [pending, setPending] = useState<PendingVaultImport[]>([])
  const [progress, setProgress] = useState<VaultImportProgress>({
    phase: "idle",
    collected: 0,
    staged: 0,
    message: null,
  })
  const sourceFilesRef = useRef<Map<string, File>>(new Map())

  const stageFileArray = useCallback(
    async (files: File[], extra?: VaultImportStageOptions) => {
      if (!files.length) return
      setProgress({
        phase: "staging",
        collected: files.length,
        staged: 0,
        message: `Staging ${files.length} file${files.length === 1 ? "" : "s"}…`,
      })
      const { pending: rows, filesById } = await stageVaultFiles(files, {
        tags: extra?.tags || defaultTags,
        groupId: extra?.groupId ?? defaultGroupId,
        projectId: extra?.projectId,
        projectName: extra?.projectName,
        projectIds: extra?.projectIds,
      })
      rows.forEach((row) => {
        const file = filesById.get(row.id)
        if (file) sourceFilesRef.current.set(row.id, file)
      })
      if (extra?.skipReview) {
        setProgress((p) => ({ ...p, phase: "committing", message: "Ingesting…" }))
        const { created, held } = materializePendingVaultImports(
          rows,
          "direct",
          materializeContext,
        )
        clearPendingPreviews(rows.filter((r) => !held.some((h) => h.id === r.id)))
        rows.forEach((r) => {
          if (!held.some((h) => h.id === r.id)) sourceFilesRef.current.delete(r.id)
        })
        setPending(held)
        setProgress({
          phase: "idle",
          collected: 0,
          staged: held.length,
          message: importSummaryLine(created.length, held),
        })
        onImported?.(created.length)
        return
      }
      setPending((prev) => [...prev, ...rows])
      setProgress({
        phase: "idle",
        collected: files.length,
        staged: rows.length,
        message: `Staged ${rows.length} file${rows.length === 1 ? "" : "s"}`,
      })
    },
    [defaultGroupId, defaultTags, materializeContext, onImported],
  )

  const stageFromFileList = useCallback(
    async (list: FileList | File[] | null, extra?: VaultImportStageOptions) => {
      await stageFileArray(filesFromFileList(list), extra)
    },
    [stageFileArray],
  )

  const stageFromDataTransfer = useCallback(
    async (dataTransfer: DataTransfer, extra?: VaultImportStageOptions) => {
      setProgress({
        phase: "collecting",
        collected: 0,
        staged: 0,
        message: "Reading dropped files and folders…",
      })
      const files = await collectFilesFromDataTransfer(dataTransfer, (count) => {
        setProgress((p) => ({
          ...p,
          phase: "collecting",
          collected: count,
          message: `Found ${count} file${count === 1 ? "" : "s"}…`,
        }))
      })
      await stageFileArray(files, extra)
    },
    [stageFileArray],
  )

  const applyTags = useCallback((tags: string[], ids: string[] | null = null) => {
    setPending((items) => addTagsToPending(items, ids, tags))
  }, [])

  const applyGroup = useCallback((groupId: string | null, ids: string[] | null = null) => {
    setPending((items) => setGroupOnPending(items, ids, groupId))
  }, [])

  const applyProjects = useCallback(
    (projectIds: string[], ids: string[] | null = null, projectName?: string | null) => {
      setPending((items) => setProjectsOnPending(items, ids, projectIds, projectName))
    },
    [],
  )

  const ingestAll = useCallback(() => {
    setProgress((p) => ({ ...p, phase: "committing", message: "Ingesting…" }))
    const { created, held } = materializePendingVaultImports(
      pending,
      "staged",
      materializeContext,
    )
    const committed = pending.filter((r) => !held.some((h) => h.id === r.id))
    clearPendingPreviews(committed)
    committed.forEach((r) => sourceFilesRef.current.delete(r.id))
    setPending(held)
    setProgress({
      phase: "idle",
      collected: 0,
      staged: held.length,
      message: importSummaryLine(created.length, held),
    })
    onImported?.(created.length)
    return { created, held }
  }, [materializeContext, onImported, pending])

  const removePending = useCallback((id: string) => {
    setPending((items) => {
      const gone = items.find((i) => i.id === id)
      if (gone) clearPendingPreviews([gone])
      return items.filter((i) => i.id !== id)
    })
    sourceFilesRef.current.delete(id)
  }, [])

  const clearPending = useCallback(() => {
    clearPendingPreviews(pending)
    pending.forEach((p) => sourceFilesRef.current.delete(p.id))
    setPending([])
    setProgress({ phase: "idle", collected: 0, staged: 0, message: null })
  }, [pending])

  return {
    pending,
    setPending,
    progress,
    sourceFilesRef,
    stageFromFileList,
    stageFromDataTransfer,
    applyTags,
    applyGroup,
    applyProjects,
    ingestAll,
    removePending,
    clearPending,
    busy: progress.phase !== "idle",
  }
}
