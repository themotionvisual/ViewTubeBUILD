import React from "react"
import { StudioSplitLeftBadge, StudioSwitch } from "../primitives/StudioControls"
import type { StudioControlSkin } from "../primitives/StudioControls"

export interface StudioSplitLeftBadgeSwitchProps {
  label: string
  switchLabel?: string
  defaultChecked?: boolean
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  className?: string
}

/** Standard split-left text badge paired with a compact round color-swap switch. */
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
  const skin: StudioControlSkin = "color-swap"

  return (
    <div
      className={["vt-studio-split-left-badge-switch", className].filter(Boolean).join(" ")}
      data-vt-studio-composition="StudioSplitLeftBadgeSwitch"
      data-vt-library-component="StudioSplitLeftBadgeSwitch"
      role="group"
      aria-label={label}
      style={{ display: "inline-flex", alignItems: "center", gap: 8, minWidth: 0 }}
    >
      <StudioSplitLeftBadge sizeVariant="standard">{label}</StudioSplitLeftBadge>
      <StudioSwitch
        sizeVariant="compact"
        shape="round"
        skin={skin}
        checked={isChecked}
        disabled={disabled}
        aria-label={switchLabel}
        onClick={handleClick}
      />
    </div>
  )
}

StudioSplitLeftBadgeSwitch.displayName = "StudioSplitLeftBadgeSwitch"
