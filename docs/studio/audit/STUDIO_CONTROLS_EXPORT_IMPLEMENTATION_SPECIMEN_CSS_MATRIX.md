# Studio Controls — Export / Implementation / Specimen / CSS Matrix

**Baseline:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Audit branch:** `audit/studio-controls-system-complete-2026-12-11`  
**Method:** GitHub source-tree enumeration and targeted source parsing.  
**Execution status:** Static inspection only; no local build, test, browser, or CPL run is claimed.

## Executive summary

The Studio UI public barrel has **127 named export entries**, of which **98 are Studio-prefixed symbols** and **98 unique Studio-prefixed names**. The taxonomy has **0 family metadata entries** and **0 module inventory entries**. The confirmed catalog contains **105 unique specimen marker values** across the whole file.

These are different counting units:
- Export entries count public API names, including aliases and type/value concerns.
- Unique symbols count distinct exported names.
- Inventory entries count module-level catalogue records.
- Specimen markers count labelled component examples, including nested variants and composed specimens.
- None of these alone proves visual coverage or that every export has a distinct design.

## 1. Public Studio export → implementation module map

The map below is derived from named re-exports in `src/studio-ui/index.ts`. It is a module-level map, not yet a complete symbol-to-definition map: symbols re-exported from aggregate files such as `StudioControls.tsx` still need to be resolved to their declaration locations.

| Export module | Public symbols |
|---|---|
| `./primitives/StudioControls` | `StudioButton`, `StudioNumberInput`, `StudioSplitLeftDropdown`, `StudioBrainStatusIndicator`, `StudioDoubleSplitSlider`, `StudioDoubleSplitSideTextCounter`, `StudioDoubleSplitSideCounter`, `StudioSlider`, `StudioTwoLineButton`, `StudioSplitTwoLineButton`, `StudioActionButton`, `StudioInput`, `StudioTextInput`, `StudioTextArea`, `StudioTextBox`, `Studioarea`, `Studiotoggle`, `Studioswitch`, `StudioChoice`, `StudioLegendMultiDropdown`, `StudioCounter`, `StudioSideTextCounter`, `StudioSideTextCounterIcon`, `StudioSplitLeftTextInput`, `StudioSplitRightTextInput`, `StudioLeftWordCounter`, `StudioSplitLeftButton`, `StudioSplitIconSection`, `StudioDoubleSplitButton`, `StudioSplitRightButton`, `StudioSplitLeftBadge`, `StudioSplitRightBadge`, `StudioDoubleSplitBadge`, `StudioSquareIconButton`, `StudioSquareIconButtonGroup`, `StudioTopSplitModule`, `StudioCollapsingSplitModule`, `StudioCollapsingTwoLineModule`, `StudioCircleIconButton`, `StudioPlayPauseButton`, `StudioSwitch`, `StudioWordToggle`, `StudioRadio`, `StudioCheckbox`, `StudioXCheckbox`, `StudioUploadFrame`, `StudioBrainStatusBadge`, `StudioSpectrumTag`, `StudioCloseableBadge`, `StudioTagEditor`, `StudioVerticalWordToggle` |
| `./primitives/StudioValueToggles` | `StudioArrowToggle`, `StudioSideToggle`, `StudioDoubleSideToggle`, `StudioBarToggle`, `StudioDoubleSplitBarToggle`, `StudioDoubleSplitWordCounter` |
| `./primitives/StudioPanelModule` | `StudioPanelModule` |
| `./primitives/StudioBetaButtonDesignModule` | `StudioBetaButtonDesignModule` |
| `./primitives/StudioLabeledDoubleSideToggle` | `StudioLabeledDoubleSideToggle` |
| `./primitives/StudioBarToggleTooltip` | `StudioBarToggleTooltip` |
| `./primitives/StudioTagEditorBox` | `StudioTagEditorBox` |
| `./primitives/StudioComponentGrid` | `StudioComponentGrid`, `StudioComponentGridCell`, `StudioComponentGridRow` |
| `./primitives/StudioVideoCatalogDropdown` | `StudioVideoCatalogDropdown`, `StudioVideoStandIn` |
| `./primitives/StudioLayoutBuilder` | `StudioLayoutBuilder` |
| `./primitives/StudioDashboardPrimitives` | `StudioSpectrumIcon`, `StudioIconBadge`, `StudioMetricIcon` |
| `./primitives/StudioDropdown` | `StudioDropdown` |
| `./primitives/StudioSplitAccordion` | `StudioSplitAccordion` |
| `./compositions/StudioPublishingCard` | `StudioPublishingCard` |
| `./primitives/StudioInterModule` | `StudioInterModule`, `StudioTwoLineInterModule` |
| `./primitives/StudioResponseMetaRow` | `StudioResponseMetaRow` |
| `./primitives/StudioLedBadgeTab` | `StudioLedBadgeTab` |
| `./primitives/StudioChatComposerDock` | `StudioChatComposerDock` |
| `./primitives/StudioChatResponseShell` | `StudioChatResponseShell` |
| `./primitives/StudioCalendarPrimitives` | `StudioCalendarEventChip`, `StudioCalendarMultiDayBar`, `StudioCalendarThumbnailEventChip`, `StudioCalendarMediaRail` |
| `./primitives/StudioResourceSplitButton` | `StudioResourceSplitButton` |
| `./primitives/StudioDailyOracleModule` | `StudioDailyOracleModule` |
| `./primitives/StudioInteractiveChecklist` | `StudioInteractiveChecklist` |
| `./primitives/StudioSpectrumSurface` | `StudioSpectrumSurface` |
| `./primitives/StudioIconTitleModule` | `StudioToneIconTitleModule` |
| `./primitives/StudioMultiSectionModule` | `StudioMultiSectionModule` |
| `./primitives/StudioOverlays` | `StudioTooltip`, `StudioPopover`, `StudioModal`, `StudioDrawer`, `StudioAlert`, `StudioToastStack` |
| `./primitives/StudioTagInputEditor` | `StudioTagInputEditor` |
| `./primitives/StudioDataVisualModule` | `StudioDataVisualModule` |

## 2. Export → specimen coverage queue

The confirmed catalog source contains 105 unique marker values. The public barrel has 98 unique Studio-prefixed symbols.

### Public exports without an exact marker name

- None found by exact-name static comparison.

This list is a **review queue**, not proof that the designs are missing. A public export may be intentionally represented by a shared/combined specimen, use an alias marker, be a utility rather than a visual component, or be excluded from the confirmed track. Each requires an explicit disposition.

### Required taxonomy names without exact specimen marker

- None by exact-name comparison.

### Marker names not in the required-export list

- `ResourceLibrarySplitButton`
- `StudioConfirmedModuleLayoutBuilder`
- `StudioDropdown-disabled`
- `StudioChatComposerDock-toolbar`
- `StudioCollapsingSplitModule-compact`

These extra markers need classification as state, variant, alias, composition, internal helper, or true catalog-only component.

## 3. Confirmed catalog source dependencies

The catalog directly imports the following implementation modules:



Notable structure:
- The catalog imports the public Studio barrel as well as individual primitive modules.
- It separately imports `StudioComponentGrid`, `StudioControls`, `StudioValueToggles`, tooltip, tag-box, overlays, calendar, dropdown, data visual, layout builder, and other modules.
- This mixed aggregate-barrel/direct-module import pattern should be checked for duplicate import paths and inconsistent canonical ownership.
- The catalog includes a specimen-grid and confirmed-module layout builder as supporting composition infrastructure.

## 4. CSS ownership and cascade findings

The Studio control entry stylesheet `src/styles/studio-control-entry.css` imports a long ordered chain of stylesheets, including:



Targeted static measurements show:

| Stylesheet | Approx. bytes/chars | Selector blocks | `!important` occurrences | Media queries |
|---|---:|---:|---:|---:|
| `studio-control-system.css` | 321,556 | 1,192 | 313 | 34 |
| `studio-control-corrections-10-31.css` | 12,426 | 31 | 79 | 0 |
| `studio-control-distill-overrides.css` | 5,512 | 21 | 4 | 0 |
| `studio-control-core.css` | 2,853 | 12 | 0 | 0 |

**Priority finding:** `studio-control-system.css` is a high-complexity cascade hotspot. The presence of 313 `!important` declarations does not by itself mean they are all wrong, but it warrants a selector-by-selector ownership and necessity audit. The correction stylesheet also has 79 `!important` declarations in only 31 selector blocks, making it a second high-priority review target.

The entry file's import order is itself part of the effective design system. Reordering or consolidating stylesheets without cascade snapshots and visual regression checks would be unsafe.

## 5. Structural duplication / consolidation hypotheses

| Area | Evidence | Required decision |
|---|---|---|
| Aggregate controls vs focused primitive modules | Barrel exports many controls from `StudioControls`, while toggles, tooltip, tag box, grid, overlays and others are separate modules. | Define canonical ownership and avoid moving symbols without API/consumer mapping. |
| Barrel + direct imports in catalog | Catalog imports both `../../studio-ui` and specific primitive modules. | Identify symbols imported through both paths and standardize import strategy. |
| Taxonomy + catalog JSX | Inventory metadata and rendered family/specimen JSX are separate representations. | Consider a typed manifest plus generated validation; do not merge files solely due to size. |
| CSS core/system/corrections/distill/recovery | Multiple ordered layers with substantial override use. | Build effective-rule ownership matrix before merging or deleting any layer. |
| Public export vs specimen identity | Exact marker comparison cannot represent aliases, variants and compositions. | Add explicit component/variant/state/composition metadata and policy. |

## 6. Existing parser-based registry — capabilities and gaps

`scripts/audit/studio-primitive-registry.mjs` already uses the TypeScript compiler API to parse imports, exports, JSX tags and specimen markers; resolves relative imports; identifies Studio consumers; and distinguishes public exports, catalog-only symbols, and unresolved local imports.

Its current analysis is focused on Studio-prefixed symbols and the confirmed catalog. It is not yet a full style dependency graph and does not parse CSS cascade semantics. The audit should extend this parser rather than create a competing regex-only registry.

Recommended matrix fields for the next iteration:
- Public export name, origin symbol, implementation path, declaration line.
- Aliases and re-export chain.
- Production consumers and test consumers.
- Catalog family, module title, specimen marker, specimen role.
- Variant/state/size/interaction dimensions.
- CSS imports, selectors, tokens and override layers.
- Status: represented, represented-by-composition, intentional-nonvisual, alias, missing, or unresolved.
- Evidence and owner decision.

## 7. Required follow-up source passes

1. Resolve every Studio-prefixed public export to its actual declaration symbol and source line.
2. Trace aliases and duplicate export names, including star exports and type-only exports.
3. Build a full consumer matrix from the TypeScript AST.
4. Parse every catalog specimen and associate it with its nearest family/module and nested marker hierarchy.
5. Inventory all stylesheets imported by Studio components and trace selector ownership.
6. Detect duplicate selectors and declarations across the entry import chain.
7. Compare component CSS ownership with the global `studio-control-system.css`.
8. Classify each unmatched export and extra specimen marker.
9. Run the existing registry and catalog scripts in CI/local runtime and attach their actual JSON output.
10. Run CPL parity at desktop and mobile only after the component/variant pairing rules are explicit.

## Evidence limitations

This matrix is based on static source retrieval and name/import parsing. It does not claim runtime module resolution, compiler success, tests passing, CSS computed-style parity, browser visibility, or CPL results. Exact symbol declaration locations and full consumer relationships remain to be produced by running the existing TypeScript registry in a checkout.
