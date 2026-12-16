import React from "react"
import { StudioCounter } from "../../studio-ui/primitives/StudioControls"
import { StudioArrowToggle, StudioBarToggle, StudioSideToggle } from "../../studio-ui/primitives/StudioValueToggles"

const OPTIONS = ["ONE", "TWO", "THREE"] as const

/** Shared chevron glyph, stroke and press-growth treatment across Studio action rails. */
export const StudioChevronStepperComposition: React.FC = () => {
  const [counter, setCounter] = React.useState(24)
  const [sideValue, setSideValue] = React.useState<string>(OPTIONS[0])
  const [arrowValue, setArrowValue] = React.useState<string>(OPTIONS[0])
  const [barValue, setBarValue] = React.useState(42)
  return (
    <section className="vt-confirmed-chevron-stepper-composition" data-vt-library-component="StudioChevronStepperComposition" data-vt-library-design="shared-chevron-stepper-family" aria-label="Shared Studio chevron stepper composition" style={{ display: "grid", gap: 12, minWidth: 0 }}>
      <small>SHARED CHEVRON STEPPER · 3.75 STROKE · PRESS GROWTH · INTERACTIVE</small>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: 12, minWidth: 0 }}>
        <div style={{ display: "grid", gap: 5, minWidth: 0 }}><small>STACKED COUNTER RAIL</small><StudioCounter layout="left" size="standard" value={counter} onValueChange={setCounter} min={0} max={100} ariaLabel="Chevron composition counter" /></div>
        <div style={{ display: "grid", gap: 5, minWidth: 0 }}><small>STACKED SIDE TOGGLE</small><StudioSideToggle size="standard" arrowSide="right" options={OPTIONS} value={sideValue} onValueChange={setSideValue} ariaLabel="Chevron composition side toggle" /></div>
        <div style={{ display: "grid", gap: 5, minWidth: 0 }}><small>FULL-HEIGHT ARROW TOGGLE</small><StudioArrowToggle size="standard" iconSide="double" options={OPTIONS} value={arrowValue} onValueChange={setArrowValue} ariaLabel="Chevron composition arrow toggle" /></div>
        <div style={{ display: "grid", gap: 5, minWidth: 0 }}><small>BAR TOGGLE</small><StudioBarToggle size="standard" value={barValue} onValueChange={setBarValue} barCount={8} ariaLabel="Chevron composition bar toggle" /></div>
      </div>
    </section>
  )
}
StudioChevronStepperComposition.displayName = "StudioChevronStepperComposition"
