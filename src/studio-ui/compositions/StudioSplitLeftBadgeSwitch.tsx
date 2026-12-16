import React from "react"
import { StudioSplitLeftBadge, StudioSwitch } from "../primitives/StudioControls"

export interface StudioSplitLeftBadgeSwitchProps {
  label: string
  switchLabel?: string
  defaultChecked?: boolean
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  className?: string
}

/** A secondary-color split-left badge with its compact switch housed in the leading rail. */
export const StudioSplitLeftBadgeSwitch: React.FC<StudioSplitLeftBadgeSwitchProps> = ({
  label,
  switchLabel = label,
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
      icon={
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
      }
    >
      <span className="vt-studio-split-left-badge-switch__label">{label}</span>
    </StudioSplitLeftBadge>
  )
}

StudioSplitLeftBadgeSwitch.displayName = "StudioSplitLeftBadgeSwitch"
