import React from "react"
import type { StudioControlSize } from "../tokens"
import { StudioSideToggle } from "./StudioValueToggles"
import { useStudioInteractionFocus, studioInteractionFocusShellProps } from "./useStudioInteractionFocus"
import "../../styles/studio-labeled-double-side-toggle.css"

export type StudioLabeledDoubleSideToggleSide = {
  options: readonly string[]
  value: string
  onValueChange: (value: string) => void
  ariaLabel?: string
  disabled?: boolean
}

export interface StudioLabeledDoubleSideToggleProps {
  /** Left half: side toggle with its chevron rail on the left. */
  left: StudioLabeledDoubleSideToggleSide
  /** Right half: side toggle with its chevron rail on the right. */
  right: StudioLabeledDoubleSideToggleSide
  /** Top line of the centre split, e.g. "SORT BY:". Secondary background, black text. */
  centerLabel?: string
  /** Bottom line of the centre split, e.g. ":VIDEOS". Shares the two-line module title type. */
  centerSecondaryLabel?: string
  size?: StudioControlSize
  ariaLabel?: string
  className?: string
}

/**
 * Double split side toggle with a labelled middle split: [left word toggle] | LABEL | [right word toggle].
 * Both halves use the primary fill; the centre cell takes the divider's place with a secondary fill and black text.
 */
export const StudioLabeledDoubleSideToggle: React.FC<StudioLabeledDoubleSideToggleProps> = ({
  left,
  right,
  centerLabel = "SORT BY:",
  centerSecondaryLabel = ":VIDEOS",
  size = "compact",
  ariaLabel = "Filter and sort",
  className,
}) => {
  const interactionFocus = useStudioInteractionFocus()
  return (
  <div
    className={["vt-studio-value-toggle", "vt-studio-value-toggle--double", "vt-studio-labeled-double-side-toggle", className].filter(Boolean).join(" ")}
    role="group"
    aria-label={ariaLabel}
    data-vt-studio-control="true"
    data-vt-studio-value-toggle="double"
    data-vt-library-component="StudioLabeledDoubleSideToggle"
    data-variant="v1"
    data-right-appearance="primary"
    data-size={size}
    {...studioInteractionFocusShellProps(interactionFocus)}
  >
    <div className="vt-studio-value-toggle__double-side">
      <StudioSideToggle {...left} size={size} arrowSide="left" className="vt-studio-value-toggle--nested" />
    </div>
    <span className="vt-studio-value-toggle__center-label vt-studio-labeled-double-side-toggle__label">
      <span className="vt-studio-labeled-double-side-toggle__label-line">{centerLabel}</span>
      {centerSecondaryLabel ? <span className="vt-studio-labeled-double-side-toggle__label-line" aria-hidden="true">{centerSecondaryLabel}</span> : null}
    </span>
    <div className="vt-studio-value-toggle__double-side">
      <StudioSideToggle {...right} size={size} arrowSide="right" className="vt-studio-value-toggle--nested" />
    </div>
  </div>
  )
}
StudioLabeledDoubleSideToggle.displayName = "StudioLabeledDoubleSideToggle"
