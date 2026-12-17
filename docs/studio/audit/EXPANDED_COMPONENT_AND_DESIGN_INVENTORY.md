# Studio Controls — Expanded Component and Design Inventory

**Audit baseline:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Audit branch:** `audit/studio-controls-system-complete-2026-12-11`  
**Purpose:** Establish a working inventory that includes production controls, nested visual primitives, composed designs, layout systems, catalog infrastructure, tokens, CSS layers, and non-visual helpers. This is a source inventory and audit register, not a claim that every state has been visually verified.

## 1. Inventory rules

A design is counted at the level where it owns a distinct visual or interaction contract. Do not collapse these categories into one count:

- **Primitive:** reusable control or visual element with its own geometry, state, or behavior.
- **Nested primitive:** independently meaningful element rendered inside a larger component.
- **Variant:** a meaningful visual/behavioral variation of a primitive.
- **Composition:** multiple primitives assembled into a functional unit.
- **Layout system:** positions or sizes child elements; does not necessarily own their visual faces.
- **Catalog specimen:** documentation/verification instance; not a second production implementation.
- **Infrastructure/helper:** hooks, types, tokens, parsers, registries, and state utilities; not a visual design.

One component may have several variants and states. Count the component once in the component inventory, then count its variants/states in the separate coverage matrix.

## 2. Confirmed catalog family inventory

The taxonomy defines 16 ordered design families, plus Direct Representatives and Unsorted as special classifications.

| # | Family | Current catalog contents | Audit emphasis |
|---:|---|---|---|
| 1 | Text Fields | Text input, text area, text box, compatibility field exports | Floating/fixed/simple labels, focus, error/disabled, five sizes, caret and text metrics |
| 2 | Split & Icon-Rail Text Fields | Side text counter, icon-rail input, left/right/double split text inputs | Rail widths, icon alignment, text padding, counter behavior, all split directions and sizes |
| 3 | Buttons | Button V1–V7, split button family, prominent action, split-left, play/pause, resource button | Face/shell ownership, two-line layouts, left/right/double, disabled/pressed/focus |
| 4 | Icon Buttons | Square icon button, joined groups, circle icon button | Icon box, SVG stroke, group dividers, hover/pressed/selected effects |
| 5 | Badges | Split-left/right/double badges, closeable badge | Perimeter ownership, borderless closeable behavior, icon/text spacing, size tiers |
| 6 | Tags & Status | Spectrum/metric icons, spectrum tag, tag editor, tag input editor, LED badge/tab | Tag editor box versus editor composition, closable states, tone/status semantics |
| 7 | Switches / Toggles / Radio / Checkbox | Word and vertical word toggles, radio, choice, compatibility controls, arrow/side/double-side/bar toggles | Orientation, handle/rail geometry, tooltip states, keyboard interaction, responsive variants |
| 8 | Counters | Split counters, left word counter, double-split word counter, double-split side counters | Min/max, repeat/hold, reset, text entry, rail ownership and five size tiers |
| 9 | Steppers & Sliders | Studio Slider and double-split slider | Track/fill/handle geometry, keyboard operation, bounds, value labels, responsive layout |
| 10 | Dropdowns | Single/simple/split-left/multi-select dropdowns, video stand-in, video catalog dropdown | Menu geometry, anchor/portal, selection/search, empty/loading states, mobile behavior |
| 11 | Modules & Frames | Tone icon title, Daily Oracle, interactive checklist, spectrum surface, top-split module, upload frame, InterModule, collapsing modules, multi-section module | Header/body/footer ownership, rails, progress, upload/drop states, collapse behavior |
| 12 | Accordions & Layout | Component Grid, Split Accordion, Panel Module, Beta Button Design Module | Grid dimensions/spans, accordion motion, panel hierarchy, responsive overflow |
| 13 | Chat & Meta | Chat Composer Dock, Chat Response Shell, Response Meta Row | Dock action contracts, inline/toolbar layouts, streaming/empty/error states, metadata alignment |
| 14 | Calendar | Event chips, multi-day bars, thumbnail event chips, media rail | Event density, overlap, duration, truncation, responsive timeline behavior |
| 15 | Compositions | Confirmed Module Layout Builder, Layout Builder, Publishing Card, Data Visual Module, Studio Recipes | Ownership boundaries, composition contracts, reusable layout primitives |
| 16 | Overlays & Feedback | Tooltip, Popover, Modal, Drawer, Alert, Toast Stack | Portal/stacking, focus trap, dismissal, anchor placement, viewport boundaries |

**Special classifications:** Direct Imported Primitive Representatives · Standard is the top-level quick-comparison specimen set. Unsorted must be treated as an explicit reconciliation queue, not silently hidden.

## 3. Production implementation inventory

### 3.1 Large legacy/core control module

`src/studio-ui/primitives/StudioControls.tsx` is approximately 167 KB and contains a large collection of declarations. The source-level declaration scan identifies these component families and aliases:

| Cluster | Declarations / design names to inventory individually |
|---|---|
| Inputs and text | StudioNumberInput, StudioTextBox, StudioTextInput (re-exported), StudioTextArea (re-exported), Studioarea alias |
| Switches and choices | Studioswitch / StudioSwitch alias, StudioChoice, StudioRadio, StudioCheckbox, StudioXCheckbox, Studiotoggle / StudioWordToggle alias, StudioVerticalWordToggle |
| Buttons | StudioButton, StudioTwoLineButton, StudioSplitTwoLineButton, StudioActionButton, StudioSquareIconButton, StudioCircleIconButton, StudioSplitLeftButton, StudioSplitRightButton, StudioDoubleSplitButton, StudioPlayPauseButton |
| Button structure | StudioSplitShell, StudioSplitIconSection, StudioSquareIconButtonGroup, StudioTopSplitModule |
| Collapsing modules | StudioCollapsingSplitModule, StudioCollapsingTwoLineModule |
| Dropdowns and multi-select | StudioLegendMultiDropdown, StudioDropdown, StudioSimpleDropdown, StudioSplitLeftDropdown |
| Toggles | StudioArrowToggle, StudioSideToggle, StudioDoubleSideToggle, StudioBarToggle, StudioDoubleSplitBarToggle |
| Counters | StudioCounter, StudioLeftWordCounter, StudioSideTextCounter, StudioSideTextCounterIcon, StudioSideCounterActionStack, StudioDoubleSplitSideTextCounter, StudioDoubleSplitSideCounter, StudioDoubleSplitWordCounter |
| Split inputs | StudioSplitTextInput, StudioSplitLeftTextInput, StudioSplitRightTextInput, StudioDoubleSplitTextInput |
| Tags and badges | StudioCloseableBadge, StudioTagEditor, StudioSpectrumTag, StudioSplitLeftBadge, StudioSplitRightBadge, StudioDoubleSplitBadge |
| Sliders | StudioSlider, StudioDoubleSplitSlider alias |
| Status | StudioBrainStatusBadge, StudioBrainStatusIndicator |
| Upload | StudioUploadFrame |

**Important:** aliases are not automatically redundant. For each alias, inspect call sites, prop compatibility, CSS selector coverage, test usage, and public API stability before deprecation.

### 3.2 Dedicated primitive modules

The primitives directory also contains dedicated modules for:

- Bar Toggle Tooltip
- Calendar Primitives
- Chat Composer Dock
- Chat Response Shell
- Component Grid (Grid, Cell, Row)
- Daily Oracle Module
- Dashboard Primitives
- Data Visual Module
- Dropdown adapters
- Icon Rail Text Input
- Icon Title Module
- InterModule
- Interactive Checklist
- Labeled Double Side Toggle
- Layout Builder
- LED Badge Tab
- Multi Section Module
- Overlays and Feedback
- Panel Module
- Resource Split Button
- Response Meta Row
- Simple Dropdown
- Spectrum Surface
- Split Accordion
- Split Text Input adapters
- Tag Editor Box
- Tag Input Editor
- Text Area
- Text Input
- Upload Frame
- Value Toggles
- Video Catalog Dropdown
- Word Counter
- Focus and menu-presence hooks

These dedicated modules must be reconciled against the core StudioControls module, public barrel, and taxonomy. A matching name or similar appearance is only a candidate for consolidation, not proof of duplication.

## 4. Catalog infrastructure that is itself a design surface

The following components are not ordinary production controls, but are part of the Studio Controls library experience and require their own audit:

- `ToolboxUIReferenceLibrary`: track switcher and library shell.
- `StudioHubConfirmedPrimitiveCatalog`: confirmed catalog orchestrator and Direct Representatives.
- `StudioHubCompletePrimitiveCatalog`: hardcoded comparison track.
- `StudioHubPrimitiveMigrationCatalog`: migration track.
- `StudioHubProductionButtonCatalog`: production-button migration/reference track.
- `ConfirmedCatalogChrome`: family chrome, size selection, expand/collapse controls.
- `ConfirmedCatalogModules`: family/primitive/default wrappers.
- `ConfirmedSpecimenGrid`: specimen layout and proportional sizing.
- `StudioConfirmedNewDesignSpecimens`: independent nested/new design specimens.
- `StudioSplitAccordionCatalogSpecimens`: accordion specimens.
- `StudioMultiSectionModuleCatalogSpecimen`: multi-section specimen.
- `StudioConfirmedModuleLayoutBuilder`: catalog-specific composition builder.
- `confirmedCatalogTaxonomy`: family metadata, inventory, required exports, classification policy.

Do not merge the hardcoded, migration, and confirmed tracks simply because they are all catalogs. Their lifecycle roles differ. Consolidate shared metadata and coverage policy first.

## 5. Styling and token inventory

The source tree contains a layered CSS system, including:

- Generated control variables and token source.
- Core/entry/system styles.
- Shared focus contract.
- Fields, split controls, value toggles, dropdown geometry, text input/caret, counters.
- Recovery, correction, requested-refinement and distillation override layers.
- Side-rail unification and field parity.
- Component-specific styles for calendar, grid, tooltip, tag editor box, upload, split accordion, badges, LED tabs, modules, chat, data visuals, and video catalog.
- Toolbox and SubToolbox shell styles.

The audit must classify each declaration by selector, property, value, owner component, stylesheet, import path/order, at-rule context, specificity, cascade layer, and whether it is intentionally overriding another rule. Repeated selector/property pairs are candidates, not confirmed conflicts.

## 6. Cross-cutting design dimensions to audit for every family

For each primitive/composition, record:

1. Canonical component name and source path.
2. Public export status and complete re-export chain.
3. Production consumers and test consumers.
4. Catalog family and exact specimen path.
5. Nested primitives and composition children.
6. Size tiers and dimension contracts.
7. Visual variants and semantic variants.
8. Interactive states: default, hover, focus-visible, active/pressed, selected, disabled, loading, error, success, empty.
9. Keyboard and screen-reader behavior.
10. Pointer/touch behavior and hit area.
11. Responsive rules and overflow behavior.
12. Token dependencies and fallback values.
13. CSS owners and override chain.
14. Duplicate or conflicting type/prop contracts.
15. Duplicate or overlapping implementations.
16. Browser parity at desktop and mobile.
17. Screenshot/computed-style evidence.
18. Test coverage and last verified commit.
19. Deprecation/compatibility status.
20. Proposed action: retain, fix, expand, extract, consolidate, deprecate, or retire.

## 7. Confirmed known coverage conclusions

| Design | Source/catalog status | Remaining work |
|---|---|---|
| Bar Toggle Tooltip | Independent specimens exist in the connected new-design specimen module | Run tests and verify browser geometry/stacking |
| Tag Editor Box | Independent five-size specimens exist; nested marker ownership is intentional | Run tests and verify standalone plus compound editor |
| Component Grid | Catalog family, documentation and layout/CSS tests exist | Focused public-prop boundary and row metadata verification |
| Layout Builder | Separate production composition exists | Complete prop/consumer comparison; retain unless behavior overlap is proven |
| Confirmed Module Layout Builder | Separate catalog composition exists | Retain separate purpose; assess low-level layout helper reuse |
| Closeable badges | Existing design exists | Verify borderless rule in every size, state and consumer; do not reintroduce a perimeter |
| Word toggles / vertical word toggles | Production implementations and family specimens exist | Ensure all skin/orientation/size variants and mobile behavior are paired in the parity probe |
| Left/right/double split text inputs | Production implementations and family specimens exist | Complete rail geometry, icon, counter, text-padding and mobile parity verification |

## 8. Consolidation candidates — not approved removals

| Candidate | Why it deserves review | Safe decision rule |
|---|---|---|
| `StudioControls.tsx` vs dedicated modules | Core module owns many controls also represented by dedicated files/adapters | Extract only when one implementation is clearly canonical and consumer/type/CSS parity is preserved |
| `StudioHubConfirmedPrimitiveCatalog.tsx` vs taxonomy | Large TSX specimen tree and metadata are manually synchronized | Make typed manifest authoritative for metadata; keep JSX as render layer |
| Regex catalog matrix vs AST registry | Overlapping export/specimen extraction | Replace only after AST report proves equal or better coverage |
| Correction/recovery/refinement CSS | Accumulated historical layers and repeated selector/property declarations | Remove only after browser computed-style comparison and ownership assignment |
| Dropdown variants | Multiple wrappers/adapters around dropdown contracts | Consolidate only if behavior, semantics, menu geometry and consumers match |
| Split input variants | Left/right/double adapters may share implementation | Retain named public wrappers; share a single internal geometry engine |
| Toggle variants | Several toggles share rails/faces/handles | Share primitives only where anatomy and interaction contracts are genuinely common |
| Badge variants | Split badges and closeable badges have different semantics | Share token/geometry utilities; do not merge behavior or border rules blindly |
| Layout builders | Production builder and catalog builder share a layout concept | Reuse layout algorithms, not user-facing contracts, unless the APIs prove equivalent |

## 9. Immediate next audit actions

1. Generate the full AST registry JSON/Markdown report from the current PR head and preserve it as a CI artifact.
2. Export a complete declaration inventory, including local declarations not exported from `src/studio-ui/index.ts`.
3. Join each declaration to implementation path, public barrel chain, production consumers, test consumers, stylesheet imports, catalog family, specimen marker, and status.
4. Build a nested-design map from JSX composition, not just public exports.
5. Add variant/state coverage rows for each component and identify actual unpaired specimens.
6. Reconcile all taxonomy entries with rendered specimens and classify intentional combined modules.
7. Build the CSS ownership/override matrix and verify suspected collisions in browser.
8. Identify stale scripts and package-script references; do not delete or retire them until callers and documentation are reconciled.
9. Record all confirmed defects in the central defect register with reproduction, affected viewports, owner, fix, and regression test.
10. Update the official task index only after task IDs/statuses and the audit receipt have been reconciled.

## 10. Evidence limitations

This document was assembled from the current branch's source files and repository directory inventory. It does not claim that the AST registry was executed locally, that the full test suite passed, that all production consumers were enumerated by runtime, or that desktop/mobile computed styles were captured. The next report artifact must provide those machine-generated counts and file-level evidence.


## 11. Current PR integration baseline (checked 2026-12-11/12)

- PR #81 head after this inventory commit: `5b9416557e616d37327a3484283ccc1885a688d5`.
- PR #81 base: `fix/studio-controls-regression-recovery-2026-10-31`.
- GitHub compare reports the head branch as **132 commits ahead and 83 commits behind** the base; status is `diverged`.
- No GitHub Actions workflow runs were returned for the new head commit.
- This confirms that the dirty merge state is not a small file conflict to wave away. The branch must be reconciled against a moving base and reviewed for both source conflicts and semantic regressions.
- Do not rebase by force-pushing, merge the PR, or update production/default branch as part of this audit without an explicit, reviewed integration plan. First preserve the current audit branch and its commits, then choose a conflict-resolution strategy that accounts for the 83 base-only commits.

The source inventory is therefore a durable audit artifact, but the implementation branch is not integration-ready.


## 12. AST registry and CSS audit-tool limitations confirmed on the current source branch

The existing TypeScript/PostCSS registry is a strong foundation, but its output is not yet a complete semantic inventory.

- Its public export rows and catalog import bindings are filtered to `Studio*` names. Visual recipes such as `MetadataEditorRecipe` and `SearchResultsRecipe` are exported by the public barrel and required by the taxonomy, but are outside those AST rows.
- Its source declaration list is limited to locally exported `Studio*` declarations. It does not enumerate every private helper, every export form, or all visual exports.
- Its consumer map captures direct named imports of `Studio*` symbols. Namespace imports, namespace JSX members, and consumer re-export chains are not fully joined to implementation nodes.
- A same-file JSX tag match is static evidence of a source reference, not proof of runtime reachability, rendered state, prop/variant coverage, or browser parity.
- Catalog module traversal follows the active catalog's reachable local `src/components/studio-hub/` modules; nested visual components outside that scope require separate explicit linkage.
- The CSS scanner reports exact selector/property repetitions and at-rule contexts. It does not calculate selector specificity, selector-list overlap, cascade layer precedence, nested import order, inheritance, or computed browser results.

**Inventory rule:** retain the AST report, text-based coverage matrix, taxonomy policy, and targeted component tests as separate corroborating evidence until the AST model covers all required public visuals and demonstrates parity. Do not delete a stylesheet or merge component modules based on syntactic duplicate counts alone.

The next registry iteration should model distinct node types for source declarations, public API symbols, visual components, helper/data exports, specimen markers, catalog modules, consumer references, and component composition edges. Variant/state and dynamic runtime coverage must be separately labelled; unknown evidence must not be promoted to “covered.”

The CSS iteration should build an ordered import traversal from `studio-control-entry.css`, preserve nested at-rule/layer conditions, add specificity and likely selector-overlap candidates, and distinguish exact syntactic duplicates from probable cascade conflicts and browser-confirmed conflicts.


## 13. Canonical implementation ownership versus compatibility entry points

A source-level comparison confirms that `src/studio-ui/primitives/StudioControls.tsx` is a large canonical implementation module (3,634 lines / 167,308 bytes on this branch), while several similarly named dedicated files are deliberately thin compatibility shims:

| File | Current role | Correct treatment |
|---|---|---|
| `StudioControls.tsx` | Canonical implementations for many button, toggle, counter, dropdown, split-input, badge, and module families; shared internal helpers | Review for family-based extraction and clearer ownership; do not split without dependency and regression evidence |
| `StudioDropdown.tsx` | Deprecated compatibility re-export of `StudioDropdown` from `StudioControls.tsx` | Preserve until import consumers are migrated and compatibility policy permits retirement |
| `StudioSimpleDropdown.tsx` | Deprecated compatibility re-export of `StudioSimpleDropdown` from `StudioControls.tsx` | Same |
| `StudioSplitTextInput.tsx` | Documented re-export facade for split/left/right/double text inputs implemented in `StudioControls.tsx` | Preserve public names; possible future canonical family extraction |
| `StudioIconRailTextInput.tsx` | Deprecated legacy-name aliases to the split text-input implementations | Preserve while legacy consumers exist; do not count as a second implementation |

**Consolidation decision:** Do not delete these shims as “duplicate files.” The meaningful refactor candidate is the 3,600+ line canonical module: extract cohesive families only after mapping helper dependencies, import consumers, prop contracts, and CSS/style-entry ownership. Keep `StudioControls.tsx` as a facade if extraction occurs so current import paths and names remain stable. Avoid moving style imports or changing cascade order as a side effect of component extraction.


## 14. Taxonomy type drift

The active catalog taxonomy has 16 family IDs and 16 display titles (plus the Representatives and Unsorted buckets), but the exported `ConfirmedCatalogFamilyName` type still contains only seven broad legacy labels. The active catalog module re-exports this type, while repository search did not find an active in-repository consumer of the type itself.

Treat this as stale public type metadata, not as a reason to collapse the current taxonomy. Before changing it, check downstream consumers. The likely correction is to derive the type from the literal family metadata titles plus the two special bucket labels, with a type-level test that every active family title is assignable. Preserve the old union under a clearly marked compatibility name only if a real consumer requires it.
