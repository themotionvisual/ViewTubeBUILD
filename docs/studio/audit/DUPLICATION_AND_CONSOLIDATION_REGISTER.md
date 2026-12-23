# Studio Controls Duplication and Consolidation Register

**Status:** Initial evidence-backed consolidation decisions; broad refactoring not yet approved  
**Audit branch:** `audit/studio-controls-system-complete-2026-12-11`  
**Baseline:** `fix/studio-controls-regression-recovery-2026-10-31`

## Executive recommendation

Do not merge every similarly named catalog or component file. Several are intentionally separate lifecycle tracks, while the true duplication is in manually synchronized metadata, overlapping audit logic, duplicated type ownership, and accumulated CSS correction layers.

The safest optimization strategy is to consolidate **data ownership and validation first**, then split oversized implementation files along stable family boundaries, while preserving existing public exports and rendered behavior.

## 1. Catalogs: keep lifecycle tracks separate; consolidate shared metadata

Current files and sizes:

| File | Lines | Current role |
|---|---:|---|
| `StudioHubCompletePrimitiveCatalog.tsx` | 301 | Frozen hardcoded comparison track |
| `StudioHubPrimitiveMigrationCatalog.tsx` | 1,319 | Transitional primitive migration track |
| `StudioHubProductionButtonCatalog.tsx` | 58 | Production button surface inside the migration track |
| `StudioHubConfirmedPrimitiveCatalog.tsx` | 2,572 | Confirmed production catalog and Direct Representatives |

`ToolboxUIReferenceLibrary.tsx` selects these as three separate tracks: hardcoded, primitive/migration, and confirmed.

**Decision:** Do not combine `StudioHubCompletePrimitiveCatalog` with `StudioHubConfirmedPrimitiveCatalog`. They are not duplicate implementations of the same track. The first is a frozen legacy comparison surface; the latter is the current confirmed library.

**Optimization opportunity:**
- Keep one reference-library shell and one shared typed catalog schema.
- Keep legacy/migration renderers separate until explicit retirement criteria are met.
- Treat the confirmed catalog as the canonical production specimen surface.
- Determine whether the 58-line production button catalog should eventually become a family within the migration catalog rather than remain a separately mounted track.
- Add lifecycle metadata: `frozen`, `migration`, `confirmed`, `retired`.

## 2. Confirmed catalog TSX: split the monolith by family, not by creating more catalogs

`StudioHubConfirmedPrimitiveCatalog.tsx` is approximately 2,572 lines / 248 KB. It currently owns imports, Direct Representatives, state, family specimens, provenance, and composition modules.

This makes it difficult to:
- Review one family's changes in isolation.
- Find duplicated specimen structures.
- Identify state ownership.
- Test a family independently.
- Keep the taxonomy synchronized.
- Reason about CSS provenance and responsive variants.

**Recommendation:** Extract each stable family gallery into a dedicated specimen component (for example, `ConfirmedTextFieldsFamily`, `ConfirmedChoiceTogglesFamily`, `ConfirmedTagsStatusFamily`, `ConfirmedOverlaysFamily`). Keep `StudioHubConfirmedPrimitiveCatalog.tsx` as the orchestrator that:
1. Owns the reference-library context and size controls.
2. Renders Direct Representatives.
3. Maps the canonical family order to family components.
4. Preserves provenance and stable specimen IDs.

Do not create another catalog or duplicate the taxonomy for each extracted file.

## 3. StudioControls.tsx: large primitive implementation module

`src/studio-ui/primitives/StudioControls.tsx` is approximately 3,634 lines / 167 KB. It contains a large collection of controls, shared types, global defaults, exception contracts, and internal helpers.

**Recommendation:** Gradually extract stable families into focused implementation files while preserving `StudioControls.tsx` as a compatibility barrel/facade. Candidate extraction boundaries include:
- Buttons and split-button geometry.
- Text fields and split-field composition.
- Badges and tags.
- Switches, radio, and checkbox.
- Counters and number inputs.
- Shared shell/rail helpers and interaction hooks.

Before extracting, map private helpers and CSS dependencies. Do not split mechanically if it creates circular imports or duplicated helper logic.

## 4. Taxonomy vs catalog JSX: consolidate the data model, not the rendering

`confirmedCatalogTaxonomy.ts` contains family metadata, ordering, required exports, non-specimen exclusions, module inventory, and classifiers. `StudioHubConfirmedPrimitiveCatalog.tsx` contains the actual JSX and interactive specimens.

They are complementary files, not candidates for wholesale merging.

**Recommendation:** Establish one typed manifest for:
- Stable design ID and exported component.
- Family and module title.
- Lifecycle status.
- Required representative status.
- Supported sizes, variants, and states.
- Specimen source and rendered catalog location.
- CSS ownership and design-token references.
- Explicit non-specimen disposition with rationale.

Keep JSX in dedicated specimen components. Derive family lists, required export checks, HTML/Markdown reports, and coverage matrices from the manifest.

## 5. Audit tooling: overlapping checks should share one evidence engine

Current audit scripts include:
- `confirmed-catalog-coverage.mjs`
- `studio-primitive-registry.mjs`
- `studio-public-export-catalog-matrix.mjs`
- Additional CSS ownership, component-grid, split-foundation, and motion contract checks.

The first and third scripts use source-text/regex parsing for overlapping public-export/specimen coverage. The primitive registry uses the TypeScript compiler API and now also inventories locally exported declarations and TSX-to-stylesheet import edges. It has been extended with a PostCSS pass for CSS rules, declarations, `!important`, custom properties, variable references, `@import` edges, and exact selector/property collision candidates.

**Recommendation:**
- Make the TypeScript AST registry the shared source inventory.
- Add parsed CSS ownership data to the same machine-readable report.
- Keep small focused contract tests for specific visual invariants.
- Generate the public export matrix and coverage report from shared data.
- Retire redundant regex parsing only after parity tests prove no coverage loss.

## 6. CSS import and correction-layer consolidation

Verified observations:
- `studio-control-entry.css` imports the correction sheet.
- `src/studio-ui/index.ts` also directly imports the same correction sheet.
- `studio-control-system.css` is approximately 7,095 lines and contains 313 literal `!important` declarations.
- Recovery, dated correction, distillation, and requested-refinement sheets form additional cascade layers.

**Recommendation:**
- Trace all runtime CSS entry paths first.
- Remove duplicate imports only after confirming the entry stylesheet is always loaded for the public barrel.
- Build selector ownership and cascade reports. A PostCSS AST report is now implemented in the audit registry; CI execution and interpretation are pending.
- Move stable rules into their owning family/component sheet.
- Retain temporary override layers only when each rule has a linked bug, owner, and removal condition.
- Do not flatten the cascade in one pass.

## 7. Duplicate public type ownership: StudioVideoOption

Baseline issue:
- `StudioVideoCatalogDropdown.tsx` defined the richer `StudioVideoOption`.
- `StudioDashboardPrimitives.tsx` independently defined a narrower type with the same name.
- `src/studio-ui/index.ts` re-exported both, causing TS2300 duplicate identifier errors.

**Branch change:** The duplicate type declaration and duplicate barrel re-export have been removed from `StudioDashboardPrimitives`. The richer dropdown type is the single canonical public `StudioVideoOption`.

**Verification:** Pending typecheck.

## 8. Choice-control API mismatch

Baseline issue:
- `StudioChoice` already supports uncontrolled state internally through `checked ?? uncontrolledChecked`.
- `StudioChoiceProps` inherited a required `checked` prop from `StudioControlButtonProps`.
- The Layout Builder could not use the uncontrolled behavior its component implementation already supported.

**Branch change:** `StudioChoiceProps` now omits the required base `checked` field and reintroduces it as optional, matching the implementation's actual controlled/uncontrolled contract.

**Verification:** Pending typecheck and interaction tests.

## 9. Layout Builder size contract

Baseline issue:
- Layout Builder offers all five Studio size tiers.
- Textarea deliberately excludes Micro because it has a 92px minimum writing surface.
- The builder passed Micro directly and failed typecheck.

**Branch change:** Layout Builder now maps the Micro request to Mini for textarea specimens while retaining the other four tiers.

**Verification:** Pending typecheck and rendered size checks.

## 10. Tag Editor Box / Tag Input Editor composition

`StudioTagEditorBox` is a container primitive; `StudioTagInputEditor` is a higher-level composition that now uses the box as its outer container. They should not be merged.

A marker-ownership bug was confirmed:
- `StudioTagInputEditor` passed `data-vt-library-component="StudioTagInputEditor"` to the box.
- `StudioTagEditorBox` then wrote its own `data-vt-library-component="StudioTagEditorBox"` after spreading props, overriding the composite's marker.

**Branch fix:** `StudioTagEditorBox` now accepts an explicit `data-vt-library-component` prop and defaults to its own marker only when no parent marker is supplied. A focused test covers both standalone and composed usage, and the test is included in `test:studio-controls`.

**Coverage update:** `StudioConfirmedNewDesignSpecimens.tsx` now renders the Tag Editor Box in all five supported size tiers, with matching closeable badges, text input, and add button. Per-tier state is isolated so editing one size does not change the others. `StudioConfirmedNewDesignSpecimens.test.tsx` asserts all five rendered size markers.

**Verification:** Pending CI and desktop/mobile browser review. The marker fix preserves the composite's root identity while allowing the standalone box specimen to identify itself.

### 10A. New building blocks: distinct contracts, not duplicate controls

The three newly integrated designs should remain separate public building blocks:

- **StudioLabeledDoubleSideToggle vs StudioDoubleSideToggle:** the center label is a distinct middle segment and changes the visual contract. Keep the labeled variant separate; share lower-level side-toggle behavior rather than merging the components.
- **StudioBarToggleTooltip vs StudioTooltip:** the bar tooltip is an anchored speech bubble with a centered pointer and a specific empty-track placement. Keep the specialized geometry/state contract; share generic token or positioning utilities only where behavior is genuinely identical.
- **StudioTagEditorBox vs StudioTagInputEditor:** the former is a container primitive; the latter is a tag-management composition. Keep both, with explicit component identity and nested composition identity.

The confirmed specimen module now renders:
- Labeled Double Side Toggle at all five supported size tiers.
- Tag Editor Box at all five supported size tiers, with matching closeable badges, text inputs, and add buttons.
- Bar Toggle Tooltip in both filled-track and empty-track states.

An SSR regression test asserts the five-tier markers and both tooltip states. CI and desktop/mobile browser verification remain pending.

## 11. Layout Builder vs Component Grid

Keep these separate:
- `StudioComponentGrid` is a layout primitive that provides rows, cells, gaps, spans, and responsive placement.
- `StudioLayoutBuilder` is an interactive composition tool that selects components and builds arrangements.
- `StudioConfirmedModuleLayoutBuilder` is a catalog-specific builder for composing confirmed module specimens.

They may share grid primitives, but they are not duplicate systems.

## 12. Consolidation order

1. Complete source inventory and dependency mapping.
2. Establish canonical catalog manifest and coverage policy.
3. Verify current branch fixes through CI.
4. Build selector ownership and runtime CSS import map.
5. Resolve API/type/state inconsistencies.
6. Extract confirmed catalog family components without changing behavior.
7. Extract StudioControls families behind compatibility exports.
8. Retire legacy/migration tracks only after explicit acceptance criteria.
9. Remove redundant scripts/styles only after tests prove equivalent coverage.

## Explicit non-goals

- Do not merge hardcoded, migration, and confirmed catalogs into one monolithic component.
- Do not combine Component Grid with Layout Builder.
- Do not combine Tag Editor Box with Tag Input Editor.
- Do not flatten all CSS into one file.
- Do not remove public exports solely to make coverage tests pass.
- Do not treat every repeated declaration as accidental duplication.


## 13. Chat Composer Dock layout/action contract

The Brain composer uses `StudioChatComposerDock` with `layout="toolbar-actions"`, but it owns its Send action inside the field composition. The dock's original type required an `action` for every layout, even though the toolbar layout can legitimately use a separate field-owned action.

**Branch change:** The props contract is now discriminated by layout:
- `inline-actions` requires the dock-level action.
- `toolbar-actions` permits an omitted dock-level action.
- The action wrapper is only rendered when an action exists.

A focused test covers toolbar-actions with no dock-level action. This aligns the API with the actual composition without weakening the inline layout contract. CI verification remains pending.
