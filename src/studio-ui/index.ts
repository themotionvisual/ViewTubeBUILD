import "../styles/toolbox-entry.css"
import "../styles/studio-control-entry.css"
import "../styles/studio-led-badge-tab.css"
import "./interactions/studioChevronPop"

export { STUDIO_TOKENS } from "./tokens"
export type { StudioControlSize, StudioHierarchyLevel } from "./tokens"
export { StudioSliderInput, resolveStudioSliderInputValue } from "./primitives/StudioSliderInput"
export type { StudioSliderInputProps, StudioSliderInputBounds } from "./primitives/StudioSliderInput"
export { STUDIO_PALETTE, getStudioPaletteColor, getStudioToolboxPaletteColors } from "./palette"
export type { StudioConnectionState, StudioDataState, StudioStateSnapshot } from "./states"
export { isStudioCapabilityAvailable } from "./states"
export {
  PrimaryButton,
  SubToolboxButton,
} from "../components/subtoolbox/SubToolboxPrimitives"
export type { PrimaryButtonProps, SubToolboxButtonProps } from "../components/subtoolbox/SubToolboxPrimitives"
export {
  STUDIO_COMPONENT_GLOBAL_DEFAULTS,
  STUDIO_COMPONENT_SIZE_DEFAULTS,
  StudioButton,
  StudioNumberInput,
  StudioSplitLeftDropdown,
  StudioBrainStatusIndicator,
  StudioDoubleSplitSlider,
  StudioDoubleSplitSideTextCounter,
  StudioDoubleSplitSideCounter,
  StudioSlider,
  StudioTwoLineButton,
  StudioSplitTwoLineButton,
  StudioTextInput,
  StudioTextArea,
  StudioTextBox,
  Studiotoggle,
  Studioswitch,
  StudioChoice,
  StudioLegendMultiDropdown,
  StudioCounter,
  StudioSideTextCounter,
  StudioSideTextCounterIcon,
  StudioSplitLeftTextInput,
  StudioSplitRightTextInput,
  StudioLeftWordCounter,
  StudioSplitLeftButton,
  StudioSplitIconSection,
  StudioDoubleSplitButton,
  StudioSplitRightButton,
  StudioSplitLeftBadge,
  StudioSplitRightBadge,
  StudioDoubleSplitBadge,
  StudioSquareIconButton,
  StudioSquareIconButtonGroup,
  StudioTopSplitModule,
  StudioCollapsingSplitModule,
  StudioCollapsingTwoLineModule,
  StudioCircleIconButton,
  StudioPlayPauseButton,
  StudioSwitch,
  StudioWordToggle,
  StudioRadio,
  StudioCheckbox,
  StudioXCheckbox,
  StudioUploadFrame,
  StudioBrainStatusBadge,
  StudioSpectrumTag,
  StudioCloseableBadge,
  StudioEditableCloseableBadge,
  StudioTagEditor,
  StudioVerticalWordToggle,
} from "./primitives/StudioControls"
export type {
  StudioButtonProps,
  StudioButtonVariant,
  StudioTwoLineButtonProps,
  StudioSplitTwoLineButtonProps,
  StudioLegendMultiDropdownProps,
  StudioLegendMultiDropdownOption,
  StudioCounterProps,
  StudioDoubleSplitSideTextCounterProps,
  StudioDoubleSplitSideCounterProps,
  StudioSideTextCounterProps,
  StudioSideTextCounterIconProps,
  StudioSplitTextInputProps,
  StudioSplitTextInputLayout,
  StudioLeftWordCounterProps,
  StudioSliderProps,
  StudioLeftWord,
  StudioLeftWordVariant,
  StudioControlTone,
  StudioSplitLeftButtonProps,
  StudioSplitIconSectionProps,
  StudioDoubleSplitButtonProps,
  StudioSplitRightButtonProps,
  StudioSplitLeftBadgeProps,
  StudioSplitRightBadgeProps,
  StudioDoubleSplitBadgeProps,
  StudioSquareIconButtonProps,
  StudioSquareIconButtonGroupProps,
  StudioSquareIconButtonGroupSize,
  StudioTopSplitModuleProps,
  StudioCollapsingSplitModuleProps,
  StudioCollapsingTwoLineModuleProps,
  StudioTopSplitModuleSplit,
  StudioTopSplitModuleSize,
  StudioCircleIconButtonProps,
  StudioPlayPauseButtonProps,
  StudioSquareIconButtonVariant,
  StudioSquareIconButtonEffect,
  StudioControlSkin,
  StudioControlButtonProps,
  StudioChoiceKind,
  StudioChoiceProps,
  StudioWordToggleProps,
  StudioTextInputProps,
  StudioTextAreaProps,
  StudioTextBoxProps,
  StudioTextBoxSize,
  StudioUploadFrameProps,
  StudioBrainStatusBadgeProps,
  StudioBrainStatusBadgeTone,
  StudioBrainStatusAppearance,
  StudioBrainStatusBadgeSize,
  StudioSpectrumTagProps,
  SpectrumTagSize,
  StudioCloseableBadgeProps,
  StudioEditableCloseableBadgeProps,
  StudioTagEditorProps,
} from "./primitives/StudioControls"
export { StudioArrowToggle, StudioSideToggle, StudioDoubleSideToggle, StudioDoubleSideTextCounter, StudioBarToggle, StudioDoubleSplitBarToggle, StudioDoubleSplitWordCounter } from "./primitives/StudioValueToggles";
export { StudioPanelModule } from "./primitives/StudioPanelModule";
export { StudioBetaButtonDesignModule } from "./primitives/StudioBetaButtonDesignModule";
export type { StudioBetaButtonDesignModuleProps } from "./primitives/StudioBetaButtonDesignModule";
export type { StudioPanelModuleProps, StudioPanelModuleItem } from "./primitives/StudioPanelModule";
export type { StudioArrowToggleProps, StudioSideToggleProps, StudioDoubleSideToggleProps, StudioDoubleSideTextCounterProps, StudioDoubleSideTextCounterSide, StudioBarToggleProps, StudioDoubleSplitBarToggleProps, StudioDoubleSplitWordCounterProps, StudioToggleAppearance } from "./primitives/StudioValueToggles";
export { StudioLabeledDoubleSideToggle } from "./primitives/StudioLabeledDoubleSideToggle";
export type { StudioLabeledDoubleSideToggleProps, StudioLabeledDoubleSideToggleSide } from "./primitives/StudioLabeledDoubleSideToggle";
export { StudioBarToggleTooltip } from "./primitives/StudioBarToggleTooltip";
export type { StudioBarToggleTooltipProps } from "./primitives/StudioBarToggleTooltip";
export { StudioTagEditorBox } from "./primitives/StudioTagEditorBox";
export type { StudioTagEditorBoxProps } from "./primitives/StudioTagEditorBox";
export { StudioSplitLeftSpectrumTag } from "./primitives/StudioSplitLeftSpectrumTag";
export type { StudioSplitLeftSpectrumTagProps, StudioSplitLeftSpectrumTagSize } from "./primitives/StudioSplitLeftSpectrumTag";
export { StudioComponentGrid, StudioComponentGridCell, StudioComponentGridRow } from "./primitives/StudioComponentGrid"
export { StudioVideoCatalogDropdown, StudioVideoStandIn } from "./primitives/StudioVideoCatalogDropdown"
export type { StudioVideoCatalogDropdownProps, StudioVideoOption } from "./primitives/StudioVideoCatalogDropdown"
export { StudioLayoutBuilder, STUDIO_LAYOUT_BUILDER_ENTRIES } from "./primitives/StudioLayoutBuilder"
export {
  StudioSpectrumIcon,
  StudioIconBadge,
  StudioMetricIcon,
  STUDIO_SPECTRUM_COLORS,
  STUDIO_METRIC_ICON_SET,
  STUDIO_DASHBOARD_MIGRATION_PRIMITIVES,
} from "./primitives/StudioDashboardPrimitives"
export type {
  StudioSpectrumName,
  StudioMetricKey,
  StudioSpectrumIconProps,
  StudioIconBadgeProps,
  StudioMetricIconProps,
} from "./primitives/StudioDashboardPrimitives";
export type { StudioLayoutBuilderProps, StudioLayoutBuilderEntry, StudioLayoutBuilderWidth } from "./primitives/StudioLayoutBuilder";
export type { StudioComponentGridProps, StudioComponentGridCellProps, StudioGridSize, StudioGridCorners } from "./primitives/StudioComponentGrid";

export { StudioDropdown } from "./primitives/StudioDropdown"
export type { StudioDropdownOption, StudioDropdownProps } from "./primitives/StudioDropdown"
export { StudioChevronLeftDropdown, StudioChevronRightDropdown, StudioIconChevronDropdown } from "./primitives/StudioChevronDropdowns"
export type { StudioChevronDropdownOption, StudioChevronDropdownProps, StudioIconChevronDropdownProps } from "./primitives/StudioChevronDropdowns"
export {
  SubToolboxKpiCard,
  SubToolboxSplitDropdown,
} from "../components/subtoolbox/SubToolboxSplitPrimitives"
export type {
  SubToolboxKpiCardProps,
  SubToolboxSplitDropdownOption,
  SubToolboxSplitDropdownProps,
} from "../components/subtoolbox/SubToolboxSplitPrimitives"
export {
  SubToolboxActions,
  SubToolboxGrid,
  SubToolboxMetrics,
  SubToolboxScroll,
  SubToolboxSection,
  SubToolboxSplit,
  SubToolboxStack,
} from "./layouts"

export { StudioSplitAccordion } from "./primitives/StudioSplitAccordion"
export type { StudioSplitAccordionItem, StudioSplitAccordionProps, StudioSplitAccordionLayout, StudioSplitAccordionSize } from "./primitives/StudioSplitAccordion"
export { StudioSnapAccordion } from "./primitives/StudioSnapAccordion"
export type {
  StudioSnapAccordionProps,
  StudioSnapAccordionItem,
  StudioSnapAccordionSize,
  StudioSnapAccordionVariant,
  StudioSnapAccordionMotion,
  StudioSnapAccordionArrows,
  StudioSnapAccordionBorder,
} from "./primitives/StudioSnapAccordion"

export { StudioPublishingCard } from "./compositions/StudioPublishingCard"
export { StudioSplitLeftBadgeSwitch } from "./compositions/StudioSplitLeftBadgeSwitch"
export type { StudioSplitLeftBadgeSwitchProps } from "./compositions/StudioSplitLeftBadgeSwitch"
export type { StudioPublishingCardProps, StudioPublishingCardMetadata, StudioPublishingCardOption, StudioPublishingCardSize } from "./compositions/StudioPublishingCard"

export { ConfirmedFamilyModule, ConfirmedPrimitiveModule, ConfirmedDefaultsModule } from "../components/studio-hub/ConfirmedCatalogModules"
export type { ConfirmedModuleProps } from "../components/studio-hub/ConfirmedCatalogModules"


export { StudioInterModule, StudioTwoLineInterModule } from "./primitives/StudioInterModule"
export type { StudioInterModuleProps, StudioInterModuleSize } from "./primitives/StudioInterModule"


export { StudioLedBadgeTab } from "./primitives/StudioLedBadgeTab"
export type { StudioLedBadgeTabProps, StudioLedBadgeTabMode, StudioLedAnimation, StudioLedAlert, StudioLedTone } from "./primitives/StudioLedBadgeTab"



export { StudioCalendarEventChip, StudioCalendarMultiDayBar, StudioCalendarThumbnailEventChip, StudioCalendarMediaRail } from "./primitives/StudioCalendarPrimitives"
export type { StudioCalendarEventKind, StudioCalendarMiniSegment, StudioCalendarEventChipProps, StudioCalendarMultiDayBarProps, StudioCalendarThumbnailEventChipProps, StudioCalendarMediaRailProps } from "./primitives/StudioCalendarPrimitives"

export { StudioResourceSplitButton } from "./primitives/StudioResourceSplitButton"
export type { StudioResourceSplitButtonProps } from "./primitives/StudioResourceSplitButton"

// New redesigned modules (Daily Oracle, Interactive Checklist, Spectrum Surface)
export { StudioDailyOracleModule } from "./primitives/StudioDailyOracleModule"
export type { StudioDailyOracleModuleProps } from "./primitives/StudioDailyOracleModule"

export { StudioInteractiveChecklist } from "./primitives/StudioInteractiveChecklist"
export { StudioResourceChecklist } from "./primitives/StudioResourceChecklist"
export type { StudioResourceChecklistProps, StudioResourceChecklistItem } from "./primitives/StudioResourceChecklist"
export type {
  StudioInteractiveChecklistProps,
  StudioChecklistItem,
  StudioChecklistBadgeTone,
} from "./primitives/StudioInteractiveChecklist"

export { StudioSpectrumSurface } from "./primitives/StudioSpectrumSurface"
export type { StudioSpectrumSurfaceProps } from "./primitives/StudioSpectrumSurface"

// Tone-based IconTitle (catalog specimens). Spectrum-driven IconTitle remains
// exported above from StudioDashboardPrimitives.
export { StudioIconTitleModule as StudioToneIconTitleModule } from "./primitives/StudioIconTitleModule"
export type { StudioIconTitleTone } from "./primitives/StudioIconTitleModule"
export { StudioMultiSectionModule } from "./primitives/StudioMultiSectionModule"
export type {
  StudioMultiSectionModuleProps,
  StudioMultiSectionModuleItem,
  StudioMultiSectionModuleSize,
} from "./primitives/StudioMultiSectionModule"
export { StudioTooltip, StudioPopover, StudioModal, StudioDrawer, StudioAlert, StudioToastStack, useStudioToasts } from "./primitives/StudioOverlays"
export type { StudioTone, StudioTooltipProps, StudioPopoverProps, StudioAlertProps, StudioToastItem, StudioToastStackProps } from "./primitives/StudioOverlays"
export { StudioTagInputEditor } from "./primitives/StudioTagInputEditor"
export type { StudioTagInputEditorProps, StudioTagInputEditorVariant } from "./primitives/StudioTagInputEditor"

export { StudioDataVisualModule } from "./primitives/StudioDataVisualModule";
export type { StudioDataVisualModuleProps, StudioDataVisualStat, StudioDataVisualControllerRow } from "./primitives/StudioDataVisualModule";

// Four coordinated segmented-control primitives (single/multi × standard/split-left).
export { StudioSegmentedButton, StudioSegmentedMultiSelect, StudioSplitLeftSegmentedButton, StudioSplitLeftSegmentedMultiSelect } from "./primitives/StudioSegmentedControls"
export type { StudioSegmentedOption, StudioSegmentedButtonProps, StudioSegmentedMultiSelectProps } from "./primitives/StudioSegmentedControls"

export { StudioSegmentedIconButtonGroup } from "./primitives/StudioSegmentedIconButtonGroup"
export type { StudioSegmentedIconButtonGroupProps, StudioSegmentedIconOption } from "./primitives/StudioSegmentedIconButtonGroup"


export { StudioScriptAssemblyModule } from "./primitives/StudioScriptAssemblyModule"
export type { StudioScriptAssemblyModuleProps, StudioScriptChapter, StudioScriptChapterTone, StudioScriptAssemblyModuleSize } from "./primitives/StudioScriptAssemblyModule"

export { StudioSplitSwitchRow } from "./compositions/StudioSplitSwitchRow"
export type { StudioSplitSwitchRowProps } from "./compositions/StudioSplitSwitchRow"
export { StudioMeterRow } from "./compositions/StudioMeterRow"
export type { StudioMeterRowProps } from "./compositions/StudioMeterRow"
export { StudioProgressBar } from "./primitives/StudioProgressBar"
export type { StudioProgressBarProps } from "./primitives/StudioProgressBar"
export { StudioSettingsPanel } from "./compositions/StudioSettingsPanel"
export type { StudioSettingsPanelProps } from "./compositions/StudioSettingsPanel"
export { StudioAssetModule } from "./compositions/StudioAssetModule"
export type { StudioAssetModuleProps, StudioAssetModuleKind, StudioAssetModuleLayout } from "./compositions/StudioAssetModule"
export { StudioStoryboardReel } from "./compositions/StudioStoryboardReel"
export type { StudioStoryboardReelProps, StudioStoryboardShot } from "./compositions/StudioStoryboardReel"
export { StudioAdjustmentSliders } from "./compositions/StudioAdjustmentSliders"
export type { StudioAdjustmentSlidersProps } from "./compositions/StudioAdjustmentSliders"
export { StudioSubToolboxMaker } from "./compositions/StudioSubToolboxMaker"
export type { StudioSubToolboxMakerProps } from "./compositions/StudioSubToolboxMaker"
