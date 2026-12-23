import React from "react"
import { STUDIO_CONTROL_SIZE_BASE, type StudioControlSize } from "../tokens"
import "../../styles/studio-segmented-controls.css"

export interface StudioSegmentedIconOption {
  value: string
  label: string
  icon: React.ReactNode
  disabled?: boolean
}
export interface StudioSegmentedIconButtonGroupProps {
  /** Exactly five icon-only options; labels are accessible names, never rendered as text. */
  options: [StudioSegmentedIconOption, StudioSegmentedIconOption, StudioSegmentedIconOption, StudioSegmentedIconOption, StudioSegmentedIconOption]
  ariaLabel: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  sizeVariant?: StudioControlSize
  disabled?: boolean
  className?: string
}

export const StudioSegmentedIconButtonGroup: React.FC<StudioSegmentedIconButtonGroupProps> = ({
  options, ariaLabel, value, defaultValue, onValueChange, sizeVariant = "standard", disabled = false, className,
}) => {
  const [internalValue, setInternalValue] = React.useState(defaultValue ?? options[0]?.value ?? "")
  const selectedValue = value ?? internalValue
  const tier = STUDIO_CONTROL_SIZE_BASE[sizeVariant]
  const select = (next: string) => {
    if (disabled || options.find(option => option.value === next)?.disabled) return
    if (value === undefined) setInternalValue(next)
    onValueChange?.(next)
  }
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={["vt-studio-segmented-icon-group", className].filter(Boolean).join(" ")}
      data-vt-studio-control="true"
      data-vt-studio-segmented-icon-group="true"
      data-width="content"
      data-size={sizeVariant}
      style={{
        "--vt-segment-height": `${tier.height}px`,
        "--vt-segment-stroke": `${tier.stroke}px`,
        "--vt-segment-radius": `${tier.radius}px`,
        "--vt-segment-icon-size": `${tier.iconSize}px`,
        width: "calc(5 * var(--vt-segment-height) + 2 * var(--vt-segment-stroke))",
        maxWidth: "100%",
        flex: "0 0 auto",
        alignSelf: "flex-start",
      } as React.CSSProperties}
    >
      {options.map(option => {
        const selected = option.value === selectedValue
        const optionDisabled = disabled || Boolean(option.disabled)
        return (
          <button
            key={option.value}
            type="button"
            className="vt-studio-segmented-icon-group__option"
            aria-label={option.label}
            aria-pressed={selected}
            disabled={optionDisabled}
            data-vt-studio-segmented-icon-option={option.value}
            data-selected={selected ? "true" : "false"}
            onClick={() => select(option.value)}
          >
            <span className="vt-studio-segmented-icon-group__glyph" aria-hidden="true">{option.icon}</span>
          </button>
        )
      })}
    </div>
  )
}
StudioSegmentedIconButtonGroup.displayName = "StudioSegmentedIconButtonGroup"
