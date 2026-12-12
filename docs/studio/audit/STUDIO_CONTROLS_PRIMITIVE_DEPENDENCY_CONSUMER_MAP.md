# Studio Controls — Primitive Dependency & Consumer Map

**Branch:** `audit/studio-controls-system-complete-2026-12-11`  
**Status:** Static source map from the branch; no implementation changes.  
**Primary sources:** `src/studio-ui/primitives/StudioControls.tsx`, `StudioValueToggles.tsx`, `src/studio-ui/index.ts`, dedicated primitive entry files, and in-repository importers.

## Executive summary

The active Studio Controls system is not a collection of independent one-component files. It is a hybrid architecture:

- `StudioControls.tsx` is a large implementation module (3,634 lines; 167,308 characters) and a compatibility facade.
- `StudioValueToggles.tsx` is a dedicated implementation module (452 lines; 24,332 characters) but is re-exported from `StudioControls.tsx`.
- Several dedicated primitive files are thin compatibility entry points that re-export implementations from `StudioControls.tsx`.
- The public barrel `src/studio-ui/index.ts` mixes exports from the aggregate module and dedicated modules.
- The Confirmed Primitive Library also mixes public-barrel imports with direct module imports.

The most useful next consolidation is not a wholesale file split. It is to formalize ownership and break the value-toggle cycle with the smallest safe change.

## 1. Confirmed module dependency cycle

```mermaid
flowchart LR
  A["StudioControls.tsx\n3,634 lines"] -->|"re-exports values + types"| B["StudioValueToggles.tsx\n452 lines"]
  B -->|"imports StudioSplitShell"| A
  C["src/studio-ui/index.ts"] -->|"exports toggle API directly"| B
  C -->|"exports main control API"| A
```

**Confirmed source edges:**
1. `StudioControls.tsx` re-exports toggle values and types from `./StudioValueToggles` near the end of the file.
2. `StudioValueToggles.tsx` imports `StudioSplitShell` from `./StudioControls`.
3. `src/studio-ui/index.ts` already exports the public toggle API directly from `./primitives/StudioValueToggles`.

**Runtime status:** The cycle is confirmed in source. No runtime exception or initialization bug has been demonstrated in this audit.

### Preferred low-risk cycle resolution

Before extracting `StudioSplitShell`, test the smaller change:

- Remove the compatibility re-export of toggle values/types from `StudioControls.tsx`.
- Keep the existing direct public-barrel exports from `StudioValueToggles.tsx`.
- Keep `StudioSplitShell` internal and in its current module for this first pass, consistent with the D6 decision in `docs/domains/studio-controls/CPL_PARITY_DECISIONS.md`.
- Search all in-repository production and test imports for direct imports of toggle symbols from `StudioControls`; migrate any found to `StudioValueToggles` or the public barrel.
- Add a dependency-cycle contract test and run toggle, split-shell, layout-builder, dropdown, upload-frame and catalog tests.

This removes the back-edge without moving a shared implementation or changing the public barrel. If external consumers rely on the old internal path, retain a deprecated facade only if it can be implemented without recreating the cycle. If the smaller change is not viable, the fallback is to extract the shell into a dependency-neutral internal module, not to export it publicly.

## 2. StudioControls direct import consumers

The following active source files directly import from `StudioControls.tsx` or from its compatibility entry points. This inventory is based on source retrieval from the audit branch. It is a static map, not a runtime execution trace.

### Primitive-to-primitive consumers

| Importer | What it obtains from the aggregate module | Ownership classification |
|---|---|---|
| `StudioDropdown.tsx` | `StudioDropdown` and related types, re-export only | Deprecated compatibility entry |
| `StudioSimpleDropdown.tsx` | `StudioSimpleDropdown` and related types, re-export only | Deprecated compatibility entry |
| `StudioSplitTextInput.tsx` | Split text input family and types, re-export only | Compatibility entry; implementation remains aggregate |
| `StudioIconRailTextInput.tsx` | Legacy icon-rail names mapped to split text inputs | Deprecated alias facade |
| `StudioPanelModule.tsx` | `StudioTextBox` | Shared primitive consumer |
| `StudioResourceSplitButton.tsx` | `StudioSpectrumTag`, `StudioSplitIconSection` | Shared primitive consumer |
| `StudioBetaButtonDesignModule.tsx` | Button and icon-button families | Shared primitive consumer |
| `StudioUploadFrame.tsx` | Internal `StudioSplitShell` | Shared internal composition consumer |
| `StudioTagInputEditor.tsx` | Closeable/spectrum tags, square icon button, text input | Compound primitive consumer |
| `StudioMultiSectionModule.tsx` | `StudioTextBox` | Shared primitive consumer |
| `StudioCalendarPrimitives.tsx` | Closeable/spectrum tags | Compound primitive consumer |
| `StudioInteractiveChecklist.tsx` | Spectrum tag, split text input, text input, top split module, checkbox | Compound primitive consumer |
| `StudioLayoutBuilder.tsx` | Imports value toggles directly from `StudioValueToggles`; imports text input/textarea directly from dedicated modules | Composition consumer; not a reason to re-export toggles from aggregate |
| `StudioVideoCatalogDropdown.tsx` | Split text input, internal `StudioSplitShell`, spectrum tag | Compound primitive consumer |

### Application, feature and catalog consumers

| Importer | Imported controls / families |
|---|---|
| `src/components/brain/BrainStatusIndicatorShowcase.tsx` | Brain status indicator |
| `src/components/studio-hub/StudioHubProductionButtonCatalog.tsx` | Button and split-left button |
| `src/components/metadata/EducationTimestampNotes.tsx` | Text area |
| `src/components/studio-hub/StudioConfirmedNewDesignSpecimens.tsx` | Closeable badge, square icon button, text input |
| `src/views/vault/VaultVideoWorkbench.tsx` | Text box |
| `src/components/subtoolbox/SubToolboxCompoundPrimitives.tsx` | Split-left button |
| `src/views/vault/VaultImageWorkbench.tsx` | Side text counter, square icon button, text box |
| `src/components/subtoolbox/VaultAssetModule.tsx` | Spectrum tag |
| `src/components/projects/ProjectKanbanWorkspace.tsx` | Text input |
| `src/components/subtoolbox/SubToolboxSplitPrimitives.tsx` | Split-left button and props |
| `src/components/subtoolbox/SubToolboxPrimitives.tsx` | Word toggle, text box, input/textarea aliases, switch and choice aliases |
| `src/components/metadata/CanonicalMetadataSections.tsx` | Text input and text area |
| `src/components/studio-hub/StudioHubCompletePrimitiveCatalog.tsx` | Broad catalog of buttons, badges, dropdowns, counters, sliders, text fields, switches, upload frame |
| `src/components/studio-hub/StudioHubPrimitiveMigrationCatalog.tsx` | Migration catalog for buttons, dropdowns, counters, sliders and fields |
| `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx` | Core confirmed catalog controls via aggregate import, plus many dedicated-module imports |
| `src/views/CreatorVaultOS.tsx` | Legend dropdown, spectrum tag, textarea, textbox, text input, upload frame |

**Static count:** 14 primitive-to-primitive importer paths and 16 application/catalog importer paths were inspected. The list should be refreshed by running the TypeScript registry on a local checkout before any import migration is merged.

## 3. SplitShell consumers and ownership

`StudioSplitShell` is intentionally not exported from the public barrel. The current source and direct consumers show it is an internal composition primitive.

| Source | Usage |
|---|---|
| `StudioControls.tsx` | Owns the implementation and uses it for split buttons, dropdowns, split text inputs and related compositions |
| `StudioValueToggles.tsx` | Imports it for arrow, side, bar and double-side toggle families |
| `StudioUploadFrame.tsx` | Imports it for upload-frame split anatomy |
| `StudioVideoCatalogDropdown.tsx` | Imports it for catalog dropdown split anatomy |

The ownership docs state that `StudioSplitShell` is internal and that `StudioControls.tsx` and `StudioValueToggles.tsx` retain the production markup/interaction. The D6 parity decision also explicitly says `StudioSplitShell` stays internal. These constraints argue against exporting the shell merely to fix the cycle.

**Resolution order:** first remove the unnecessary aggregate re-export of `StudioValueToggles`, because the public barrel already exports that family directly. Only extract the shell if the dependency audit shows another unavoidable cycle or a better ownership boundary.

## 4. Dedicated modules that are currently facades

| File | Current implementation status | Recommendation |
|---|---|---|
| `StudioDropdown.tsx` | 4-line deprecated re-export of implementation in `StudioControls.tsx` | Keep as a compatibility path until consumer/external usage is proven absent; eventual implementation owner should be dedicated dropdown module |
| `StudioSimpleDropdown.tsx` | 4-line deprecated re-export of implementation in `StudioControls.tsx` | Fold as the `simple` variant of `StudioDropdown` as recorded in D6; retain facade only if needed |
| `StudioSplitTextInput.tsx` | 15-line re-export of implementations in `StudioControls.tsx` | Do not treat as a second implementation; choose one canonical module location after CSS and test ownership is mapped |
| `StudioIconRailTextInput.tsx` | 8-line deprecated alias facade mapping older names to split text input exports | Keep alias ledger; deprecate only after consumer search and migration |
| `StudioTextInput.tsx` | Real dedicated implementation imported by `StudioControls.tsx` and directly by other primitives | Canonical implementation should remain here |
| `StudioTextArea.tsx` | Real dedicated implementation imported by `StudioControls.tsx` and directly by other primitives | Canonical implementation should remain here |
| `StudioValueToggles.tsx` | Real dedicated toggle implementation, re-exported by aggregate module and public barrel | Canonical implementation should remain here |

The current source has a split between implementation ownership and filename/API ownership. The facade files are not duplicate component implementations, but they do add navigation and maintenance overhead.

## 5. Public barrel import policy

The public barrel `src/studio-ui/index.ts` currently:
- Exports the main control family from `./primitives/StudioControls`.
- Exports the value-toggle family directly from `./primitives/StudioValueToggles`.
- Exports many later families directly from dedicated primitive modules.
- Exports `StudioDropdown` through the compatibility facade `./primitives/StudioDropdown`.
- Does not export `StudioSplitShell`, consistent with its internal-only status.

The Confirmed Primitive Library imports some controls from `../../studio-ui`, some from `../../studio-ui/primitives/StudioControls`, and some directly from dedicated primitive modules. This creates a split test contract: a specimen may work through a private implementation import even if the public API is absent or broken.

**Recommendation:** use the public barrel for public-API specimens and consumer examples. Allow direct implementation imports only for internal compositions and explicitly mark those cases in the catalog manifest.

## 6. Large-module decomposition candidates

Do not split `StudioControls.tsx` by arbitrary line ranges. Extract by family and dependency direction, with tests and CSS ownership following each family.

| Candidate family | Current implementation location | Extraction priority | Notes |
|---|---|---:|---|
| Split shell + split icon section | `StudioControls.tsx` | P1, after cycle fix | Keep internal; shared by buttons, fields, upload frame, video catalog, toggles |
| Dropdowns | `StudioControls.tsx` | P1 | D6 already directs `StudioSimpleDropdown` into `StudioDropdown`; move implementation only with menu/focus contracts |
| Split text inputs | `StudioControls.tsx` | P1 | Existing facade file is already present; align implementation and CSS ownership before moving |
| Buttons + split buttons | `StudioControls.tsx` | P2 | Many consumers; preserve all button variants and split geometry contracts |
| Badges + tags | `StudioControls.tsx` | P2 | Compound consumers include tag editor, calendar and vault |
| Choices/switches/word toggles | `StudioControls.tsx` | P2 | Aliases/casing require consumer map |
| Counters/steppers/sliders | `StudioControls.tsx` plus dedicated toggle family | P2 | Shared rail behavior and size-tier tests are critical |
| Text input/textarea | Dedicated modules | Keep | Already have canonical implementations |

## 7. Alias and compatibility ledger

| Alias / wrapper | Canonical target | Current status |
|---|---|---|
| `Studioarea` | `StudioTextArea` | Alias declared in aggregate module |
| `StudioSwitch` | `Studioswitch` | Alias declared in aggregate module |
| `StudioWordToggle` | `Studiotoggle` | Alias declared in aggregate module |
| `StudioDropdown.tsx` | `StudioDropdown` in `StudioControls.tsx` | Deprecated re-export facade |
| `StudioSimpleDropdown.tsx` | `StudioSimpleDropdown` / `StudioDropdown` simple variant | Deprecated re-export facade |
| `StudioSplitTextInput.tsx` | Split input family in `StudioControls.tsx` | Re-export facade |
| `StudioIconRailTextInput.tsx` | Split text input family | Deprecated legacy aliases |
| `StudioInput` | `StudioTextInput` implementation | Exported from dedicated text input module and re-exported by aggregate |
| `StudioNumberInput` | `StudioTextInput` with `type="number"` | Thin behavioral wrapper, not a duplicate input implementation |

Do not infer that an alias is removable just because it is a one-line assignment. Search production and test consumers, then check historical/public import compatibility.

## 8. Audit and test implications

The repository already has a TypeScript/PostCSS registry engine at `scripts/audit/studio-primitive-registry.mjs`. It parses source using the TypeScript compiler API, follows local import edges, records Studio-prefixed imported bindings, notes whether an imported local name appears as JSX, traverses catalog-reachable modules, and analyzes CSS rules/imports.

This is the correct foundation for generating the full machine-readable dependency graph. It should be the single canonical report generator rather than duplicating its work with another regex-based registry.

**Focused tests to run after a cycle or extraction change:**
- `src/studio-ui/primitives/StudioValueToggles.test.tsx`
- `src/studio-ui/primitives/StudioControls.test.tsx`
- `src/studio-ui/primitives/StudioControls.react-hooks.test.ts`
- `src/studio-ui/primitives/StudioControls.migration.test.tsx`
- `src/studio-ui/primitives/StudioControls.hold-repeat.test.tsx`
- `src/studio-ui/primitives/StudioSplitTextInput.test.tsx`
- `src/studio-ui/primitives/StudioUploadFrame.test.tsx` (if present; confirm path before invoking)
- `src/studio-ui/primitives/StudioVideoCatalogDropdown.test.tsx` (if present; confirm path before invoking)
- `src/studio-ui/primitives/StudioLayoutBuilder.test.tsx` (if present; confirm path before invoking)
- `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.test.tsx`
- `scripts/audit/studio-primitive-registry.mjs` via `npm run test:studio-primitive-registry`

The current `test:studio-controls` script already includes the ValueToggles, Controls, SplitTextInput, catalog and several focused contract tests. It does not replace a full production build or the actual `/development` browser probe.

## 9. Remaining verification

- Full import graph must be regenerated locally with `npm run audit:studio-primitive-registry` on this exact branch.
- GitHub code search is useful for discovery but is not a complete branch-specific consumer graph; the source paths listed above were fetched from the audit branch where possible.
- No npm scripts, tests, typecheck, build, browser test or live CPL probe were run in this step.
- No implementation, public export, alias, CSS rule or catalog specimen was changed.

## Decision

Treat `StudioControls.tsx` as a compatibility aggregate pending family-by-family decomposition. Treat individual facade files as aliases, not duplicate implementations. Break the circular dependency first using the lowest-risk route: preserve `StudioSplitShell` as internal and remove the unnecessary aggregate toggle re-export only after the consumer/test check confirms no required internal import path depends on it.


## 10. Cycle-resolution evidence update

A focused consumer check was completed after the initial map:

- `src/studio-ui/index.ts` exports the toggle family directly from `./primitives/StudioValueToggles`.
- `src/studio-ui/primitives/StudioLayoutBuilder.tsx` imports `StudioArrowToggle`, `StudioBarToggle`, `StudioDoubleSideToggle`, `StudioDoubleSplitWordCounter` and `StudioSideToggle` directly from `./StudioValueToggles`.
- `src/studio-ui/primitives/StudioLabeledDoubleSideToggle.tsx` imports `StudioSideToggle` directly from `./StudioValueToggles`.
- `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx` imports `StudioDoubleSplitBarToggle` and `StudioDoubleSplitWordCounter` directly from `../../studio-ui/primitives/StudioValueToggles`.
- `src/studio-ui/primitives/StudioValueToggles.test.tsx` imports the tested toggle components directly from `./StudioValueToggles`.
- `src/studio-ui/primitives/StudioControls.test.tsx` imports `StudioWordToggle` (the separate word-toggle component defined in `StudioControls.tsx`), not the arrow/side/bar family being re-exported from `StudioValueToggles.tsx`.
- `src/studio-ui/primitives/StudioControls.migration.test.tsx` does not import the value-toggle family from `StudioControls.tsx`.

**Updated recommendation:** the smallest cycle break is now strongly favored: remove only the value-toggle value/type re-export statements from `StudioControls.tsx`, retaining all direct public-barrel exports from `StudioValueToggles.tsx`. This keeps `StudioSplitShell` internal and avoids moving its implementation. Before implementation, run a final exact-import search over the complete branch and add a test that asserts the public barrel still exports every required toggle. Do not remove similarly named `StudioWordToggle` / `Studiotoggle` aliases; those are a separate component family.

**Caveat:** GitHub code search is not a substitute for the local TypeScript registry and may not enumerate external consumers. The repository's current test source indicates that the toggle tests already use the dedicated module.


## 11. Minimal cycle-boundary change applied on the audit branch

**Implementation commit:** `c681dec249d1579953045542b579d71aa7641a58`

The two compatibility re-export statements for the value-toggle family were removed from `src/studio-ui/primitives/StudioControls.tsx`:

- Value exports: `StudioArrowToggle`, `StudioSideToggle`, `StudioDoubleSideToggle`, `StudioBarToggle`, `STUDIO_VALUE_TOGGLE_VARIANTS`.
- Type exports: `StudioToggleAppearance`, `StudioArrowToggleProps`, `StudioSideToggleProps`, `StudioDoubleSideToggleProps`, `StudioBarToggleProps`.

The owning module and public barrel remain unchanged. `src/studio-ui/index.ts` continues exporting all public value-toggle values and types from `StudioValueToggles.tsx`. `StudioSplitShell` remains internal and in `StudioControls.tsx`; no component implementation or markup was moved.

### Regression contract added

- `scripts/audit/studio-value-toggle-cycle.test.mjs`
- `npm run test:studio-value-toggle-cycle`
- Integrated into `npm run test:studio-controls`.

The test checks that the aggregate no longer re-exports the toggle module, all six toggle values and seven associated public types remain available from the barrel, and the toggle implementation retains its internal `StudioSplitShell` dependency.

**Verification limitation:** the repository is not mounted as a local checkout in this session, and the branch push did not trigger any GitHub Actions workflow. Therefore the new test, existing Studio Controls suite, typecheck and build have **not been executed** here. The source and package-script changes were re-fetched from the branch to confirm their committed contents; that is source verification, not a passing test run.


### Post-change source-level verification

The committed source was re-fetched and the regression contract's assertions were evaluated against the branch contents. All 16 source-level checks passed:

- No value-toggle re-export remains in `StudioControls.tsx`.
- All six public value-toggle exports and seven associated type exports remain in `src/studio-ui/index.ts`.
- `StudioValueToggles.tsx` still imports the internal `StudioSplitShell`.
- The dedicated regression test is registered in `package.json` and included in `test:studio-controls`.

The remaining direct imports of `StudioControls` from other primitives are consumers of shared controls, not a back-edge from the value-toggle implementation. The aggregate's own implementation dependencies inspected here are the dedicated `StudioTextInput`, `StudioTextArea`, `StudioWordCounter`, focus and menu-presence helpers. The two field modules do not import back from `StudioControls`; `StudioWordCounter.ts` has no imports. This narrows the known active primitive cycle to the removed value-toggle re-export edge.

These are source-level checks performed against retrieved branch contents, **not execution of Node/Vitest**. The full TypeScript dependency graph and runtime module initialization still require local test/build verification.


## 11. Remaining primitive-family dependency pass (2026-12-12)

This pass inspected the source imports and exported declarations of the remaining implementation/helper modules in `src/studio-ui/primitives`. It is a branch-specific source inspection, not a generated TypeScript compiler graph. The full registry still requires a local run of `npm run audit:studio-primitive-registry`.

### 11.1 Ownership classifications

| Module | Observed role | Dependency notes |
|---|---|---|
| `StudioControls.tsx` | Aggregate implementation + compatibility surface | Retains shared split-shell implementation and many control families; toggle re-export cycle edge removed in this branch |
| `StudioValueToggles.tsx` | Dedicated family implementation | Imports internal `StudioSplitShell` from aggregate; public barrel exports this module directly |
| `StudioTextInput.tsx` | Canonical input implementation | Standalone family; imports tokens and its CSS |
| `StudioTextArea.tsx` | Canonical textarea implementation | Standalone family; imports tokens and entry CSS |
| `StudioSplitTextInput.tsx` | Compatibility re-export facade | Split input implementation remains in aggregate |
| `StudioDropdown.tsx`, `StudioSimpleDropdown.tsx` | Deprecated compatibility facades | Both re-export aggregate implementations |
| `StudioIconRailTextInput.tsx` | Deprecated naming alias facade | Maps legacy icon-rail names to split-input exports |
| `StudioBarToggleTooltip.tsx` | Standalone leaf primitive | React + dedicated CSS only |
| `StudioChatComposerDock.tsx`, `StudioChatResponseShell.tsx` | Standalone composition/presentation primitives | React + dedicated CSS only; no primitive-module imports observed |
| `StudioComponentGrid.tsx` | Standalone layout primitive | React + entry CSS only |
| `StudioDashboardPrimitives.tsx` | Standalone dashboard/icon/metric primitive family | React, Lucide, tokens and CSS; no aggregate import observed |
| `StudioDataVisualModule.tsx` | Standalone data-visual composition | React + entry and module CSS; no primitive-module import observed |
| `StudioIconTitleModule.tsx`, `StudioInterModule.tsx`, `StudioLedBadgeTab.tsx`, `StudioResponseMetaRow.tsx`, `StudioSpectrumSurface.tsx` | Standalone presentation/module primitives | React, tokens where needed, and dedicated CSS; no aggregate import observed |
| `StudioSplitAccordion.tsx` | Standalone interactive/layout primitive | React + entry and module CSS; no primitive-module import observed |
| `StudioTagEditorBox.tsx` | Standalone tag-editor field primitive | React + tokens + dedicated CSS |
| `StudioWordCounter.ts` | Standalone utility | No imports observed |
| `useStudioInteractionFocus.ts`, `useStudioMenuPresence.ts` | Shared hooks/helpers | Leaf helpers; no aggregate dependency observed in their own source |
| `StudioCalendarPrimitives.tsx` | Compound primitive family | Imports closeable/spectrum tags from aggregate |
| `StudioInteractiveChecklist.tsx` | Compound interactive primitive | Imports tags, split/text inputs, top split module and checkbox from aggregate |
| `StudioLabeledDoubleSideToggle.tsx` | Labeled toggle composition | Imports `StudioSideToggle` directly from dedicated value-toggle module |
| `StudioLayoutBuilder.tsx` | High-level composition/orchestration module | Imports aggregate controls, value toggles, component grid, panel module, split accordion, text input and textarea |
| `StudioMultiSectionModule.tsx`, `StudioPanelModule.tsx` | Module compositions | Both import `StudioTextBox` from aggregate |
| `StudioResourceSplitButton.tsx` | Compound split-button composition | Imports spectrum tag and split icon section from aggregate |
| `StudioTagInputEditor.tsx` | Compound tag editor | Imports tags/square icon button/text input from aggregate and composes `StudioTagEditorBox` |
| `StudioUploadFrame.tsx` | Compound upload composition | Imports internal `StudioSplitShell` and other controls from aggregate |
| `StudioVideoCatalogDropdown.tsx` | Compound video-selection dropdown | Imports split-shell/field/tag controls from aggregate, value toggles, and menu-presence hook |

### 11.2 Dependency-direction findings

The inspected composition edges are predominantly one-way from compound modules toward shared primitive implementations:

- `StudioLayoutBuilder` is the broadest composition hub in this pass. It consumes several independently owned primitives; this is expected composition, not evidence that those primitives should be merged into it.
- `StudioCalendarPrimitives`, `StudioInteractiveChecklist`, `StudioMultiSectionModule`, `StudioPanelModule`, `StudioResourceSplitButton`, `StudioTagInputEditor`, `StudioUploadFrame` and `StudioVideoCatalogDropdown` depend on the aggregate for shared building blocks.
- `StudioLabeledDoubleSideToggle` and `StudioLayoutBuilder` use the dedicated toggle module directly. This supports keeping the toggle implementation and its public barrel ownership in `StudioValueToggles.tsx`.
- The standalone modules listed above do not import the aggregate in their own source. They should not be folded into `StudioControls.tsx` merely because they are part of the same visual system.
- The old toggle back-edge has been removed from `StudioControls.tsx`; this pass did not identify another reciprocal import from the inspected standalone leaf modules back into the compound consumers.

**Important limitation:** this is not proof that the entire TypeScript project is cycle-free. It does not resolve all re-export chains, dynamic imports, package aliases, type-only graph subtleties or transitive imports outside the inspected directory. Run the repository registry and compiler/typecheck locally to establish the complete graph.

### 11.3 Consolidation and risk register

| Finding | Classification | Recommended action |
|---|---|---|
| Aggregate remains a large shared implementation and dependency target | Architectural concentration | Extract by ownership family only after tests and CSS contracts move with it |
| Multiple composition modules import shared aggregate controls | Expected shared dependency, with coupling cost | Preserve composition boundaries; do not duplicate shared controls into each consumer |
| Dropdown and split-input entry files re-export aggregate implementations | Compatibility facades | Retain until consumer and external API migration is proven; later align implementation ownership with facade path |
| Tag editor has a standalone box primitive plus compound input editor | Layered composition | Keep the lower-level box and higher-level editor distinct; do not classify as duplicate |
| LayoutBuilder consumes multiple module families | Composition hub | Keep as orchestration; avoid moving its dependencies into the builder |
| Standalone visual modules have dedicated CSS and no primitive imports | Independent leaf ownership | Keep separate; audit their CSS and public exports independently |
| Aggregate exports and public barrel are not a one-to-one ownership map | API/implementation split | Continue the public-barrel matrix and classify each export as canonical, alias, wrapper or compatibility path |

### 11.4 Next audit order

1. Regenerate the full TypeScript registry on a local checkout of this exact branch; retain JSON output and inspect unresolved imports, export chains, cycles and consumers.
2. Build an explicit family ownership ledger for aggregate exports: implementation file, public export path, compatibility alias, direct consumers, catalog specimen and test owner.
3. Audit the high-coupling composition modules in this order: `StudioLayoutBuilder`, `StudioVideoCatalogDropdown`, `StudioUploadFrame`, `StudioInteractiveChecklist`, `StudioTagInputEditor`.
4. Audit dedicated standalone families and their CSS/test ownership without merging them into the aggregate.
5. Only then propose extractions, each as a separate test-backed change with before/after dependency and visual parity evidence.

**Verification status for this update:** source import/export declarations were retrieved from the named audit branch and inspected. No local registry run, Node/Vitest test, TypeScript typecheck, production build, browser interaction or computed-style capture was performed. No source implementation or CSS was changed in this pass.


## 12. Public API and confirmed-catalog boundary review (2026-12-12)

### 12.1 Public barrel ownership

A fresh read of `src/studio-ui/index.ts` confirms the public barrel is a broad API aggregator, not a single implementation owner. It exports:
- Core controls from `StudioControls`.
- Toggle components and their types directly from `StudioValueToggles`.
- Dedicated modules for panel, beta button design, labeled toggle, tooltip, tag editor box, component grid, video catalog, layout builder, dashboard primitives, dropdown facade, split accordion, inter/response modules, LED badge tab, chat modules, calendar, resource split button, daily oracle, checklist, spectrum surface, multi-section module, overlays, tag input editor and data visual module.
- Some component families as separate value and type export declarations, and at least one public rename: `StudioIconTitleModule as StudioToneIconTitleModule`.

This reinforces the need for an export manifest that records each public symbol independently, including its implementation owner, barrel path, alias/rename status and type/value status. Counting export statements or source files alone will undercount public API surface.

### 12.2 Confirmed catalog import boundary

`StudioHubConfirmedPrimitiveCatalog.tsx` is approximately 246 KB and imports from both:
- The public `../../studio-ui` barrel.
- Direct private module paths such as `../../studio-ui/primitives/StudioControls`, `StudioValueToggles`, `StudioComponentGrid`, `StudioPanelModule`, `StudioSplitAccordion`, `StudioCalendarPrimitives`, `StudioDropdown`, `StudioVideoCatalogDropdown`, `StudioLayoutBuilder`, `StudioOverlays` and other dedicated modules.

This confirms the mixed import policy is present in the actual confirmed catalog, not merely a theoretical concern. It is not automatically a defect: direct imports may be necessary for internal-only compositions or transitional entries. Each direct import should receive an explicit disposition in the catalog ownership manifest: `public-api-specimen`, `internal-composition`, `compatibility-path` or `migration-pending`.

### 12.3 Taxonomy ownership

`src/components/studio-hub/confirmedCatalogTaxonomy.ts` is a standalone metadata file (19,818 characters in the inspected branch snapshot) with no imports. It is therefore not a runtime dependency of its own; its consistency contract is with the catalog and registry data that consume it. Keep taxonomy metadata separate from specimen JSX, but add parity checks for family IDs, module IDs, display titles, required exports and marker identities so that the two sources cannot silently drift.

### 12.4 Existing test coverage implications

The branch's `test:studio-controls` script already invokes the new `test:studio-value-toggle-cycle` and `test:studio-primitive-registry` contracts in addition to a broad collection of control, catalog, geometry and layout tests. The presence of these commands in `package.json` does not establish that they pass; no test command was executed during this remote source inspection.

**New concrete next artifact:** a symbol-level public export ownership matrix, joined to catalog import dispositions and the taxonomy family inventory. This should be generated from the TypeScript AST registry rather than maintained as a second hand-written list.


## 13. Public export ownership matrix linked (2026-12-12)

A symbol-level public API baseline is now committed separately:

- `docs/studio/audit/STUDIO_CONTROLS_PUBLIC_EXPORT_OWNERSHIP_MATRIX.md`
- 239 Studio-prefixed barrel symbols: 100 value exports and 139 type exports.
- 32 barrel target modules.
- Taxonomy: 102 required catalog exports and 29 documented non-specimen exclusions.
- The matrix records public target path, value/type status, public rename, taxonomy disposition, matching top-level catalog import path, and top-level JSX/marker evidence.

The matrix deliberately distinguishes the barrel's re-export target from the final implementation owner. In particular, symbols routed through `StudioControls` still need TypeScript AST resolution through imports/re-exports before extraction decisions. It also labels catalog import/marker evidence as top-level-only; full reachability and runtime mounting are not inferred.

The 239-row matrix was fetched back from the branch and checked for row count after commit. This verifies the committed inventory is complete relative to the source-text extraction used to create it; it does not replace running the TypeScript registry or tests.
