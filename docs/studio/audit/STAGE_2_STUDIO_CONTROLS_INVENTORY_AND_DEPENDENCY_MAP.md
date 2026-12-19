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
  - Records locally exported Studio declarations.
  - Records stylesheet imports and CSS `@import` edges.
  - Records public export consumers, test consumers and catalog reachability.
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

| CPL group | Production design | Implementation owner |
|---|---|---|
| Text Fields | `StudioTextInput` | `src/studio-ui/primitives/StudioTextInput.tsx` |
| Text Fields | `StudioTextArea` | `src/studio-ui/primitives/StudioTextArea.tsx` |
| Text Fields | `StudioTextBox` | `src/studio-ui/primitives/StudioControls.tsx` |
| Buttons | `StudioButton`, split button family | `src/studio-ui/primitives/StudioControls.tsx` |
| Controls | `StudioSwitch`, `StudioRadio`, `StudioCheckbox`, `StudioXCheckbox` | `src/studio-ui/primitives/StudioControls.tsx` |
| Controls | Arrow, side, double-side and bar toggles | `src/studio-ui/primitives/StudioValueToggles.tsx` |
| Controls | `StudioCounter`, side counters, sliders | `StudioControls.tsx` and `StudioValueToggles.tsx` |
| Controls | Dropdown family | `StudioControls.tsx`; video catalog dropdown has its own module |
| Compositions | `StudioPublishingCard` | `src/studio-ui/compositions/StudioPublishingCard.tsx` |
| Compositions | `StudioTagEditorBox`, `StudioTagInputEditor` | Dedicated primitive modules |
| Compositions | `StudioInteractiveChecklist`, `StudioDataVisualModule` | Dedicated primitive modules |
| Modules | `StudioSquareIconButtonGroup`, `StudioSegmentedControls`, `StudioSplitAccordion` | Aggregate and dedicated primitive modules |
| Elements | `StudioSplitIconSection`, `StudioBarToggleTooltip` | Aggregate and dedicated primitive modules |
| Compounds | `StudioSplitLeftBadgeSwitch` | Resolves through its public re-export to `StudioBadgeSwitch.tsx` |
| Compounds | `StudioCheckboxCard` | `src/studio-ui/primitives/StudioCheckboxCard.tsx` |
| Experiments | `StudioBetaButtonDesignModule` | `src/studio-ui/primitives/StudioBetaButtonDesignModule.tsx` |

The in-library source-backed seed is intentionally a readable first slice. The generated Stage 2 inventory is the exhaustive export/dependency record and will expose additional designs and internal catalog-only dependencies.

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

- `StudioInput` → `StudioTextInput` and `Studioarea` → `StudioTextArea` are retained in the inventory as aliases until the planned duplicate-removal migration is performed.
- `StudioSwitch` / `Studioswitch` and `StudioWordToggle` / `Studiotoggle` are kept distinct from similarly named word-toggle and binary-control families until the exact export/consumer graph confirms their contracts.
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
