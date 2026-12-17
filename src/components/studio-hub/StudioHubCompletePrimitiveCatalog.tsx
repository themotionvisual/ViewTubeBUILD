import React, { useState } from "react"
import {
  Check, ChevronDown, ChevronLeft, ChevronRight, Circle, FileText, Image, Lightbulb,
  Menu, Minus, MoreHorizontal, Music, Plus, Search, Settings2, SlidersHorizontal,
  Video, X,
} from "lucide-react"
import {
  SubToolboxInput, SubToolboxInput20, SubToolboxTextArea, SubToolboxTextArea21, SubToolboxStatusBadge,
} from "../subtoolbox/SubToolboxPrimitives"
import { StudioSplitLeftButton, StudioSplitLeftBadge, StudioSquareIconButton, StudioSlider, StudioTextInput, StudioInput, StudioTextArea, Studioswitch as StudioSwitch, StudioChoice, Studiotoggle as StudioWordToggle, StudioUploadFrame, StudioBrainStatusBadge } from "../../studio-ui/primitives/StudioControls"
import { getAlphabeticalSpectrumColor, VT_SPECTRUM_PALETTE_06 } from "../../styles/toolboxPalette"
import "./studio-hub-primitive-catalogs.css"

export type StudioHubComponentLevel = "l0" | "l1" | "l2"
type Level = StudioHubComponentLevel
const LEVELS: Level[] = ["l0", "l1", "l2"]

/** Legacy comparison catalog; split-left demonstrations now use the canonical production primitive. */
export const STUDIO_HUB_COMPONENT_FAMILIES = [
  "Primary Button", "Secondary Button", "Neutral Button", "Destructive Button",
  "Square Icon Button", "Split Left Button", "Head Tail Action", "Split Menu",
  "Dropdown", "28px Dropdown Pair", "Select Menu", "Context Menu", "Studio Text Input", "Studio Text Area", "Text Input", "20 Simple Text Input", "Textarea", "21 Simple Textarea", "20 Plain Input", "21 Plain Text Area", "Studio Text Input · Floating Label Variant", "Studio Text Area · Floating Label Variant", "Split Search",
  "Number Field", "Input Action", "Stepper", "Slider", "Slider Counter", "Range Slider", "Toggle",
  "Settings Switch", "Checkbox", "Radio", "Segmented Choice", "Button Group", "Tag",
  "Removable Tag", "Selectable Tag", "Tag Editor", "Badge", "Status Badge", "Progress Bar",
  "Progress Value", "KPI", "Stat Card", "Metric Strip", "Tooltip", "Popover", "Disclosure",
  "Divider", "Horizontal Scrollbar", "Vertical Scrollbar", "Data Stats Module", "Disabled Button",
  "Disabled Split Button", "Upload Frame", "Pagination", "Vault Landscape Asset",
  "Vault Portrait Asset", "Vault Audio Asset", "Vault Document Asset", "Knob Dial",
  "Controller Switch", "LED Light", "Brain Status LED Badges", "Alphabetical Spectrum Tags", "Icon Rail Control",
  "44px Switches", "44px Radio + Checkbox", "Word Toggles",
  "Two Color Data Stats", "Monochrome Data Stats", "Tiny Data Stats", "Tooltip Dark",
  "Tooltip Color", "Dashboard Pill Tags",
] as const

const pair = (index: number) => ({
  a: VT_SPECTRUM_PALETTE_06[index % 12],
  b: VT_SPECTRUM_PALETTE_06[(index + 6) % 12],
})

const DemoShell: React.FC<{ level: Level; children: React.ReactNode }> = ({ level, children }) => (
  <div className={`vt-catalog-demo is-${level}`} data-level={level}>{children}</div>
)

export const HardcodedGenericControl: React.FC<{ name: string; level: Level; index: number; paletteIndex: number }> = ({ name, level, index, paletteIndex }) => {
  const levelOffset = level === "l0" ? 0 : level === "l1" ? 2 : 4
  const colors = pair(paletteIndex + levelOffset)
  const [value, setValue] = useState(5)
  const [toggleOn, setToggleOn] = useState(true)
  const [switchOn, setSwitchOn] = useState(true)
  const [checkboxOn, setCheckboxOn] = useState(true)
  const [radioOn, setRadioOn] = useState(true)
  const [sliderValue, setSliderValue] = useState(62)
  const [rangeLow, setRangeLow] = useState(22)
  const [rangeHigh, setRangeHigh] = useState(76)
  const [scrollPos, setScrollPos] = useState(18)
  const [page, setPage] = useState(2)
  const [popoverOpen, setPopoverOpen] = useState(false)
  const [disclosureOpen, setDisclosureOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState<string | null>(null)
  const [menuChoice, setMenuChoice] = useState("OPTION 1")
  const [segmentChoice, setSegmentChoice] = useState("A")
  const [selectableTagOn, setSelectableTagOn] = useState(true)
  const [tagEditorOpen, setTagEditorOpen] = useState(false)
  const [tagDraft, setTagDraft] = useState("")
  const [editorTags, setEditorTags] = useState(["NAPOLEON", "CAVALRY"])
  const [searchQuery, setSearchQuery] = useState("NAPOLEON")
  const [actionDraft, setActionDraft] = useState("NEW ITEM")
  const [knobValue, setKnobValue] = useState(72)
  const style = { "--pair-a": colors.a, "--pair-b": colors.b } as React.CSSProperties
  const icon = <Settings2 aria-hidden="true" />

  const updateHardcodedKnobFromPointer = (element: HTMLElement, clientX: number, clientY: number) => {
    const rect = element.getBoundingClientRect()
    const dx = clientX - (rect.left + rect.width / 2)
    const dy = clientY - (rect.top + rect.height / 2)
    let degrees = Math.atan2(dx, -dy) * 180 / Math.PI
    if (degrees < 0) degrees += 360
    const swept = degrees >= 225 ? degrees - 360 : degrees <= 135 ? degrees : degrees < 180 ? 135 : -135
    setKnobValue(Math.min(100, Math.max(0, Math.round(((swept + 135) / 270) * 100))))
  }

  if (name === "Primary Button" || name === "Secondary Button" || name === "Neutral Button" || name === "Destructive Button")
    return <button className={`vt-catalog-button is-${level}`} style={style}>{name.replace(" Button", "")}</button>
  if (name === "Square Icon Button") return <div className={`vt-catalog-square-icon-family is-${level}`} style={style} data-vt-confirmed-component="StudioSquareIconButton">
    <section className="vt-catalog-square-icon-group" aria-label="Confirmed visual skins">
      <h4>VISUAL SKINS · V1–V4</h4>
      <div className="vt-catalog-square-icon-variants" role="group" aria-label="Square icon button visual skins">
        <StudioSquareIconButton icon={icon} label="V1 primary fill and secondary shadow" variant="v1" sizeVariant={level === "l2" ? "compact" : "standard"} />
        <StudioSquareIconButton icon={icon} label="V2 secondary fill and primary shadow" variant="v2" sizeVariant={level === "l2" ? "compact" : "standard"} />
        <StudioSquareIconButton icon={<Check aria-hidden="true" />} label="V3 selectable inverse pair" variant="v3" defaultSelected sizeVariant={level === "l2" ? "compact" : "standard"} />
        <StudioSquareIconButton icon={icon} label="V4 black face and primary icon" variant="v4" sizeVariant={level === "l2" ? "compact" : "standard"} />
      </div>
    </section>
    <section className="vt-catalog-square-icon-group" aria-label="Confirmed interaction effects">
      <h4>INTERACTION EFFECTS · OPT-IN</h4>
      <div className="vt-catalog-square-icon-effects" role="group" aria-label="Square icon button interaction effects">
        <StudioSquareIconButton icon={icon} label="Standard press with pop" effect="standard" animate sizeVariant={level === "l2" ? "compact" : "standard"} />
        <StudioSquareIconButton iconPreset="bell" label="Notification count" effect="notification" badge={3} sizeVariant={level === "l2" ? "compact" : "standard"} />
        <StudioSquareIconButton icon={icon} activeIcon={<Check aria-hidden="true" />} label="Rotated icon toggle" effect="rotated-toggle" defaultSelected sizeVariant={level === "l2" ? "compact" : "standard"} />
        <StudioSquareIconButton iconPreset="heart" label="Temporary heart fill + pop ripple" effect="heart-pop" sizeVariant={level === "l2" ? "compact" : "standard"} />
        <StudioSquareIconButton iconPreset="bell" label="Bell ring + notification count" effect="bell-ring" sizeVariant={level === "l2" ? "compact" : "standard"} />
        <StudioSquareIconButton iconPreset="like" label="Like counter + icon pop" effect="like" sizeVariant={level === "l2" ? "compact" : "standard"} />
        <StudioSquareIconButton iconPreset="sun-moon" label="Sun / moon color toggle" effect="sun-moon" defaultSelected sizeVariant={level === "l2" ? "compact" : "standard"} />
        <StudioSquareIconButton iconPreset="lock-unlock" label="Lock / unlock icon morph" effect="lock-unlock" defaultSelected sizeVariant={level === "l2" ? "compact" : "standard"} />
        <StudioSquareIconButton iconPreset="download-check" label="Download success confirmation" effect="download-success" success tooltip="DOWNLOADED" sizeVariant={level === "l2" ? "compact" : "standard"} />
        <StudioSquareIconButton iconPreset="refresh" label="Refresh rotation" effect="refresh" sizeVariant={level === "l2" ? "compact" : "standard"} />
        <StudioSquareIconButton icon={icon} label="Tooltip on hover or focus" effect="tooltip" tooltip="EDIT ITEM" sizeVariant={level === "l2" ? "compact" : "standard"} />
        <StudioSquareIconButton icon={icon} activeIcon={<Check aria-hidden="true" />} label="3D flip" effect="flip" defaultSelected sizeVariant={level === "l2" ? "compact" : "standard"} />
        <StudioSquareIconButton icon={icon} activeIcon={<Check aria-hidden="true" />} label="Morph between custom icons" effect="morph" defaultSelected sizeVariant={level === "l2" ? "compact" : "standard"} />
        <StudioSquareIconButton icon={icon} label="Success confirmation" effect="success" success tooltip="SAVED" sizeVariant={level === "l2" ? "compact" : "standard"} />
      </div>
    </section>
    <p className="vt-catalog-square-icon-contract">Shared geometry: 44×44 standard / 28×28 compact · 3px / 2px stroke · 28px / 18px icon · inherited palette pair · shared press/focus/disabled behavior.</p>
  </div>
  if (name === "Split Left Button" || name === "Head Tail Action") return <StudioSplitLeftButton className={`vt-catalog-split-primitive is-${level}`} heightVariant={level === "l2" ? "28" : "44"} style={{ ...style, ["--vt-studio-control-accent" as string]: colors.b, ["--vt-studio-control-secondary" as string]: colors.a } as React.CSSProperties} icon={name === "Head Tail Action" ? <ChevronRight /> : icon}>{name === "Head Tail Action" ? "Action" : "Settings"}</StudioSplitLeftButton>
  if (name === "28px Dropdown Pair") return <div className="vt-catalog-dropdown-pair" style={style}>
    {["OPTION 1","OPTION 2"].map((label, i) => <button type="button" key={label} className="vt-catalog-dropdown-28" aria-label={`Choose ${label}`} onClick={() => setMenuChoice(label)}><span>{menuChoice === label ? label : label}</span><ChevronDown aria-hidden="true" /></button>)}
  </div>
  if (name === "Split Menu" || name === "Dropdown" || name === "Select Menu" || name === "Context Menu") {
    const key = `${name}-${level}-${index}`
    const split = name === "Split Menu"
    const context = name === "Context Menu"
    return <div className={`vt-catalog-menu ${split ? "is-split" : ""} ${context ? "is-context" : ""} is-${level}`} style={style}>
      <button type="button" className="menu-trigger" aria-haspopup="menu" aria-expanded={menuOpen === key} onClick={() => setMenuOpen(menuOpen === key ? null : key)}>
        {split ? <span className="menu-rail"><Menu /></span> : null}
        {context ? <MoreHorizontal /> : <span className="menu-label"><b>{name === "Dropdown" ? "MENU" : menuChoice}</b><ChevronDown /></span>}
      </button>
      {menuOpen === key ? <div className="menu-panel" role="menu">
        {["OPTION 1","OPTION 2","OPTION 3"].map(option => <button type="button" role="menuitem" key={option} className={`${split ? "is-split-option" : ""} ${menuChoice === option ? "is-selected" : ""}`} onClick={() => { setMenuChoice(option); setMenuOpen(null) }}>{split ? <><span className="menu-option-rail"><Menu /></span><span className="menu-option-label">{option}</span></> : <span className="menu-option-label">{option}</span>}</button>)}
      </div> : null}
    </div>
  }
  if (name === "Studio Text Input") return <StudioTextInput sizeVariant={level === "l2" ? "compact" : "standard"} className={`vt-catalog-field is-simple-text is-${level}`} style={style} aria-label="Canonical Studio text input" placeholder="TYPE HERE" data-vt-library-component="StudioTextInput" />
  if (name === "Studio Text Area") return <StudioTextArea sizeVariant={level === "l2" ? "compact" : "standard"} className={`vt-catalog-field vt-catalog-textarea is-${level}`} style={style} aria-label="Canonical Studio text area" placeholder="TYPE DESCRIPTION" data-vt-library-component="StudioTextArea" />
  if (name === "Text Input") return <StudioInput sizeVariant={level === "l2" ? "compact" : "standard"} className={`vt-catalog-field is-simple-text is-${level}`} style={style} type="text" aria-label="Studio text input" placeholder="TYPE HERE" />
   if (name === "20 Simple Text Input") return <SubToolboxInput20 controlSize={level === "l2" ? "compact" : "standard"} className={`vt-catalog-field is-simple-text is-${level}`} style={style} type="text" aria-label="Studio Controls text input primitive 20" placeholder="TYPE HERE" data-vt-simple-text-input="true" />
  if (name === "Number Field" || name === "20 Plain Input") return <SubToolboxInput20 className={`vt-catalog-field is-${level}`} style={style} type={name === "Number Field" ? "number" : "text"} defaultValue={name === "Number Field" ? "25" : "TEXT INPUT"} />
  if (name === "Textarea") return <StudioTextArea sizeVariant={level === "l2" ? "compact" : "standard"} className={`vt-catalog-field vt-catalog-textarea is-${level}`} style={style} aria-label="Studio text area" defaultValue="DESCRIPTION" />
   if (name === "21 Simple Textarea" || name === "21 Plain Text Area") return <SubToolboxTextArea21 height={level === "l2" ? "compact" : "standard"} className={`vt-catalog-field vt-catalog-textarea is-${level}`} style={style} defaultValue="DESCRIPTION" />
  if (name === "Studio Text Input · Floating Label Variant") return <StudioTextInput variant="floating-label" level={level} label="TITLE" aria-label="Studio floating-label input" sizeVariant={level === "l2" ? "compact" : "standard"} />
  if (name === "Studio Text Area · Floating Label Variant") return <StudioTextArea variant="floating-label" level={level} label="DESCRIPTION" aria-label="Studio floating-label text area" sizeVariant={level === "l2" ? "compact" : "standard"} />
  if (name === "Split Search") return <div className="flex min-w-0 items-center gap-1" style={style}><StudioTextInput sizeVariant={level === "l2" ? "compact" : "standard"} aria-label="Search" placeholder="SEARCH" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} /><StudioSquareIconButton sizeVariant={level === "l2" ? "compact" : "standard"} icon={<X aria-hidden="true" />} label="Clear search" onClick={() => setSearchQuery("")} /></div>
  if (name === "Input Action") return <div className={`vt-catalog-split-field is-action has-action is-${level}`} style={style}><SubToolboxInput20 controlSize="compact" aria-label="Add item" placeholder="ADD ITEM" value={actionDraft} onChange={e => setActionDraft(e.target.value)} /><button type="button" className="field-action" aria-label="Add item" onClick={() => setActionDraft("")}><Plus /></button></div>
  if (name === "Stepper") return <div className={`vt-catalog-stepper is-${level}`} style={style}><button type="button" aria-label="Decrease" onClick={() => setValue(v => v - 1)}><Minus /></button><strong>{value}</strong><button type="button" aria-label="Increase" onClick={() => setValue(v => v + 1)}><Plus /></button></div>
  if (name === "Slider") return <div className={`vt-catalog-slider-canonical is-${level}`} style={style}><StudioSlider layout="double" size={level === "l0" ? "standard" : level === "l1" ? "compact" : "micro"} value={sliderValue} onValueChange={setSliderValue} ariaLabel="Slider value" /></div>
  if (name === "Slider Counter") return <div className={`vt-catalog-slider-canonical is-${level}`} style={style}><StudioSlider layout="double" size={level === "l0" ? "standard" : level === "l1" ? "compact" : "micro"} value={sliderValue} onValueChange={setSliderValue} ariaLabel="Slider value" leftControls="counter" /></div>
  if (name === "Range Slider") return <div className={`vt-catalog-range is-${level}`} style={style}><button type="button" className="rail" aria-label="Reset range" onClick={() => { setRangeLow(22); setRangeHigh(76) }}><SlidersHorizontal/></button><div className="range-center"><div className="range-track"><span className="range-fill" style={{left:`${rangeLow}%`,right:`${100-rangeHigh}%`}}/></div><input aria-label="Range minimum" type="range" min="0" max="100" value={rangeLow} onChange={e => setRangeLow(Math.min(Number(e.target.value), rangeHigh - 1))}/><input aria-label="Range maximum" type="range" min="0" max="100" value={rangeHigh} onChange={e => setRangeHigh(Math.max(Number(e.target.value), rangeLow + 1))}/></div><output>{rangeLow}–{rangeHigh}</output></div>
  if (name === "Toggle") return <button type="button" className={`vt-catalog-toggle is-${level} ${toggleOn ? "is-on" : ""}`} style={style} aria-pressed={toggleOn} aria-label="Toggle" onClick={() => setToggleOn(v => !v)}><span /></button>
  if (name === "Settings Switch") return <button type="button" className={`vt-catalog-switch is-${level} ${switchOn ? "is-on" : ""}`} style={style} aria-pressed={switchOn} onClick={() => setSwitchOn(v => !v)}><span /></button>
  if (name === "Checkbox") return <button type="button" className={`vt-catalog-checkbox is-${level} ${checkboxOn ? "is-on" : ""}`} style={style} aria-label="Checkbox" aria-pressed={checkboxOn} onClick={() => setCheckboxOn(v => !v)}><span /></button>
  if (name === "Radio") return <button type="button" className={`vt-catalog-radio is-${level} ${radioOn ? "is-on" : ""}`} style={style} aria-label="Radio" aria-pressed={radioOn} onClick={() => setRadioOn(v => !v)}><span /></button>
  if (name === "Segmented Choice") return <div className={`vt-catalog-segmented is-${level}`} style={style}>{["A","B","C"].map(choice => <button type="button" key={choice} className={segmentChoice === choice ? "is-active" : ""} aria-pressed={segmentChoice === choice} onClick={() => setSegmentChoice(choice)}>{choice}</button>)}</div>
  if (name === "Button Group") return <div className={`vt-catalog-button-group is-${level}`} style={style}><button type="button">ONE</button><button type="button">TWO</button></div>
  if (name === "Tag") return <span className={`vt-catalog-tag is-${level}`} style={style}>NAPOLEON</span>
  if (name === "Removable Tag") return <span className={`vt-spectrum-tag is-${level}`} style={style}>Napoleon <button aria-label="Remove"><X /></button></span>
  if (name === "Selectable Tag") return <button type="button" className={`vt-catalog-selectable-tag is-${level} ${selectableTagOn ? "is-selected" : ""}`} style={style} aria-pressed={selectableTagOn} onClick={() => setSelectableTagOn(v => !v)}>{selectableTagOn ? <Check /> : <Plus />}<span>{selectableTagOn ? "SELECTED" : "SELECT"}</span></button>
  if (name === "Tag Editor") return <div className={`vt-catalog-tag-editor is-${level} ${tagEditorOpen ? "is-editing" : ""}`} style={style}>
    <strong className="tag-editor-label">TAGS</strong>
    <div className="tag-editor-tags">
      {editorTags.map(tag => <span key={tag} className={`vt-spectrum-tag is-${level}`} style={{"--tag-color":getAlphabeticalSpectrumColor(tag)} as React.CSSProperties}>{tag}<button type="button" aria-label={`Remove ${tag}`} onClick={() => setEditorTags(tags => tags.filter(item => item !== tag))}><X /></button></span>)}
      {!tagEditorOpen ? <button type="button" className="add" aria-label="Add tag" onClick={() => setTagEditorOpen(true)}><Plus /></button> : null}
    </div>
    {tagEditorOpen ? <div className="tag-editor-entry"><SubToolboxInput20 controlSize="micro" autoFocus aria-label="New tag" value={tagDraft} placeholder="ADD TAG" onChange={e => setTagDraft(e.target.value.toUpperCase())} onKeyDown={e => { if (e.key === "Enter" && tagDraft.trim()) { if (!editorTags.includes(tagDraft.trim())) setEditorTags(tags => [...tags, tagDraft.trim()]); setTagDraft(""); setTagEditorOpen(false) } if (e.key === "Escape") { setTagDraft(""); setTagEditorOpen(false) } }} /><button type="button" className="submit" aria-label="Save tag" onClick={() => { if (tagDraft.trim() && !editorTags.includes(tagDraft.trim())) setEditorTags(tags => [...tags, tagDraft.trim()]); setTagDraft(""); setTagEditorOpen(false) }}><Check /></button></div> : null}
  </div>
  if (name === "Badge") return <span className={`vt-catalog-fill-badge is-${level}`} style={style}>BADGE</span>
  if (name === "Status Badge") return <div className="flex flex-wrap items-center gap-2"><SubToolboxStatusBadge level={level === "l0" ? "l0" : level === "l1" ? "l1" : "l2"}>Ready</SubToolboxStatusBadge><SubToolboxStatusBadge level="l2" className="is-dense">SYNCED · 12</SubToolboxStatusBadge></div>
  if (name === "Progress Bar") return <div className={`vt-catalog-progress-stack is-${level}`} style={style}><div className="vt-catalog-progress is-rounded"><span style={{width:"68%"}} /></div><div className="vt-catalog-progress is-rect"><span style={{width:"68%"}} /></div></div>
  if (name === "Progress Value") return <div className={`vt-catalog-progress-value is-${level}`} style={style} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={68}><div className="bar"><span className="fill" style={{width:"68%"}} /><strong>SYNC</strong></div><output>68%</output></div>
  if (name === "KPI") return <div className={`vt-catalog-kpi is-${level}`} style={style}><header>VIEWS</header><div className="kpi-canvas"><strong>12.4K</strong></div></div>
  if (name === "Stat Card" || name === "Data Stats Module") return <div className={`vt-catalog-stat is-${level}`} style={style}><small>{name === "Data Stats Module" ? "TOTAL VIEWS" : "WATCH TIME"}</small><strong>{name === "Data Stats Module" ? "128,442" : "4,820H"}</strong><span>+12.4%</span></div>
  if (name === "Metric Strip") return <div className={`vt-catalog-metric-strip is-${level}`} style={style}><b>VIEWS 12K</b><b>CTR 5.8%</b><b>AVP 72%</b></div>
  if (name === "Tooltip") return <div className={`vt-hardcoded-tooltip is-${level}`} style={style}><button type="button" aria-describedby={`tip-${level}-${index}`}>?</button><div role="tooltip" id={`tip-${level}-${index}`} className="vt-hardcoded-tooltip-bubble">TOOLTIP</div></div>
  if (name === "Popover") return <div className={`vt-catalog-popover-demo is-${level}`} style={style}><button type="button" className="popover-trigger" aria-expanded={popoverOpen} onClick={() => setPopoverOpen(v => !v)}><Menu/><span>OPTIONS</span></button>{popoverOpen ? <div className="vt-catalog-popover" role="dialog" aria-label="Options"><header><Menu/><b>OPTIONS</b><button type="button" aria-label="Close" onClick={() => setPopoverOpen(false)}><X/></button></header><p>POPOVER CONTENT</p></div> : null}</div>
  if (name === "Disclosure") return <div className={`vt-catalog-disclosure is-${level} ${disclosureOpen ? "is-open" : ""}`} style={style}><button type="button" className="disclosure-head" aria-expanded={disclosureOpen} onClick={() => setDisclosureOpen(v => !v)}><Plus/><b>ADVANCED</b><ChevronRight className="chevron"/></button>{disclosureOpen ? <p>DISCLOSURE CONTENT</p> : null}</div>
  if (name === "Divider") return <hr className={`vt-catalog-divider is-${level}`} style={style}/>
  if (name === "Horizontal Scrollbar") return <div className={`vt-catalog-hscroll is-${level}`} style={style}><button type="button" aria-label="Scroll left" onClick={() => setScrollPos(v => Math.max(0,v-10))}><ChevronLeft/></button><span><i style={{left:`${scrollPos}%`}}/></span><button type="button" aria-label="Scroll right" onClick={() => setScrollPos(v => Math.min(58,v+10))}><ChevronRight/></button></div>
  if (name === "Vertical Scrollbar") return <div className={`vt-catalog-vscroll is-${level}`} style={style}><button type="button" aria-label="Scroll up" onClick={() => setScrollPos(v => Math.max(0,v-10))}><ChevronDown className="up"/></button><span><i style={{top:`${scrollPos}%`}}/></span><button type="button" aria-label="Scroll down" onClick={() => setScrollPos(v => Math.min(58,v+10))}><ChevronDown/></button></div>
  if (name === "Disabled Button") return <button disabled className={`vt-catalog-button is-${level} is-disabled`}>Disabled</button>
  if (name === "Disabled Split Button") return <button disabled className={`vt-catalog-disabled-split is-${level}`}><span>{icon}</span><b>Disabled</b></button>
  if (name === "Upload Frame") return <StudioUploadFrame sizeVariant={level === "l0" ? "standard" : "compact"} aria-label={`${level.toUpperCase()} upload frame example`} />
  if (name === "Pagination") return <div className={`vt-catalog-pagination is-${level}`} style={style}><button type="button" aria-label="Previous page" onClick={() => setPage(v => Math.max(1,v-1))}><ChevronLeft/></button>{[1,2,3].map(p => <button type="button" key={p} className={page===p ? "is-on" : ""} aria-current={page===p ? "page" : undefined} onClick={() => setPage(p)}>{p}</button>)}<button type="button" aria-label="Next page" onClick={() => setPage(v => Math.min(3,v+1))}><ChevronRight/></button></div>
  if (name.startsWith("Vault ")) {
    const Icon = name.includes("Landscape") || name.includes("Portrait") ? Image : name.includes("Audio") ? Music : FileText
    return <div className={`vt-catalog-asset is-${level} ${name.includes("Portrait") ? "is-portrait" : ""}`} style={style}><header><Icon/><b>{name.replace("Vault ","")}</b></header><div className="preview"><Icon/></div><footer><span>ASSET</span><button><X/></button></footer></div>
  }
  if (name === "Knob Dial") {
    const knobAngle = -135 + (knobValue / 100) * 270
    return <div className={`vt-catalog-knob is-${level}`} style={{...style,"--vt-knob-angle":`${knobAngle}deg`,"--vt-knob-sweep":`${knobValue*.75}%`} as React.CSSProperties}>
      <span
        className="knob-face"
        role="slider"
        tabIndex={0}
        aria-label="Knob value"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={knobValue}
        onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); updateHardcodedKnobFromPointer(e.currentTarget, e.clientX, e.clientY) }}
        onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) updateHardcodedKnobFromPointer(e.currentTarget, e.clientX, e.clientY) }}
        onPointerUp={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId) }}
        onWheel={e => { e.preventDefault(); setKnobValue(v => Math.min(100, Math.max(0, v + (e.deltaY < 0 ? 1 : -1)))) }}
        onKeyDown={e => { if (e.key === "ArrowUp" || e.key === "ArrowRight") { e.preventDefault(); setKnobValue(v => Math.min(100,v+1)) } if (e.key === "ArrowDown" || e.key === "ArrowLeft") { e.preventDefault(); setKnobValue(v => Math.max(0,v-1)) } if (e.key === "Home") setKnobValue(0); if (e.key === "End") setKnobValue(100) }}
      ><span className="knob-arc"/><i/><em>{knobValue}</em></span>
      <div className="knob-controls"><button type="button" aria-label="Decrease value" onClick={() => setKnobValue(v => Math.max(0,v-1))}>−</button><b className="knob-value">VALUE</b><button type="button" aria-label="Increase value" onClick={() => setKnobValue(v => Math.min(100,v+1))}>+</button></div>
    </div>
  }
  if (name === "Controller Switch") return <button className={`vt-catalog-controller-switch is-${level}`} style={style}><span/><b>ON</b></button>
  if (name === "LED Light") return <div className={`vt-catalog-led is-${level} is-active`} style={style}><i/><b>ACTIVE</b></div>
  if (name === "Brain Status LED Badges") return <div className={`vt-catalog-brain-status-badges is-${level}`} style={style} data-vt-library-component="StudioBrainStatusBadge">
    <div className="vt-catalog-brain-status-badges__group" aria-label="Dark badge with saturated LED">
      <StudioBrainStatusBadge label="READY" tone="green" appearance="dark" sizeVariant={level === "l0" ? "standard" : level === "l1" ? "compact" : "micro"} />
      <StudioBrainStatusBadge label="THINKING" tone="cyan" appearance="dark" sizeVariant={level === "l0" ? "standard" : level === "l1" ? "compact" : "micro"} />
      <StudioBrainStatusBadge label="LEARNING" tone="purple" appearance="dark" sizeVariant={level === "l0" ? "standard" : level === "l1" ? "compact" : "micro"} />
    </div>
    <div className="vt-catalog-brain-status-badges__group" aria-label="Tinted badge matching LED tone">
      <StudioBrainStatusBadge label="REVIEW" tone="yellow" appearance="tinted" sizeVariant={level === "l0" ? "standard" : level === "l1" ? "compact" : "micro"} />
      <StudioBrainStatusBadge label="BLOCKED" tone="red" appearance="tinted" sizeVariant={level === "l0" ? "standard" : level === "l1" ? "compact" : "micro"} />
      <StudioBrainStatusBadge label="SYNCED" tone="blue" appearance="tinted" sizeVariant={level === "l0" ? "standard" : level === "l1" ? "compact" : "micro"} />
    </div>
  </div>
  if (name === "Alphabetical Spectrum Tags") return <div className="vt-catalog-spectrum-row">{Array.from({length:26},(_,i)=>String.fromCharCode(65+i)).map((letter) => <span key={letter} className={`vt-alpha-tag is-${level}`} style={{"--alpha":getAlphabeticalSpectrumColor(letter)} as React.CSSProperties}>{letter} · TAG</span>)}</div>
  if (name === "Icon Rail Control") return <div className={`vt-catalog-icon-rail is-${level}`} style={style}><span><SlidersHorizontal/></span><b>Control</b></div>
  if (name === "Two Color Data Stats") return <div className={`vt-variant-stat vt-stat-two is-${level}`} style={style}><span>VIEWS</span><strong>128K</strong><small>+12.4%</small></div>
  if (name === "Monochrome Data Stats") return <div className={`vt-variant-stat vt-stat-mono is-${level}`} style={style}><span>WATCH TIME</span><strong>4.8K</strong><small>+8.2%</small></div>
  if (name === "Tiny Data Stats") return <div className={`vt-tiny-stats is-${level}`} style={style}><div><span>ROWS</span><strong>248</strong></div><div><span>SYNCED</span><strong>100%</strong></div></div>
  if (name === "Tooltip Dark" || name === "Tooltip Color") return <div className={`vt-catalog-tooltip-demo is-${level} ${name === "Tooltip Dark" ? "is-dark" : "is-v31"}`} style={style}><button type="button">?</button><div role="tooltip" className="vt-catalog-tooltip">{name === "Tooltip Dark" ? "HELP" : "TOOLTIP"}</div></div>
  if (name === "Dashboard Pill Tags") return <div className="vt-dashboard-pill-row" style={style}><span>ANALYTICS</span><span>HISTORY</span><span>READY</span></div>
  return <Circle />
}


/* Two-line text layout is demonstrated inside the confirmed Studio Button family. */

const CONTROL_SKINS = [
  { skin: "solid", label: "1 · SOLID" },
  { skin: "color-swap", label: "3 · COLOR SWAP" },
  { skin: "black-indicator", label: "4 · BLACK INDICATOR" },
  { skin: "white-indicator", label: "5 · WHITE INDICATOR" },
] as const;
const CanonicalControlFamily: React.FC<{ name: string; paletteIndex: number }> = ({ name }) => {
  const [switchValues, setSwitchValues] = useState(Array(8).fill(false) as boolean[]);
  const [choiceValues, setChoiceValues] = useState(Array(12).fill(false) as boolean[]);
  const [wordValues, setWordValues] = useState(Array(6).fill(false) as boolean[]);
  const colorStyle = { "--vt-control-base": "#20f13e", "--vt-control-indicator": "#f276c5", "--vt-control-ink": "#0f172a" } as React.CSSProperties;
  const toggleValue = (values: boolean[], setValues: React.Dispatch<React.SetStateAction<boolean[]>>, index: number, next?: boolean) =>
    setValues(current => current.map((value, i) => i === index ? (next ?? !value) : value));
  if (name === "44px Switches") return <div className="vt-catalog-control-family" style={colorStyle}>
    {(["round", "rect"] as const).map((shape, shapeIndex) => <div className="vt-catalog-control-row" key={shape}>
      <small className="vt-catalog-control-row-label">{shape === "round" ? "ROUND SWITCH" : "RECTANGULAR SWITCH"}</small>
      <div className="vt-catalog-control-variants">
        {CONTROL_SKINS.map((variant, i) => { const index = shapeIndex * 4 + i; return <div className="vt-catalog-control-variant" key={variant.skin}>
          <small>{variant.label}</small><StudioSwitch shape={shape} skin={variant.skin} checked={switchValues[index]} aria-label={`${shape} switch ${variant.label}`} onClick={() => toggleValue(switchValues,setSwitchValues,index)} />
        </div>; })}
      </div>
    </div>)}
  </div>;
  if (name === "44px Radio + Checkbox") return <div className="vt-catalog-control-family" style={colorStyle}>
    {([{kind:"radio" as const,label:"CIRCULAR RADIO",mark:"check" as const},{kind:"checkbox" as const,label:"CHECKBOX · CHECKMARK",mark:"check" as const},{kind:"checkbox" as const,label:"CHECKBOX · WIDE X",mark:"xwide" as const}]).map((component, rowIndex) => <div className="vt-catalog-control-row" key={component.label}>
      <small className="vt-catalog-control-row-label">{component.label}</small>
      <div className="vt-catalog-control-variants">
        {CONTROL_SKINS.map((variant, i) => { const index = rowIndex * 4 + i; return <div className="vt-catalog-control-variant" key={variant.skin}>
          <small>{variant.label}</small><StudioChoice kind={component.kind} mark={component.mark} shape={component.kind === "radio" ? "round" : "rect"} skin={variant.skin} checked={choiceValues[index]} aria-label={`${component.label} ${variant.label}`} onClick={() => toggleValue(choiceValues,setChoiceValues,index)} />
        </div>; })}
      </div>
    </div>)}
  </div>;
  return <div className="vt-catalog-word-toggle-families" style={colorStyle}>
    {[{size:"44" as const,label:"44PX STANDARD",layout:"one-per-row"},{size:"28" as const,label:"28PX COMPACT",layout:"three-per-row-centered"}].map((variant, i) => <div className={`vt-catalog-control-row vt-catalog-word-toggle-row is-word-toggle-${variant.size}`} key={variant.size}>
      <small className="vt-catalog-control-row-label">{variant.label}</small>
      <div className={`vt-catalog-control-variants is-word-toggle-${variant.size}`}>
        {CONTROL_SKINS.slice(0, 3).map((skin, j) => { const index = i * 3 + j; return <div className="vt-catalog-control-variant" key={skin.skin}>
          <small>{skin.label}</small><StudioWordToggle size={variant.size} skin={skin.skin} value={wordValues[index]} onValueChange={next => toggleValue(wordValues,setWordValues,index,next)} />
        </div>; })}
      </div>
    </div>)}
  </div>;
};

export interface StudioHubCompletePrimitiveCatalogProps { paletteIndex?: number }

export const StudioHubCompletePrimitiveCatalog: React.FC<StudioHubCompletePrimitiveCatalogProps> = ({ paletteIndex = 7 }) => (
  <section className="vt-complete-catalog" aria-labelledby="studio-hub-complete-catalog-title" data-palette-index={paletteIndex}>
    <header className="vt-complete-catalog-heading">
      <div><Lightbulb/><div><h2 id="studio-hub-complete-catalog-title">Complete Component + Primitive Catalog</h2><p>Every reusable Studio Hub family rendered at L0, L1 and L2. Compact is retired.</p></div></div>
      <strong>{STUDIO_HUB_COMPONENT_FAMILIES.length} FAMILIES · {STUDIO_HUB_COMPONENT_FAMILIES.length * LEVELS.length} EXAMPLES</strong>
    </header>
    <div className="vt-complete-catalog-grid">
      {STUDIO_HUB_COMPONENT_FAMILIES.map((name, index) => (
        <article className="vt-catalog-family" key={name} data-vt-family={name} data-vt-certification-state={name === "Square Icon Button" || name === "Brain Status LED Badges" ? "confirmed-production-primitive" : "hardcoded-reference"}>
          <h3><span>{String(index + 1).padStart(2,"0")}</span>{name}</h3>
          <div className="vt-catalog-levels">
            {["44px Switches", "44px Radio + Checkbox", "Word Toggles"].includes(name) ? <CanonicalControlFamily name={name} paletteIndex={paletteIndex} /> : LEVELS.map(level => <DemoShell level={level} key={level}><HardcodedGenericControl name={name} level={level} index={index} paletteIndex={paletteIndex}/></DemoShell>)}
          </div>
        </article>
      ))}
    </div>
  </section>
)

export default StudioHubCompletePrimitiveCatalog
