import React from "react"
import "./tw.css"
import "./index-converted.css"
import "/home/claude/viewtube-dev/viewtube/src/styles/studio-control-system.css"
import "/home/claude/viewtube-dev/viewtube/src/styles/studio-control-vars.generated.css"
import "/home/claude/viewtube-dev/viewtube/src/styles/studio-control-core.css"
import "/home/claude/viewtube-dev/viewtube/src/styles/studio-control-split.css"
import "/home/claude/viewtube-dev/viewtube/src/styles/studio-control-fields.css"
import "/home/claude/viewtube-dev/viewtube/src/styles/studio-control-motion.css"
import "/home/claude/viewtube-dev/viewtube/src/styles/studio-text-input.css"
import "/home/claude/viewtube-dev/viewtube/src/styles/studio-dropdown-geometry.css"
import "/home/claude/viewtube-dev/viewtube/src/styles/studio-upload-geometry.css"
import "/home/claude/viewtube-dev/viewtube/src/components/studio-hub/studio-hub-confirmed-full-width.css"
import { ConfirmedCatalogSizeProvider } from "/home/claude/viewtube-dev/viewtube/src/components/studio-hub/ConfirmedCatalogChrome"
import { createRoot } from "react-dom/client"
import { Check, Home, Info, Search, Settings2, Sparkles } from "lucide-react"
import { StudioSplitTextInput, StudioSplitLeftTextInput, StudioSplitRightTextInput, StudioDoubleSplitTextInput } from "/home/claude/viewtube-dev/viewtube/src/studio-ui"
import { StudioPublishingCard } from "/home/claude/viewtube-dev/viewtube/src/studio-ui/compositions/StudioPublishingCard"
import { StudioComponentGrid, StudioComponentGridCell, StudioComponentGridRow } from "/home/claude/viewtube-dev/viewtube/src/studio-ui/primitives/StudioComponentGrid"
import {
  STUDIO_COMPONENT_GLOBAL_DEFAULTS,
  STUDIO_COMPONENT_SIZE_DEFAULTS,
  StudioButton,
  StudioInput,
  Studioarea,
  Studiotoggle,
  Studioswitch,
  Studioradio,
  Studiocheck,
  Studioxbox,
  StudioTwoLineButton,
  StudioSplitTwoLineButton,
  StudioChoice,
  StudioSplitRightButton,
  StudioCollapsingTwoLineModule,
  StudioRadio,
  StudioCheckbox,
  StudioXCheckbox,
  StudioLegendMultiDropdown,
  StudioCounter,
  StudioDoubleSplitSlider,
  StudioDoubleSplitSideTextCounter,
  StudioDoubleSplitSideCounter,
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
  StudioBrainStatusBadge,
  StudioBrainStatusIndicator,
  StudioTagEditor,
  StudioSplitLeftDropdown,
  StudioUploadFrame,
  STUDIO_CONTROL_GLOBAL_RULE_EXCEPTIONS,
  StudioArrowToggle,
  StudioSideToggle,
  StudioDoubleSideToggle,
  StudioBarToggle,
  StudioInlineStepper,
  StudioSplitStepper,
  StudioSlider,
} from "/home/claude/viewtube-dev/viewtube/src/studio-ui/primitives/StudioControls"
import { StudioPanelModule as StudioPanelAccordion } from "/home/claude/viewtube-dev/viewtube/src/studio-ui/primitives/StudioPanelModule"
import { StudioDoubleSplitBarToggle, StudioDoubleSplitWordCounter } from "/home/claude/viewtube-dev/viewtube/src/studio-ui/primitives/StudioValueToggles"
import { StudioVideoCatalogDropdown } from "/home/claude/viewtube-dev/viewtube/src/studio-ui/primitives/StudioVideoCatalogDropdown"
import { StudioSplitAccordion } from "/home/claude/viewtube-dev/viewtube/src/studio-ui/primitives/StudioSplitAccordion"
import { StudioCalendarEventChip, StudioCalendarMultiDayBar, StudioCalendarThumbnailEventChip, StudioCalendarMediaRail } from "/home/claude/viewtube-dev/viewtube/src/studio-ui/primitives/StudioCalendarPrimitives"
import { StudioDropdown } from "/home/claude/viewtube-dev/viewtube/src/studio-ui/primitives/StudioDropdown"
import { StudioInterModule, StudioTwoLineInterModule } from "/home/claude/viewtube-dev/viewtube/src/studio-ui/primitives/StudioInterModule"
import { StudioLedBadgeTab } from "/home/claude/viewtube-dev/viewtube/src/studio-ui/primitives/StudioLedBadgeTab"
import { StudioChatComposerDock } from "/home/claude/viewtube-dev/viewtube/src/studio-ui/primitives/StudioChatComposerDock"
import "/home/claude/viewtube-dev/viewtube/src/components/studio-hub/studio-hub-primitive-catalogs.css"
import "/home/claude/viewtube-dev/viewtube/src/styles/studio-confirmed-catalog-modules.css"
import "/home/claude/viewtube-dev/viewtube/src/styles/studio-video-catalog-dropdown.css"
import "/home/claude/viewtube-dev/viewtube/src/styles/studio-control-requested-refinements-2026-12-09.css"

const conciseFamilyHeaders: Record<string,string> = {"Direct Imported Primitive Representatives · Standard":"Direct Primitives"}
const Provenance: React.FC<{ primitive: string; tsx: string; css: string; tokens: string; imports: string[] }> = ({ primitive, tsx, css, tokens, imports }) => (
  <div className="vt-confirmed-provenance">
    <div><strong>{primitive}</strong></div>
    <div>TSX: <code>{tsx}</code></div>
    <div>CSS: <code>{css}</code></div>
    <div>{tokens}</div>
    <div>Imports: {imports.map((path) => <code key={path}>{path}</code>)}</div>
  </div>
)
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
const ConfirmedDirectPrimitiveRows: React.FC = () => {
  const [splitLeftPressed, setSplitLeftPressed] = React.useState(false)
  const [splitRightPressed, setSplitRightPressed] = React.useState(false)
  const [doubleSplitPressed, setDoubleSplitPressed] = React.useState(false)
  const [arrowValue, setArrowValue] = React.useState("ONE")
  const [barValue, setBarValue] = React.useState(40)
  const [wordValue, setWordValue] = React.useState(false)
  const [verticalWordValue, setVerticalWordValue] = React.useState(false)
  const [sideValue, setSideValue] = React.useState("LOW")
  const [doubleLeft, setDoubleLeft] = React.useState("SOURCE")
  const [doubleRight, setDoubleRight] = React.useState("TARGET")
  const [counterValue, setCounterValue] = React.useState(24)
  const [sideCounterValue, setSideCounterValue] = React.useState(36)
  const [leftWordValue, setLeftWordValue] = React.useState(1)
  const [leftWordSliderValue, setLeftWordSliderValue] = React.useState(3)
  const [sliderValue, setSliderValue] = React.useState(58)
  const [leftCounterRepValue, setLeftCounterRepValue] = React.useState(12)
  const [doubleWordCounterValue, setDoubleWordCounterValue] = React.useState(2)
  const [sideTextCounterIconValue, setSideTextCounterIconValue] = React.useState("36")
  const [inlineStepperValue, setInlineStepperValue] = React.useState(24)
  const [splitStepperValue, setSplitStepperValue] = React.useState(36)
  const [sideTextCounterValue, setSideTextCounterValue] = React.useState("42")
  const [composerValue, setComposerValue] = React.useState("Draft a response…")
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
  ]

const catalogVideos = [
  { id: "lib-1", title: "Building a Better Creator Workflow", thumbnailUrl: null, viewCount: "184K", duration: "14:22", format: "long", publishedAt: "12 FEB 2026" },
  { id: "lib-2", title: "The Complete Beginner's Guide to Growing a YouTube Channel From Zero to Ten Thousand Subscribers in Ninety Days", thumbnailUrl: null, viewCount: "1.2M", duration: "32:08", format: "long", publishedAt: "04 JAN 2026" },
  { id: "lib-3", title: "Studio Setup Tour", thumbnailUrl: null, viewCount: "96K", duration: "0:48", format: "short", publishedAt: "28 NOV 2025" },
  { id: "lib-4", title: "Editing Mistakes Everyone Makes", thumbnailUrl: null, viewCount: "412K", duration: "21:35", format: "long", publishedAt: "17 OCT 2025" },
] as const
  return (
    <Family
      title="Direct Imported Primitive Representatives · Standard" defaultOpen
      nonDefaultSettings={[
        "Standard-size examples are the production components themselves; the catalog only supplies representative content and state.",
        "The double-split face uses two square rails and one divider; module and accordion geometry is documented in the dedicated families.",
      ]}
      provenance={<Provenance
        primitive="StudioButton · StudioSplitLeftButton · StudioSplitRightButton · StudioDoubleSplitButton · StudioTwoLineButton · StudioSplitTwoLineButton · StudioButton · StudioIconButton · StudioSquareIconButton · StudioSquareIconButtonGroup · StudioCircleIconButton · StudioPlayPauseButton · StudioDropdown · StudioLegendMultiDropdown · StudioSplitLeftDropdown · StudioArrowToggle · StudioBarToggle · StudioWordToggle · StudioVerticalWordToggle · StudioTextInput · StudioInput · StudioTextArea · Studioarea · StudioTextBox · Studioswitch · Studiotoggle · Studioradio · Studiocheck · Studioxbox · StudioSideToggle · StudioDoubleSideToggle · StudioCounter · StudioSideCounter · StudioLeftCounter · StudioLeftWordCounter · StudioLeftWordSlider · StudioDoubleSplitSlider · StudioInlineStepper · StudioSplitStepper · StudioPanelAccordion · StudioComponentGrid · StudioComponentGridCell · StudioComponentGridRow"
        tsx="src/studio-ui/primitives/StudioControls.tsx + src/studio-ui/primitives/StudioValueToggles.tsx + src/studio-ui/primitives/StudioPanelAccordion.tsx + src/studio-ui/primitives/StudioComponentGrid.tsx"
        css="src/styles/studio-control-system.css + src/styles/studio-control-value-toggles.css + src/styles/studio-control-word-counter.css + src/styles/studio-control-entry.css"
        tokens="44px standard geometry; component-specific native input/textarea exceptions retained; word counter and slider share the five-tier Studio size contract"
        imports={["src/studio-ui/primitives/StudioControls.tsx", "src/studio-ui/primitives/StudioValueToggles.tsx", "src/studio-ui/primitives/StudioPanelAccordion.tsx", "src/studio-ui/primitives/StudioComponentGrid.tsx", "src/styles/studio-control-entry.css", "src/styles/studio-control-value-toggles.css", "src/styles/studio-control-word-counter.css"]}
      />}
    >
      <div className="vt-confirmed-direct-primitive-rows" data-vt-confirmed-representatives="true" aria-label="Canonical primitive representatives">
        <h4 className="vt-confirmed-representative-heading">BUTTONS & ICON BUTTONS</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioButton"><span>Studio Button · STANDARD</span><StudioButton sizeVariant="standard" aria-label="Studio button standard specimen">STUDIO BUTTON</StudioButton></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitLeftButton"><span>Split Left Button · STANDARD</span><StudioSplitLeftButton sizeVariant="standard" icon={<Sparkles aria-hidden="true" />} aria-label="Split left button standard specimen" onClick={() => setSplitLeftPressed(value => !value)}>{splitLeftPressed ? "SELECTED" : "SPLIT LEFT"}</StudioSplitLeftButton></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitRightButton"><span>Split Right Button · STANDARD</span><StudioSplitRightButton sizeVariant="standard" icon={<Settings2 aria-hidden="true" />} aria-label="Split right button standard specimen" onClick={() => setSplitRightPressed(value => !value)}>{splitRightPressed ? "SELECTED" : "SPLIT RIGHT"}</StudioSplitRightButton></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDoubleSplitButton"><span>Double Split Button · STANDARD</span><StudioDoubleSplitButton sizeVariant="standard" leftIcon={<Check aria-hidden="true" />} rightIcon={<Sparkles aria-hidden="true" />} aria-label="Double split button standard specimen" onClick={() => setDoubleSplitPressed(value => !value)}>{doubleSplitPressed ? "SELECTED" : "DOUBLE SPLIT"}</StudioDoubleSplitButton></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioTwoLineButton"><span>Two Lines Button · STANDARD</span><StudioTwoLineButton sizeVariant="standard" firstLine="TWO LINE" secondLine="BUTTON" aria-label="Two lines button standard specimen" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitTwoLineButton"><span>Two Lines Split Button · STANDARD</span><StudioSplitTwoLineButton sizeVariant="standard" icon={<Settings2 aria-hidden="true" />} firstLine="TWO LINE" secondLine="SPLIT BUTTON" aria-label="Two lines split button standard specimen" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioButton"><span>Action Button · STANDARD</span><StudioButton sizeVariant="standard" aria-label="Action button standard specimen">PRIMARY ACTION</StudioButton></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioIconButton"><span>Icon Button · STANDARD</span><StudioCircleIconButton icon={<Settings2 aria-hidden="true" />} label="SETTINGS" aria-label="Icon button standard specimen" sizeVariant="standard" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSquareIconButton"><span>Square Icon Button · STANDARD</span><StudioSquareIconButton icon={<Settings2 aria-hidden="true" />} label="SETTINGS" aria-label="Square icon button standard specimen" sizeVariant="standard" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCircleIconButton"><span>Circle Icon Button · STANDARD</span><StudioCircleIconButton icon={<Check aria-hidden="true" />} label="CONFIRM" aria-label="Circle icon button standard specimen" sizeVariant="standard" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSquareIconButtonGroup"><span>Square Icon Button Group · STANDARD</span><StudioSquareIconButtonGroup sizeVariant="standard" aria-label="Standard icon button group" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioPlayPauseButton"><span>Play / Pause Button · STANDARD · SELECTED / PLAYING</span><StudioPlayPauseButton defaultPlaying={true} sizeVariant="standard" aria-label="Play pause selected standard specimen" /></div>
        <h4 className="vt-confirmed-representative-heading">TEXT ENTRY & INPUTS</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioNumberInput"><span>Number Input · STANDARD</span><StudioNumberInput aria-label="Number input specimen" defaultValue={42} sizeVariant="standard" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioTextInput"><span>Text Input · STANDARD</span><StudioTextInput sizeVariant="standard" aria-label="Text input standard specimen" placeholder="TYPE HERE" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitTextInput"><span>Split Text Input · STANDARD</span><StudioSplitTextInput split="double" sizeVariant="standard" ariaLabel="Split text input standard representative" leftIcon={<Search aria-hidden="true" />} rightIcon={<Check aria-hidden="true" />} placeholder="TYPE HERE" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitLeftTextInput"><span>Split Left Text Input · STANDARD</span><StudioSplitLeftTextInput sizeVariant="standard" ariaLabel="Split left text input standard representative" leftIcon={<Search aria-hidden="true" />} placeholder="TYPE HERE" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitRightTextInput"><span>Split Right Text Input · STANDARD</span><StudioSplitRightTextInput sizeVariant="standard" ariaLabel="Split right text input standard representative" rightIcon={<Check aria-hidden="true" />} placeholder="TYPE HERE" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDoubleSplitTextInput"><span>Double Split Text Input · STANDARD</span><StudioDoubleSplitTextInput sizeVariant="standard" ariaLabel="Double split text input standard representative" leftIcon={<Search aria-hidden="true" />} rightIcon={<Check aria-hidden="true" />} placeholder="TYPE HERE" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioTextArea"><span>Text Area · STANDARD</span><StudioTextArea sizeVariant="standard" rows={3} aria-label="Text area standard specimen" placeholder="TYPE HERE" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioTextBox"><span>Text Box · STANDARD</span><StudioTextBox size="standard" aria-label="Text box standard specimen">Read-only text rendered by the production StudioTextBox primitive.</StudioTextBox></div>
<h4 className="vt-confirmed-representative-heading">FLOATING LABELS</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioFloatingTextInput"><span>Floating Text Input · STANDARD · A</span><StudioTextInput variant="floating-label" floatingLabelVariant="a" label="TITLE" sizeVariant="standard" aria-label="Floating-label input standard A" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioFloatingTextInputCompact"><span>Floating Text Input · COMPACT · B · REVERSE</span><StudioTextInput className="is-reverse-colors" variant="floating-label" floatingLabelVariant="b" label="TITLE" sizeVariant="compact" aria-label="Floating-label input compact B reverse colors" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioFloatingTextArea"><span>Floating Text Area · STANDARD · A</span><StudioTextArea variant="floating-label" floatingLabelVariant="a" label="DESCRIPTION" sizeVariant="standard" rows={4} aria-label="Floating-label textarea standard A" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioFloatingTextAreaCompact"><span>Floating Text Area · COMPACT · B · REVERSE</span><StudioTextArea className="is-reverse-colors" variant="floating-label" floatingLabelVariant="b" label="DESCRIPTION" sizeVariant="compact" rows={4} aria-label="Floating-label textarea compact B reverse colors" /></div>
        <h4 className="vt-confirmed-representative-heading">DROPDOWNS</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDropdown"><span>Studio Dropdown · STANDARD</span><StudioDropdown sizeVariant="standard" ariaLabel="Studio dropdown standard specimen" defaultValue="balanced" options={dropdownOptions} /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioLegendMultiDropdown"><span>Legend Multi Dropdown · STANDARD</span><StudioLegendMultiDropdown label="VIDEOS" sizeVariant="standard" ariaLabel="Legend multi dropdown standard specimen" defaultValue={["videos"]} options={[{ value: "videos", label: "VIDEOS" }, { value: "shorts", label: "SHORTS" }, { value: "long", label: "LONG FORM" }, { value: "live", label: "LIVE" }]} /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitLeftDropdown"><span>Split Left Dropdown · STANDARD</span><StudioSplitLeftDropdown sizeVariant="standard" ariaLabel="Split left dropdown standard specimen" defaultValue="balanced" options={dropdownOptions} /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioVideoCatalogDropdown"><span>Video Catalog Dropdown · STANDARD · FILTER + SORT + STAT TAG COLUMN</span><StudioVideoCatalogDropdown label="Video catalog standard specimen" options={catalogVideos} defaultValue="lib-2" sizeVariant="standard" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioVideoCatalogDropdown" data-control-size="compact"><span>Video Catalog Dropdown · COMPACT · 1.75× CLOSED HEIGHT</span><StudioVideoCatalogDropdown label="Video catalog compact specimen" options={catalogVideos} defaultValue="lib-3" sizeVariant="compact" /></div>
        <h4 className="vt-confirmed-representative-heading">SELECTION CONTROLS</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSwitch"><span>Switch · STANDARD</span><StudioSwitch shape="rect" skin="solid" checked={compatSwitchValue} onClick={() => setCompatSwitchValue(value => !value)} sizeVariant="standard" aria-label="Switch standard specimen" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioRadio"><span>Radio · STANDARD</span><StudioRadio skin="solid" checked={compatRadioValue} onClick={() => setCompatRadioValue(value => !value)} sizeVariant="standard" aria-label="Radio standard specimen" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCheckbox"><span>Checkbox · STANDARD</span><StudioCheckbox shape="rect" skin="solid" checked={compatCheckValue} onClick={() => setCompatCheckValue(value => !value)} sizeVariant="standard" aria-label="Checkbox standard specimen" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioXCheckbox"><span>X Checkbox · STANDARD</span><StudioXCheckbox shape="rect" skin="solid" checked={compatXValue} onClick={() => setCompatXValue(value => !value)} sizeVariant="standard" aria-label="X checkbox standard specimen" /></div>
        <h4 className="vt-confirmed-representative-heading">TOGGLES</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioArrowToggle"><span>Arrow Toggle · STANDARD</span><StudioArrowToggle size="standard" value={arrowValue} options={options} onValueChange={setArrowValue} ariaLabel="Arrow toggle standard specimen" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioBarToggle"><span>Bar Toggle · STANDARD</span><StudioBarToggle size="standard" value={barValue} onValueChange={setBarValue} ariaLabel="Bar toggle standard representative" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioWordToggle"><span>Word Toggle · STANDARD</span><StudioWordToggle value={wordValue} onValueChange={setWordValue} aria-label="Word toggle standard representative" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioVerticalWordToggle"><span>Vertical Word Toggle · COMPACT</span><StudioVerticalWordToggle value={verticalWordValue} onValueChange={setVerticalWordValue} aria-label="Vertical word toggle representative" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSideToggle"><span>Side Toggle · STANDARD</span><StudioSideToggle size="standard" value={sideValue} options={["LOW", "MID", "HIGH"]} onValueChange={setSideValue} ariaLabel="Side toggle standard representative" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDoubleSideToggle"><span>Double Side Toggle · STANDARD</span><StudioDoubleSideToggle size="standard" variant="v1" left={{ value: doubleLeft, options: ["SOURCE", "INPUT", "ORIGIN"], onValueChange: setDoubleLeft, ariaLabel: "Double side toggle left representative" }} right={{ value: doubleRight, options: ["TARGET", "OUTPUT", "DESTINATION"], onValueChange: setDoubleRight, ariaLabel: "Double side toggle right representative" }} /></div>
        <h4 className="vt-confirmed-representative-heading">COUNTERS, STEPPERS & SLIDERS</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCounter"><span>Studio Counter · STANDARD</span><StudioCounter size="standard" value={counterValue} onValueChange={setCounterValue} min={0} max={100} ariaLabel="Studio counter standard specimen" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSideCounter"><span>Side Counter · STANDARD</span><StudioCounter layout="right" size="standard" value={sideCounterValue} onValueChange={setSideCounterValue} min={0} max={100} ariaLabel="Side counter standard representative" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioLeftCounter"><span>Left Counter · STANDARD</span><StudioCounter layout="left" size="standard" value={leftCounterRepValue} onValueChange={setLeftCounterRepValue} min={0} max={100} ariaLabel="Left counter standard representative" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioLeftWordCounter"><span>Left Word Counter · STANDARD</span><StudioLeftWordCounter size="standard" value={leftWordValue} onValueChange={setLeftWordValue} ariaLabel="Studio left word counter standard specimen" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSideTextCounter"><span>Side Text Counter · STANDARD</span><StudioSideTextCounter value={sideTextCounterValue} onValueChange={setSideTextCounterValue} size="standard" ariaLabel="Standard side text counter representative" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSideTextCounterIcon"><span>Side Text Counter + Icon Rail · STANDARD</span><StudioSideTextCounterIcon value={sideTextCounterIconValue} onValueChange={setSideTextCounterIconValue} icon={<Search aria-hidden="true" />} size="standard" ariaLabel="Standard side text counter icon representative" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDoubleSplitWordCounter"><span>Double-Split Word Counter · STANDARD</span><StudioDoubleSplitWordCounter size="standard" value={doubleWordCounterValue} onValueChange={setDoubleWordCounterValue} ariaLabel="Double-split word counter standard representative" /></div>
        <h4 className="vt-confirmed-representative-heading">DOUBLE SPLIT SIDE COUNTERS · ACTIONS LEFT / ACTIONS RIGHT</h4>
        {(["supreme", "standard", "compact", "mini", "micro"] as const).map(size => (
          <React.Fragment key={`double-split-counter-${size}`}>
            <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDoubleSplitSideTextCounter" data-control-size={size}>
              <span>Double Split Side Text Counter · {size.toUpperCase()} · ACTIONS LEFT / ACTIONS RIGHT</span>
              <div className="vt-confirmed-counter-pair">
                <StudioDoubleSplitSideTextCounter size={size} actionSide="left" value={sideTextCounterValue} onValueChange={setSideTextCounterValue} resetValue={42} ariaLabel={`${size} double split side text counter, actions left`} />
                <StudioDoubleSplitSideTextCounter size={size} actionSide="right" value={sideTextCounterValue} onValueChange={setSideTextCounterValue} resetValue={42} ariaLabel={`${size} double split side text counter, actions right`} />
              </div>
            </div>
            <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDoubleSplitSideCounter" data-control-size={size}>
              <span>Double Split Number Counter · {size.toUpperCase()} · ACTIONS LEFT / ACTIONS RIGHT</span>
              <div className="vt-confirmed-counter-pair">
                <StudioDoubleSplitSideCounter size={size} actionSide="left" value={counterValue} onValueChange={setCounterValue} resetValue={24} ariaLabel={`${size} double split number counter, actions left`} />
                <StudioDoubleSplitSideCounter size={size} actionSide="right" value={counterValue} onValueChange={setCounterValue} resetValue={24} ariaLabel={`${size} double split number counter, actions right`} />
              </div>
            </div>
            <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDoubleSplitBarToggle" data-control-size={size}>
              <span>Double Split Bar Toggle · {size.toUpperCase()} · ACTIONS LEFT / ACTIONS RIGHT</span>
              <div className="vt-confirmed-counter-pair">
                <StudioDoubleSplitBarToggle size={size} actionSide="left" value={barValue} onValueChange={setBarValue} ariaLabel={`${size} double split bar toggle, actions left`} />
                <StudioDoubleSplitBarToggle size={size} actionSide="right" value={barValue} onValueChange={setBarValue} ariaLabel={`${size} double split bar toggle, actions right`} />
              </div>
            </div>
          </React.Fragment>
        ))}
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDoubleSplitSlider"><span>Double Split Slider · STANDARD</span><StudioDoubleSplitSlider size="standard" value={sliderValue} onValueChange={setSliderValue} min={0} max={100} ariaLabel="Double split slider standard specimen" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioLeftWordSlider"><span>Left Word Slider · STANDARD</span><StudioSlider layout="left" size="standard" value={leftWordSliderValue} onValueChange={setLeftWordSliderValue} min={0} max={100} ariaLabel="Left word slider standard representative" /></div>
        <h4 className="vt-confirmed-representative-heading">BADGES & STATUS INDICATORS</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitLeftBadge"><span>Split Left Badge · STANDARD</span><StudioSplitLeftBadge icon={<Check aria-hidden="true" />} sizeVariant="standard">READY</StudioSplitLeftBadge></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitRightBadge"><span>Split Right Badge · STANDARD</span><StudioSplitRightBadge icon={<Settings2 aria-hidden="true" />} sizeVariant="standard">READY</StudioSplitRightBadge></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDoubleSplitBadge"><span>Double Split Badge · STANDARD</span><StudioDoubleSplitBadge leftIcon={<Check aria-hidden="true" />} rightIcon={<Sparkles aria-hidden="true" />} sizeVariant="standard">READY</StudioDoubleSplitBadge></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSpectrumTag"><span>Spectrum Tag · STANDARD REPRESENTATIVE</span><StudioSpectrumTag label="CREATOR" spectrumKey="CREATOR" selected={false} ariaLabel="Spectrum tag standard specimen" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCloseableBadge"><span>Closeable Badge · STANDARD REPRESENTATIVE</span><StudioCloseableBadge label="CREATOR" entering={false} /></div>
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
        <h4 className="vt-confirmed-representative-heading">LAYOUT PRIMITIVES</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioComponentGrid"><span>StudioComponentGrid · STANDARD</span><StudioComponentGrid cols={2} rows={2} size="standard" aria-label="Studio component grid specimen"><div data-vt-library-component="StudioComponentGridCell"><StudioComponentGridCell col={1} row={1}>GRID CELL · 1×1</StudioComponentGridCell></div><div data-vt-library-component="StudioComponentGridRow"><StudioComponentGridRow row={2}>GRID ROW · FULL WIDTH</StudioComponentGridRow></div></StudioComponentGrid></div>
        <h4 className="vt-confirmed-representative-heading">MODULES & COMPOSITIONS</h4>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioTagEditor"><span>Tag Editor · STANDARD REPRESENTATIVE</span><StudioTagEditor defaultValue={["CREATOR", "VIDEO"]} ariaLabel="Tag editor standard specimen" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioUploadFrame"><span>Upload Frame · STANDARD REPRESENTATIVE</span><StudioUploadFrame prompt="UPLOAD IMAGE OR VIDEO" aria-label="Upload frame standard specimen" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioInterModule"><span>InterModule · STANDARD REPRESENTATIVE</span><StudioInterModule className="vt-studio-inter-host--bleed" title="INTERMODULE" startIcon={<Home aria-hidden="true" />} sizeVariant="standard" defaultOpen><p className="vt-confirmed-intermodule-prompt">Production intermodule with its rails extending to the containing module's inner borders.</p></StudioInterModule></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioTwoLineInterModule"><span>Two-Line InterModule · STANDARD</span><StudioTwoLineInterModule title="CHANNEL SETTINGS" description="Identity and publishing preferences" startIcon={<Settings2 aria-hidden="true" />} sizeVariant="standard" defaultOpen><p>Two-line production intermodule specimen.</p></StudioTwoLineInterModule></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioTopSplitModule"><span>Top Split Module · STANDARD</span><StudioTopSplitModule title="MODULE HEADER" split="double" startIcon={<Home aria-hidden="true" />} endIcon={<Settings2 aria-hidden="true" />} sizeVariant="standard"><p>Production top-split module body.</p></StudioTopSplitModule></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCollapsingSplitModule"><span>Collapsing Split Module · STANDARD · OPEN</span><StudioCollapsingSplitModule title="COLLAPSING MODULE" split="double" startIcon={<Info aria-hidden="true" />} sizeVariant="standard" defaultOpen><p>Expanded body separated from its header by the required horizontal divider.</p><StudioInterModule title="INNER SECTION" sizeVariant="standard" defaultOpen><p>Inner section content.</p></StudioInterModule></StudioCollapsingSplitModule></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCollapsingSplitModule"><span>Collapsing Split Module · STANDARD · CLOSED</span><StudioCollapsingSplitModule title="COLLAPSING MODULE" split="double" startIcon={<Info aria-hidden="true" />} sizeVariant="standard" defaultOpen={false}><p>Collapsed body is hidden; shell keeps the bottom perimeter aligned with the header divider.</p></StudioCollapsingSplitModule></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCollapsingTwoLineModule"><span>Collapsing Two-Line Module · STANDARD</span><StudioCollapsingTwoLineModule title="CREATOR SETTINGS" description="Identity and publishing preferences" split="double" sizeVariant="standard" defaultOpen><p>Two-line collapsible module body.</p></StudioCollapsingTwoLineModule></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioSplitAccordion"><span>Split Accordion · STANDARD</span><StudioSplitAccordion sizeVariant="standard" accessibleLabel="Confirmed split accordion" items={[{accessibleLabel:"OVERVIEW",icon:<Home aria-hidden="true" />,content:<p>Overview section content.</p>},{accessibleLabel:"SETTINGS",icon:<Settings2 aria-hidden="true" />,content:<p>Settings section content.</p>},{accessibleLabel:"STATUS",icon:<Info aria-hidden="true" />,content:<p>Status section content.</p>}]} /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioPanelAccordion"><span>Panel Accordion · STANDARD</span><StudioPanelAccordion size="standard" items={[{label:"OVERVIEW",icon:<Home aria-hidden="true" />,content:<p>Overview panel content rendered by StudioPanelAccordion.</p>},{label:"SETTINGS",icon:<Settings2 aria-hidden="true" />,content:<p>Settings panel content rendered by StudioPanelAccordion.</p>},{label:"STATUS",icon:<Info aria-hidden="true" />,content:<p>Status panel content rendered by StudioPanelAccordion.</p>}]}/></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCalendarEventChip"><span>Calendar Event Chip · STANDARD</span><StudioCalendarEventChip label="PUBLISH VIDEO" kind="publish" status="READY" selected /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCalendarMultiDayBar"><span>Calendar Multi-Day Bar · TIMELINE / 20PX</span><StudioCalendarMultiDayBar label="CAMPAIGN WINDOW" kind="milestone" status="DAY 1–3" segment="start" channelWide /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCalendarThumbnailEventChip"><span>Calendar Thumbnail Event Chip · TIMELINE / 20PX</span><StudioCalendarThumbnailEventChip label="NEW VIDEO · CREATOR UPDATE" kind="publish" status="SCHEDULED" selected /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioCalendarMediaRail"><span>Calendar Media Rail · STANDARD REPRESENTATIVE</span><StudioCalendarMediaRail label="Campaign thumbnail and event" aspectRatio="16:9" split="double" leftLabel="MEDIA" rightLabel="PUBLISH" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioChatComposerDock"><span>Chat Composer Dock · STANDARD</span><StudioChatComposerDock status={<span>READY TO SEND</span>} chips={<StudioSpectrumTag label="PUBLIC CONTEXT" spectrumKey="public-context" />} field={<StudioTextInput sizeVariant="standard" value={composerValue} onChange={event => setComposerValue(event.target.value)} aria-label="Composer representative input" />} action={<StudioButton sizeVariant="standard">SEND</StudioButton>} layout="inline-actions" /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioPublishingCard"><span>Publishing Card · STANDARD</span><StudioPublishingCard sizeVariant="standard" title="A CREATOR UPDATE" description="A representative publishing workflow card." tags={["VIEWTUBE", "CREATOR UPDATE"]} /></div>
        <div className="vt-confirmed-variant is-full-row" data-vt-library-component="ResourceLibrarySplitButton"><span>Resource Library Split Button · STANDARD COMPOSITION</span><StudioSplitLeftButton type="button" sizeVariant="standard" icon={<Home aria-hidden="true" />} aria-label="Open resource guide"><span style={{display:"flex",flexDirection:"column",alignItems:"flex-start",minWidth:0}}><strong>YOUTUBE STRATEGY GUIDE</strong><small>ANALYTICS · DATA QUALITY · 8 MIN READ</small></span></StudioSplitLeftButton></div>
      </div>
    </Family>
  )
}




const ConfirmedPrimitiveGridOverview: React.FC = () => {
  const [counterValue, setCounterValue] = React.useState(24)
  const [sideCounterValue, setSideCounterValue] = React.useState(36)
  const [sliderValue, setSliderValue] = React.useState(58)
  const [buttonPressed, setButtonPressed] = React.useState(false)
  const [splitButtonPressed, setSplitButtonPressed] = React.useState(false)
  const [arrowValue, setArrowValue] = React.useState("ONE")
  const options = ["ONE", "TWO", "THREE"] as const
  return (
    <section className="vt-confirmed-primitive-grid-overview" data-vt-confirmed-primitive-grid="true" aria-labelledby="vt-confirmed-primitive-grid-title">
      <h2 id="vt-confirmed-primitive-grid-title">Primitive Grid · Live Production Components</h2>
      <p>Top-level quick reference: real production primitives across action, split, field, choice, counter, slider, and toggle designs. The complete standard representative inventory and detailed family variants follow below.</p>
      <StudioComponentGrid cols={1} rows={9} size="standard" aria-label="Confirmed Studio primitive grid">
        <StudioComponentGridCell col={1} row={1}>
          <div className="vt-confirmed-primitive-grid-cell" data-vt-library-component="StudioButton">
            <span>BUTTON</span>
            <StudioButton sizeVariant="standard" aria-label="Grid specimen button" onClick={() => setButtonPressed(value => !value)}>{buttonPressed ? "SELECTED" : "STUDIO BUTTON"}</StudioButton>
          </div>
        </StudioComponentGridCell>
        <StudioComponentGridCell col={1} row={4}>
          <div className="vt-confirmed-primitive-grid-cell" data-vt-library-component="StudioSplitLeftButton">
            <span>SPLIT BUTTON</span>
            <StudioSplitLeftButton sizeVariant="standard" icon={<Sparkles aria-hidden="true" />} aria-label="Grid specimen split button" onClick={() => setSplitButtonPressed(value => !value)}>{splitButtonPressed ? "SELECTED" : "SPLIT LEFT"}</StudioSplitLeftButton>
          </div>
        </StudioComponentGridCell>
        <StudioComponentGridCell col={1} row={7}>
          <div className="vt-confirmed-primitive-grid-cell" data-vt-library-component="StudioDropdown">
            <span>DROPDOWN</span>
            <StudioDropdown sizeVariant="standard" ariaLabel="Grid specimen dropdown" defaultValue="balanced" options={[{ value: "balanced", label: "BALANCED" }, { value: "focused", label: "FOCUSED" }, { value: "expanded", label: "EXPANDED" }]} />
          </div>
        </StudioComponentGridCell>
        <StudioComponentGridCell col={1} row={4}>
          <div className="vt-confirmed-primitive-grid-cell" data-vt-library-component="StudioTextInput">
            <span>TEXT INPUT</span>
            <StudioTextInput sizeVariant="standard" aria-label="Grid specimen text input" placeholder="TYPE HERE" />
          </div>
        </StudioComponentGridCell>
        <StudioComponentGridCell col={1} row={5}>
          <div className="vt-confirmed-primitive-grid-cell" data-vt-library-component="StudioTextArea">
            <span>TEXT AREA</span>
            <StudioTextArea sizeVariant="standard" rows={2} aria-label="Grid specimen text area" placeholder="TYPE HERE" />
          </div>
        </StudioComponentGridCell>
        <StudioComponentGridCell col={1} row={6}>
          <div className="vt-confirmed-primitive-grid-cell" data-vt-library-component="StudioCounter">
            <span>COUNTER</span>
            <StudioCounter size="standard" value={counterValue} onValueChange={setCounterValue} min={0} max={100} ariaLabel="Grid specimen counter" />
          </div>
        </StudioComponentGridCell>
        <StudioComponentGridCell col={1} row={7}>
          <div className="vt-confirmed-primitive-grid-cell" data-vt-library-component="StudioSideCounter">
            <span>SIDE COUNTER</span>
            <StudioCounter layout="right" value={sideCounterValue} onValueChange={setSideCounterValue} size="standard" min={0} max={100} ariaLabel="Grid specimen side counter" />
          </div>
        </StudioComponentGridCell>
        <StudioComponentGridCell col={1} row={8}>
          <div className="vt-confirmed-primitive-grid-cell" data-vt-library-component="StudioDoubleSplitSlider">
            <span>DOUBLE SPLIT SLIDER</span>
            <StudioDoubleSplitSlider size="standard" value={sliderValue} onValueChange={setSliderValue} min={0} max={100} ariaLabel="Grid specimen double split slider" />
          </div>
        </StudioComponentGridCell>
        <StudioComponentGridCell col={1} row={9}>
          <div className="vt-confirmed-primitive-grid-cell" data-vt-library-component="StudioArrowToggle">
            <span>ARROW TOGGLE</span>
            <StudioArrowToggle size="standard" value={arrowValue} options={options} onValueChange={setArrowValue} ariaLabel="Grid specimen arrow toggle" />
          </div>
        </StudioComponentGridCell>
      </StudioComponentGrid>
    </section>
  )
}

const App: React.FC = () => (
  <ConfirmedCatalogSizeProvider>
    <div className="vt-confirmed-catalog vt-confirmed-catalog--representatives" data-vt-representatives="true">
      <ConfirmedPrimitiveGridOverview />
      <ConfirmedDirectPrimitiveRows />
    </div>
  </ConfirmedCatalogSizeProvider>
)
createRoot(document.getElementById("root")!).render(<App />)
