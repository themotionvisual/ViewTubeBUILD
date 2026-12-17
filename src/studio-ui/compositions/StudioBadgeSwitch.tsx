import React from "react"
import { Check } from "lucide-react"
import { StudioSwitch } from "../primitives/StudioControls"
import { studioInteractionFocusShellProps, useStudioInteractionFocus } from "../primitives/useStudioInteractionFocus"

export type StudioBadgeSwitchVariant = "split-left" | "split-left-two-line" | "single" | "two-line"

export interface StudioBadgeSwitchProps {
  variant?: StudioBadgeSwitchVariant
  label: string
  /** Second line of copy for the two-line variants. */
  secondaryLabel?: string
  switchLabel?: string
  /** Optional svg glyph for the leading rail (split-left variants only). Defaults to a check mark. */
  icon?: React.ReactNode
  defaultChecked?: boolean
  checked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  className?: string
}

/**
 * The one badge-with-switch design. Four variants: split-left, split-left two-line, single line and
 * two-line. The split rail takes its size, icon box and stroke from the single-source split icon
 * section sheet; the copy is centered on the whole badge; the switch is pinned to the right edge.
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
  const focus = useStudioInteractionFocus()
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

  return (
    <div
      className={["vt-studio-badge-switch", "vt-studio-shared-focus-shell", `is-${variant}`, hasRail && "has-rail", isTwoLine && "is-two-line", className].filter(Boolean).join(" ")}
      role="group"
      aria-label={label}
      data-vt-studio-control="true"
      data-size="standard"
      data-vt-studio-composition="StudioBadgeSwitch"
      data-vt-library-component="StudioBadgeSwitch"
      data-vt-badge-switch-variant={variant}
      {...studioInteractionFocusShellProps(focus)}
    >
      {hasRail ? (
        <span className="vt-studio-badge-switch__rail" data-vt-studio-split-rail="true" data-rail="start" aria-hidden="true">
          {icon ?? <Check aria-hidden="true" />}
        </span>
      ) : null}
      <span className="vt-studio-badge-switch__text">
        <span className="vt-studio-badge-switch__copy">
          <span className="vt-studio-badge-switch__line">{label}</span>
          {isTwoLine ? <span className="vt-studio-badge-switch__line vt-studio-badge-switch__line--secondary">{secondaryLabel}</span> : null}
        </span>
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
    </div>
  )
}
StudioBadgeSwitch.displayName = "StudioBadgeSwitch"
