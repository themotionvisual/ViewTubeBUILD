/**
 * Canonical Vault Group Builder and tree filter.
 * Group identity and hierarchy live in vaultGroups; asset placement lives on asset.groupId.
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
import { listVaultAssets } from "../../services/vaultAdapter"
import { countAssetsPerGroup } from "../../services/vaultLibraryFilters"
import { setVaultAssetGroup } from "../../services/vaultAssetOrganization"
import { StudioButton } from "../../studio-ui"
import { StudioSpectrumTag, StudioTextBox, StudioTextInput } from "../../studio-ui/primitives/StudioControls"
import { SubToolboxSelect } from "../../components/subtoolbox/SubToolboxPrimitives"

type Props = {
 selectedAssetIds?: string[]
 selectedGroupIds?: string[]
 onSelectGroup?: (ids: string[]) => void
 onSetExplorerProject?: (project: string) => void
 onChanged?: () => void
 refreshToken?: number
 className?: string
}

export const VaultGroupBuilder: React.FC<Props> = ({
 selectedAssetIds = [],
 selectedGroupIds = [],
 onSelectGroup,
 onSetExplorerProject,
 onChanged,
 refreshToken,
 className,
}) => {
 const [tick, setTick] = useState(0)
 const [newName, setNewName] = useState("")
 const [parentId, setParentId] = useState("")
 const [renameId, setRenameId] = useState<string | null>(null)
 const [renameValue, setRenameValue] = useState("")
 const [reparentId, setReparentId] = useState<string | null>(null)
 const [reparentParentId, setReparentParentId] = useState("")
 const [error, setError] = useState<string | null>(null)

 const refresh = useCallback(() => {
  setTick((value) => value + 1)
  onChanged?.()
 }, [onChanged])

 const groups = useMemo(() => {
  void tick
  return listVaultGroups()
 }, [tick, refreshToken])
 const tree = useMemo(() => buildVaultGroupTree(groups), [groups])
 const assets = useMemo(() => {
  void tick
  return listVaultAssets()
 }, [tick, refreshToken])
 const counts = useMemo(() => countAssetsPerGroup(tree, assets), [tree, assets])

 const selectGroup = (ids: string[]) => {
  onSelectGroup?.(ids)
  onSetExplorerProject?.("all")
 }
 const toggleGroup = (id: string) => {
  selectGroup(selectedGroupIds.includes(id)
   ? selectedGroupIds.filter((value) => value !== id)
   : [...selectedGroupIds, id])
 }

 const handleCreate = () => {
  setError(null)
  const name = newName.trim()
  if (!name) {
   setError("Name a Group first.")
   return
  }
  try {
   createVaultGroup(name, parentId || null)
   setNewName("")
   refresh()
  } catch (e) {
   setError(e instanceof Error ? e.message : "Could not create Group.")
  }
 }

 const handleRename = (id: string) => {
  setError(null)
  const updated = renameVaultGroup(id, renameValue)
  if (!updated) {
   setError("Rename failed. Use a unique name under this parent.")
   return
  }
  setRenameId(null)
  setRenameValue("")
  refresh()
 }

 const handleReparent = () => {
  if (!reparentId) return
  setError(null)
  const updated = reparentVaultGroup(reparentId, reparentParentId || null)
  if (!updated) {
   setError("Move failed. Choose a valid parent outside this Group's descendants.")
   return
  }
  setReparentId(null)
  setReparentParentId("")
  refresh()
 }

 const handleDelete = (id: string) => {
  const group = groups.find((item) => item.id === id)
  if (!window.confirm(`Delete ${group?.name || "this Group"} and all nested Groups?`)) return
  setError(null)
  const removed = deleteVaultGroupTree(id)
  if (!removed.length) return
  for (const asset of listVaultAssets()) {
   if (asset.groupId && removed.includes(asset.groupId)) setVaultAssetGroup(asset.id, null)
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
  <section className={className} data-vault-group-builder aria-label="Group Builder">
   <div className="flex items-center justify-between gap-2">
    <div className="text-xs font-black uppercase">Groups</div>
    <div className="text-[10px] font-black uppercase opacity-60">{tree.length} folders</div>
   </div>
   <div className="mt-2 flex flex-col gap-1">
    <StudioButton className="w-full" sizeVariant="compact" tone={!selectedGroupIds.length ? "accent" : "neutral"} aria-pressed={!selectedGroupIds.length} onClick={() => selectGroup([])}>
     <span className="flex w-full items-center justify-between gap-2"><span>All Assets</span><span>{assets.length}</span></span>
    </StudioButton>
    <StudioButton className="w-full" sizeVariant="compact" tone={selectedGroupIds.includes("ungrouped") ? "accent" : "neutral"} aria-pressed={selectedGroupIds.includes("ungrouped")} onClick={() => toggleGroup("ungrouped")}>
     <span className="flex w-full items-center justify-between gap-2"><span>Ungrouped</span><span>{counts.get("ungrouped") || 0}</span></span>
    </StudioButton>
    {tree.map((group) => (
     <StudioButton
      key={group.id}
      className="w-full"
      sizeVariant="compact"
      tone={selectedGroupIds.includes(group.id) ? "accent" : "neutral"}
      aria-pressed={selectedGroupIds.includes(group.id)}
      onClick={() => toggleGroup(group.id)}
     >
      <span className="flex w-full min-w-0 items-center justify-between gap-2">
       <span className="min-w-0 truncate text-left" style={{ paddingLeft: group.depth * 12 }}>{group.name}</span>
       <span className="shrink-0">{counts.get(group.id) || 0}</span>
      </span>
     </StudioButton>
    ))}
    {!tree.length ? <StudioTextBox size="standard" role="status">No Groups yet. Create the first Group below.</StudioTextBox> : null}
   </div>

   <div className="mt-3 border-t-2 border-current pt-2">
    <div className="mb-2 text-[10px] font-black uppercase opacity-65">Create Group / Subgroup</div>
    <StudioTextInput sizeVariant="compact" value={newName} onChange={(event) => setNewName(event.target.value)} placeholder="NEW GROUP NAME" aria-label="New Group name" />
    <SubToolboxSelect value={parentId} onChange={(event) => setParentId(event.target.value)} aria-label="Parent Group">
     <option value="">TOP LEVEL GROUP</option>
     {tree.map((group) => <option key={group.id} value={group.id}>{`${"— ".repeat(group.depth)}${group.name}`}</option>)}
    </SubToolboxSelect>
    <StudioButton className="w-full" sizeVariant="compact" tone="accent" onClick={handleCreate} disabled={!newName.trim()}>Create Group</StudioButton>
   </div>

   {selectedAssetIds.length ? (
    <div className="mt-2 flex flex-wrap gap-1">
     <StudioButton sizeVariant="compact" tone="green" onClick={handleUngroupSelected}>Ungroup {selectedAssetIds.length} selected</StudioButton>
    </div>
   ) : null}

   {error ? <StudioTextBox size="standard" role="alert">{error}</StudioTextBox> : null}

   {reparentId ? (
    <div className="mt-2 border-t-2 border-current pt-2">
     <div className="mb-1 text-[10px] font-black uppercase">Move Group</div>
     <SubToolboxSelect value={reparentParentId} onChange={(event) => setReparentParentId(event.target.value)} aria-label="New parent Group">
      <option value="">TOP LEVEL</option>
      {tree.filter((group) => group.id !== reparentId).map((group) => (
       <option key={group.id} value={group.id}>{`${"— ".repeat(group.depth)}${group.name}`}</option>
      ))}
     </SubToolboxSelect>
     <div className="flex gap-1">
      <StudioButton sizeVariant="compact" tone="accent" onClick={handleReparent}>Move Group</StudioButton>
      <StudioButton sizeVariant="compact" tone="neutral" onClick={() => setReparentId(null)}>Cancel</StudioButton>
     </div>
    </div>
   ) : null}

   <ul className="mt-3 flex flex-col gap-1">
    {tree.map((group) => (
     <li key={group.id} className="flex min-w-0 flex-wrap items-center gap-1 border-t border-current/30 pt-1">
      {renameId === group.id ? (
       <>
        <StudioTextInput sizeVariant="compact" value={renameValue} onChange={(event) => setRenameValue(event.target.value)} aria-label="Rename Group" />
        <StudioButton sizeVariant="compact" tone="green" onClick={() => handleRename(group.id)}>Save</StudioButton>
        <StudioButton sizeVariant="compact" tone="neutral" onClick={() => setRenameId(null)}>Cancel</StudioButton>
       </>
      ) : (
       <>
        <StudioSpectrumTag label={`${group.name} · ${counts.get(group.id) || 0}`} spectrumKey={group.id} size="20px" />
        <StudioButton sizeVariant="compact" tone="neutral" onClick={() => { setRenameId(group.id); setRenameValue(group.name) }}>Rename</StudioButton>
        <StudioButton sizeVariant="compact" tone="neutral" onClick={() => handleMoveSelectedHere(group.id)} disabled={!selectedAssetIds.length}>Move selected here</StudioButton>
        <StudioButton sizeVariant="compact" tone="neutral" onClick={() => { setReparentId(group.id); setReparentParentId(group.parentId || "") }}>Reparent</StudioButton>
        <StudioButton sizeVariant="compact" tone="pink" onClick={() => handleDelete(group.id)}>Delete</StudioButton>
       </>
      )}
     </li>
    ))}
   </ul>
  </section>
 )
}

export default VaultGroupBuilder
