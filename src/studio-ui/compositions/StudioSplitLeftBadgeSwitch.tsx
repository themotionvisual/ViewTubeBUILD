import React from "react"
import { StudioSplitLeftBadge, StudioSwitch } from "../primitives/StudioControls"

export interface StudioSplitLeftBadgeSwitchProps {
  label: string
  switchLabel?: string
  /** Optional glyph for the secondary-color leading rail. Defaults to a check mark. */
  icon?: React.ReactNode
  defaultChecked?: boolean
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  className?: string
}

const DefaultRailIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
)

/**
 * A split-left badge whose leading rail is secondary-color and whose text area is primary-color.
 * The compact switch lives inside the text area, to the right of the label, never in the rail.
 */
export const StudioSplitLeftBadgeSwitch: React.FC<StudioSplitLeftBadgeSwitchProps> = ({
  label,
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
  const handleClick = () => {
    if (disabled) return
    const next = !isChecked
    if (!isControlled) setLocalChecked(next)
    onCheckedChange?.(next)
  }

  return (
    <StudioSplitLeftBadge
      sizeVariant="standard"
      className={["vt-studio-split-left-badge-switch", className].filter(Boolean).join(" ")}
      role="group"
      aria-label={label}
      data-vt-studio-composition="StudioSplitLeftBadgeSwitch"
      data-vt-library-component="StudioSplitLeftBadgeSwitch"
      icon={icon ?? <DefaultRailIcon />}
    >
      <span className="vt-studio-split-left-badge-switch__content">
        <span className="vt-studio-split-left-badge-switch__label">{label}</span>
        <StudioSwitch
          sizeVariant="compact"
          shape="round"
          skin="color-swap"
          checked={isChecked}
          disabled={disabled}
          aria-label={switchLabel}
          className="vt-studio-split-left-badge-switch__switch"
          onClick={handleClick}
        />
      </span>
    </StudioSplitLeftBadge>
  )
}

StudioSplitLeftBadgeSwitch.displayName = "StudioSplitLeftBadgeSwitch"
