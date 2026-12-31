import React, { useRef, useState } from "react"
import { StudioButton } from "../../studio-ui"
import { StudioCheckbox, StudioLegendMultiDropdown, StudioSpectrumTag, StudioTextBox, StudioUploadFrame } from "../../studio-ui/primitives/StudioControls"
import { StandardInput, SubToolboxInnerActionButton } from "../../components/Toolbox"
import { SubToolboxInput } from "../../components/subtoolbox/SubToolboxPrimitives"
import { SubToolboxMediaInspector } from "../../components/subtoolbox/SubToolboxMediaPrimitives"
import { normalizeVaultTag, type PendingVaultImport } from "../../services/vaultImport"
import { collectFilesFromDataTransfer } from "../../services/vaultImportFiles"

type ProjectOption = { id: string; name: string }
type GroupOption = { id: string; name: string; depth: number }

type Props = {
 open: boolean
 onClose: () => void
 projects: ProjectOption[]
 groups: GroupOption[]
 pending: PendingVaultImport[]
 pendingSelectedIds: string[]
 onPendingSelectedIdsChange: React.Dispatch<React.SetStateAction<string[]>>
 stageFiles: (files: FileList | File[] | null, tags?: string[]) => void | Promise<void>
 importProjectIds: string[]
 onImportProjectIdsChange: (values: string[]) => void
 importGroupIds: string[]
 onImportGroupIdsChange: (values: string[]) => void
 skipReview: boolean
 onSkipReviewChange: (value: boolean) => void
 coreTags: string[]
 importTags: string[]
 onToggleImportTag: (tag: string) => void
 importTagDraft: string
 onImportTagDraftChange: (value: string) => void
 ingestAll: () => void
 importSummary: string | null
 bulkTagDraft: string
 onBulkTagDraftChange: (value: string) => void
 bulkGroupIds: string[]
 onBulkGroupIdsChange: (values: string[]) => void
 bulkProjectIds: string[]
 onBulkProjectIdsChange: (values: string[]) => void
 applyPendingTagsAndGroups: (ids: string[] | null) => void
 patchPending: (id: string, patch: Partial<Omit<PendingVaultImport, "id" | "kind">>) => void
 togglePendingTag: (id: string, tag: string) => void
 addPendingTag: (id: string, tag: string) => void
 canRetryPending: (id: string) => boolean
 retryPendingPreflight: (item: PendingVaultImport) => void
 resolvePendingDuplicate: (item: PendingVaultImport) => void
 ingestOne: (item: PendingVaultImport) => void
 rejectPending: (id: string) => void
}

export const VaultImportTray: React.FC<Props> = ({
 open,
 onClose,
 projects,
 groups,
 pending,
 pendingSelectedIds,
 onPendingSelectedIdsChange,
 stageFiles,
 importProjectIds,
 onImportProjectIdsChange,
 importGroupIds,
 onImportGroupIdsChange,
 skipReview,
 onSkipReviewChange,
 coreTags,
 importTags,
 onToggleImportTag,
 importTagDraft,
 onImportTagDraftChange,
 ingestAll,
 importSummary,
 bulkTagDraft,
 onBulkTagDraftChange,
 bulkGroupIds,
 onBulkGroupIdsChange,
 bulkProjectIds,
 onBulkProjectIdsChange,
 applyPendingTagsAndGroups,
 patchPending,
 togglePendingTag,
 addPendingTag,
 canRetryPending,
 retryPendingPreflight,
 resolvePendingDuplicate,
 ingestOne,
 rejectPending,
}) => {
 const [collectingCount, setCollectingCount] = useState<number | null>(null)
 const [collectionError, setCollectionError] = useState<string | null>(null)
 const uploadDropCapturedRef = useRef(false)
 const collectDroppedFiles = async (dataTransfer: DataTransfer, tags: string[] = []) => {
  setCollectionError(null)
  setCollectingCount(0)
  try {
   const files = await collectFilesFromDataTransfer(dataTransfer, setCollectingCount)
   setCollectingCount(null)
   await stageFiles(files, tags)
  } catch {
   setCollectingCount(null)
   setCollectionError("Could not read this dropped folder. Try selecting the folder or files directly.")
  }
 }

 if (!open) return null

 return (
  <section
   data-vault-import-tray
   aria-label="Import assets"
   className="mb-3 flex min-w-0 flex-col gap-3 border-[3px] border-current bg-white p-3"
   onDragOver={(event) => { if (event.dataTransfer?.types?.includes("Files")) event.preventDefault() }}
   onDropCapture={(event) => {
    const target = event.target as HTMLElement | null
    if (target?.closest?.("[data-vt-studio-upload-frame]")) uploadDropCapturedRef.current = true
   }}
   onDrop={(event) => {
    if (!event.dataTransfer?.types?.includes("Files")) {
     uploadDropCapturedRef.current = false
     return
    }
    event.preventDefault()
    void collectDroppedFiles(event.dataTransfer).finally(() => { uploadDropCapturedRef.current = false })
   }}
  >
   <div className="flex items-center justify-between gap-2">
    <div className="text-xs font-black uppercase">Import assets · stage, tag and assign</div>
    <StudioButton type="button" sizeVariant="compact" tone="neutral" onClick={onClose}>Close</StudioButton>
   </div>
   <div className="flex flex-col gap-4">
    {collectingCount !== null ? <StudioTextBox size="standard" role="status" aria-live="polite">Collecting folder contents · {collectingCount} files found</StudioTextBox> : null}
    {collectionError ? <StudioTextBox size="standard" role="alert">{collectionError}</StudioTextBox> : null}
    <div className="text-xs font-black uppercase opacity-60">Import Station</div>
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.1fr)_minmax(260px,0.9fr)]">
     <StudioUploadFrame
      sizeVariant="standard"
      multiple
      accept="*/*"
      aria-label="Vault asset import"
      prompt="Drop or choose files · file types are detected automatically"
      onFilesChange={(files) => {
       if (uploadDropCapturedRef.current) return
       void stageFiles(files)
      }}
     />
     <div className="flex min-w-0 flex-col gap-3">
      <StudioLegendMultiDropdown
       className="vault-sort-state-view-dropdown"
       sizeVariant="compact"
       label="Default Projects"
       accessibleLabel="Projects assigned to newly staged assets"
       selectionMode="multiple"
       value={importProjectIds}
       onChange={onImportProjectIdsChange}
       placeholder="NO PROJECT"
       clearLabel="CLEAR PROJECTS"
       options={projects.map((project) => ({ value: project.id, label: project.name.toUpperCase() }))}
      />
      <StudioLegendMultiDropdown
       className="vault-sort-state-view-dropdown"
       sizeVariant="compact"
       label="Default Group"
       accessibleLabel="Group assigned to newly staged assets"
       selectionMode="single"
       value={importGroupIds.slice(0, 1)}
       onChange={(values) => onImportGroupIdsChange(values.slice(0, 1))}
       placeholder="NO GROUP"
       clearLabel="CLEAR GROUP"
       options={groups.map((group) => ({ value: group.id, label: `${"— ".repeat(group.depth)}${group.name.toUpperCase()}` }))}
      />
      <div className="flex items-center gap-2 border border-current/30 px-3 py-2 text-[10px] font-black uppercase">
       <StudioCheckbox sizeVariant="compact" checked={skipReview} aria-label="Skip review for unique files" onClick={() => onSkipReviewChange(!skipReview)} />
       <span>Skip review for unique files</span>
      </div>
      <div>
       <div className="mb-2 text-xs font-black uppercase tracking-wide">Default import tags</div>
       <div className="flex flex-wrap gap-2">
        {coreTags.map((tag) => {
         const selected = importTags.some((value) => normalizeVaultTag(value) === normalizeVaultTag(tag))
         return (
          <button
           key={tag}
           type="button"
           aria-pressed={selected}
           aria-label={`Zone Tag import ${tag}. Drop files here to stage with this tag.`}
           onClick={() => onToggleImportTag(tag)}
           onDragOver={(event) => { if (event.dataTransfer?.types?.includes("Files")) event.preventDefault() }}
           onDrop={(event) => {
            if (!event.dataTransfer?.files?.length) return
            event.preventDefault()
            event.stopPropagation()
            void collectDroppedFiles(event.dataTransfer, [tag])
           }}
           className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
          >
           <StudioSpectrumTag label={selected ? `× ${tag}` : `+ ${tag}`} spectrumKey={tag} />
          </button>
         )
        })}
       </div>
       <div className="mt-2 flex gap-2">
        <StandardInput
         value={importTagDraft}
         onChange={(event) => onImportTagDraftChange(event.target.value)}
         onKeyDown={(event) => {
          if (event.key !== "Enter") return
          event.preventDefault()
          onToggleImportTag(importTagDraft.trim())
          onImportTagDraftChange("")
         }}
         placeholder="Add custom default tag · Enter"
         aria-label="Custom default import tag"
        />
       </div>
      </div>
      <SubToolboxInnerActionButton label={pending.length ? `Ingest All (${pending.length})` : "Ingest All"} iconName="database" tone="green" onClick={ingestAll} disabled={!pending.some((item) => !item.metadata.duplicateAssetId && !item.metadata.preflightError)} />
     </div>
    </div>

    {importSummary ? <StudioTextBox size="standard" role="status" aria-live="polite">{importSummary}</StudioTextBox> : null}
    {pending.length ? (
     <section aria-label="Staged import bulk actions" className="flex flex-col gap-3 border-2 border-current p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
       <div className="text-xs font-black uppercase">Staging tray · {pending.length} files</div>
       <div className="text-[10px] font-bold uppercase opacity-65">{pendingSelectedIds.length} selected</div>
      </div>
      <div className="grid grid-cols-1 gap-2 lg:grid-cols-[minmax(0,1fr)_minmax(180px,0.8fr)_minmax(200px,0.9fr)_auto_auto]">
       <StandardInput value={bulkTagDraft} onChange={(event) => onBulkTagDraftChange(event.target.value)} placeholder="Tag to apply" aria-label="Bulk staged asset tag" />
       <StudioLegendMultiDropdown className="vault-sort-state-view-dropdown" sizeVariant="compact" label="Group to apply" accessibleLabel="Group to apply to staged assets" selectionMode="single" value={bulkGroupIds.slice(0, 1)} onChange={(values) => onBulkGroupIdsChange(values.slice(0, 1))} placeholder="NO CHANGE" options={groups.map((group) => ({ value: group.id, label: `${"— ".repeat(group.depth)}${group.name.toUpperCase()}` }))} />
       <StudioLegendMultiDropdown className="vault-sort-state-view-dropdown" sizeVariant="compact" label="Projects to apply" accessibleLabel="Projects to apply to staged assets" selectionMode="multiple" value={bulkProjectIds} onChange={onBulkProjectIdsChange} placeholder="NO CHANGE" options={projects.map((project) => ({ value: project.id, label: project.name.toUpperCase() }))} />
       <SubToolboxInnerActionButton label="Apply to all" iconName="checklist" tone="cyan" onClick={() => applyPendingTagsAndGroups(null)} disabled={!bulkTagDraft.trim() && !bulkGroupIds.length && !bulkProjectIds.length} />
       <SubToolboxInnerActionButton label={`Apply to ${pendingSelectedIds.length} selected`} iconName="checklist" tone="green" onClick={() => applyPendingTagsAndGroups(pendingSelectedIds)} disabled={!pendingSelectedIds.length || (!bulkTagDraft.trim() && !bulkGroupIds.length && !bulkProjectIds.length)} />
      </div>
     </section>
    ) : null}

    <div className="flex flex-col gap-2">
     {pending.length ? pending.map((item) => {
      const selected = pendingSelectedIds.includes(item.id)
      const groupLabels = (item.groupId ? [item.groupId] : item.groupIds.slice(0, 1)).map((id) => groups.find((group) => group.id === id)?.name || "Deleted group")
      return (
       <div key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 border border-current/30 p-3">
        <div className="min-w-0 flex flex-col gap-2">
         <div className="flex items-center gap-2 text-[10px] font-black uppercase">
          <StudioCheckbox sizeVariant="compact" checked={selected} aria-label={`Select ${item.name}`} onClick={() => onPendingSelectedIdsChange((current) => current.includes(item.id) ? current.filter((id) => id !== item.id) : [...current, item.id])} />
          <span>Select this asset</span>
         </div>
         {item.previewUrl ? <SubToolboxMediaInspector level="l1" title="Staged Preview" poster={item.previewUrl} items={[{ label: "TYPE", value: item.kind.toUpperCase() }, { label: "STATUS", value: item.metadata.preflightError ? "FAILED" : item.metadata.duplicateAssetId ? "DUPLICATE REVIEW" : "READY" }]} /> : null}
         <StandardInput value={item.name} onChange={(event) => patchPending(item.id, { name: event.target.value })} aria-label={`Pending asset name ${item.name}`} />
         <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex w-fit items-center gap-2 border border-current/30 px-2 py-1 text-[10px] font-black uppercase tracking-wide">DETECTED TYPE · {item.kind}</div>
          <div className="inline-flex w-fit items-center border border-current/30 px-2 py-1 text-[10px] font-black uppercase tracking-wide">{item.metadata.preflightError ? "FAILED" : item.metadata.duplicateAssetId ? "DUPLICATE" : "READY"}</div>
         </div>
         <div>
          <div className="mb-2 text-[10px] font-black uppercase opacity-60">Pending tags for {item.name}</div>
          <div className="mb-2 flex flex-wrap gap-1">
           {item.tags.map((tag) => <button key={tag} type="button" aria-label={`Remove pending tag ${tag}`} onClick={() => togglePendingTag(item.id, tag)}><StudioSpectrumTag label={`× ${tag}`} spectrumKey={tag} /></button>)}
          </div>
          <SubToolboxInput placeholder="+ TAG" aria-label={`Pending tags for ${item.name}`} onKeyDown={(event) => {
           if (event.key !== "Enter") return
           event.preventDefault()
           addPendingTag(item.id, event.currentTarget.value)
           event.currentTarget.value = ""
          }} />
         </div>
         <StudioLegendMultiDropdown className="vault-sort-state-view-dropdown" sizeVariant="compact" label="Group" accessibleLabel={`Group assigned to ${item.name}`} selectionMode="single" value={(item.groupId ? [item.groupId] : item.groupIds.slice(0, 1)).filter((id) => groups.some((group) => group.id === id))} onChange={(values) => patchPending(item.id, { groupId: values[0] || null, groupIds: values.slice(0, 1) })} placeholder="NO GROUP" clearLabel="CLEAR GROUP" options={groups.map((group) => ({ value: group.id, label: `${"— ".repeat(group.depth)}${group.name.toUpperCase()}` }))} />
         <StudioLegendMultiDropdown className="vault-sort-state-view-dropdown" sizeVariant="compact" label="Projects" accessibleLabel={`Projects assigned to ${item.name}`} selectionMode="multiple" value={item.projectIds || []} onChange={(values) => patchPending(item.id, { projectIds: values, projectId: values[0] || null, projectName: projects.find((project) => project.id === values[0])?.name || null })} placeholder="NO PROJECT" clearLabel="CLEAR PROJECTS" options={projects.map((project) => ({ value: project.id, label: project.name.toUpperCase() }))} />
         {groupLabels.some((label) => label === "Deleted group") ? <StudioTextBox size="standard" role="status">The selected Group was deleted. Its assignment will be cleared on import.</StudioTextBox> : null}
         {groupLabels.length ? <div className="flex flex-wrap gap-1" aria-label={`Group assigned to ${item.name}`}>{groupLabels.map((label, index) => <StudioSpectrumTag key={`${item.groupIds[index]}-${label}`} label={`GROUP · ${label}`} spectrumKey={label} />)}</div> : null}
         {item.metadata.preflightError ? <><StudioTextBox size="standard" role="alert" aria-live="assertive">{String(item.metadata.preflightError)}</StudioTextBox><SubToolboxInnerActionButton label="Retry preflight" iconName="refresh-cw" tone="yellow" onClick={() => retryPendingPreflight(item)} disabled={!canRetryPending(item.id)} /></> : null}
         {item.metadata.duplicateAssetId ? <><StudioTextBox size="standard" role="status" aria-live="polite">{ `Exact duplicate of ${String(item.metadata.duplicateAssetName || "an existing Vault asset")}. Review before ingesting.` }</StudioTextBox><SubToolboxInnerActionButton label="Use Existing Duplicate" iconName="link" tone="purple" onClick={() => resolvePendingDuplicate(item)} /></> : null}
         <div className="text-xs font-bold opacity-60">
          {(item.size / 1024 / 1024).toFixed(2)} MB
          {typeof item.metadata.width === "number" && typeof item.metadata.height === "number" ? ` · ${item.metadata.width}×${item.metadata.height}` : ""}
          {typeof item.metadata.durationSeconds === "number" ? ` · ${Number(item.metadata.durationSeconds).toFixed(1)}s` : ""}
         </div>
        </div>
        <div className="grid grid-cols-1 gap-2">
         <SubToolboxInnerActionButton label="Ingest" iconName="plus" tone="cyan" onClick={() => ingestOne(item)} disabled={Boolean(item.metadata.duplicateAssetId || item.metadata.preflightError)} />
         <SubToolboxInnerActionButton label="Reject" iconName="x" tone="pink" onClick={() => rejectPending(item.id)} />
        </div>
       </div>
      )
     }) : <StudioTextBox size="standard" role="status" aria-live="polite">Import Station is ready for a batch.</StudioTextBox>}
    </div>
   </div>
  </section>
 )
}

export default VaultImportTray
