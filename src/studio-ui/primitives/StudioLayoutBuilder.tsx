import React from "react"
import { Check, Plus, Rows3, Settings2, Sparkles } from "lucide-react"
import {
  StudioButton,
  StudioBrainStatusBadge,
  StudioButton,
  StudioCheckbox,
  StudioCircleIconButton,
  StudioCloseableBadge,
  StudioCollapsingSplitModule,
  StudioCollapsingTwoLineModule,
  StudioCounter,
  StudioDoubleSplitBadge,
  StudioDoubleSplitButton,
  StudioSlider,
  StudioDropdown,
  StudioLeftWordCounter,
  StudioLegendMultiDropdown,
  StudioNumberInput,
  StudioPlayPauseButton,
  StudioRadio,
  StudioSideTextCounter,
  StudioSideTextCounterIcon,
  StudioSpectrumTag,
  StudioSplitLeftBadge,
  StudioSplitLeftButton,
  StudioSplitLeftDropdown,
  StudioSplitRightBadge,
  StudioSplitRightButton,
  StudioSplitTwoLineButton,
  StudioSquareIconButton,
  StudioSquareIconButtonGroup,
  StudioSwitch,
  StudioTagEditor,
  StudioTextBox,
  StudioTopSplitModule,
  StudioTwoLineButton,
  StudioUploadFrame,
  StudioVerticalWordToggle,
  StudioWordToggle,
  StudioXCheckbox,
  type StudioDropdownOption,
} from "./StudioControls"
import { StudioArrowToggle, StudioBarToggle, StudioDoubleSideToggle, StudioDoubleSplitWordCounter, StudioSideToggle } from "./StudioValueToggles"
import { StudioComponentGrid, StudioComponentGridCell } from "./StudioComponentGrid"
import { StudioPanelModule } from "./StudioPanelModule"
import { StudioSplitAccordion } from "./StudioSplitAccordion"
import { StudioTextInput } from "./StudioTextInput"
import { StudioTextArea } from "./StudioTextArea"
import { StudioInterModule } from "./StudioInterModule"
import type { StudioControlSize } from "../tokens"
import "../../styles/studio-layout-builder.css"

export type StudioLayoutBuilderWidth = "full" | "1/2" | "1/3" | "1/4"

export interface StudioLayoutBuilderEntry {
  /** Stable id used by the picker and by the stored layout. */
  id: string
  label: string
  /** Renders the real production primitive at the chosen size bracket. */
  render: (size: StudioControlSize) => React.ReactNode
  /** Intrinsic controls keep their own size; the rest share the row width. */
  intrinsic?: boolean
}

const SIZE_OPTIONS: StudioDropdownOption[] = [
  { value: "supreme", label: "SUPREME · 60" },
  { value: "standard", label: "STANDARD · 44" },
  { value: "compact", label: "COMPACT · 28" },
  { value: "mini", label: "MINI · 20" },
  { value: "micro", label: "MICRO · 12" },
]

const WIDTH_OPTIONS: StudioDropdownOption[] = [
  { value: "full", label: "FULL WIDTH" },
  { value: "1/2", label: "1/2 COLUMN" },
  { value: "1/3", label: "1/3 COLUMN" },
  { value: "1/4", label: "1/4 COLUMN" },
]

const WORD_TOGGLE_SIZE: Record<StudioControlSize, "60" | "44" | "28" | "20" | "12"> = {
  supreme: "60", standard: "44", compact: "28", mini: "20", micro: "12",
}

/** Keeps a placed control interactive without any layout-level state. */
function Live<T>({ initial, children }: { initial: T; children: (value: T, setValue: (next: T) => void) => React.ReactNode }) {
  const [value, setValue] = React.useState<T>(initial)
  return <>{children(value, setValue)}</>
}

/** Components whose contract only covers some size brackets are clamped to the nearest supported one. */
const clamp = <T extends StudioControlSize>(size: StudioControlSize, allowed: readonly T[]): T =>
  (allowed.includes(size as T) ? size : allowed.includes("standard" as T) ? "standard" : allowed[0]) as T
const TWO_SIZES = ["standard", "compact"] as const
const THREE_SIZES = ["standard", "compact", "micro"] as const
const TEXT_AREA_SIZES = ["supreme", "standard", "compact", "mini"] as const

const entry = (id: string, label: string, render: StudioLayoutBuilderEntry["render"], intrinsic?: boolean): StudioLayoutBuilderEntry =>
  ({ id, label, render, ...(intrinsic ? { intrinsic } : {}) })

const OPTIONS_AB: StudioDropdownOption[] = [{ value: "a", label: "OPTION A" }, { value: "b", label: "OPTION B" }]

/**
 * Every confirmed production primitive and component that can be placed in a layout.
 * Single registry: the Studio Layout Builder and the Confirmed catalog's module layout
 * builder both read this list, so a new confirmed export is added here once.
 */
export const STUDIO_LAYOUT_BUILDER_ENTRIES: readonly StudioLayoutBuilderEntry[] = [
  // Buttons
  entry("button", "Button", size => <StudioButton sizeVariant={size}>BUTTON</StudioButton>),
  entry("action-button", "Action Button", size => <StudioButton sizeVariant={size}>ACTION</StudioButton>),
  entry("split-left-button", "Split Left Button", size => <StudioSplitLeftButton sizeVariant={size} icon={<Sparkles aria-hidden="true" />}>SPLIT LEFT</StudioSplitLeftButton>),
  entry("split-right-button", "Split Right Button", size => <StudioSplitRightButton sizeVariant={size} icon={<Settings2 aria-hidden="true" />}>SPLIT RIGHT</StudioSplitRightButton>),
  entry("double-split-button", "Double Split Button", size => <StudioDoubleSplitButton sizeVariant={size} leftIcon={<Check aria-hidden="true" />} rightIcon={<Sparkles aria-hidden="true" />}>DOUBLE</StudioDoubleSplitButton>),
  entry("two-line-button", "Two Line Button", size => <StudioTwoLineButton sizeVariant={size} firstLine="FIRST" secondLine="SECOND" />),
  entry("split-two-line-button", "Split Two Line Button", size => <StudioSplitTwoLineButton sizeVariant={clamp(size, TWO_SIZES)} icon={<Sparkles aria-hidden="true" />} firstLine="FIRST" secondLine="SECOND" />),
  entry("play-pause-button", "Play / Pause Button", size => <StudioPlayPauseButton sizeVariant={size} />),
  // Icon buttons
  entry("square-icon-button", "Square Icon Button", size => <StudioSquareIconButton sizeVariant={size} icon={<Plus aria-hidden="true" />} label="ADD" aria-label="Square icon button" />, true),
  entry("circle-icon-button", "Circle Icon Button", size => <StudioCircleIconButton sizeVariant={size} icon={<Check aria-hidden="true" />} label="CONFIRM" aria-label="Circle icon button" />, true),
  entry("square-icon-button-group", "Square Icon Button Group", size => (
    <StudioSquareIconButtonGroup sizeVariant={size} aria-label="Icon button group">
      <StudioSquareIconButton sizeVariant={size} icon={<Plus aria-hidden="true" />} label="ADD" />
      <StudioSquareIconButton sizeVariant={size} icon={<Check aria-hidden="true" />} label="CONFIRM" />
      <StudioSquareIconButton sizeVariant={size} icon={<Settings2 aria-hidden="true" />} label="SETTINGS" />
    </StudioSquareIconButtonGroup>
  ), true),
  // Text fields and inputs
  entry("text-input", "Text Input", size => <StudioTextInput sizeVariant={size} aria-label="Text input" placeholder="TYPE HERE" />),
  entry("number-input", "Number Input", size => <StudioNumberInput sizeVariant={size} aria-label="Number input" defaultValue={12} />),
  entry("text-area", "Text Area", size => <StudioTextArea sizeVariant={clamp(size, TEXT_AREA_SIZES)} rows={2} aria-label="Text area" placeholder="TYPE HERE" />),
  entry("text-box", "Text Box", size => <StudioTextBox size={size}>TEXT BOX CONTENT</StudioTextBox>),
  entry("side-text-counter", "Side Text Counter", size => <Live initial="12">{(value, set) => <StudioSideTextCounter size={size} value={value} onValueChange={set} ariaLabel="Side text counter" />}</Live>),
  entry("side-text-counter-icon", "Side Text Counter · Icon Rail", size => <Live initial="12">{(value, set) => <StudioSideTextCounterIcon size={size} value={value} onValueChange={set} icon={<Sparkles aria-hidden="true" />} iconLabel="Icon action" ariaLabel="Side text counter with icon" />}</Live>),
  // Dropdowns
  entry("dropdown", "Dropdown", size => <StudioDropdown sizeVariant={size} ariaLabel="Dropdown" placeholder="SELECT" options={OPTIONS_AB} />),
  entry("split-left-dropdown", "Split Left Dropdown", size => <StudioSplitLeftDropdown sizeVariant={size} ariaLabel="Split left dropdown" placeholder="SELECT" splitIcon={<Sparkles aria-hidden="true" />} options={OPTIONS_AB} />),
  entry("legend-multi-dropdown", "Legend Multi Dropdown", size => <StudioLegendMultiDropdown sizeVariant={size} label="LEGEND" options={[{ value: "a", label: "SERIES A" }, { value: "b", label: "SERIES B" }, { value: "c", label: "SERIES C" }]} defaultValue={["a"]} selectionMode="multiple" />),
  // Switches, toggles, choices
  entry("switch", "Switch", size => <Live initial={false}>{(on, set) => <StudioSwitch shape="rect" checked={on} onClick={() => set(!on)} sizeVariant={size} aria-label="Switch" />}</Live>, true),
  entry("radio", "Radio", size => <Live initial={false}>{(checked, set) => <StudioRadio checked={checked} onClick={() => set(!checked)} sizeVariant={size} aria-label="Radio" />}</Live>, true),
  entry("checkbox", "Checkbox", size => <Live initial={false}>{(checked, set) => <StudioCheckbox checked={checked} onClick={() => set(!checked)} sizeVariant={size} aria-label="Checkbox" />}</Live>, true),
  entry("x-checkbox", "X Checkbox", size => <Live initial={false}>{(checked, set) => <StudioXCheckbox checked={checked} onClick={() => set(!checked)} sizeVariant={size} aria-label="X checkbox" />}</Live>, true),
  entry("word-toggle", "Word Toggle", size => <Live initial={false}>{(value, set) => <StudioWordToggle value={value} onValueChange={set} words={["OFF", "ON"]} size={WORD_TOGGLE_SIZE[size]} aria-label="Word toggle" />}</Live>, true),
  entry("vertical-word-toggle", "Vertical Word Toggle", size => <Live initial={false}>{(value, set) => <StudioVerticalWordToggle value={value} onValueChange={set} sizeVariant={size} aria-label="Vertical word toggle" />}</Live>, true),
  entry("arrow-toggle", "Arrow Toggle", size => <Live initial="ONE">{(value, set) => <StudioArrowToggle size={size} options={["ONE", "TWO", "THREE"]} value={value} onValueChange={set} ariaLabel="Arrow toggle" />}</Live>),
  entry("side-toggle", "Side Toggle", size => <Live initial="MID">{(value, set) => <StudioSideToggle size={size} options={["LOW", "MID", "HIGH"]} value={value} onValueChange={set} ariaLabel="Side toggle" />}</Live>),
  entry("double-side-toggle", "Double Side Toggle", size => (
    <Live initial={["LEFT", "RIGHT"]}>{(value, set) => (
      <StudioDoubleSideToggle size={size} left={{ options: ["LEFT", "MID"], value: value[0], onValueChange: next => set([next, value[1]]) }} right={{ options: ["RIGHT", "MID"], value: value[1], onValueChange: next => set([value[0], next]) }} />
    )}</Live>
  )),
  entry("bar-toggle", "Bar Toggle", size => <Live initial={60}>{(value, set) => <StudioBarToggle size={size} value={value} onValueChange={set} barCount={8} ariaLabel="Bar toggle" />}</Live>),
  // Counters and sliders
  entry("counter-split-left", "Studio Counter · Split Left", size => <Live initial={12}>{(value, set) => <StudioCounter layout="left" size={size} value={value} onValueChange={set} ariaLabel="Split-left counter" />}</Live>),
  entry("counter-split-right", "Studio Counter · Split Right", size => <Live initial={12}>{(value, set) => <StudioCounter layout="right" size={size} value={value} onValueChange={set} ariaLabel="Split-right counter" />}</Live>),
  entry("counter-double-split", "Studio Counter · Double Split", size => <Live initial={12}>{(value, set) => <StudioCounter layout="double" size={size} value={value} onValueChange={set} ariaLabel="Double-split counter" />}</Live>),
  entry("left-word-counter", "Left Word Counter", size => <Live initial={1}>{(value, set) => <StudioLeftWordCounter size={size} value={value} onValueChange={set} ariaLabel="Left word counter" />}</Live>),
  entry("double-split-word-counter", "Double Split Word Counter", size => <Live initial={1}>{(value, set) => <StudioDoubleSplitWordCounter size={size} value={value} onValueChange={set} ariaLabel="Double split word counter" />}</Live>),
  entry("slider-split-left", "Studio Slider · Split Left", size => <Live initial={40}>{(value, set) => <StudioSlider layout="left" size={size} value={value} onValueChange={set} ariaLabel="Split-left slider" />}</Live>),
  entry("slider-split-right", "Studio Slider · Split Right", size => <Live initial={40}>{(value, set) => <StudioSlider layout="right" size={size} value={value} onValueChange={set} ariaLabel="Split-right slider" />}</Live>),
  entry("slider-double-split", "Studio Slider · Double Split", size => <Live initial={40}>{(value, set) => <StudioSlider layout="double" size={size} value={value} onValueChange={set} ariaLabel="Double-split slider" />}</Live>),
  // Badges, tags, status
  entry("split-left-badge", "Split Left Badge", size => <StudioSplitLeftBadge sizeVariant={size} icon={<Sparkles aria-hidden="true" />}>SPLIT LEFT</StudioSplitLeftBadge>, true),
  entry("split-right-badge", "Split Right Badge", size => <StudioSplitRightBadge sizeVariant={size} icon={<Settings2 aria-hidden="true" />}>SPLIT RIGHT</StudioSplitRightBadge>, true),
  entry("double-split-badge", "Double Split Badge", size => <StudioDoubleSplitBadge sizeVariant={size} leftIcon={<Check aria-hidden="true" />} rightIcon={<Sparkles aria-hidden="true" />}>DOUBLE</StudioDoubleSplitBadge>, true),
  entry("closeable-badge", "Closeable Badge", () => <StudioCloseableBadge label="CLOSEABLE" onClose={() => {}} />, true),
  entry("brain-status-badge", "Brain Status Badge", size => <StudioBrainStatusBadge label="BRAIN READY" tone="green" sizeVariant={clamp(size, THREE_SIZES)} />, true),
  entry("spectrum-tag", "Spectrum Tag", () => <StudioSpectrumTag label="SPECTRUM" />, true),
  entry("tag-editor", "Tag Editor", () => <StudioTagEditor defaultValue={["ONE", "TWO"]} ariaLabel="Tag editor" placeholder="ADD TAG" />),
  // Modules, frames, accordions, grids
  entry("top-split-module", "Top Split Module", size => <StudioTopSplitModule sizeVariant={size} title="TOP SPLIT MODULE"><span>MODULE CONTENT</span></StudioTopSplitModule>),
  entry("collapsing-split-module", "Collapsing Split Module", size => <StudioCollapsingSplitModule sizeVariant={size} title="COLLAPSING MODULE" defaultOpen><span>MODULE CONTENT</span></StudioCollapsingSplitModule>),
  entry("collapsing-two-line-module", "Collapsing Two Line Module", size => <StudioCollapsingTwoLineModule sizeVariant={size} title="TWO LINE MODULE" description="SECOND LINE" defaultOpen><span>MODULE CONTENT</span></StudioCollapsingTwoLineModule>),
  entry("inter-module", "InterModule", size => <StudioInterModule sizeVariant={size} title="INTERMODULE"><span>MODULE CONTENT</span></StudioInterModule>),
  entry("upload-frame", "Upload Frame", size => <StudioUploadFrame sizeVariant={size} prompt="UPLOAD FRAME PREVIEW" aria-label="Upload frame preview" />),
  entry("panel-module", "Panel Module", size => <StudioPanelModule size={clamp(size, TWO_SIZES)} items={[{ icon: <Plus aria-hidden="true" />, label: "PANEL ONE", content: "PANEL CONTENT" }, { icon: <Rows3 aria-hidden="true" />, label: "PANEL TWO", content: "SECOND PANEL" }]} />),
  entry("split-accordion", "Split Accordion", size => <StudioSplitAccordion sizeVariant={size} items={[{ id: "one", accessibleLabel: "Panel one", icon: <Plus aria-hidden="true" />, content: "PANEL ONE" }, { id: "two", accessibleLabel: "Panel two", icon: <Rows3 aria-hidden="true" />, content: "PANEL TWO" }]} />),
  entry("component-grid", "Component Grid", size => <StudioComponentGrid cols={2} rows={1} size={size}><StudioComponentGridCell><span>GRID CELL 1</span></StudioComponentGridCell><StudioComponentGridCell><span>GRID CELL 2</span></StudioComponentGridCell></StudioComponentGrid>),
]

interface PlacedItem { key: number; entryId: string }

export interface StudioLayoutBuilderProps {
  /** Starting size bracket for every component in the layout. */
  defaultSize?: StudioControlSize
  /** Starting width of the layout inside the module. */
  defaultWidth?: StudioLayoutBuilderWidth
  /** Override the component list; defaults to the production set. */
  entries?: readonly StudioLayoutBuilderEntry[]
  title?: React.ReactNode
  className?: string
}

/**
 * Module + tool for composing a component layout from production primitives.
 * Pick a component, ADD places it at the right end of the current row, NEW ROW starts a row.
 * The size bracket applies to every placed component; the width sets the layout to the full
 * module or a 1/2, 1/3 or 1/4 column. Layout only: every component keeps its own contract.
 */
export const StudioLayoutBuilder: React.FC<StudioLayoutBuilderProps> = ({
  defaultSize = "standard", defaultWidth = "full", entries = STUDIO_LAYOUT_BUILDER_ENTRIES, title = "LAYOUT BUILDER", className,
}) => {
  const [selected, setSelected] = React.useState(entries[0]?.id ?? "")
  const [size, setSize] = React.useState<StudioControlSize>(defaultSize)
  const [width, setWidth] = React.useState<StudioLayoutBuilderWidth>(defaultWidth)
  const [rows, setRows] = React.useState<PlacedItem[][]>([[]])
  const nextKey = React.useRef(1)

  const entryOptions = React.useMemo<StudioDropdownOption[]>(() => entries.map(item => ({ value: item.id, label: item.label.toUpperCase() })), [entries])
  const byId = React.useMemo(() => new Map(entries.map(entry => [entry.id, entry])), [entries])

  const add = () => {
    if (!byId.has(selected)) return
    const item = { key: nextKey.current++, entryId: selected }
    setRows(current => current.map((row, index) => index === current.length - 1 ? [...row, item] : row))
  }
  const newRow = () => setRows(current => current[current.length - 1].length ? [...current, []] : current)
  const clear = () => { setRows([[]]); nextKey.current = 1 }

  const lastRowEmpty = rows[rows.length - 1].length === 0
  const isEmpty = rows.length === 1 && lastRowEmpty

  return (
    <StudioInterModule title={title} collapsible={false} sizeVariant="standard" className={["vt-studio-layout-builder", className].filter(Boolean).join(" ")}>
      <div className="vt-studio-layout-builder__body" data-vt-studio-layout-builder="true">
        <div className="vt-studio-layout-builder__toolbar" role="group" aria-label="Layout builder controls">
          <div className="vt-studio-layout-builder__picker">
            <StudioDropdown value={selected} onChange={setSelected} options={entryOptions} ariaLabel="Component to add" placeholder="SELECT COMPONENT" />
          </div>
          <StudioButton type="button" onClick={add} aria-label="Add selected component to the current row">ADD</StudioButton>
          <StudioButton type="button" onClick={newRow} disabled={lastRowEmpty} aria-label="Start a new row">NEW ROW</StudioButton>
          <StudioButton type="button" onClick={clear} disabled={isEmpty} aria-label="Clear the layout">CLEAR</StudioButton>
        </div>
        <div className="vt-studio-layout-builder__options" role="group" aria-label="Layout options">
          <label className="vt-studio-layout-builder__option">
            <span>SIZE BRACKET</span>
            <StudioDropdown value={size} onChange={value => setSize(value as StudioControlSize)} options={SIZE_OPTIONS} ariaLabel="Size bracket" />
          </label>
          <label className="vt-studio-layout-builder__option">
            <span>GRID WIDTH</span>
            <StudioDropdown value={width} onChange={value => setWidth(value as StudioLayoutBuilderWidth)} options={WIDTH_OPTIONS} ariaLabel="Grid width" />
          </label>
        </div>
        <div className="vt-studio-layout-builder__canvas" data-width={width} data-size={size} data-empty={isEmpty || undefined} aria-label="Layout canvas" role="group">
          {isEmpty ? <p className="vt-studio-layout-builder__empty">PICK A COMPONENT, THEN PRESS ADD.</p> : rows.map((row, rowIndex) => (
            <div className="vt-studio-layout-builder__row" data-row={rowIndex + 1} key={rowIndex}>
              {row.map(item => {
                const entry = byId.get(item.entryId)
                return entry ? (
                  <div className="vt-studio-layout-builder__item" data-intrinsic={entry.intrinsic || undefined} data-entry={entry.id} key={item.key}>
                    {entry.render(size)}
                  </div>
                ) : null
              })}
            </div>
          ))}
        </div>
      </div>
    </StudioInterModule>
  )
}
StudioLayoutBuilder.displayName = "StudioLayoutBuilder"
