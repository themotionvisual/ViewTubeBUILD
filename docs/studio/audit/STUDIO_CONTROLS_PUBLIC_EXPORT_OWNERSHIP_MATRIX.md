# Studio Controls — Public Export Ownership Matrix

**Branch:** `audit/studio-controls-system-complete-2026-12-11`  
**Snapshot:** 2026-12-12  
**Status:** Source-derived inventory of the public barrel; this is an audit baseline, not a TypeScript compiler-resolved implementation graph.

## Purpose

This matrix connects each Studio-prefixed symbol exported from `src/studio-ui/index.ts` to its public barrel target, catalog policy, and visible top-level catalog import/marker evidence. It is intended to expose API ownership and catalog gaps before any consolidation.

## Summary

- **239** Studio-prefixed public symbols in the barrel: **100 value exports** and **139 type exports**.
- **32** distinct re-export target modules.
- Taxonomy declares **102 required catalog exports** and **29 named non-specimen exclusions**.
- Two taxonomy-required recipe exports, `MetadataEditorRecipe` and `SearchResultsRecipe`, do not have the `Studio` prefix and are outside this 239-symbol inventory.
- The top-level confirmed catalog contains **122 named-import bindings** from relative modules; the matrix records import paths only when the symbol name matches an import in that file.
- The catalog marker/JSX columns are limited to `StudioHubConfirmedPrimitiveCatalog.tsx` itself. They do not claim complete specimen reachability through imported catalog submodules; the TypeScript registry is responsible for that traversal.

## Export target distribution

| Public barrel target | Value exports | Type exports | Total |
|---|---:|---:|---:|
| `./tokens` | 0 | 2 | 2 |
| `./states` | 0 | 3 | 3 |
| `./primitives/StudioControls` | 53 | 55 | 108 |
| `./primitives/StudioValueToggles` | 6 | 7 | 13 |
| `./primitives/StudioPanelModule` | 1 | 2 | 3 |
| `./primitives/StudioBetaButtonDesignModule` | 1 | 1 | 2 |
| `./primitives/StudioLabeledDoubleSideToggle` | 1 | 2 | 3 |
| `./primitives/StudioBarToggleTooltip` | 1 | 1 | 2 |
| `./primitives/StudioTagEditorBox` | 1 | 1 | 2 |
| `./primitives/StudioComponentGrid` | 3 | 4 | 7 |
| `./primitives/StudioVideoCatalogDropdown` | 2 | 2 | 4 |
| `./primitives/StudioLayoutBuilder` | 1 | 3 | 4 |
| `./primitives/StudioDashboardPrimitives` | 3 | 5 | 8 |
| `./primitives/StudioDropdown` | 1 | 2 | 3 |
| `./recipes` | 0 | 1 | 1 |
| `./primitives/StudioSplitAccordion` | 1 | 4 | 5 |
| `./compositions/StudioPublishingCard` | 1 | 4 | 5 |
| `./primitives/StudioInterModule` | 2 | 2 | 4 |
| `./primitives/StudioResponseMetaRow` | 1 | 2 | 3 |
| `./primitives/StudioLedBadgeTab` | 1 | 5 | 6 |
| `./primitives/StudioChatComposerDock` | 1 | 2 | 3 |
| `./primitives/StudioChatResponseShell` | 1 | 2 | 3 |
| `./primitives/StudioCalendarPrimitives` | 4 | 6 | 10 |
| `./primitives/StudioResourceSplitButton` | 1 | 1 | 2 |
| `./primitives/StudioDailyOracleModule` | 1 | 1 | 2 |
| `./primitives/StudioInteractiveChecklist` | 1 | 3 | 4 |
| `./primitives/StudioSpectrumSurface` | 1 | 1 | 2 |
| `./primitives/StudioIconTitleModule` | 1 | 1 | 2 |
| `./primitives/StudioMultiSectionModule` | 1 | 3 | 4 |
| `./primitives/StudioOverlays` | 6 | 6 | 12 |
| `./primitives/StudioTagInputEditor` | 1 | 2 | 3 |
| `./primitives/StudioDataVisualModule` | 1 | 3 | 4 |

## Disposition rules

- **Required catalog export:** appears in `CONFIRMED_CATALOG_REQUIRED_EXPORTS`; should have a registered specimen under the full catalog reachability check.
- **Documented non-specimen exclusion:** appears in `CONFIRMED_CATALOG_NON_SPECIMEN_EXPORTS`; do not create a visual specimen solely to satisfy the export count.
- **Type API:** type-only contract; no visual specimen expected.
- **No explicit taxonomy disposition:** requires review. It may be a public component, helper, hook, alias or composition; do not assume it is missing or add a specimen until classified.
- **Public barrel target** is the source path in the barrel's re-export statement. For exports routed through `StudioControls`, it is not necessarily the final declaration owner. Resolve import/re-export chains before moving code.

## Confirmed aliases and naming compatibility

| Public name | Canonical target / interpretation | Current disposition |
|---|---|---|
| `Studioarea` | `StudioTextArea` | Alias; preserve pending consumer review |
| `StudioSwitch` | `Studioswitch` | Alias; preserve pending consumer review |
| `StudioWordToggle` | `Studiotoggle` | Alias; preserve pending consumer review |
| `StudioInput` | `StudioTextInput` | Public alias/compatibility name; verify exact export chain |
| `StudioNumberInput` | `StudioTextInput` with numeric type behavior | Wrapper, not a second input implementation |
| `StudioToneIconTitleModule` | `StudioIconTitleModule` | Public renamed export from dedicated module |

These entries are not deletion candidates. Their production consumers, tests and historical import contracts must be verified before any deprecation.

## Public symbol matrix

| Public symbol | API kind | Barrel target | Public rename | Catalog disposition | Top-level catalog import path | Top-level specimen evidence | Alias / ownership note |
|---|---|---|---|---|---|---|---|
| `StudioControlSize` | type | `./tokens` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioHierarchyLevel` | type | `./tokens` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioConnectionState` | type | `./states` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioDataState` | type | `./states` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioStateSnapshot` | type | `./states` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioButton` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioNumberInput` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | `StudioTextInput (type=number)` |
| `StudioSplitLeftDropdown` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioBrainStatusIndicator` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioDoubleSplitSlider` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioDoubleSplitSideTextCounter` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioDoubleSplitSideCounter` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioSlider` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioTwoLineButton` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioSplitTwoLineButton` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioActionButton` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioInput` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | `StudioTextInput` |
| `StudioTextInput` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioTextArea` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioTextBox` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `Studioarea` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | `StudioTextArea` |
| `Studiotoggle` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `Studioswitch` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioChoice` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioLegendMultiDropdown` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioCounter` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioSideTextCounter` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioSideTextCounterIcon` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioSplitTextInput` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui` | JSX tag; component marker | — |
| `StudioSplitLeftTextInput` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui` | JSX tag; component marker | — |
| `StudioSplitRightTextInput` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui` | JSX tag; component marker | — |
| `StudioDoubleSplitTextInput` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui` | JSX tag; component marker | — |
| `StudioLeftWordCounter` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioSplitLeftButton` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioSplitIconSection` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui` | JSX tag; component marker | — |
| `StudioDoubleSplitButton` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioSplitRightButton` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioSplitLeftBadge` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioSplitRightBadge` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioDoubleSplitBadge` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioSquareIconButton` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioSquareIconButtonGroup` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioTopSplitModule` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioCollapsingSplitModule` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioCollapsingTwoLineModule` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioCircleIconButton` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioPlayPauseButton` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioSwitch` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | `Studioswitch` |
| `StudioWordToggle` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | `Studiotoggle` |
| `StudioRadio` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioCheckbox` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioXCheckbox` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioUploadFrame` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioBrainStatusBadge` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioSpectrumTag` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioCloseableBadge` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioTagEditor` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioVerticalWordToggle` | value | `./primitives/StudioControls` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioButtonProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioButtonVariant` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioTwoLineButtonProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioSplitTwoLineButtonProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioActionButtonProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioLegendMultiDropdownProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioLegendMultiDropdownOption` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioCounterProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioDoubleSplitSideTextCounterProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioDoubleSplitSideCounterProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioSideTextCounterProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioSideTextCounterIconProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioSplitTextInputProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioSplitTextInputLayout` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioLeftWordCounterProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioSliderProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioLeftWord` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioLeftWordVariant` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioControlTone` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioSplitLeftButtonProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioSplitIconSectionProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioDoubleSplitButtonProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioSplitRightButtonProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioSplitLeftBadgeProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioSplitRightBadgeProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioDoubleSplitBadgeProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioSquareIconButtonProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioSquareIconButtonGroupProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioSquareIconButtonGroupSize` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioTopSplitModuleProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioCollapsingSplitModuleProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioCollapsingTwoLineModuleProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioTopSplitModuleSplit` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioTopSplitModuleSize` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioCircleIconButtonProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioPlayPauseButtonProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioSquareIconButtonVariant` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioSquareIconButtonEffect` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioControlSkin` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioControlButtonProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioChoiceKind` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioChoiceProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioWordToggleProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioTextInputProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioTextAreaProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioTextBoxProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioTextBoxSize` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioUploadFrameProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioBrainStatusBadgeProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioBrainStatusBadgeTone` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioBrainStatusAppearance` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioBrainStatusBadgeSize` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioSpectrumTagProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioCloseableBadgeProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioTagEditorProps` | type | `./primitives/StudioControls` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioArrowToggle` | value | `./primitives/StudioValueToggles` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioSideToggle` | value | `./primitives/StudioValueToggles` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioDoubleSideToggle` | value | `./primitives/StudioValueToggles` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioBarToggle` | value | `./primitives/StudioValueToggles` | — | required catalog export | `../../studio-ui/primitives/StudioControls` | JSX tag; component marker | — |
| `StudioDoubleSplitBarToggle` | value | `./primitives/StudioValueToggles` | — | required catalog export | `../../studio-ui/primitives/StudioValueToggles` | JSX tag; component marker | — |
| `StudioDoubleSplitWordCounter` | value | `./primitives/StudioValueToggles` | — | required catalog export | `../../studio-ui/primitives/StudioValueToggles` | JSX tag; component marker | — |
| `StudioPanelModule` | value | `./primitives/StudioPanelModule` | — | required catalog export | `../../studio-ui/primitives/StudioPanelModule` | JSX tag; component marker | — |
| `StudioBetaButtonDesignModule` | value | `./primitives/StudioBetaButtonDesignModule` | — | required catalog export | `../../studio-ui/primitives/StudioBetaButtonDesignModule` | JSX tag; component marker | — |
| `StudioBetaButtonDesignModuleProps` | type | `./primitives/StudioBetaButtonDesignModule` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioPanelModuleProps` | type | `./primitives/StudioPanelModule` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioPanelModuleItem` | type | `./primitives/StudioPanelModule` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioArrowToggleProps` | type | `./primitives/StudioValueToggles` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioSideToggleProps` | type | `./primitives/StudioValueToggles` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioDoubleSideToggleProps` | type | `./primitives/StudioValueToggles` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioBarToggleProps` | type | `./primitives/StudioValueToggles` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioDoubleSplitBarToggleProps` | type | `./primitives/StudioValueToggles` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioDoubleSplitWordCounterProps` | type | `./primitives/StudioValueToggles` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioToggleAppearance` | type | `./primitives/StudioValueToggles` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioLabeledDoubleSideToggle` | value | `./primitives/StudioLabeledDoubleSideToggle` | — | required catalog export | not directly imported in top-level catalog | no top-level JSX tag; no top-level component marker | — |
| `StudioLabeledDoubleSideToggleProps` | type | `./primitives/StudioLabeledDoubleSideToggle` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioLabeledDoubleSideToggleSide` | type | `./primitives/StudioLabeledDoubleSideToggle` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioBarToggleTooltip` | value | `./primitives/StudioBarToggleTooltip` | — | required catalog export | not directly imported in top-level catalog | no top-level JSX tag; no top-level component marker | — |
| `StudioBarToggleTooltipProps` | type | `./primitives/StudioBarToggleTooltip` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioTagEditorBox` | value | `./primitives/StudioTagEditorBox` | — | required catalog export | not directly imported in top-level catalog | no top-level JSX tag; no top-level component marker | — |
| `StudioTagEditorBoxProps` | type | `./primitives/StudioTagEditorBox` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioComponentGrid` | value | `./primitives/StudioComponentGrid` | — | required catalog export | `../../studio-ui/primitives/StudioComponentGrid` | JSX tag; component marker | — |
| `StudioComponentGridCell` | value | `./primitives/StudioComponentGrid` | — | required catalog export | `../../studio-ui/primitives/StudioComponentGrid` | JSX tag; component marker | — |
| `StudioComponentGridRow` | value | `./primitives/StudioComponentGrid` | — | required catalog export | `../../studio-ui/primitives/StudioComponentGrid` | JSX tag; component marker | — |
| `StudioVideoCatalogDropdown` | value | `./primitives/StudioVideoCatalogDropdown` | — | required catalog export | `../../studio-ui/primitives/StudioVideoCatalogDropdown` | JSX tag; component marker | — |
| `StudioVideoStandIn` | value | `./primitives/StudioVideoCatalogDropdown` | — | required catalog export | `../../studio-ui/primitives/StudioVideoCatalogDropdown` | JSX tag; component marker | — |
| `StudioVideoCatalogDropdownProps` | type | `./primitives/StudioVideoCatalogDropdown` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioVideoOption` | type | `./primitives/StudioVideoCatalogDropdown` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioLayoutBuilder` | value | `./primitives/StudioLayoutBuilder` | — | required catalog export | `../../studio-ui/primitives/StudioLayoutBuilder` | JSX tag; component marker | — |
| `StudioSpectrumIcon` | value | `./primitives/StudioDashboardPrimitives` | — | required catalog export | `../../studio-ui/primitives/StudioDashboardPrimitives` | JSX tag; component marker | — |
| `StudioIconBadge` | value | `./primitives/StudioDashboardPrimitives` | — | required catalog export | `../../studio-ui/primitives/StudioDashboardPrimitives` | JSX tag; component marker | — |
| `StudioMetricIcon` | value | `./primitives/StudioDashboardPrimitives` | — | required catalog export | `../../studio-ui/primitives/StudioDashboardPrimitives` | JSX tag; component marker | — |
| `StudioSpectrumName` | type | `./primitives/StudioDashboardPrimitives` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioMetricKey` | type | `./primitives/StudioDashboardPrimitives` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioSpectrumIconProps` | type | `./primitives/StudioDashboardPrimitives` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioIconBadgeProps` | type | `./primitives/StudioDashboardPrimitives` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioMetricIconProps` | type | `./primitives/StudioDashboardPrimitives` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioLayoutBuilderProps` | type | `./primitives/StudioLayoutBuilder` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioLayoutBuilderEntry` | type | `./primitives/StudioLayoutBuilder` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioLayoutBuilderWidth` | type | `./primitives/StudioLayoutBuilder` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioComponentGridProps` | type | `./primitives/StudioComponentGrid` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioComponentGridCellProps` | type | `./primitives/StudioComponentGrid` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioGridSize` | type | `./primitives/StudioComponentGrid` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioGridCorners` | type | `./primitives/StudioComponentGrid` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioDropdown` | value | `./primitives/StudioDropdown` | — | required catalog export | `../../studio-ui/primitives/StudioDropdown` | JSX tag; component marker | — |
| `StudioDropdownOption` | type | `./primitives/StudioDropdown` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioDropdownProps` | type | `./primitives/StudioDropdown` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioRecipeId` | type | `./recipes` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioSplitAccordion` | value | `./primitives/StudioSplitAccordion` | — | required catalog export | `../../studio-ui/primitives/StudioSplitAccordion` | JSX tag; component marker | — |
| `StudioSplitAccordionItem` | type | `./primitives/StudioSplitAccordion` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioSplitAccordionProps` | type | `./primitives/StudioSplitAccordion` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioSplitAccordionLayout` | type | `./primitives/StudioSplitAccordion` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioSplitAccordionSize` | type | `./primitives/StudioSplitAccordion` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioPublishingCard` | value | `./compositions/StudioPublishingCard` | — | required catalog export | `../../studio-ui/compositions/StudioPublishingCard` | JSX tag; component marker | — |
| `StudioPublishingCardProps` | type | `./compositions/StudioPublishingCard` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioPublishingCardMetadata` | type | `./compositions/StudioPublishingCard` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioPublishingCardOption` | type | `./compositions/StudioPublishingCard` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioPublishingCardSize` | type | `./compositions/StudioPublishingCard` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioInterModule` | value | `./primitives/StudioInterModule` | — | required catalog export | `../../studio-ui/primitives/StudioInterModule` | JSX tag; component marker | — |
| `StudioTwoLineInterModule` | value | `./primitives/StudioInterModule` | — | required catalog export | `../../studio-ui/primitives/StudioInterModule` | JSX tag; component marker | — |
| `StudioResponseMetaRow` | value | `./primitives/StudioResponseMetaRow` | — | required catalog export | `../../studio-ui/primitives/StudioResponseMetaRow` | JSX tag; component marker | — |
| `StudioResponseMetaRowProps` | type | `./primitives/StudioResponseMetaRow` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioResponseMetaRowSize` | type | `./primitives/StudioResponseMetaRow` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioInterModuleProps` | type | `./primitives/StudioInterModule` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioInterModuleSize` | type | `./primitives/StudioInterModule` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioLedBadgeTab` | value | `./primitives/StudioLedBadgeTab` | — | required catalog export | `../../studio-ui/primitives/StudioLedBadgeTab` | JSX tag; component marker | — |
| `StudioLedBadgeTabProps` | type | `./primitives/StudioLedBadgeTab` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioLedBadgeTabMode` | type | `./primitives/StudioLedBadgeTab` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioLedAnimation` | type | `./primitives/StudioLedBadgeTab` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioLedAlert` | type | `./primitives/StudioLedBadgeTab` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioLedTone` | type | `./primitives/StudioLedBadgeTab` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioChatComposerDock` | value | `./primitives/StudioChatComposerDock` | — | required catalog export | `../../studio-ui/primitives/StudioChatComposerDock` | JSX tag; component marker | — |
| `StudioChatComposerDockProps` | type | `./primitives/StudioChatComposerDock` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioChatComposerDockLayout` | type | `./primitives/StudioChatComposerDock` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioChatResponseShell` | value | `./primitives/StudioChatResponseShell` | — | required catalog export | `../../studio-ui/primitives/StudioChatResponseShell` | JSX tag; component marker | — |
| `StudioChatResponseShellProps` | type | `./primitives/StudioChatResponseShell` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioChatResponseShellSize` | type | `./primitives/StudioChatResponseShell` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioCalendarEventChip` | value | `./primitives/StudioCalendarPrimitives` | — | required catalog export | `../../studio-ui/primitives/StudioCalendarPrimitives` | JSX tag; component marker | — |
| `StudioCalendarMultiDayBar` | value | `./primitives/StudioCalendarPrimitives` | — | required catalog export | `../../studio-ui/primitives/StudioCalendarPrimitives` | JSX tag; component marker | — |
| `StudioCalendarThumbnailEventChip` | value | `./primitives/StudioCalendarPrimitives` | — | required catalog export | `../../studio-ui/primitives/StudioCalendarPrimitives` | JSX tag; component marker | — |
| `StudioCalendarMediaRail` | value | `./primitives/StudioCalendarPrimitives` | — | required catalog export | `../../studio-ui/primitives/StudioCalendarPrimitives` | JSX tag; component marker | — |
| `StudioCalendarEventKind` | type | `./primitives/StudioCalendarPrimitives` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioCalendarMiniSegment` | type | `./primitives/StudioCalendarPrimitives` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioCalendarEventChipProps` | type | `./primitives/StudioCalendarPrimitives` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioCalendarMultiDayBarProps` | type | `./primitives/StudioCalendarPrimitives` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioCalendarThumbnailEventChipProps` | type | `./primitives/StudioCalendarPrimitives` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioCalendarMediaRailProps` | type | `./primitives/StudioCalendarPrimitives` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioResourceSplitButton` | value | `./primitives/StudioResourceSplitButton` | — | required catalog export | `../../studio-ui` | JSX tag; component marker | — |
| `StudioResourceSplitButtonProps` | type | `./primitives/StudioResourceSplitButton` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioDailyOracleModule` | value | `./primitives/StudioDailyOracleModule` | — | required catalog export | `../../studio-ui` | JSX tag; component marker | — |
| `StudioDailyOracleModuleProps` | type | `./primitives/StudioDailyOracleModule` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioInteractiveChecklist` | value | `./primitives/StudioInteractiveChecklist` | — | required catalog export | `../../studio-ui` | JSX tag; component marker | — |
| `StudioInteractiveChecklistProps` | type | `./primitives/StudioInteractiveChecklist` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioChecklistItem` | type | `./primitives/StudioInteractiveChecklist` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioChecklistBadgeTone` | type | `./primitives/StudioInteractiveChecklist` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioSpectrumSurface` | value | `./primitives/StudioSpectrumSurface` | — | required catalog export | `../../studio-ui` | JSX tag; component marker | — |
| `StudioSpectrumSurfaceProps` | type | `./primitives/StudioSpectrumSurface` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioToneIconTitleModule` | value | `./primitives/StudioIconTitleModule` | `StudioIconTitleModule` → `StudioToneIconTitleModule` | required catalog export | `../../studio-ui` | JSX tag; component marker | `StudioIconTitleModule (public rename)` |
| `StudioIconTitleTone` | type | `./primitives/StudioIconTitleModule` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioMultiSectionModule` | value | `./primitives/StudioMultiSectionModule` | — | required catalog export | `../../studio-ui/primitives/StudioMultiSectionModule` | JSX tag; component marker | — |
| `StudioMultiSectionModuleProps` | type | `./primitives/StudioMultiSectionModule` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioMultiSectionModuleItem` | type | `./primitives/StudioMultiSectionModule` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioMultiSectionModuleSize` | type | `./primitives/StudioMultiSectionModule` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioTooltip` | value | `./primitives/StudioOverlays` | — | required catalog export | `../../studio-ui/primitives/StudioOverlays` | JSX tag; component marker | — |
| `StudioPopover` | value | `./primitives/StudioOverlays` | — | required catalog export | `../../studio-ui/primitives/StudioOverlays` | JSX tag; component marker | — |
| `StudioModal` | value | `./primitives/StudioOverlays` | — | required catalog export | `../../studio-ui/primitives/StudioOverlays` | JSX tag; component marker | — |
| `StudioDrawer` | value | `./primitives/StudioOverlays` | — | required catalog export | `../../studio-ui/primitives/StudioOverlays` | JSX tag; component marker | — |
| `StudioAlert` | value | `./primitives/StudioOverlays` | — | required catalog export | `../../studio-ui/primitives/StudioOverlays` | JSX tag; component marker | — |
| `StudioToastStack` | value | `./primitives/StudioOverlays` | — | required catalog export | `../../studio-ui/primitives/StudioOverlays` | JSX tag; component marker | — |
| `StudioTone` | type | `./primitives/StudioOverlays` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioTooltipProps` | type | `./primitives/StudioOverlays` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioPopoverProps` | type | `./primitives/StudioOverlays` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioAlertProps` | type | `./primitives/StudioOverlays` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioToastItem` | type | `./primitives/StudioOverlays` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioToastStackProps` | type | `./primitives/StudioOverlays` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioTagInputEditor` | value | `./primitives/StudioTagInputEditor` | — | required catalog export | `../../studio-ui/primitives/StudioTagInputEditor` | JSX tag; component marker | — |
| `StudioTagInputEditorProps` | type | `./primitives/StudioTagInputEditor` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioTagInputEditorVariant` | type | `./primitives/StudioTagInputEditor` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioDataVisualModule` | value | `./primitives/StudioDataVisualModule` | — | required catalog export | `../../studio-ui/primitives/StudioDataVisualModule` | JSX tag; component marker | — |
| `StudioDataVisualModuleProps` | type | `./primitives/StudioDataVisualModule` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioDataVisualStat` | type | `./primitives/StudioDataVisualModule` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |
| `StudioDataVisualControllerRow` | type | `./primitives/StudioDataVisualModule` | — | type API (no visual specimen expected) | not directly imported in top-level catalog | — | — |

## Findings and follow-up

1. **Aggregate export concentration:** `StudioControls` is the barrel target for the largest symbol group. It remains a mixed implementation/compatibility surface. Before extracting any family, resolve each symbol through imported bindings and local declarations to its actual implementation owner.
2. **Dedicated module ownership:** most later primitive families are exported from their dedicated files, which is the preferred ownership pattern for new work.
3. **Catalog import inconsistency:** the top-level catalog imports some public symbols from `../../studio-ui` and others from private `../../studio-ui/primitives/*` paths. Mark each direct import as a public specimen, internal composition, compatibility path or migration-pending item.
4. **Taxonomy mismatch to avoid:** required catalog symbols are not the same thing as every public export. Type exports and explicitly excluded utilities should not be counted as missing visual specimens.
5. **Marker evidence is not runtime proof:** a marker or JSX tag in source does not prove the specimen is mounted, visually correct or interactive at runtime.
6. **Parser limitation:** this inventory is generated from source text in the current branch snapshot. The registry's TypeScript AST resolver remains the authoritative next step for final implementation-file resolution, re-export chains, consumer graph and catalog reachability. No local registry run or test suite was performed in this step.

## Recommended next operation

Extend the canonical registry output to include **type-only public exports**, explicit alias/wrapper classifications, taxonomy dispositions and per-specimen import-origin policy. Then generate this matrix from the registry JSON rather than maintaining a second parser or manually curated symbol list. Preserve the current report as a reviewable baseline until generated output can be compared and validated.
