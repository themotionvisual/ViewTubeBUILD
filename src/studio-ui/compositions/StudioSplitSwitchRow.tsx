import React from "react"
import { StudioSplitShell, StudioSwitch } from "../primitives/StudioControls"
import type { StudioControlSize } from "../tokens"

export interface StudioSplitSwitchRowProps {
  label: React.ReactNode
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  side?: "start" | "end"
  sizeVariant?: StudioControlSize
  disabled?: boolean
  className?: string
}

/** Split row whose rail embeds the canonical rectangular StudioSwitch primitive. */
export function StudioSplitSwitchRow({
  label,
  checked,
  defaultChecked = false,
  onCheckedChange,
  side = "end",
  sizeVariant = "standard",
  disabled = false,
  className,
}: StudioSplitSwitchRowProps) {
  const [internal, setInternal] = React.useState(defaultChecked)
  const controlled = checked !== undefined
  const active = controlled ? checked : internal
  const toggle = () => {
    if (disabled) return
    const next = !active
    if (!controlled) setInternal(next)
    onCheckedChange?.(next)
  }

  const rail = (
    <StudioSwitch
      shape="rect"
      skin="solid"
      sizeVariant={sizeVariant}
      checked={active}
      disabled={disabled}
      aria-label={typeof label === "string" ? label : "Toggle setting"}
      onClick={toggle}
      className="vt-studio-split-switch-row__primitive"
    />
  )

  return (
    <div
      className={["vt-studio-split-switch-row", className].filter(Boolean).join(" ")}
      data-checked={active ? "true" : "false"}
      data-disabled={disabled ? "true" : "false"}
    >
      <StudioSplitShell
        layout={side === "start" ? "left" : "right"}
        sizeVariant={sizeVariant}
        faceOnly
        leftRailContent={side === "start" ? rail : undefined}
        rightRailContent={side === "end" ? rail : undefined}
      >
        <span className="vt-studio-split-switch-row__label">{label}</span>
      </StudioSplitShell>
    </div>
  )
}
StudioSplitSwitchRow.displayName = "StudioSplitSwitchRow"
