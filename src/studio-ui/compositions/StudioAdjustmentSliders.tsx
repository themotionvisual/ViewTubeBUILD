import React from "react"
import { SlidersHorizontal } from "lucide-react"
import { StudioSlider, StudioSplitLeftBadge } from "../primitives/StudioControls"
import { StudioSegmentedButton } from "../primitives/StudioSegmentedControls"
export interface StudioAdjustmentSlidersProps { title?: string; values?: { exposure?: number; contrast?: number; saturation?: number }; onChange?: (values: { exposure: number; contrast: number; saturation: number }) => void; className?: string }
/** Three-channel adjustment panel using canonical double-split sliders. */
export function StudioAdjustmentSliders({ title = "ADJUSTMENTS", values, onChange, className }: StudioAdjustmentSlidersProps) {
 const [local, setLocal] = React.useState({ exposure: 50, contrast: 50, saturation: 50 })
 const current = { exposure: values?.exposure ?? local.exposure, contrast: values?.contrast ?? local.contrast, saturation: values?.saturation ?? local.saturation }
 const update = (key: keyof typeof local, value: number) => { const next = { ...current, [key]: value }; if (!values) setLocal(next); onChange?.(next) }
 const [mode, setMode] = React.useState("basic")
 return <section className={["vt-studio-adjustment-sliders", className].filter(Boolean).join(" ")} data-vt-library-component="StudioAdjustmentSliders">
  <header className="vt-studio-adjustment-sliders__head"><StudioSplitLeftBadge icon={<SlidersHorizontal size={14} />}>{title}</StudioSplitLeftBadge><StudioSegmentedButton sizeVariant="compact" ariaLabel="Adjustment mode" value={mode} onValueChange={setMode} options={[{ value: "basic", label: "BASIC" }, { value: "fine", label: "FINE" }]} /></header>
  {(["exposure", "contrast", "saturation"] as const).map(key => <div className="vt-studio-adjustment-sliders__row" key={key}><span className="vt-studio-adjustment-sliders__label">{key.toUpperCase()}</span><StudioSlider size="standard" layout="double" value={current[key]} onValueChange={value => update(key, value)} ariaLabel={key} /></div>)}
 </section>
}
StudioAdjustmentSliders.displayName = "StudioAdjustmentSliders"
