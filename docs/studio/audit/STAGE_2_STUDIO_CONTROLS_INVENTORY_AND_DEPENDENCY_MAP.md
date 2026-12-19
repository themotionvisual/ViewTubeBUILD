# Stage 2 — Studio Controls Production Inventory & Dependency Map

**Status:** Inventory engine and first source-backed CPL population implemented; source-derived report generation is ready for execution.
**Scope:** Read-only discovery and classification. No production component, CSS, export, or consumer is deleted or rewritten by this stage.
**CPL surface:** Development → Studio Controls Reconstruction Library (fourth library module).

## Objective

Build one evidence-backed map from each production Studio design to:

1. Public export name and re-export chain.
2. Actual declaration/implementation file.
3. Direct and transitive local source-module dependencies.
4. Direct stylesheet imports and transitive CSS `@import` dependencies.
5. Production consumers and test consumers.
6. Existing Confirmed Primitive Library marker/rendering status.
7. CPL browsing group/module and architectural kind.
8. Unresolved imports, unresolved implementation ownership, and classification questions.

The map is a safety gate for later consolidation. Stage 2 does not delete duplicates or move implementation ownership.

## CPL browsing structure

The new library begins with these user-defined groups:

| CPL group | Initial modules |
|---|---|
| Text Fields | Text Inputs, Text Areas, Text Boxes |
| Buttons | Buttons |
| Controls | Binary Controls, Word Toggles, Counters, Sliders, Dropdowns, Toggles |
| Compositions | Publishing Cards, Tag Editors |
| Modules | Button Groups, Segmented Controls, Split Accordions |
| Elements | Elements |
| Compounds | Compounds |
| Experiments | Beta Button Group |

Browsing group is separate from architectural kind. The six kinds remain:

- `primitive`
- `element`
- `combination`
- `compound`
- `composition`
- `tool`

For example, a design may appear under the Controls browsing group but be architecturally a combination. A design tool may be recorded with kind `tool` without being mislabeled as a product primitive.

## Source-of-truth and generation

The audit uses the existing TypeScript/PostCSS registry rather than introducing a competing parser:

- `scripts/audit/studio-primitive-registry.mjs`
  - Parses TypeScript/TSX using the TypeScript compiler API.
  - Resolves public exports through local re-export chains.
  - Records source-defined Studio declarations in `src/studio-ui/` and `src/components/studio-hub/`, including internal exports that are not in the public barrel.
  - Records stylesheet imports and CSS `@import` edges.
  - Records public and internal Studio consumer edges, test consumers and catalog reachability.
  - Records direct and transitive source-module dependency edges, including imported bindings and type-only edges.
  - Parses CSS rules, declarations, `!important`, custom properties and syntactic selector/property overlaps.
  - Now also exposes every resolved local source import as `sourceImportEdges`, so dependency closure can be traversed.
- `scripts/audit/studio-controls-stage2-inventory.mjs`
  - Projects the registry into the CPL browsing groups and six architectural kinds.
  - Retains every Studio-prefixed public value export.
  - Includes catalog-only internal Studio imports separately from public exports.
  - Computes source-module and stylesheet dependency closure.
  - Preserves aliases, catalog specimen status, production consumers, test consumers and review findings.
  - Includes source-defined internal Studio exports even when they are not public-barrel exports or catalog imports, so private controls and migration candidates are not silently omitted.
  - Carries forward explicit user decisions for known aliases, duplicate buttons, play/pause variants, two-line variants, shared choice foundations and badge-switch compounds.
  - Writes machine-readable JSON and a readable Markdown report to `reports/studio-controls-stage2/`.

Commands:

```sh
npm run test:studio-controls-stage2
npm run test:studio-primitive-registry
npm run audit:studio-controls-stage2
```

The audit command writes:

- `reports/studio-controls-stage2/studio-controls-inventory.json`
- `reports/studio-controls-stage2/studio-controls-inventory.md`

The JSON is the detailed machine-readable evidence. The Markdown is its human-readable projection. Both are generated artifacts, not hand-maintained competing registries. The graph includes source-module dependency closure and distinguishes it from stylesheet dependency closure; aggregate modules are explicitly flagged as broad ownership boundaries.

## First source-backed CPL population

The fourth library now records production source entries across the requested groups, including:

| CPL group / module | Production design(s) | Implementation owner |
|---|---|---|
| Text Fields / Text Inputs | `StudioTextInput`, `StudioNumberInput` | `StudioTextInput.tsx`, `StudioControls.tsx` |
| Text Fields / Text Areas | `StudioTextArea` | `StudioTextArea.tsx` |
| Text Fields / Text Boxes | `StudioTextBox` | `StudioControls.tsx` |
| Buttons | `StudioButton`, split-left/right/double-split buttons, resource split button | `StudioControls.tsx`, `StudioResourceSplitButton.tsx` |
| Buttons · migration candidates | `StudioPlayPauseButton`, `StudioTwoLineButton`, `StudioSplitTwoLineButton` | Aggregate StudioControls implementation; consumer migration required before removal |
| Controls / Binary Controls | Round and rectangular `StudioSwitch`, `StudioRadio`, `StudioCheckbox`, `StudioXCheckbox` | `StudioControls.tsx` |
| Controls / Word Toggles | `StudioWordToggle` (public alias of `Studiotoggle`), arrow, side, double-side and bar toggles | `StudioControls.tsx`, `StudioValueToggles.tsx` |
| Controls / Counters | `StudioCounter`, `StudioSideTextCounter` | `StudioControls.tsx` |
| Controls / Sliders | `StudioSlider`, `StudioDoubleSplitSlider`, `StudioProgressBar`, `StudioMeterRow` | `StudioControls.tsx`, `StudioProgressBar.tsx`, `StudioMeterRow.tsx` |
| Controls / Dropdowns | `StudioDropdown`, `StudioVideoCatalogDropdown` | `StudioControls.tsx`, `StudioVideoCatalogDropdown.tsx` |
| Controls / Toggles | `StudioLabeledDoubleSideToggle`, `StudioSplitSwitchRow`, legacy `StudioCounterSideToggleDesign` | Dedicated primitives/compositions and Studio Hub migration candidate |
| Compositions / Publishing Cards | `StudioPublishingCard` | `StudioPublishingCard.tsx` |
| Compositions / Tag Editors | `StudioTagEditorBox`, `StudioTagInputEditor` | Dedicated primitive modules |
| Modules / Button Groups | `StudioSquareIconButtonGroup` | `StudioControls.tsx` |
| Modules / Segmented Controls | `StudioSegmentedButton`, `StudioSegmentedMultiSelect`, `StudioSplitLeftSegmentedButton`, `StudioSplitLeftSegmentedMultiSelect` | `StudioSegmentedControls.tsx` |
| Modules / Split Accordions | `StudioSplitAccordion` | `StudioSplitAccordion.tsx` |
| Elements | `StudioSplitIconSection`, `StudioChoice`, `StudioBarToggleTooltip`, `StudioSplitLeftSpectrumTag` | Aggregate and dedicated primitive modules |
| Compounds | `StudioSplitLeftBadgeSwitch`, `StudioCheckboxCard` | `StudioBadgeSwitch.tsx`, `StudioCheckboxCard.tsx` |
| Experiments / Beta Button Group | `StudioBetaButtonDesignModule` | `StudioBetaButtonDesignModule.tsx`

Additional production compositions such as `StudioInteractiveChecklist` and `StudioDataVisualModule` remain in the exhaustive source inventory but are not inserted into the initial CPL module list. They will be assigned to a family only when the group structure is explicitly expanded.

The first populated CPL pass contains 53 source-backed family records across the eight requested groups, representing 52 distinct design/export names because the round and rectangular switch specimens share the single `StudioSwitch` implementation. This is the first curated library slice, not the total system inventory. Global-default compliance remains unverified until the computed-style and visual certification pass.

The Binary Controls module renders five canonical designs and twenty specimens: two switch shapes plus radio, checkmark checkbox and X checkbox, each across Solid, Color Swap, Black and White skins. Checkbox Card remains a separate compound.

`StudioCounterSideToggleDesign` is inventoried as a migration candidate under Controls / Toggles because it is a counter + side-toggle combination slated for replacement by the parameterized split-shell foundation. `StudioMeterRow` and `StudioProgressBar` are included as current production designs; their requested border and size-bracket conformance remains a later visual correction and certification item.

The in-library source-backed seed is intentionally a readable first slice. The generated Stage 2 inventory is the exhaustive export/dependency record and will expose additional designs and internal catalog-only dependencies. It also records non-public Studio declarations from the source owners, so internal controls and catalog-only modules are not omitted from the dependency map.

The grouped CPL is also a specimen root in the registry. `src/views/development/StudioControlsCplSpecimens.tsx` renders real production controls inside their corresponding family modules, including Text Fields, Buttons, all 20 Binary Controls specimens (two switch shapes plus radio/checkmark/X checkbox across four skins), the separate Checkbox Card compound, labeled toggles, split-switch row, the legacy counter + side-toggle design, meter row and progress bar, tag editors, segmented controls, split accordions, publishing card and beta button design. The family modules also reuse the production render entries from `STUDIO_LAYOUT_BUILDER_ENTRIES` for counters, sliders, dropdowns, word toggles, icon-button groups and accordion previews.

The Development CPL renders the requested top-level groups as Standard 44px `StudioCollapsingSplitModule` shells. Text Fields, Controls, Compositions, and Modules contain their requested Compact 28px nested submodules. Buttons, Elements, and Compounds remain top-level groups, as requested, rather than being duplicated as inner modules.

The Binary Controls interior is consolidated into one four-column matrix. The columns are labeled once: SOLID, COLOR SWAP, BLACK and WHITE. Each column contains the five production designs in this order: round switch, rectangular switch, radio, checkmark checkbox and X checkbox. The design order is stated once above the columns as “ROUND • RECTANGULAR • RADIO • CHECK • XBOX”; labels are not repeated between specimen rows. Every cell uses the actual production component at `sizeVariant="standard"` (the 44px global bracket), yielding twenty live specimens.

Each production-design record now has a collapsible “Settings & Source” section. It distinguishes a true imported production representative from a production render-entry specimen and an inventory-only record; shows implementation source, CSS import roots and the generated consumer-map path; and separately lists verified global defaults followed, confirmed defaults broken, and approved variant overrides. The five Binary Controls designs record the 44px Standard height bracket, centered indicators and flat/no-shadow shell as followed. The source CSS also reveals two real global-default deviations: the switch track is approximately 75.68px × 44px even though the global fixed-ratio rule says switches should be 1:1, and switch/choice controls explicitly set `border: 0` despite the 3px Standard stroke token. The radio/checkbox source uses `width: auto` and flex sizing, so its 1:1 footprint is host-layout-dependent; the CPL specimen constrains those hosts to 44px × 44px. These appear as broken defaults in the settings panel. The four skin treatments are recorded separately as approved color-variant overrides, not as geometry failures. For other designs, the panel deliberately says verification is pending rather than claiming compliance without source/CSS evidence.

The registry now follows both catalog roots:
- `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx`
- `src/views/development/StudioControlsReconstructionLibrary.tsx`

It follows nested specimen modules in both `src/components/studio-hub/` and `src/views/development/`. A design is counted as represented only when the matching production JSX component is rendered inside its own static library-component marker; a marker elsewhere in the catalog cannot certify an unrelated instance. The registry JSON also exposes exact specimen wrapper/tag evidence and import bindings. Metadata-only records remain visible in the inventory without being falsely certified as visual specimens.

## Confirmed architecture and dependency observations

### Public barrel and aggregate implementation

- `src/studio-ui/index.ts` is the public entry point and imports the shared Toolbox and Studio CSS entries.
- `src/studio-ui/primitives/StudioControls.tsx` is a large aggregate implementation and compatibility surface. It owns many public value exports, including buttons, fields, counters, dropdowns, badges, tags and choice controls.
- Dedicated files such as `StudioDropdown.tsx` are sometimes compatibility facades rather than independent implementations. The registry resolves re-export chains to the actual declaration owner; a facade is not counted as a second implementation.
- `StudioTextInput.tsx` and `StudioTextArea.tsx` are dedicated implementations. `StudioNumberInput` is a wrapper over `StudioTextInput` with numeric type behavior.
- `StudioValueToggles.tsx` is a dedicated implementation family and imports internal `StudioSplitShell` from `StudioControls.tsx`. The source-level dependency cycle and its lowest-risk resolution are already documented in `STUDIO_CONTROLS_PRIMITIVE_DEPENDENCY_CONSUMER_MAP.md`; no cycle-breaking change is part of this inventory stage.

### CSS ownership

- `src/styles/studio-control-entry.css` is an ordered CSS entry with many imported family, correction and refinement sheets. Its import order is part of the current cascade contract.
- Both `src/studio-ui/index.ts` and `StudioControls.tsx` import the shared Studio entry. Treat this as a source-level duplicate edge; do not remove either import until emitted CSS and all public entry paths are verified.
- Dedicated designs also import family CSS directly, for example:
  - Text input: `studio-control-entry.css` and `studio-text-input.css`.
  - Value toggles: `studio-control-entry.css` and `studio-control-value-toggles.css`.
  - Split accordion: `studio-control-entry.css` and `studio-split-accordion.css`.
  - Publishing card: `studio-publishing-card.css`.
  - Tag editor box: `studio-tag-editor-box.css`.
  - Tag input editor: `studio-extended-primitives.css`.
  - Interactive checklist: `studio-control-entry.css` and `studio-interactive-checklist.css`.
  - Data visual module: `studio-control-entry.css` and `studio-data-visual-module.css`.
  - Segmented controls: `studio-segmented-controls.css` and `studio-segmented-controls-autofit.css`.
- The generated report distinguishes direct CSS imports from transitive CSS dependencies. Because several exports share `StudioControls.tsx`, its transitive dependency list can include sibling-family styles; the report labels this as module-level dependency scope rather than claiming every stylesheet styles every export.

### Consumer ownership

The existing dependency/consumer audit identifies primitive-to-primitive and application/catalog importers, including consumers in Studio Hub, Vault, Metadata, Projects and SubToolbox. The new generator refreshes the exact direct consumer list from the current branch source. A source import is not proof of runtime execution, so consumer edges are static dependency evidence.

### Important alias and classification decisions to preserve

- `StudioInput` and `Studioarea` were retired in the canonical-field migration: production consumers now use `StudioTextInput` / `StudioTextArea`; neither alias remains a public export or CPL specimen.
- `StudioWordToggle` is confirmed as a public alias of the source export `Studiotoggle`; retain both export names and consumer edges in the report, but show one canonical Word Toggle specimen. `StudioSwitch` / `Studioswitch` remain separate until their exact export/consumer graph confirms the contract.
- `StudioSplitLeftBadgeSwitch` is a public compatibility name resolving to `StudioBadgeSwitch`; classify the design as a compound based on its host perimeter, not the old file namespace.
- `StudioCheckboxCard` is a compound, not an additional canonical binary checkbox design.
- Split shells are combinations unless a contained primitive is fully hosted inside a separate outer perimeter, in which case the design is a compound.
- `StudioLayoutBuilder` is a design-authoring tool, not a standalone product primitive.
- The Binary Controls target remains five canonical designs and twenty specimens. The inventory must expose legacy and compatibility variants as migration candidates, not promote them to extra canonical designs.

## Classification policy and confidence

The generator's first classification pass uses explicit name-family rules to place exports into the CPL groups. This is a provisional architecture classification, not a visual verdict. Each record retains its evidence note and unknown names remain in the Unclassified / Review required queue.

Before moving or deleting any design, verify:

1. Its actual rendered anatomy and outer perimeter.
2. Whether it is a standalone primitive, an internal element, a shared-shell combination, a contained compound, a composition or a design tool.
3. Whether the current public name is an alias/facade or the implementation owner.
4. Every production and test consumer.
5. Direct and transitive CSS edges and ordered CSS entry behavior.
6. Its actual Confirmed Primitive Library specimen marker and render reachability.
7. Its states, variants, size brackets and responsive behavior.

## Verification status and limits

- The source-backed CPL entries and Stage 2 audit generator are committed on the feature branch.
- Focused test contracts were added for classification, dependency closure, consumer mapping, source ownership and CPL population.
- The GitHub connector cannot execute the repository's Node/Vitest scripts in this environment. The focused tests, full Studio Controls test suite, typecheck, build and browser/visual checks are therefore **pending execution**, not reported as passing.
- The previous 2026-12-12 export/catalog matrix is a dated static snapshot, not a replacement for the generated current-branch report.
- No production component, CSS rule, export, alias or consumer was removed in Stage 2.

## Next stage gate

Stage 2 is ready for local/CI execution. Its gate is:

- Generate both inventory reports from the exact PR head.
- Resolve every missing implementation and Studio-local import edge.
- Review every Unclassified name and every provisional architectural kind.
- Reconcile all production/test consumers against the existing migration decisions.
- Confirm each CPL group/module maps to the intended real production specimens.
- Only then authorize family-by-family consolidation work.
