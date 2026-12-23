import React from "react"
import { Activity } from "lucide-react"
import { StudioProgressBar } from "../primitives/StudioProgressBar"

export interface StudioMeterRowProps {
  label: React.ReactNode
  value: number
  detail?: React.ReactNode
  sizeVariant?: "supreme" | "standard" | "compact" | "mini" | "micro"
  className?: string
}

/** Meter row: LED-style lead, progress track and optional trailing detail. */
export function StudioMeterRow({ label, value, detail, sizeVariant = "standard", className }: StudioMeterRowProps) {
  return (
    <div className={["vt-studio-meter-row", className].filter(Boolean).join(" ")} data-size={sizeVariant}>
      <span className="vt-studio-meter-row__led" aria-hidden="true"><Activity size={14} /></span>
      <StudioProgressBar label={label} value={value} sizeVariant={sizeVariant} showValue />
      {detail != null ? <span className="vt-studio-meter-row__detail">{detail}</span> : null}
    </div>
  )
}
StudioMeterRow.displayName = "StudioMeterRow"
