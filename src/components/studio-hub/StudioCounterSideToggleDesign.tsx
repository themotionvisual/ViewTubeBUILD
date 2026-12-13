import React from "react"
import { StudioCounter } from "../../studio-ui/primitives/StudioControls"
import { StudioSideToggle } from "../../studio-ui/primitives/StudioValueToggles"
import { useStudioInteractionFocus, studioInteractionFocusShellProps } from "../../studio-ui/primitives/useStudioInteractionFocus"

/**
 * A Double Side Toggle composition with a numeric split-left counter on the
 * left and the canonical right-rail Side Toggle on the right.
 * Each half keeps its production control behavior; the shared outer shell
 * supplies the Double Side Toggle border, divider, and primary right face.
 */
export const StudioCounterSideToggleDesign: React.FC = () => {
  const [counterValue, setCounterValue] = React.useState(12)
  const [toggleValue, setToggleValue] = React.useState("AUTO")
  const interactionFocus = useStudioInteractionFocus()

  return (
    <div
      className="vt-studio-value-toggle vt-studio-value-toggle--double"
      data-vt-studio-control="true"
      data-vt-studio-value-toggle="counter-side"
      data-variant="v1"
      data-right-appearance="primary"
      data-size="standard"
      data-vt-library-design="StudioCounterSideToggle"
      role="group"
      aria-label="Split-left counter and side toggle"
      {...studioInteractionFocusShellProps(interactionFocus)}
      style={{ width: "100%", minWidth: 0, maxWidth: "none" }}
    >
      <div className="vt-studio-value-toggle__double-side" data-vt-design-side="left">
        <StudioCounter
          layout="left"
          size="standard"
          value={counterValue}
          onValueChange={setCounterValue}
          min={0}
          max={100}
          ariaLabel="Counter value"
        />
      </div>
      <span className="vt-studio-value-toggle__divider" aria-hidden="true" />
      <div className="vt-studio-value-toggle__double-side" data-vt-design-side="right">
        <StudioSideToggle
          size="standard"
          arrowSide="right"
          value={toggleValue}
          options={["AUTO", "MANUAL", "OFF"]}
          onValueChange={setToggleValue}
          ariaLabel="Counter + side toggle value"
        />
      </div>
    </div>
  )
}

export default StudioCounterSideToggleDesign
