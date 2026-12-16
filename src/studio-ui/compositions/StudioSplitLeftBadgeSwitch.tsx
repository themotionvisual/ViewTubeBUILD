import React from "react"
import { StudioSwitch } from "../primitives/StudioControls"

export type StudioBadgeSwitchVariant = "split-left" | "split-left-two-line" | "single" | "two-line"

export interface StudioBadgeSwitchProps {
  variant?: StudioBadgeSwitchVariant
  label: string
  /** Second line of copy for the two-line variants. */
  secondaryLabel?: string
  switchLabel?: string
  /** Optional glyph for the secondary-color leading rail (split-left variants only). */
  icon?: React.ReactNode
  defaultChecked?: boolean
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  className?: string
}

export type StudioSplitLeftBadgeSwitchProps = Omit<StudioBadgeSwitchProps, "variant">

const COMPONENT_NAMES: Record<StudioBadgeSwitchVariant, string> = {
  "split-left": "StudioSplitLeftBadgeSwitch",
  "split-left-two-line": "StudioSplitLeftTwoLineBadgeSwitch",
  single: "StudioBadgeSwitch",
  "two-line": "StudioTwoLineBadgeSwitch",
}

const DefaultRailIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
)

/**
 * Badge with a compact round switch. Text is centered across the whole text area and is never
 * moved by the switch; the switch is pinned to the right edge of the text area.
 */
export const StudioBadgeSwitch: React.FC<StudioBadgeSwitchProps> = ({
  variant = "split-left",
  label,
  secondaryLabel,
  switchLabel = label,
  icon,
  defaultChecked = false,
  checked,
  onCheckedChange,
  disabled = false,
  className,
}) => {
  const [localChecked, setLocalChecked] = React.useState(defaultChecked)
  const isControlled = checked !== undefined
  const isChecked = isControlled ? checked : localChecked
  const hasRail = variant === "split-left" || variant === "split-left-two-line"
  const isTwoLine = variant === "split-left-two-line" || variant === "two-line"
  const handleClick = () => {
    if (disabled) return
    const next = !isChecked
    if (!isControlled) setLocalChecked(next)
    onCheckedChange?.(next)
  }
  const name = COMPONENT_NAMES[variant]

  return (
    <div
      className={["vt-studio-badge-switch", `is-${variant}`, hasRail && "has-rail", isTwoLine && "is-two-line", className].filter(Boolean).join(" ")}
      role="group"
      aria-label={label}
      data-vt-studio-composition={name}
      data-vt-library-component={name}
      data-vt-badge-switch-variant={variant}
    >
      {hasRail ? (
        <span className="vt-studio-badge-switch__rail" aria-hidden="true">
          {icon ?? <DefaultRailIcon />}
        </span>
      ) : null}
      <span className="vt-studio-badge-switch__text">
        <span className="vt-studio-badge-switch__copy">
          <span className="vt-studio-badge-switch__line">{label}</span>
          {isTwoLine ? <span className="vt-studio-badge-switch__line vt-studio-badge-switch__line--secondary">{secondaryLabel}</span> : null}
        </span>
        <StudioSwitch
          sizeVariant="compact"
          shape="round"
          skin="solid"
          checked={isChecked}
          disabled={disabled}
          aria-label={switchLabel}
          className="vt-studio-badge-switch__switch"
          onClick={handleClick}
        />
      </span>
    </div>
  )
}
StudioBadgeSwitch.displayName = "StudioBadgeSwitch"

/** Design 1: split-left rail + single line. */
export const StudioSplitLeftBadgeSwitch: React.FC<StudioSplitLeftBadgeSwitchProps> = (props) => (
  <StudioBadgeSwitch {...props} variant="split-left" />
)
StudioSplitLeftBadgeSwitch.displayName = "StudioSplitLeftBadgeSwitch"

/** Design 2: split-left rail + two lines. */
export const StudioSplitLeftTwoLineBadgeSwitch: React.FC<StudioSplitLeftBadgeSwitchProps> = (props) => (
  <StudioBadgeSwitch {...props} variant="split-left-two-line" />
)
StudioSplitLeftTwoLineBadgeSwitch.displayName = "StudioSplitLeftTwoLineBadgeSwitch"

/** Design 3: plain single line, no rail. */
export const StudioSingleLineBadgeSwitch: React.FC<StudioSplitLeftBadgeSwitchProps> = (props) => (
  <StudioBadgeSwitch {...props} variant="single" />
)
StudioSingleLineBadgeSwitch.displayName = "StudioSingleLineBadgeSwitch"

/** Design 4: plain two lines, no rail. */
export const StudioTwoLineBadgeSwitch: React.FC<StudioSplitLeftBadgeSwitchProps> = (props) => (
  <StudioBadgeSwitch {...props} variant="two-line" />
)
StudioTwoLineBadgeSwitch.displayName = "StudioTwoLineBadgeSwitch"
