/**
 * Confirmed Primitive Catalog taxonomy (Phases 0–8).
 */
export type StudioCatalogSize = "supreme" | "standard" | "compact" | "mini" | "micro"
export const STUDIO_CATALOG_SIZES: readonly StudioCatalogSize[] = ["supreme", "standard", "compact", "mini", "micro"] as const
export const STUDIO_CATALOG_SIZE_LABELS: Record<StudioCatalogSize, string> = {
  supreme: "60 Supreme", standard: "44 Standard", compact: "28 Compact", mini: "20 Mini", micro: "12 Micro",
}
export type ConfirmedCatalogFamilyId =
  | "representatives" | "text-fields" | "split-text-fields" | "buttons" | "icon-buttons" | "badges"
  | "tags-status" | "choice-toggles" | "counters" | "steppers-sliders" | "dropdowns" | "modules-frames"
  | "accordions-layout" | "calendar" | "compositions" | "overlays-feedback" | "unsorted"
export const CONFIRMED_CATALOG_FAMILY_META: Record<Exclude<ConfirmedCatalogFamilyId, "representatives" | "unsorted">, { title: string; order: number; defaultOpen: boolean }> = {
  "text-fields": { title: "Text Fields", order: 1, defaultOpen: false },
  "split-text-fields": { title: "Split & Icon-Rail Text Fields", order: 2, defaultOpen: false },
  buttons: { title: "Buttons", order: 3, defaultOpen: false },
  "icon-buttons": { title: "Icon Buttons", order: 4, defaultOpen: false },
  badges: { title: "Badges", order: 5, defaultOpen: false },
  "tags-status": { title: "Tags & Status", order: 6, defaultOpen: false },
  "choice-toggles": { title: "Switches / Toggles / Radio / Checkbox", order: 7, defaultOpen: false },
  counters: { title: "Counters", order: 8, defaultOpen: false },
  "steppers-sliders": { title: "Steppers & Sliders", order: 9, defaultOpen: false },
  dropdowns: { title: "Dropdowns", order: 10, defaultOpen: false },
  "modules-frames": { title: "Modules & Frames", order: 11, defaultOpen: false },
  "accordions-layout": { title: "Accordions & Layout", order: 12, defaultOpen: true },
  calendar: { title: "Calendar", order: 13, defaultOpen: false },
  compositions: { title: "Compositions", order: 14, defaultOpen: false },
  "overlays-feedback": { title: "Overlays & Feedback", order: 15, defaultOpen: false },
}
export const CONFIRMED_CATALOG_FAMILY_ORDER: Array<Exclude<ConfirmedCatalogFamilyId, "representatives" | "unsorted">> = (
  Object.entries(CONFIRMED_CATALOG_FAMILY_META) as Array<[Exclude<ConfirmedCatalogFamilyId, "representatives" | "unsorted">, { order: number }]>
).sort((a, b) => a[1].order - b[1].order).map(([id]) => id)

export const CONFIRMED_CATALOG_MODULE_INVENTORY: ReadonlyArray<{ title: string; family: ConfirmedCatalogFamilyId; combined?: boolean }> = [
  // Representatives (rendered once, above the family grid)
  { title: "Direct Imported Primitive Representatives · Standard", family: "representatives" },
  // 1 Text Fields
  { title: "Compatibility Field Exports · Standard", family: "text-fields" },
  { title: "Studio Text Input · Standalone + Simple + Floating + Fixed Label", family: "text-fields" },
  { title: "Studio Text Area · Standalone + Simple + Floating + Fixed Label", family: "text-fields" },
  { title: "Studio Text Box · Supreme + Standard + Compact + Mini + Micro", family: "text-fields" },
  // 2 Split & Icon-Rail Text Fields
  { title: "StudioSideTextCounter · Editable Text + Numeric Stepper · Five Sizes", family: "split-text-fields" },
  { title: "StudioDoubleSideTextCounter · Two Editable Counters in the Double Side Toggle Layout · Five Sizes", family: "choice-toggles" },
  { title: "StudioSideTextCounterIcon · Editable Text + Single Icon Rail · Five Sizes", family: "split-text-fields" },
  { title: "StudioSplitLeftTextInput · Five Sizes", family: "split-text-fields" },
  { title: "StudioSplitRightTextInput · Five Sizes", family: "split-text-fields" },
  // 3 Buttons
  { title: "Button · V1–V7 · Proportional size grid", family: "buttons" },
  { title: "Split Button Family · All Sizes × Left / Right / Double / Two-Line", family: "buttons", combined: true },
  { title: "Split-left Button · Standard + Compact", family: "buttons" },
  { title: "Play/Pause Split-left Button · 44px + 28px", family: "buttons" },
  { title: "Resource Button", family: "buttons" },
  // 4 Icon Buttons
  { title: "Square Icon Button · Standard + Compact", family: "icon-buttons" },
  { title: "Square Icon Button Groups · Five Joined Squares · Standard + Compact", family: "icon-buttons" },
  { title: "Circle Icon Button · 44px + 28px", family: "icon-buttons" },
  // 5 Badges
  { title: "Split-left Badge · Standard + Compact + Micro", family: "badges", combined: true },
  { title: "StudioCloseableBadge · Size System · 44 / 28 / 20 / 16 / 12", family: "badges" },
  // 6 Tags & Status
  { title: "Studio Spectrum + Metric Icons · Semantic Icon System", family: "tags-status" },
  { title: "StudioSpectrumTag · 16px Default + 20px Bracket", family: "tags-status" },
  { title: "StudioTagEditor · Tokenized Actions", family: "tags-status" },
  { title: "Studio Tag Input Editor · Closeable + Spectrum", family: "tags-status" },
  { title: "Status / navigation · LED badge and tab system", family: "tags-status" },
  // 7 Switches / Toggles / Radio / Checkbox
  { title: "Word Toggle · Five Sizes × Four Skins", family: "choice-toggles", combined: true },
  { title: "Vertical Word Toggle · Five Sizes × Four Variants", family: "choice-toggles", combined: true },
  { title: "44px StudioSwitch", family: "choice-toggles" },
  { title: "44px StudioRadio, StudioCheckbox & StudioXCheckbox", family: "choice-toggles" },
  { title: "StudioRadio · All Five Sizes", family: "choice-toggles", combined: true },
  { title: "StudioChoice · Canonical Choice Face · Radio / Check / X", family: "choice-toggles" },
  { title: "Compatibility Control Exports · Standard", family: "choice-toggles" },
  { title: "Arrow Toggle · Five Sizes × Left / Right / Double Rails", family: "choice-toggles", combined: true },
  { title: "Side Toggle · Five Sizes × Left / Right Arrow Orientation", family: "choice-toggles", combined: true },
  { title: "Double Side Toggle · Five Sizes × V1 / V2 × Three Right Faces", family: "choice-toggles", combined: true },
  { title: "Bar Toggle · Five Sizes", family: "choice-toggles", combined: true },
  // 8 Counters
  { title: "Studio Counters · Split Left / Split Right / Double Split · Five Sizes", family: "counters" },
  { title: "StudioLeftWordCounter · Four-State Cycle + Five Sizes", family: "counters" },
  { title: "StudioDoubleSplitWordCounter · Two Chevron Rails + Four-State Word Cycle", family: "counters" },
  { title: "Studio Double Split Side Counters · Split Action Rails + Circular Reset", family: "counters" },
  // 9 Steppers & Sliders
  { title: "Studio Slider · Split Left / Split Right / Double Split · Five Sizes", family: "steppers-sliders" },
  // 10 Dropdowns
  { title: "Dropdown Family · All Sizes × Single / Simple / Split-Left / Multi-Select", family: "dropdowns" },
  { title: "Studio Video Stand-In · 16:9 Placeholder Graphic", family: "dropdowns" },
  { title: "Studio Video Catalog Dropdown · Search + 16:9 Thumbnail Rows", family: "dropdowns" },
  // 11 Modules & Frames
  { title: "Tone Icon Title Information Module · Four Tones", family: "modules-frames" },
  { title: "Studio Daily Oracle Module · Accent Rail Information", family: "modules-frames" },
  { title: "Studio Interactive Checklist · Progress Bar", family: "modules-frames" },
  { title: "Studio Spectrum Surface · Full-Bleed Gradient", family: "modules-frames" },
  { title: "Top Split Module · Left / Right / Double / None", family: "modules-frames" },
  { title: "Upload Frame · Standard + Compact", family: "modules-frames" },
  { title: "InterModule · Standard", family: "modules-frames" },
  { title: "Collapsing Split Module · Standard + Compact", family: "modules-frames" },
  { title: "Multi Section Module", family: "modules-frames" },
  { title: "Collapsing Two-Line Module · Standard", family: "modules-frames" },
  // 12 Accordions & Layout
  { title: "Component Grid · Grid / Cell / Row", family: "accordions-layout" },
  { title: "Split Accordion · Train Motion", family: "accordions-layout" },
  { title: "Snap Accordion · Snap Motion", family: "accordions-layout" },
  { title: "Panel Module", family: "accordions-layout" },
  { title: "Beta Button Design Module", family: "accordions-layout" },
  // 13 Calendar
  { title: "Calendar Event Chips & Multi-day Bars · Mini Representatives", family: "calendar" },
  // 14 Compositions
  { title: "Module Layout Builder · Compose with Confirmed Components", family: "compositions" },
  { title: "Layout Builder · Module + Tool", family: "compositions" },
  { title: "Publishing Card · 5:7 Compound Composition", family: "compositions" },
  { title: "Counter + Side Toggle · Double-Split Composition", family: "compositions" },
  { title: "StudioSplitLeftBadgeSwitch · Standard Badge + Compact Color-Swap Switch", family: "compositions" },
  { title: "Split-left Badge Switch Composition", family: "compositions" },
  { title: "Shared Chevron Stepper Composition · Counter / Arrow / Bar", family: "compositions" },
  { title: "Studio Data Visual Module · Split-Left Header + Controller Grid + Stats Bar", family: "compositions" },
  { title: "Studio Split Switch Row · Rectangular Start / End Rail", family: "compositions" },
  { title: "Studio Settings Panel · Collapsing Split + Switch + Counter + Segments", family: "compositions" },
  { title: "Studio Meter Row · LED Lead + Progress Track", family: "compositions" },
  { title: "Studio Asset Module · Media / Square / Tall / Half Layouts", family: "compositions" },
  { title: "Studio Storyboard Reel · 4×3 Grid Composition", family: "compositions" },
  { title: "Studio Adjustment Sliders · Double-Split Slider Composition", family: "compositions" },
  { title: "Studio SubToolbox Maker · 4×3 Tool Grid Composition", family: "compositions" },
  // 15 Overlays & Feedback
  { title: "Studio Overlays & Feedback · Tooltip, Popover, Modal, Drawer, Alert, Toast", family: "overlays-feedback" },
]

export const CONFIRMED_CATALOG_COMPOSITION_EXPORTS: readonly string[] = [
  "StudioSplitLeftBadgeSwitch", "StudioSplitSwitchRow", "StudioSettingsPanel", "StudioMeterRow", "StudioAssetModule", "StudioStoryboardReel", "StudioAdjustmentSliders", "StudioSubToolboxMaker",
] as const

export const CONFIRMED_CATALOG_REQUIRED_EXPORTS: readonly string[] = [
  "StudioButton", "StudioNumberInput", "StudioInput", "StudioTextInput", "StudioTextArea", "StudioTextBox",
  "Studioarea", "Studiotoggle", "Studioswitch",
  "StudioWordToggle", "StudioVerticalWordToggle", "StudioSwitch", "StudioRadio", "StudioCheckbox", "StudioXCheckbox", "StudioChoice",
  "StudioCounter", "StudioSideTextCounter", "StudioSideTextCounterIcon", "StudioDoubleSideTextCounter",
  "StudioLeftWordCounter", "StudioDoubleSplitSlider", "StudioSlider",
  "StudioArrowToggle", "StudioSideToggle", "StudioDoubleSideToggle", "StudioLabeledDoubleSideToggle", "StudioBarToggle", "StudioBarToggleTooltip", "StudioDoubleSplitWordCounter", "StudioDoubleSplitSideTextCounter", "StudioDoubleSplitSideCounter", "StudioDoubleSplitBarToggle",
  "StudioTwoLineButton", "StudioSplitTwoLineButton", "StudioSquareIconButton",
  "StudioSquareIconButtonGroup", "StudioCircleIconButton", "StudioPlayPauseButton", "StudioSplitLeftButton",
  "StudioDoubleSplitButton", "StudioSplitRightButton", "StudioSplitLeftBadge", "StudioSplitRightBadge", "StudioDoubleSplitBadge",
  "StudioBrainStatusBadge", "StudioBrainStatusIndicator", "StudioSpectrumTag", "StudioCloseableBadge", "StudioTagEditor", "StudioTagEditorBox", "StudioUploadFrame",
  "StudioDropdown", "StudioSplitLeftDropdown", "StudioLegendMultiDropdown", "StudioChevronLeftDropdown", "StudioChevronRightDropdown", "StudioIconChevronDropdown",
  "StudioPanelModule", "StudioBetaButtonDesignModule", "StudioSplitAccordion", "StudioSnapAccordion", "StudioComponentGrid", "StudioComponentGridCell", "StudioComponentGridRow", "StudioLayoutBuilder",
  "StudioInterModule", "StudioTwoLineInterModule", "StudioTopSplitModule", "StudioCollapsingSplitModule", "StudioCollapsingTwoLineModule",
  "StudioMultiSectionModule", "StudioDailyOracleModule", "StudioInteractiveChecklist",
  "StudioSplitIconSection", "StudioSpectrumSurface", "StudioToneIconTitleModule",
  "StudioSplitLeftTextInput", "StudioSplitRightTextInput",
  "StudioPublishingCard", "StudioSplitLeftBadgeSwitch", "StudioLedBadgeTab",
  "StudioSpectrumIcon", "StudioIconBadge", "StudioMetricIcon",
  "StudioVideoCatalogDropdown", "StudioTagInputEditor",
  "StudioDataVisualModule", "StudioTooltip", "StudioPopover", "StudioModal", "StudioDrawer", "StudioAlert", "StudioToastStack", "StudioVideoStandIn", "StudioResourceSplitButton",
  "StudioCalendarEventChip", "StudioCalendarMultiDayBar", "StudioCalendarThumbnailEventChip", "StudioCalendarMediaRail",
  "StudioProgressBar", "StudioSplitSwitchRow", "StudioSettingsPanel", "StudioMeterRow", "StudioAssetModule", "StudioStoryboardReel", "StudioAdjustmentSliders", "StudioSubToolboxMaker",
] as const

/**
 * Public runtime exports that intentionally do not get a catalog specimen.
 * Every other value export from `src/studio-ui/index.ts` must be rendered by the
 * Confirmed Primitive Library (directly or through a composition it composes).
 * `confirmedCatalogCoverage.test.ts` enforces this list against the real barrel.
 */
export const CONFIRMED_CATALOG_NON_SPECIMEN_EXPORTS: Readonly<Record<string, string>> = {
  // Token + palette vocabulary (documented by the Global Defaults module, not a control)
  STUDIO_TOKENS: "token contract, documented in Global Defaults",
  STUDIO_CONTROL_EXCEPTIONS: "content-width exception registry, documented in Global Defaults",
  STUDIO_CONTROL_GEOMETRY_EXCEPTIONS: "scoped geometry exception registry, documented in Global Defaults",
  STUDIO_WIDTH_POLICY: "global width policy, documented in Global Defaults",
  STUDIO_CONTROL_EXCEPTIONS: "content-width exception registry, documented in Global Defaults",
  STUDIO_CONTROL_GEOMETRY_EXCEPTIONS: "scoped geometry exception registry, documented in Global Defaults",
  STUDIO_WIDTH_POLICY: "global width policy, documented in Global Defaults",
  STUDIO_PALETTE: "token contract, documented in Global Defaults",
  STUDIO_COMPONENT_GLOBAL_DEFAULTS: "token contract, documented in Global Defaults",
  STUDIO_COMPONENT_SIZE_DEFAULTS: "token contract, documented in Global Defaults",
  STUDIO_CONTROL_GLOBAL_RULE_EXCEPTIONS: "exception registry, documented in Global Defaults",
  STUDIO_SPECTRUM_COLORS: "palette data used by StudioSpectrumIcon",
  STUDIO_METRIC_ICON_SET: "palette data used by StudioMetricIcon",
  STUDIO_DASHBOARD_MIGRATION_PRIMITIVES: "migration map, not a control",
  STUDIO_LAYOUT_BUILDER_ENTRIES: "registry data used by StudioLayoutBuilder",
  getStudioPaletteColor: "palette helper",
  getStudioToolboxPaletteColors: "palette helper",
  isStudioCapabilityAvailable: "capability predicate",
  useStudioInteractionFocus: "interaction hook consumed by primitives",
  useStudioToasts: "state hook consumed by StudioToastStack",
  // Catalog chrome
  ConfirmedFamilyModule: "catalog chrome",
  ConfirmedPrimitiveModule: "catalog chrome",
  ConfirmedDefaultsModule: "catalog chrome",
  // Toolbox-owned shell wrappers (domain boundary: Toolbox, not Studio Controls)
  PrimaryButton: "Toolbox shell primitive",
  SubToolboxButton: "Toolbox shell primitive",
  SubToolboxActions: "Toolbox shell layout",
  SubToolboxGrid: "Toolbox shell layout",
  SubToolboxMetrics: "Toolbox shell layout",
  SubToolboxScroll: "Toolbox shell layout",
  SubToolboxSection: "Toolbox shell layout",
  SubToolboxSplit: "Toolbox shell layout",
  SubToolboxStack: "Toolbox shell layout",
  SubToolboxKpiCard: "Toolbox shell composition",
  SubToolboxSplitDropdown: "Toolbox shell composition",
}

export const isAllowedCombinedModuleTitle = (title: string): boolean =>
  /^(?:Switches, Radios & Checkboxes|Word Toggles ·|Arrow \/ Side \/ Double Side \/ Bar Toggles|Arrow Toggle ·|Side Toggle ·|Double Side Toggle ·|Bar Toggle ·|StudioRadio ·|Split Button Family ·|Split-left Badge ·)/.test(title)

type Matcher = { family: ConfirmedCatalogFamilyId; title?: RegExp; componentNames?: string[] }
const CLASSIFIERS: Matcher[] = [
  { family: "representatives", title: /Direct Imported Primitive Representatives|Primitive Representatives · Standard/ },
  { family: "choice-toggles", title: /44px StudioSwitch|44px StudioRadio|Switches, Radios & Checkboxes|Word Toggles?|Arrow \/ Side \/ Double Side \/ Bar Toggles|Arrow Toggle|Side Toggle|Double Side Toggle|Bar Toggle|StudioSwitch|StudioRadio|StudioCheckbox|StudioXCheckbox|StudioWordToggle|StudioVerticalWordToggle|StudioArrowToggle|StudioSideToggle|StudioDoubleSideToggle|StudioBarToggle|StudioChoice|Compatibility Control Exports/, componentNames: ["CanonicalControlFamilies", "CanonicalWordToggleFamily", "ConfirmedStudioValueToggleFamily"] },
  { family: "split-text-fields", title: /StudioSideTextCounterIcon|Icon Rail Text Inputs|Icon Button Rail Text Inputs|SplitLeftTextInput|SplitRightTextInput|SplitLeftInput|SearchInput|SideTextCounter/, componentNames: ["ConfirmedStudioSideTextCounterFamily", "ConfirmedStudioSideTextCounterIconFamily", "ConfirmedStudioSplitLeftTextInputFamily", "ConfirmedStudioSplitRightTextInputFamily"] },
  { family: "text-fields", title: /Studio Text Input|Studio Text Area|Studio Text Box|StudioTextInput|StudioTextArea|StudioTextBox|UsernameInput|NumberInput|Compatibility Field Exports/ },
  { family: "icon-buttons", title: /Square Icon Button|Circle Icon Button|Icon Button ·/ },
  { family: "badges", title: /Split-left Badge|Split-right Badge|Double-split Badge|StudioSplitLeftBadge|StudioSplitRightBadge|StudioDoubleSplitBadge|Closeable Badge|StudioCloseableBadge|StudioEditableCloseableBadge/, componentNames: ["CanonicalSplitBadgeFamily"] },
  { family: "tags-status", title: /SpectrumTag|TagEditor|Tag Editor|Tag Input Editor|Spectrum Tags|Ranked Metadata Tag|Brain Status|StudioBrainStatusBadge|StudioBrainStatusIndicator|StudioLedBadgeTab|Status \/ navigation|LED|StudioSpectrumIcon|StudioIconBadge|StudioMetricIcon|Spectrum \+ Metric Icons|Metric Icons|Semantic Icon/ },
  { family: "counters", title: /Studio Counters|StudioCounter|StudioLeftWordCounter|StudioDoubleSplitWordCounter|DoubleSplitWordCounter|Double Split Word|Double Split Side Counter|Double Split Bar Toggle|Side Counter|Left Word Counter/, componentNames: ["ConfirmedStudioCounterFamily", "ConfirmedStudioLeftWordCounterFamily", "ConfirmedStudioDoubleSplitSideCounterFamily", "ConfirmedStudioDoubleSplitWordCounterFamily"] },
  { family: "steppers-sliders", title: /StudioSlider|StudioDoubleSplitSlider|Double Split Slider|Slider/, componentNames: ["ConfirmedStudioSliderFamily"] },
  { family: "dropdowns", title: /Dropdown/, componentNames: ["ConfirmedStudioDropdownFamily"] },
  { family: "buttons", title: /Button ·|Resource Button|Two-Line Button|Split-left Button|Split Button Family|Play\/Pause|StudioSplitLeftButton|StudioDoubleSplitButton|StudioSplitRightButton|StudioTwoLineButton|StudioSplitTwoLineButton/, componentNames: ["ConfirmedStudioButtonFamily", "ConfirmedStudioSplitButtonFamily"] },
  { family: "modules-frames", title: /Top Split Module|Collapsing|InterModule|Upload Frame|StudioUploadFrame|Two-Line InterModule|Collapsing Two-Line|Icon Title|StudioToneIconTitleModule|Daily Oracle|Interactive Checklist|Spectrum Surface|Multi Section Module|StudioMultiSectionModule/ },
  { family: "accordions-layout", title: /Split Accordion|Snap Accordion|Panel Module|StudioPanelModule|Component Grid|Beta Button Design|StudioBetaButtonDesignModule/ },
  { family: "calendar", title: /Calendar Event|Multi-day|Thumbnail Event|Media Rail|StudioCalendar/ },
  { family: "overlays-feedback", title: /Overlays & Feedback/ },
  { family: "dropdowns", title: /Video Stand-In/ },
  { family: "compositions", title: /Publishing Card|Layout Builder|Data Visual Module|Counter \+ Side Toggle|StudioSplitLeftBadgeSwitch|Split-left Badge Switch Composition|Shared Chevron Stepper|Vault Compositions|Studio Split Switch Row|Studio Settings Panel|Studio Meter Row|Studio Asset Module|Studio Storyboard Reel|Studio Adjustment Sliders|Studio SubToolbox Maker/ },
]

export const classifyConfirmedCatalogTitle = (title: string, componentName = ""): ConfirmedCatalogFamilyId => {
  for (const rule of CLASSIFIERS) {
    if (rule.componentNames?.length && componentName && rule.componentNames.includes(componentName)) return rule.family
    if (rule.title && rule.title.test(title)) return rule.family
  }
  return "unsorted"
}

export const classifyConfirmedCatalogItem = (node: unknown): ConfirmedCatalogFamilyId => {
  if (!node || typeof node !== "object" || !("props" in node)) return "unsorted"
  const element = node as { props?: { title?: unknown }; type?: { displayName?: string; name?: string } | string | number }
  const title = typeof element.props?.title === "string" ? element.props.title : ""
  const type = element.type
  const componentName = typeof type === "function" ? (type as { displayName?: string; name?: string }).displayName || (type as { name?: string }).name || "" : ""
  return classifyConfirmedCatalogTitle(title, componentName)
}

export type ConfirmedCatalogFamilyName = "Text Fields" | "Buttons & Badges" | "Dropdowns" | "Controls" | "Modules & Frames" | "Compositions" | "Unsorted"
export const familyIdToDisplayName = (id: ConfirmedCatalogFamilyId): string => {
  if (id === "representatives") return "Representatives"
  if (id === "unsorted") return "Unsorted"
  return CONFIRMED_CATALOG_FAMILY_META[id].title
}
