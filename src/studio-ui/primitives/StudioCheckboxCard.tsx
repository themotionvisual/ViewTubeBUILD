import React from "react"
import { StudioXCheckbox } from "./StudioControls"
import "../../styles/studio-control-entry.css"
import "../../styles/studio-checkbox-card.css"

export type StudioCheckboxCardProps = Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "children"> & {
  /** Visible label; rendered in the interactive-checklist task-row type style (uppercase, weight 1000). */
  label: React.ReactNode
  /** Plain-text accessible name for the checkbox. Defaults to `label` when it is a string. */
  ariaLabel?: string
  /** Controlled state. When omitted the card owns its checked state. */
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
}

/**
 * Checkbox card: a standard (44px) box holding a compact (28px) StudioXCheckbox and an uppercase label.
 * The interior fill is the primary pair colour at 10% when off and 25% when checked.
 */
export function StudioCheckboxCard({
  label,
  ariaLabel,
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled,
  className,
  ...props
}: StudioCheckboxCardProps) {
  const [local, setLocal] = React.useState(defaultChecked)
  const isChecked = checked ?? local

  const toggle = () => {
    if (disabled) return
    const next = !isChecked
    if (checked === undefined) setLocal(next)
    onCheckedChange?.(next)
  }

  const onCardClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("a")) return
    toggle()
  }

  return (
    <div
      {...props}
      className={["vt-studio-checkbox-card", className].filter(Boolean).join(" ")}
      data-vt-studio-control-kind="checkbox-card"
      data-vt-library-component="StudioCheckboxCard"
      data-size="standard"
      data-checked={isChecked ? "true" : "false"}
      data-disabled={disabled ? "true" : "false"}
      onClick={onCardClick}
    >
      <StudioXCheckbox
        checked={isChecked}
        sizeVariant="compact"
        disabled={disabled}
        aria-label={ariaLabel ?? (typeof label === "string" ? label : "Toggle item")}
        onClick={(event) => {
          event.stopPropagation()
          toggle()
        }}
      />
      <span className="vt-studio-checkbox-card__label">{label}</span>
    </div>
  )
}

StudioCheckboxCard.displayName = "StudioCheckboxCard"
