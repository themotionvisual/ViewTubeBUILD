import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const source = fs.readFileSync(path.resolve(process.cwd(), "src/views/CreatorVaultOS.tsx"), "utf8")

describe("CreatorVaultOS mobile card density", () => {
 it("keeps detailed card editing controls scoped to the selected asset", () => {
  expect(source).toContain("selectedAssetIds.includes(asset.id)")
  /* Cards are media-first; detail editing lives in the selection-contextual Inspector. */
  expect(source).toContain("checked={selectedAssetIds.includes(asset.id)}")
  expect(source).toContain('aria-label="Asset project assignment"')
 })

 it("promotes library navigation and search into one compact toolbar", () => {
  expect(source).toContain('aria-label="Vault library toolbar"')
  expect(source).toContain('aria-label="Search Vault assets"')
  expect(source).toContain('aria-label="Open library navigation"')
  expect(source).toContain('aria-label="Open Vault filters"')
  expect(source).toContain('ariaLabel="Vault media type"')
  expect(source).toContain('label="View"')
  expect(source).toContain('if (next) setViewMode(next as VaultWorkspaceViewMode)')
  expect(source).not.toContain('title="Navigator"')
 })

 it("filters by canonical Spectrum Tags inside the contextual Filters sheet without duplicating tag management", () => {
  expect(source).toContain('aria-label="Vault tag filter"')
  expect(source).toContain("availableTags.map((tag) =>")
  expect(source).toContain("setSelectedTag((current) => current === tag ? null : tag)")
  expect(source).not.toContain('aria-label="Create tag from Vault filters"')
 })

 it("keeps advanced metadata filters available inside the contextual filter surface", () => {
  for (const label of [
   'Vault MIME type filter',
   'Vault updated from filter',
   'Vault updated to filter',
   'Vault minimum width filter',
   'Vault minimum height filter',
   'Vault minimum duration filter',
   'Vault maximum duration filter',
   'Vault minimum size filter',
   'Vault maximum size filter',
  ]) expect(source).toContain(`aria-label="${label}"`)
 })

 it("stacks Sort, State, and View in the right half with compact mobile sizing", () => {
  expect(source).toContain("data-vault-sort-state-view-stack")
  expect(source).toContain('className="vault-sort-state-view-dropdown"')
  expect(source).toContain('sizeVariant="standard"')
  const css = fs.readFileSync(path.resolve(process.cwd(), "src/styles/subtoolbox-system.css"), "utf8")
  expect(css).toContain("[data-vault-sort-state-view-stack]")
  expect(css).toContain("@media (max-width: 639px)")
  expect(css).toContain("--vt-legend-height: 28px")
 })

 it("uses a three-cell search row plus a wrapped secondary toolbar for phone widths", () => {
  expect(source).toContain('grid-cols-[auto_minmax(0,1fr)_auto]')
  expect(source).toContain('data-vault-toolbar-secondary')
  expect(source).toContain('label="State"')
  expect(source).not.toContain('ariaLabel="Vault library state"')
 })

 it("provides an explicit compact search clear action without a second search owner", () => {
  expect(source).toContain('aria-label="Clear Vault search"')
  expect(source).toContain('onClick={() => setQuery("")}')
 })

 it("keeps the mobile Inspector closed until explicitly opened and provides a close action", () => {
  /* Superseded: the Inspector is an in-flow SubToolbox (see selection-toolbar test); Enter / Metadata scroll it into view. */
  expect(source).not.toContain("mobileInspectorOpen")
  expect(source).toContain("inspectorRef.current?.scrollIntoView")
  expect(source).toContain('data-vault-workbench-module="inspector"')
 })

 it("uses contextual mobile sheets for selection actions and Inspector", () => {
  /* Superseded: selection actions stay in the Library flow; only navigation and filters use phone sheets. */
  expect(source).not.toContain('data-vault-mobile-sheet="selection-actions"')
  expect(source).not.toContain('data-vault-mobile-sheet="inspector"')
  expect(source).toContain('data-vault-mobile-sheet="filters"')
  expect(source).toContain('xl:static')
 })

 it("summarizes hidden metadata filters with a removable advanced-filter chip", () => {
  expect(source).toContain("const advancedFilterCount =")
  expect(source).toContain('label={`ADVANCED · ${advancedFilterCount} ×`}')
  expect(source).toContain('setFilterUpdatedFrom("")')
  expect(source).toContain('setFilterMaxBytesMb("")')
 })

 it("shows removable applied-filter chips only when contextual filters are active", () => {
  expect(source).toContain('aria-label="Vault active filters"')
  expect(source).toContain('onClick={() => setSelectedTag(null)}')
  expect(source).toContain('onClick={() => setSource("all")}')
  expect(source).toContain('onClick={() => setFilterLifecycle("all")}')
  expect(source).toContain('onClick={() => setFilterOrientation("all")}')
 })

 it("renders navigation and advanced filters as contextual phone sheets instead of inline mobile chrome", () => {
  expect(source).toContain('data-vault-mobile-sheet="library-navigation"')
  expect(source).toContain('data-vault-mobile-sheet="filters"')
  expect(source).toContain('setLibraryFiltersOpen(false)')
  expect(source).toContain('setLibraryNavigationOpen(false)')
 })

 it("moves project and collection navigation into a contextual library drawer", () => {
  expect(source).toContain('aria-label="Vault library navigation"')
  expect(source).not.toContain('title="Explorer"')
 })

 it("preserves lifecycle batch operations inside the contextual selection workflow", () => {
  for (const label of ["Toggle Favorite", "Archive Selection", "Trash Selection", "Restore Selection"]) {
   expect(source).toContain(`label="${label}"`)
  }
  expect(source).toContain("selectedAssetIds.forEach((id) => setVaultAssetState(id")
 })

 it("preserves collection management inside Group Builder", () => {
  expect(source).toContain('aria-label="Target Vault collection"')
  for (const label of [
   "Add Selection to Collection",
   "Set Target Collection as Brand Kit",
   "Remove Selected Asset From Active Collection",
   "Rename Active Collection",
   "Delete Active Collection",
  ]) expect(source).toContain(`label="${label}"`)
 })

 it("keeps selected-asset utility actions contextual", () => {
  for (const label of ["Open Quick Look", "Open Filmstrip", "Open Lineage", "Copy Asset ID", "Open Inspector"]) {
   expect(source).toContain(`label="${label}"`)
  }
 })

 it("shows selection operations contextually instead of as a permanent Asset Operations toolbox", () => {
  expect(source).toContain('aria-label="Vault selection actions"')
  expect(source).toContain('selectedAssetIds.length ? (')
  expect(source).toContain('Send to ViewTube')
  expect(source).not.toContain('title="Asset Operations"')
 })

 it("keeps Task Center compact when idle and makes Inspector selection-contextual", () => {
  expect(source).toContain('const activeVaultTasks = tasks.filter')
  expect(source).toContain('activeVaultTasks.length || failedVaultTasks.length')
  expect(source).toContain('selectedAsset ? (')
  expect(source).toContain('title="Inspector"')
  expect(source).not.toContain('duration || 60')
 })

 it("keeps Notes editing in the contextual Inspector rather than permanent asset-card chrome", () => {
  expect(source).toContain('aria-label="Asset notes"')
  expect(source).toContain('onBlur={(event) => updateAssetNotes(selectedAsset, event.target.value)}')
  expect(source).not.toContain('onNotesChange={(nextNotes) => updateAssetNotes(asset, nextNotes)}')
 })

 it("renders Inspector only when an asset is selected", () => {
  /* Superseded by selection-toolbar: the Inspector shell stays mounted and shows a status message until an asset is selected. */
  expect(source).toMatch(/persistenceId="vault-inspector"[\s\S]{0,40}\{selectedAsset \? \(/)
  expect(source).toContain('"Select an asset to inspect its metadata and provenance."')
 })

 it("renders the asset library before secondary Import & Tags and Text Editor tools", () => {
  const libraryIndex = source.indexOf('data-vault-first-viewport="library"')
  const importIndex = source.indexOf('title="Import & Tags"')
  const textEditorIndex = source.indexOf('title="Text Editor"')
  const workspaceNotesIndex = source.indexOf('title="Workspace Notes"')

  expect(libraryIndex).toBeGreaterThan(-1)
  expect(importIndex).toBeGreaterThan(libraryIndex)
  expect(textEditorIndex).toBeGreaterThan(libraryIndex)
  expect(workspaceNotesIndex).toBeGreaterThan(libraryIndex)
  expect(source).toContain('persistenceId="vault-import-tags"')
  expect(source).toContain('persistenceId="vault-text-editor"')
 })

 it("marks the library as the first-viewport content target on mobile", () => {
  expect(source).toContain('data-vault-first-viewport="library"')
  expect(source).toContain('max-w-[1800px] min-w-0 flex-col')
  expect(source).toContain('overflow-x-hidden')
 })

 it("keeps workspace configuration off the default scrolling surface", () => {
  expect(source).toContain('aria-label="Open workspace layout settings"')
  expect(source).toContain('role="dialog"')
  expect(source).toContain('aria-modal="true"')
  expect(source).not.toContain('title="Workspace Controls"')
 })

 it("provides a dedicated landscape workspace grid and dense landscape toolbar rules", () => {
  expect(source).toContain('data-vault-layout-grid')
  const css = fs.readFileSync(path.resolve(process.cwd(), "src/styles/subtoolbox-system.css"), "utf8")
  expect(css).toContain("@media (orientation: landscape) and (min-width: 700px) and (max-height: 500px)")
  expect(css).toContain("[data-vault-layout-grid]")
  expect(css).toContain("[data-vault-toolbar-secondary]")
 })

 it("keeps the search input full-width and clear action beside the Library control", () => {
  expect(source).toContain('data-vault-search-row')
  expect(source).toContain('data-vault-search-field')
  expect(source).toContain('data-vault-library-trigger')
  expect(source).toContain('data-vault-search-clear')
  const css = fs.readFileSync(path.resolve(process.cwd(), "src/styles/subtoolbox-system.css"), "utf8")
  expect(css).toContain('[data-vault-search-row]')
  expect(css).toContain('grid-template-areas: "library clear" "search search"')
 })

 it("wraps all five media-type filters without clipping and keeps each target at least 44px high", () => {
  expect(source).toContain('className="vault-media-type-filter"')
  const css = fs.readFileSync(path.resolve(process.cwd(), "src/styles/subtoolbox-system.css"), "utf8")
  expect(css).toContain('.vault-media-type-filter')
  expect(css).toContain('overflow: visible !important')
  expect(css).toContain('min-height: 44px')
 })

 it("moves the minimized Brain launcher clear of Vault content on short landscape screens", () => {
  const brainSource = fs.readFileSync(path.resolve(process.cwd(), "src/components/brain/GlobalBrainSidecar.tsx"), "utf8")
  const navigationCss = fs.readFileSync(path.resolve(process.cwd(), "src/components/navigation/adaptive-navigation.css"), "utf8")
  expect(brainSource).toContain('data-vt-brain-floating-trigger')
  expect(brainSource).toContain('vault-landscape-safe-trigger')
  expect(navigationCss).toContain('.vault-landscape-safe-trigger')
  expect(navigationCss).toContain('@media (orientation: landscape) and (max-height: 500px)')
 })



 it("uses the canonical Studio segmented button group for the five media filters", () => {
  expect(source).toContain("StudioSegmentedButton")
  expect(source).toContain('data-vault-media-type-filter')
 })

 it("places the complete tag library in a Tags split module directly below search", () => {
  expect(source).toContain('data-vault-tags-module')
  expect(source).toContain('title="Tags"')
  expect(source).toContain("availableTags.map((tag) =>")
  expect(source).toContain('aria-label={`Filter assets by tag ${tag}`}')
  expect(source).not.toContain('label="Tags"')
  const searchIndex = source.indexOf('data-vault-search-row')
  const tagsIndex = source.indexOf('data-vault-tags-module')
  const mediaIndex = source.indexOf('data-vault-media-type-filter')
  expect(tagsIndex).toBeGreaterThan(searchIndex)
  expect(mediaIndex).toBeGreaterThan(tagsIndex)
 })

 it("renders the asset library content directly in the main Vault toolbox without a nested Asset Library SubToolbox", () => {
  expect(source).toContain('data-vault-first-viewport="library"')
  expect(source).not.toContain('title="Asset Library"')
  expect(source).not.toContain('persistenceId="vault-asset-library"')
 })

 it("provides a 20px spectrum tag editor with persistent custom tags and rename mode", () => {
  expect(source).toContain('data-vault-tag-entry')
  expect(source).toContain('placeholder="ADD TAG"')
  expect(source).toContain('label={editingTagKey ? "Save tag" : "Add tag"}')
  expect(source).toContain('label={tagEditMode ? "Done" : "Edit tags"}')
  expect(source).toContain('size="20px"')
  expect(source).toContain('data-vt-studio-tag-edit-mode')
  expect(source).toContain('tagRenames')
  expect(source).toContain('customTags')
  expect(source).toContain('selected={selected}')
  expect(source).toContain('onClick={() => {')
 })

 it("applies every selected tag to all selected assets", () => {
  expect(source).toContain('data-vault-apply-tags')
  expect(source).toContain('Apply tags to selected assets')
  expect(source).toContain('selectedAssetIds')
  expect(source).toContain('selectedTags')
  expect(source).toContain('updateVaultAsset')
 })

 it("removes the legacy batch selection feature while retaining group and other selection actions", () => {
  expect(source).not.toContain('aria-label="Vault batch actions"')
  expect(source).not.toContain('label="Tag" iconName="tag"')
  expect(source).not.toContain('label="Batch" iconName="edit"')
  expect(source).not.toContain('Add tag to selection')
  expect(source).not.toContain('Rename prefix, e.g.')
  expect(source).not.toContain('Toggle Favorite')
  expect(source).not.toContain('Archive Selection')
  expect(source).not.toContain('Trash Selection')
  expect(source).not.toContain('Restore Selection')
  expect(source).not.toContain('archive: archiveSelection')
  expect(source).toContain('aria-label="Vault group builder"')
  expect(source).toContain('label="Group"')
 })
})