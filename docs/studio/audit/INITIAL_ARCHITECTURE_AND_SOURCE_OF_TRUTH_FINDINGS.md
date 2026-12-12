# Studio Controls — Initial Architecture and Source-of-Truth Findings

**Audit branch:** `audit/studio-controls-system-complete-2026-12-11`  
**Inspected source branch:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Status:** Initial static source analysis; not a completed runtime or visual audit.

## Executive findings

The Studio Controls system has a recognizable layered architecture, but its governance data and rendered catalog are maintained through several separate representations. The strongest immediate finding is not that the taxonomy and TSX catalog should be merged into one file. It is that their responsibilities need to be made explicit and their synchronization should be generated or mechanically enforced.

The baseline branch was missing three public component exports from both the required specimen list and the documented non-specimen exclusion list: `StudioLabeledDoubleSideToggle`, `StudioBarToggleTooltip`, and `StudioTagEditorBox`. The baseline CI failure confirmed the gap. The active audit branch has since registered all three as required exports and mounted their real production specimens through `StudioConfirmedNewDesignSpecimens.tsx`; coverage and reachability tests now include that module. The remaining work is successful test/CI and browser verification, not adding the three specimens again.

## Baseline measurements

| Source | Size | Role |
|---|---:|---|
| `src/studio-ui/index.ts` | 11,245 bytes / 258 lines | Public Studio UI barrel; 129 value exports detected |
| `src/studio-ui/tokens.ts` | 15,276 bytes / 347 lines | Shared token and size definitions |
| `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx` | 246,098 bytes / 2,564 lines | Main catalog composition and rendered specimens |
| `src/components/studio-hub/confirmedCatalogTaxonomy.ts` | 19,818 bytes / 235 lines | Family metadata, inventory, required exports, exclusions, classifiers |
| `src/components/studio-hub/StudioConfirmedNewDesignSpecimens.tsx` | 5,012 bytes / 81 lines | Dedicated specimens for the three recently integrated building blocks |
| `src/components/studio-hub/ConfirmedCatalogModules.tsx` | 1,761 bytes / 32 lines | Shared details/accordion wrappers |
| `src/components/studio-hub/ConfirmedCatalogChrome.tsx` | 3,245 bytes / 68 lines | Size selector and catalog-wide controls |
| `src/components/studio-hub/StudioConfirmedModuleLayoutBuilder.tsx` | 5,924 bytes / 90 lines | Catalog layout-builder composition |
| `src/styles/studio-control-entry.css` | 3,026 bytes / 63 lines | Ordered CSS entry point; 25 imported stylesheets |
| `scripts/audit/studio-primitive-registry.mjs` | Existing | TypeScript-compiler-API source registry analysis |
| `scripts/audit/confirmed-catalog-coverage.mjs` | 7,597 bytes | Barrel/specimen/taxonomy coverage check |

Taxonomy counts from the current source:
- 67 declared catalog module inventory titles.
- 102 required specimen exports.
- 29 documented non-specimen exclusions.
- 16 named family metadata entries (plus the special representatives/unsorted family IDs).

Catalog counts from source scanning:
- 101 unique `data-vt-library-component` names in the Direct Representatives block.
- 107 unique library component/module marker names across the catalog and dedicated specimen sources.
- All 102 names in the required export list have a matching marker in the scanned catalog/specimen sources.
- All 129 public value exports are either represented or explicitly excluded; no unresolved public exports remain in the current static set reconciliation.
- Three additional catalog marker names are variant/state identifiers rather than public barrel exports: `StudioDropdown-disabled`, `StudioChatComposerDock-toolbar`, and `StudioCollapsingSplitModule-compact`. These should be explicitly classified as variant/specimen identifiers in the inventory model.

Counts are static source measurements, not rendered-browser counts.

## Architecture map

```text
Studio consumers / Studio Hub / toolbox surfaces
                    |
                    v
          src/studio-ui/index.ts
             public export barrel
                    |
        +-----------+-------------------+
        |           |                   |
        v           v                   v
 primitives/     compositions/       recipes/
 components      layout/builders     reusable compositions
        |           |
        +-----------+
                    |
                    v
          src/studio-ui/tokens.ts
        shared size/token contracts
                    |
                    v
          src/styles/studio-control-entry.css
           25 ordered stylesheet imports
                    |
                    v
   system/core/split/fields/motion/parity/overrides/
   correction layers/family geometry/component sheets

Confirmed Primitive Library
                    |
                    v
 StudioHubConfirmedPrimitiveCatalog.tsx
       |            |              |
       v            v              v
 taxonomy      catalog chrome   specimen modules
 metadata      size controls    and specimen grids
       |
       v
 confirmed-catalog-coverage.mjs
 static synchronization/coverage checks

Shared composition registry:
StudioLayoutBuilder.tsx
  exports STUDIO_LAYOUT_BUILDER_ENTRIES
           |
           +----> StudioLayoutBuilder
           |
           +----> StudioConfirmedModuleLayoutBuilder
```

### Layer responsibilities

1. **Public API:** `src/studio-ui/index.ts` is the public export surface. It re-exports components from the primitives, compositions, recipes, and token modules.
2. **Primitive implementation:** `src/studio-ui/primitives/` contains the control implementations and their behavior.
3. **Compositions:** composition and recipe modules combine primitives into larger reusable UI patterns.
4. **Tokens and global contracts:** `src/studio-ui/tokens.ts` defines shared size and design tokens. Some global defaults and exception registries are also defined in the large `StudioControls.tsx` module; ownership boundaries need review.
5. **Styling:** `studio-control-entry.css` establishes the cascade order. A few component-owned stylesheets are imported directly by their components rather than through this entry point.
6. **Catalog metadata:** `confirmedCatalogTaxonomy.ts` defines family metadata, inventory titles, required exports, non-specimen exclusions, and classifier logic.
7. **Catalog rendering:** `StudioHubConfirmedPrimitiveCatalog.tsx` contains the actual catalog composition and rendered specimens. It imports the family metadata/order/classifier but does not consume `CONFIRMED_CATALOG_MODULE_INVENTORY` as runtime rendering data.
8. **Catalog chrome:** `ConfirmedCatalogChrome.tsx` owns the size selector, size-matrix toggle, and expand/collapse controls.
9. **Catalog wrappers:** `ConfirmedCatalogModules.tsx` provides the shared `ConfirmedFamilyModule`, `ConfirmedPrimitiveModule`, and `ConfirmedDefaultsModule` details wrappers.
10. **Coverage tooling:** `confirmed-catalog-coverage.mjs` compares the barrel, tagged specimen names, exclusions, inventory titles, and rendered titles using source-text matching. `studio-primitive-registry.mjs` uses the TypeScript compiler API for richer source analysis.

## Confirmed findings and required follow-up

### F-001 — Three public exports were missing from confirmed catalog coverage

**Severity:** P1 catalog governance gap  
**Baseline status:** Confirmed by the baseline CI failure  
**Audit-branch status:** Specimen integration and coverage policy updated; CI verification pending

The public barrel exports:
- `StudioLabeledDoubleSideToggle`
- `StudioBarToggleTooltip`
- `StudioTagEditorBox`

On the baseline branch, none appeared in the taxonomy's required-export list or explicit non-specimen exclusions. The baseline `audit:confirmed-catalog` job failed on all three.

**Branch changes:** The audit branch adds all three to the required-export list, imports and renders `ConfirmedNewDesignSpecimens` inside Direct Representatives, includes that specimen source in the coverage audit, and adds tests that require the module to be reachable from the confirmed catalog.

**Remaining verification:** Run the catalog audit, public-export matrix, Vitest coverage test, and desktop/mobile visual checks. The dedicated specimen module now renders both filled and empty tooltip states and all five size tiers for the Labeled Double Side Toggle and Tag Editor Box. A new SSR test asserts this markup; browser-level visual verification remains pending.

### F-002 — Taxonomy inventory and catalog rendering are separate manually maintained representations

**Severity:** P1 drift risk  
**Status:** Confirmed architecture observation

`CONFIRMED_CATALOG_MODULE_INVENTORY` in `confirmedCatalogTaxonomy.ts` declares 67 module titles. The catalog TSX separately contains the rendered JSX family/module structure. The TSX imports family metadata, family order, classification helpers, and combined-title validation, but does not use the module inventory as its runtime source for rendering.

The existing coverage script compares inventory titles to titles found in the catalog source. This is useful enforcement, but it is still a synchronization check between two separately authored lists. It does not make the inventory the single source of truth.

**Recommendation:** Keep taxonomy metadata and specimen rendering in separate files, but introduce a typed catalog manifest that owns stable module IDs, family IDs, titles, required component coverage, specimen source IDs, and variant/state coverage. Render family headings and validation from that manifest. Keep JSX specimen bodies in dedicated component files or catalog specimen modules. Avoid combining all content into one 250KB TSX file.

### F-003 — Existing audit tools overlap and are not fully unified

**Severity:** P2 maintainability risk  
**Status:** Confirmed tooling observation

Existing checks include:
- `scripts/audit/studio-primitive-registry.mjs` — TypeScript compiler API source/import/export/JSX specimen analysis.
- `scripts/audit/confirmed-catalog-coverage.mjs` — public barrel, specimen markers, exclusions, and module-title synchronization.
- `scripts/audit/studio-public-export-catalog-matrix.mjs` — separate public export/catalog matrix.
- `scripts/audit/studio-controls-system-audit.test.mjs` — a 425-line Node test suite of static token/CSS/control contracts.

The package exposes `audit:confirmed-catalog` and `audit:studio-primitive-registry`, plus multiple focused test commands. The TypeScript/PostCSS registry has since been extended to inventory local exported declarations, component stylesheet ownership, CSS imports, declarations, custom properties, variable references, parse diagnostics, and selector/property collision candidates. It also generates JSON and Markdown reports under `reports/studio-primitive-registry/`. The regex public-export matrix remains a parallel smoke check, and the dedicated `studio-controls-system-audit.test.mjs` remains a test suite rather than the aggregate report runner.

**Recommendation:** Treat the AST/PostCSS registry as the shared evidence engine. Compare the regex matrix against it until parity is demonstrated, then retire duplicate parsing logic. Remaining gaps include complete re-export/consumer resolution and browser-level cascade validation. Keep focused tests for individual component contracts.

### F-004 — CSS cascade is extensive and override-heavy; this is a review target, not yet a defect finding

**Severity:** P2 investigation priority  
**Status:** PostCSS-backed declaration inventory committed; browser-level conflict verdicts pending

The active entry file imports 25 stylesheets. The source registry now parses the stylesheet graph and reports 652 `!important` declarations alongside selector/property overlap candidates and at-rule context. Largest concentrations include:
- `studio-control-system.css`: 313
- `studio-control-recovery-overrides.css`: 131
- `studio-control-corrections-10-31.css`: 79
- `studio-control-fields.css`: 26
- `studio-control-requested-refinements-2026-12-09.css`: 23
- `studio-text-input.css`: 16
- `studio-beta-button-design.css`: 10
- `studio-split-icon-section.css`: 8

Repeated selector blocks also appear within some files, including:
- `studio-control-fields.css`: repeated textarea selectors.
- `studio-text-input.css`: a repeated focused-textarea selector.
- `studio-data-visual-module.css`: repeated module/header/title/controller-row selectors.
- `studio-control-requested-refinements-2026-12-09.css`: repeated menu and video-filter selectors.

A raw `!important` count is not proof of bad CSS. Some rules may be deliberate compatibility or state protections. The next pass must compare declarations, selector specificity, source order, active DOM matches, and computed styles before recommending removals.

### F-005 — The CSS entry point has a long chronological correction tail

**Severity:** P2 architectural review  
**Status:** Confirmed source observation

The 25-layer entry sequence includes base system/core/family layers followed by `distill`, `recovery-overrides`, `corrections-10-31`, `requested-refinements-2026-12-09`, and several final geometry/alignment sheets. Comments explicitly state that certain sheets must remain last to win the cascade.

This is understandable during recovery, but it creates a risk that fixes depend on import order rather than clear property ownership. The audit should map each selector/property to its canonical owner and identify whether chronological correction files can be folded into family-owned styles after regression tests exist.

### F-006 — Some style ownership is component-local rather than centralized

**Severity:** P2 ownership question  
**Status:** Confirmed source observation

Examples:
- `StudioBarToggleTooltip.tsx` imports `studio-bar-toggle-tooltip.css`.
- `StudioTagEditorBox.tsx` imports `studio-tag-editor-box.css`.
- `StudioLabeledDoubleSideToggle.tsx` imports `studio-labeled-double-side-toggle.css`.
- `StudioValueToggles.tsx` imports the main `studio-control-entry.css` and `studio-control-value-toggles.css`.

This may be appropriate for isolated components, but it means the full effective stylesheet graph is larger than the single entry file. The audit must distinguish global control styles, component-owned styles, catalog-only styles, and composition-only styles.

### F-007 — A shared composition registry is already working as a positive pattern

**Severity:** Informational / reuse opportunity  
**Status:** Confirmed source observation

`StudioLayoutBuilder.tsx` exports `STUDIO_LAYOUT_BUILDER_ENTRIES`. Both the production `StudioLayoutBuilder` and `StudioConfirmedModuleLayoutBuilder.tsx` consume this registry. The module builder constructs its component options and lookup map from the same entries.

This is a useful model for catalog governance: share data definitions where the semantics are truly identical, while keeping separate renderers and presentation components.

### F-008 — Global defaults and exception ownership are split across modules

**Severity:** P2 ownership question  
**Status:** Confirmed source observation

`STUDIO_COMPONENT_GLOBAL_DEFAULTS` and `STUDIO_CONTROL_GLOBAL_RULE_EXCEPTIONS` are declared in `StudioControls.tsx`, while the base token/size contracts are in `tokens.ts`. This mixes global policy/configuration with a large component implementation module.

**Recommendation:** Evaluate moving policy data into a dedicated, typed governance/tokens module. Do not move it blindly: trace imports, test contracts, circular-dependency risk, and whether these registries describe runtime tokens or documentation-only rules.

### F-009 — Component Grid and Layout Builder must remain distinct concepts

**Severity:** Informational  
**Status:** Confirmed source observation

`StudioComponentGrid`, `StudioComponentGridCell`, and `StudioComponentGridRow` are a layout primitive with configurable columns, rows, cell placement, and spans. `StudioLayoutBuilder` is an interactive composition tool that lets a user assemble a layout from production controls. `StudioConfirmedModuleLayoutBuilder` is a separate catalog composition that shares the layout-builder entries registry. These should not be collapsed into one family solely because all involve layout.

### F-010 — Confirmed conflict between the VT 12 no-black rule and the token/test system

**Severity:** P1 design-system policy contradiction  
**Status:** Confirmed source-level contradiction; palette-role migration requires implementation planning

The established Studio Controls design rule is that widget text, strokes, and borders must not be black. The current implementation and tests encode the opposite policy at foundational levels:

- `src/studio-ui/tokens.ts` assigns `#000000` to `STUDIO_COLOR_ROLES.border`, `activeText`, and `focusGlyphStroke`, and to several focus/default text and stroke roles.
- `src/studio-ui/primitives/StudioControls.tsx` defines global stroke defaults and button variants using black strokes, black text, and black fills.
- `src/styles/studio-control-system.css` and `studio-control-fields.css` apply black borders, focused field text, and glyph strokes.
- Component-specific styles, including Tag Editor Box and Labeled Double Side Toggle, also contain black border/text declarations.
- `scripts/audit/studio-controls-system-audit.test.mjs` explicitly asserts that focused field text and glyph strokes are `#000`. The test suite therefore protects the conflicting rule instead of detecting it.

This is not merely a component-level exception. The token layer, component defaults, CSS, and tests reinforce the same black styling policy.

**Recommendation:** Define semantic palette-pair roles before replacing values:
- Foreground on primary fill.
- Foreground on secondary fill.
- Primary/secondary outline and border roles.
- Focus glyph and field-text roles.
- Transparent-surface text and border roles.

Map these roles to the VT 12 palette pair, verify contrast for all supported pair combinations, replace hardcoded black declarations, and rewrite tests to assert semantic palette variables rather than `#000`. Preserve no black text/stroke/border exceptions unless explicitly approved. Do not perform a blind global replacement because text contrast depends on the active fill/surface.


### F-011 — Tag Editor Box marker override was fixed; specimen-wrapper duplication remains to verify

**Severity:** P2 specimen identity / audit reliability  
**Baseline status:** Confirmed prop-spread conflict  
**Audit-branch status:** Component now preserves the caller's marker and defaults to its own identity; focused component test added

On the baseline branch, `StudioTagInputEditor.tsx` passed `data-vt-library-component="StudioTagInputEditor"` to `StudioTagEditorBox`, but the box wrote its own fixed marker after spreading props, overriding the composite identity.

**Branch change:** `StudioTagEditorBox` now accepts/preserves a supplied library-component marker and defaults to `StudioTagEditorBox` when none is supplied. `StudioTagEditorBox.test.tsx` covers both the default and caller-supplied identity.

**Remaining audit question:** The confirmed catalog also wraps some `StudioTagInputEditor` and `StudioLabeledDoubleSideToggle` specimens in outer elements carrying the same `data-vt-library-component` marker that the component itself now emits. Check the rendered DOM and CPL probe target count for nested duplicate markers. If duplicates exist, use a separate specimen-wrapper attribute rather than repeating the component marker.


### F-012 — AST registry reachability is currently limited to direct catalog imports

**Severity:** P1 audit-report correctness  
**Status:** Source fix and regression tests added on the audit branch; execution pending

The current `studio-primitive-registry.mjs` resolves public export implementation chains, but its `catalogBindings` and representative-marker checks are built from imports in `StudioHubConfirmedPrimitiveCatalog.tsx` itself. It does not yet traverse the imported family/specimen modules and aggregate their component imports, JSX tags, and specimen wrappers.

That means components rendered only inside a child module such as `StudioConfirmedNewDesignSpecimens.tsx` can be incorrectly reported as not imported or not represented by the top-level catalog, even though the module is mounted and the production component is rendered.

The marker contract is now intentionally split:
- `data-vt-library-specimen` identifies the catalog specimen wrapper.
- `data-vt-library-component` identifies the real production component root.

The confirmed-catalog coverage script and Vitest coverage test now recognize specimen wrappers and separately assert the component-root markers for the three new building blocks. The AST registry still needs to traverse reachable catalog modules and treat specimen wrappers as coverage evidence without mistaking component-root markers for specimen wrappers.

**Implemented on the audit branch:** The registry now traverses reachable relative imports under `src/components/studio-hub/`, aggregates imports/JSX/specimen markers, recognizes `data-vt-library-specimen`, and uses that graph when classifying public exports. The Markdown report lists the reachable catalog modules. Tests cover both a synthetic child-module fixture and the three real new-design components.

**Remaining limitation:** The graph currently follows Studio Hub-local specimen modules; broader cross-directory catalog composition and TypeScript path-alias imports still need review. Run `node --test scripts/audit/studio-primitive-registry.test.mjs`, `npm run audit:studio-primitive-registry`, and the confirmed-catalog checks in CI before marking this verified.

## Next audit actions

1. Verify the three newly registered specimens through catalog coverage and browser renders.
2. Build a stable manifest schema and reconcile it with the 68 module inventory titles, 99 required exports, 29 exclusions, and 101 direct representative names.
3. Inspect every component-owned stylesheet in addition to the 25 entry imports.
4. Build a selector/property ownership report; identify repeated selectors across files and compute specificity/source-order conflicts.
5. Trace the 652 current `!important` declarations across the 25 imported stylesheets to live elements and classify each as necessary, redundant, compensating, or conflicting.
6. Reconcile the registry, coverage, matrix, and system-contract test tooling into a single evidence model.
7. Establish the VT 12 semantic color-role mapping and replace the black token/test policy only after contrast and desktop/mobile visual verification.

## Source references

- [Public Studio barrel](https://github.com/ViewtubeConor/Viewtube/blob/fix/studio-controls-regression-recovery-2026-10-31/src/studio-ui/index.ts)
- [Confirmed catalog taxonomy](https://github.com/ViewtubeConor/Viewtube/blob/fix/studio-controls-regression-recovery-2026-10-31/src/components/studio-hub/confirmedCatalogTaxonomy.ts)
- [Confirmed primitive catalog](https://github.com/ViewtubeConor/Viewtube/blob/fix/studio-controls-regression-recovery-2026-10-31/src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx)
- [Confirmed catalog modules](https://github.com/ViewtubeConor/Viewtube/blob/fix/studio-controls-regression-recovery-2026-10-31/src/components/studio-hub/ConfirmedCatalogModules.tsx)
- [Confirmed catalog chrome](https://github.com/ViewtubeConor/Viewtube/blob/fix/studio-controls-regression-recovery-2026-10-31/src/components/studio-hub/ConfirmedCatalogChrome.tsx)
- [Confirmed catalog coverage audit](https://github.com/ViewtubeConor/Viewtube/blob/fix/studio-controls-regression-recovery-2026-10-31/scripts/audit/confirmed-catalog-coverage.mjs)
- [Studio primitive registry audit](https://github.com/ViewtubeConor/Viewtube/blob/fix/studio-controls-regression-recovery-2026-10-31/scripts/audit/studio-primitive-registry.mjs)
- [Studio layout builder](https://github.com/ViewtubeConor/Viewtube/blob/fix/studio-controls-regression-recovery-2026-10-31/src/studio-ui/primitives/StudioLayoutBuilder.tsx)
- [Confirmed module layout builder](https://github.com/ViewtubeConor/Viewtube/blob/fix/studio-controls-regression-recovery-2026-10-31/src/components/studio-hub/StudioConfirmedModuleLayoutBuilder.tsx)
- [Studio control CSS entry](https://github.com/ViewtubeConor/Viewtube/blob/fix/studio-controls-regression-recovery-2026-10-31/src/styles/studio-control-entry.css)
- [Tag editor box](https://github.com/ViewtubeConor/Viewtube/blob/fix/studio-controls-regression-recovery-2026-10-31/src/studio-ui/primitives/StudioTagEditorBox.tsx)
- [Bar toggle tooltip](https://github.com/ViewtubeConor/Viewtube/blob/fix/studio-controls-regression-recovery-2026-10-31/src/studio-ui/primitives/StudioBarToggleTooltip.tsx)
- [Labeled double-side toggle](https://github.com/ViewtubeConor/Viewtube/blob/fix/studio-controls-regression-recovery-2026-10-31/src/studio-ui/primitives/StudioLabeledDoubleSideToggle.tsx)

---
**Verification limitation:** Repository source was inspected through GitHub file reads. No local checkout, package installation, test execution, browser session, computed-style inspection, or runtime profiling was available during this pass. Findings above are limited accordingly.
