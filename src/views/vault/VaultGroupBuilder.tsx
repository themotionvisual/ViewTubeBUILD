/**
 * Group Builder — create, rename, nest, and delete exclusive Vault groups.
 * Assets have at most one groupId; moving is handled by setVaultAssetGroup.
 */
import React, { useCallback, useMemo, useState } from "react"
import {
  buildVaultGroupTree,
  createVaultGroup,
  deleteVaultGroupTree,
  listVaultGroups,
  reparentVaultGroup,
  renameVaultGroup,
  type VaultGroup,
} from "../../services/vaultGroups"
import { listVaultAssets, updateVaultAsset } from "../../services/vaultAdapter"
import { countAssetsPerGroup } from "../../services/vaultLibraryFilters"
import { setVaultAssetGroup } from "../../services/vaultAssetOrganization"

type Props = {
  selectedAssetIds?: string[]
  onChanged?: () => void
  className?: string
}

export const VaultGroupBuilder: React.FC<Props> = ({
  selectedAssetIds = [],
  onChanged,
  className,
}) => {
  const [tick, setTick] = useState(0)
  const [newName, setNewName] = useState("")
  const [parentId, setParentId] = useState<string>("")
  const [renameId, setRenameId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState("")
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(() => {
    setTick((n) => n + 1)
    onChanged?.()
  }, [onChanged])

  const groups = useMemo(() => {
    void tick
    return listVaultGroups()
  }, [tick])

  const tree = useMemo(() => buildVaultGroupTree(groups), [groups])
  const assets = useMemo(() => {
    void tick
    return listVaultAssets()
  }, [tick])
  const counts = useMemo(() => countAssetsPerGroup(groups, assets), [groups, assets])

  const handleCreate = () => {
    setError(null)
    const name = newName.trim()
    if (!name) {
      setError("Name a group first.")
      return
    }
    try {
      createVaultGroup(name, parentId || null)
      setNewName("")
      refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create group.")
    }
  }

  const handleRename = (id: string) => {
    setError(null)
    const updated = renameVaultGroup(id, renameValue)
    if (!updated) {
      setError("Rename failed (empty or duplicate name under the same parent).")
      return
    }
    setRenameId(null)
    setRenameValue("")
    refresh()
  }

  const handleDelete = (id: string) => {
    setError(null)
    const removed = deleteVaultGroupTree(id)
    if (!removed.length) return
    // Ungroup assets that pointed at deleted groups
    for (const asset of listVaultAssets()) {
      if (asset.groupId && removed.includes(asset.groupId)) {
        updateVaultAsset(asset.id, { groupId: null })
      }
    }
    refresh()
  }

  const handleMoveSelectedHere = (groupId: string) => {
    setError(null)
    if (!selectedAssetIds.length) {
      setError("Select assets in the library first.")
      return
    }
    for (const id of selectedAssetIds) setVaultAssetGroup(id, groupId)
    refresh()
  }

  const handleUngroupSelected = () => {
    for (const id of selectedAssetIds) setVaultAssetGroup(id, null)
    refresh()
  }

  return (
    <div className={className} data-vault-group-builder>
      <div className="text-xs font-black uppercase opacity-60">Group Builder</div>
      <p className="text-xs font-bold opacity-70">
        Groups are folders: each asset lives in one place. Subgroups nest under a parent.
      </p>

      <div className="mt-2 flex flex-col gap-2">
        <input
          className="border-[2.5px] border-current rounded-lg px-2 py-1.5 text-xs font-black uppercase"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New group name"
          aria-label="New group name"
          onKeyDown={(e) => {
            if (e.key === "Enter") handleCreate()
          }}
        />
        <select
          className="border-[2.5px] border-current rounded-lg px-2 py-1.5 text-xs font-black uppercase"
          value={parentId}
          onChange={(e) => setParentId(e.target.value)}
          aria-label="Parent group"
        >
          <option value="">Root (no parent)</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="border-[2.5px] border-current rounded-lg px-3 py-1.5 text-xs font-black uppercase bg-[#BAFF12]"
          onClick={handleCreate}
        >
          Create group
        </button>
      </div>

      {selectedAssetIds.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            className="border-[2.5px] border-current rounded-lg px-2 py-1 text-[10px] font-black uppercase"
            onClick={handleUngroupSelected}
          >
            Ungroup {selectedAssetIds.length} selected
          </button>
        </div>
      )}

      {error && (
        <div className="mt-2 text-xs font-bold text-[#F72E91]" role="alert">
          {error}
        </div>
      )}

      <ul className="mt-3 flex flex-col gap-1">
        {tree.map((g) => (
          <li
            key={g.id}
            className="border-[2.5px] border-current rounded-lg px-2 py-1.5"
            style={{ marginLeft: g.depth * 12 }}
          >
            {renameId === g.id ? (
              <div className="flex gap-1">
                <input
                  className="flex-1 border-[2px] border-current rounded px-1 text-xs font-bold"
                  value={renameValue}
                  onChange={(e) => setRenameValue(e.target.value)}
                  aria-label="Rename group"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleRename(g.id)
                    if (e.key === "Escape") setRenameId(null)
                  }}
                />
                <button type="button" className="text-[10px] font-black uppercase" onClick={() => handleRename(g.id)}>
                  Save
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-black uppercase">
                  {g.name} · {counts.get(g.id) || 0}
                </span>
                <button
                  type="button"
                  className="text-[10px] font-black uppercase opacity-70"
                  onClick={() => {
                    setRenameId(g.id)
                    setRenameValue(g.name)
                  }}
                >
                  Rename
                </button>
                <button
                  type="button"
                  className="text-[10px] font-black uppercase opacity-70"
                  onClick={() => handleMoveSelectedHere(g.id)}
                  disabled={!selectedAssetIds.length}
                >
                  Move selected here
                </button>
                <button
                  type="button"
                  className="text-[10px] font-black uppercase text-[#F72E91]"
                  onClick={() => {
                    if (window.confirm(`Delete group "${g.name}" and its subgroups? Assets become ungrouped.`)) {
                      handleDelete(g.id)
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            )}
          </li>
        ))}
        {!tree.length && (
          <li className="text-xs font-bold opacity-50">No groups yet — create one above.</li>
        )}
      </ul>

      <div className="mt-2 text-[10px] font-bold opacity-50">
        Ungrouped assets: {counts.get("ungrouped") || 0}
      </div>
    </div>
  )
}

export default VaultGroupBuilder
