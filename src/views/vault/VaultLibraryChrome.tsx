import React from "react"
import { Search, UploadCloud, X } from "lucide-react"
import { StudioButton, StudioSegmentedButton } from "../../studio-ui"
import { StudioDoubleSplitTextInput, StudioSpectrumTag, StudioTextInput } from "../../studio-ui/primitives/StudioControls"
import { SubToolboxSegmentedToggle } from "../../components/subtoolbox/SubToolboxPrimitives"
import { normalizeVaultTag } from "../../services/vaultImport"
import type { VaultAssetKind } from "../../types"

type ProjectChip = { name: string; count: number }

type Props = {
 query: string
 onQueryChange: (value: string) => void
 searchInputRef: React.RefObject<HTMLInputElement | null>
 importTrayOpen: boolean
 onToggleImportTray: () => void
 availableTags: string[]
 selectedTags: string[]
 onSelectedTagsChange: React.Dispatch<React.SetStateAction<string[]>>
 tagDraft: string
 onTagDraftChange: (value: string) => void
 editingTagKey: string | null
 onEditingTagKeyChange: (value: string | null) => void
 tagEditMode: boolean
 onTagEditModeChange: React.Dispatch<React.SetStateAction<boolean>>
 onCommitTagDraft: () => void
 tagMatch: "any" | "all"
 onTagMatchChange: (value: "any" | "all") => void
 selectedAssetCount: number
 onApplySelectedTags: () => void
 explorerProject: string
 onExplorerProjectChange: (value: string) => void
 allAssetCount: number
 unassignedProjectCount: number
 projects: ProjectChip[]
 filterKind: "all" | VaultAssetKind
 onFilterKindChange: (value: "all" | VaultAssetKind) => void
}

export function VaultLibraryChrome({
 query,
 onQueryChange,
 searchInputRef,
 importTrayOpen,
 onToggleImportTray,
 availableTags,
 selectedTags,
 onSelectedTagsChange,
 tagDraft,
 onTagDraftChange,
 editingTagKey,
 onEditingTagKeyChange,
 tagEditMode,
 onTagEditModeChange,
 onCommitTagDraft,
 tagMatch,
 onTagMatchChange,
 selectedAssetCount,
 onApplySelectedTags,
 explorerProject,
 onExplorerProjectChange,
 allAssetCount,
 unassignedProjectCount,
 projects,
 filterKind,
 onFilterKindChange,
}: Props) {
 return (
  <>
   <section aria-label="Vault library search" className="mb-3 flex min-w-0 items-center gap-2" data-vault-library-search>
    <div data-vault-search-row className="flex min-w-0 flex-1 items-center gap-2">
     <div className="min-w-0 flex-1">
      <StudioDoubleSplitTextInput
       split="double"
       sizeVariant="standard"
       ref={searchInputRef}
       value={query}
       onValueChange={onQueryChange}
       placeholder="Search assets, tags, projects and metadata…"
       aria-label="Search Vault assets"
       data-vault-search-field
       leftIcon={<Search size={15} aria-hidden="true" />}
       leftIconLabel="Search Vault assets"
       rightIcon={<X size={15} aria-hidden="true" />}
       rightIconLabel="Clear Vault search"
       onRightIconClick={() => onQueryChange("")}
      />
     </div>
     <StudioButton type="button" sizeVariant="compact" tone="green" aria-label="Open asset import" aria-expanded={importTrayOpen} onClick={onToggleImportTray}>
      <UploadCloud size={14} aria-hidden="true" /> Import
     </StudioButton>
    </div>
   </section>

   <section aria-label="Tag filters" data-vault-tag-filters className="mb-3 flex min-w-0 flex-col gap-2 border-2 border-current bg-white p-3">
    <div className="flex items-center justify-between gap-2">
     <div className="text-xs font-black uppercase">Tags</div>
     <div className="flex items-center gap-2">
      <div className="text-[10px] font-black uppercase opacity-60">{availableTags.length} tags</div>
      <StudioButton sizeVariant="compact" tone={selectedTags.length ? "neutral" : "accent"} aria-pressed={!selectedTags.length} onClick={() => onSelectedTagsChange([])}>Show All</StudioButton>
     </div>
    </div>
    <div className="flex flex-col gap-2" data-vt-studio-tag-edit-mode={tagEditMode ? "true" : "false"}>
     <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-1" data-vault-tag-entry>
      <StudioTextInput sizeVariant="standard" value={tagDraft} onChange={(event) => onTagDraftChange(event.target.value)} placeholder="ADD TAG" aria-label="New tag name" />
      <StudioButton type="button" sizeVariant="compact" tone="accent" onClick={onCommitTagDraft} disabled={!tagDraft.trim()}>{editingTagKey ? "Save tag" : "Add tag"}</StudioButton>
      <StudioButton type="button" sizeVariant="compact" tone="neutral" onClick={() => { onTagEditModeChange((editing) => !editing); onEditingTagKeyChange(null); onTagDraftChange("") }}>{tagEditMode ? "Done" : "Edit tags"}</StudioButton>
     </div>
     <div className="flex flex-wrap gap-1">
      {availableTags.map((tag) => {
       const key = normalizeVaultTag(tag)
       const selected = selectedTags.includes(key)
       return (
        <StudioSpectrumTag
         key={key}
         label={tag}
         spectrumKey={tag}
         size="20px"
         selected={selected}
         ariaLabel={tagEditMode ? `Edit tag ${tag}` : `Select tag ${tag}`}
         onClick={() => {
          if (tagEditMode) {
           onEditingTagKeyChange(key)
           onTagDraftChange(tag)
           return
          }
          onSelectedTagsChange((current) => current.includes(key)
           ? current.filter((value) => value !== key)
           : [...current, key])
         }}
        />
       )
      })}
      <StudioSpectrumTag
       label="UNTAGGED"
       spectrumKey="untagged"
       size="20px"
       selected={selectedTags.includes("__untagged__")}
       ariaLabel="Select untagged assets"
       onClick={() => onSelectedTagsChange((current) => current.includes("__untagged__")
        ? current.filter((value) => value !== "__untagged__")
        : [...current, "__untagged__"])}
      />
     </div>
     <div className="flex flex-wrap items-center justify-between gap-2 border-t border-current/30 pt-2">
      <span className="text-[10px] font-black uppercase opacity-65">Match tags</span>
      <SubToolboxSegmentedToggle
       level="l1"
       ariaLabel="Tag filter matching mode"
       value={tagMatch}
       onValueChange={(value) => onTagMatchChange(value as "any" | "all")}
       options={[{ value: "any", label: "ANY" }, { value: "all", label: "ALL" }]}
      />
     </div>
     <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-current pt-2" data-vault-apply-tags>
      <span className="text-[10px] font-black uppercase opacity-65">{selectedAssetCount} assets · {selectedTags.length} tags selected</span>
      <StudioButton type="button" sizeVariant="compact" tone="green" onClick={onApplySelectedTags} disabled={!selectedAssetCount || !selectedTags.length}>
       Apply tags to selected assets
      </StudioButton>
     </div>
    </div>
   </section>

   <section data-vault-project-filters aria-label="Project filters" className="mb-3 flex min-w-0 flex-col gap-2 border-2 border-current bg-white p-3">
    <div className="text-xs font-black uppercase">Projects</div>
    <div className="flex flex-wrap gap-1">
     <StudioButton sizeVariant="compact" tone={explorerProject === "all" ? "accent" : "neutral"} aria-pressed={explorerProject === "all"} onClick={() => onExplorerProjectChange("all")}>
      All Projects · {allAssetCount}
     </StudioButton>
     <StudioButton sizeVariant="compact" tone={explorerProject === "unassigned" ? "accent" : "neutral"} aria-pressed={explorerProject === "unassigned"} onClick={() => onExplorerProjectChange("unassigned")}>
      No Project · {unassignedProjectCount}
     </StudioButton>
     {projects.map((project) => (
      <StudioButton key={project.name} sizeVariant="compact" tone={explorerProject === project.name ? "accent" : "neutral"} aria-pressed={explorerProject === project.name} onClick={() => onExplorerProjectChange(project.name)}>
       {project.name} · {project.count}
      </StudioButton>
     ))}
    </div>
    <div data-vault-media-type-filter className="vault-media-type-filter-row">
     <StudioSegmentedButton
      className="vault-media-type-filter"
      sizeVariant="standard"
      ariaLabel="Vault media type"
      value={filterKind}
      onValueChange={(value) => onFilterKindChange(value as "all" | VaultAssetKind)}
      options={[
       { value: "all", label: "ALL" },
       { value: "video", label: "VIDEO" },
       { value: "image", label: "IMAGE" },
       { value: "audio", label: "AUDIO" },
       { value: "document", label: "DOCS" },
      ]}
     />
    </div>
   </section>
  </>
 )
}

export default VaultLibraryChrome
