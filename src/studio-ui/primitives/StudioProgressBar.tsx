import React from "react"
import { Activity } from "lucide-react"
import { StudioSplitIconSection } from "./StudioControls"
import type { StudioControlSize } from "../tokens"
export interface StudioProgressBarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> { value: number; min?: number; max?: number; label?: React.ReactNode; showValue?: boolean; sizeVariant?: StudioControlSize; tone?: "primary" | "secondary" }
/** PROVISIONAL: progress display composed from the canonical split icon section and a simple track. */
export function StudioProgressBar({ value, min = 0, max = 100, label, showValue = true, sizeVariant = "standard", tone = "primary", className, ...props }: StudioProgressBarProps) {
 const valid = Number.isFinite(min) && Number.isFinite(max) && max > min
 const safe = valid && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min
 const percent = valid ? ((safe - min) / (max - min)) * 100 : 0
 return <div {...props} className={["vt-studio-progress-bar", className].filter(Boolean).join(" ")} data-vt-studio-control="true" data-vt-library-component="StudioProgressBar" data-size={sizeVariant} data-tone={tone} role="progressbar" aria-valuemin={min} aria-valuemax={max} aria-valuenow={safe} aria-label={typeof label === "string" ? label : "Progress"}>
  {label != null ? <span className="vt-studio-progress-bar__label" data-vt-studio-width="content">{label}</span> : null}
  <StudioSplitIconSection side="start" className="vt-studio-progress-bar__lead"><Activity size={14} aria-hidden="true" /></StudioSplitIconSection>
  <span className="vt-studio-progress-bar__track"><span className="vt-studio-progress-bar__fill" style={{ width: percent + "%" }} /></span>
  {showValue ? <span className="vt-studio-progress-bar__value" data-vt-studio-width="content">{Math.round(percent)}%</span> : null}
 </div>
}
StudioProgressBar.displayName = "StudioProgressBar"
