import React from "react"
import { Plus, Wrench } from "lucide-react"
import { StudioTextInput } from "../primitives/StudioTextInput"
import { StudioComponentGrid, StudioComponentGridCell } from "../primitives/StudioComponentGrid"
import { StudioSegmentedButton } from "../primitives/StudioSegmentedControls"
import { StudioSplitLeftButton } from "../primitives/StudioControls"
export interface StudioSubToolboxMakerProps { title?: string; items?: string[]; onCreate?: (title: string, items: string[]) => void; className?: string }
/** 4×3 toolbox composition for naming and selecting a set of confirmed tools. */
export function StudioSubToolboxMaker({ title = "NEW SUB-TOOLBOX", items = ["BUTTON", "BADGE", "COUNTER", "SLIDER", "DROPDOWN", "TEXT INPUT", "TOGGLE", "CHECKBOX", "ICON", "UPLOAD", "PROGRESS", "GRID"], onCreate, className }: StudioSubToolboxMakerProps) {
 const [name, setName] = React.useState(title)
 const [selected, setSelected] = React.useState("all")
 const [chosen, setChosen] = React.useState<string[]>([])
 const options = items.slice(0, 12)
 const visibleOptions = selected === "chosen" ? options.filter(item => chosen.includes(item)) : options
 return <section className={["vt-studio-subtoolbox-maker", className].filter(Boolean).join(" ")} data-vt-library-component="StudioSubToolboxMaker">
  <StudioTextInput sizeVariant="standard" value={name} onChange={event => setName(event.currentTarget.value)} aria-label="Sub-toolbox title" />
  <StudioSegmentedButton sizeVariant="compact" ariaLabel="Tool filter" value={selected} onValueChange={setSelected} options={[{ value: "all", label: "ALL" }, { value: "chosen", label: "CHOSEN" }]} />
  <StudioComponentGrid cols={4} rows={3} size="standard" aria-label="Sub-toolbox tool picker">
   {visibleOptions.map(item => <StudioComponentGridCell key={item}><button type="button" className="vt-studio-subtoolbox-maker__item" data-selected={chosen.includes(item) ? "true" : "false"} onClick={() => setChosen(current => current.includes(item) ? current.filter(x => x !== item) : [...current, item])}>{item}</button></StudioComponentGridCell>)}
  </StudioComponentGrid>
  <StudioSplitLeftButton sizeVariant="standard" icon={<Plus size={16} />} onClick={() => onCreate?.(name, chosen.length ? chosen : options)}><Wrench size={14} /> CREATE SUB-TOOLBOX</StudioSplitLeftButton>
 </section>
}
StudioSubToolboxMaker.displayName = "StudioSubToolboxMaker"
