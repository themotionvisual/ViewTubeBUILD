import React from "react"
import type { StudioControlSize } from "../tokens"
import "../../styles/studio-control-entry.css"
import { StudioSpectrumTag, StudioSplitIconSection } from "./StudioControls"

export interface StudioResourceSplitButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  icon: React.ReactNode
  category: string
  title: string
  /** Read time, rendered as a spectrum badge on the right edge (e.g. "8–10 MIN"). */
  time?: string
  /** Difficulty level, rendered as a spectrum badge under the time badge. */
  level?: string
  completed?: boolean
  sizeVariant?: StudioControlSize
}

/**
 * Resource Library row primitive. The page supplies resource data and palette
 * pairs only; split geometry, typography, and all five size tiers are owned here.
 * The centre carries exactly two lines (category over title); time and level are
 * spectrum badges stacked on the right edge. Selection is the `is-active` class
 * plus aria-pressed.
 */
export const StudioResourceSplitButton = React.forwardRef<HTMLButtonElement, StudioResourceSplitButtonProps>(
  (
    {
      icon,
      category,
      title,
      time,
      level,
      completed = false,
      sizeVariant = "standard",
      className,
      type = "button",
      ...buttonProps
    },
    ref,
  ) => (
    <button
      {...buttonProps}
      ref={ref}
      type={type}
      data-vt-studio-button="true"
      data-vt-studio-control="true"
      data-vt-studio-split="left"
      data-vt-library-component="StudioResourceSplitButton"
      data-size={sizeVariant}
      className={["vt-studio-resource-split-button", className].filter(Boolean).join(" ")}
    >
      <span data-vt-studio-button-face>
        <StudioSplitIconSection side="start">{icon}</StudioSplitIconSection>
        <span data-vt-studio-split-label>
          <span className="vt-studio-resource-split-button__copy">
            <span className="vt-studio-resource-split-button__category">
              {category}
              {completed ? <StudioSpectrumTag label="COMPLETED" spectrumKey="completed" className="vt-resource-complete-tag" /> : null}
            </span>
            <span className="vt-studio-resource-split-button__title">{title}</span>
          </span>
          {time || level ? (
            <span className="vt-studio-resource-split-button__badges">
              {time ? <StudioSpectrumTag label={time} /> : null}
              {level ? <StudioSpectrumTag label={level} /> : null}
            </span>
          ) : null}
        </span>
      </span>
    </button>
  ),
)
StudioResourceSplitButton.displayName = "StudioResourceSplitButton"