# Studio Controls Audit — Phase 1 Source Findings

**Baseline:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Audit branch:** `audit/studio-controls-system-complete-2026-12-11`  
**Scope of this report:** Source-level inspection of the Confirmed Primitive Library catalog, taxonomy, public Studio barrel, tag-editor composition, bar-toggle tooltip, component grid, and existing coverage/test scripts.

This is a source audit only. No browser-rendered parity, build, typecheck, or test-run result is claimed here.

## Executive findings

1. **The bar-toggle tooltip and tag-editor box are not missing from the current audit branch.** An initial catalog-only search missed the connected `StudioConfirmedNewDesignSpecimens.tsx` module. The active catalog renders `ConfirmedNewDesignSpecimens`, and the coverage script includes that module in its specimen-source list. The specimens and tests exist; browser/CI verification is still outstanding.
2. **The tooltip and tag-editor box are distinct design elements, not redundant copies of their parent controls.** The tooltip is an anchored feedback overlay; the box is a container/surface primitive. Both have independent specimen markers and explicit coverage assertions in the connected specimen module.
3. **The component grid is already represented, but the coverage is too narrow to certify its full design contract.** The catalog has a grid/cell/row composition specimen and a separate row helper specimen. The current source snippets do not establish full coverage for column counts, row counts, gaps, placement, spans, responsive behavior, or all size variants.
4. **The two layout builders are intentionally different compositions.** `StudioLayoutBuilder` is a production composition builder; `StudioConfirmedModuleLayoutBuilder` is a library/module layout composition. They should remain distinct unless a behavior-level comparison proves otherwise.
5. **Existing audit scripts overlap but are not identical.** The TypeScript/PostCSS registry scanner is richer than the regex-oriented public-export/catalog matrix. The next consolidation step should make them consume a shared parser-backed report rather than replace one with the other blindly.

## Confirmed evidence

### Finding SC-AUD-001 — Bar-toggle tooltip has independent specimens; runtime verification remains

**Status:** Source coverage present; browser/CI verification pending  
**Severity:** P3 (verification gap, not a missing-design defect)  
**Files:**
- `src/studio-ui/primitives/StudioBarToggleTooltip.tsx`
- `src/studio-ui/primitives/StudioValueToggles.tsx`
- `src/styles/studio-bar-toggle-tooltip.css`
- `src/components/studio-hub/StudioConfirmedNewDesignSpecimens.tsx`
- `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx`
- `src/components/studio-hub/StudioConfirmedNewDesignSpecimens.test.tsx`

**Evidence:**
- The tooltip is a standalone exported component with its own props, CSS import, and `data-vt-library-component` marker.
- The bar-toggle implementation also uses it in production.
- `StudioConfirmedNewDesignSpecimens.tsx` imports the production tooltip component and renders both populated-track and empty-track specimen states.
- The active catalog imports and renders `ConfirmedNewDesignSpecimens` in the Direct Representatives area.
- `confirmed-catalog-coverage.mjs` includes `StudioConfirmedNewDesignSpecimens.tsx` among its specimen sources.
- `StudioConfirmedNewDesignSpecimens.test.tsx` asserts both tooltip states and two tooltip component markers.

**Correct conclusion:** This is not a missing catalog design in the current audit branch. The earlier initial source scan looked only for tooltip tags in the main catalog TSX and failed to follow the imported specimen module. That was an incomplete search, now corrected.

**Remaining action:**
1. Run the focused Vitest specimen test and the Confirmed catalog coverage audit on the current PR head.
2. Verify both states in the rendered `/development` Confirmed track at desktop and mobile.
3. Check bubble positioning, spout geometry, clipping, stacking, and anchor behavior with computed styles.
4. Keep the current independent specimen and test coverage; do not add a duplicate specimen.

### Finding SC-AUD-002 — Tag Editor Box has independent specimens; nested composition marker is intentional

**Status:** Source coverage present; browser/CI verification pending  
**Severity:** P3 (verification gap, not a missing-design defect)  
**Files:**
- `src/studio-ui/primitives/StudioTagEditorBox.tsx`
- `src/studio-ui/primitives/StudioTagInputEditor.tsx`
- `src/styles/studio-tag-editor-box.css`
- `src/components/studio-hub/StudioConfirmedNewDesignSpecimens.tsx`
- `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx`
- `src/components/studio-hub/StudioConfirmedNewDesignSpecimens.test.tsx`

**Evidence:**
- `StudioTagEditorBox.tsx` is a standalone forward-ref container primitive with its own size contract, root marker, CSS, border, radius, fill, padding, and minimum-height behavior.
- `StudioTagInputEditor.tsx` composes the box with text input, add button, and closeable/spectrum tags. In that composition, the box root marker is intentionally overridden to identify the whole composition as `StudioTagInputEditor`.
- `StudioConfirmedNewDesignSpecimens.tsx` imports the production box and renders it independently in all five canonical size tiers.
- The active catalog renders the new-design specimen module.
- `StudioConfirmedNewDesignSpecimens.test.tsx` asserts all five sizes and the component/specimen markers.
- A focused `StudioTagEditorBox.test.tsx` also exists.

**Correct conclusion:** The box is not missing from the current audit branch, and the nested marker override is not itself a defect. The independent specimen is the appropriate way to inspect the box without corrupting the parent composition's identity.

**Remaining action:**
1. Run the dedicated Tag Editor Box test and the new-design specimen test.
2. Verify the independent box specimens and the full Tag Input Editor composition in the live Confirmed track.
3. Confirm the parent composition retains the `StudioTagInputEditor` marker while standalone specimens retain `StudioTagEditorBox`.
4. Keep the existing separate specimen coverage; do not force two library identities onto one DOM root.

### Finding SC-AUD-003 — Component Grid is present and documented; component-level boundary coverage remains to be checked

**Status:** Catalog/source/docs present; exhaustive prop-contract verification pending  
**Severity:** P3  
**Files:**
- `src/studio-ui/primitives/StudioComponentGrid.tsx`
- `src/styles/studio-component-grid.css`
- `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx`
- `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.test.tsx`
- `src/components/studio-hub/__tests__/StudioHubComponentLibraryMobileRegression.test.ts`
- `scripts/audit/studio-component-grid-css-minifier.test.mjs`
- `scripts/audit/confirmed-library-layout.test.mjs`
- `docs/STUDIO_COMPONENT_GRID.md`
- `docs/ui/STUDIO_CONFIRMED_COMPONENT_INVENTORY.md`

**Evidence:**
- The production API supports 1–5 columns, 1–3 rows, five size tiers, radius/square corners, and a configurable numeric gap.
- Cells support explicit column/row placement and column/row spans. The row helper is intended to span the full grid width.
- The Confirmed catalog has a dedicated Component Grid family and includes Grid, Cell, and Row specimens. The top-level live overview grid is a separate catalog layout and must not be confused with the production `StudioComponentGrid` component.
- `docs/STUDIO_COMPONENT_GRID.md` documents the full prop ranges and ownership boundary: grid CSS owns placement/gaps/equal-height rows/corners; child primitives own faces, chevrons, dividers, focus, and interaction.
- Existing tests cover grid CSS divider geometry, catalog registration, mobile library layout, and broad Confirmed Library responsiveness.
- The current focused grid test does not appear to exhaustively test the production component's own prop boundaries (clamping, gap override, corner variants, cell placement/spans, or row helper semantics).

**Correct conclusion:** The Component Grid is not missing from the library. It has a production implementation, catalog family, inventory entry, documentation, and supporting tests. The remaining question is whether its own public prop contract has sufficient executable coverage, not whether the design needs to be added.

**Candidate metadata defect to verify:** `StudioComponentGridRow` delegates to `StudioComponentGridCell` with `colSpan=5` while applying `gridColumn: "1 / -1"` to make the row span the full grid. The visual CSS intent is correct, but the emitted `data-col-span="5"` may misdescribe the actual span when the parent grid has fewer than five columns. Confirm whether any audit/probe/consumer relies on this attribute; if so, use an explicit full-width marker or derive the metadata from the parent grid rather than reporting a false numeric span.

**Action:**
1. Add focused component tests for min/max columns and rows, size/corner variants, custom/default gap, cell placement/spans, and full-width row behavior.
2. Decide whether `data-col-span` on the row helper is intended to be diagnostic metadata; correct it only if consumers depend on its accuracy.
3. Keep the existing catalog family and docs; do not create another grid primitive or duplicate catalog section.
4. Verify actual overflow and row sizing in the browser at desktop and mobile widths.

### Finding SC-AUD-004 — Layout Builder and Confirmed Module Layout Builder must remain separately classified

**Status:** Confirmed distinct source/catalog responsibilities  
**Severity:** Informational  
**Files:**
- `src/studio-ui/primitives/StudioLayoutBuilder.tsx`
- `src/components/studio-hub/StudioConfirmedModuleLayoutBuilder.tsx`
- `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx`

**Evidence:**
- Both have separate catalog specimens and separate source files.
- The production Layout Builder composes production controls into user-configurable rows/columns.
- The Confirmed Module Layout Builder is a library-side composition tool with its own source and styles.
- The catalog describes the production builder as layout-only and the confirmed builder as a module layout composition.

**Action:** Retain both as distinct compositions. Compare their data models and shared layout mechanics for possible low-level utility reuse, but do not merge their user-facing components or semantics.

### Finding SC-AUD-005 — Existing registry and coverage tools need a shared evidence model

**Status:** Confirmed architecture opportunity  
**Severity:** P2  
**Files:**
- `scripts/audit/studio-primitive-registry.mjs`
- `scripts/audit/confirmed-catalog-coverage.mjs`
- `scripts/audit/studio-public-export-catalog-matrix.mjs`
- `scripts/audit/studio-controls-system-audit.test.mjs`
- `scripts/audit/studio-control-css-ownership.test.mjs`

**Evidence:**
- `studio-primitive-registry.mjs` parses TS/TSX with the TypeScript compiler API and CSS with PostCSS. It builds export, import, consumer, specimen, stylesheet, and selector/property overlap reports.
- `confirmed-catalog-coverage.mjs` independently extracts public exports, specimen markers, taxonomy entries, family titles, retired symbols, and representative rows using source-text matching.
- `studio-public-export-catalog-matrix.mjs` is another source-text mapping tool.
- Existing tests already enforce a substantial set of CSS, token, layout, and catalog contracts, but they are distributed across many scripts and test files.

**Action:**
1. Keep the TypeScript/PostCSS parser as the preferred extraction layer.
2. Extract shared JSON facts for public exports, implementation paths, specimen markers, catalog family membership, CSS ownership, and dependencies.
3. Make coverage and matrix checks consume that shared report.
4. Retain narrow unit tests for specific contracts; avoid one giant brittle snapshot test.
5. Add a separate nested-design coverage policy so an internal subprimitive can be required for a specimen without incorrectly requiring every internal helper to become a public export.

## Catalog coverage policy recommendation

Classify each visual element into one of these explicit categories:

- **Direct primitive:** independently reusable visual/control component; requires its own direct specimen.
- **Nested primitive:** independent visual building block used inside a composition; requires an independently inspectable specimen or a documented parent specimen that exposes it distinctly.
- **Composition:** combines multiple primitives into a larger functional design; requires a composition specimen.
- **Variant/state:** meaningful alternate appearance or interaction state; requires coverage within its owning primitive/composition.
- **Layout helper:** arranges existing controls without owning their visual anatomy; requires a layout specimen and boundary-case coverage.
- **Internal implementation detail:** not a library design; no independent specimen unless needed for debugging or visual verification.

This policy resolves the current ambiguity: the tooltip is a nested primitive with independent visual behavior; the tag editor box is a nested surface primitive; the tag input editor is a composition; grid/cell/row are layout helpers/elements; the two layout builders are distinct compositions.

## Next audit actions

1. Extract full TS prop contracts for the grid and both layout builders.
2. Parse the complete CSS import graph and classify duplicate selector/property pairs by selector specificity, media context, layer, and load order.
3. Compare all five audit/test scripts and identify overlapping extraction logic.
4. Expand the component inventory to include local nested primitives that are not public barrel exports.
5. Run the already-added tooltip and tag-editor-box specimen tests; extend only where runtime inspection exposes an uncovered state.
6. Reconcile the design register and task index with these findings.
7. Run the focused test suite and browser checks in a real repository checkout; this report does not claim those runs have occurred.


### Finding SC-AUD-006 — The two layout builders are separate interfaces over one canonical component registry

**Status:** Confirmed source architecture; shared-registry design is already implemented  
**Severity:** P3 (contract and test coverage review)  
**Files:**
- `src/studio-ui/primitives/StudioLayoutBuilder.tsx`
- `src/components/studio-hub/StudioConfirmedModuleLayoutBuilder.tsx`
- `src/studio-ui/index.ts`
- `src/styles/studio-layout-builder.css`
- `src/styles/studio-confirmed-module-layout-builder.css`

**Evidence:**
- The production `StudioLayoutBuilder` exports `STUDIO_LAYOUT_BUILDER_ENTRIES`, a shared registry of real production components with render callbacks and optional intrinsic sizing.
- `StudioConfirmedModuleLayoutBuilder` imports that registry through the public Studio barrel and uses it for its component dropdown and preview renderer.
- The production builder is the end-user layout editor; the confirmed builder is a library specimen/composition builder. They have separate UI state, layout models, controls, and styles.
- The registry is already shared, so duplicating the component list or render map in the confirmed builder would be a regression.

**Correct conclusion:** Retain both builders as separate interfaces. Their shared entry registry is the correct reuse boundary. Do not merge the components simply because both create rows and columns.

**Remaining action:**
1. Test that every entry ID is unique and that each render callback returns a valid component at all supported size brackets.
2. Verify that the confirmed builder's width model (full/half/third/quarter) maps correctly to the production builder's width model (full/1/2/1/3/1/4).
3. Add interaction tests for adding a component, row overflow, explicit new rows, removing items, and empty rows.
4. Check whether the module-level `nextId` counter should be replaced with `useId`/stable IDs or remain as a simple local key allocator; this is a deterministic-rendering and testability question, not a confirmed bug.
5. Ensure the component registry's public import path does not create a problematic circular dependency through `src/studio-ui/index.ts`; inspect the actual module graph and build output.

### Finding SC-AUD-007 — Component Grid full-width row emits a fixed span of five

**Status:** Confirmed source behavior; downstream impact not yet established  
**Severity:** P2 (metadata correctness / audit reliability)  
**Files:**
- `src/studio-ui/primitives/StudioComponentGrid.tsx`
- `src/styles/studio-component-grid.css`
- `scripts/audit/studio-component-grid-css-minifier.test.mjs`
- `docs/STUDIO_COMPONENT_GRID.md`

**Evidence:**
- `StudioComponentGrid` accepts 1–5 columns.
- `StudioComponentGridRow` renders `StudioComponentGridCell` with `colSpan={5}`, so the cell emits `data-col-span="5"` and `grid-column-end: span 5`.
- The same row overrides its inline `gridColumn` with `1 / -1`, which is the actual full-width placement rule.
- Therefore, for parent grids with fewer than five columns, the DOM metadata says five columns while the inline grid placement means all available columns.

**Correct conclusion:** The visual placement may be correct; the diagnostic metadata is not an accurate representation of the effective full-width span for all supported grid widths. This is a real source inconsistency, but no evidence yet shows a consumer reads `data-col-span`.

**Action:**
1. Search all production, test, probe, and CSS consumers of `data-col-span`.
2. If the attribute is only diagnostic, replace the misleading numeric value with an explicit `data-full-width="true"` marker and avoid a fake numeric span; preserve any existing selectors/consumers.
3. If a consumer requires numeric span, pass the parent column count through a dedicated full-row API or compute the effective span from the grid context.
4. Add component tests for 1-, 2-, 3-, 4-, and 5-column grids.
5. Keep the visual CSS rule `grid-column: 1 / -1` unless browser testing shows a layout defect.

### Finding SC-AUD-008 — Component Grid focus and child-border suppression need accessibility/runtime verification

**Status:** Confirmed CSS policy; accessibility impact unverified  
**Severity:** P2 (verification)  
**Files:**
- `src/styles/studio-component-grid.css`
- `src/studio-ui/primitives/StudioComponentGrid.tsx`

**Evidence:**
- The grid intentionally owns the outer border and internal dividers, and child elements have border and radius suppressed with `!important`.
- Focus outlines on descendant Studio controls are suppressed with `outline: none !important`; a 2px inset focus box-shadow is used instead.
- The stylesheet does not by itself prove that keyboard focus is always visible under forced-colors/high-contrast settings, clipping, nested controls, or all child control types.

**Action:**
1. Verify keyboard-only navigation through multiple grid cells and ensure the active control is visibly identifiable.
2. Test forced-colors/high-contrast mode and Windows browser behavior.
3. Confirm the inset focus ring is not clipped by the grid's `overflow: hidden` or obscured by adjacent cells.
4. Confirm nested focusable children are not incorrectly stripped of their own border or radius when the grid contains a composition rather than one direct control.
5. Only change the focus/border rules after browser evidence and regression tests are available.


### Finding SC-AUD-009 — The AST registry is a strong source inventory, but not yet a complete component/variant evidence graph

**Status:** Confirmed scanner-scope limitations from direct source inspection  
**Severity:** P1 (audit completeness / false-negative risk)  
**Files:**
- `scripts/audit/studio-primitive-registry.mjs`
- `scripts/audit/studio-primitive-registry.test.mjs`
- `src/studio-ui/index.ts`
- `src/components/studio-hub/confirmedCatalogTaxonomy.ts`

**What the scanner already does well:**
- Uses the TypeScript compiler API for TS/TSX imports, exported declarations, named re-exports, JSX tags, and library specimen markers.
- Resolves public named re-export chains to implementation declarations.
- Walks the active Confirmed catalog's reachable local modules under `src/components/studio-hub/`.
- Records direct named imports from `src/studio-ui/**`, aliases, whether the imported local name appears as a JSX tag in the same file, and whether the consumer is a test.
- Parses CSS with PostCSS and records declarations, custom properties, variable references, `!important`, imports, and at-rule context.

**Confirmed coverage limits:**
1. Public value exports and catalog bindings are filtered to names beginning with `Studio`. The public barrel also exports visual recipes such as `MetadataEditorRecipe` and `SearchResultsRecipe`, which are required by the taxonomy but are not represented in the registry's `publicExports` rows or Studio-prefixed catalog bindings. The separate text-based coverage check currently compensates for some of this, but the AST report is not the single complete visual-export authority.
2. The source declaration inventory includes locally exported declarations beginning with `Studio`; it is not a full inventory of private/internal declarations, all exported identifiers, or every public visual symbol.
3. Import-consumer mapping handles named imports whose imported symbol begins with `Studio`. Namespace imports are parsed as `*` but excluded from the consumer filter; namespace JSX such as `<Controls.StudioButton />` is therefore not joined to the imported component. Re-exported imports are not traced from each consumer to their final implementation in the consumer table.
4. The same-file JSX check only proves that the local import binding appears as a JSX tag in that file. It does not prove runtime rendering, reachability through a conditional branch, props/variant coverage, or visual correctness.
5. The catalog traversal intentionally follows local modules under `src/components/studio-hub/`; it does not establish that every imported visual element from other source roots is represented unless the reachable catalog module itself carries the specimen marker.
6. The parser records named export declarations/re-exports; it does not provide a complete semantic model for every TypeScript export form (for example, `export *`, export assignments, namespace member usage, or destructured variable declarations).

**Correct conclusion:** The AST registry is the preferred extraction foundation, but its current output must be described as a strong partial graph—not as the definitive complete inventory of all public visuals, internal helpers, consumers, nested designs, or variants.

**Action:**
1. Expand the registry's public visual export policy to derive candidates from catalog imports/specimen markers and the taxonomy, not only the `Studio` prefix.
2. Add fixtures for recipe exports, namespace imports/JSX, `export *`, export assignments, destructured declarations, and consumer re-export chains.
3. Distinguish source declaration, public API symbol, visual component, data/helper export, catalog specimen, and consumer usage as separate node types.
4. Record component-to-component JSX edges and prop/variant literals where statically recoverable; label dynamic/conditional cases as unknown rather than assumed covered.
5. Preserve the existing independent coverage checks until the AST report demonstrates parity. Do not remove the text-based matrix merely because the AST report is more sophisticated.

### Finding SC-AUD-010 — CSS scanner detects exact syntactic duplicates, not semantic cascade conflicts

**Status:** Confirmed limitation, explicitly acknowledged by current report wording  
**Severity:** P1 (CSS audit confidence)  
**Files:**
- `scripts/audit/studio-primitive-registry.mjs`
- `scripts/audit/studio-primitive-registry.test.mjs`
- `src/styles/studio-control-entry.css`
- `src/styles/studio-control-system.css`

**Evidence:**
- PostCSS records each selector/property pair and flags repeated occurrences only when the selector string and property string match exactly.
- At-rule context is retained, but the duplicate detector does not compute selector specificity, selector-list intersection, cascade layer precedence, stylesheet import order, source order, inheritance, or runtime state/DOM applicability.
- A broad selector such as `[data-vt-studio-control]` and a narrower selector such as `button[data-vt-studio-control][data-size="compact"]` can compete for the same property without appearing as an exact duplicate pair.
- The entry stylesheet imports a long ordered sequence of base, family, recovery, correction, parity, and requested-refinement sheets. An unordered list of CSS files/edges is not itself a final cascade verdict.

**Correct conclusion:** The current CSS report is a useful collision candidate inventory and import map. It cannot establish that an override is dead, contradictory, redundant, or safe to delete.

**Action:**
1. Add an explicit ordered stylesheet-entry traversal beginning at `studio-control-entry.css`, resolving nested `@import` edges in execution order and preserving media/support/layer conditions.
2. Add selector specificity and selector-list parsing, then report likely overlap candidates separately from exact duplicate selector/property pairs.
3. Track cascade layers and important-origin precedence; retain source order for same-specificity ties.
4. Group declarations by property and overlapping selector scope, then require computed-style/browser evidence before assigning a final owner or deleting a rule.
5. Keep the report language explicit: syntactic duplicate, probable overlap, and browser-confirmed conflict are three different statuses.


### Finding SC-AUD-011 — StudioControls is a large canonical implementation module; several dedicated files are compatibility re-export shims, not duplicate implementations

**Status:** Confirmed from current source  
**Severity:** P2 (maintainability / ownership clarity)  
**Files:**
- `src/studio-ui/primitives/StudioControls.tsx`
- `src/studio-ui/primitives/StudioDropdown.tsx`
- `src/studio-ui/primitives/StudioSimpleDropdown.tsx`
- `src/studio-ui/primitives/StudioSplitTextInput.tsx`
- `src/studio-ui/primitives/StudioIconRailTextInput.tsx`
- `src/studio-ui/index.ts`

**Evidence:**
- `StudioControls.tsx` is 3,634 lines / 167,308 bytes on the audited branch. It contains several unrelated primitive families, their prop contracts, internal helpers, and re-exports from the text-field and value-toggle modules.
- `StudioDropdown.tsx` (255 bytes) and `StudioSimpleDropdown.tsx` (279 bytes) explicitly identify themselves as deprecated compatibility entry points and re-export implementations from `StudioControls.tsx`.
- `StudioSplitTextInput.tsx` (492 bytes) explicitly states that the split-input implementation lives in `StudioControls.tsx` and re-exports its named variants/types.
- `StudioIconRailTextInput.tsx` (407 bytes) is a deprecated alias layer that maps legacy icon-rail names to the split text-input implementations in `StudioControls.tsx`.
- Therefore, these small files are not competing implementations and should not be treated as duplicate source merely because their filenames resemble standalone primitive modules.

**Correct conclusion:** The real consolidation target is the oversized canonical implementation module and its family boundaries—not the compatibility shims. The shims preserve import-path/API compatibility and should remain until the full consumer graph proves they can be retired safely.

**Action:**
1. Treat `StudioControls.tsx` as the current canonical owner for the implementations it defines.
2. Build a family-by-family declaration/import dependency map before extraction; identify shared helpers such as split shell geometry and internal action stacks.
3. If extraction is justified, move cohesive implementation families into dedicated modules while preserving `StudioControls.tsx` as a compatibility facade that re-exports the existing public names.
4. Preserve deprecated path shims until production and test consumers have been enumerated and migrated deliberately.
5. Avoid moving CSS imports or changing import order during a source-only extraction; retain one explicit style-entry owner and prove behavior with tests/build/browser parity.


### Finding SC-AUD-012 — ConfirmedCatalogFamilyName is a stale seven-label type beside the active sixteen-family taxonomy

**Status:** Confirmed type-policy mismatch; downstream use not found in repository code search  
**Severity:** P2 (public type/API accuracy)  
**Files:**
- `src/components/studio-hub/confirmedCatalogTaxonomy.ts`
- `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx`
- `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.test.tsx`
- `scripts/audit/confirmed-library-layout.test.mjs`

**Evidence:**
- The active taxonomy defines 16 ordered family IDs (excluding Representatives and Unsorted).
- `CONFIRMED_CATALOG_FAMILY_META` provides 16 distinct display titles: Text Fields; Split & Icon-Rail Text Fields; Buttons; Icon Buttons; Badges; Tags & Status; Switches / Toggles / Radio / Checkbox; Counters; Steppers & Sliders; Dropdowns; Modules & Frames; Accordions & Layout; Chat & Meta; Calendar; Compositions; Overlays & Feedback.
- The exported `ConfirmedCatalogFamilyName` union still lists only seven broad/legacy labels: Text Fields, Buttons & Badges, Dropdowns, Controls, Modules & Frames, Compositions, and Unsorted.
- `StudioHubConfirmedPrimitiveCatalog.tsx` re-exports this type, so it remains part of the catalog module's public type surface.
- Repository code search found the active definition and re-export, plus historical/archive references and test delimiters; no active consumer of the type itself was found.

**Correct conclusion:** This appears to be stale legacy typing, not evidence that the active 16-family metadata is wrong. It should not be used as the current family-name type.

**Action:**
1. Confirm whether external consumers import `ConfirmedCatalogFamilyName`; repository search cannot prove the absence of downstream consumers.
2. If retained, redefine it from the current family metadata's literal title values plus the explicit Representatives/Unsorted labels, or replace it with a clearly named legacy type if compatibility requires the old seven labels.
3. Add a type-level test that the union accepts every current family display name and rejects removed legacy labels unless they are explicitly documented compatibility values.
4. Remove the stale re-export only after checking downstream usage and compatibility policy. Do not alter the 16-family IDs/order to fit the old union.
