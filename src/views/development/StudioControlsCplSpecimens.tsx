import React from "react"
import { BookOpen, Calendar, Check, Clock, Eye, Plus, Settings2, Sparkles } from "lucide-react"
import {
  StudioButton,
  StudioCounter,
  StudioDropdown,
  StudioSideTextCounter,
  StudioSlider,
  StudioCheckbox,
  StudioCloseableBadge,
  StudioDoubleSplitButton,
  StudioDoubleSplitSlider,
  StudioNumberInput,
  StudioRadio,
  StudioSplitLeftButton,
  StudioSplitRightButton,
  StudioSquareIconButton,
  StudioSwitch,
  StudioWordToggle,
  StudioTextBox,
  StudioTextInput,
  StudioXCheckbox,
} from "../../studio-ui/primitives/StudioControls"
import { StudioLabeledDoubleSideToggle } from "../../studio-ui/primitives/StudioLabeledDoubleSideToggle"
import { StudioArrowToggle, StudioBarToggle, StudioDoubleSideToggle, StudioSideToggle } from "../../studio-ui/primitives/StudioValueToggles"
import { StudioBarToggleTooltip } from "../../studio-ui/primitives/StudioBarToggleTooltip"
import { StudioTagEditorBox } from "../../studio-ui/primitives/StudioTagEditorBox"
import { StudioSplitLeftSpectrumTag } from "../../studio-ui/primitives/StudioSplitLeftSpectrumTag"
import { StudioTextArea } from "../../studio-ui/primitives/StudioTextArea"
import { StudioCheckboxCard } from "../../studio-ui/primitives/StudioCheckboxCard"
import { StudioSplitLeftBadgeSwitch } from "../../studio-ui"
import { StudioResourceSplitButton } from "../../studio-ui/primitives/StudioResourceSplitButton"
import { StudioPublishingCard } from "../../studio-ui/compositions/StudioPublishingCard"
import { StudioTagInputEditor } from "../../studio-ui/primitives/StudioTagInputEditor"
import { StudioBetaButtonDesignModule } from "../../studio-ui/primitives/StudioBetaButtonDesignModule"
import { StudioSegmentedButton, StudioSegmentedMultiSelect, StudioSplitLeftSegmentedButton, StudioSplitLeftSegmentedMultiSelect } from "../../studio-ui/primitives/StudioSegmentedControls"
import { STUDIO_LAYOUT_BUILDER_ENTRIES } from "../../studio-ui/primitives/StudioLayoutBuilder"
import { StudioSplitSwitchRow } from "../../studio-ui/compositions/StudioSplitSwitchRow"
import { StudioMeterRow } from "../../studio-ui/compositions/StudioMeterRow"
import { StudioProgressBar } from "../../studio-ui/primitives/StudioProgressBar"
import { StudioCounterSideToggleDesign } from "../../components/studio-hub/StudioCounterSideToggleDesign"
import { StudioVideoCatalogDropdown } from "../../studio-ui/primitives/StudioVideoCatalogDropdown"

const BINARY_SKINS = [
  { skin: "solid", label: "SOLID" },
  { skin: "color-swap", label: "COLOR SWAP" },
  { skin: "black-indicator", label: "BLACK" },
  { skin: "white-indicator", label: "WHITE" },
] as const

export const StudioCplTextFieldsSpecimen: React.FC<{ module: "Text Inputs" | "Text Areas" | "Text Boxes" }> = ({ module }) => {
  if (module === "Text Inputs") return (
    <div className="grid min-w-0 gap-2" data-vt-cpl-live-family="text-inputs">
      <div data-vt-library-specimen="StudioTextInput" data-vt-library-component="StudioTextInput">
        <StudioTextInput sizeVariant="standard" aria-label="Text input specimen" placeholder="TYPE HERE" />
      </div>
      <div data-vt-library-specimen="StudioNumberInput" data-vt-library-component="StudioNumberInput">
        <StudioNumberInput sizeVariant="standard" defaultValue={12} aria-label="Number input specimen" />
      </div>
    </div>
  )
  if (module === "Text Areas") return (
    <div data-vt-library-specimen="StudioTextArea" data-vt-library-component="StudioTextArea" data-vt-cpl-live-family="text-areas">
      <StudioTextArea sizeVariant="standard" rows={2} aria-label="Text area specimen" placeholder="TYPE HERE" />
    </div>
  )
  return (
    <div data-vt-library-specimen="StudioTextBox" data-vt-library-component="StudioTextBox" data-vt-cpl-live-family="text-boxes">
      <StudioTextBox size="standard">TEXT BOX CONTENT</StudioTextBox>
    </div>
  )
}

export const StudioCplButtonsSpecimen: React.FC = () => (
  <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2" data-vt-cpl-live-family="buttons">
    <div data-vt-library-specimen="StudioButton" data-vt-library-component="StudioButton">
      <StudioButton sizeVariant="standard" type="button">BUTTON</StudioButton>
    </div>
    <div data-vt-library-specimen="StudioSplitLeftButton" data-vt-library-component="StudioSplitLeftButton">
      <StudioSplitLeftButton sizeVariant="standard" icon={<Sparkles aria-hidden="true" />}>SPLIT LEFT</StudioSplitLeftButton>
    </div>
    <div data-vt-library-specimen="StudioSplitRightButton" data-vt-library-component="StudioSplitRightButton">
      <StudioSplitRightButton sizeVariant="standard" icon={<Settings2 aria-hidden="true" />}>SPLIT RIGHT</StudioSplitRightButton>
    </div>
    <div data-vt-library-specimen="StudioDoubleSplitButton" data-vt-library-component="StudioDoubleSplitButton">
      <StudioDoubleSplitButton sizeVariant="standard" leftIcon={<Check aria-hidden="true" />} rightIcon={<Plus aria-hidden="true" />}>DOUBLE</StudioDoubleSplitButton>
    </div>
    <div data-vt-library-specimen="StudioSquareIconButton" data-vt-library-component="StudioSquareIconButton">
      <StudioSquareIconButton sizeVariant="standard" label="Settings" icon={<Settings2 aria-hidden="true" />} />
    </div>
    <div data-vt-library-specimen="StudioResourceSplitButton" data-vt-library-component="StudioResourceSplitButton">
      <StudioResourceSplitButton icon={<BookOpen aria-hidden="true" />} category="MILITARY HISTORY" title="THE GRAND ARMÉE" time="8–10 MIN" level="ADVANCED" />
    </div>
  </div>
)

export const StudioCplBinaryControlsSpecimen: React.FC = () => {
  const [checked, setChecked] = React.useState<Record<string, boolean>>({
    "rectangular-solid": true,
    "radio-solid": true,
    "check-solid": true,
    "xbox-solid": true,
  })

  const designs = [
    { id: "round", render: (skin: (typeof BINARY_SKINS)[number]["skin"], key: string) => (
      <div data-vt-library-specimen="StudioSwitch" data-vt-library-component="StudioSwitch"><StudioSwitch shape="round" skin={skin} checked={Boolean(checked[key])} sizeVariant="standard" aria-label={`Round switch ${skin}`} onClick={() => setChecked((current) => ({ ...current, [key]: !current[key] }))} /></div>
    ) },
    { id: "rectangular", render: (skin: (typeof BINARY_SKINS)[number]["skin"], key: string) => (
      <div data-vt-library-specimen="StudioSwitch" data-vt-library-component="StudioSwitch"><StudioSwitch shape="rect" skin={skin} checked={Boolean(checked[key])} sizeVariant="standard" aria-label={`Rectangular switch ${skin}`} onClick={() => setChecked((current) => ({ ...current, [key]: !current[key] }))} /></div>
    ) },
    { id: "radio", render: (skin: (typeof BINARY_SKINS)[number]["skin"], key: string) => (
      <div data-vt-library-specimen="StudioRadio" data-vt-library-component="StudioRadio"><StudioRadio skin={skin} checked={Boolean(checked[key])} sizeVariant="standard" aria-label={`Radio ${skin}`} onClick={() => setChecked((current) => ({ ...current, [key]: !current[key] }))} /></div>
    ) },
    { id: "check", render: (skin: (typeof BINARY_SKINS)[number]["skin"], key: string) => (
      <div data-vt-library-specimen="StudioCheckbox" data-vt-library-component="StudioCheckbox"><StudioCheckbox skin={skin} checked={Boolean(checked[key])} sizeVariant="standard" aria-label={`Checkmark checkbox ${skin}`} onClick={() => setChecked((current) => ({ ...current, [key]: !current[key] }))} /></div>
    ) },
    { id: "xbox", render: (skin: (typeof BINARY_SKINS)[number]["skin"], key: string) => (
      <div data-vt-library-specimen="StudioXCheckbox" data-vt-library-component="StudioXCheckbox"><StudioXCheckbox skin={skin} checked={Boolean(checked[key])} sizeVariant="standard" aria-label={`X checkbox ${skin}`} onClick={() => setChecked((current) => ({ ...current, [key]: !current[key] }))} /></div>
    ) },
  ] as const

  return (
    <div className="space-y-3" data-vt-cpl-live-family="binary-controls" data-vt-cpl-binary-module="44px-binary-controls">
      <h4 className="text-[9px] font-black uppercase">44PX STUDIOSWITCH · 44PX STUDIORADIO · 44PX STUDIOCHECKBOX · 44PX STUDIOXCHECKBOX</h4>
      <p className="text-[8px] font-black uppercase tracking-wide">ROUND • RECTANGULAR • RADIO • CHECK • XBOX</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {BINARY_SKINS.map((skin) => (
          <div key={skin.skin} className="flex min-w-0 flex-col items-center gap-2" data-vt-cpl-binary-variant={skin.skin}>
            <span className="text-center text-[8px] font-black uppercase">{skin.label}</span>
            {designs.map((design) => {
              const key = `${design.id}-${skin.skin}`
              return <div key={key} data-vt-cpl-binary-design={design.id} className={`flex h-11 ${design.id === "round" || design.id === "rectangular" ? "w-[76px]" : "w-11"} items-center justify-center`}>{design.render(skin.skin, key)}</div>
            })}
          </div>
        ))}
      </div>
      <p className="text-[8px] font-semibold leading-relaxed text-black/60">All twenty specimens use the production 44px Standard size bracket. Variant labels appear once above their four columns; the five design types are listed once above the matrix.</p>
    </div>
  )
}

export const StudioCplCheckboxCardSpecimen: React.FC = () => (
  <div data-vt-library-specimen="StudioCheckboxCard" data-vt-library-component="StudioCheckboxCard" className="grid gap-2">
    <StudioCheckboxCard label="Check traffic sources" />
    <StudioCheckboxCard label="Compare CTR by source, not only channel-wide" defaultChecked />
  </div>
)

const FORMAT_OPTIONS = ["ALL VIDEOS", "SHORTS ONLY", "LONG FORM ONLY"] as const
const SORT_OPTIONS = ["DATE", "VIEWS", "LENGTH", "TITLE"] as const

export const StudioCplLabeledToggleSpecimen: React.FC = () => {
  const [format, setFormat] = React.useState<string>(FORMAT_OPTIONS[0])
  const [sort, setSort] = React.useState<string>(SORT_OPTIONS[0])
  return (
    <div data-vt-library-specimen="StudioLabeledDoubleSideToggle" data-vt-library-component="StudioLabeledDoubleSideToggle">
      <StudioLabeledDoubleSideToggle
        size="standard"
        centerLabel="SORT BY:"
        left={{ options: FORMAT_OPTIONS, value: format, onValueChange: setFormat, ariaLabel: "Format" }}
        right={{ options: SORT_OPTIONS, value: sort, onValueChange: setSort, ariaLabel: "Sort" }}
      />
    </div>
  )
}

export const StudioCplBarToggleTooltipSpecimen: React.FC = () => (
  <div data-vt-library-specimen="StudioBarToggleTooltip" data-vt-library-component="StudioBarToggleTooltip" className="flex flex-wrap gap-4">
    <div className="relative mt-12 h-11 w-24"><StudioBarToggleTooltip value={63} className="is-specimen" /></div>
    <div className="relative mt-12 h-11 w-24"><StudioBarToggleTooltip value={0} empty className="is-specimen" /></div>
  </div>
)

export const StudioCplTagEditorBoxSpecimen: React.FC = () => {
  const [tags, setTags] = React.useState<string[]>(["CREATOR", "VIDEO"])
  const [draft, setDraft] = React.useState("")
  const add = () => {
    const next = draft.trim().toUpperCase()
    if (next && !tags.includes(next)) setTags((current) => [...current, next])
    setDraft("")
  }
  return (
    <div data-vt-library-specimen="StudioTagEditorBox" data-vt-library-component="StudioTagEditorBox">
      <StudioTagEditorBox sizeVariant="standard" role="group" aria-label="Tag editor box specimen">
        {tags.map((tag) => (
          <StudioCloseableBadge key={tag} sizeVariant="compact" label={tag} entering={false} onClose={() => setTags((current) => current.filter((item) => item !== tag))} />
        ))}
        <StudioTextInput
          sizeVariant="standard"
          value={draft}
          placeholder="ADD A TAG"
          aria-label="New tag"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault()
              add()
            }
          }}
        />
        <StudioSquareIconButton
          sizeVariant="standard"
          label="Add tag"
          icon={<Plus aria-hidden="true" />}
          disabled={!draft.trim()}
          onClick={add}
        />
      </StudioTagEditorBox>
    </div>
  )
}

const LAYOUT_ENTRIES = new Map<string, (typeof STUDIO_LAYOUT_BUILDER_ENTRIES)[number]>(STUDIO_LAYOUT_BUILDER_ENTRIES.map((entry) => [entry.id, entry] as const))

export const StudioCplLayoutEntrySpecimen: React.FC<{ entryId: string }> = ({ entryId }) => {
  const entry = LAYOUT_ENTRIES.get(entryId)
  if (!entry) return null
  return (
    <div data-vt-cpl-live-preview={entryId} className="min-w-0">
      {entry.render("standard")}
    </div>
  )
}

export const StudioCplPublishingCardSpecimen: React.FC = () => (
  <div data-vt-library-specimen="StudioPublishingCard" data-vt-library-component="StudioPublishingCard" className="max-w-full">
    <StudioPublishingCard title="A new video" description="A short production-backed publishing card specimen." />
  </div>
)

export const StudioCplTagInputEditorSpecimen: React.FC = () => (
  <div data-vt-library-specimen="StudioTagInputEditor" data-vt-library-component="StudioTagInputEditor">
    <StudioTagInputEditor defaultValue={["CREATOR", "HISTORY"]} ariaLabel="Tag input editor specimen" />
  </div>
)

export const StudioCplSegmentedControlsSpecimen: React.FC = () => {
  const [value, setValue] = React.useState("all")
  const [values, setValues] = React.useState<string[]>(["all"])
  const [splitValue, setSplitValue] = React.useState("all")
  const [splitValues, setSplitValues] = React.useState<string[]>(["all"])
  const options = [
    { value: "all", label: "ALL" },
    { value: "shorts", label: "SHORTS" },
    { value: "long", label: "LONG FORM" },
  ]
  return (
    <div className="space-y-3" data-vt-library-specimen="StudioSegmentedButton">
      <div className="grid gap-3 lg:grid-cols-2">
        <div data-vt-library-component="StudioSegmentedButton">
          <p className="mb-1 text-[8px] font-black uppercase">Segmented Button</p>
          <StudioSegmentedButton sizeVariant="standard" ariaLabel="Segmented button specimen" value={value} onValueChange={setValue} options={options} />
        </div>
        <div data-vt-library-component="StudioSegmentedMultiSelect">
          <p className="mb-1 text-[8px] font-black uppercase">Segmented Multi-Select</p>
          <StudioSegmentedMultiSelect sizeVariant="standard" ariaLabel="Segmented multi-select specimen" values={values} onValuesChange={setValues} options={options} />
        </div>
        <div data-vt-library-component="StudioSplitLeftSegmentedButton">
          <p className="mb-1 text-[8px] font-black uppercase">Split-Left Segmented Button</p>
          <StudioSplitLeftSegmentedButton sizeVariant="standard" ariaLabel="Split-left segmented button specimen" value={splitValue} onValueChange={setSplitValue} options={options} />
        </div>
        <div data-vt-library-component="StudioSplitLeftSegmentedMultiSelect">
          <p className="mb-1 text-[8px] font-black uppercase">Split-Left Segmented Multi-Select</p>
          <StudioSplitLeftSegmentedMultiSelect sizeVariant="standard" ariaLabel="Split-left segmented multi-select specimen" values={splitValues} onValuesChange={setSplitValues} options={options} />
        </div>
      </div>
    </div>
  )
}

export const StudioCplBadgeSwitchSpecimen: React.FC = () => (
  <div data-vt-library-specimen="StudioSplitLeftBadgeSwitch" data-vt-library-component="StudioSplitLeftBadgeSwitch">
    <StudioSplitLeftBadgeSwitch label="FEATURED" variant="split-left" defaultChecked />
  </div>
)

export const StudioCplBetaButtonSpecimen: React.FC = () => (
  <div data-vt-library-specimen="StudioBetaButtonDesignModule" data-vt-library-component="StudioBetaButtonDesignModule">
    <StudioBetaButtonDesignModule />
  </div>
)

export const StudioCplWordTogglesSpecimen: React.FC = () => {
  const [wordToggle, setWordToggle] = React.useState(false)
  const [arrow, setArrow] = React.useState("ASC")
  const [side, setSide] = React.useState("LEFT")
  const [left, setLeft] = React.useState("IN")
  const [right, setRight] = React.useState("OUT")
  const [bar, setBar] = React.useState(2)
  return (
    <div className="space-y-3" data-vt-library-specimen="StudioValueToggles">
      <div data-vt-library-component="StudioWordToggle" className="border border-black p-2">
        <p className="mb-1 text-[8px] font-black uppercase">Word Toggle</p>
        <StudioWordToggle value={wordToggle} onValueChange={setWordToggle} words={["OFF", "ON"]} size="44" skin="solid" />
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <div data-vt-library-component="StudioArrowToggle">
          <StudioArrowToggle options={["ASC", "DESC"]} value={arrow} onValueChange={setArrow} ariaLabel="Sort direction" />
        </div>
        <div data-vt-library-component="StudioSideToggle">
          <StudioSideToggle options={["LEFT", "RIGHT"]} value={side} onValueChange={setSide} ariaLabel="Side selection" />
        </div>
        <div data-vt-library-component="StudioDoubleSideToggle">
          <StudioDoubleSideToggle
            left={{ options: ["IN", "OUT"], value: left, onValueChange: setLeft, ariaLabel: "Input direction" }}
            right={{ options: ["ON", "OFF"], value: right, onValueChange: setRight, ariaLabel: "Output direction" }}
          />
        </div>
        <div data-vt-library-component="StudioBarToggle">
          <StudioBarToggle value={bar} onValueChange={setBar} ariaLabel="Bar level" barCount={5} />
        </div>
      </div>
    </div>
  )
}

export const StudioCplCountersSpecimen: React.FC = () => {
  const [count, setCount] = React.useState(12)
  const [sideCount, setSideCount] = React.useState("24")
  return (
    <div className="grid gap-2 md:grid-cols-2" data-vt-library-specimen="StudioCounter" data-vt-library-component="StudioCounter">
      <StudioCounter value={count} onValueChange={setCount} min={0} max={99} ariaLabel="Quantity" />
      <div data-vt-library-component="StudioSideTextCounter">
        <StudioSideTextCounter value={sideCount} onValueChange={setSideCount} min={0} max={99} ariaLabel="Side quantity" />
      </div>
    </div>
  )
}

export const StudioCplSlidersSpecimen: React.FC = () => {
  const [value, setValue] = React.useState(68)
  return (
    <div className="space-y-3" data-vt-library-specimen="StudioSlider" data-vt-library-component="StudioSlider">
      <StudioSlider value={value} onValueChange={setValue} min={0} max={100} resetValue={50} ariaLabel="Preview slider" />
      <div data-vt-library-component="StudioDoubleSplitSlider">
        <StudioDoubleSplitSlider value={value} onValueChange={setValue} min={0} max={100} layout="double" ariaLabel="Double split slider" />
      </div>
    </div>
  )
}

export const StudioCplDropdownsSpecimen: React.FC = () => {
  const [selection, setSelection] = React.useState("recent")
  return (
    <div className="grid gap-2 md:grid-cols-2" data-vt-library-specimen="StudioDropdown" data-vt-library-component="StudioDropdown">
      <StudioDropdown
        value={selection}
        onChange={setSelection}
        ariaLabel="Sort videos"
        options={[
          { value: "recent", label: "MOST RECENT" },
          { value: "popular", label: "MOST POPULAR" },
          { value: "oldest", label: "OLDEST" },
        ]}
      />
      <div data-vt-library-component="StudioVideoCatalogDropdown">
        <StudioVideoCatalogDropdown
          label="VIDEO CATALOG"
          defaultValue="video-01"
          sizeVariant="standard"
          options={[
            { id: "video-01", title: "THE NAPOLEONIC CAMPAIGN — AN OVERVIEW", duration: "12:48", metadata: "PUBLISHED", viewCount: "12.4K", publishedAt: "2026-12-01", format: "long" },
            { id: "video-02", title: "THE ART OF THE GRAND ARMÉE", duration: "08:16", metadata: "DRAFT", viewCount: "4.8K", publishedAt: "2026-11-21", format: "short" },
            { id: "video-03", title: "MAPS AND MOVEMENTS", duration: "18:32", metadata: "PUBLISHED", viewCount: "21.1K", publishedAt: "2026-10-18", format: "long" },
          ]}
        />
      </div>
    </div>
  )
}

export const StudioCplSplitSwitchRowSpecimen: React.FC = () => (
  <div data-vt-library-specimen="StudioSplitSwitchRow" data-vt-library-component="StudioSplitSwitchRow">
    <StudioSplitSwitchRow label="ENABLE AUTOMATIC MODE" defaultChecked />
  </div>
)

export const StudioCplCounterSideToggleDesignSpecimen: React.FC = () => (
  <div data-vt-library-specimen="StudioCounterSideToggleDesign" data-vt-library-component="StudioCounterSideToggleDesign">
    <StudioCounterSideToggleDesign />
  </div>
)

export const StudioCplMeterRowSpecimen: React.FC = () => (
  <div data-vt-library-specimen="StudioMeterRow" data-vt-library-component="StudioMeterRow">
    <StudioMeterRow label="ASSET HEALTH" value={68} detail="68% HEALTH" sizeVariant="standard" />
  </div>
)

export const StudioCplProgressBarSpecimen: React.FC = () => (
  <div data-vt-library-specimen="StudioProgressBar" data-vt-library-component="StudioProgressBar">
    <StudioProgressBar label="UPLOAD" value={68} sizeVariant="standard" />
  </div>
)

export const StudioCplSpectrumTagSpecimen: React.FC = () => (
  <div data-vt-library-specimen="StudioSplitLeftSpectrumTag" data-vt-library-component="StudioSplitLeftSpectrumTag" className="flex flex-wrap items-center gap-2">
    <StudioSplitLeftSpectrumTag size="16px" icon={<Eye />} label="1.2K" spectrumKey="views" ariaLabel="1.2K views" />
    <StudioSplitLeftSpectrumTag size="16px" icon={<Clock />} label="1:30" spectrumKey="length" ariaLabel="Length 1:30" />
    <StudioSplitLeftSpectrumTag size="16px" icon={<Calendar />} label="12/4/26" spectrumKey="date" ariaLabel="Published 12/4/26" />
  </div>
)
