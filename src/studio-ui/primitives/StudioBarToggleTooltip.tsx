import React from "react"
import "../../styles/studio-bar-toggle-tooltip.css"

export type StudioBarToggleTooltipProps = {
  /** Numeric value shown in the bubble. */
  value: number
  /** Trailing unit, default percent. */
  suffix?: string
  /** Use the variant that sits just above an empty track (no filled cell yet). */
  empty?: boolean
  className?: string
  /** Optional inline positioning/style tokens for layout-specific placement. */
  style?: React.CSSProperties
}

/**
 * Standalone speech-bubble tooltip used by the bar toggle: secondary fill, black text, centred spout.
 * Rendered double the previous size. Position it inside a `position: relative` anchor (a bar cell or the track).
 */
export const StudioBarToggleTooltip: React.FC<StudioBarToggleTooltipProps> = ({ value, suffix = "%", empty = false, className, style }) => (
  <span
    className={["vt-studio-value-toggle__bar-tooltip", "vt-studio-bar-tooltip", empty ? "vt-studio-value-toggle__bar-tooltip--empty" : "", className ?? ""].filter(Boolean).join(" ")}
    data-vt-studio-bar-tooltip="true"
    data-vt-library-component="StudioBarToggleTooltip"
    aria-hidden="true"
    style={style}
  >
    {Math.round(value)}{suffix}
  </span>
)
StudioBarToggleTooltip.displayName = "StudioBarToggleTooltip"
