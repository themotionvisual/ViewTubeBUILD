import React from "react"
import { StudioPublishingCard } from "../../studio-ui/compositions/StudioPublishingCard"
import { StudioSplitLeftTextInput, StudioSplitRightTextInput, StudioResourceSplitButton, StudioSegmentedButton, StudioSegmentedMultiSelect, StudioSplitLeftSegmentedButton, StudioSplitLeftSegmentedMultiSelect, StudioSegmentedIconButtonGroup } from "../../studio-ui"
import { Check, Home, Info, Search, Settings2, Sparkles } from "lucide-react"
import { StudioSnapAccordionCatalogSpecimens } from "./StudioSnapAccordionCatalogSpecimens"
import { StudioSplitAccordionCatalogSpecimens } from "./StudioSplitAccordionCatalogSpecimens"
import { ConfirmedSwitchVariantRows } from "./ConfirmedSwitchVariantRows"
import { ConfirmedChoiceVariantRows, CONFIRMED_CHOICE_COLOURING_SETTINGS } from "./ConfirmedChoiceVariantRows"
import ConfirmedSpecimenGrid from "./ConfirmedSpecimenGrid"
import { StudioConfirmedModuleLayoutBuilder } from "./StudioConfirmedModuleLayoutBuilder"
import { StudioDailyOracleModule, StudioInteractiveChecklist, StudioSpectrumSurface, StudioSplitIconSection, StudioToneIconTitleModule } from "../../studio-ui"
import { StudioComponentGrid, StudioComponentGridCell, StudioComponentGridRow } from "../../studio-ui/primitives/StudioComponentGrid"
import {
  STUDIO_COMPONENT_GLOBAL_DEFAULTS,
  STUDIO_COMPONENT_SIZE_DEFAULTS,
  StudioButton,
  StudioInput,
  Studioarea,
  Studiotoggle,
  Studioswitch,
  StudioTwoLineButton,
  StudioSplitTwoLineButton,
  StudioSplitRightButton,
  StudioCollapsingTwoLineModule,
  StudioRadio,
  StudioCheckbox,
  StudioXCheckbox,
  StudioLegendMultiDropdown,
  StudioCounter,
  StudioSlider,
  StudioDoubleSplitSlider,
  StudioDoubleSplitSideTextCounter,
  StudioDoubleSplitSideCounter,
  StudioChoice,
  StudioSideTextCounter,
  StudioSideTextCounterIcon,
  StudioLeftWordCounter,
  StudioSplitLeftButton,
  StudioDoubleSplitButton,
  StudioSplitLeftBadge,
  StudioSplitRightBadge,
  StudioDoubleSplitBadge,
  StudioSquareIconButton,
  StudioSquareIconButtonGroup,
  StudioTopSplitModule,
  StudioCollapsingSplitModule,
  StudioPlayPauseButton,
  StudioCircleIconButton,
  StudioSwitch,
  StudioTextArea,
  StudioTextBox,
  StudioTextInput,
  StudioNumberInput,
  StudioWordToggle,
  StudioVerticalWordToggle,
  StudioSpectrumTag,
  StudioCloseableBadge,
  StudioEditableCloseableBadge,
  StudioBrainStatusBadge,
  StudioBrainStatusIndicator,
  StudioTagEditor,
  StudioSplitLeftDropdown,
  StudioUploadFrame,
  STUDIO_CONTROL_GLOBAL_RULE_EXCEPTIONS,
} from "../../studio-ui/primitives/StudioControls"
import {
  StudioArrowToggle,
  StudioSideToggle,
  StudioDoubleSideToggle,
  StudioBarToggle,
} from "../../studio-ui/primitives/StudioValueToggles"
import { StudioPanelModule } from "../../studio-ui/primitives/StudioPanelModule"
import { StudioBetaButtonDesignModule } from "../../studio-ui/primitives/StudioBetaButtonDesignModule"
import { StudioDoubleSplitBarToggle, StudioDoubleSplitWordCounter, StudioDoubleSideTextCounter } from "../../studio-ui/primitives/StudioValueToggles"
import { StudioLabeledDoubleSideToggle } from "../../studio-ui/primitives/StudioLabeledDoubleSideToggle"
import { StudioBarToggleTooltip } from "../../studio-ui/primitives/StudioBarToggleTooltip"
import { StudioCounterSideToggleDesign } from "./StudioCounterSideToggleDesign"
import { StudioTagEditorBox } from "../../studio-ui/primitives/StudioTagEditorBox"
import { StudioSplitAccordion } from "../../studio-ui/primitives/StudioSplitAccordion"
import { StudioCalendarEventChip, StudioCalendarMultiDayBar, StudioCalendarThumbnailEventChip, StudioCalendarMediaRail } from "../../studio-ui/primitives/StudioCalendarPrimitives"
import { StudioDropdown } from "../../studio-ui/primitives/StudioDropdown"
import { StudioInterModule, StudioTwoLineInterModule } from "../../studio-ui/primitives/StudioInterModule"
import { StudioVideoCatalogDropdown } from "../../studio-ui/primitives/StudioVideoCatalogDropdown"
import { StudioChevronLeftDropdown, StudioChevronRightDropdown, StudioIconChevronDropdown } from "../../studio-ui/primitives/StudioChevronDropdowns"
import { StudioTagInputEditor } from "../../studio-ui/primitives/StudioTagInputEditor"
import { ConfirmedNewDesignSpecimens } from "./StudioConfirmedNewDesignSpecimens"
import { StudioChevronStepperComposition } from "./StudioChevronStepperComposition"
import { StudioSplitLeftBadgeSwitchComposition } from "./StudioSplitLeftBadgeSwitchComposition"
import { StudioSplitLeftBadgeSwitch } from "../../studio-ui/compositions/StudioSplitLeftBadgeSwitch"
import { StudioDataVisualModule } from "../../studio-ui/primitives/StudioDataVisualModule"
import { StudioTooltip, StudioPopover, StudioModal, StudioDrawer, StudioAlert, StudioToastStack, useStudioToasts } from "../../studio-ui/primitives/StudioOverlays"
import { StudioVideoStandIn } from "../../studio-ui/primitives/StudioVideoCatalogDropdown"
import { StudioLayoutBuilder } from "../../studio-ui/primitives/StudioLayoutBuilder"
import { StudioMultiSectionModule } from "../../studio-ui/primitives/StudioMultiSectionModule"
import { StudioMultiSectionModuleCatalogSpecimen } from "./StudioMultiSectionModuleCatalogSpecimen"
import { StudioLedBadgeTab } from "../../studio-ui/primitives/StudioLedBadgeTab"
import {
  StudioSpectrumIcon,
  StudioIconBadge,
  StudioMetricIcon,
  STUDIO_METRIC_ICON_SET,
} from "../../studio-ui/primitives/StudioDashboardPrimitives"
import "./studio-hub-primitive-catalogs.css"
import "../../styles/studio-confirmed-catalog-modules.css"
import { ConfirmedFamilyModule } from "./ConfirmedCatalogModules"
import {
  classifyConfirmedCatalogItem,
  CONFIRMED_CATALOG_FAMILY_ORDER,
  CONFIRMED_CATALOG_FAMILY_META,
  isAllowedCombinedModuleTitle,
  type ConfirmedCatalogFamilyId,
} from "./confirmedCatalogTaxonomy"
import {
  ConfirmedCatalogChrome,
  ConfirmedCatalogSizeProvider,
} from "./ConfirmedCatalogChrome"

export {
  classifyConfirmedCatalogItem,
  CONFIRMED_CATALOG_FAMILY_ORDER,
  CONFIRMED_CATALOG_FAMILY_META,
  CONFIRMED_CATALOG_MODULE_INVENTORY,
  CONFIRMED_CATALOG_REQUIRED_EXPORTS,
  isAllowedCombinedModuleTitle,
  classifyConfirmedCatalogTitle,
  familyIdToDisplayName,
  type ConfirmedCatalogFamilyId,
  type ConfirmedCatalogFamilyName,
  type StudioCatalogSize,
} from "./confirmedCatalogTaxonomy"

const CHEVRON_DROPDOWN_OPTIONS = [
  { value: "a", label: "OPTION A" },
  { value: "b", label: "OPTION B" },
  { value: "c", label: "OPTION C" },
  { value: "d", label: "OPTION D" },
  { value: "e", label: "OPTION E" },
  { value: "f", label: "OPTION F" },
  { value: "g", label: "OPTION G" },
  { value: "h", label: "OPTION H" },
  { value: "i", label: "OPTION I" },
  { value: "j", label: "OPTION J" },
  { value: "k", label: "OPTION K" },
] as const

/** Representative catalog records for StudioVideoCatalogDropdown; null thumbnails render the built-in 16:9 stand-in graphic. */
const CATALOG_DROPDOWN_VIDEOS = [
  { id: "catalog-1", title: "Building a Better Creator Workflow", thumbnailUrl: null, viewCount: "184K", format: "long", publishedAt: "12 FEB 2026" },
  { id: "catalog-2", title: "The Complete Beginner's Guide to Growing a YouTube Channel From Zero to Ten Thousand Subscribers in Ninety Days", thumbnailUrl: null, viewCount: "1.2M", format: "long", publishedAt: "04 JAN 2026" },
  { id: "catalog-3", title: "Studio Setup Tour", thumbnailUrl: null, viewCount: "96K", format: "short", publishedAt: "28 NOV 2025" },
  { id: "catalog-4", title: "Editing Mistakes Everyone Makes", thumbnailUrl: null, viewCount: "412K", format: "long", publishedAt: "17 OCT 2025" },
  { id: "catalog-5", title: "Austerlitz: The Art of the Decisive Battle", thumbnailUrl: null, duration: "18:42", status: "FEATURED", metadata: "HISTORY · LONG FORM", viewCount: "286K", format: "long", publishedAt: "02 SEP 2025" },
  { id: "catalog-6", title: "Grande Armée: Inside the Imperial Guard", thumbnailUrl: null, duration: "24:16", status: "NEW", metadata: "MILITARY HISTORY", viewCount: "193K", format: "long", publishedAt: "14 AUG 2025" },
  { id: "catalog-7", title: "Napoleonic Cavalry in 60 Seconds", thumbnailUrl: null, duration: "00:58", status: "SHORT", metadata: "SHORTS · CAVALRY", viewCount: "1.8M", format: "short", publishedAt: "30 JUL 2025" },
  { id: "catalog-8", title: "The Marshal System Explained", thumbnailUrl: null, duration: "12:08", status: "POPULAR", metadata: "HISTORY · EXPLAINER", viewCount: "521K", format: "long", publishedAt: "11 JUN 2025" },
  { id: "catalog-9", title: "From Boulogne to the Danube", thumbnailUrl: null, duration: "16:35", status: "SERIES", metadata: "CAMPAIGN HISTORY", viewCount: "347K", format: "long", publishedAt: "22 MAY 2025" },
  { id: "catalog-10", title: "The Hussars: Speed and Shock", thumbnailUrl: null, duration: "09:47", status: "EDITOR'S PICK", metadata: "MILITARY AESTHETICS", viewCount: "418K", format: "long", publishedAt: "03 APR 2025" },
  { id: "catalog-11", title: "Uniform Details: The Imperial Blue", thumbnailUrl: null, duration: "00:44", status: "SHORT", metadata: "SHORTS · UNIFORMS", viewCount: "902K", format: "short", publishedAt: "19 MAR 2025" },
  { id: "catalog-12", title: "The Road to Wagram: Campaign Overview", thumbnailUrl: null, duration: "18:42", status: "FEATURED", metadata: "CAMPAIGN HISTORY", viewCount: "264K", format: "long", publishedAt: "07 FEB 2025" },
] as const

type Size = "44px" | "28px"

const sizeClass = (size: Size) => size === "44px" ? "is-large" : "is-compact"

const formatDefaultValue = (value: unknown): string => {
  if (value === null) return "none"
  if (Array.isArray(value)) return value.map(formatDefaultValue).join(", ")
  if (typeof value === "object") return Object.entries(value as Record<string, unknown>).map(([key, nested]) => `${key}: ${formatDefaultValue(nested)}`).join("; ")
  return String(value)
}

const CANONICAL_SKINS = [{ skin: "solid" as const, label: "V1 · PRIMARY / SECONDARY" }, { skin: "color-swap" as const, label: "V2 · PRIMARY ↔ SECONDARY" }, { skin: "white-indicator" as const, label: "V3 · WHITE INDICATOR" }, { skin: "black-indicator" as const, label: "V4 · BLACK INDICATOR" }]
const CHOICE_SKINS = CANONICAL_SKINS
const WORD_TOGGLE_SKINS = CANONICAL_SKINS
const VERTICAL_WORD_TOGGLE_VARIANTS = [
  { variant: "primary-secondary" as const, label: "PRIMARY / SECONDARY" },
  { variant: "black-fill" as const, label: "BLACK FILL" },
  { variant: "primary-white-handle" as const, label: "PRIMARY + WHITE HANDLE" },
  { variant: "white-fill" as const, label: "WHITE FILL" },
]
const CanonicalControlFamilies: React.FC = () => {
  const sizes = ["supreme", "standard", "compact", "mini", "micro"] as const
  const [states, setStates] = React.useState<Record<string, boolean>>({})
  const toggle = (key: string) => setStates(current => ({ ...current, [key]: !current[key] }))

  const family = (
    title: string,
    primitive: string,
    Component: React.ComponentType<any>,
    shape: "round" | "rect",
  ) => (
    <Family title={title + " · Five Sizes × Four Skins"} nonDefaultSettings={[
      "One production control per specimen row; all five canonical sizes and four documented skins remain independently interactive.",
      "The control uses the global automatic width default and the module row provides the available layout width.",
    ]} provenance={<Provenance primitive={primitive} tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css" tokens="Supreme / Standard / Compact / Mini / Micro × four canonical skins; global width auto." imports={["src/studio-ui/primitives/StudioControls.tsx"]} />}>
      <div className="vt-confirmed-choice-family" data-vt-library-component={primitive}>
        {sizes.flatMap(size => CANONICAL_SKINS.map(skin => {
          const key = [primitive, size, skin.skin].join(":")
          return <div className="vt-confirmed-control-row vt-confirmed-control-row--single" data-vt-library-component={primitive} data-control-size={size} key={key}>
            <strong>{size.toUpperCase()} · {skin.label}</strong>
            <Component shape={shape} skin={skin.skin} sizeVariant={size} checked={!!states[key]}
              aria-label={title + " " + size + " " + skin.label} onClick={() => toggle(key)} />
          </div>
        }))}
      </div>
    </Family>
  )

  return <>
    {family("Round Switch", "StudioSwitch", StudioSwitch, "round")}
    {family("Rectangular Switch", "StudioSwitch", StudioSwitch, "rect")}
    {family("Radio Button", "StudioRadio", StudioRadio, "round")}
    {family("Checkmark Checkbox", "StudioCheckbox", StudioCheckbox, "rect")}
    {family("X Checkbox", "StudioXCheckbox", StudioXCheckbox, "rect")}
  </>
}

const CanonicalSplitBadgeFamily: React.FC = () => (
  <>
    <Family
      title="Split-left Badge · Standard + Compact + Micro"
      nonDefaultSettings={[
        "Informational split-left badge, not an action button.",
        "Informational split-left badge supports the global Micro tier: 12px height, Mini-matched 1.5px stroke / 3px radius, and 10px type/icons.",
      ]}
      provenance={<Provenance
        primitive="StudioSplitLeftBadge"
        tsx="src/studio-ui/primitives/StudioControls.tsx"
        css="src/styles/studio-control-system.css"
        tokens="44px standard / 28px compact / 12px micro · 4px all-side spacing unit · centered labels · no shadows or transitions"
        imports={["src/studio-ui/primitives/StudioControls.tsx"]}
      />}
    >
      <div className="vt-confirmed-variant is-full-row vt-confirmed-split-left-badge-family" data-vt-library-component="StudioSplitLeftBadge">
        <span>STANDARD · FULL ROW</span>
        <StudioSplitLeftBadge icon={<Check aria-hidden="true" />} sizeVariant="standard">READY</StudioSplitLeftBadge>
        <span>STANDARD · HALF ROW</span>
        <div className="vt-confirmed-badge-layout is-half">
          <StudioSplitLeftBadge icon={<Check aria-hidden="true" />} sizeVariant="standard">READY</StudioSplitLeftBadge>
          <StudioSplitLeftBadge icon={<Check aria-hidden="true" />} sizeVariant="standard">READY</StudioSplitLeftBadge>
        </div>
        <span>STANDARD · QUARTER ROW · 4×1</span>
        <div className="vt-confirmed-badge-layout is-quarter">
          {["READY", "SAVED", "SYNCED", "LIVE"].map(label => <StudioSplitLeftBadge key={label} icon={<Check aria-hidden="true" />} sizeVariant="standard">{label}</StudioSplitLeftBadge>)}
        </div>
        <span>COMPACT · FULL ROW</span>
        <StudioSplitLeftBadge icon={<Check aria-hidden="true" />} sizeVariant="compact">READY</StudioSplitLeftBadge>
        <span>COMPACT · HALF ROW</span>
        <div className="vt-confirmed-badge-layout is-half">
          <StudioSplitLeftBadge icon={<Check aria-hidden="true" />} sizeVariant="compact">READY</StudioSplitLeftBadge>
          <StudioSplitLeftBadge icon={<Check aria-hidden="true" />} sizeVariant="compact">READY</StudioSplitLeftBadge>
        </div>
        <span>COMPACT · QUARTER ROW · 4×1</span>
        <div className="vt-confirmed-badge-layout is-quarter">
          {["READY", "SAVED", "SYNCED", "LIVE"].map(label => <StudioSplitLeftBadge key={label} icon={<Check aria-hidden="true" />} sizeVariant="compact">{label}</StudioSplitLeftBadge>)}
        </div>
        <span>MICRO · LEFT HALF ONLY · 1×1 / 2×1 / 4×1</span>
        <div className="vt-confirmed-badge-micro-stack">
          <div className="is-one"><StudioSplitLeftBadge icon={<Check aria-hidden="true" />} sizeVariant="micro">1×1</StudioSplitLeftBadge></div>
          <div className="is-two">{["2×1 A", "2×1 B"].map(label => <StudioSplitLeftBadge key={label} icon={<Check aria-hidden="true" />} sizeVariant="micro">{label}</StudioSplitLeftBadge>)}</div>
          <div className="is-four">{["A", "B", "C", "D"].map(label => <StudioSplitLeftBadge key={label} icon={<Check aria-hidden="true" />} sizeVariant="micro">{label}</StudioSplitLeftBadge>)}</div>
        </div>
        <span>SPLIT-RIGHT BADGE · SHARED FOUNDATION</span>
        <StudioSplitRightBadge icon={<Settings2 aria-hidden="true" />} sizeVariant="standard">RIGHT ALIGNED RAIL</StudioSplitRightBadge>
        <span>DOUBLE-SPLIT BADGE · SHARED FOUNDATION</span>
        <StudioDoubleSplitBadge leftIcon={<Check aria-hidden="true" />} rightIcon={<Sparkles aria-hidden="true" />} sizeVariant="standard">CENTERED LABEL</StudioDoubleSplitBadge>
        <span>COMPACT + MICRO VARIANTS</span>
        <StudioSplitRightBadge icon={<Settings2 aria-hidden="true" />} sizeVariant="compact">COMPACT RIGHT</StudioSplitRightBadge>
        <StudioDoubleSplitBadge leftIcon={<Check aria-hidden="true" />} rightIcon={<Sparkles aria-hidden="true" />} sizeVariant="micro">MICRO DOUBLE</StudioDoubleSplitBadge>
      </div>
    </Family>
  </>
)

const CanonicalWordToggleFamily: React.FC = () => {
  const [words, setWords] = React.useState<boolean[]>(Array(20).fill(false))
  const [verticalWords, setVerticalWords] = React.useState<boolean[]>(Array(20).fill(false))
  const verticalSizes = ["supreme", "standard", "compact", "mini", "micro"] as const
  const flip = (setter: React.Dispatch<React.SetStateAction<boolean[]>>, index: number, value?: boolean) => setter(current => current.map((old, i) => i === index ? (value ?? !old) : old))
  return <>
    <Family title="Word Toggle · Five Sizes × Four Skins" nonDefaultSettings={[
      "Horizontal word toggle shows all five canonical size tiers and four documented skins.",
      "Intrinsic width is the explicit source-backed word-toggle exception; each specimen has its own row.",
    ]} provenance={<Provenance primitive="StudioWordToggle" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css" tokens="Five canonical size tiers × four horizontal skins; intrinsic width by documented exception." imports={["src/studio-ui/primitives/StudioControls.tsx"]} />}>
      <div className="vt-confirmed-toggle-subfamily">
        <strong>WORD TOGGLE · ALL FIVE SIZES × FOUR SKINS</strong>
        <div className="vt-confirmed-control-family vt-confirmed-word-toggle-family">
          {(["60", "44", "28", "20", "12"] as const).map((size, sizeIndex) => <div className="vt-confirmed-control-row" key={size}>
            <strong>{({"60":"SUPREME","44":"STANDARD","28":"COMPACT","20":"MINI","12":"MICRO"} as const)[size]} · WORD TOGGLE</strong>
            <div className="vt-confirmed-control-variants" data-control-size={size}>{WORD_TOGGLE_SKINS.map((skin, col) => {
              const index = sizeIndex * 4 + col
              return <div key={skin.skin}><StudioWordToggle size={size} skin={skin.skin} value={words[index]} words={col === 0 ? ["WRITE","CREATE"] : ["OFF","ON"]} onValueChange={value => flip(setWords, index, value)} aria-label={size + " word toggle " + (col + 1)} /></div>
            })}</div>
          </div>)}
        </div>
      </div>
    </Family>
    <Family title="Vertical Word Toggle · Five Sizes × Four Variants" nonDefaultSettings={[
      "Vertical word toggle shows all four documented variants at all five canonical size tiers, each with independent state.",
      "Its source-documented intrinsic width follows the longest word plus original horizontal padding; height remains content-driven.",
    ]} provenance={<Provenance primitive="StudioVerticalWordToggle" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css" tokens="Five canonical size tiers × four vertical variants; documented content-driven height and intrinsic width." imports={["src/studio-ui/primitives/StudioControls.tsx"]} />}>
      <div className="vt-confirmed-toggle-subfamily">
        <strong>VERTICAL WORD TOGGLE · ALL FIVE SIZES × FOUR VARIANTS</strong>
        <div className="vt-confirmed-vertical-word-toggle-family">
          {verticalSizes.map((size, sizeIndex) => <div className="vt-confirmed-vertical-word-toggle-size-row" key={size}>
            <strong>{size.toUpperCase()} · FOUR VARIANTS</strong>
            <div className={size === "micro" ? "vt-confirmed-vertical-word-toggle-micro" : size === "compact" ? "vt-confirmed-vertical-word-toggle-compact" : "vt-confirmed-vertical-word-toggle-standard"}>
              {VERTICAL_WORD_TOGGLE_VARIANTS.map((item, variantIndex) => {
                const index = sizeIndex * VERTICAL_WORD_TOGGLE_VARIANTS.length + variantIndex
                return <div className="vt-confirmed-vertical-word-toggle-specimen" key={item.variant}>
                  <small>{item.label}</small>
                  <StudioVerticalWordToggle sizeVariant={size} variant={item.variant} value={verticalWords[index]}
                    onValueChange={value => flip(setVerticalWords, index, value)}
                    words={variantIndex === 0 ? ["WRITE", "CREATE"] : ["OFF", "ON"]}
                    aria-label={size + " vertical word toggle " + item.label} />
                </div>
              })}
            </div>
          </div>)}
        </div>
      </div>
    </Family>
  </>
}

const Provenance: React.FC<{ primitive: string; tsx: string; css: string; tokens: string; imports: string[] }> = ({ primitive, tsx, css, tokens, imports }) => (
  <div className="vt-confirmed-provenance">
    <div><strong>{primitive}</strong></div>
    <div>TSX: <code>{tsx}</code></div>
    <div>CSS: <code>{css}</code></div>
    <div>{tokens}</div>
    <div>Imports: {imports.map((path) => <code key={path}>{path}</code>)}</div>
  </div>
)

const conciseFamilyHeaders: Record<string, string> = {
  "Primitive Representatives": "Primitive Samples",
  "Split-left Badge · Standard + Compact + Micro": "Split Badge",
  "Word Toggle · Five Sizes × Four Skins": "Word Toggle",
  "Vertical Word Toggle · Five Sizes × Four Variants": "Vertical Toggle",
  "Direct Imported Primitive Representatives · Standard": "Direct Primitives",
  "Studio Counters · Split Left / Split Right / Double Split · Five Sizes": "Counters",
  "Studio Slider · Split Left / Split Right / Double Split · Five Sizes": "Sliders",
  "StudioSideTextCounter · Editable Text + Numeric Stepper · Five Sizes": "Side Text Counter",
  "StudioSideTextCounterIcon · Editable Text + Single Icon Rail · Five Sizes": "Side Text + Icon",
  "StudioDoubleSideTextCounter · Two Editable Counters in the Double Side Toggle Layout · Five Sizes": "Double Side Text Counter",
  "StudioSplitLeftTextInput · Five Sizes": "Split Left Input",
  "StudioSplitRightTextInput · Five Sizes": "Split Right Input",
  "StudioLeftWordCounter · Four-State Cycle + Five Sizes": "Left Word Counter",
  "StudioDoubleSplitWordCounter · Two Chevron Rails + Four-State Word Cycle": "Double Word Counter",
  "Studio Double Split Side Counters · Split Action Rails + Circular Reset": "Double Split Counters",
  "Button · V1–V7 · Proportional size grid": "Buttons",
  "Split Button Family · All Sizes × Left / Right / Double / Two-Line": "Split Buttons & Badges",
  "Dropdown Family · All Sizes × Single / Simple / Split-Left / Multi-Select": "Dropdowns",
  "StudioRadio · All Five Sizes": "Choice Controls",
  "Compatibility Field Exports · Standard": "Compat Fields",
  "Compatibility Control Exports · Standard": "Compat Controls",
  "Component Grid · Grid / Cell / Row": "Component Grid",
  "Layout Builder · Module + Tool": "Layout Builder",
  "Studio Spectrum + Metric Icons · Semantic Icon System": "Spectrum Icons",
  "Studio Video Selector · Searchable Split-left Menu": "Video Selector",
  "Studio Text Input · Standalone + Simple + Floating + Fixed Label": "Text Input",
  "Studio Text Area · Standalone + Simple + Floating + Fixed Label": "Text Area",
  "Studio Text Box · Supreme + Standard + Compact + Mini + Micro": "Text Box",
  "Square Icon Button · Standard + Compact": "Square Icon Button",
  "Square Icon Button Groups · Five Joined Squares · Standard + Compact": "Icon Button Group",
  "Top Split Module · Left / Right / Double / None": "Top Split Module",
  "Split-left Button · Standard + Compact": "Split Button",
  "Play/Pause Split-left Button · 44px + 28px": "Play / Pause",
  "Circle Icon Button · 44px + 28px": "Circle Icon Button",
  "StudioSpectrumTag · 16px Default + 20px Bracket": "Spectrum Tag",
  "StudioCloseableBadge · Size System · 44 / 28 / 20 / 16 / 12": "Closeable Badge",
  "StudioTagEditor · Tokenized Actions": "Tag Editor",
  "Upload Frame · Standard + Compact": "Upload Frame",
  "Publishing Card · 5:7 Compound Composition": "Publishing Card",
  "Counter + Side Toggle · Double-Split Composition": "Counter + Side Toggle",
  "StudioSplitLeftBadgeSwitch · Standard Badge + Compact Color-Swap Switch": "Badge + Switch",
  "Split-left Badge Switch Composition": "Badge Switch",
  "Shared Chevron Stepper Composition · Counter / Arrow / Bar": "Chevron Stepper",
  "Split Accordion · Train Motion": "Split Accordion",
  "Collapsing Split Module · Standard + Compact": "Collapsing Module",
  "Collapsing Two-Line Module · Standard": "Two-Line Module",
  "Status / navigation · LED badge and tab system": "Status / Navigation",
  "Calendar Event Chips & Multi-day Bars · Mini Representatives": "Calendar Events",
  "Arrow Toggle · Five Sizes × Left / Right / Double Rails": "Arrow Toggle",
  "Side Toggle · Five Sizes × Left / Right Arrow Orientation": "Side Toggle",
  "Double Side Toggle · Five Sizes × V1 / V2 × Three Right Faces": "Double Side Toggle",
  "Bar Toggle · Five Sizes": "Bar Toggle",
};
const Family: React.FC<{ title: string; children: React.ReactNode; provenance: React.ReactNode; nonDefaultSettings?: string[]; defaultOpen?: boolean; primitive?: string }> = ({ title, children, provenance, nonDefaultSettings = [], defaultOpen = false, primitive }) => (
  <details
    className={`vt-confirmed-family vt-confirmed-primitive-module ${/Button|Split-left/.test(title) && !/Icon Button Rail Text Inputs/.test(title) ? "vt-confirmed-button-family" : ""}`}
    data-vt-confirmed-primitive={primitive || "true"}
    data-vt-library-component={primitive || undefined}
    data-vt-primitive-title={title}
    open={defaultOpen || undefined}
  >
    <summary className="vt-confirmed-primitive-summary">
      <h3 title={title}>{conciseFamilyHeaders[title] ?? title}</h3>
    </summary>
    <div className="vt-confirmed-primitive-body">
      <div className="vt-confirmed-variants">{children}</div>
      {(nonDefaultSettings.length > 0 || provenance) && (
        <details className="vt-confirmed-source-details">
          <summary>Settings + source</summary>
          <section className="vt-confirmed-global-settings" aria-label={`${title} global defaults`}>
            <strong>GLOBAL DEFAULTS</strong>
            <ul>
              <li>Width: full-row auto width by default; intrinsic/content width is an explicit, source-backed exception only.</li>
              <li>Shared Studio size, color, typography, border, inset-stroke, and focus rules load from the canonical Studio control entry.</li>
            </ul>
          </section>
          {nonDefaultSettings.length > 0 && (
            <section className="vt-confirmed-nondefault-settings" aria-label={`${title} settings`}>
              <strong>NON-DEFAULT SETTINGS</strong>
              <ul>{nonDefaultSettings.map((setting) => <li key={setting}>{setting}</li>)}</ul>
            </section>
          )}
          {provenance}
        </details>
      )}
    </div>
  </details>
)


/**
 * Compact source-of-truth specimen ledger: exactly one live, production-exported
 * primitive per standard-size row. Keep the samples intentionally unadorned so
 * the component under test—not a catalog lookalike—owns its rendering.
 */
/** A visible, top-of-library composition grid using real production primitives. */
const ConfirmedPrimitiveGridOverview: React.FC = () => {
  const [counterLeftValue, setCounterLeftValue] = React.useState(24)
  const [counterRightValue, setCounterRightValue] = React.useState(36)
  const [counterDoubleValue, setCounterDoubleValue] = React.useState(42)
  const [sliderLeftValue, setSliderLeftValue] = React.useState(34)
  const [sliderRightValue, setSliderRightValue] = React.useState(46)
  const [sliderDoubleValue, setSliderDoubleValue] = React.useState(58)
  const [buttonPressed, setButtonPressed] = React.useState(false)
  const [splitButtonPressed, setSplitButtonPressed] = React.useState(false)
  const [arrowValue, setArrowValue] = React.useState("ONE")
  const options = ["ONE", "TWO", "THREE"] as const
  return (
    <section className="vt-confirmed-primitive-grid-overview" data-vt-confirmed-primitive-grid="true" aria-labelledby="vt-confirmed-primitive-grid-title">
      <h2 id="vt-confirmed-primitive-grid-title">Primitive Grid · Live Production Components</h2>
      <p>Top-level quick reference: real production primitives across action, split, field, choice, counter, slider, and toggle designs. The complete standard representative inventory and detailed family variants follow below.</p>
      <div className="vt-confirmed-primitive-grid-stack" data-vt-confirmed-primitive-grid="true" aria-label="Confirmed Studio primitive grid">
        <div className="vt-confirmed-primitive-grid-cell" data-vt-library-component="StudioButton">
                    <span>BUTTON</span>
                    <StudioButton sizeVariant="standard" aria-label="Grid specimen button" onClick={() => setButtonPressed(value => !value)}>{buttonPressed ? "SELECTED" : "STUDIO BUTTON"}</StudioButton>
                  </div>
        <div className="vt-confirmed-primitive-grid-cell" data-vt-library-component="StudioSplitLeftButton">
                    <span>SPLIT BUTTON</span>
                    <StudioSplitLeftButton sizeVariant="standard" icon={<Sparkles aria-hidden="true" />} aria-label="Grid specimen split button" onClick={() => setSplitButtonPressed(value => !value)}>{splitButtonPressed ? "SELECTED" : "SPLIT LEFT"}</StudioSplitLeftButton>
                  </div>
        <div className="vt-confirmed-primitive-grid-cell" data-vt-library-component="StudioDropdown">
                    <span>DROPDOWN</span>
                    <StudioDropdown sizeVariant="standard" ariaLabel="Grid specimen dropdown" defaultValue="balanced" options={[{ value: "balanced", label: "BALANCED" }, { value: "focused", label: "FOCUSED" }, { value: "expanded", label: "EXPANDED" }]} />
                  </div>
        <div className="vt-confirmed-primitive-grid-cell" data-vt-library-component="StudioTextInput">
                    <span>TEXT INPUT</span>
                    <StudioTextInput sizeVariant="standard" aria-label="Grid specimen text input" placeholder="TYPE HERE" />
                  </div>
        <div className="vt-confirmed-primitive-grid-cell" data-vt-library-component="StudioTextArea">
                    <span>TEXT AREA</span>
                    <StudioTextArea sizeVariant="standard" rows={2} aria-label="Grid specimen text area" placeholder="TYPE HERE" />
                  </div>
        <div className="vt-confirmed-primitive-grid-cell" data-vt-library-component="StudioCounter" data-vt-counter-layout="left">
                    <span>COUNTER · SPLIT LEFT</span>
                    <StudioCounter layout="left" size="standard" value={counterLeftValue} onValueChange={setCounterLeftValue} min={0} max={100} ariaLabel="Grid specimen split-left counter" />
                  </div>
        <div className="vt-confirmed-primitive-grid-cell" data-vt-library-component="StudioCounter" data-vt-counter-layout="right">
                    <span>COUNTER · SPLIT RIGHT</span>
                    <StudioCounter layout="right" size="standard" value={counterRightValue} onValueChange={setCounterRightValue} min={0} max={100} ariaLabel="Grid specimen split-right counter" />
                  </div>
        <div className="vt-confirmed-primitive-grid-cell" data-vt-library-component="StudioCounter" data-vt-counter-layout="double">
                    <span>COUNTER · DOUBLE SPLIT</span>
                    <StudioCounter layout="double" size="standard" value={counterDoubleValue} onValueChange={setCounterDoubleValue} min={0} max={100} ariaLabel="Grid specimen double-split counter" />
                  </div>
        <div className="vt-confirmed-primitive-grid-cell" data-vt-library-component="StudioSlider" data-vt-slider-layout="left">
                    <span>SLIDER · SPLIT LEFT</span>
                    <StudioSlider layout="left" size="standard" value={sliderLeftValue} onValueChange={setSliderLeftValue} min={0} max={100} ariaLabel="Grid specimen split-left slider" />
                  </div>
        <div className="vt-confirmed-primitive-grid-cell" data-vt-library-component="StudioSlider" data-vt-slider-layout="right">
                    <span>SLIDER · SPLIT RIGHT</span>
                    <StudioSlider layout="right" size="standard" value={sliderRightValue} onValueChange={setSliderRightValue} min={0} max={100} ariaLabel="Grid specimen split-right slider" />
                  </div>
        <div className="vt-confirmed-primitive-grid-cell" data-vt-library-component="StudioSlider" data-vt-slider-layout="double">
                    <span>SLIDER · DOUBLE SPLIT</span>
                    <StudioSlider layout="double" size="standard" value={sliderDoubleValue} onValueChange={setSliderDoubleValue} min={0} max={100} ariaLabel="Grid specimen double-split slider" />
                  </div>
        <div className="vt-confirmed-primitive-grid-cell" data-vt-library-component="StudioArrowToggle">
                    <span>ARROW TOGGLE</span>
                    <StudioArrowToggle size="standard" value={arrowValue} options={options} onValueChange={setArrowValue} ariaLabel="Grid specimen arrow toggle" />
                  </div>
      </div>
    </section>
  )
}

const ConfirmedDirectPrimitiveRows: React.FC = () => {
  const [splitLeftPressed, setSplitLeftPressed] = React.useState(false)
  const [splitRightPressed, setSplitRightPressed] = React.useState(false)
  const [doubleSplitPressed, setDoubleSplitPressed] = React.useState(false)
  const [badgeSwitchValue, setBadgeSwitchValue] = React.useState(false)
  const [arrowValue, setArrowValue] = React.useState("ONE")
  const [barValue, setBarValue] = React.useState(40)
  const [wordValue, setWordValue] = React.useState(false)
  const [verticalWordValue, setVerticalWordValue] = React.useState(false)
  const [sideValue, setSideValue] = React.useState("LOW")
  const [doubleLeft, setDoubleLeft] = React.useState("SOURCE")
  const [doubleRight, setDoubleRight] = React.useState("TARGET")
  const [labeledLeft, setLabeledLeft] = React.useState("CREATED")
  const [labeledRight, setLabeledRight] = React.useState("VIEWS")
  const [counterValue, setCounterValue] = React.useState(24)
  const [sideCounterValue, setSideCounterValue] = React.useState(36)
  const [leftWordValue, setLeftWordValue] = React.useState(1)
  const [sliderValue, setSliderValue] = React.useState(58)
  const [sliderResetValue] = React.useState(72)
  const [barResetValue] = React.useState(64)
  const [leftCounterRepValue, setLeftCounterRepValue] = React.useState(12)
  const [doubleWordCounterValue, setDoubleWordCounterValue] = React.useState(2)
  const [doubleSplitSideTextValue, setDoubleSplitSideTextValue] = React.useState("42")
  const [doubleSplitSideNumberValue, setDoubleSplitSideNumberValue] = React.useState(24)
  const [sideTextCounterIconValue, setSideTextCounterIconValue] = React.useState("36")
  const [repModalOpen, setRepModalOpen] = React.useState(false)
  const [repDrawerOpen, setRepDrawerOpen] = React.useState(false)
  const { toasts: repToasts, push: repPushToast, dismiss: repDismissToast } = useStudioToasts()
  const [sideTextCounterValue, setSideTextCounterValue] = React.useState("42")
  const [doubleSideTextLeftValue, setDoubleSideTextLeftValue] = React.useState("120")
  const [doubleSideTextRightValue, setDoubleSideTextRightValue] = React.useState("64")
  const [compatToggleValue, setCompatToggleValue] = React.useState(false)
  const [compatSwitchValue, setCompatSwitchValue] = React.useState(false)
  const [compatRadioValue, setCompatRadioValue] = React.useState(false)
  const [compatCheckValue, setCompatCheckValue] = React.useState(false)
  const [compatXValue, setCompatXValue] = React.useState(false)
  const options = ["ONE", "TWO", "THREE"] as const
  const dropdownOptions = [
    { value: "balanced", label: "BALANCED" },
    { value: "focused", label: "FOCUSED" },
    { value: "expanded", label: "EXPANDED" },
    { value: "option-4", label: "OPTION 4" },
    { value: "option-5", label: "OPTION 5" },
    { value: "option-6", label: "OPTION 6" },
    { value: "option-7", label: "OPTION 7" },
    { value: "option-8", label: "OPTION 8" },
    { value: "option-9", label: "OPTION 9" },
    { value: "option-10", label: "OPTION 10" },
    { value: "option-11", label: "OPTION 11" },
  ]
  return (
    <Family
      title="Direct Imported Primitive Representatives · Standard" defaultOpen
      nonDefaultSettings={[
        "Standard-size examples are the production components themselves; the catalog only supplies representative content and state.",
        "The double-split face uses two square rails and one divider; module and accordion geometry is documented in the dedicated families.",
      ]}
      provenance={<Provenance
        primitive="StudioSegmentedButton · StudioSegmentedMultiSelect · StudioSplitLeftSegmentedButton · StudioSplitLeftSegmentedMultiSelect · StudioButton · StudioSplitLeftButton · StudioSplitRightButton · StudioDoubleSplitButton · StudioTwoLineButton · StudioSplitTwoLineButton · StudioSquareIconButton · StudioSquareIconButtonGroup · StudioCircleIconButton · StudioPlayPauseButton · StudioDropdown · StudioLegendMultiDropdown · StudioSplitLeftDropdown · StudioArrowToggle · StudioBarToggle · StudioWordToggle · StudioVerticalWordToggle · StudioTextInput · StudioInput · StudioTextArea · Studioarea · StudioTextBox · Studioswitch · Studiotoggle · StudioRadio · StudioCheckbox · StudioXCheckbox · StudioSideToggle · StudioDoubleSideToggle · StudioCounter · StudioLeftWordCounter · StudioDoubleSplitSlider · StudioPanelModule · StudioComponentGrid · StudioComponentGridCell · StudioComponentGridRow · StudioSplitLeftBadgeSwitch"
        tsx="src/studio-ui/primitives/StudioSegmentedControls.tsx + src/studio-ui/compositions/StudioSplitLeftBadgeSwitch.tsx + src/studio-ui/primitives/StudioControls.tsx + src/studio-ui/primitives/StudioValueToggles.tsx + src/studio-ui/primitives/StudioPanelModule.tsx + src/studio-ui/primitives/StudioComponentGrid.tsx"
        css="src/styles/studio-segmented-controls.css + src/styles/studio-control-system.css + src/styles/studio-control-value-toggles.css + src/styles/studio-control-word-counter.css + src/styles/studio-control-entry.css"
        tokens="44px standard geometry; component-specific native input/textarea exceptions retained; word counter and slider share the five-tier Studio size contract"
        imports={["src/studio-ui/primitives/StudioSegmentedControls.tsx", "src/styles/studio-segmented-controls.css", "src/studio-ui/primitives/StudioControls.tsx", "src/studio-ui/primitives/StudioValueToggles.tsx", "src/studio-ui/primitives/StudioPanelModule.tsx", "src/studio-ui/primitives/StudioComponentGrid.tsx", "src/styles/studio-control-entry.css", "src/styles/studio-control-value-toggles.css", "src/styles/studio-control-word-counter.css"]}
      />}
    >
      <div className="vt-confirmed-direct-primitive-rows" data-vt-confirmed-representatives="true" aria-label="Canonical primitive representatives">
        <h4 className="vt-confirmed-representative-heading">BADGES + SWITCH COMPOSITIONS</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitLeftBadgeSwitch">
          <span>INTEGRATED SPLIT-LEFT BADGE SWITCH · STANDARD</span>
          <StudioSplitLeftBadgeSwitch label="NOTIFICATIONS" defaultChecked />
          <StudioSplitLeftBadgeSwitch label="AUTO PUBLISH" />
          <StudioSplitLeftBadgeSwitch label="SYNC STATUS" defaultChecked />
        </div>
        <h4 className="vt-confirmed-representative-heading">TEXT FIELDS</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioInput"><span>StudioInput · STANDARD ALIAS</span><StudioInput sizeVariant="standard" aria-label="StudioInput compatibility specimen" placeholder="STUDIO INPUT" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioNumberInput"><span>Number Input · STANDARD</span><StudioNumberInput aria-label="Number input specimen" defaultValue={42} sizeVariant="standard" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioTextInput"><span>Text Input · EDGE-FLUSH + BLOCK CARET</span><StudioTextInput sizeVariant="standard" aria-label="Text input standard specimen" placeholder="TYPE HERE" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioTextArea"><span>Text Area · EDGE-FLUSH + BLOCK CARET</span><StudioTextArea sizeVariant="standard" rows={3} aria-label="Text area standard specimen" placeholder="TYPE HERE" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="Studioarea"><span>Studioarea · EDGE-FLUSH + BLOCK CARET</span><Studioarea sizeVariant="standard" rows={2} aria-label="Studioarea compatibility specimen" placeholder="STUDIOAREA" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioTextBox"><span>Text Box · STANDARD</span><StudioTextBox size="standard" aria-label="Text box standard specimen">Read-only text rendered by the production StudioTextBox primitive.</StudioTextBox></div>
        <h4 className="vt-confirmed-representative-heading">SPLIT & ICON-RAIL TEXT FIELDS</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitLeftTextInput"><span>Split Left Text Input · STANDARD</span><StudioSplitLeftTextInput sizeVariant="standard" ariaLabel="Split left text input standard representative" leftIcon={<Search aria-hidden="true" />} placeholder="TYPE HERE" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitRightTextInput"><span>Split Right Text Input · STANDARD</span><StudioSplitRightTextInput sizeVariant="standard" ariaLabel="Split right text input standard representative" rightIcon={<Check aria-hidden="true" />} placeholder="TYPE HERE" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitIconSection"><span>Split Icon Section · START + END RAIL</span><span style={{ display: "inline-flex", gap: 8 }}><span style={{ display: "inline-grid", width: 44, height: 44 }}><StudioSplitIconSection side="start"><Info aria-hidden="true" /></StudioSplitIconSection></span><span style={{ display: "inline-grid", width: 44, height: 44 }}><StudioSplitIconSection side="end"><Check aria-hidden="true" /></StudioSplitIconSection></span></span></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSideTextCounter"><span>Side Text Counter · STANDARD</span><StudioSideTextCounter value={sideTextCounterValue} onValueChange={setSideTextCounterValue} size="standard" ariaLabel="Standard side text counter representative" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSideTextCounterIcon"><span>Side Text Counter + Icon Rail · STANDARD</span><StudioSideTextCounterIcon value={sideTextCounterIconValue} onValueChange={setSideTextCounterIconValue} icon={<Search aria-hidden="true" />} size="standard" ariaLabel="Standard side text counter icon representative" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDoubleSideTextCounter"><span>Double Side Text Counter · STANDARD</span><StudioDoubleSideTextCounter size="standard" ariaLabel="Standard double side text counter representative" left={{ value: doubleSideTextLeftValue, onValueChange: setDoubleSideTextLeftValue, min: 0, max: 9999, step: 1, ariaLabel: "Standard left counter representative", inputMode: "numeric" }} right={{ value: doubleSideTextRightValue, onValueChange: setDoubleSideTextRightValue, min: 0, max: 9999, step: 1, ariaLabel: "Standard right counter representative", inputMode: "numeric" }} /></div>
        <h4 className="vt-confirmed-representative-heading">BUTTONS</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioButton"><span>Studio Button · STANDARD</span><StudioButton sizeVariant="standard" aria-label="Studio button standard specimen">STUDIO BUTTON</StudioButton></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioButton"><span>Action Button · STANDARD</span><StudioButton sizeVariant="standard" aria-label="Action button standard specimen">PRIMARY ACTION</StudioButton></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitLeftButton"><span>Split Left Button · STANDARD</span><StudioSplitLeftButton sizeVariant="standard" icon={<Sparkles aria-hidden="true" />} aria-label="Split left button standard specimen" onClick={() => setSplitLeftPressed(value => !value)}>{splitLeftPressed ? "SELECTED" : "SPLIT LEFT"}</StudioSplitLeftButton></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitRightButton"><span>Split Right Button · STANDARD</span><StudioSplitRightButton sizeVariant="standard" icon={<Settings2 aria-hidden="true" />} aria-label="Split right button standard specimen" onClick={() => setSplitRightPressed(value => !value)}>{splitRightPressed ? "SELECTED" : "SPLIT RIGHT"}</StudioSplitRightButton></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDoubleSplitButton"><span>Double Split Button · STANDARD</span><StudioDoubleSplitButton sizeVariant="standard" leftIcon={<Check aria-hidden="true" />} rightIcon={<Sparkles aria-hidden="true" />} aria-label="Double split button standard specimen" onClick={() => setDoubleSplitPressed(value => !value)}>{doubleSplitPressed ? "SELECTED" : "DOUBLE SPLIT"}</StudioDoubleSplitButton></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioTwoLineButton"><span>Two Lines Button · STANDARD</span><StudioTwoLineButton sizeVariant="standard" firstLine="TWO LINE" secondLine="BUTTON" aria-label="Two lines button standard specimen" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitTwoLineButton"><span>Split Two-Line Button · STANDARD</span><StudioSplitTwoLineButton sizeVariant="standard" icon={<Settings2 aria-hidden="true" />} firstLine="TWO LINE" secondLine="SPLIT BUTTON" aria-label="Split two-line button standard specimen" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioPlayPauseButton"><span>Play / Pause Button · STANDARD · SELECTED / PLAYING</span><StudioPlayPauseButton defaultPlaying={true} sizeVariant="standard" aria-label="Play pause selected standard specimen" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioResourceSplitButton"><span>Resource Split Button · STANDARD</span><StudioResourceSplitButton icon={<Search aria-hidden="true" />} category="GUIDE" title="CREATOR STRATEGY" time="8 MIN" level="BEGINNER" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="ResourceLibrarySplitButton"><span>Resource Library Split Button · STANDARD COMPOSITION</span><StudioSplitLeftButton type="button" sizeVariant="standard" icon={<Home aria-hidden="true" />} aria-label="Open resource guide"><span style={{display:"flex",flexDirection:"column",alignItems:"flex-start",minWidth:0}}><strong>YOUTUBE STRATEGY GUIDE</strong><small>ANALYTICS · DATA QUALITY · 8 MIN READ</small></span></StudioSplitLeftButton></div>
        <h4 className="vt-confirmed-representative-heading">SEGMENTED CONTROLS · SINGLE + MULTI SELECT</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSegmentedButton" data-vt-library-version="supreme"><span>Segmented Button · SINGLE SELECT · SUPREME · ADAPTIVE ROWS · FULL LABELS · LONGEST-FIRST AUTO-ARRANGEMENT</span><StudioSegmentedButton sizeVariant="supreme" ariaLabel="Supreme segmented single-select specimen" defaultValue="video" autoArrange options={[{ value: "all", label: "ALL", icon: <Home aria-hidden="true" /> }, { value: "video", label: "LONG VIDEO", icon: <Sparkles aria-hidden="true" /> }, { value: "image", label: "EXTRA IMAGE", icon: <Info aria-hidden="true" /> }, { value: "audio", label: "AUDIO", icon: <Search aria-hidden="true" /> }, { value: "docs", label: "DOCS", icon: <Settings2 aria-hidden="true" /> }]} /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSegmentedButton" data-vt-library-version="standard"><span>Segmented Button · SINGLE SELECT · STANDARD · ADAPTIVE ROWS · FULL LABELS · LONGEST-FIRST AUTO-ARRANGEMENT</span><StudioSegmentedButton sizeVariant="standard" ariaLabel="Standard segmented single-select specimen" defaultValue="video" autoArrange options={[{ value: "all", label: "ALL", icon: <Home aria-hidden="true" /> }, { value: "video", label: "LONG VIDEO", icon: <Sparkles aria-hidden="true" /> }, { value: "image", label: "EXTRA IMAGE", icon: <Info aria-hidden="true" /> }, { value: "audio", label: "AUDIO", icon: <Search aria-hidden="true" /> }, { value: "docs", label: "DOCS", icon: <Settings2 aria-hidden="true" /> }]} /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSegmentedButton" data-vt-library-version="compact"><span>Segmented Button · SINGLE SELECT · COMPACT · FULL LABELS · LONGEST-FIRST AUTO-ARRANGEMENT</span><StudioSegmentedButton sizeVariant="compact" autoArrange ariaLabel="compact adaptive segmented single-select specimen" defaultValue="video" options={[{ value: "all", label: "ALL", icon: <Home aria-hidden="true" /> }, { value: "video", label: "LONG VIDEO", icon: <Sparkles aria-hidden="true" /> }, { value: "image", label: "EXTRA IMAGE", icon: <Info aria-hidden="true" /> }, { value: "audio", label: "AUDIO", icon: <Search aria-hidden="true" /> }, { value: "docs", label: "DOCS", icon: <Settings2 aria-hidden="true" /> }]} /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSegmentedButton" data-vt-library-version="mini"><span>Segmented Button · SINGLE SELECT · MINI · FULL LABELS · LONGEST-FIRST AUTO-ARRANGEMENT</span><StudioSegmentedButton sizeVariant="mini" autoArrange ariaLabel="mini adaptive segmented single-select specimen" defaultValue="video" options={[{ value: "all", label: "ALL", icon: <Home aria-hidden="true" /> }, { value: "video", label: "LONG VIDEO", icon: <Sparkles aria-hidden="true" /> }, { value: "image", label: "EXTRA IMAGE", icon: <Info aria-hidden="true" /> }, { value: "audio", label: "AUDIO", icon: <Search aria-hidden="true" /> }, { value: "docs", label: "DOCS", icon: <Settings2 aria-hidden="true" /> }]} /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSegmentedButton" data-vt-library-version="micro"><span>Segmented Button · SINGLE SELECT · MICRO · FULL LABELS · LONGEST-FIRST AUTO-ARRANGEMENT</span><StudioSegmentedButton sizeVariant="micro" autoArrange ariaLabel="micro adaptive segmented single-select specimen" defaultValue="video" options={[{ value: "all", label: "ALL", icon: <Home aria-hidden="true" /> }, { value: "video", label: "LONG VIDEO", icon: <Sparkles aria-hidden="true" /> }, { value: "image", label: "EXTRA IMAGE", icon: <Info aria-hidden="true" /> }, { value: "audio", label: "AUDIO", icon: <Search aria-hidden="true" /> }, { value: "docs", label: "DOCS", icon: <Settings2 aria-hidden="true" /> }]} /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSegmentedMultiSelect" data-vt-library-version="supreme"><span>Segmented Multi-Select · SUPREME · ADAPTIVE ROWS</span><StudioSegmentedMultiSelect sizeVariant="supreme" autoArrange ariaLabel="supreme segmented multi-select specimen" defaultValues={["video", "image"]} options={[{ value: "all", label: "ALL", icon: <Home aria-hidden="true" /> }, { value: "video", label: "LONG VIDEO", icon: <Sparkles aria-hidden="true" /> }, { value: "image", label: "EXTRA IMAGE", icon: <Info aria-hidden="true" /> }, { value: "audio", label: "AUDIO", icon: <Search aria-hidden="true" /> }, { value: "docs", label: "DOCS", icon: <Settings2 aria-hidden="true" /> }]} /></div>
                <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSegmentedMultiSelect" data-vt-library-version="standard"><span>Segmented Multi-Select · STANDARD · ADAPTIVE ROWS</span><StudioSegmentedMultiSelect sizeVariant="standard" autoArrange ariaLabel="standard segmented multi-select specimen" defaultValues={["video", "image"]} options={[{ value: "all", label: "ALL", icon: <Home aria-hidden="true" /> }, { value: "video", label: "LONG VIDEO", icon: <Sparkles aria-hidden="true" /> }, { value: "image", label: "EXTRA IMAGE", icon: <Info aria-hidden="true" /> }, { value: "audio", label: "AUDIO", icon: <Search aria-hidden="true" /> }, { value: "docs", label: "DOCS", icon: <Settings2 aria-hidden="true" /> }]} /></div>
                <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSegmentedMultiSelect" data-vt-library-version="compact"><span>Segmented Multi-Select · COMPACT · ADAPTIVE ROWS</span><StudioSegmentedMultiSelect sizeVariant="compact" autoArrange ariaLabel="compact segmented multi-select specimen" defaultValues={["video", "image"]} options={[{ value: "all", label: "ALL", icon: <Home aria-hidden="true" /> }, { value: "video", label: "LONG VIDEO", icon: <Sparkles aria-hidden="true" /> }, { value: "image", label: "EXTRA IMAGE", icon: <Info aria-hidden="true" /> }, { value: "audio", label: "AUDIO", icon: <Search aria-hidden="true" /> }, { value: "docs", label: "DOCS", icon: <Settings2 aria-hidden="true" /> }]} /></div>
                <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSegmentedMultiSelect" data-vt-library-version="mini"><span>Segmented Multi-Select · MINI · ADAPTIVE ROWS</span><StudioSegmentedMultiSelect sizeVariant="mini" autoArrange ariaLabel="mini segmented multi-select specimen" defaultValues={["video", "image"]} options={[{ value: "all", label: "ALL", icon: <Home aria-hidden="true" /> }, { value: "video", label: "LONG VIDEO", icon: <Sparkles aria-hidden="true" /> }, { value: "image", label: "EXTRA IMAGE", icon: <Info aria-hidden="true" /> }, { value: "audio", label: "AUDIO", icon: <Search aria-hidden="true" /> }, { value: "docs", label: "DOCS", icon: <Settings2 aria-hidden="true" /> }]} /></div>
                <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSegmentedMultiSelect" data-vt-library-version="micro"><span>Segmented Multi-Select · MICRO · ADAPTIVE ROWS</span><StudioSegmentedMultiSelect sizeVariant="micro" autoArrange ariaLabel="micro segmented multi-select specimen" defaultValues={["video", "image"]} options={[{ value: "all", label: "ALL", icon: <Home aria-hidden="true" /> }, { value: "video", label: "LONG VIDEO", icon: <Sparkles aria-hidden="true" /> }, { value: "image", label: "EXTRA IMAGE", icon: <Info aria-hidden="true" /> }, { value: "audio", label: "AUDIO", icon: <Search aria-hidden="true" /> }, { value: "docs", label: "DOCS", icon: <Settings2 aria-hidden="true" /> }]} /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitLeftSegmentedButton" data-vt-library-version="supreme"><span>Split-Left Segmented Button · SINGLE SELECT · SUPREME · ADAPTIVE ROWS</span><StudioSplitLeftSegmentedButton sizeVariant="supreme" autoArrange ariaLabel="supreme split-left segmented single-select specimen" defaultValue="video" options={[{ value: "all", label: "ALL", icon: <Home aria-hidden="true" /> }, { value: "video", label: "LONG VIDEO", icon: <Sparkles aria-hidden="true" /> }, { value: "image", label: "EXTRA IMAGE", icon: <Info aria-hidden="true" /> }, { value: "audio", label: "AUDIO", icon: <Search aria-hidden="true" /> }, { value: "docs", label: "DOCS", icon: <Settings2 aria-hidden="true" /> }]} /></div>
                <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitLeftSegmentedButton" data-vt-library-version="standard"><span>Split-Left Segmented Button · SINGLE SELECT · STANDARD · ADAPTIVE ROWS</span><StudioSplitLeftSegmentedButton sizeVariant="standard" autoArrange ariaLabel="standard split-left segmented single-select specimen" defaultValue="video" options={[{ value: "all", label: "ALL", icon: <Home aria-hidden="true" /> }, { value: "video", label: "LONG VIDEO", icon: <Sparkles aria-hidden="true" /> }, { value: "image", label: "EXTRA IMAGE", icon: <Info aria-hidden="true" /> }, { value: "audio", label: "AUDIO", icon: <Search aria-hidden="true" /> }, { value: "docs", label: "DOCS", icon: <Settings2 aria-hidden="true" /> }]} /></div>
                <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitLeftSegmentedButton" data-vt-library-version="compact"><span>Split-Left Segmented Button · SINGLE SELECT · COMPACT · ADAPTIVE ROWS</span><StudioSplitLeftSegmentedButton sizeVariant="compact" autoArrange ariaLabel="compact split-left segmented single-select specimen" defaultValue="video" options={[{ value: "all", label: "ALL", icon: <Home aria-hidden="true" /> }, { value: "video", label: "LONG VIDEO", icon: <Sparkles aria-hidden="true" /> }, { value: "image", label: "EXTRA IMAGE", icon: <Info aria-hidden="true" /> }, { value: "audio", label: "AUDIO", icon: <Search aria-hidden="true" /> }, { value: "docs", label: "DOCS", icon: <Settings2 aria-hidden="true" /> }]} /></div>
                <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitLeftSegmentedButton" data-vt-library-version="mini"><span>Split-Left Segmented Button · SINGLE SELECT · MINI · ADAPTIVE ROWS</span><StudioSplitLeftSegmentedButton sizeVariant="mini" autoArrange ariaLabel="mini split-left segmented single-select specimen" defaultValue="video" options={[{ value: "all", label: "ALL", icon: <Home aria-hidden="true" /> }, { value: "video", label: "LONG VIDEO", icon: <Sparkles aria-hidden="true" /> }, { value: "image", label: "EXTRA IMAGE", icon: <Info aria-hidden="true" /> }, { value: "audio", label: "AUDIO", icon: <Search aria-hidden="true" /> }, { value: "docs", label: "DOCS", icon: <Settings2 aria-hidden="true" /> }]} /></div>
                <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitLeftSegmentedButton" data-vt-library-version="micro"><span>Split-Left Segmented Button · SINGLE SELECT · MICRO · ADAPTIVE ROWS</span><StudioSplitLeftSegmentedButton sizeVariant="micro" autoArrange ariaLabel="micro split-left segmented single-select specimen" defaultValue="video" options={[{ value: "all", label: "ALL", icon: <Home aria-hidden="true" /> }, { value: "video", label: "LONG VIDEO", icon: <Sparkles aria-hidden="true" /> }, { value: "image", label: "EXTRA IMAGE", icon: <Info aria-hidden="true" /> }, { value: "audio", label: "AUDIO", icon: <Search aria-hidden="true" /> }, { value: "docs", label: "DOCS", icon: <Settings2 aria-hidden="true" /> }]} /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitLeftSegmentedMultiSelect" data-vt-library-version="supreme"><span>Split-Left Segmented Multi-Select · SUPREME · ADAPTIVE ROWS</span><StudioSplitLeftSegmentedMultiSelect sizeVariant="supreme" autoArrange ariaLabel="supreme split-left segmented multi-select specimen" defaultValues={["video", "image"]} options={[{ value: "all", label: "ALL", icon: <Home aria-hidden="true" /> }, { value: "video", label: "LONG VIDEO", icon: <Sparkles aria-hidden="true" /> }, { value: "image", label: "EXTRA IMAGE", icon: <Info aria-hidden="true" /> }, { value: "audio", label: "AUDIO", icon: <Search aria-hidden="true" /> }, { value: "docs", label: "DOCS", icon: <Settings2 aria-hidden="true" /> }]} /></div>
                <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitLeftSegmentedMultiSelect" data-vt-library-version="standard"><span>Split-Left Segmented Multi-Select · STANDARD · ADAPTIVE ROWS</span><StudioSplitLeftSegmentedMultiSelect sizeVariant="standard" autoArrange ariaLabel="standard split-left segmented multi-select specimen" defaultValues={["video", "image"]} options={[{ value: "all", label: "ALL", icon: <Home aria-hidden="true" /> }, { value: "video", label: "LONG VIDEO", icon: <Sparkles aria-hidden="true" /> }, { value: "image", label: "EXTRA IMAGE", icon: <Info aria-hidden="true" /> }, { value: "audio", label: "AUDIO", icon: <Search aria-hidden="true" /> }, { value: "docs", label: "DOCS", icon: <Settings2 aria-hidden="true" /> }]} /></div>
                <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitLeftSegmentedMultiSelect" data-vt-library-version="compact"><span>Split-Left Segmented Multi-Select · COMPACT · ADAPTIVE ROWS</span><StudioSplitLeftSegmentedMultiSelect sizeVariant="compact" autoArrange ariaLabel="compact split-left segmented multi-select specimen" defaultValues={["video", "image"]} options={[{ value: "all", label: "ALL", icon: <Home aria-hidden="true" /> }, { value: "video", label: "LONG VIDEO", icon: <Sparkles aria-hidden="true" /> }, { value: "image", label: "EXTRA IMAGE", icon: <Info aria-hidden="true" /> }, { value: "audio", label: "AUDIO", icon: <Search aria-hidden="true" /> }, { value: "docs", label: "DOCS", icon: <Settings2 aria-hidden="true" /> }]} /></div>
                <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitLeftSegmentedMultiSelect" data-vt-library-version="mini"><span>Split-Left Segmented Multi-Select · MINI · ADAPTIVE ROWS</span><StudioSplitLeftSegmentedMultiSelect sizeVariant="mini" autoArrange ariaLabel="mini split-left segmented multi-select specimen" defaultValues={["video", "image"]} options={[{ value: "all", label: "ALL", icon: <Home aria-hidden="true" /> }, { value: "video", label: "LONG VIDEO", icon: <Sparkles aria-hidden="true" /> }, { value: "image", label: "EXTRA IMAGE", icon: <Info aria-hidden="true" /> }, { value: "audio", label: "AUDIO", icon: <Search aria-hidden="true" /> }, { value: "docs", label: "DOCS", icon: <Settings2 aria-hidden="true" /> }]} /></div>
                <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitLeftSegmentedMultiSelect" data-vt-library-version="micro"><span>Split-Left Segmented Multi-Select · MICRO · ADAPTIVE ROWS</span><StudioSplitLeftSegmentedMultiSelect sizeVariant="micro" autoArrange ariaLabel="micro split-left segmented multi-select specimen" defaultValues={["video", "image"]} options={[{ value: "all", label: "ALL", icon: <Home aria-hidden="true" /> }, { value: "video", label: "LONG VIDEO", icon: <Sparkles aria-hidden="true" /> }, { value: "image", label: "EXTRA IMAGE", icon: <Info aria-hidden="true" /> }, { value: "audio", label: "AUDIO", icon: <Search aria-hidden="true" /> }, { value: "docs", label: "DOCS", icon: <Settings2 aria-hidden="true" /> }]} /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSegmentedIconButtonGroup"><span>Segmented Icon Button Group · FIVE SQUARE ICON FACES · STANDARD</span><StudioSegmentedIconButtonGroup sizeVariant="standard" ariaLabel="Five-option icon-only segmented group" defaultValue="video" options={[{ value: "video", label: "Video", icon: <Home aria-hidden="true" /> }, { value: "image", label: "Image", icon: <Info aria-hidden="true" /> }, { value: "audio", label: "Audio", icon: <Search aria-hidden="true" /> }, { value: "docs", label: "Documents", icon: <Settings2 aria-hidden="true" /> }, { value: "all", label: "All media", icon: <Sparkles aria-hidden="true" /> }]} /></div>
        <h4 className="vt-confirmed-representative-heading">ICON BUTTONS</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSquareIconButton"><span>Square Icon Button · STANDARD</span><StudioSquareIconButton icon={<Settings2 aria-hidden="true" />} label="SETTINGS" aria-label="Square icon button standard specimen" sizeVariant="standard" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSquareIconButtonGroup"><span>Square Icon Button Group · STANDARD</span><StudioSquareIconButtonGroup sizeVariant="standard" aria-label="Standard icon button group" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCircleIconButton"><span>Circle Icon Button · STANDARD</span><StudioCircleIconButton icon={<Check aria-hidden="true" />} label="CONFIRM" aria-label="Circle icon button standard specimen" sizeVariant="standard" /></div>
        <h4 className="vt-confirmed-representative-heading">BADGES</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitLeftBadge"><span>Split Left Badge · STANDARD</span><StudioSplitLeftBadge icon={<Check aria-hidden="true" />} sizeVariant="standard">READY</StudioSplitLeftBadge></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitLeftBadgeSwitch"><span>Split-Left Badge Switch · STANDARD BADGE + COMPACT ROUND SWITCH</span><StudioSplitLeftBadgeSwitch label="PINNED" switchLabel="Pin item" checked={badgeSwitchValue} onCheckedChange={setBadgeSwitchValue} /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitRightBadge"><span>Split Right Badge · STANDARD</span><StudioSplitRightBadge icon={<Settings2 aria-hidden="true" />} sizeVariant="standard">READY</StudioSplitRightBadge></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDoubleSplitBadge"><span>Double Split Badge · STANDARD</span><StudioDoubleSplitBadge leftIcon={<Check aria-hidden="true" />} rightIcon={<Sparkles aria-hidden="true" />} sizeVariant="standard">READY</StudioDoubleSplitBadge></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCloseableBadge"><span>Closeable Badge · COMPACT 28PX</span><StudioCloseableBadge label="CREATOR" entering={false} /></div>\n        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioEditableCloseableBadge"><span>Editable Closeable Badge · COMPACT</span><StudioEditableCloseableBadge label="CREATOR" entering={false} /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCloseableBadge" data-vt-badge-ladder="true"><span>Closeable Badge · GLOBAL 60 / 44 / 28 / 20 / 12</span><span style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>{(["supreme", "standard", "compact", "mini", "micro"] as const).map(size => <StudioCloseableBadge key={size} label={size} sizeVariant={size} entering={false} />)}</span></div>
        <h4 className="vt-confirmed-representative-heading">TAGS & STATUS</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSpectrumTag"><span>Spectrum Tag · 16PX + 20PX</span><span style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}><StudioSpectrumTag label="CREATOR" spectrumKey="CREATOR" selected={false} ariaLabel="Spectrum tag 16px specimen" /><StudioSpectrumTag label="CREATOR" spectrumKey="CREATOR" size="20px" selected={false} ariaLabel="Spectrum tag 20px specimen" /></span></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioTagEditor"><span>Tag Editor · STANDARD REPRESENTATIVE</span><StudioTagEditor defaultValue={["CREATOR", "VIDEO"]} ariaLabel="Tag editor standard specimen" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioTagEditorBox"><span>Tag Editor Box · STANDARD CONTAINER</span><StudioTagEditorBox sizeVariant="standard"><StudioTagEditor defaultValue={["CREATOR", "VIDEO"]} ariaLabel="Tag editor box specimen" /></StudioTagEditorBox></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSpectrumIcon"><span>Spectrum Icon · STANDARD</span><StudioSpectrumIcon icon={<Info aria-hidden="true" />} spectrum="purple" size="standard" label="purple spectrum icon" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioMetricIcon"><span>Metric Icon · STANDARD</span><StudioMetricIcon metric={(Object.keys(STUDIO_METRIC_ICON_SET) as (keyof typeof STUDIO_METRIC_ICON_SET)[])[0]} size="standard" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioIconBadge"><span>Icon Badge · STANDARD</span><StudioIconBadge icon={<Sparkles aria-hidden="true" />} spectrum="purple" size="standard">AI insight</StudioIconBadge></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioLedBadgeTab">
          <span>LED Badge / Tab · COMPACT TWO-LINE SYSTEM</span>
          <div className="grid grid-cols-4 gap-0 bg-white">{[{label:"BRAIN STATUS",firstLine:"BRAIN",secondLine:"STATUS",tone:"green" as const},{label:"PROMPT LIBRARY",firstLine:"PROMPT",secondLine:"LIBRARY",tone:"pink" as const},{label:"CHANNEL CONTEXT",firstLine:"CHANNEL",secondLine:"CONTEXT",tone:"green" as const},{label:"CAPABILITIES BROWSER",firstLine:"CAPABILITIES",secondLine:"BROWSER",tone:"cyan" as const}].map((item,index)=><StudioLedBadgeTab key={item.label} mode="tab" sizeVariant="compact" label={item.label} firstLine={item.firstLine} secondLine={item.secondLine} tone={item.tone} active={index===0} led={index===0||index===2?"solid":"rainbow"} animation={(["steady","prism","radar","flare2"] as const)[index]} onClick={() => undefined} />)}</div>
          <span>LED ANIMATION STATES · ALL FIVE REFERENCE STYLES</span>
          <div className="flex flex-wrap items-center gap-2">{([{label:"PRISM",animation:"prism"},{label:"RADAR",animation:"radar"},{label:"FLARE",animation:"flare2"},{label:"STEADY",animation:"steady"},{label:"BLINK",animation:"blink"}] as const).map((item)=><StudioLedBadgeTab key={item.animation} mode="badge" label={item.label} sizeVariant="compact" tone="cyan" led="rainbow" animation={item.animation} />)}</div>
          <span>LED STATES · OFF / SOLID / RAINBOW</span>
          <div className="flex flex-wrap items-center gap-2"><StudioLedBadgeTab label="OFF" led="off" animation="steady" /><StudioLedBadgeTab label="SOLID" tone="green" led="solid" animation="steady" /><StudioLedBadgeTab label="RAINBOW" led="rainbow" animation="prism" /></div>
          <span>LED BADGE · SOLID + RAINBOW</span>
          <div className="vt-catalog-brain-status-badges__group">
            <StudioLedBadgeTab mode="badge" label="READY" tone="green" led="solid" animation="steady" />
            <StudioLedBadgeTab mode="badge" label="THINKING" tone="cyan" led="rainbow" animation="prism" />
          </div>
          <span>FLUSH NAVIGATION · FOUR TABS / ONE ACTIVE</span>
          <div className="vt-studio-led-badge-tab-row">
            {([{label:"CHAT",secondLine:"ASK",tone:"cyan" as const},{label:"MY BRAIN",secondLine:"PROFILE",tone:"purple" as const},{label:"REVIEW",secondLine:"LEARNING",tone:"yellow" as const},{label:"CONTROLS",secondLine:"ACCESS",tone:"green" as const}]).map((tab,index)=><StudioLedBadgeTab key={tab.label} mode="tab" label={tab.label} firstLine={tab.label} secondLine={tab.secondLine} tone={tab.tone} led="solid" animation="steady" active={index===0} onClick={() => undefined} />)}
          </div>
          <span>MOTION STATES · STEADY / PRISM / RADAR / FLARE2 / BLINK</span>
          <div className="vt-catalog-brain-status-badges__group">
            {([{label:"STEADY",animation:"steady" as const},{label:"PRISM",animation:"prism" as const},{label:"RADAR",animation:"radar" as const},{label:"FLARE2",animation:"flare2" as const},{label:"BLINK",animation:"blink" as const}]).map((item)=><StudioLedBadgeTab key={item.animation} mode="badge" label={item.label} tone="cyan" led="rainbow" animation={item.animation} />)}
          </div>
        </div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioBrainStatusIndicator"><span>Brain Status Indicator · STANDARD</span><StudioBrainStatusIndicator status="running" label="BRAIN RUNNING" pulse={false} /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioBrainStatusBadge"><span>Brain Status Badge · STANDARD</span><StudioBrainStatusBadge label="READY" tone="green" appearance="tinted" /></div>
        <h4 className="vt-confirmed-representative-heading">SWITCHES / TOGGLES / RADIO / CHECKBOX</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSwitch"><span>Switch · STANDARD</span><StudioSwitch shape="round" skin="solid" checked={false} aria-label="Switch standard specimen" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="Studioswitch"><span>Studioswitch · STANDARD ALIAS</span><Studioswitch shape="round" skin="solid" checked={compatSwitchValue} onClick={() => setCompatSwitchValue(value => !value)} aria-label="Studioswitch compatibility specimen" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioRadio"><span>Radio · STANDARD</span><StudioRadio skin="solid" checked={compatRadioValue} onClick={() => setCompatRadioValue(value => !value)} sizeVariant="standard" aria-label="Radio standard specimen" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCheckbox"><span>Checkbox · STANDARD</span><StudioCheckbox skin="solid" checked={compatCheckValue} onClick={() => setCompatCheckValue(value => !value)} sizeVariant="standard" aria-label="Checkbox standard specimen" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioXCheckbox"><span>X Checkbox · STANDARD</span><StudioXCheckbox skin="solid" checked={compatXValue} onClick={() => setCompatXValue(value => !value)} sizeVariant="standard" aria-label="X checkbox standard specimen" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-design="StudioSwitchFourSkinRows"><span>SWITCH · ROUND + RECTANGULAR · FOUR SKINS</span><ConfirmedSwitchVariantRows /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-design="StudioChoiceFourSkinRows"><span>RADIO / CHECKBOX / X CHECKBOX · FOUR SKINS</span><ConfirmedChoiceVariantRows /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioChoice"><span>StudioChoice · CANONICAL FACE · STANDARD</span><StudioChoice kind="checkbox" mark="check" checked={compatCheckValue} sizeVariant="standard" onClick={() => setCompatCheckValue(value => !value)} aria-label="StudioChoice canonical face standard specimen" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioArrowToggle"><span>Arrow Toggle · STANDARD</span><StudioArrowToggle size="standard" value={arrowValue} options={options} onValueChange={setArrowValue} ariaLabel="Arrow toggle standard specimen" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="Studiotoggle"><span>Studiotoggle · STANDARD ALIAS</span><Studiotoggle value={compatToggleValue} onValueChange={setCompatToggleValue} aria-label="Studiotoggle compatibility specimen" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSideToggle"><span>Side Toggle · STANDARD</span><StudioSideToggle size="standard" value={sideValue} options={["LOW", "MID", "HIGH"]} onValueChange={setSideValue} ariaLabel="Side toggle standard representative" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDoubleSideToggle"><span>Double Side Toggle · STANDARD</span><StudioDoubleSideToggle size="standard" variant="v1" left={{ value: doubleLeft, options: ["SOURCE", "INPUT", "ORIGIN"], onValueChange: setDoubleLeft, ariaLabel: "Double side toggle left representative" }} right={{ value: doubleRight, options: ["TARGET", "OUTPUT", "DESTINATION"], onValueChange: setDoubleRight, ariaLabel: "Double side toggle right representative" }} /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioLabeledDoubleSideToggle"><span>Labeled Double Side Toggle · SORT BY</span><StudioLabeledDoubleSideToggle size="standard" centerLabel="SORT BY:" left={{ value: labeledLeft, options: ["CREATED", "UPDATED", "PUBLISHED"], onValueChange: setLabeledLeft, ariaLabel: "Labeled toggle left representative" }} right={{ value: labeledRight, options: ["VIEWS", "LIKES", "COMMENTS"], onValueChange: setLabeledRight, ariaLabel: "Labeled toggle right representative" }} /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioBarToggle"><span>Bar Toggle · STANDARD</span><StudioBarToggle size="standard" value={barValue} onValueChange={setBarValue} ariaLabel="Bar toggle standard representative" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioBarToggleTooltip"><span>Bar Toggle Tooltip · 40%</span><span style={{ position: "relative", display: "inline-flex", minHeight: 44, minWidth: 72, alignItems: "center", justifyContent: "center" }}><StudioBarToggleTooltip className="is-specimen" value={40} /></span></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioWordToggle"><span>Word Toggle · STANDARD</span><StudioWordToggle value={wordValue} onValueChange={setWordValue} aria-label="Word toggle standard representative" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioVerticalWordToggle"><span>Vertical Word Toggle · STANDARD</span><StudioVerticalWordToggle sizeVariant="standard" value={verticalWordValue} onValueChange={setVerticalWordValue} aria-label="Vertical word toggle representative" /></div>
        <h4 className="vt-confirmed-representative-heading">STUDIO COUNTERS · THREE LAYOUTS</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCounter" data-vt-counter-layout="split-left"><span>Studio Counters · SPLIT LEFT · STANDARD</span><StudioCounter layout="left" size="standard" value={leftCounterRepValue} onValueChange={setLeftCounterRepValue} min={0} max={100} ariaLabel="Studio counter split-left representative" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCounter" data-vt-counter-layout="split-right"><span>Studio Counters · SPLIT RIGHT · STANDARD</span><StudioCounter layout="right" size="standard" value={sideCounterValue} onValueChange={setSideCounterValue} min={0} max={100} ariaLabel="Studio counter split-right representative" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCounter" data-vt-counter-layout="double-split"><span>Studio Counters · DOUBLE SPLIT · STANDARD</span><StudioCounter size="standard" value={counterValue} onValueChange={setCounterValue} min={0} max={100} ariaLabel="Studio counter double-split representative" /></div>
        
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioLeftWordCounter"><span>Left Word Counter · STANDARD</span><StudioLeftWordCounter size="standard" value={leftWordValue} onValueChange={setLeftWordValue} ariaLabel="Studio left word counter standard specimen" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDoubleSplitWordCounter"><span>Double-Split Word Counter · STANDARD</span><StudioDoubleSplitWordCounter size="standard" value={doubleWordCounterValue} onValueChange={setDoubleWordCounterValue} ariaLabel="Double-split word counter standard representative" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDoubleSplitSideTextCounter"><span>Double Split Side Text Counter · STANDARD</span><StudioDoubleSplitSideTextCounter size="standard" actionSide="left" value={doubleSplitSideTextValue} onValueChange={setDoubleSplitSideTextValue} resetValue="42" ariaLabel="Double split side text counter standard representative" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDoubleSplitSideCounter"><span>Double Split Side Counter · STANDARD</span><StudioDoubleSplitSideCounter size="standard" actionSide="right" value={doubleSplitSideNumberValue} onValueChange={setDoubleSplitSideNumberValue} resetValue={24} ariaLabel="Double split side number counter standard representative" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDoubleSplitBarToggle" data-vt-counter-layout="double-split"><span>Double Split Bar Toggle · STANDARD</span><StudioDoubleSplitBarToggle size="standard" value={barValue} onValueChange={setBarValue} ariaLabel="Double split bar toggle standard representative" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-design="StudioDoubleSplitBarToggleReset" data-vt-library-component="StudioDoubleSplitBarToggle"><span>Double Split Bar Toggle · RESET LEFT + DIVIDED CHEVRONS RIGHT</span><StudioDoubleSplitBarToggle size="standard" actionSide="right" resetValue={barResetValue} value={barValue} onValueChange={setBarValue} ariaLabel="Double split bar toggle with circular reset left and divided chevrons right" /></div>
        <h4 className="vt-confirmed-representative-heading">STUDIO SLIDERS · THREE LAYOUTS</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSlider" data-vt-slider-layout="left"><span>Studio Slider · SPLIT LEFT · STANDARD</span><StudioSlider layout="left" size="standard" value={sliderValue} onValueChange={setSliderValue} min={0} max={100} ariaLabel="Studio slider split-left representative" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSlider" data-vt-slider-layout="split-right"><span>Studio Slider · SPLIT RIGHT · STANDARD</span><StudioSlider layout="right" size="standard" value={sliderValue} onValueChange={setSliderValue} min={0} max={100} ariaLabel="Studio slider split-right representative" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSlider" data-vt-slider-layout="double-split"><span>Studio Slider · DOUBLE SPLIT · STANDARD</span><StudioSlider layout="double" size="standard" value={sliderValue} onValueChange={setSliderValue} min={0} max={100} ariaLabel="Studio slider double-split representative" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSlider" data-vt-library-design="StudioSliderResetLeftCounterRight" data-vt-slider-layout="double-split-reset"><span>Studio Slider · RESET LEFT + DIVIDED CHEVRONS RIGHT · STANDARD</span><StudioSlider layout="double" leftControls="reset" rightControls="counter" resetValue={sliderResetValue} value={sliderValue} onValueChange={setSliderValue} min={0} max={100} ariaLabel="Studio slider with circular reset left and divided chevrons right" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDoubleSplitSlider"><span>StudioDoubleSplitSlider · COMPATIBILITY ALIAS · STANDARD</span><StudioDoubleSplitSlider size="standard" value={sliderValue} onValueChange={setSliderValue} min={0} max={100} ariaLabel="Studio double split slider compatibility alias representative" /></div>
        <h4 className="vt-confirmed-representative-heading">DROPDOWNS</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDropdown"><span>Studio Dropdown · STANDARD</span><StudioDropdown sizeVariant="standard" ariaLabel="Studio dropdown standard specimen" defaultValue="balanced" options={dropdownOptions} /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitLeftDropdown"><span>Split Left Dropdown · STANDARD</span><StudioSplitLeftDropdown sizeVariant="standard" ariaLabel="Split left dropdown standard specimen" defaultValue="balanced" options={dropdownOptions} /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioLegendMultiDropdown"><span>Legend Multi Dropdown · STANDARD</span><StudioLegendMultiDropdown label="VIDEOS" sizeVariant="standard" accessibleLabel="Legend multi dropdown standard specimen" defaultValue={["videos"]} options={[
          { value: "videos", label: "VIDEOS" }, { value: "shorts", label: "SHORTS" },
          { value: "live", label: "LIVE" }, { value: "premieres", label: "PREMIERES" },
          { value: "playlists", label: "PLAYLISTS" }, { value: "community", label: "COMMUNITY" },
          { value: "podcasts", label: "PODCASTS" }, { value: "clips", label: "CLIPS" },
          { value: "streams", label: "STREAMS" }, { value: "archived", label: "ARCHIVED" },
        ]} /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioVideoCatalogDropdown"><span>Video Catalog Dropdown · STANDARD</span><StudioVideoCatalogDropdown label="Video catalog standard specimen" options={CATALOG_DROPDOWN_VIDEOS} defaultValue="catalog-2" sizeVariant="standard" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioChevronLeftDropdown"><span>CHEVRON SPLIT-LEFT DROPDOWN · STANDARD</span><StudioChevronLeftDropdown label="Chevron split-left dropdown" options={[...CHEVRON_DROPDOWN_OPTIONS]} defaultValue="a" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioChevronRightDropdown"><span>CHEVRON SPLIT-RIGHT DROPDOWN · STANDARD</span><StudioChevronRightDropdown label="Chevron split-right dropdown" options={[...CHEVRON_DROPDOWN_OPTIONS]} defaultValue="a" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioIconChevronDropdown"><span>DOUBLE SPLIT DROPDOWN · ICON LEFT + CHEVRON RIGHT</span><StudioIconChevronDropdown label="Icon and chevron dropdown" options={[...CHEVRON_DROPDOWN_OPTIONS]} defaultValue="a" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioTagInputEditor"><span>Tag Input Editor · STANDARD</span><StudioTagInputEditor variant="closeable" sizeVariant="standard" defaultValue={["EDITING", "SHORTS"]} /></div>
        <h4 className="vt-confirmed-representative-heading">MODULES & FRAMES</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioTopSplitModule"><span>Top Split Module · STANDARD</span><StudioTopSplitModule title="MODULE HEADER" split="double" startIcon={<Home aria-hidden="true" />} endIcon={<Settings2 aria-hidden="true" />} sizeVariant="standard"><p>Production top-split module body.</p></StudioTopSplitModule></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCollapsingSplitModule" data-vt-state="open"><span>Collapsing Split Module · STANDARD · OPEN</span><StudioCollapsingSplitModule title="COLLAPSING MODULE" split="double" startIcon={<Info aria-hidden="true" />} sizeVariant="standard" defaultOpen><p>Expanded body separated from its header by the required horizontal divider.</p><StudioInterModule title="INNER SECTION" sizeVariant="standard" defaultOpen><p>Inner section content.</p></StudioInterModule></StudioCollapsingSplitModule></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCollapsingSplitModule" data-vt-state="closed"><span>Collapsing Split Module · STANDARD · CLOSED</span><StudioCollapsingSplitModule title="COLLAPSING MODULE" split="double" startIcon={<Info aria-hidden="true" />} sizeVariant="standard" defaultOpen={false}><p>Collapsed body is hidden; shell keeps the bottom perimeter aligned with the header divider.</p></StudioCollapsingSplitModule></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCollapsingTwoLineModule"><span>Collapsing Two-Line Module · STANDARD</span><StudioCollapsingTwoLineModule title="CREATOR SETTINGS" description="Identity and publishing preferences" split="double" sizeVariant="standard" defaultOpen><p>Two-line collapsible module body.</p></StudioCollapsingTwoLineModule></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioInterModule"><span>InterModule · STANDARD REPRESENTATIVE</span><StudioInterModule className="vt-studio-inter-host--bleed" title="INTERMODULE" startIcon={<Home aria-hidden="true" />} sizeVariant="standard" defaultOpen><p className="vt-confirmed-intermodule-prompt">Production intermodule with its rails extending to the containing module's inner borders.</p></StudioInterModule></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioTwoLineInterModule"><span>Two-Line InterModule · STANDARD</span><StudioTwoLineInterModule title="CHANNEL SETTINGS" description="Identity and publishing preferences" startIcon={<Settings2 aria-hidden="true" />} sizeVariant="standard" defaultOpen><p>Two-line production intermodule specimen.</p></StudioTwoLineInterModule></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioMultiSectionModule"><span>Multi Section Module · STANDARD</span><StudioMultiSectionModule sizeVariant="standard" accessibleLabel="Multi section module specimen" items={[{ label: "OVERVIEW", icon: <Home aria-hidden="true" />, content: <p>Overview content.</p> }, { label: "SCHEDULE", icon: <Info aria-hidden="true" />, content: <p>Schedule content.</p> }, { label: "METADATA", icon: <Settings2 aria-hidden="true" />, content: <p>Metadata content.</p> }]} /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioToneIconTitleModule"><span>Tone Icon Title Module · SPLIT-LEFT</span><StudioToneIconTitleModule tone="analytics" icon={<Check aria-hidden="true" />} title="Upload verified" subtitle="Tone-based split-left icon + title module." size="standard" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSpectrumSurface"><span>Spectrum Surface · STANDARD</span><StudioSpectrumSurface title="SPECTRUM SURFACE" size="standard"><p style={{ margin: 0 }}>Full-bleed gradient panel with a spectrum divider.</p></StudioSpectrumSurface></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDailyOracleModule"><span>Daily Oracle Module · STANDARD</span><StudioDailyOracleModule title="Daily Oracle" body="Your recent uploads are building a stronger returning-viewer pattern." actionIcon={<Sparkles aria-hidden="true" />} actionAriaLabel="Open Daily Oracle insight" size="standard" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioInteractiveChecklist"><span>Interactive Checklist · STANDARD</span><StudioInteractiveChecklist title="LAUNCH CHECKLIST" size="standard" items={[{ id: "thumb", label: "Thumbnail approved", description: "Final art exported", badge: "HIGH", badgeTone: "high", checked: true }, { id: "title", label: "Title locked", badge: "TODAY", badgeTone: "today" }, { id: "schedule", label: "Schedule premiere", badgeTone: "neutral" }]} /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioUploadFrame"><span>Upload Frame · STANDARD REPRESENTATIVE</span><StudioUploadFrame prompt="UPLOAD IMAGE OR VIDEO" aria-label="Upload frame standard specimen" /></div>
        <h4 className="vt-confirmed-representative-heading">ACCORDIONS & LAYOUT</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitAccordion"><span>Split Accordion · STANDARD</span><StudioSplitAccordion sizeVariant="standard" accessibleLabel="Confirmed split accordion" items={[{accessibleLabel:"OVERVIEW",icon:<Home aria-hidden="true" />,content:<p>Overview section content.</p>},{accessibleLabel:"SETTINGS",icon:<Settings2 aria-hidden="true" />,content:<p>Settings section content.</p>},{accessibleLabel:"STATUS",icon:<Info aria-hidden="true" />,content:<p>Status section content.</p>}]} /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioPanelModule"><span>Panel Module · STANDARD</span><StudioPanelModule size="standard" items={[{label:"OVERVIEW",icon:<Home aria-hidden="true" />,content:<p>Overview panel content rendered by StudioPanelModule.</p>},{label:"SETTINGS",icon:<Settings2 aria-hidden="true" />,content:<p>Settings panel content rendered by StudioPanelModule.</p>},{label:"STATUS",icon:<Info aria-hidden="true" />,content:<p>Status panel content rendered by StudioPanelModule.</p>}]}/></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioBetaButtonDesignModule"><span>Beta Button Design Module · STANDARD</span><StudioBetaButtonDesignModule note="Scoped shadow and hover/press travel; canonical buttons stay flat." /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioComponentGrid"><span>StudioComponentGrid · STANDARD</span><StudioComponentGrid cols={2} rows={2} size="standard" aria-label="Studio component grid specimen"><div data-vt-library-component="StudioComponentGridCell"><StudioComponentGridCell col={1} row={1}>GRID CELL · 1×1</StudioComponentGridCell></div><div data-vt-library-component="StudioComponentGridRow"><StudioComponentGridRow row={2}>GRID ROW · FULL WIDTH</StudioComponentGridRow></div></StudioComponentGrid></div>
        <h4 className="vt-confirmed-representative-heading">CALENDAR</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCalendarEventChip"><span>Calendar Event Chip · STANDARD</span><StudioCalendarEventChip label="PUBLISH VIDEO" kind="publish" status="READY" selected /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCalendarMultiDayBar"><span>Calendar Multi-Day Bar · TIMELINE / 20PX</span><StudioCalendarMultiDayBar label="CAMPAIGN WINDOW" kind="milestone" status="DAY 1–3" segment="start" channelWide /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCalendarThumbnailEventChip"><span>Calendar Thumbnail Event Chip · TIMELINE / 20PX</span><StudioCalendarThumbnailEventChip label="NEW VIDEO · CREATOR UPDATE" kind="publish" status="SCHEDULED" selected /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCalendarMediaRail"><span>Calendar Media Rail · STANDARD REPRESENTATIVE</span><StudioCalendarMediaRail label="Campaign thumbnail and event" aspectRatio="16:9" split="double" leftLabel="MEDIA" rightLabel="PUBLISH" /></div>
        <h4 className="vt-confirmed-representative-heading">OVERLAYS & FEEDBACK</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioTooltip"><span>Tooltip · STANDARD</span><StudioTooltip label="Add to project"><StudioButton sizeVariant="compact">HOVER ME</StudioButton></StudioTooltip></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioPopover"><span>Popover · STANDARD</span><StudioPopover trigger={<StudioButton sizeVariant="compact">FILTERS</StudioButton>}><div>Popover content</div></StudioPopover></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioAlert"><span>Alert · WARNING + DANGER + INFO</span>
          <StudioAlert tone="warning" title="API quota 90% used" action={{ label: "Details", onClick: () => undefined }}>Uploads pause at 100%.</StudioAlert>
          <StudioAlert tone="danger" title="Channel auth expired" onDismiss={() => undefined}>Reconnect to keep syncing.</StudioAlert>
          <StudioAlert tone="info" title="Scheduled">Publishes at 6 PM.</StudioAlert>
        </div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioModal"><span>Modal · DESTRUCTIVE CONFIRM</span>
          <StudioButton sizeVariant="compact" onClick={() => setRepModalOpen(true)}>OPEN MODAL</StudioButton>
          <StudioModal open={repModalOpen} onClose={() => setRepModalOpen(false)} title="Delete video?" tone="danger" actions={<><StudioButton sizeVariant="compact" onClick={() => setRepModalOpen(false)}>CANCEL</StudioButton><StudioButton sizeVariant="compact" onClick={() => setRepModalOpen(false)}>DELETE</StudioButton></>}>This cannot be undone.</StudioModal>
        </div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDrawer"><span>Drawer · RIGHT EDGE SHEET</span>
          <StudioButton sizeVariant="compact" onClick={() => setRepDrawerOpen(true)}>OPEN DRAWER</StudioButton>
          <StudioDrawer open={repDrawerOpen} onClose={() => setRepDrawerOpen(false)} title="Video details">Details panel body.</StudioDrawer>
        </div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioToastStack"><span>Toast Stack · PUSH TOASTS</span>
          <StudioButton sizeVariant="compact" onClick={() => repPushToast({ tone: "success", title: "Saved", message: "Project updated", durationMs: 4000 })}>PUSH TOAST</StudioButton>
          <StudioToastStack toasts={repToasts} onDismiss={repDismissToast} inline />
        </div>
        <h4 className="vt-confirmed-representative-heading">DATA VISUAL & MEDIA</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDataVisualModule"><span>Data Visual Module · STANDARD</span>
          <StudioDataVisualModule railIcon="R" title="Shorts Retention" subtitle="Average view duration by second"
            controllerRows={[[<StudioArrowToggle key="a" size="compact" value={arrowValue} options={options} onValueChange={setArrowValue} ariaLabel="Data visual range representative" />]]}
            stats={[{ label: "AVG VIEWED", value: "72%", tone: "accent" }, { label: "STAYED", value: "58%" }, { label: "SWIPED AWAY", value: "42%", tone: "warn" }]}
            insight={{ tag: "INSIGHT", text: "Retention drops sharply after second 3." }}>
            <svg viewBox="0 0 400 120" width="100%" height="120" role="img" aria-label="Retention curve stand-in"><polyline points="0,20 40,28 80,44 120,60 160,64 200,72 240,80 280,84 320,92 360,96 400,100" fill="none" stroke="#000" strokeWidth="3" /></svg>
          </StudioDataVisualModule>
        </div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioVideoStandIn"><span>Video Stand-In · TONES 0 – 3 · 16:9</span>
          <div style={{ display: "flex", gap: 8 }}>{[0, 1, 2, 3].map(tone => <div key={tone} style={{ width: 160, aspectRatio: "16 / 9", position: "relative", border: "3px solid #000", overflow: "hidden" }}><StudioVideoStandIn tone={tone} /></div>)}</div>
        </div>
        <h4 className="vt-confirmed-representative-heading">COMPOSITIONS</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioPublishingCard"><span>Publishing Card · STANDARD</span><StudioPublishingCard sizeVariant="standard" title="A CREATOR UPDATE" description="A representative publishing workflow card." tags={["VIEWTUBE", "CREATOR UPDATE"]} /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioLayoutBuilder"><span>Layout Builder · STANDARD</span><StudioLayoutBuilder /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioConfirmedModuleLayoutBuilder"><span>Module Layout Builder · STANDARD</span><StudioConfirmedModuleLayoutBuilder /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioComponentGrid-direct-2x2">
          <span>Studio Component Grid · 2×2 Direct Primitive Composition</span>
          <StudioComponentGrid cols={2} rows={2} size="standard" aria-label="Direct primitive two by two component grid">
            <StudioComponentGridCell><StudioCounter layout="left" size="standard" value={counterValue} onValueChange={setCounterValue} min={0} max={100} ariaLabel="Direct primitive grid counter" /></StudioComponentGridCell>
            <StudioComponentGridCell><StudioSideToggle size="standard" value={sideValue} options={["LOW", "MID", "HIGH"]} onValueChange={setSideValue} ariaLabel="Direct primitive grid side toggle" /></StudioComponentGridCell>
            <StudioComponentGridCell><StudioDropdown sizeVariant="standard" defaultValue="balanced" options={dropdownOptions} ariaLabel="Direct primitive grid dropdown" /></StudioComponentGridCell>
            <StudioComponentGridCell><StudioButton sizeVariant="standard">ACTION CELL</StudioButton></StudioComponentGridCell>
          </StudioComponentGrid>
        </div>
        
        <div className="vt-confirmed-variant is-full-row">
          <span>NEW PRIMITIVE BUILDING BLOCKS · STANDARD</span>
          <ConfirmedNewDesignSpecimens />
        </div>
      </div>
    </Family>
  )
}

const ConfirmedStudioCounterFamily: React.FC = () => {
  const [supremePrimary, setSupremePrimary] = React.useState(22)
  const [standardPrimary, setStandardPrimary] = React.useState(22)
  const [miniPrimary, setMiniPrimary] = React.useState(3)
  const [compactPrimary, setCompactPrimary] = React.useState(3)
  const [microPrimary, setMicroPrimary] = React.useState(7)
  const [leftValues, setLeftValues] = React.useState([22, 22, 3, 3, 7])
  const [rightValues, setRightValues] = React.useState([22, 22, 3, 3, 7])
  return (
    <Family
      title="Studio Counters · Split Left / Split Right / Double Split · Five Sizes"
      nonDefaultSettings={[
        "One counter family with three visual layouts: Split Left, Split Right, and Double Split; all expose the same bounded numeric increment/decrement behavior.",
        "Split Left places the vertically divided up/down action rail on the left; Split Right mirrors it on the right; Double Split uses left/right horizontal action cells at both ends.",
        "All layouts share the Studio split-shell geometry, five canonical size tiers, hold-repeat behavior, and 0–100 specimen range.",
        "Split Left, Split Right, and Double Split are layout variants of the single StudioCounter primitive; no separate counter design families are catalogued.",
        "The stepper chevron action is imported from the double-split word counter: one shared chevron button at 82% of the control height with a 3.75 stroke, transparent faces, and no rail border.",
      ]}
      provenance={<Provenance primitive="StudioCounter (layout: left | right | double)" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css + src/styles/studio-split-foundation.css" tokens="60px / 44px / 28px / 20px / 12px · shared split-shell · left / right / double layouts · bounded numeric stepping." imports={["src/studio-ui/primitives/StudioControls.tsx"]} />}
    >
      <div className="vt-confirmed-variant is-full-row vt-confirmed-counter-row" data-vt-library-component="StudioCounter">
        <div className="vt-confirmed-counter-size-rows">
          <div className="vt-confirmed-counter-size-row"><small>60px SUPREME</small><div className="vt-confirmed-counter-pair"><StudioCounter value={supremePrimary} onValueChange={setSupremePrimary} size="supreme" min={0} max={100} ariaLabel="Supreme counter" /></div></div>
          <div className="vt-confirmed-counter-size-row"><small>44px STANDARD</small><div className="vt-confirmed-counter-pair"><StudioCounter value={standardPrimary} onValueChange={setStandardPrimary} size="standard" min={0} max={100} ariaLabel="Standard counter" /></div></div>
          <div className="vt-confirmed-counter-size-row"><small>28px COMPACT</small><div className="vt-confirmed-counter-pair"><StudioCounter value={compactPrimary} onValueChange={setCompactPrimary} size="compact" min={0} max={100} ariaLabel="Compact counter" /></div></div>
          <div className="vt-confirmed-counter-size-row"><small>20px MINI</small><div className="vt-confirmed-counter-pair"><StudioCounter value={miniPrimary} onValueChange={setMiniPrimary} size="mini" min={0} max={100} ariaLabel="Mini counter" /></div></div>
          <div className="vt-confirmed-counter-size-row"><small>12px MICRO</small><div className="vt-confirmed-counter-pair"><StudioCounter value={microPrimary} onValueChange={setMicroPrimary} size="micro" min={0} max={100} ariaLabel="Micro counter" /></div></div>
        </div>
      </div>
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCounter" data-vt-counter-layout="split-left">
        <strong>STUDIO COUNTERS · SPLIT LEFT</strong>
        <div className="vt-confirmed-counter-size-rows">
          {(["supreme", "standard", "compact", "mini", "micro"] as const).map((size, index) => <div className="vt-confirmed-counter-size-row" key={size}><small>{["60px SUPREME", "44px STANDARD", "28px COMPACT", "20px MINI", "12px MICRO"][index]}</small><StudioCounter layout="left" value={leftValues[index]} onValueChange={next => setLeftValues(current => current.map((value, item) => item === index ? next : value))} size={size} min={0} max={100} ariaLabel={size + " split-left counter"} /></div>)}
        </div>
      </div>
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCounter" data-vt-counter-layout="split-right">
        <strong>STUDIO COUNTERS · SPLIT RIGHT</strong>
        <div className="vt-confirmed-counter-size-rows">
          {(["supreme", "standard", "compact", "mini", "micro"] as const).map((size, index) => <div className="vt-confirmed-counter-size-row" key={size}><small>{["60px SUPREME", "44px STANDARD", "28px COMPACT", "20px MINI", "12px MICRO"][index]}</small><StudioCounter layout="right" value={rightValues[index]} onValueChange={next => setRightValues(current => current.map((value, item) => item === index ? next : value))} size={size} min={0} max={100} ariaLabel={size + " split-right counter"} /></div>)}
        </div>
      </div>
    </Family>
  )
}


const ConfirmedStudioSliderFamily: React.FC = () => {
  const [values, setValues] = React.useState({
    left: [62, 62, 38, 38, 7],
    right: [62, 62, 38, 38, 7],
    double: [62, 62, 38, 38, 7],
  })
  const sizes = ["supreme", "standard", "compact", "mini", "micro"] as const
  const labels = ["60px SUPREME", "44px STANDARD", "28px COMPACT", "20px MINI", "12px MICRO"]
  const update = (layout: "left" | "right" | "double", index: number, next: number) => {
    setValues(current => ({ ...current, [layout]: current[layout].map((value, item) => item === index ? next : value) }))
  }
  return (
    <Family
      title="Studio Slider · Split Left / Split Right / Double Split · Five Sizes"
      nonDefaultSettings={[
        "One canonical StudioSlider exposes Split Left, Split Right, and Double Split through its layout prop.",
        "The left and right layouts place the paired up/down counter rail on the corresponding side; double split retains the counter rail and live numeric readout.",
        "All three layouts share the L1 range track, rectangular v2 handle, bounded range behavior, hold-repeat stepping, and five canonical size tiers.",
      ]}
      provenance={<Provenance primitive="StudioSlider (layout: left | right | double) · StudioDoubleSplitSlider (compatibility alias)" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css + src/styles/studio-split-foundation.css" tokens="60px / 44px / 28px / 20px / 12px · shared split-shell · left / right / double layouts · bounded range input." imports={["src/studio-ui/primitives/StudioControls.tsx"]} />}
    >
      {(["left", "right", "double"] as const).map(layout => (
        <div className="vt-confirmed-variant is-full-row vt-confirmed-counter-row" data-vt-library-component="StudioSlider" data-vt-slider-layout={layout} key={layout}>
          <strong>STUDIO SLIDER · {layout === "left" ? "SPLIT LEFT" : layout === "right" ? "SPLIT RIGHT" : "DOUBLE SPLIT"}</strong>
          <div className="vt-confirmed-counter-size-rows">
            {sizes.map((size, index) => <div className="vt-confirmed-counter-size-row" key={size}><small>{labels[index]}</small><div className="vt-confirmed-slider-pair"><StudioSlider layout={layout} value={values[layout][index]} onValueChange={next => update(layout, index, next)} size={size} min={0} max={100} ariaLabel={size + " " + layout + " slider"} /></div></div>)}
          </div>
        </div>
      ))}
    </Family>
  )
}

const ConfirmedStudioSideTextCounterFamily: React.FC = () => {
  const [values, setValues] = React.useState(["36", "36", "36", "36", "36"])
  const sizes = ["supreme", "standard", "compact", "mini", "micro"] as const
  const labels = ["60px SUPREME", "44px STANDARD", "28px COMPACT", "20px MINI", "12px MICRO"]
  return (
    <Family
      title="StudioSideTextCounter · Editable Text + Numeric Stepper · Five Sizes"
      nonDefaultSettings={[
        "The value face is the canonical single-line StudioTextInput; users can type arbitrary text or numeric values.",
        "The stacked right rail increments and decrements numeric text using the shared counter hold-repeat behavior.",
        "All five canonical size tiers inherit the global field border, inset stroke, typography, fill, caret, and focus contract.",
      ]}
      provenance={<Provenance primitive="StudioSideTextCounter" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css + src/styles/studio-control-fields.css" tokens="60px / 44px / 28px / 20px / 12px · editable text face · right square counter rail." imports={["src/studio-ui/primitives/StudioControls.tsx", "src/styles/studio-control-fields.css"]} />}
    >
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSideTextCounter">
        <div className="vt-confirmed-counter-size-rows">
          {sizes.map((size, index) => <div className="vt-confirmed-counter-size-row" key={size}><small>{labels[index]}</small><StudioSideTextCounter value={values[index]} onValueChange={next => setValues(current => current.map((value, item) => item === index ? next : value))} size={size} min={0} max={100} step={1} ariaLabel={size + " side text counter specimen"} placeholder="TYPE TEXT OR NUMBER" /></div>)}
        </div>
      </div>
    </Family>
  )
}



const ConfirmedStudioDoubleSideTextCounterFamily: React.FC = () => {
  const [lefts, setLefts] = React.useState(["120", "120", "120", "120", "120"])
  const [rights, setRights] = React.useState(["64", "64", "64", "64", "64"])
  const sizes = ["supreme", "standard", "compact", "mini", "micro"] as const
  const labels = ["60px SUPREME", "44px STANDARD", "28px COMPACT", "20px MINI", "12px MICRO"]
  const updateAt = (setter: React.Dispatch<React.SetStateAction<string[]>>, index: number, next: string) =>
    setter(current => current.map((value, item) => item === index ? next : value))
  return (
    <Family title="StudioDoubleSideTextCounter · Two Editable Counters in the Double Side Toggle Layout · Five Sizes"
      nonDefaultSettings={[
        "Uses the Double Side Toggle frame: the left half keeps its up/down rail on the outer left edge, the right half on the outer right edge, and the two editable text faces meet at the centre divider.",
        "Each half is a full StudioSideTextCounter, so typing, hold-to-repeat and min/max clamping match the single counter.",
        "V1 draws the centre divider and V2 omits it, matching StudioDoubleSideToggle. Used for paired values such as X / Y and Width / Height.",
      ]}
      provenance={<Provenance primitive="StudioDoubleSideTextCounter" tsx="src/studio-ui/primitives/StudioValueToggles.tsx" css="src/styles/studio-control-value-toggles.css + src/styles/studio-control-system.css" tokens="60px / 44px / 28px / 20px / 12px · two editable text faces · outer left and right square counter rails · V1 / V2 divider." imports={["src/studio-ui/primitives/StudioValueToggles.tsx", "src/studio-ui/primitives/StudioControls.tsx"]} />}
    >
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDoubleSideTextCounter">
        <div className="vt-confirmed-counter-size-rows">
          {sizes.map((size, index) => <div className="vt-confirmed-counter-size-row" key={size}><small>{labels[index]}</small>
            <StudioDoubleSideTextCounter size={size} ariaLabel={`${size} double side text counter`}
              left={{ value: lefts[index], onValueChange: next => updateAt(setLefts, index, next), min: 0, max: 9999, step: 1, ariaLabel: `${size} left value`, inputMode: "numeric" }}
              right={{ value: rights[index], onValueChange: next => updateAt(setRights, index, next), min: 0, max: 9999, step: 1, ariaLabel: `${size} right value`, inputMode: "numeric" }} />
          </div>)}
        </div>
      </div>
    </Family>
  )
}


const ConfirmedStudioSideTextCounterIconFamily: React.FC = () => {
  const [values, setValues] = React.useState(["36", "36", "36", "36", "36"])
  const [actionCount, setActionCount] = React.useState(0)
  const sizes = ["supreme", "standard", "compact", "mini", "micro"] as const
  const labels = ["60px SUPREME", "44px STANDARD", "28px COMPACT", "20px MINI", "12px MICRO"]
  const activate = () => setActionCount(count => count + 1)
  return (
    <Family title="StudioSideTextCounterIcon · Editable Text + Single Icon Rail · Five Sizes"
      nonDefaultSettings={[
        "The editable text face, centered alignment, sizing, borders, inset stroke, fill, caret, and focus behavior match StudioSideTextCounter.",
        "Only the right split rail changes: the stacked increment/decrement buttons are replaced by one standard square icon rail.",
        "The icon is decorative unless an onIconClick callback is supplied; all five canonical size tiers reuse the shared Studio split-shell and icon-rail tokens.",
      ]}
      provenance={<Provenance primitive="StudioSideTextCounterIcon" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css + src/styles/studio-control-fields.css" tokens="60px / 44px / 28px / 20px / 12px · editable centered text face · single square right icon rail." imports={["src/studio-ui/primitives/StudioControls.tsx", "src/styles/studio-control-fields.css"]} />}
    >
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSideTextCounterIcon">
        <div className="vt-confirmed-counter-size-rows">
          {sizes.map((size, index) => <div className="vt-confirmed-counter-size-row" key={size}><small>{labels[index]}</small><StudioSideTextCounterIcon value={values[index]} onValueChange={next => setValues(current => current.map((value, item) => item === index ? next : value))} icon={<Search aria-hidden="true" />} iconLabel={size + " side text counter icon action"} onIconClick={activate} size={size} ariaLabel={size + " side text counter icon specimen"} placeholder="TYPE TEXT OR NUMBER" /></div>)}
        </div>
        <span aria-live="polite">ICON ACTIONS TRIGGERED: {actionCount}</span>
      </div>
    </Family>
  )
}




const SPLIT_TEXT_INPUT_SIZE_TIERS = ["supreme", "standard", "compact", "mini", "micro"] as const
const SPLIT_TEXT_INPUT_SIZE_LABELS = ["60px SUPREME", "44px STANDARD", "28px COMPACT", "20px MINI", "12px MICRO"]

const ConfirmedStudioSplitLeftTextInputFamily: React.FC = () => {
  const [values, setValues] = React.useState(["", "", "", "", ""])
  return (
    <Family title="StudioSplitLeftTextInput · Five Sizes"
      nonDefaultSettings={[
        "Single square leading icon rail with an editable, left-aligned field face.",
        "The leading rail and field use the same black perimeter, square rail geometry, and single primary inset as the SideTextCounter family.",
        "Field text is edge-flush on the right and keeps the wide block caret; the field surface never paints past the shell.",
      ]}
      provenance={<Provenance primitive="StudioSplitLeftTextInput" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css + src/styles/studio-control-fields.css" tokens="60px / 44px / 28px / 20px / 12px · one leading 1×1 rail." imports={["src/studio-ui/index.ts", "src/studio-ui/primitives/StudioControls.tsx", "src/styles/studio-control-fields.css"]} />}
    >
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitLeftTextInput">
        <div className="vt-confirmed-counter-size-rows">
          {SPLIT_TEXT_INPUT_SIZE_TIERS.map((size, index) => <div className="vt-confirmed-counter-size-row" key={size}>
            <small>{SPLIT_TEXT_INPUT_SIZE_LABELS[index]}</small>
            <StudioSplitLeftTextInput sizeVariant={size} value={values[index]} onValueChange={next => setValues(current => current.map((old, item) => item === index ? next : old))}
              leftIcon={<Search aria-hidden="true" />} ariaLabel={"split left text input " + size} placeholder="SEARCH TEXT" />
          </div>)}
        </div>
      </div>
    </Family>
  )
}

const ConfirmedStudioSplitRightTextInputFamily: React.FC = () => {
  const [values, setValues] = React.useState(["", "", "", "", ""])
  return (
    <Family title="StudioSplitRightTextInput · Five Sizes"
      nonDefaultSettings={[
        "Single square trailing icon rail with an editable, left-aligned field face.",
        "The trailing rail and field use the same black perimeter, square rail geometry, and single primary inset as the SideTextCounter family.",
        "The trailing rail is a fixed 1x1 square: the icon section is sized by the rail, so the primary fill cannot extend outside the right section.",
        "Text is edge-flush and keeps the wide block caret inside the field, with no right inset reserving space for the rail.",
      ]}
      provenance={<Provenance primitive="StudioSplitRightTextInput" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css + src/styles/studio-control-fields.css" tokens="60px / 44px / 28px / 20px / 12px · one trailing 1×1 rail." imports={["src/studio-ui/index.ts", "src/studio-ui/primitives/StudioControls.tsx", "src/styles/studio-control-fields.css"]} />}
    >
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitRightTextInput">
        <div className="vt-confirmed-counter-size-rows">
          {SPLIT_TEXT_INPUT_SIZE_TIERS.map((size, index) => <div className="vt-confirmed-counter-size-row" key={size}>
            <small>{SPLIT_TEXT_INPUT_SIZE_LABELS[index]}</small>
            <StudioSplitRightTextInput sizeVariant={size} value={values[index]} onValueChange={next => setValues(current => current.map((old, item) => item === index ? next : old))}
              rightIcon={<Check aria-hidden="true" />} ariaLabel={"split right text input " + size} placeholder="ENTER TEXT" />
          </div>)}
        </div>
      </div>
    </Family>
  )
}

const ConfirmedStudioLeftWordCounterFamily: React.FC = () => {
  const [variantValues, setVariantValues] = React.useState([1, 2, 3, 4])
  const [sizeValues, setSizeValues] = React.useState([1, 2, 3, 4, 1])
  const sizes = ["supreme", "standard", "compact", "mini", "micro"] as const
  const updateAt = (setter: React.Dispatch<React.SetStateAction<number[]>>, index: number, value: number) =>
    setter(current => current.map((previous, itemIndex) => itemIndex === index ? value : previous))
  return (
    <Family
      title="StudioLeftWordCounter · Four-State Cycle + Five Sizes"
      nonDefaultSettings={[
        "Hold-repeat increment/decrement actions use the shared left-counter timing; disabled and focus states come from the shared counter primitive.",
        "Values wrap FOUR → ONE and ONE → FOUR; face states are primary, secondary, black/primary-text, and white/primary-text.",
        "Word typography is constrained to the available face width so THREE remains readable without ellipsis.",
      ]}
      provenance={<Provenance primitive="StudioLeftWordCounter" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css + src/styles/studio-control-word-counter.css" tokens="60px / 44px / 28px / 20px / 12px · four-state cyclic domain · shared left-counter hold-repeat" imports={["src/studio-ui/primitives/StudioControls.tsx", "src/styles/studio-control-word-counter.css"]} />}
    >
      <div className="vt-confirmed-variant is-full-row vt-confirmed-counter-row" data-vt-library-component="StudioLeftWordCounter">
        <div className="vt-confirmed-counter-size-rows">
          <div className="vt-confirmed-counter-size-row"><small>ONE · PRIMARY</small><div className="vt-confirmed-counter-pair"><StudioLeftWordCounter size="standard" value={variantValues[0]} onValueChange={value => updateAt(setVariantValues, 0, value)} ariaLabel="Primary word counter specimen" /></div></div>
          <div className="vt-confirmed-counter-size-row"><small>TWO · SECONDARY</small><div className="vt-confirmed-counter-pair"><StudioLeftWordCounter size="standard" value={variantValues[1]} onValueChange={value => updateAt(setVariantValues, 1, value)} ariaLabel="Secondary word counter specimen" /></div></div>
          <div className="vt-confirmed-counter-size-row"><small>THREE · BLACK / PRIMARY TEXT</small><div className="vt-confirmed-counter-pair"><StudioLeftWordCounter size="standard" value={variantValues[2]} onValueChange={value => updateAt(setVariantValues, 2, value)} ariaLabel="Black word counter specimen" /></div></div>
          <div className="vt-confirmed-counter-size-row"><small>FOUR · WHITE / PRIMARY TEXT</small><div className="vt-confirmed-counter-pair"><StudioLeftWordCounter size="standard" value={variantValues[3]} onValueChange={value => updateAt(setVariantValues, 3, value)} ariaLabel="White word counter specimen" /></div></div>
          {sizes.map((size, index) => <div className="vt-confirmed-counter-size-row" key={size}><small>{({ supreme: "60px SUPREME", standard: "44px STANDARD", compact: "28px COMPACT", mini: "20px MINI", micro: "12px MICRO" } as const)[size]}</small><div className="vt-confirmed-counter-pair"><StudioLeftWordCounter size={size} value={sizeValues[index]} onValueChange={value => updateAt(setSizeValues, index, value)} ariaLabel={`${size} word counter specimen`} /></div></div>)}
        </div>
      </div>
    </Family>
  )
}


const STUDIO_DOUBLE_SPLIT_COUNTER_SIZES = ["supreme", "standard", "compact", "mini", "micro"] as const
const STUDIO_DOUBLE_SPLIT_COUNTER_SIZE_LABELS: Record<typeof STUDIO_DOUBLE_SPLIT_COUNTER_SIZES[number], string> = {
  supreme: "60px SUPREME", standard: "44px STANDARD", compact: "28px COMPACT", mini: "20px MINI", micro: "12px MICRO",
}

const ConfirmedStudioDoubleSplitSideCounterFamily: React.FC = () => {
  const [textValues, setTextValues] = React.useState(["42", "42", "42", "42", "42"])
  const [numberValues, setNumberValues] = React.useState([24, 24, 24, 24, 24])
  const [barValues, setBarValues] = React.useState([40, 40, 40, 40, 40])
  const updateTextAt = (index: number, value: string) => setTextValues(current => current.map((previous, itemIndex) => itemIndex === index ? value : previous))
  const updateNumberAt = (index: number, value: number) => setNumberValues(current => current.map((previous, itemIndex) => itemIndex === index ? value : previous))
  const updateBarAt = (index: number, value: number) => setBarValues(current => current.map((previous, itemIndex) => itemIndex === index ? value : previous))
  return (
    <Family
      title="Studio Double Split Side Counters · Split Action Rails + Circular Reset"
      nonDefaultSettings={[
        "Double split anatomy: the up/down action stack occupies one square rail and the circular reset button occupies the opposite rail.",
        "Two representatives per size: ACTION SIDE LEFT and ACTION SIDE RIGHT, so both rail orders ship.",
        "The circular reset button always restores the input's original setting (the mount value unless resetValue is supplied).",
        "StudioDoubleSplitBarToggle keeps the up/down stack on one rail and the slider-style number readout on the other.",
        "Available in Supreme, Standard, Compact, Mini, and Micro sizes.",
      ]}
      provenance={<Provenance primitive="StudioDoubleSplitSideTextCounter · StudioDoubleSplitSideCounter · StudioDoubleSplitBarToggle" tsx="src/studio-ui/primitives/StudioControls.tsx + src/studio-ui/primitives/StudioValueToggles.tsx" css="src/styles/studio-control-requested-refinements-2026-12-09.css" tokens="Shared Studio tier height / stroke / radius / font · square action rails · circular reset rail · five sizes." imports={["src/studio-ui/primitives/StudioControls.tsx", "src/studio-ui/primitives/StudioValueToggles.tsx", "src/styles/studio-control-requested-refinements-2026-12-09.css"]} />}
    >
      <h4 className="vt-confirmed-representative-heading">DOUBLE SPLIT SIDE TEXT COUNTER</h4>
      <div className="vt-confirmed-variant is-full-row vt-confirmed-counter-row" data-vt-library-component="StudioDoubleSplitSideTextCounter">
        <div className="vt-confirmed-counter-size-rows">
          {STUDIO_DOUBLE_SPLIT_COUNTER_SIZES.map((size, index) => (
            <div className="vt-confirmed-counter-size-row" key={`double-text-${size}`}>
              <small>{STUDIO_DOUBLE_SPLIT_COUNTER_SIZE_LABELS[size]}</small>
              <div className="vt-confirmed-counter-pair">
                <StudioDoubleSplitSideTextCounter size={size} actionSide="left" value={textValues[index]} onValueChange={value => updateTextAt(index, value)} resetValue={42} ariaLabel={`${size} double split side text counter, actions left`} />
                <StudioDoubleSplitSideTextCounter size={size} actionSide="right" value={textValues[index]} onValueChange={value => updateTextAt(index, value)} resetValue={42} ariaLabel={`${size} double split side text counter, actions right`} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <h4 className="vt-confirmed-representative-heading">DOUBLE SPLIT NUMBER COUNTER</h4>
      <div className="vt-confirmed-variant is-full-row vt-confirmed-counter-row" data-vt-library-component="StudioDoubleSplitSideCounter">
        <div className="vt-confirmed-counter-size-rows">
          {STUDIO_DOUBLE_SPLIT_COUNTER_SIZES.map((size, index) => (
            <div className="vt-confirmed-counter-size-row" key={`double-number-${size}`}>
              <small>{STUDIO_DOUBLE_SPLIT_COUNTER_SIZE_LABELS[size]}</small>
              <div className="vt-confirmed-counter-pair">
                <StudioDoubleSplitSideCounter size={size} actionSide="left" value={numberValues[index]} onValueChange={value => updateNumberAt(index, value)} resetValue={24} ariaLabel={`${size} double split number counter, actions left`} />
                <StudioDoubleSplitSideCounter size={size} actionSide="right" value={numberValues[index]} onValueChange={value => updateNumberAt(index, value)} resetValue={24} ariaLabel={`${size} double split number counter, actions right`} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <h4 className="vt-confirmed-representative-heading">DOUBLE SPLIT BAR TOGGLE</h4>
      <div className="vt-confirmed-variant is-full-row vt-confirmed-counter-row" data-vt-library-component="StudioDoubleSplitBarToggle">
        <div className="vt-confirmed-counter-size-rows">
          {STUDIO_DOUBLE_SPLIT_COUNTER_SIZES.map((size, index) => (
            <div className="vt-confirmed-counter-size-row" key={`double-bar-${size}`}>
              <small>{STUDIO_DOUBLE_SPLIT_COUNTER_SIZE_LABELS[size]}</small>
              <div className="vt-confirmed-counter-pair">
                <StudioDoubleSplitBarToggle size={size} actionSide="left" value={barValues[index]} onValueChange={value => updateBarAt(index, value)} ariaLabel={`${size} double split bar toggle, actions left`} />
                <StudioDoubleSplitBarToggle size={size} actionSide="right" value={barValues[index]} onValueChange={value => updateBarAt(index, value)} ariaLabel={`${size} double split bar toggle, actions right`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Family>
  )
}
ConfirmedStudioDoubleSplitSideCounterFamily.displayName = "ConfirmedStudioDoubleSplitSideCounterFamily"

const ConfirmedStudioDoubleSplitWordCounterFamily: React.FC = () => {
  const [values, setValues] = React.useState([1, 2, 3, 4, 1])
  const sizes = ["supreme", "standard", "compact", "mini", "micro"] as const
  const updateAt = (index: number, value: number) => setValues(current => current.map((previous, itemIndex) => itemIndex === index ? value : previous))
  return (
    <Family
      title="StudioDoubleSplitWordCounter · Two Chevron Rails + Four-State Word Cycle"
      nonDefaultSettings={[
        "Both square rails step the same four-state word sequence; the left rail moves backward and the right rail moves forward.",
        "One primary-palette specimen per size; inverse color variants are not part of the primitive contract.",
        "Both rails use the shared token-backed chevron button styling and focus behavior; no legacy stepper component is used.",
        "This family is the chevron source of record: the 82%-height, 3.75-stroke, transparent-face chevron button defined here is what StudioCounter and the split-left word counter now import.",
        "Available in Supreme, Standard, Compact, Mini, and Micro sizes.",
      ]}
      provenance={<Provenance primitive="StudioDoubleSplitWordCounter" tsx="src/studio-ui/primitives/StudioValueToggles.tsx" css="src/styles/studio-control-value-toggles.css" tokens="Shared Studio chevron button tokens · double-split 1:2:1 geometry · four-state word cycle · five sizes." imports={["src/studio-ui/primitives/StudioValueToggles.tsx", "src/studio-ui/tokens.ts"]} />}
    >
      <div className="vt-confirmed-variant is-full-row vt-confirmed-counter-row" data-vt-library-component="StudioDoubleSplitWordCounter">
        <div className="vt-confirmed-counter-size-rows">
          {sizes.map((size, index) => <div className="vt-confirmed-counter-size-row" key={size}><small>{({ supreme: "60px SUPREME", standard: "44px STANDARD", compact: "28px COMPACT", mini: "20px MINI", micro: "12px MICRO" } as const)[size]}</small><div className="vt-confirmed-counter-pair">
            <StudioDoubleSplitWordCounter size={size} value={values[index]} onValueChange={value => updateAt(index, value)} ariaLabel={`${size} double-split word counter`} />
          </div></div>)}
        </div>
      </div>
    </Family>
  )
}

const buttonVariantNumbers = [1, 2, 3, 4, 5, 6, 7] as const
type StudioButtonGridTier = "supreme" | "standard" | "compact" | "mini" | "micro"

const buttonCell = (tier: StudioButtonGridTier, id: string, variant: number, span: number) => ({
  id: `${tier}-${id}-v${variant}`,
  label: variant === 4 ? "BLACK" : variant === 5 ? "OFF" : variant === 6 ? "NO" : variant === 7 ? "WHITE" : "BUTTON",
  span,
})

const ConfirmedStudioButtonFamily: React.FC = () => {
  const layoutRows = [
    { id: "1-supreme-full", tier: "supreme" as const, specimens: [buttonCell("supreme", "row-1", 1, 144)] },
    { id: "2-supreme-halves", tier: "supreme" as const, specimens: [buttonCell("supreme", "row-2a", 1, 72), buttonCell("supreme", "row-2b", 2, 72)] },
    { id: "3-standard-full", tier: "standard" as const, specimens: [buttonCell("standard", "row-3", 1, 144)] },
    { id: "4-standard-halves", tier: "standard" as const, specimens: [buttonCell("standard", "row-4a", 1, 72), buttonCell("standard", "row-4b", 2, 72)] },
    { id: "5-standard-fractions", tier: "standard" as const, specimens: [
      buttonCell("standard", "row-5-third", 3, 48),
      buttonCell("standard", "row-5-quarter", 4, 36),
      buttonCell("standard", "row-5-sixth", 5, 24),
      buttonCell("standard", "row-5-eighth-a", 6, 18),
      buttonCell("standard", "row-5-eighth-b", 7, 18),
    ] },
    { id: "6-mini-variants", tier: "mini" as const, specimens: [
      buttonCell("mini", "row-6-mini-v1", 1, 20),
      buttonCell("mini", "row-6-mini-v2", 2, 20),
      buttonCell("mini", "row-6-mini-v3", 3, 20),
      buttonCell("mini", "row-6-mini-v4", 4, 20),
      buttonCell("mini", "row-6-mini-v5", 5, 20),
      buttonCell("mini", "row-6-mini-v6", 6, 20),
      buttonCell("mini", "row-6-mini-v7", 7, 20),
    ] },
    { id: "6-compact-fractions", tier: "compact" as const, specimens: [
      buttonCell("compact", "row-6-third", 1, 48),
      buttonCell("compact", "row-6-quarter", 2, 36),
      buttonCell("compact", "row-6-two-ninths", 3, 32),
      buttonCell("compact", "row-6-ninth", 4, 16),
      buttonCell("compact", "row-6-twelfth", 5, 12),
    ] },
    {
      id: "7-compact-and-micro",
      panels: [
        { id: "7 compact · half module", tier: "compact" as const, span: 72, rows: [{
          id: "7-compact-row",
          tier: "compact" as const,
          specimens: [
            buttonCell("compact", "row-7-eighth-a", 3, 36),
            buttonCell("compact", "row-7-eighth-b", 4, 36),
            buttonCell("compact", "row-7-eighth-c", 5, 36),
            buttonCell("compact", "row-7-sixteenth-a", 6, 18),
            buttonCell("compact", "row-7-sixteenth-b", 7, 18),
          ],
        }] },
        { id: "7A–7B micro · half module", tier: "micro" as const, span: 72, rows: [
          { id: "7A-micro-quarters", tier: "micro" as const, specimens: [
            buttonCell("micro", "row-7a-quarter-a", 1, 72),
            buttonCell("micro", "row-7a-quarter-b", 2, 72),
          ] },
          { id: "7B-micro-eighths-sixteenths", tier: "micro" as const, specimens: [
            buttonCell("micro", "row-7b-eighth-a", 3, 36),
            buttonCell("micro", "row-7b-eighth-b", 4, 36),
            buttonCell("micro", "row-7b-sixteenth-a", 5, 18),
            buttonCell("micro", "row-7b-sixteenth-b", 6, 18),
            buttonCell("micro", "row-7b-sixteenth-c", 7, 18),
            buttonCell("micro", "row-7b-sixteenth-d", 1, 18),
          ] },
        ] },
      ],
    },
  ]

  return (
    <Family title="Button · V1–V7 · Proportional size grid" nonDefaultSettings={[
      "Full-module width layout with the exact seven-row PR #756 composition: Supreme full and half rows; Standard full, half, and 1/3 + 1/4 + 1/6 + 2×1/8 row; Compact 1/3 + 1/4 + 2/9 + 1/9 + 1/12 row; Mini V1–V7 style matrix; then a split half-module Compact/Micro row.",
      "Row 7 keeps five compact specimens in the left half (3×1/8 + 2×1/16 of module width) and the Micro rows in the right half: 7A has 2×1/4; 7B has 2×1/8 + 4×1/16.",
      "V1 primary/black; V2 secondary/black; V3 independently toggles V1 and V2; V4 black/primary; V5 toggles V1/V2 with OFF/ON text; V6 toggles V1/black with NO/YES text; V7 primary/white.",
      "Each specimen is a real StudioButton. The grid controls arrangement only; production primitive owns size geometry, face styling, toggle state, accessibility, and clipped single-line text behavior (never ellipsis).",
    ]} provenance={<Provenance primitive="StudioButton · V1–V7" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css + src/components/studio-hub/ConfirmedSpecimenGrid.css" tokens="60px Supreme · 44px Standard · 28px Compact · 20px Mini · 12px Micro · proportional 144-unit grid · 4px gap" imports={["src/studio-ui/primitives/StudioControls.tsx", "src/components/studio-hub/ConfirmedSpecimenGrid.tsx"]} />}>
      <div className="vt-confirmed-variant is-full-row vt-confirmed-button-gallery">
        <ConfirmedSpecimenGrid
          familyName="Original StudioButton variants"
          layoutRows={layoutRows}
          renderSpecimen={({ id, tier, label }) => {
            const variant = Number(id.match(/-v(\d+)(?:-repeat)?$/)?.[1] ?? 1) as 1 | 2 | 3 | 4 | 5 | 6 | 7
            const activeChildren = variant === 5 ? "ON" : variant === 6 ? "YES" : undefined
            return (
              <StudioButton
                className="vt-confirmed-button-skin"
                variant={`v${variant}` as "v1" | "v2" | "v3" | "v4" | "v5" | "v6" | "v7"}
                activeChildren={activeChildren}
                sizeVariant={tier}
                data-vt-library-component="StudioButton"
                aria-label={variant === 3 ? "Button primary/secondary color toggle" : variant === 5 ? "Button OFF/ON toggle" : variant === 6 ? "Button NO/YES toggle" : variant === 4 ? "Black button" : variant === 7 ? "White button" : `Button variant ${variant}`}
              >
                {label}
              </StudioButton>
            )
          }}
        />
      </div>
    </Family>
  )
}


const ConfirmedStudioSplitButtonFamily: React.FC = () => {
  const sizes = ["supreme", "standard", "compact", "mini", "micro"] as const
  return (
    <Family title="Split Button Family · All Sizes × Left / Right / Double / Two-Line" nonDefaultSettings={[
      "Every supported size is shown for split-left, split-right, double-split, two-line, and split two-line designs.",
      "All three split-button layouts and all three split-badge layouts are composed through the same StudioSplitShell source; buttons use faceOnly while the native button owns the single outer perimeter.",
      "The split button root owns exactly one black perimeter; its face is a borderless, box-contained layout wrapper. Rails own only their internal dividers.",
      "Split-left and split-right use one square rail; double-split uses two square rails; all keep a single black divider per boundary.",
      "Two-line variants keep both lines inside one face at the selected size; no second control or increased shell height is introduced.",
      "Primary face and secondary rails remain the canonical palette; editable split faces use the shared 50% white / 50% primary resting field fill.",
    ]} provenance={<Provenance primitive="StudioSplitShell · StudioSplitLeftButton · StudioSplitRightButton · StudioDoubleSplitButton · StudioSplitLeftBadge · StudioSplitLeftBadgeSwitch · StudioSplitRightBadge · StudioDoubleSplitBadge · StudioTwoLineButton · StudioSplitTwoLineButton" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-split-foundation.css + src/styles/studio-control-split.css + src/styles/studio-split-button-geometry.css" tokens="Supreme / Standard / Compact / Mini / Micro · shared shell anatomy · one button perimeter · secondary square rails · single black divider per boundary" imports={["src/studio-ui/primitives/StudioControls.tsx", "src/styles/studio-split-foundation.css", "src/styles/studio-split-button-geometry.css"]} />}>
      {sizes.map(size => <div className="vt-confirmed-variant is-full-row" data-vt-library-component={`StudioSplitButtonFamily-${size}`} key={size}>
        <span>{size.toUpperCase()} · SPLIT VARIANTS</span>
        <StudioSplitLeftButton sizeVariant={size} icon={<Check aria-hidden="true" />} aria-label={`${size} split-left button`}>LEFT</StudioSplitLeftButton>
        <StudioSplitRightButton sizeVariant={size} icon={<Settings2 aria-hidden="true" />} aria-label={`${size} split-right button`}>RIGHT</StudioSplitRightButton>
        <StudioDoubleSplitButton sizeVariant={size} leftIcon={<Check aria-hidden="true" />} rightIcon={<Sparkles aria-hidden="true" />} aria-label={`${size} double-split button`}>DOUBLE</StudioDoubleSplitButton>
        <StudioSplitLeftBadge sizeVariant={size} icon={<Check aria-hidden="true" />}>LEFT BADGE</StudioSplitLeftBadge>
        <StudioSplitRightBadge sizeVariant={size} icon={<Settings2 aria-hidden="true" />}>RIGHT BADGE</StudioSplitRightBadge>
        <StudioDoubleSplitBadge sizeVariant={size} leftIcon={<Check aria-hidden="true" />} rightIcon={<Sparkles aria-hidden="true" />}>DOUBLE BADGE</StudioDoubleSplitBadge>
        <StudioTwoLineButton sizeVariant={size} firstLine="TWO LINE" secondLine="BUTTON" aria-label={`${size} two-line button`} />
        {(size === "standard" || size === "compact") && <StudioSplitTwoLineButton sizeVariant={size} icon={<Settings2 aria-hidden="true" />} firstLine="TWO LINE" secondLine="SPLIT BUTTON" aria-label={`${size} two-line split button`} />}
      </div>)}
    </Family>
  )
}

const ConfirmedStudioDropdownFamily: React.FC = () => {
  const sizes = ["supreme", "standard", "compact", "mini", "micro"] as const
  const options = [
    { value: "balanced", label: "BALANCED" }, { value: "focused", label: "FOCUSED" }, { value: "explore", label: "EXPLORE" },
    { value: "option-4", label: "OPTION 4" }, { value: "option-5", label: "OPTION 5" },
    { value: "option-6", label: "OPTION 6" }, { value: "option-7", label: "OPTION 7" },
    { value: "option-8", label: "OPTION 8" }, { value: "option-9", label: "OPTION 9" },
    { value: "option-10", label: "OPTION 10" }, { value: "option-11", label: "OPTION 11" },
  ]
  const multiOptions = [
    { value: "videos", label: "VIDEOS" }, { value: "shorts", label: "SHORTS" }, { value: "live", label: "LIVE" },
    { value: "premieres", label: "PREMIERES" }, { value: "playlists", label: "PLAYLISTS" },
    { value: "community", label: "COMMUNITY" }, { value: "podcasts", label: "PODCASTS" },
    { value: "clips", label: "CLIPS" }, { value: "streams", label: "STREAMS" },
    { value: "archived", label: "ARCHIVED" }, { value: "members-only", label: "MEMBERS ONLY" },
  ]
  return (
    <Family title="Dropdown Family · All Sizes × Single / Simple / Split-Left / Multi-Select" nonDefaultSettings={[
      "All supported size tiers are represented for the canonical single-select, simple presentation, split-left layout, and multi-select menu.",
      "Simple is a presentation variant of StudioDropdown, not a second menu engine; split-left is a layout variant.",
      "Multi-select preserves independent selected values and selected-count presentation; disabled state is shown separately.",
      "Trigger, chevron, and menu rows use the same selected size tier and shared tokens.",
    ]} provenance={<Provenance primitive="StudioDropdown · StudioSplitLeftDropdown · StudioLegendMultiDropdown" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css" tokens="Supreme / Standard / Compact / Mini / Micro · primary trigger · secondary chevron rail · size-matched menu rows" imports={["src/studio-ui/primitives/StudioControls.tsx"]} />}>
      {sizes.map(size => <div className="vt-confirmed-variant is-full-row" data-vt-library-component={`StudioDropdownFamily-${size}`} key={size}>
        <span>{size.toUpperCase()} · SINGLE / SIMPLE / SPLIT-LEFT / MULTI</span>
        <StudioDropdown sizeVariant={size} defaultValue="balanced" options={options} ariaLabel={`${size} single-select dropdown`} />
        <StudioDropdown sizeVariant={size} variant="simple" defaultValue="focused" options={options} ariaLabel={`${size} simple dropdown`} />
        <StudioSplitLeftDropdown sizeVariant={size} defaultValue="explore" options={options} ariaLabel={`${size} split-left dropdown`} />
        <StudioLegendMultiDropdown sizeVariant={size} label="FORMAT" defaultValue={["videos"]} options={multiOptions} />
      </div>)}
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioChevronDropdownFamily">
        <span>STANDARD · CHEVRON SPLIT-LEFT / SPLIT-RIGHT / DOUBLE-SPLIT</span>
        <StudioChevronLeftDropdown label="Chevron split-left dropdown" options={[...CHEVRON_DROPDOWN_OPTIONS]} defaultValue="a" />
        <StudioChevronRightDropdown label="Chevron split-right dropdown" options={[...CHEVRON_DROPDOWN_OPTIONS]} defaultValue="a" />
        <StudioIconChevronDropdown label="Icon and chevron dropdown" options={[...CHEVRON_DROPDOWN_OPTIONS]} defaultValue="a" />
      </div>
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDropdown-disabled">
        <span>STANDARD · DISABLED / NO OPTIONS / CONNECTION MESSAGE</span>
        <StudioDropdown sizeVariant="standard" defaultValue="" options={[]} disabled placeholder="UNAVAILABLE" ariaLabel="Disabled dropdown specimen" />
        <StudioDropdown sizeVariant="standard" defaultValue="balanced" options={options} connectionMessage="CONNECT TO LOAD OPTIONS" ariaLabel="Connection-state dropdown specimen" />
        <StudioLegendMultiDropdown sizeVariant="standard" label="LOCKED FORMAT" defaultValue={["videos"]} options={multiOptions} disabled />
      </div>
    </Family>
  )
}

const ConfirmedCatalogFamilyGroups: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const nodes = React.Children.toArray(children)
  const defaults: React.ReactNode[] = []
  const unsorted: React.ReactNode[] = []
  const representatives: React.ReactNode[] = []
  const choiceToggleModules: React.ReactNode[] = []
  const grouped = new Map<ConfirmedCatalogFamilyId, React.ReactNode[]>(
    CONFIRMED_CATALOG_FAMILY_ORDER.map((family) => [family, []]),
  )

  for (const node of nodes) {
    if (
      React.isValidElement(node) &&
      ((node.props as { "data-vt-confirmed-family"?: string })["data-vt-confirmed-family"] === "defaults" ||
        (typeof (node.props as { className?: string }).className === "string" &&
          ((node.props as { className: string }).className.includes("vt-confirmed-defaults") ||
            (node.props as { className: string }).className.includes("vt-confirmed-intro"))))
    ) {
      defaults.push(node)
      continue
    }

    const title =
      React.isValidElement(node) && typeof (node.props as { title?: unknown }).title === "string"
        ? (node.props as { title: string }).title
        : ""

    if (title === "Direct Imported Primitive Representatives · Standard") {
      representatives.push(node)
      continue
    }

    if (
      isAllowedCombinedModuleTitle(title) &&
      /Switch|Toggle|Radio|Checkbox|Choice|Arrow|Bar Toggles|Word Toggles/i.test(title)
    ) {
      choiceToggleModules.push(node)
      continue
    }

    const family = classifyConfirmedCatalogItem(node)
    if (family === "unsorted" || family === "representatives") {
      unsorted.push(node)
      continue
    }
    grouped.get(family)?.push(node)
  }

  if (choiceToggleModules.length > 0) {
    const choiceList = grouped.get("choice-toggles") ?? []
    choiceList.unshift(...choiceToggleModules)
    grouped.set("choice-toggles", choiceList)
  }

  return (
    <div className="vt-confirmed-catalog vt-confirmed-catalog--families">
      {defaults}
      {representatives}
      <div className="vt-confirmed-family-grid">
        {CONFIRMED_CATALOG_FAMILY_ORDER.filter((family) => (grouped.get(family)?.length ?? 0) > 0).map((family) => (
          <ConfirmedFamilyModule
            key={family}
            title={CONFIRMED_CATALOG_FAMILY_META[family].title}
            className={`vt-confirmed-family-group vt-confirmed-family-${family}`}
            data-vt-confirmed-family-id={family}
            defaultOpen={CONFIRMED_CATALOG_FAMILY_META[family].defaultOpen}
          >
            {grouped.get(family)}
          </ConfirmedFamilyModule>
        ))}
      </div>
      {unsorted.length > 0 && (
        <section className="vt-confirmed-unclassified-family" data-vt-confirmed-family="unsorted">
          <strong>Unsorted</strong>
          <p>These modules did not match a registry rule. Add a matcher in <code>confirmedCatalogTaxonomy.ts</code>.</p>
          <div>{unsorted}</div>
        </section>
      )}
    </div>
  )
}

const useConfirmedAdditionalPrimitiveSections = (): React.ReactNode[] => {
  const [choiceChecks, setChoiceChecks] = React.useState<boolean[]>(Array(5).fill(false))
  const [number, setNumber] = React.useState("12")
  const [arrowValue, setArrowValue] = React.useState("ONE")
  const [sideValue, setSideValue] = React.useState("LOW")
  const [counterValue, setCounterValue] = React.useState(24)
  const options = ["ONE", "TWO", "THREE"] as const
  const dropdownOptions = [
    { value: "balanced", label: "BALANCED" },
    { value: "focused", label: "FOCUSED" },
    { value: "explore", label: "EXPLORE" },
  ]
  const content = (
    <>
      
      
      
      <Family title="StudioRadio · All Five Sizes" nonDefaultSettings={["The single canonical radio shown at all five size tiers; checkbox and X checkbox are square by default.", "All five size tiers are shown using the canonical radio choice face."]} provenance={<Provenance primitive="StudioRadio" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-distill-overrides.css" tokens="Supreme / Standard / Compact / Mini / Micro · secondary outline derived from size + stroke width (stroke × 0.65), not from focus state." imports={["src/studio-ui/primitives/StudioControls.tsx"]} />}>
        {(["supreme", "standard", "compact", "mini", "micro"] as const).map((size, index) => <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioRadio" key={size}><span>{size.toUpperCase()} · RADIO</span><StudioRadio skin="solid" checked={choiceChecks[index]} onClick={() => setChoiceChecks(current => current.map((value, itemIndex) => itemIndex === index ? !value : value))} sizeVariant={size} aria-label={size + " radio specimen"} /></div>)}
      </Family>
            <Family title="Compatibility Field Exports · Standard" nonDefaultSettings={[
        "Legacy field aliases are retained for compatibility; new work should use StudioTextInput and StudioTextArea.",
      ]} provenance={<Provenance primitive="StudioInput · Studioarea" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css" tokens="Compatibility aliases inherit the canonical text-field token contract." imports={["src/studio-ui/primitives/StudioControls.tsx"]} />}>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioInput">
          <span>STUDIO INPUT · COMPATIBILITY EXPORT</span>
          <StudioInput sizeVariant="standard" aria-label="Compatibility StudioInput specimen" placeholder="CREATOR TITLE" />
        </div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="Studioarea">
          <span>STUDIOAREA · COMPATIBILITY EXPORT</span>
          <Studioarea sizeVariant="standard" rows={2} aria-label="Compatibility Studioarea specimen" placeholder="DESCRIPTION" />
        </div>
      </Family>

      <Family title="Compatibility Control Exports · Standard" nonDefaultSettings={[
        "Legacy switch and toggle aliases remain under Controls; use canonical Studio control APIs for new work.",
      ]} provenance={<Provenance primitive="Studiotoggle · Studioswitch" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css" tokens="Compatibility aliases inherit their canonical control token contracts." imports={["src/studio-ui/primitives/StudioControls.tsx"]} />}>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="Studiotoggle">
          <span>STUDIOTOGGLE · COMPATIBILITY EXPORT</span>
          <Studiotoggle size="44" value={false} words={["OFF", "ON"]} aria-label="Compatibility Studiotoggle specimen" />
        </div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="Studioswitch">
          <span>STUDIOSWITCH · COMPATIBILITY EXPORT</span>
          <Studioswitch sizeVariant="standard" shape="round" checked={false} aria-label="Compatibility Studioswitch specimen" />
        </div>
      </Family>


      <Family title="StudioChoice · Canonical Choice Face · Radio / Check / X" nonDefaultSettings={[
        "StudioChoice is the canonical low-level choice face; StudioRadio, StudioCheckbox, and StudioXCheckbox are the named public faces built from it.",
        "Shown at Standard with every documented mark so the face contract is visible in one module.",
      ]} provenance={<Provenance primitive="StudioChoice" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css" tokens="44px standard · solid skin · round radio face, square checkbox + X faces · secondary focus outline at 65% of border width" imports={["src/studio-ui/primitives/StudioControls.tsx", "src/studio-ui/index.ts"]} />}>
        {([
          { kind: "radio" as const, mark: "check" as const, label: "RADIO · ROUND" },
          { kind: "checkbox" as const, mark: "check" as const, label: "CHECKBOX · SQUARE CHECK" },
          { kind: "checkbox" as const, mark: "xwide" as const, label: "CHECKBOX · SQUARE X" },
        ]).map((row) => <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioChoice" data-vt-choice-kind={row.kind} key={row.label}>
          <span>{row.label}</span>
          <StudioChoice kind={row.kind} mark={row.mark} checked={choiceChecks[1]} sizeVariant="standard" onClick={() => setChoiceChecks(current => current.map((value, index) => index === 1 ? !value : value))} aria-label={row.label + " specimen"} />
        </div>)}
      </Family>

      <Family title="Module Layout Builder · Compose with Confirmed Components" nonDefaultSettings={["Select only production exports from the confirmed primitive registry.", "Each row supports full, one-half, one-third, or one-fourth width cells; adding an item appends it to the current row when space remains.", "Component size is selected independently from cell width; New Row starts an explicit new composition row."]} provenance={<Provenance primitive="StudioConfirmedModuleLayoutBuilder composition" tsx="src/components/studio-hub/StudioConfirmedModuleLayoutBuilder.tsx" css="src/styles/studio-confirmed-module-layout-builder.css" tokens="Uses production Studio dropdown, square icon button, and confirmed primitive exports; layout-only fractional columns." imports={["src/components/studio-hub/StudioConfirmedModuleLayoutBuilder.tsx", "src/studio-ui/index.ts"]} />}>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioConfirmedModuleLayoutBuilder">
          <StudioConfirmedModuleLayoutBuilder />
        </div>
      </Family>
      <Family title="Component Grid · Grid / Cell / Row" primitive="StudioComponentGrid" nonDefaultSettings={[
        "The production grid arranges existing controls; it does not create alternate control faces or a second composition framework.",
      ]} provenance={<Provenance primitive="StudioComponentGrid · StudioComponentGridCell · StudioComponentGridRow" tsx="src/studio-ui/primitives/StudioComponentGrid.tsx" css="src/styles/studio-component-grid.css" tokens="Production grid layout; embedded controls retain their owning family contracts." imports={["src/studio-ui/primitives/StudioComponentGrid.tsx"]} />}>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioComponentGrid">
          <span>STUDIO COMPONENT GRID · COMPOSITION LAYOUT</span>
          <StudioComponentGrid cols={2} rows={1} size="standard" aria-label="Component grid composition specimen">
            <StudioComponentGridCell><StudioButton sizeVariant="standard">GRID CELL A</StudioButton></StudioComponentGridCell>
            <StudioComponentGridCell><StudioButton sizeVariant="standard">GRID CELL B</StudioButton></StudioComponentGridCell>
          </StudioComponentGrid>
        </div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioComponentGrid-controls-2x2">
          <span>STUDIO COMPONENT GRID · 2×2 CONTROL COMPOSITION</span>
          <StudioComponentGrid cols={2} rows={2} size="standard" aria-label="Component grid two by two control composition">
            <StudioComponentGridCell><StudioCounter layout="left" size="standard" value={counterValue} onValueChange={setCounterValue} min={0} max={100} ariaLabel="Grid two by two counter" /></StudioComponentGridCell>
            <StudioComponentGridCell><StudioSideToggle size="standard" value={sideValue} options={["LOW", "MID", "HIGH"]} onValueChange={setSideValue} ariaLabel="Grid two by two side toggle" /></StudioComponentGridCell>
            <StudioComponentGridCell><StudioDropdown sizeVariant="standard" defaultValue="balanced" options={dropdownOptions} ariaLabel="Grid two by two dropdown" /></StudioComponentGridCell>
            <StudioComponentGridCell><StudioButton sizeVariant="standard">ACTION CELL</StudioButton></StudioComponentGridCell>
          </StudioComponentGrid>
        </div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioComponentGridCell">
          <span>STUDIO COMPONENT GRID CELL · COMPOSITION HELPER</span>
          <StudioComponentGrid cols={1} rows={1} size="standard" aria-label="Component grid cell specimen">
            <StudioComponentGridCell><StudioButton sizeVariant="standard">STANDARD GRID CELL</StudioButton></StudioComponentGridCell>
          </StudioComponentGrid>
        </div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioComponentGridRow">
          <span>STUDIO COMPONENT GRID ROW · COMPOSITION HELPER</span>
          <StudioComponentGrid cols={2} rows={1} size="standard" aria-label="Component grid row helper specimen">
            <StudioComponentGridRow><StudioButton sizeVariant="standard">FULL-WIDTH GRID ROW</StudioButton></StudioComponentGridRow>
          </StudioComponentGrid>
        </div>
      </Family>

      <Family title="Counter + Side Toggle · Double-Split Composition" nonDefaultSettings={[
        "A numeric split-left counter and a right-side toggle share one double-split shell; both controls retain independent interactive state.",
        "This is a composition specimen, not a standalone primitive representative.",
      ]} provenance={<Provenance primitive="StudioCounterSideToggleDesign" tsx="src/components/studio-hub/StudioCounterSideToggleDesign.tsx" css="src/styles/studio-control-value-toggles.css" tokens="Standard double-split shell · independent counter and side-toggle behavior" imports={["src/components/studio-hub/StudioCounterSideToggleDesign.tsx", "src/studio-ui/primitives/StudioControls.tsx", "src/studio-ui/primitives/StudioValueToggles.tsx"]} />}>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-design="StudioCounterSideToggle"><span>COUNTER LEFT + SIDE TOGGLE RIGHT · STANDARD</span><StudioCounterSideToggleDesign /></div>
      </Family>
      <Family title="StudioSplitLeftBadgeSwitch · Standard Badge + Compact Color-Swap Switch" nonDefaultSettings={[
        "Standard-size split-left badge carries the text label; a compact round color-swap switch sits to its right.",
        "The switch has independent controlled and uncontrolled modes and does not make the badge itself interactive.",
      ]} provenance={<Provenance primitive="StudioSplitLeftBadgeSwitch" tsx="src/studio-ui/compositions/StudioSplitLeftBadgeSwitch.tsx" css="src/styles/studio-control-system.css" tokens="Standard split-left badge · compact round switch · color-swap skin" imports={["src/studio-ui/compositions/StudioSplitLeftBadgeSwitch.tsx", "src/studio-ui/primitives/StudioControls.tsx"]} />}>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitLeftBadgeSwitch">
          <StudioSplitLeftBadgeSwitch label="NOTIFICATIONS" defaultChecked />
          <StudioSplitLeftBadgeSwitch label="AUTO PUBLISH" />
          <StudioSplitLeftBadgeSwitch label="SYNC STATUS" defaultChecked />
        </div>
      </Family>
      <Family title="Split-left Badge Switch Composition" nonDefaultSettings={[
        "Interactive action variant of the informational StudioSplitLeftBadge; the icon rail remains visible while the selected state changes.",
        "Keyboard activation and aria-pressed expose the selected state.",
      ]} provenance={<Provenance primitive="StudioSplitLeftBadgeSwitchComposition · StudioSplitLeftButton" tsx="src/components/studio-hub/StudioSplitLeftBadgeSwitchComposition.tsx + src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css + src/styles/studio-split-foundation.css + src/styles/studio-control-split.css" tokens="Canonical split-left geometry · accessible pressed state" imports={["src/components/studio-hub/StudioSplitLeftBadgeSwitchComposition.tsx", "src/studio-ui/primitives/StudioControls.tsx"]} />}>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitLeftBadgeSwitchComposition"><StudioSplitLeftBadgeSwitchComposition /></div>
      </Family>
      <Family title="Shared Chevron Stepper Composition · Counter / Arrow / Bar" nonDefaultSettings={[
        "Shows the same chevron glyph, stroke weight and press-growth interaction across counter, side toggle, arrow toggle and bar toggle rails.",
        "This is the interactive shared-chevron composition, not a duplicate primitive family.",
      ]} provenance={<Provenance primitive="StudioChevronStepperComposition" tsx="src/components/studio-hub/StudioChevronStepperComposition.tsx" css="src/styles/studio-control-value-toggles.css" tokens="3.75px chevron stroke · shared press-growth treatment · standard controls" imports={["src/components/studio-hub/StudioChevronStepperComposition.tsx", "src/studio-ui/primitives/StudioControls.tsx", "src/studio-ui/primitives/StudioValueToggles.tsx"]} />}>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioChevronStepperComposition"><StudioChevronStepperComposition /></div>
      </Family>
      <Family title="Layout Builder · Module + Tool" primitive="StudioLayoutBuilder" nonDefaultSettings={[
        "Composes existing production primitives only; the builder owns layout, never control anatomy.",
        "ADD places the selected component at the right end of the current row; NEW ROW starts a row; the size bracket applies to every placed component; grid width is the full module or a 1/2, 1/3 or 1/4 column.",
      ]} provenance={<Provenance primitive="StudioLayoutBuilder" tsx="src/studio-ui/primitives/StudioLayoutBuilder.tsx" css="src/styles/studio-layout-builder.css" tokens="Placed controls keep their own size, palette and focus contracts." imports={["src/studio-ui/primitives/StudioLayoutBuilder.tsx", "src/studio-ui/primitives/StudioControls.tsx"]} />}>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioLayoutBuilder">
          <span>LAYOUT BUILDER · MODULE + TOOL</span>
          <StudioLayoutBuilder />
        </div>
      </Family>

      <Family title="Studio Spectrum + Metric Icons · Semantic Icon System" nonDefaultSettings={[
        "The spectrum icon uses Studio-owned semantic color names and the canonical five-tier size contract.",
        "Metric glyph and color assignments are stable by semantic metric key; metric colors are not assigned locally by consumers.",
        "Icon-only specimens expose accessible names; decorative instances remain hidden from assistive technology.",
      ]} provenance={<Provenance primitive="StudioSpectrumIcon / StudioIconBadge / StudioMetricIcon" tsx="src/studio-ui/primitives/StudioDashboardPrimitives.tsx" css="src/styles/studio-dashboard-primitives.css" tokens="12 semantic spectrum hues · Supreme / Standard / Compact / Mini / Micro · square / circle / plain treatments" imports={["src/studio-ui/primitives/StudioDashboardPrimitives.tsx", "src/studio-ui/index.ts"]} />}>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSpectrumIcon">
          <span>12 SPECTRUM ICONS · STANDARD</span>
          <div className="flex flex-wrap items-center gap-2">
            {(["rose", "coral", "orange", "yellow", "lime", "green", "teal", "cyan", "royal", "purple", "magenta", "pink"] as const).map(spectrum =>
              <StudioSpectrumIcon key={spectrum} icon={<Info aria-hidden="true" />} spectrum={spectrum} size="standard" label={spectrum + " spectrum icon"} />)}
          </div>
        </div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioMetricIcon">
          <span>METRIC ICONS · CANONICAL SEMANTIC MAPPING</span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {(Object.keys(STUDIO_METRIC_ICON_SET) as (keyof typeof STUDIO_METRIC_ICON_SET)[]).map(metric =>
              <div className="flex items-center gap-2 min-w-0" key={metric}>
                <StudioMetricIcon metric={metric} size="compact" />
                <span>{STUDIO_METRIC_ICON_SET[metric].label}</span>
              </div>)}
          </div>
        </div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioIconBadge">
          <span>ICON BADGE · ICON WITH TEXT LABEL</span>
          <div className="flex flex-wrap items-center gap-3">
            <StudioIconBadge icon={<Check aria-hidden="true" />} spectrum="green" size="compact">Verified</StudioIconBadge>
            <StudioIconBadge icon={<Sparkles aria-hidden="true" />} spectrum="purple" size="standard">AI insight</StudioIconBadge>
          </div>
        </div>
      </Family>
      <Family title="Studio Video Catalog Dropdown · Search + 16:9 Thumbnail Rows" nonDefaultSettings={[
        "Trigger is the split-left dropdown face with a 16:9 thumbnail section on the left; it shows the selected video's thumbnail and title (one line, ellipsized).",
        "Menu opens with a fixed top row: a split-left text input with a magnifier icon that filters the catalog by video title; only the list below it scrolls.",
        "Option rows are full width with horizontal stroke dividers only (no boxes, radii or side strokes); each row is a 16:9 thumbnail with up to two lines of title to its right.",
        "Controlled or uncontrolled via value / defaultValue + onValueChange; the consumer supplies the catalog records, loading flag and empty message. Arrow keys move through rows, Escape closes.",
      ]} provenance={<Provenance primitive="StudioVideoCatalogDropdown" tsx="src/studio-ui/primitives/StudioVideoCatalogDropdown.tsx" css="src/styles/studio-video-catalog-dropdown.css" tokens="Five-size Studio tiers · split-left dropdown trigger · StudioSplitLeftTextInput search · divider-only listbox rows" imports={["src/studio-ui/primitives/StudioVideoCatalogDropdown.tsx"]} />}>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioVideoCatalogDropdown">
          <span>STANDARD · SEARCH BY TITLE, SELECT A VIDEO</span>
          <StudioVideoCatalogDropdown label="Video catalog" options={CATALOG_DROPDOWN_VIDEOS} defaultValue="catalog-2" />
        </div>
        <div className="vt-confirmed-variant is-full-row">
          <span>COMPACT · EMPTY CATALOG</span>
          <StudioVideoCatalogDropdown label="Empty video catalog" options={[]} sizeVariant="compact" emptyMessage="CONNECT A CHANNEL TO BROWSE VIDEOS" />
        </div>
      </Family>
      <Family title="Studio Overlays & Feedback · Tooltip, Popover, Modal, Drawer, Alert, Toast" nonDefaultSettings={[
        "Tooltip shows on hover and keyboard focus; popover opens on click and closes on outside click or Escape.",
        "Modal and drawer are focus-trapped, close on Escape, scrim click or the close rail; tone=danger makes the modal an alertdialog.",
        "Alert is an inline tone-rail banner (info, success, warning, danger) with optional action and dismiss; toasts stack through useStudioToasts.",
        "Every overlay takes the five-tier sizeVariant and shares the .vt-x token set in studio-extended-primitives.css.",
      ]} provenance={<Provenance primitive="StudioOverlays" tsx="src/studio-ui/primitives/StudioOverlays.tsx" css="src/styles/studio-extended-primitives.css" tokens="Five-size Studio tiers · tone rails · .vt-x shared tokens" imports={["src/studio-ui/primitives/StudioOverlays.tsx"]} />}>
        <OverlaySpecimens />
      </Family>
      <Family title="Studio Video Stand-In · 16:9 Placeholder Graphic" nonDefaultSettings={[
        "Replaces single-color rectangles wherever a video thumbnail is missing; fills any 16:9 track and cycles its palette with the tone prop.",
      ]} provenance={<Provenance primitive="StudioVideoStandIn" tsx="src/studio-ui/primitives/StudioVideoCatalogDropdown.tsx" css="src/styles/studio-video-catalog-dropdown.css" tokens="16:9 thumbnail track · spectrum palette tones" imports={["src/studio-ui/primitives/StudioVideoCatalogDropdown.tsx"]} />}>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioVideoStandIn">
          <span>TONES 0 – 3 · 16:9</span>
          <div style={{ display: "flex", gap: 8 }}>{[0, 1, 2, 3].map(tone => <div key={tone} style={{ width: 160, aspectRatio: "16 / 9", position: "relative", border: "3px solid #000", overflow: "hidden" }}><StudioVideoStandIn tone={tone} /></div>)}</div>
        </div>
      </Family>
      <Family title="Studio Data Visual Module · Split-Left Header + Controller Grid + Stats Bar" nonDefaultSettings={[
        "Design A (default): left icon rail, title block, and a top-right controller grid of up to 4 rows with 1–3 Studio Controls per row; a stats bar sits directly under the header.",
        "The body is a slot that holds the current data visual; the module never sets chart height (data-visual-canvas.css owns canvas geometry).",
        "Optional insight strip closes the module. Design B (variant=\"controller-first\") drops the rail; Design C is documented in the STUDIO-30 receipt.",
        "Chrome uses fixed five-tier stroke and radius tokens; controller cells host real production controls and the module does not restyle them.",
      ]} provenance={<Provenance primitive="StudioDataVisualModule" tsx="src/studio-ui/primitives/StudioDataVisualModule.tsx" css="src/styles/studio-data-visual-module.css" tokens="Studio stroke/radius tokens · controller cells host StudioArrowToggle, StudioSideToggle, StudioCounter · body slot owned by data-visual-canvas.css" imports={["src/studio-ui/primitives/StudioDataVisualModule.tsx"]} />}>
        <DataVisualSpecimens />
      </Family>
      <Family title="Studio Tag Input Editor · Closeable + Spectrum" nonDefaultSettings={[
        "Composition of StudioTextInput + StudioSquareIconButton over a wrapping tag list; Enter, comma or the add button commits, Backspace on an empty input removes the last tag, duplicates are ignored.",
        "Closeable variant: StudioCloseableBadge is sized to the selected size bracket, so input, add button and tags all share the tier height (60 / 44 / 28 / 20 / 12).",
        "Spectrum variant: StudioSpectrumTag keeps its registered bracket — 16px height with 10px type, or 20px height with 16px type via tagSize — and the input + add button are sized to match it (20px = Mini tier; 16px drives the row to 16px). Clicking a tag removes it.",
        "Controlled or uncontrolled via value / defaultValue + onChange; maxTags and maxTagLength cap input.",
      ]} provenance={<Provenance primitive="StudioTagInputEditor" tsx="src/studio-ui/primitives/StudioTagInputEditor.tsx" css="src/styles/studio-extended-primitives.css" tokens="Five-size Studio tiers · StudioTextInput · StudioSquareIconButton · StudioCloseableBadge · StudioSpectrumTag" imports={["src/studio-ui/primitives/StudioTagInputEditor.tsx"]} />}>
        {(["supreme", "standard", "compact", "mini", "micro"] as const).map((tier) => (
          <div key={tier} className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioTagInputEditor">
            <span>CLOSEABLE · {tier.toUpperCase()}</span>
            <StudioTagInputEditor variant="closeable" sizeVariant={tier} defaultValue={["EDITING", "YOUTUBE SEO", "THUMBNAILS"]} />
          </div>
        ))}
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioTagInputEditor">
          <span>SPECTRUM · 20PX TAGS · MINI INPUT + BUTTON</span>
          <StudioTagInputEditor variant="spectrum" tagSize="20px" defaultValue={["EDITING", "YOUTUBE SEO", "THUMBNAILS", "RETENTION"]} />
        </div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioTagInputEditor">
          <span>SPECTRUM · 16PX TAGS · 16PX INPUT + BUTTON</span>
          <StudioTagInputEditor variant="spectrum" tagSize="16px" defaultValue={["EDITING", "YOUTUBE SEO", "THUMBNAILS", "RETENTION"]} />
        </div>
      </Family>
    </>
  )
  return React.Children.toArray((content as React.ReactElement<{ children?: React.ReactNode }>).props.children)
}

const DataVisualSpecimens: React.FC = () => {
  const [arrowValue, setArrowValue] = React.useState("28D")
  const [sideValue, setSideValue] = React.useState("MID")
  const [counterValue, setCounterValue] = React.useState(5)
  const options = ["7D", "28D", "90D"] as const
  return (
    <>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDataVisualModule">
          <span>DESIGN A · SPLIT-LEFT · 3 CONTROLLER ROWS (1 / 2 / 3 COLS)</span>
          <StudioDataVisualModule
            railIcon="R"
            title="Shorts Retention"
            subtitle="Average view duration by second"
            controllerRows={[
              [<StudioArrowToggle key="a" size="compact" value={arrowValue} options={options} onValueChange={setArrowValue} ariaLabel="Data visual range" />],
              [<StudioSideToggle key="b" size="compact" value={sideValue} options={["LOW", "MID", "HIGH"]} onValueChange={setSideValue} ariaLabel="Data visual metric" />, <StudioCounter key="c" size="compact" value={counterValue} onValueChange={setCounterValue} min={0} max={100} ariaLabel="Data visual samples" />],
              [<StudioSpectrumTag key="d" label="SHORTS" spectrumKey="shorts" />, <StudioSpectrumTag key="e" label="LAST 28D" spectrumKey="completed" />, <StudioSpectrumTag key="f" label="LIVE" spectrumKey="live" />],
            ]}
            stats={[{ label: "AVG VIEWED", value: "72%", tone: "accent" }, { label: "STAYED", value: "58%" }, { label: "SWIPED AWAY", value: "42%", tone: "warn" }, { label: "VIEWS", value: "1.2M" }]}
            insight={{ tag: "INSIGHT", text: "Retention drops sharply after second 3." }}
          >
            <svg viewBox="0 0 400 120" width="100%" height="120" role="img" aria-label="Retention curve stand-in">
              <polyline points="0,20 40,28 80,44 120,60 160,64 200,72 240,80 280,84 320,92 360,96 400,100" fill="none" stroke="#000" strokeWidth="3" />
              <polyline points="0,20 40,28 80,44 120,60 160,64 200,72 240,80 280,84 320,92 360,96 400,100 400,120 0,120" fill="rgba(54,224,246,.35)" stroke="none" />
            </svg>
          </StudioDataVisualModule>
        </div>
        <div className="vt-confirmed-variant is-full-row">
          <span>DESIGN B · CONTROLLER-FIRST · SINGLE ROW, NO INSIGHT</span>
          <StudioDataVisualModule
            variant="controller-first"
            title="Engagement Pulse"
            subtitle="Likes, comments and shares"
            controllerRows={[[<StudioArrowToggle key="a" size="compact" value={arrowValue} options={options} onValueChange={setArrowValue} ariaLabel="Data visual range B" />]]}
            stats={[{ label: "LIKES", value: "8.4K" }, { label: "COMMENTS", value: "612" }, { label: "SHARES", value: "1.1K", tone: "accent" }]}
          >
            <div style={{ height: 80 }} />
          </StudioDataVisualModule>
        </div>
    </>
  )
}

const OverlaySpecimens: React.FC = () => {
  const [modalOpen, setModalOpen] = React.useState(false)
  const [drawerOpen, setDrawerOpen] = React.useState(false)
  const { toasts, push, dismiss } = useStudioToasts()
  return (
    <>
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioTooltip">
        <span>TOOLTIP · HOVER OR FOCUS</span>
        <StudioTooltip label="Add to project"><StudioButton sizeVariant="compact">HOVER ME</StudioButton></StudioTooltip>
      </div>
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioPopover">
        <span>POPOVER · CLICK TO OPEN</span>
        <StudioPopover trigger={<StudioButton sizeVariant="compact">FILTERS</StudioButton>}><div>Popover content</div></StudioPopover>
      </div>
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioAlert">
        <span>ALERT · WARNING + DANGER + INFO</span>
        <StudioAlert tone="warning" title="API quota 90% used" action={{ label: "Details", onClick: () => undefined }}>Uploads pause at 100%.</StudioAlert>
        <StudioAlert tone="danger" title="Channel auth expired" onDismiss={() => undefined}>Reconnect to keep syncing.</StudioAlert>
        <StudioAlert tone="info" title="Scheduled">Publishes at 6 PM.</StudioAlert>
      </div>
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioModal">
        <span>MODAL · DESTRUCTIVE CONFIRM</span>
        <StudioButton sizeVariant="compact" onClick={() => setModalOpen(true)}>OPEN MODAL</StudioButton>
        <StudioModal open={modalOpen} onClose={() => setModalOpen(false)} title="Delete video?" tone="danger" actions={<><StudioButton sizeVariant="compact" onClick={() => setModalOpen(false)}>CANCEL</StudioButton><StudioButton sizeVariant="compact" onClick={() => setModalOpen(false)}>DELETE</StudioButton></>}>This cannot be undone.</StudioModal>
      </div>
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDrawer">
        <span>DRAWER · RIGHT EDGE SHEET</span>
        <StudioButton sizeVariant="compact" onClick={() => setDrawerOpen(true)}>OPEN DRAWER</StudioButton>
        <StudioDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Video details">Details panel body.</StudioDrawer>
      </div>
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioToastStack">
        <span>TOAST STACK · PUSH TOASTS</span>
        <StudioButton sizeVariant="compact" onClick={() => push({ tone: "success", title: "Saved", message: "Project updated", durationMs: 4000 })}>PUSH TOAST</StudioButton>
        <StudioToastStack toasts={toasts} onDismiss={dismiss} inline />
      </div>
    </>
  )
}

export const StudioHubConfirmedPrimitiveCatalog: React.FC = () => {
  const additionalPrimitiveSections = useConfirmedAdditionalPrimitiveSections()
  return (
  <ConfirmedCatalogSizeProvider>
    <ConfirmedCatalogChrome />
    <div className="vt-confirmed-catalog vt-confirmed-catalog--representatives" data-vt-representatives="true">
      <ConfirmedPrimitiveGridOverview />
      <ConfirmedDirectPrimitiveRows />
    </div>
    <ConfirmedCatalogFamilyGroups>
    <details className="vt-confirmed-family vt-confirmed-defaults-combined" data-vt-confirmed-family="defaults">
      <summary className="vt-confirmed-defaults-heading" id="vt-confirmed-global-defaults-title">Global Defaults + Exceptions · Source Contract</summary>
      <p className="vt-confirmed-defaults-summary">60px Supreme · 44px Standard · 28px Compact · 20px Mini · 12px Micro · 3px / 3px / 2px / 1.5px / 1px borders · 6px / 6px / 4px / 3px / 2px radii · Inter 1000 uppercase with size-scaled text stroke · 4px standard gap · row-fill by default; data-width="content" opts into intrinsic width · single-line input 38px / 24px · textarea 18px / 14px</p>
      <p><a href="https://github.com/viewtube-dev/viewtube/blob/master/consolidated-feature-integration/docs/ui/STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md" target="_blank" rel="noreferrer">Global defaults, exception index, and certification rules ↗</a></p>
      <details className="vt-confirmed-defaults-details">
        <summary>Show defaults, effective CSS behavior, and exceptions</summary>
        <div className="vt-confirmed-defaults-dense">
        <div className="vt-confirmed-size-grid">
          <div className="vt-confirmed-size-card"><strong>44PX STANDARD</strong><span>H {STUDIO_COMPONENT_SIZE_DEFAULTS.standard.height}px · Stroke {STUDIO_COMPONENT_SIZE_DEFAULTS.standard.stroke}px · R {STUDIO_COMPONENT_SIZE_DEFAULTS.standard.radius}px · Font {STUDIO_COMPONENT_SIZE_DEFAULTS.standard.fontSize}px / weight {STUDIO_COMPONENT_SIZE_DEFAULTS.standard.fontWeight}</span><span>Flat default: no shadow, hover offset, or press offset · icon {STUDIO_COMPONENT_SIZE_DEFAULTS.standard.iconSize}px / stroke {STUDIO_COMPONENT_SIZE_DEFAULTS.standard.iconStroke}</span></div>
          <div className="vt-confirmed-size-card"><strong>28PX COMPACT</strong><span>H {STUDIO_COMPONENT_SIZE_DEFAULTS.compact.height}px · Stroke {STUDIO_COMPONENT_SIZE_DEFAULTS.compact.stroke}px · R {STUDIO_COMPONENT_SIZE_DEFAULTS.compact.radius}px · Font {STUDIO_COMPONENT_SIZE_DEFAULTS.compact.fontSize}px / weight {STUDIO_COMPONENT_SIZE_DEFAULTS.compact.fontWeight}</span><span>Flat default: no shadow, hover offset, or press offset · icon {STUDIO_COMPONENT_SIZE_DEFAULTS.compact.iconSize}px / stroke {STUDIO_COMPONENT_SIZE_DEFAULTS.compact.iconStroke}</span></div>
          <div className="vt-confirmed-size-card"><strong>20PX MINI</strong><span>H {STUDIO_COMPONENT_SIZE_DEFAULTS.mini.height}px · Stroke {STUDIO_COMPONENT_SIZE_DEFAULTS.mini.stroke}px · R {STUDIO_COMPONENT_SIZE_DEFAULTS.mini.radius}px · Font {STUDIO_COMPONENT_SIZE_DEFAULTS.mini.fontSize}px / weight {STUDIO_COMPONENT_SIZE_DEFAULTS.mini.fontWeight}</span><span>Flat default: no shadow, hover offset, or press offset · icon {STUDIO_COMPONENT_SIZE_DEFAULTS.mini.iconSize}px / stroke {STUDIO_COMPONENT_SIZE_DEFAULTS.mini.iconStroke}</span></div>
          <div className="vt-confirmed-size-card"><strong>12PX MICRO</strong><span>H {STUDIO_COMPONENT_SIZE_DEFAULTS.micro.height}px · Stroke {STUDIO_COMPONENT_SIZE_DEFAULTS.micro.stroke}px · R {STUDIO_COMPONENT_SIZE_DEFAULTS.micro.radius}px · Font {STUDIO_COMPONENT_SIZE_DEFAULTS.micro.fontSize}px / weight {STUDIO_COMPONENT_SIZE_DEFAULTS.micro.fontWeight}</span><span>Flat default: no shadow, hover offset, or press offset · icon {STUDIO_COMPONENT_SIZE_DEFAULTS.micro.iconSize}px / stroke {STUDIO_COMPONENT_SIZE_DEFAULTS.micro.iconStroke}</span></div>
          <div className="vt-confirmed-size-card"><strong>60PX SUPREME</strong><span>H {STUDIO_COMPONENT_SIZE_DEFAULTS.supreme.height}px · Stroke {STUDIO_COMPONENT_SIZE_DEFAULTS.supreme.stroke}px · R {STUDIO_COMPONENT_SIZE_DEFAULTS.supreme.radius}px · Font {STUDIO_COMPONENT_SIZE_DEFAULTS.supreme.fontSize}px / weight {STUDIO_COMPONENT_SIZE_DEFAULTS.supreme.fontWeight}</span><span>Flat default: no shadow, hover offset, or press offset · icon {STUDIO_COMPONENT_SIZE_DEFAULTS.supreme.iconSize}px / stroke {STUDIO_COMPONENT_SIZE_DEFAULTS.supreme.iconStroke}</span></div>
        </div>
        <div className="vt-confirmed-size-card"><strong>SINGLE-LINE INPUTS · GLOBAL TYPOGRAPHY</strong><span>Standard {STUDIO_COMPONENT_SIZE_DEFAULTS.textInput.standardFontSize}px · compact {STUDIO_COMPONENT_SIZE_DEFAULTS.textInput.compactFontSize}px · weight {STUDIO_COMPONENT_SIZE_DEFAULTS.textInput.fontWeight} · line-height {STUDIO_COMPONENT_SIZE_DEFAULTS.textInput.lineHeight}</span><span>Inputs keep the selected 44px / 28px geometry and use the global single-line type scale.</span></div>
        <div className="vt-confirmed-size-card vt-confirmed-field-typography-exception"><strong>MULTILINE TEXTAREA · REGISTERED EXCEPTION</strong><span>Standard {STUDIO_COMPONENT_SIZE_DEFAULTS.multiline.standardFontSize}px · compact {STUDIO_COMPONENT_SIZE_DEFAULTS.multiline.compactFontSize}px · minimum surface {STUDIO_COMPONENT_SIZE_DEFAULTS.multiline.minHeight}px · weight {STUDIO_COMPONENT_SIZE_DEFAULTS.multiline.fontWeight}</span><span>Textarea-only multiline line-height, padding, and vertical resizing; selected size still controls height family, border, and radius.</span></div>
                <div className="vt-confirmed-global-grid">{Object.entries(STUDIO_COMPONENT_GLOBAL_DEFAULTS).map(([key, value]) => <div key={key}><strong>{key.replace(/([A-Z])/g, " $1")}</strong><span>{formatDefaultValue(value)}</span></div>)}</div>
        <div className="vt-confirmed-defaults-explainer">
          <strong>HOW TO READ THE CURRENT CONTRACT</strong>
          <p><b>Geometry:</b> standard is 44px high / 3px border / 6px radius; compact is 28px / 2px / 4px; Mini is 20px / 1.5px / 3px; Micro is 12px / 1.5px / 3px; Supreme is 60px / 3px / 6px. Default type is Inter, weight 1000, uppercase, 0 tracking, and default line-height (1) unless a family exception is documented.</p>
          <p><b>Field colors:</b> At rest, value, placeholder, caret, and inline text stroke use primary (--pair-a); fill uses primary at 50% opacity and the outer border is black. Focus uses primary fill at 15%, black text fill with primary inline stroke, plus a secondary-color outline derived from size and stroke width (stroke × 0.65) with 0px offset. Field text carries no right inset, so value and caret reach the field edge.</p>
          <p><b>Global interaction defaults:</b> primitive shells are flat and stationary. No shell shadow, hover/press movement, or transition is part of the default contract; explicitly registered inner-icon effects must remain isolated and honor reduced motion.</p>
          <p><b>Icon presets:</b> the default production preset is 38px / 1.9 stroke standard and 24px / 2.0 compact. Current (28px / 18px) and moderate (34px / 22px) presets are opt-in. Circle icon buttons scale the large preset to 80%.</p>
          <p><b>Certification boundary:</b> This section describes the intended canonical contract. Focus, responsive layout, accessibility, and any explicitly registered inner-icon effect require browser verification before certification; primitive shells remain flat and stationary.</p>
        </div>
        </div>
      <h4 className="vt-confirmed-exceptions-heading" id="vt-confirmed-exception-index-title">Global Exceptions · Current Implementation + Verification Boundary</h4>
      <p>Canonical sources: <code>src/studio-ui/primitives/StudioControls.tsx</code>, <code>src/studio-ui/tokens.ts</code>, and <code>src/styles/studio-control-system.css</code>. Named size exceptions are registered in <code>STUDIO_CONTROL_GLOBAL_RULE_EXCEPTIONS</code>; effective CSS can diverge from token metadata.</p>
      <ul>
        <li><strong>BASE SIZE LATTICE:</strong> standard is 44px / 3px stroke / 6px radius; compact is 28px / 2px stroke / 4px radius; Mini is 20px / 1.5px / 3px; Micro is 12px / 1.5px / 3px; Supreme is 60px / 3px / 6px. These are ordinary component sizes, not universal dimensions for every metadata element.</li>
        <li><strong>SINGLE-LINE INPUT TYPOGRAPHY:</strong> 38px standard / 24px compact, weight 1000 and default line-height (1) while retaining selected-size geometry.</li>
        <li><strong>MULTILINE TEXTAREA:</strong> 18px standard / 14px compact, multiline line-height and padding, 92px minimum writing surface, and vertical resize.</li>
                <li><strong>GLOBAL SHADOW + MOTION POLICY:</strong> canonical primitive shells and faces are flat and stationary; obsolete shadow/movement declarations must be removed, not masked by override layers. Browser computed-style verification remains a release gate.</li>
        <li><strong>DROPDOWN:</strong> the trigger uses standard/compact sizing; menu rows and options are not button-press surfaces. A floating panel may have its own stationary shadow. Panel typography and stacking use dropdown-specific CSS.</li>
        <li><strong>SQUARE / CIRCLE ICON BUTTONS:</strong> share the standard/compact size lattice and default flat, stationary shell behavior. Large icon preset is default; circle buttons scale it to 80%. Both shapes take their icon svg box from the split icon source (<code>studio-split-icon-section.css</code>) so rail, square, and circle icons stay in one sizing system. V1–V4 skins and documented inner-icon effects are explicit variants, not global shell behavior.</li>
        <li><strong>VAULT SPECTRUM TAG:</strong> two brackets only — 16px height / 10px type / 4px radius (default) and 20px height / 16px type / 5px radius; 2px border in both, mixed 50% from the tag text colour and 50% from the tag fill, 35% white-mixed spectrum fill, weight 900, 0 tracking, and a flat selected-state colour swap with no shadow, glow, or geometry offset. The 15px donor height is retired.</li>
        <li><strong>CLOSEABLE BADGE:</strong> follows the dense badge ladder rather than a fixed height — supreme 44 / standard 28 / compact 20 / mini 16 / micro 12, with the current 20px render being the compact tier (the default sizeVariant). No outer border, label type at 90% of the tier height with 0 tracking, and an 80%-height circular secondary close control with a primary glyph.</li>
        <li><strong>TAG EDITOR ACTION:</strong> registered compact 28px square plus/check action, 2px stroke and 4px radius with a no shadow under the global flat-control contract.</li>
        <li><strong>SPLIT-LEFT BADGE MICRO DENSITY:</strong> the informational badge uses the global Micro tier: 12px height / 1.5px stroke / 3px radius / 10px type and icons, matching the shared token contract.</li>
        <li><strong>FIELD CARET + FOCUS:</strong> the wide native insertion caret is retained on every text input and textarea; <code>caret-shape: block</code> is requested where supported and must not be simulated with a fake overlay. Fields carry zero right inset so text and caret reach the edge. The secondary outline is derived from size and stroke width (stroke × 0.65) with 0px offset; verify computed styles in a rendered browser.</li>
        <li><strong>REDUCED MOTION:</strong> primitive shells have no default transitions or movement. Explicitly registered inner-icon effects must honor reduced-motion preferences.</li>
        <li><strong>VERIFICATION BOUNDARY:</strong> source text and source tests do not certify the live deployment. Verify standard/compact dimensions, effective shadows/transforms, selected/disabled/loading states, keyboard focus, dropdown stacking, narrow layouts, and reduced motion in a browser.</li>
      </ul>
      <p><strong>Audit status:</strong> this library records the canonical global defaults. A primitive is not certified until its production rendering, tokens, effective CSS, and responsive/accessibility behavior agree with this contract.</p>
      </details>
    </details>

    <Family
      title="44px StudioSwitch"
      primitive="StudioSwitch"
      nonDefaultSettings={[
        "Alternate selected-indicator skins: COLOR SWAP, BLACK, and WHITE.",
        "Round and rectangular variants change track/handle geometry.",
      ]}
      provenance={<Provenance primitive="StudioSwitch" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css" tokens="75.68×44px track; shared four-skin variants." imports={["src/studio-ui/primitives/StudioControls.tsx"]} />}
    >
      <ConfirmedSwitchVariantRows />
    </Family>
    <Family
      title="44px StudioRadio, StudioCheckbox & StudioXCheckbox"
      primitive="StudioRadio StudioCheckbox StudioXCheckbox"
      nonDefaultSettings={[...CONFIRMED_CHOICE_COLOURING_SETTINGS]}
      provenance={<Provenance primitive="StudioRadio StudioCheckbox StudioXCheckbox" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css" tokens="44px standard; four skins." imports={["src/studio-ui/primitives/StudioControls.tsx"]} />}
    >
      <ConfirmedChoiceVariantRows />
    </Family>
    <Family title="Studio Text Input · Standalone + Simple + Floating + Fixed Label" nonDefaultSettings={[
        "Typography is intentionally 38px Standard, 24px Compact, and 10px Micro; label variants do not change those sizes.",
        "Floating labels use 80% of the input font size; fixed-label mode reserves a separate label box matching the multi-select dropdown.",
        "The field carries no right inset: value and placeholder flow to the field edge, and the wide block caret is retained across every variant and tier.",
        "Tracking is 0 on every field tier; size is expressed through height, stroke, and radius only.",
      ]} provenance={<Provenance primitive="StudioTextInput" tsx="src/studio-ui/primitives/StudioTextInput.tsx" css="src/styles/studio-control-system.css + src/styles/studio-text-input.css" tokens="One native input family with simple, floating-label, and fixed-label variants; standard 44px / 38px, compact 28px / 24px, micro 12px / 10px." imports={["src/studio-ui/primitives/StudioTextInput.tsx", "src/styles/studio-control-entry.css", "src/styles/studio-text-input.css"]} />}>
      <div className="vt-confirmed-variant is-full-row"><span>60px supreme · simple input</span><StudioTextInput sizeVariant="supreme" aria-label="Studio plain text input supreme" placeholder="TYPE HERE" data-vt-library-component="StudioTextInput" /></div>
      <div className="vt-confirmed-variant is-full-row"><span>44px standard · simple input</span><StudioTextInput sizeVariant="standard" aria-label="Studio plain text input standard" placeholder="TYPE HERE" data-vt-library-component="StudioTextInput" /></div>
      <div className="vt-confirmed-variant is-full-row"><span>20px Mini · simple input</span><StudioTextInput sizeVariant="mini" aria-label="Studio plain text input Mini" placeholder="TYPE HERE" data-vt-library-component="StudioTextInput" /></div>
      <div className="vt-confirmed-variant is-full-row"><span>28px compact · simple input</span><StudioTextInput sizeVariant="compact" aria-label="Studio plain text input compact" placeholder="TYPE HERE" data-vt-library-component="StudioTextInput" /></div>
      <div className="vt-confirmed-variant is-full-row"><span>12px micro · simple input</span><StudioTextInput sizeVariant="micro" aria-label="Studio plain text input micro" placeholder="TITLE" data-vt-library-component="StudioTextInput" /></div>
      <div className="vt-confirmed-variant is-full-row"><span>Floating label · 44px standard · A</span><StudioTextInput variant="floating-label" floatingLabelVariant="a" label="TITLE" aria-label="Studio floating-label input standard A" data-vt-library-component="StudioTextInput" /></div>
      <div className="vt-confirmed-paired-compact-row">
        <div className="vt-confirmed-variant"><span>Floating label · 28px compact · A</span><StudioTextInput variant="floating-label" floatingLabelVariant="a" label="TITLE" aria-label="Studio floating-label input compact A" sizeVariant="compact" data-vt-library-component="StudioTextInput" /></div>
        <div className="vt-confirmed-variant"><span>Floating label · 28px compact · B · reverse colors</span><StudioTextInput className="is-reverse-colors" variant="floating-label" floatingLabelVariant="b" label="TITLE" aria-label="Studio floating-label input compact B reverse colors" sizeVariant="compact" data-vt-library-component="StudioTextInput" /></div>
      </div>
      <div className="vt-confirmed-variant is-full-row"><span>Fixed label box · 44px standard · A</span><StudioTextInput variant="fixed-label" label="TITLE" aria-label="Studio fixed-label input standard A" sizeVariant="standard" data-vt-library-component="StudioTextInput" /></div>
      <div className="vt-confirmed-paired-compact-row">
        <div className="vt-confirmed-variant"><span>Fixed label box · 28px compact · A</span><StudioTextInput variant="fixed-label" label="TITLE" aria-label="Studio fixed-label input compact A" sizeVariant="compact" data-vt-library-component="StudioTextInput" /></div>
        <div className="vt-confirmed-variant"><span>Fixed label box · 28px compact · B · reverse colors</span><StudioTextInput className="is-reverse-colors" variant="fixed-label" label="TITLE" aria-label="Studio fixed-label input compact B reverse colors" sizeVariant="compact" data-vt-library-component="StudioTextInput" /></div>
      </div>

    </Family>
    <Family title="Studio Text Area · Standalone + Simple + Floating + Fixed Label" nonDefaultSettings={[
        "Textarea exception: 18px Standard / 14px Compact text, multiline line-height/padding, and 92px minimum writing height.",
        "Textareas share the field trait contract: zero right inset so wrapped lines reach the edge, wide block caret, and 0 tracking.",
      ]} provenance={<Provenance primitive="StudioTextArea" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css" tokens="One native textarea family with simple and floating-label variants; 92px minimum surface and standard 18px / compact 14px multiline typography." imports={["src/studio-ui/primitives/StudioControls.tsx"]} />}>
      <div className="vt-confirmed-variant is-full-row"><span>60px supreme · StudioTextArea</span><StudioTextArea sizeVariant="supreme" rows={4} aria-label="Studio text area supreme" placeholder="TYPE HERE" data-vt-library-component="StudioTextArea" /></div>
      <div className="vt-confirmed-variant is-full-row"><span>44px standard · StudioTextArea</span><StudioTextArea sizeVariant="standard" rows={4} aria-label="Studio text area 44px" placeholder="TYPE HERE" data-vt-library-component="StudioTextArea" /></div>
      <div className="vt-confirmed-variant is-full-row"><span>20px Mini · StudioTextArea</span><StudioTextArea sizeVariant="mini" rows={4} aria-label="Studio text area Mini" placeholder="TYPE HERE" data-vt-library-component="StudioTextArea" /></div>
      <div className="vt-confirmed-variant is-full-row"><span>28px compact · StudioTextArea</span><StudioTextArea sizeVariant="compact" rows={4} aria-label="Studio text area 28px" placeholder="TYPE HERE" data-vt-library-component="StudioTextArea" /></div>
      <div className="vt-confirmed-variant is-full-row"><span>Floating label · 44px standard · A</span><StudioTextArea variant="floating-label" floatingLabelVariant="a" label="DESCRIPTION" aria-label="Studio floating-label textarea standard A" rows={4} data-vt-library-component="StudioTextArea" /></div>
      <div className="vt-confirmed-paired-compact-row">
        <div className="vt-confirmed-variant"><span>Floating label · 28px compact · A</span><StudioTextArea variant="floating-label" floatingLabelVariant="a" label="DESCRIPTION" aria-label="Studio floating-label textarea compact A" sizeVariant="compact" rows={4} data-vt-library-component="StudioTextArea" /></div>
        <div className="vt-confirmed-variant"><span>Floating label · 28px compact · B · reverse colors</span><StudioTextArea className="is-reverse-colors" variant="floating-label" floatingLabelVariant="b" label="DESCRIPTION" aria-label="Studio floating-label textarea compact B reverse colors" sizeVariant="compact" rows={4} data-vt-library-component="StudioTextArea" /></div>
      </div>
      <div className="vt-confirmed-variant is-full-row"><span>Fixed label box · 44px standard · A</span><StudioTextArea variant="fixed-label" label="DESCRIPTION" aria-label="Studio fixed-label textarea standard A" sizeVariant="standard" rows={4} data-vt-library-component="StudioTextArea" /></div>
      <div className="vt-confirmed-paired-compact-row">
        <div className="vt-confirmed-variant"><span>Fixed label box · 28px compact · A</span><StudioTextArea variant="fixed-label" label="DESCRIPTION" aria-label="Studio fixed-label textarea compact A" sizeVariant="compact" rows={4} data-vt-library-component="StudioTextArea" /></div>
        <div className="vt-confirmed-variant"><span>Fixed label box · 28px compact · B · reverse colors</span><StudioTextArea className="is-reverse-colors" variant="fixed-label" label="DESCRIPTION" aria-label="Studio fixed-label textarea compact B reverse colors" sizeVariant="compact" rows={4} data-vt-library-component="StudioTextArea" /></div>
      </div>
    </Family>

    <Family title="Studio Text Box · Supreme + Standard + Compact + Mini + Micro" nonDefaultSettings={[
        "Read-only display exception: selectable text, preserved newlines, wrapping long words, and no caret, editing behavior, or tab stop.",
        "Display text stays black with black glyph stroke; primary inset and secondary 65%-stroke outline remain visible, with 0.85 line-height.",
        "Height is content-driven; newlines are preserved and long words wrap rather than overflow.",
        "The read-only surface is also edge-flush on the right and uses 0 tracking; its secondary outline is derived from size and stroke width rather than focus.",
      ]} provenance={<Provenance primitive="StudioTextBox" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css" tokens="Shared field geometry across Supreme / Standard / Compact / Mini / Micro; black text and black glyph stroke; primary inset and secondary outline at 65% of the selected border; 0.85 line-height." imports={["src/studio-ui/primitives/StudioControls.tsx"]} />}>
      <div className="vt-confirmed-variant is-full-row"><span>SUPREME · 24.55PX</span><StudioTextBox size="supreme" aria-label="Studio text box supreme" data-vt-library-component="StudioTextBox">Supreme read-only text uses the shared field border and focus contract.</StudioTextBox></div>
      <div className="vt-confirmed-variant is-full-row"><span>STANDARD · 18PX</span><StudioTextBox aria-label="Studio text box standard" data-vt-library-component="StudioTextBox">A read-only description that can contain as little or as much text as needed.</StudioTextBox></div>
      <div className="vt-confirmed-variant is-full-row"><span>COMPACT · 14PX</span><StudioTextBox size="compact" aria-label="Studio text box compact" data-vt-library-component="StudioTextBox">Compact display text. A second row remains aligned to the textarea line-height.</StudioTextBox></div>
      <div className="vt-confirmed-variant is-full-row"><span>MINI · 17.5PX</span><StudioTextBox size="mini" aria-label="Studio text box Mini" data-vt-library-component="StudioTextBox">Mini display text uses the 20px control tier.</StudioTextBox></div>
      <div className="vt-confirmed-variant is-full-row"><span>MICRO · 10PX</span><StudioTextBox size="micro" aria-label="Studio text box micro" data-vt-library-component="StudioTextBox">Micro display text.</StudioTextBox></div>
    </Family>
    <CanonicalControlFamilies />
    <CanonicalWordToggleFamily />
    <p className="vt-confirmed-intro">Production primitives · standard + compact.</p>
    <ConfirmedStudioButtonFamily />
    <ConfirmedStudioSplitButtonFamily />
    <ConfirmedStudioDropdownFamily />
    <CanonicalSplitBadgeFamily />


    

    <Family title="Square Icon Button · Standard + Compact" nonDefaultSettings={[
        "All skins and interaction effects are arranged by size, not split into separate effect modules.",
        "Bell ring and download/check variants are interactive toggles; success feedback is shown only for a confirmed outcome.",
        "Badges, tooltips, and effect ripples are allowed to extend beyond the square button face.",
        "Icon box sizing is imported from the split icon source (studio-split-icon-section.css), so square, circle, and rail icons resolve to one shared svg box instead of per-family sizes.",
      ]} provenance={<Provenance primitive="StudioSquareIconButton · V1–V4 + activation, badge, heart, bell, refresh, like, download/check effects" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css" tokens="44px standard / 28px compact; token-owned control geometry; optional effects and state feedback." imports={["src/studio-ui/index.ts", "src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx"]} />}>
      <div className="vt-confirmed-variant is-full-row vt-confirmed-square-variant-row">
        <span>44px STANDARD · ALL SKINS + EFFECTS</span>
        <div className="vt-confirmed-square-variant-grid">
          <StudioSquareIconButton iconPreset="heart" label="Standard V1 primary" variant="v1" sizeVariant="standard" data-vt-library-component="StudioSquareIconButton" />
          <StudioSquareIconButton iconPreset="heart" label="Standard V2 secondary" variant="v2" sizeVariant="standard" data-vt-library-component="StudioSquareIconButton" />
          <StudioSquareIconButton iconPreset="heart" label="Standard V3 state toggle" variant="v3" sizeVariant="standard" data-vt-library-component="StudioSquareIconButton" />
          <StudioSquareIconButton iconPreset="heart" label="Standard V4 black" variant="v4" sizeVariant="standard" data-vt-library-component="StudioSquareIconButton" />
          <StudioSquareIconButton iconPreset="heart" label="Pop on activation" effect="pop-on-activation" variant="v3" sizeVariant="standard" data-vt-library-component="StudioSquareIconButton" />
          <StudioSquareIconButton iconPreset="bell" label="Notification badge" effect="notification" badge={3} sizeVariant="standard" data-vt-library-component="StudioSquareIconButton" />
          <StudioSquareIconButton iconPreset="heart" label="Heart pop ripple" effect="heart-pop" sizeVariant="standard" data-vt-library-component="StudioSquareIconButton" />
          <StudioSquareIconButton iconPreset="bell" label="Bell ring state toggle" effect="bell-ring" variant="v3" sizeVariant="standard" data-vt-library-component="StudioSquareIconButton" />
          <StudioSquareIconButton iconPreset="download-check" label="Download check toggle" effect="download" variant="v3" sizeVariant="standard" data-vt-library-component="StudioSquareIconButton" />
          <StudioSquareIconButton iconPreset="download-check" label="Download succeeded" effect="download-success" success tooltip="DOWNLOADED" sizeVariant="standard" data-vt-library-component="StudioSquareIconButton" />
          <StudioSquareIconButton iconPreset="refresh" label="Refresh spin with tooltip" effect="refresh" tooltip="REFRESH" sizeVariant="standard" data-vt-library-component="StudioSquareIconButton" />
          <StudioSquareIconButton iconPreset="like" label="Like pop with live count" effect="like" badge={0} sizeVariant="standard" data-vt-library-component="StudioSquareIconButton" />
        </div>
      </div>
      <div className="vt-confirmed-variant is-full-row vt-confirmed-square-variant-row">
        <span>28px COMPACT · ALL SKINS + EFFECTS</span>
        <div className="vt-confirmed-square-variant-grid">
          <StudioSquareIconButton iconPreset="heart" label="Compact V1 primary" variant="v1" sizeVariant="compact" data-vt-library-component="StudioSquareIconButton" />
          <StudioSquareIconButton iconPreset="heart" label="Compact V2 secondary" variant="v2" sizeVariant="compact" data-vt-library-component="StudioSquareIconButton" />
          <StudioSquareIconButton iconPreset="heart" label="Compact V3 state toggle" variant="v3" sizeVariant="compact" data-vt-library-component="StudioSquareIconButton" />
          <StudioSquareIconButton iconPreset="heart" label="Compact V4 black" variant="v4" sizeVariant="compact" data-vt-library-component="StudioSquareIconButton" />
          <StudioSquareIconButton iconPreset="heart" label="Compact pop on activation" effect="pop-on-activation" variant="v3" sizeVariant="compact" data-vt-library-component="StudioSquareIconButton" />
          <StudioSquareIconButton iconPreset="bell" label="Compact notification badge" effect="notification" badge={3} sizeVariant="compact" data-vt-library-component="StudioSquareIconButton" />
          <StudioSquareIconButton iconPreset="heart" label="Compact heart pop ripple" effect="heart-pop" sizeVariant="compact" data-vt-library-component="StudioSquareIconButton" />
          <StudioSquareIconButton iconPreset="bell" label="Compact bell ring state toggle" effect="bell-ring" variant="v3" sizeVariant="compact" data-vt-library-component="StudioSquareIconButton" />
          <StudioSquareIconButton iconPreset="download-check" label="Compact download check toggle" effect="download" variant="v3" sizeVariant="compact" data-vt-library-component="StudioSquareIconButton" />
          <StudioSquareIconButton iconPreset="download-check" label="Compact download succeeded" effect="download-success" success tooltip="DOWNLOADED" sizeVariant="compact" data-vt-library-component="StudioSquareIconButton" />
          <StudioSquareIconButton iconPreset="refresh" label="Compact refresh spin with tooltip" effect="refresh" tooltip="REFRESH" sizeVariant="compact" data-vt-library-component="StudioSquareIconButton" />
          <StudioSquareIconButton iconPreset="like" label="Compact like pop with live count" effect="like" badge={0} sizeVariant="compact" data-vt-library-component="StudioSquareIconButton" />
        </div>
      </div>
    </Family>
    <Family
      title="Square Icon Button Groups · Five Joined Squares · Standard + Compact"
      nonDefaultSettings={[
        "Each group contains five joined square faces and retains intrinsic content width.",
        "V3 is the primary-to-secondary selectable skin: four specimens begin in the primary state and one begins selected in secondary.",
        "Standard is the default action row; Compact is the dense-toolbar variant. Both use the same five-square geometry.",
      ]}
      provenance={<Provenance primitive="StudioSquareIconButtonGroup / StudioSquareIconButton" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css" tokens="44px standard / 28px compact · five joined square faces · primary default / secondary selected · intrinsic content width" imports={["src/studio-ui/primitives/StudioControls.tsx", "src/studio-ui/index.ts"]} />}
    >
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSquareIconButtonGroup" style={{ display: "grid", gap: 8, justifyItems: "start", width: "max-content", maxWidth: "100%", minWidth: 0 }}>
        <span>STANDARD · FIVE JOINED SQUARES · ONE SELECTED</span>
        <StudioSquareIconButtonGroup sizeVariant="standard" aria-label="Standard five-square joined icon actions">
          <StudioSquareIconButton icon={<Home aria-hidden="true" />} label="Home" sizeVariant="standard" variant="v3" />
          <StudioSquareIconButton icon={<Settings2 aria-hidden="true" />} label="Settings" sizeVariant="standard" variant="v3" />
          <StudioSquareIconButton icon={<Sparkles aria-hidden="true" />} label="Enhance" sizeVariant="standard" variant="v3" defaultSelected={true} />
          <StudioSquareIconButton icon={<Check aria-hidden="true" />} label="Confirm" sizeVariant="standard" variant="v3" />
          <StudioSquareIconButton icon={<Info aria-hidden="true" />} label="Information" sizeVariant="standard" variant="v3" />
        </StudioSquareIconButtonGroup>
        <span>COMPACT · FIVE JOINED SQUARES · ONE SELECTED</span>
        <StudioSquareIconButtonGroup sizeVariant="compact" aria-label="Compact five-square joined icon actions">
          <StudioSquareIconButton icon={<Home aria-hidden="true" />} label="Home" sizeVariant="compact" variant="v3" />
          <StudioSquareIconButton icon={<Settings2 aria-hidden="true" />} label="Settings" sizeVariant="compact" variant="v3" />
          <StudioSquareIconButton icon={<Sparkles aria-hidden="true" />} label="Enhance" sizeVariant="compact" variant="v3" defaultSelected={true} />
          <StudioSquareIconButton icon={<Check aria-hidden="true" />} label="Confirm" sizeVariant="compact" variant="v3" />
          <StudioSquareIconButton icon={<Info aria-hidden="true" />} label="Information" sizeVariant="compact" variant="v3" />
        </StudioSquareIconButtonGroup>
      </div>
    </Family>
    
    
    <Family
      title="Tone Icon Title Information Module · Four Tones"
      primitive="StudioToneIconTitleModule"
      nonDefaultSettings={[
        "One production split-left icon + title module; tone selects the semantic pair and never changes geometry.",
        "Four documented tones (brain, analytics, quick-action, control) are the complete production tone API.",
        "Informational module, not an action surface: the icon rail is secondary and the title bay is primary.",
      ]}
      provenance={<Provenance primitive="StudioToneIconTitleModule (StudioIconTitleModule)" tsx="src/studio-ui/primitives/StudioIconTitleModule.tsx" css="src/styles/studio-control-system.css" tokens="44px standard · secondary icon rail · primary title bay · four semantic tones" imports={["src/studio-ui/primitives/StudioIconTitleModule.tsx", "src/studio-ui/index.ts"]} />}
    >
      {([
        { tone: "brain" as const, icon: <Sparkles aria-hidden="true" />, title: "CHANNEL BRAIN", subtitle: "Context, memory, and recommendations" },
        { tone: "analytics" as const, icon: <Home aria-hidden="true" />, title: "ANALYTICS", subtitle: "Canonical channel performance data" },
        { tone: "quick-action" as const, icon: <Check aria-hidden="true" />, title: "QUICK ACTION", subtitle: "One-tap creator workflow handoff" },
        { tone: "control" as const, icon: <Settings2 aria-hidden="true" />, title: "CONTROL", subtitle: "Preferences and system configuration" },
      ]).map((row) => <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioToneIconTitleModule" data-vt-tone={row.tone} key={row.tone}>
        <span>{row.tone.toUpperCase()} · TONE ICON TITLE</span>
        <StudioToneIconTitleModule tone={row.tone} icon={row.icon} title={row.title} subtitle={row.subtitle} size="standard" />
      </div>)}
    </Family>
    <Family
      title="Studio Daily Oracle Module · Accent Rail Information"
      primitive="StudioDailyOracleModule"
      nonDefaultSettings={[
        "The accent rail touches the outer module stroke; rail color carries the semantic category.",
        "Informational insight module with one optional action icon; it does not own scheduling or analytics data.",
      ]}
      provenance={<Provenance primitive="StudioDailyOracleModule" tsx="src/studio-ui/primitives/StudioDailyOracleModule.tsx" css="src/styles/studio-control-system.css" tokens="44px standard · accent rail color · primary body · flat stationary shell" imports={["src/studio-ui/primitives/StudioDailyOracleModule.tsx", "src/studio-ui/index.ts"]} />}
    >
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDailyOracleModule">
        <span>DAILY ORACLE · ACCENT RAIL</span>
        <StudioDailyOracleModule
          title="Publish cadence needs attention"
          body="The color rail touches the outer module stroke. Review the latest audience signals before planning the next release."
          railColor="#ff4d6d"
          actionIcon={<Sparkles aria-hidden="true" />}
          actionAriaLabel="Open publish cadence"
          size="standard"
        />
      </div>
    </Family>
    <Family
      title="Studio Interactive Checklist · Progress Bar"
      primitive="StudioInteractiveChecklist"
      nonDefaultSettings={[
        "Rows are interactive production checkboxes; the progress bar reflects checked rows.",
        "Badge tones are limited to the documented high / medium / today / urgent / neutral set.",
      ]}
      provenance={<Provenance primitive="StudioInteractiveChecklist" tsx="src/studio-ui/primitives/StudioInteractiveChecklist.tsx" css="src/styles/studio-control-system.css" tokens="44px standard rows · secondary progress bar · paired badge tones · flat stationary shell" imports={["src/studio-ui/primitives/StudioInteractiveChecklist.tsx", "src/studio-ui/index.ts"]} />}
    >
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioInteractiveChecklist">
        <span>INTERACTIVE CHECKLIST · FOUR ROWS</span>
        <StudioInteractiveChecklist
          title="LAUNCH CHECKLIST"
          size="standard"
          items={[
            { id: "thumb", label: "Thumbnail approved", description: "Final art exported", badge: "HIGH", badgeTone: "high", checked: true },
            { id: "title", label: "Title locked", badge: "TODAY", badgeTone: "today" },
            { id: "sponsor", label: "Sponsor deliverables approved", badge: "URGENT", badgeTone: "urgent", checked: true },
            { id: "schedule", label: "Schedule premiere", badgeTone: "neutral" },
          ]}
        />
      </div>
    </Family>
    <Family
      title="Studio Spectrum Surface · Full-Bleed Gradient"
      primitive="StudioSpectrumSurface"
      nonDefaultSettings={[
        "Gradient reaches every module edge and the divider spans left to right.",
        "Surface only: it carries content, it is not a control and adds no interaction states.",
      ]}
      provenance={<Provenance primitive="StudioSpectrumSurface" tsx="src/studio-ui/primitives/StudioSpectrumSurface.tsx" css="src/styles/studio-control-system.css" tokens="Full-bleed spectrum gradient · secondary divider · content padding from the Studio spacing scale" imports={["src/studio-ui/primitives/StudioSpectrumSurface.tsx", "src/studio-ui/index.ts"]} />}
    >
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSpectrumSurface">
        <span>SPECTRUM SURFACE · STANDARD</span>
        <StudioSpectrumSurface title="VIEWTUBE SPECTRUM SURFACE" size="standard">
          Gradient reaches every module edge; the divider spans left to right.
        </StudioSpectrumSurface>
      </div>
    </Family>
    <Family
      title="Top Split Module · Left / Right / Double / None"
      nonDefaultSettings={[
        "The canonical module composes a split-control header with a white content body; it does not replace the retired split-rail accordion.",
        "Header rails use the secondary pair color and remain square; the body is a separate white content region.",
        "Examples cover all four header layouts at standard and compact sizes; accent tone is shown separately.",
      ]}
      provenance={<Provenance primitive="StudioTopSplitModule" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css" tokens="44px standard / 28px compact · left/right/double/none header rails · default/accent tone · white body" imports={["src/studio-ui/primitives/StudioControls.tsx", "src/studio-ui/index.ts"]} />}
    >
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioTopSplitModule" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8, minWidth: 0 }}>
        <StudioTopSplitModule title="LEFT RAIL" split="left" startIcon={<Home size={18} aria-hidden="true" />} sizeVariant="standard">
          <p style={{ margin: 0, padding: 8 }}>Header rail at start; content stays white.</p>
        </StudioTopSplitModule>
        <StudioTopSplitModule title="RIGHT RAIL" split="right" endIcon={<Settings2 size={18} aria-hidden="true" />} sizeVariant="standard">
          <p style={{ margin: 0, padding: 8 }}>Header rail at end; content stays white.</p>
        </StudioTopSplitModule>
        <StudioTopSplitModule title="DOUBLE RAIL" split="double" startIcon={<Home size={16} aria-hidden="true" />} endIcon={<Settings2 size={16} aria-hidden="true" />} sizeVariant="compact">
          <p style={{ margin: 0, padding: 8 }}>Paired secondary rails around the title.</p>
        </StudioTopSplitModule>
        <StudioTopSplitModule title="NO RAILS" split="none" sizeVariant="compact" tone="accent">
          <p style={{ margin: 0, padding: 8 }}>Compact accent header with no side rails.</p>
        </StudioTopSplitModule>
      </div>
    </Family>
    <Family
      title="Split-left Button · Standard + Compact"
      nonDefaultSettings={[
        "Canonical split-left button with an independent leading icon rail and stationary outer shell.",
        "The two compact examples share one row and retain their individual accessible names.",
      ]}
      provenance={<Provenance primitive="StudioSplitLeftButton" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css" tokens="44px standard / 28px compact · shared button palettes · square leading icon rail." imports={["src/studio-ui/primitives/StudioControls.tsx"]} />}
    >
      <div className="vt-confirmed-variant is-full-row">
        <span>44px standard · edit action</span>
        <StudioSplitLeftButton icon={<Settings2 aria-hidden="true" />} sizeVariant="standard" aria-label="Standard split-left edit action" data-vt-library-component="StudioSplitLeftButton">EDIT</StudioSplitLeftButton>
      </div>
      <div className="vt-confirmed-paired-compact-row">
        <div className="vt-confirmed-variant"><span>28px compact · edit action</span><StudioSplitLeftButton icon={<Settings2 aria-hidden="true" />} sizeVariant="compact" aria-label="Compact split-left edit action" data-vt-library-component="StudioSplitLeftButton">EDIT</StudioSplitLeftButton></div>
        <div className="vt-confirmed-variant"><span>28px compact · create action</span><StudioSplitLeftButton icon={<Sparkles aria-hidden="true" />} sizeVariant="compact" aria-label="Compact split-left create action" data-vt-library-component="StudioSplitLeftButton">CREATE</StudioSplitLeftButton></div>
      </div>
    </Family>
    <Family
      title="Play/Pause Split-left Button · 44px + 28px"
      nonDefaultSettings={[
        "Reserves label width so Play/Pause does not resize the control.",
        "Supports uncontrolled or parent-controlled playback state.",
      ]}
      provenance={<Provenance primitive="StudioPlayPauseButton" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css" tokens="Canonical StudioSplitLeftButton composition; stable Play/Pause label geometry; selected-color swap; 44px / 28px sizes." imports={["src/studio-ui/primitives/StudioControls.tsx"]} />}
    >
      <div className="vt-confirmed-variant is-full-row">
        <span>44px standard · click to toggle Play / Pause</span>
        <StudioPlayPauseButton sizeVariant="standard" data-vt-library-component="StudioPlayPauseButton" />
      </div>
      <div className="vt-confirmed-paired-compact-row">
        <div className="vt-confirmed-variant"><span>28px compact · click to toggle</span><StudioPlayPauseButton sizeVariant="compact" data-vt-library-component="StudioPlayPauseButton" /></div>
        <div className="vt-confirmed-variant"><span>28px compact · starts selected</span><StudioPlayPauseButton sizeVariant="compact" defaultPlaying data-vt-library-component="StudioPlayPauseButton" /></div>
      </div>
    </Family>
    <Family
      title="Circle Icon Button · 44px + 28px"
      nonDefaultSettings={[
        "Circular shape uses 80% of the canonical large icon preset: 30.4px / 1.9 stroke standard and 19.2px / 2.0 compact.",
        "The circle shares the split icon source box with the square icon button, so icon sizing changes in one place and both shapes follow.",
      ]}
      provenance={<Provenance primitive="StudioCircleIconButton" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css" tokens="Circular shape wrapper over StudioSquareIconButton; shared V1–V4, sizing, effects, and accessibility contracts." imports={["src/studio-ui/primitives/StudioControls.tsx"]} />}
    >
      <div className="vt-confirmed-variant is-full-row">
        <span>44px standard · variants 1–4</span>
        <div className="vt-confirmed-square-variant-grid">
          <StudioCircleIconButton icon={<Settings2 aria-hidden="true" />} label="Circle icon button V1" variant="v1" sizeVariant="standard" data-vt-library-component="StudioCircleIconButton" />
          <StudioCircleIconButton icon={<Settings2 aria-hidden="true" />} label="Circle icon button V2" variant="v2" sizeVariant="standard" data-vt-library-component="StudioCircleIconButton" />
          <StudioCircleIconButton icon={<Sparkles aria-hidden="true" />} label="Circle icon button V3 toggle" variant="v3" sizeVariant="standard" data-vt-library-component="StudioCircleIconButton" />
          <StudioCircleIconButton icon={<Settings2 aria-hidden="true" />} label="Circle icon button V4" variant="v4" sizeVariant="standard" data-vt-library-component="StudioCircleIconButton" />
        </div>
      </div>
      <div className="vt-confirmed-variant is-full-row">
        <span>28px compact · variants 1–4</span>
        <div className="vt-confirmed-square-variant-grid">
          <StudioCircleIconButton icon={<Settings2 aria-hidden="true" />} label="Compact circle icon button V1" variant="v1" sizeVariant="compact" data-vt-library-component="StudioCircleIconButton" />
          <StudioCircleIconButton icon={<Settings2 aria-hidden="true" />} label="Compact circle icon button V2" variant="v2" sizeVariant="compact" data-vt-library-component="StudioCircleIconButton" />
          <StudioCircleIconButton icon={<Sparkles aria-hidden="true" />} label="Compact circle icon button V3 toggle" variant="v3" sizeVariant="compact" data-vt-library-component="StudioCircleIconButton" />
          <StudioCircleIconButton icon={<Settings2 aria-hidden="true" />} label="Compact circle icon button V4" variant="v4" sizeVariant="compact" data-vt-library-component="StudioCircleIconButton" />
        </div>
      </div>
      {(["supreme", "mini", "micro"] as const).map(size => <div className="vt-confirmed-variant is-full-row vt-confirmed-square-variant-row" key={size}><span>{size.toUpperCase()} · VARIANTS 1–4</span><div className="vt-confirmed-square-variant-grid">{(["v1", "v2", "v3", "v4"] as const).map(variant => <StudioCircleIconButton key={variant} icon={<Settings2 aria-hidden="true" />} label={size + " circle icon " + variant} variant={variant} sizeVariant={size} data-vt-library-component="StudioCircleIconButton" />)}</div></div>)}
      <div className="vt-confirmed-variant"><span>44px standard · disabled</span><StudioCircleIconButton icon={<Settings2 aria-hidden="true" />} label="Disabled circle icon button" variant="v1" sizeVariant="standard" disabled data-vt-library-component="StudioCircleIconButton" /></div>
    </Family>
    <Family
      title="StudioSpectrumTag · 16px Default + 20px Bracket"
      nonDefaultSettings={[
        "Two brackets only: 16px height with 10px type (default), and 20px height with 16px type via size=\"20px\". The 15px donor height is retired and renders as 16px.",
        "The perimeter is 2px in both brackets and derives from the tag itself: 50% text colour mixed with 50% background fill, so the border reads as part of the tint rather than a separate outline.",
        "Fill is 35% of the alphabetical spectrum colour mixed with white; text is the resolved spectrum colour; tracking is 0. Selected state inverts the fill and stays flat with no shadow, glow, or geometry offset.",
      ]}
      provenance={<Provenance
        primitive="StudioSpectrumTag"
        tsx="src/studio-ui/primitives/StudioControls.tsx"
        css="src/styles/studio-control-system.css"
        tokens={`H ${STUDIO_CONTROL_GLOBAL_RULE_EXCEPTIONS.vaultSpectrumTag.height} · border ${STUDIO_CONTROL_GLOBAL_RULE_EXCEPTIONS.vaultSpectrumTag.borderWidth} · radius ${STUDIO_CONTROL_GLOBAL_RULE_EXCEPTIONS.vaultSpectrumTag.radius} · ${STUDIO_CONTROL_GLOBAL_RULE_EXCEPTIONS.vaultSpectrumTag.fontSize} · weight ${STUDIO_CONTROL_GLOBAL_RULE_EXCEPTIONS.vaultSpectrumTag.fontWeight} · fill 35% white mix · tracking 0`}
        imports={["src/components/subtoolbox/VaultAssetModule.tsx", "src/studio-ui/primitives/StudioControls.tsx"]}
      />}
    >
      <p className="vt-confirmed-defaults-summary">Intentional exception to global control geometry · 50 continuous alphabetical spectrum samples · exact Vault asset-module chip styling</p>
      <div className="vt-confirmed-variant is-full-row vt-confirmed-spectrum-tag-variant" data-vt-library-component="StudioSpectrumTag">
        <span>16PX · 50 SPECTRUM SAMPLES</span>
        <div className="vt-confirmed-spectrum-tag-grid">
          <StudioSpectrumTag label="AARDVARK" />
          <StudioSpectrumTag label="AZURE" />
          <StudioSpectrumTag label="BANANA" />
          <StudioSpectrumTag label="BLUEBELL" />
          <StudioSpectrumTag label="CANDY" />
          <StudioSpectrumTag label="CITRUS" />
          <StudioSpectrumTag label="DAFFODIL" />
          <StudioSpectrumTag label="DENIM" />
          <StudioSpectrumTag label="EBONY" />
          <StudioSpectrumTag label="EMERALD" />
          <StudioSpectrumTag label="FERN" />
          <StudioSpectrumTag label="FROST" />
          <StudioSpectrumTag label="GOLD" />
          <StudioSpectrumTag label="GREEN" />
          <StudioSpectrumTag label="HAZEL" />
          <StudioSpectrumTag label="HONEY" />
          <StudioSpectrumTag label="INDIGO" />
          <StudioSpectrumTag label="IVORY" />
          <StudioSpectrumTag label="JADE" />
          <StudioSpectrumTag label="JASMINE" />
          <StudioSpectrumTag label="KIWI" />
          <StudioSpectrumTag label="KUMQUAT" />
          <StudioSpectrumTag label="LAVENDER" />
          <StudioSpectrumTag label="LEMON" />
          <StudioSpectrumTag label="MAGENTA" />
          <StudioSpectrumTag label="MINT" />
          <StudioSpectrumTag label="NAVY" />
          <StudioSpectrumTag label="NEON" />
          <StudioSpectrumTag label="OPAL" />
          <StudioSpectrumTag label="ORANGE" />
          <StudioSpectrumTag label="PEACH" />
          <StudioSpectrumTag label="PERIWINKLE" />
          <StudioSpectrumTag label="QUARTZ" />
          <StudioSpectrumTag label="QUINCE" />
          <StudioSpectrumTag label="ROSE" />
          <StudioSpectrumTag label="RUBY" />
          <StudioSpectrumTag label="SAPPHIRE" />
          <StudioSpectrumTag label="SCARLET" />
          <StudioSpectrumTag label="TEAL" />
          <StudioSpectrumTag label="TURQUOISE" />
          <StudioSpectrumTag label="ULTRAMARINE" />
          <StudioSpectrumTag label="UMBER" />
          <StudioSpectrumTag label="VIOLET" />
          <StudioSpectrumTag label="VIRIDIAN" />
          <StudioSpectrumTag label="WALNUT" />
          <StudioSpectrumTag label="WHITE" />
          <StudioSpectrumTag label="XANTHAN" />
          <StudioSpectrumTag label="XENON" />
          <StudioSpectrumTag label="YELLOW" />
          <StudioSpectrumTag label="ZUCCHINI" />
        </div>
        <div className="vt-confirmed-spectrum-tag-selected">
          <span>Selected-state treatment · both brackets</span>
          <StudioSpectrumTag label="DESIGN" selected />
          <StudioSpectrumTag label="DESIGN" size="20px" selected />
        </div>
      </div>
      <div className="vt-confirmed-variant is-full-row vt-confirmed-spectrum-tag-variant" data-vt-library-component="StudioSpectrumTag" data-vt-spectrum-tag-size="20px">
        <span>20PX · 16PX TYPE</span>
        <div className="vt-confirmed-spectrum-tag-grid">
          {["AARDVARK", "AZURE", "BANANA", "BLUEBELL", "CANDY", "CITRUS", "DAFFODIL", "DENIM", "EBONY", "EMERALD", "FERN", "FROST", "GOLD", "GREEN", "HAZEL", "HONEY", "INDIGO", "IVORY", "JADE", "JASMINE", "KIWI", "KUMQUAT", "LAVENDER", "LEMON", "MAGENTA", "MINT", "NAVY", "NEON", "OPAL", "ORANGE"].map(label => <StudioSpectrumTag key={label} label={label} size="20px" />)}
        </div>
      </div>
    </Family>
    <Family
      title="StudioCloseableBadge · Size System · 44 / 28 / 20 / 16 / 12"
      nonDefaultSettings={[
        "Aligned to the dense badge ladder rather than a fixed height: supreme 44, standard 28, compact 20, mini 16, micro 12.",
        "The 20px version people see by default is the compact tier: sizeVariant defaults to compact, so the default render stays 20px tall.",
        "Label type is 90% of the tier height with 0 tracking, the close affordance is 80% of the tier height, and the badge stays content-width with no outer border.",
      ]}
      provenance={<Provenance primitive="StudioCloseableBadge" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css" tokens="44 / 28 / 20 / 16 / 12 ladder · default compact 20px · no border · type at 90% of tier height · close control at 80% · content width · secondary close affordance." imports={["src/studio-ui/primitives/StudioControls.tsx"]} />}
    >
      <div className="vt-confirmed-variant is-full-row vt-confirmed-tag-editor-variant" data-vt-library-component="StudioCloseableBadge">
        <span>SIZE LADDER · 44 / 28 / 20 / 16 / 12</span>
        <div className="vt-confirmed-tag-editor-badge-row">
          <StudioCloseableBadge label="Supreme" sizeVariant="supreme" entering={false} />
          <StudioCloseableBadge label="Standard" sizeVariant="standard" entering={false} />
          <StudioCloseableBadge label="Compact" sizeVariant="compact" entering={false} />
          <StudioCloseableBadge label="Mini" sizeVariant="mini" entering={false} />
          <StudioCloseableBadge label="Micro" sizeVariant="micro" entering={false} />
        </div>
      </div>
      <div className="vt-confirmed-variant is-full-row vt-confirmed-tag-editor-variant" data-vt-library-component="StudioCloseableBadge" data-vt-badge-variant="default">
        <span>DEFAULT · COMPACT 20PX</span>
        <div className="vt-confirmed-tag-editor-badge-row">
          <StudioCloseableBadge label="Tag One" entering={false} />
          <StudioCloseableBadge label="Featured" entering={false} />
          <StudioCloseableBadge label="Live" entering={false} />
        </div>
      </div>
    </Family>
    <Family
      title="StudioTagEditor · Tokenized Actions"
      nonDefaultSettings={[
        "Dedicated tag editor section with its own add, confirm, remove, and action-size contract.",
        "The editor's action geometry follows the registered exception tokens; tag chips are not promoted to the top primitive ledger.",
      ]}
      provenance={<Provenance primitive="StudioTagEditor" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css" tokens={`Action H ${STUDIO_CONTROL_GLOBAL_RULE_EXCEPTIONS.tagEditorAction.height}px / stroke ${STUDIO_CONTROL_GLOBAL_RULE_EXCEPTIONS.tagEditorAction.stroke}px / radius ${STUDIO_CONTROL_GLOBAL_RULE_EXCEPTIONS.tagEditorAction.radius}px.`} imports={["src/studio-ui/primitives/StudioControls.tsx"]} />}
    >
      <div className="vt-confirmed-variant is-full-row vt-confirmed-tag-editor-variant" data-vt-library-component="StudioTagEditor">
        <span>INTERACTIVE TAG EDITOR · ADD, CONFIRM, FLY, REMOVE</span>
        <StudioTagEditor defaultValue={["Tag One", "Featured"]} ariaLabel="Dedicated tag editor specimen" />
      </div>
    </Family>
    <Family
      title="Upload Frame · Standard + Compact"
      nonDefaultSettings={[
        "Canvas component uses a 16:9 frame at every breakpoint.",
        "Conic border, breathing layers, and image preview derive their colors from the active primary/secondary pair.",
        "Native file picker and drag/drop support image/video files; image previews use the oversized centered disc and multiple images cycle every 3 seconds with a 0.5-second cross-fade.",
        "The bottom filename badge has upload and image end-rail icons; long filenames switch to a two-line half-scale treatment without truncation to an ellipsis.",
        "Object URLs are revoked when the selection changes or the component unmounts; disabled and reduced-motion behavior remain supported.",
      ]}
      provenance={<Provenance primitive="StudioUploadFrame" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css + studio-upload-frame-thumbnails.css" tokens="Full-row canvas · pair A/B gradients · 16:9 ratio · 110%-height image disc · 3s thumbnail interval / 0.5s fade" imports={["src/studio-ui/primitives/StudioControls.tsx", "src/styles/studio-upload-frame-thumbnails.css"]} />}
    >
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioUploadFrame">
        <span>Standard · default upload frame</span>
        <StudioUploadFrame aria-label="Standard upload frame example" />
        <span>Compact · image upload</span>
        <StudioUploadFrame sizeVariant="compact" accept="image/*" aria-label="Compact image upload example" />
        <span>Multiple images · cycling thumbnail preview</span>
        <StudioUploadFrame multiple accept="image/*" aria-label="Multiple image upload example" />
      </div>
    </Family>
    <Family
      title="Publishing Card · 5:7 Compound Composition"
      nonDefaultSettings={[
        "Composition built from canonical Studio Controls primitives; it is a composition, not a new primitive family.",
        "Outer shell maintains a 5:7 ratio with a black 3px border, 6px radius, and 25% secondary-pair fill.",
        "Includes standard, compact, and micro density variants; micro uses the canonical compact textarea because Studio textareas do not define a micro tier.",
        "Includes fixed-label title and description, a 16:9 image upload frame, removable tags, and Playlist / Category / Location / Publish Date selectors.",
        "Uses active primary/secondary pair styling and canonical upload and tag components; composition-specific responsive layout is owned by studio-publishing-card.css.",
      ]}
      provenance={<Provenance primitive="StudioPublishingCard composition" tsx="src/studio-ui/compositions/StudioPublishingCard.tsx" css="src/styles/studio-publishing-card.css" tokens="5:7 shell · standard 44px / compact 28px / micro 12px control tiers · 16:9 thumbnail · 25% secondary fill · size-matched black border/radius · primary inset + secondary outline" imports={["src/studio-ui/compositions/StudioPublishingCard.tsx", "src/studio-ui/primitives/StudioControls.tsx"]} />}
    >
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioPublishingCard">
        {([
          { size: "standard" as const, label: "Standard · 44px controls" },
          { size: "compact" as const, label: "Compact · 28px controls" },
          { size: "micro" as const, label: "Micro · 12px controls (textarea uses canonical compact tier)" },
        ]).map(({ size, label }) => <div className="vt-confirmed-publishing-card-specimen" key={size} data-publishing-card-size={size}>
          <span>{label}</span>
          <div style={{ width: "min(100%, 360px)", marginInline: "auto" }}>
            <StudioPublishingCard
              sizeVariant={size}
              title="NEW VIDEO"
              description="A short description of the video and what viewers can expect."
              playlistOptions={[{ value: "featured", label: "FEATURED" }, { value: "gameplay", label: "GAMEPLAY" }, { value: "tutorial", label: "TUTORIAL" }]}
              categoryOptions={[{ value: "gaming", label: "GAMING" }, { value: "education", label: "EDUCATION" }, { value: "entertainment", label: "ENTERTAINMENT" }]}
              locationOptions={[{ value: "youtube", label: "YOUTUBE" }, { value: "shorts", label: "SHORTS" }, { value: "community", label: "COMMUNITY" }]}
              publishDateOptions={[{ value: "2026-10-21", label: "10/21/2026" }, { value: "2026-10-22", label: "10/22/2026" }]}
            />
          </div>
        </div>)}
      </div>
    </Family>
    
    <ConfirmedStudioValueToggleFamily />
    <ConfirmedStudioCounterFamily />
    <ConfirmedStudioSideTextCounterFamily />
    <ConfirmedStudioSideTextCounterIconFamily />
    <ConfirmedStudioDoubleSideTextCounterFamily />
    <ConfirmedStudioSplitLeftTextInputFamily />
    <ConfirmedStudioSplitRightTextInputFamily />
    <ConfirmedStudioSliderFamily />
    <ConfirmedStudioLeftWordCounterFamily />
    <ConfirmedStudioDoubleSplitSideCounterFamily />
    <ConfirmedStudioDoubleSplitWordCounterFamily />
    <Family
      title="Split Accordion · Train Motion"
      primitive="StudioSplitAccordion"
      defaultOpen
      nonDefaultSettings={[
        "Independent single-open accordion with square secondary-color icon rails and primary-color content panels.",
        "Uses buildTri-style staggered width animation with 1000ms segment duration and reduced-motion snapping.",
        "Catalog rows are independently controlled: standard 3 / 4 / 5 / 10, compact 5 / 10, and micro 5 / 10 sections.",
        "Labels clip without ellipsis; train motion is implemented in the primitive rather than a uniform CSS flex transition.",
      ]}
      provenance={<Provenance primitive="StudioSplitAccordion" tsx="src/studio-ui/primitives/StudioSplitAccordion.tsx" css="src/styles/studio-split-accordion.css" tokens="44px / 28px / 12px · secondary icon rails · primary content panels · buildTri staggered train" imports={["src/studio-ui/primitives/StudioSplitAccordion.tsx", "src/styles/studio-split-accordion.css", "src/components/studio-hub/StudioSplitAccordionCatalogSpecimens.tsx"]} />}
    >
      <div
        className="w-full min-w-0 max-w-none vt-confirmed-split-accordion-host"
        data-vt-confirmed-primitive="StudioSplitAccordion"
        data-vt-library-component="StudioSplitAccordion"
        style={{ width: "100%", minWidth: 0, maxWidth: "none", display: "grid", gridTemplateColumns: "minmax(0, 1fr)" }}
      >
        <StudioSplitAccordionCatalogSpecimens />
      </div>
    </Family>
    <Family
      title="Snap Accordion · Snap Motion"
      primitive="StudioSnapAccordion"
      nonDefaultSettings={[
        "ViewTube primary navigation colouring: icon surface uses the page nav colour, the open label fill uses the next page’s colour.",
        "Compact representatives set fullBleed so the bar runs square to the edges, as shipped in the mobile top bar.",
        "Touch uses the reveal-then-navigate model: the first tap opens a section, a second tap on the open section navigates.",
        "Motion is the primitive’s own follower chain; hover opens a section under a mouse without navigating.",
      ]}
      provenance={<Provenance primitive="StudioSnapAccordion" tsx="src/studio-ui/primitives/StudioSnapAccordion.tsx" css="src/styles/studio-snap-accordion.css" tokens="44px / 28px · icon-surface colour blocks · revealed label fill · snap follower chain" imports={["src/studio-ui/primitives/StudioSnapAccordion.tsx", "src/styles/studio-snap-accordion.css", "src/studio-ui/motion/snapAccordionEngine.ts", "src/components/studio-hub/StudioSnapAccordionCatalogSpecimens.tsx"]} />}
    >
      <div
        className="w-full min-w-0 max-w-none vt-confirmed-split-accordion-host"
        data-vt-confirmed-primitive="StudioSnapAccordion"
        data-vt-library-component="StudioSnapAccordion"
        style={{ width: "100%", minWidth: 0, maxWidth: "none", display: "grid", gridTemplateColumns: "minmax(0, 1fr)" }}
      >
        <StudioSnapAccordionCatalogSpecimens />
      </div>
    </Family>
    <Family
      title="InterModule · Standard"
      nonDefaultSettings={[
        "Single standard-size representative only; nested category and prompt modules are intentionally documented separately from the top representative strip.",
        "Production intermodule component with collapsible content and inherited palette styling.",
      ]}
      provenance={<Provenance primitive="StudioInterModule" tsx="src/studio-ui/primitives/StudioInterModule.tsx" css="src/styles/studio-control-system.css" tokens="44px standard · shared Studio control tokens · nested module content" imports={["src/studio-ui/primitives/StudioInterModule.tsx"]} />}
    >
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioInterModule">
        <span>INTERMODULE · STANDARD</span>
        <StudioInterModule className="vt-studio-inter-host--bleed" title="PROMPT LIBRARY" startIcon={<Home aria-hidden="true" />} sizeVariant="standard" defaultOpen>
          <p className="vt-confirmed-intermodule-prompt">A standard-size intermodule keeps its content aligned to the shared parent edges.</p>
        </StudioInterModule>
      </div>
    </Family>
    <Family
      title="Collapsing Split Module · Standard + Compact"
      nonDefaultSettings={[
        "Production collapsible split module is catalogued separately from the intermodule and multi-section split accordion.",
        "The top imported-primitive ledger stays limited to one standard-size representative per primitive; size comparisons belong here.",
      ]}
      provenance={<Provenance primitive="StudioCollapsingSplitModule" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css" tokens="44px standard / 28px compact · shared split-shell geometry." imports={["src/studio-ui/primitives/StudioControls.tsx"]} />}
    >
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCollapsingSplitModule">
        <span>44px STANDARD</span>
        <StudioCollapsingSplitModule title="COLLAPSING MODULE" split="double" startIcon={<Info aria-hidden="true" />} sizeVariant="standard" defaultOpen>
          <span>Standard collapsible module body content.</span>
        </StudioCollapsingSplitModule>
      </div>
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCollapsingSplitModule-compact">
        <span>28px COMPACT</span>
        <StudioCollapsingSplitModule title="COMPACT MODULE" split="double" startIcon={<Info aria-hidden="true" />} sizeVariant="compact">
          <span>Compact collapsible module body content.</span>
        </StudioCollapsingSplitModule>
      </div>
    </Family>
    <Family
      title="Multi Section Module"
      primitive="StudioMultiSectionModule"
      defaultOpen
      nonDefaultSettings={[
        "Vertical multi-section module: every section header remains visible when collapsed.",
        "Independent multi-open panels (catalog HTML Overview / Schedule / Metadata behavior).",
        "Secondary icon rail + primary header face; open header keeps bottom stroke on the color edge.",
        "Distinct from StudioSplitAccordion (horizontal train) and StudioPanelModule (rail switcher).",
      ]}
      provenance={
        <Provenance
          primitive="StudioMultiSectionModule"
          tsx="src/studio-ui/primitives/StudioMultiSectionModule.tsx"
          css="src/styles/studio-multi-section-module.css"
          tokens="All size tiers · secondary rails · primary headers · multi-open panels"
          imports={[
            "src/studio-ui/primitives/StudioMultiSectionModule.tsx",
            "src/styles/studio-multi-section-module.css",
          ]}
        />
      }
    >
      <StudioMultiSectionModuleCatalogSpecimen />
    </Family>
    <Family
      title="Panel Module"
      primitive="StudioPanelModule"
      nonDefaultSettings={[
        "One icon-selected panel at a time; the content surface is the canonical StudioTextBox.",
        "Standard and Compact inherit their global size, border, inset, and typography tokens.",
      ]}
      provenance={<Provenance primitive="StudioPanelModule" tsx="src/studio-ui/primitives/StudioPanelModule.tsx" css="src/styles/studio-panel-module.css + src/styles/studio-text-input.css" tokens="44px Standard / 28px Compact · secondary icon rail · canonical black-text StudioTextBox surface" imports={["src/studio-ui/primitives/StudioPanelModule.tsx", "src/styles/studio-panel-module.css", "src/styles/studio-text-input.css"]} />}
    >
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioPanelModule">
        <span>STANDARD · PANEL MODULE</span>
        <StudioPanelModule size="standard" items={[
          { label: "OVERVIEW", icon: <Home aria-hidden="true" />, content: <p>Overview content uses the shared read-only text-box surface.</p> },
          { label: "DETAILS", icon: <Info aria-hidden="true" />, content: <p>Details remain in the same canonical text-box surface.</p> },
          { label: "SETTINGS", icon: <Settings2 aria-hidden="true" />, content: <p>Settings use the same global field defaults.</p> },
        ]} />
      </div>
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioPanelModule">
        <span>COMPACT · PANEL MODULE</span>
        <StudioPanelModule size="compact" items={[
          { label: "OVERVIEW", icon: <Home aria-hidden="true" />, content: <p>Compact overview content.</p> },
          { label: "DETAILS", icon: <Info aria-hidden="true" />, content: <p>Compact details content.</p> },
        ]} />
      </div>
    </Family>
    <Family
      title="Beta Button Design Module"
      primitive="StudioBetaButtonDesignModule"
      nonDefaultSettings={[
        "Scoped exception: only buttons inside .vt-studio-beta-button-design carry a shadow or travel. Canonical Studio buttons stay flat.",
        "Rest sits 3px up and left with a 3px 50% secondary cast in the standard location; hover spends half the lift; press seats at 0 with no cast.",
        "Applies to Button, Split Button, Square Icon Button and Circle Icon Button at the 44px standard tier only.",
      ]}
      provenance={
        <Provenance
          primitive="StudioBetaButtonDesignModule"
          tsx="src/studio-ui/primitives/StudioBetaButtonDesignModule.tsx"
          css="src/styles/studio-beta-button-design-module.css + src/styles/studio-beta-button-design.css"
          tokens="Standard 44px tier · 120ms translate/box-shadow transition · 50% secondary shadow"
          imports={[
            "src/studio-ui/primitives/StudioBetaButtonDesignModule.tsx",
            "src/styles/studio-beta-button-design-module.css",
            "src/styles/studio-beta-button-design.css",
          ]}
        />
      }
    >
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioBetaButtonDesignModule">
        <span>STANDARD · BETA BUTTON DESIGN</span>
        <StudioBetaButtonDesignModule />
      </div>
    </Family>
    <Family
      title="Resource Button"
      nonDefaultSettings={[
        "Resource content and pair colors are supplied by the owning page; the primitive owns its split rail, copy stack, focus outline, and completed state.",
        "Standard and Compact use the global Studio size, stroke, radius, font, weight, and icon tokens.",
      ]}
      provenance={<Provenance primitive="StudioResourceSplitButton" tsx="src/studio-ui/primitives/StudioResourceSplitButton.tsx" css="src/styles/studio-control-system.css" tokens="Token-driven left split rail · content-owned category/title/meta · global size ladder" imports={["src/studio-ui/primitives/StudioResourceSplitButton.tsx", "src/styles/studio-control-system.css"]} />}
    >
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioResourceSplitButton">
        <span>STANDARD · RESOURCE BUTTON</span>
        <StudioResourceSplitButton icon={<Search aria-hidden="true" />} category="GUIDE" title="CREATOR STRATEGY" time="8 MIN" level="BEGINNER" />
      </div>
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioResourceSplitButton">
        <span>COMPACT · RESOURCE BUTTON</span>
        <StudioResourceSplitButton icon={<Search aria-hidden="true" />} category="GUIDE" title="CHANNEL GROWTH" time="5 MIN" level="PRACTICAL" sizeVariant="compact" />
      </div>
    </Family>
    <Family
      title="Collapsing Two-Line Module · Standard"
      nonDefaultSettings={[
        "Dedicated production specimen for the two-line collapsing module; kept separate from the top direct-control ledger and the ordinary collapsing split module.",
        "The title and description are rendered by the canonical StudioCollapsingTwoLineModule primitive.",
      ]}
      provenance={<Provenance primitive="StudioCollapsingTwoLineModule" tsx="src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-control-system.css" tokens="Standard 44px shell with a two-line title/description content exception." imports={["src/studio-ui/primitives/StudioControls.tsx"]} />}
    >
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCollapsingTwoLineModule">
        <span>STANDARD · TWO-LINE HEADER</span>
        <StudioCollapsingTwoLineModule title="CREATOR SETTINGS" description="Channel identity, defaults, and publishing preferences." split="double" sizeVariant="standard" defaultOpen={false}>
          <p>Two-line module body content rendered by the production primitive.</p>
        </StudioCollapsingTwoLineModule>
      </div>
    </Family>
    <Family
      title="Status / navigation · LED badge and tab system"
      nonDefaultSettings={[
        "Borderless metadata/status exception; LED is smaller than the label height and sits before the text.",
        "Dark appearance uses black fill/white text; tinted appearance uses a light tone-matched fill/black text.",
        "Six tones are supported; the ripple is disabled under reduced-motion preferences.",
        "Catalog labels are illustrative only; production status text must come from the owning workflow state.",
      ]}
      provenance={<Provenance primitive="StudioLedBadgeTab · StudioBrainStatusBadge" tsx="src/studio-ui/primitives/StudioLedBadgeTab.tsx + src/studio-ui/primitives/StudioControls.tsx" css="src/styles/studio-led-badge-tab.css + src/styles/studio-control-system.css" tokens="LED diameter 1em · beveled edge · flat joined tab rail · reduced-motion support" imports={["src/studio-ui/primitives/StudioLedBadgeTab.tsx", "src/styles/studio-led-badge-tab.css", "src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx"]} />}
    >
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioBrainStatusBadge">
        <span>STANDARD · DARK FILL / WHITE TEXT</span>
        <div className="vt-catalog-brain-status-badges__group">
          <StudioBrainStatusBadge label="READY" tone="green" appearance="dark" sizeVariant="standard" />
          <StudioBrainStatusBadge label="THINKING" tone="cyan" appearance="dark" sizeVariant="standard" />
          <StudioBrainStatusBadge label="LEARNING" tone="purple" appearance="dark" sizeVariant="standard" />
        </div>
        <span>STANDARD · MATCHING LIGHT FILL / BLACK TEXT</span>
        <div className="vt-catalog-brain-status-badges__group">
          <StudioBrainStatusBadge label="REVIEW" tone="yellow" appearance="tinted" sizeVariant="standard" />
          <StudioBrainStatusBadge label="BLOCKED" tone="red" appearance="tinted" sizeVariant="standard" />
          <StudioBrainStatusBadge label="SYNCED" tone="blue" appearance="tinted" sizeVariant="standard" />
        </div>
        <span>COMPACT + MICRO</span>
        <div className="vt-catalog-brain-status-badges__group">
          <StudioBrainStatusBadge label="ACTIVE" tone="green" appearance="dark" sizeVariant="compact" />
          <StudioBrainStatusBadge label="QUEUED" tone="cyan" appearance="dark" sizeVariant="compact" />
          <StudioBrainStatusBadge label="PAUSED" tone="yellow" appearance="tinted" sizeVariant="compact" />
          <StudioBrainStatusBadge label="IDLE" tone="purple" appearance="tinted" sizeVariant="micro" />
          <StudioBrainStatusBadge label="ERROR" tone="red" appearance="dark" sizeVariant="micro" />
          <StudioBrainStatusBadge label="SYNC" tone="blue" appearance="tinted" sizeVariant="micro" />
        </div>
      </div>
    </Family>
      <Family title="Calendar Event Chips & Multi-day Bars · Mini Representatives" nonDefaultSettings={[
        "Each specimen below renders the production calendar primitive itself; the component root carries its library identity.",
        "Mini event chips cover all five semantic kinds, status, selected state, and the canonical removable-badge path.",
        "Mini multi-day bars show single, start, middle, and end segments plus selected and channel-wide states.",
        "Mini thumbnail event chips use a left 16:9 image segment with a divider and text/status rail.",
        "Media rails cover both 16:9 landscape and 9:16 portrait ratios across left, right, and double rail arrangements.",
        "Calendar state and publish dates remain owned by Projects; these are presentation primitives only.",
      ]} provenance={<Provenance primitive="StudioCalendarEventChip · StudioCalendarMultiDayBar · StudioCalendarThumbnailEventChip · StudioCalendarMediaRail" tsx="src/studio-ui/primitives/StudioCalendarPrimitives.tsx" css="src/studio-ui/primitives/studio-calendar-primitives.css" tokens="Semantic primary/secondary colors · global Studio stroke/radius/spacing · ratio-based media geometry" imports={["src/studio-ui/primitives/StudioCalendarPrimitives.tsx", "src/studio-ui/primitives/studio-calendar-primitives.css", "src/studio-ui/primitives/StudioControls.tsx"]} />}>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCalendarEventChip">
          <span>EVENT CHIPS · ALL SEMANTIC KINDS + REAL STATUS STATES</span>
          <div className="flex flex-wrap items-center gap-2">
            <StudioCalendarEventChip label="PUBLISH EPISODE" kind="publish" status="scheduled" selected onClick={() => undefined} />
            <StudioCalendarEventChip label="SCRIPT REVIEW" kind="task" status="in progress" />
            <StudioCalendarEventChip label="PROJECT MILESTONE" kind="milestone" status="upcoming" />
            <StudioCalendarEventChip label="CREATOR REMINDER" kind="reminder" status="open" />
            <StudioCalendarEventChip label="SPONSOR DEADLINE" kind="deadline" status="due soon" />
            <StudioCalendarEventChip label="REMOVABLE EVENT" kind="reminder" onRemove={() => undefined} />
          </div>
        </div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCalendarEventChip">
          <span>MINI EVENT CHIPS · 20PX BRACKET</span>
          <div className="flex flex-wrap items-center gap-2">
            <StudioCalendarEventChip label="PUBLISH" kind="publish" status="scheduled" sizeVariant="mini" selected />
            <StudioCalendarEventChip label="TASK" kind="task" status="in progress" sizeVariant="mini" />
            <StudioCalendarEventChip label="MILESTONE" kind="milestone" status="upcoming" sizeVariant="mini" />
            <StudioCalendarEventChip label="REMINDER" kind="reminder" sizeVariant="mini" />
            <StudioCalendarEventChip label="DEADLINE" kind="deadline" status="due soon" sizeVariant="mini" />
          </div>
        </div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCalendarMultiDayBar">
          <span>MINI MULTI-DAY BAR · SINGLE / START / MIDDLE / END</span>
          <div className="grid grid-cols-1 gap-1">
            <StudioCalendarMultiDayBar label="SINGLE-DAY EVENT" segment="single" kind="publish" status="ready" />
            <StudioCalendarMultiDayBar label="WEEK ONE · START" segment="start" kind="milestone" />
            <StudioCalendarMultiDayBar label="WEEK TWO · MIDDLE" segment="middle" kind="milestone" />
            <StudioCalendarMultiDayBar label="WEEK THREE · END" segment="end" kind="milestone" status="in progress" />
            <StudioCalendarMultiDayBar label="CHANNEL-WIDE CAMPAIGN" segment="single" kind="milestone" channelWide />
          </div>
        </div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCalendarThumbnailEventChip">
          <span>MINI THUMBNAIL EVENT CHIP · LEFT 16:9 SPLIT</span>
          <div className="grid grid-cols-1 gap-1">
            <StudioCalendarThumbnailEventChip label="NEW EPISODE" kind="publish" status="scheduled" thumbnail={<svg viewBox="0 0 160 90" role="img" aria-label="Creator video thumbnail artwork"><rect width="160" height="90" fill="var(--pair-a, #36e0f6)" /><circle cx="118" cy="24" r="18" fill="var(--pair-b, #ff7f6b)" /><path d="M0 70 42 38 73 61 106 34 160 72V90H0Z" fill="#000" opacity=".8" /><path d="M65 27 65 63 98 45Z" fill="#fff" stroke="#000" strokeWidth="3" /></svg>} />
            <StudioCalendarThumbnailEventChip label="THUMBNAIL READY" kind="task" status="approved" />
          </div>
        </div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCalendarMediaRail">
          <span>MEDIA RAILS · 16:9 LANDSCAPE · LEFT / RIGHT / DOUBLE</span>
          <div className="grid grid-cols-1 gap-2">
            <StudioCalendarMediaRail aspectRatio="16:9" split="left" label="Landscape thumbnail with leading event rail" leftLabel="VIDEO" />
            <StudioCalendarMediaRail aspectRatio="16:9" split="right" label="Landscape thumbnail with trailing event rail" rightLabel="PUBLISH" />
            <StudioCalendarMediaRail aspectRatio="16:9" split="double" label="Landscape thumbnail with double event rails" leftLabel="VIDEO" rightLabel="PUBLISH" />
          </div>
        </div>
        <div className="vt-confirmed-variant is-full-row">
          <span>MEDIA RAILS · 9:16 PORTRAIT · LEFT / RIGHT / DOUBLE</span>
          <div className="grid grid-cols-1 gap-2">
            <StudioCalendarMediaRail aspectRatio="9:16" split="left" label="Portrait thumbnail with leading event rail" leftLabel="SHORT" />
            <StudioCalendarMediaRail aspectRatio="9:16" split="right" label="Portrait thumbnail with trailing event rail" rightLabel="SCHEDULE" />
            <StudioCalendarMediaRail aspectRatio="9:16" split="double" label="Portrait thumbnail with double event rails" leftLabel="SHORT" rightLabel="SCHEDULE" />
          </div>
        </div>
      </Family>
      {additionalPrimitiveSections}
    </ConfirmedCatalogFamilyGroups>
  </ConfirmedCatalogSizeProvider>
  )
}

const ConfirmedStudioValueToggleFamily: React.FC = () => {
  const sizes = ["supreme", "standard", "compact", "mini", "micro"] as const
  const sizeLabels = ["60PX SUPREME", "44PX STANDARD", "28PX COMPACT", "20PX MINI", "12PX MICRO"] as const
  const options = ["ONE", "TWO", "THREE"] as const
  const sideOptions = ["LOW", "MID", "HIGH"] as const
  const [arrowValues, setArrowValues] = React.useState(Array(5).fill("ONE"))
  const [sideValues, setSideValues] = React.useState(Array(5).fill("LOW"))
  const [leftValues, setLeftValues] = React.useState(Array(5).fill("SOURCE"))
  const [rightValues, setRightValues] = React.useState(Array(5).fill("TARGET"))
  const [barValues, setBarValues] = React.useState([25, 40, 55, 70, 85])
  const updateAt = <T,>(setter: React.Dispatch<React.SetStateAction<T[]>>, index: number, value: T) =>
    setter(current => current.map((previous, itemIndex) => itemIndex === index ? value : previous))
  return (
    <>
      <Family title="Arrow Toggle · Five Sizes × Left / Right / Double Rails" nonDefaultSettings={[
        "Exactly one canonical specimen per size. The production primitive retains its left, right, and double-rail API; the library module does not multiply those options into extra specimens."
      ]} provenance={<Provenance primitive="StudioArrowToggle" tsx="src/studio-ui/primitives/StudioValueToggles.tsx" css="src/styles/studio-control-value-toggles.css" tokens="Supreme / Standard / Compact / Mini / Micro; global automatic row width; canonical shared geometry and focus behavior." imports={["src/studio-ui/primitives/StudioValueToggles.tsx", "src/styles/studio-control-value-toggles.css"]} />}>
        <div className="vt-confirmed-toggle-subfamily vt-confirmed-value-toggle-module" data-vt-library-module="StudioArrowToggle">
          {sizes.map((size, index) => <div className="vt-confirmed-control-row vt-confirmed-value-toggle-row" key={"arrow-" + size} data-vt-library-component="StudioArrowToggle" data-control-size={size}>
            <strong>{sizeLabels[index]}</strong>
            <StudioArrowToggle size={size} value={arrowValues[index]} options={options}
              onValueChange={value => updateAt(setArrowValues, index, value)}
              ariaLabel={size + " arrow toggle"} />
          </div>)}
        </div>
      </Family>
      <Family title="Side Toggle · Five Sizes × Left / Right Arrow Orientation" nonDefaultSettings={[
        "Exactly one canonical specimen per size using the primitive's default arrow orientation. Left/right orientation remains a supported primitive prop, not a second catalog column."
      ]} provenance={<Provenance primitive="StudioSideToggle" tsx="src/studio-ui/primitives/StudioValueToggles.tsx" css="src/styles/studio-control-value-toggles.css" tokens="Supreme / Standard / Compact / Mini / Micro; global automatic row width; canonical shared geometry and focus behavior." imports={["src/studio-ui/primitives/StudioValueToggles.tsx", "src/styles/studio-control-value-toggles.css"]} />}>
        <div className="vt-confirmed-toggle-subfamily vt-confirmed-value-toggle-module" data-vt-library-module="StudioSideToggle">
          {sizes.map((size, index) => <div className="vt-confirmed-control-row vt-confirmed-value-toggle-row" key={"side-" + size} data-vt-library-component="StudioSideToggle" data-control-size={size}>
            <strong>{sizeLabels[index]}</strong>
            <StudioSideToggle size={size} value={sideValues[index]} options={sideOptions}
              onValueChange={value => updateAt(setSideValues, index, value)}
              ariaLabel={size + " side toggle"} />
          </div>)}
        </div>
      </Family>
      <Family title="Double Side Toggle · Five Sizes × V1 / V2 × Three Right Faces" nonDefaultSettings={[
        "Exactly one canonical V1 / primary-right specimen per size. V2 and alternate right-face appearances remain supported primitive options, not extra catalog specimens."
      ]} provenance={<Provenance primitive="StudioDoubleSideToggle" tsx="src/studio-ui/primitives/StudioValueToggles.tsx" css="src/styles/studio-control-value-toggles.css" tokens="Supreme / Standard / Compact / Mini / Micro; global automatic row width; canonical shared geometry and focus behavior." imports={["src/studio-ui/primitives/StudioValueToggles.tsx", "src/styles/studio-control-value-toggles.css"]} />}>
        <div className="vt-confirmed-toggle-subfamily vt-confirmed-value-toggle-module" data-vt-library-module="StudioDoubleSideToggle">
          {sizes.map((size, index) => <div className="vt-confirmed-control-row vt-confirmed-value-toggle-row" key={"double-side-" + size} data-vt-library-component="StudioDoubleSideToggle" data-control-size={size}>
            <strong>{sizeLabels[index]}</strong>
            <StudioDoubleSideToggle size={size} variant="v1" rightAppearance="primary"
              left={{ value: leftValues[index], options: ["SOURCE", "INPUT", "ORIGIN"], onValueChange: value => updateAt(setLeftValues, index, value), ariaLabel: size + " double side left" }}
              right={{ value: rightValues[index], options: ["TARGET", "OUTPUT", "DESTINATION"], onValueChange: value => updateAt(setRightValues, index, value), ariaLabel: size + " double side right" }} />
          </div>)}
        </div>
      </Family>
      <Family title="Bar Toggle · Five Sizes" nonDefaultSettings={[
        "Exactly one independently controlled bar-toggle specimen per canonical size. Percentage tooltip remains available on track hover and keyboard focus."
      ]} provenance={<Provenance primitive="StudioBarToggle" tsx="src/studio-ui/primitives/StudioValueToggles.tsx" css="src/styles/studio-control-value-toggles.css" tokens="Supreme / Standard / Compact / Mini / Micro; global automatic row width; canonical shared geometry and focus behavior." imports={["src/studio-ui/primitives/StudioValueToggles.tsx", "src/styles/studio-control-value-toggles.css"]} />}>
        <div className="vt-confirmed-toggle-subfamily vt-confirmed-value-toggle-module" data-vt-library-module="StudioBarToggle">
          {sizes.map((size, index) => <div className="vt-confirmed-control-row vt-confirmed-value-toggle-row" key={"bar-" + size} data-vt-library-component="StudioBarToggle" data-control-size={size}>
            <strong>{sizeLabels[index]} · {barValues[index]}%</strong>
            <StudioBarToggle size={size} value={barValues[index]} onValueChange={value => updateAt(setBarValues, index, value)}
              ariaLabel={size + " bar toggle level"} />
          </div>)}
        </div>
      </Family>
    </>
  )
}

export default StudioHubConfirmedPrimitiveCatalog

// Stable identities for the family classifier: production builds minify function names, so
// classification by component name must use displayName (see confirmedCatalogTaxonomy.ts componentNames).
CanonicalControlFamilies.displayName = "CanonicalControlFamilies"
CanonicalSplitBadgeFamily.displayName = "CanonicalSplitBadgeFamily"
CanonicalWordToggleFamily.displayName = "CanonicalWordToggleFamily"
ConfirmedStudioButtonFamily.displayName = "ConfirmedStudioButtonFamily"
ConfirmedStudioCounterFamily.displayName = "ConfirmedStudioCounterFamily"
ConfirmedStudioSliderFamily.displayName = "ConfirmedStudioSliderFamily"
ConfirmedStudioDoubleSplitWordCounterFamily.displayName = "ConfirmedStudioDoubleSplitWordCounterFamily"
ConfirmedStudioDropdownFamily.displayName = "ConfirmedStudioDropdownFamily"
ConfirmedStudioLeftWordCounterFamily.displayName = "ConfirmedStudioLeftWordCounterFamily"
ConfirmedStudioSideTextCounterFamily.displayName = "ConfirmedStudioSideTextCounterFamily"
ConfirmedStudioSideTextCounterIconFamily.displayName = "ConfirmedStudioSideTextCounterIconFamily"
ConfirmedStudioSplitButtonFamily.displayName = "ConfirmedStudioSplitButtonFamily"
ConfirmedStudioSplitLeftTextInputFamily.displayName = "ConfirmedStudioSplitLeftTextInputFamily"
ConfirmedStudioSplitRightTextInputFamily.displayName = "ConfirmedStudioSplitRightTextInputFamily"
ConfirmedStudioValueToggleFamily.displayName = "ConfirmedStudioValueToggleFamily"
