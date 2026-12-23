/**
 * Library-integrated Vault import tray.
 * Drop files or folders → stage → apply tags / one group → ingest.
 */
import React, { useRef, useState } from "react"
import { formatImportBytes } from "../../services/vaultImport"
import { listVaultGroups } from "../../services/vaultGroups"
import { useVaultImport } from "./useVaultImport"

type Props = {
  onImported?: (count: number) => void
  defaultTags?: string[]
  defaultGroupId?: string | null
  className?: string
}

export const VaultImportTray: React.FC<Props> = ({
  onImported,
  defaultTags = [],
  defaultGroupId = null,
  className,
}) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [skipReview, setSkipReview] = useState(false)
  const [applyTags, setApplyTags] = useState("")
  const [applyGroupId, setApplyGroupId] = useState(defaultGroupId || "")
  const [dragOver, setDragOver] = useState(false)

  const {
    pending,
    progress,
    busy,
    stageFromFileList,
    stageFromDataTransfer,
    applyTags: applyTagsToPending,
    applyGroup,
    ingestAll,
    removePending,
    clearPending,
  } = useVaultImport({
    defaultTags,
    defaultGroupId,
    onImported,
  })

  const groups = listVaultGroups()

  const onChoose = (list: FileList | null) => {
    void stageFromFileList(list, { skipReview })
  }

  const onDrop = (event: React.DragEvent) => {
    event.preventDefault()
    setDragOver(false)
    void stageFromDataTransfer(event.dataTransfer, { skipReview })
  }

  const onApplyTags = () => {
    const tags = applyTags
      .split(/[,\n]/)
      .map((t) => t.trim())
      .filter(Boolean)
    if (!tags.length) return
    applyTagsToPending(tags, null)
    setApplyTags("")
  }

  return (
    <div
      className={className}
      data-vault-import-tray
      onDragOver={(e) => {
        e.preventDefault()
        setDragOver(true)
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
    >
      <div className="text-xs font-black uppercase opacity-60">Import</div>
      <p className="text-xs font-bold opacity-70">
        Drop a shoot folder, footage, thumbnails, audio, or scripts. Tags are many; group is one location.
      </p>

      <div
        className={
          "mt-2 flex flex-col items-center justify-center gap-2 rounded-xl border-[3px] border-dashed border-current px-4 py-6 " +
          (dragOver ? "bg-[#BAFF12]/40" : "bg-[#E9EAEC]")
        }
      >
        <button
          type="button"
          className="border-[2.5px] border-current rounded-lg px-3 py-1.5 text-xs font-black uppercase bg-[#18C5EF] shadow-[3px_3px_0_#050505]"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
        >
          {busy ? "Working…" : "Choose files"}
        </button>
        <span className="text-[10px] font-bold opacity-50">or drop files / folders here</span>
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          accept="image/*,video/*,audio/*,.pdf,.md,.txt,.srt,.vtt,.json,.zip,.doc,.docx"
          onChange={(e) => {
            onChoose(e.target.files)
            e.target.value = ""
          }}
        />
      </div>

      <label className="mt-2 flex items-center gap-2 text-xs font-bold">
        <input
          type="checkbox"
          checked={skipReview}
          onChange={(e) => setSkipReview(e.target.checked)}
        />
        Skip review — ingest immediately
      </label>

      {progress.phase !== "idle" && (
        <div className="mt-2 text-xs font-bold opacity-80" role="status" aria-live="polite">
          {progress.message}
          {progress.phase === "collecting" && progress.collected > 0
            ? ` (${progress.collected})`
            : ""}
        </div>
      )}

      {pending.length > 0 && (
        <>
          <div className="mt-3 flex flex-col gap-2 border-[3px] border-current rounded-xl p-2">
            <div className="text-[10px] font-black uppercase opacity-60">Apply to all staged</div>
            <div className="flex flex-wrap gap-2">
              <input
                className="flex-1 min-w-[120px] border-[2px] border-current rounded-lg px-2 py-1 text-xs font-bold"
                value={applyTags}
                onChange={(e) => setApplyTags(e.target.value)}
                placeholder="tags, comma separated"
                aria-label="Apply tags to all"
              />
              <button
                type="button"
                className="border-[2px] border-current rounded-lg px-2 py-1 text-[10px] font-black uppercase"
                onClick={onApplyTags}
              >
                Add tags
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                className="flex-1 border-[2px] border-current rounded-lg px-2 py-1 text-xs font-black uppercase"
                value={applyGroupId}
                onChange={(e) => setApplyGroupId(e.target.value)}
                aria-label="Apply group to all"
              >
                <option value="">Ungrouped</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="border-[2px] border-current rounded-lg px-2 py-1 text-[10px] font-black uppercase"
                onClick={() => applyGroup(applyGroupId || null, null)}
              >
                Set group
              </button>
            </div>
          </div>

          <ul className="mt-2 max-h-56 overflow-auto flex flex-col gap-1">
            {pending.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-2 border-[2px] border-current rounded-lg px-2 py-1 text-xs"
              >
                {item.previewUrl && item.kind === "image" ? (
                  <img
                    src={item.previewUrl}
                    alt=""
                    className="h-8 w-8 object-cover rounded border border-current"
                  />
                ) : (
                  <span className="text-[10px] font-black uppercase opacity-50 w-8">{item.kind}</span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="truncate font-black">{item.name}</div>
                  <div className="text-[10px] font-bold opacity-60">
                    {formatImportBytes(item.size)}
                    {item.tags.length ? ` · ${item.tags.join(", ")}` : ""}
                    {item.groupId ? " · grouped" : ""}
                    {item.metadata?.duplicateAssetId ? " · DUPLICATE" : ""}
                    {item.metadata?.preflightError
                      ? ` · ${String(item.metadata.preflightError)}`
                      : ""}
                  </div>
                </div>
                <button
                  type="button"
                  className="text-[10px] font-black uppercase text-[#F72E91]"
                  onClick={() => removePending(item.id)}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              className="border-[2.5px] border-current rounded-lg px-3 py-1.5 text-xs font-black uppercase bg-[#BAFF12] shadow-[3px_3px_0_#050505]"
              onClick={() => ingestAll()}
              disabled={
                busy
                || !pending.some(
                  (i) => !i.metadata?.duplicateAssetId && !i.metadata?.preflightError,
                )
              }
            >
              Ingest all ({pending.length})
            </button>
            <button
              type="button"
              className="border-[2.5px] border-current rounded-lg px-3 py-1.5 text-xs font-black uppercase"
              onClick={clearPending}
              disabled={busy}
            >
              Clear tray
            </button>
          </div>
        </>
      )}

      {progress.phase === "idle" && progress.message && (
        <div className="mt-2 text-xs font-bold" role="status">
          {progress.message}
        </div>
      )}
    </div>
  )
}

export default VaultImportTray
