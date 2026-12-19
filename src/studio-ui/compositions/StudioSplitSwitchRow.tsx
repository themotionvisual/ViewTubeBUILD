import React from "react"
import { Check } from "lucide-react"
import { StudioButton, StudioSplitShell } from "../primitives/StudioControls"
import type { StudioControlSize } from "../tokens"
export interface StudioSplitSwitchRowProps { label: React.ReactNode; checked?: boolean; defaultChecked?: boolean; onCheckedChange?: (checked: boolean) => void; side?: "start" | "end"; sizeVariant?: StudioControlSize; disabled?: boolean; className?: string }
/** Split button row with a rectangular switch housed in either canonical rail. */
export function StudioSplitSwitchRow({ label, checked, defaultChecked = false, onCheckedChange, side = "end", sizeVariant = "standard", disabled = false, className }: StudioSplitSwitchRowProps) {
 const [internal, setInternal] = React.useState(defaultChecked)
 const controlled = checked !== undefined
 const active = controlled ? checked : internal
 const toggle = () => { if (disabled) return; const next = !active; if (!controlled) setInternal(next); onCheckedChange?.(next) }
 const rail = <span className="vt-studio-split-switch-row__switch" data-checked={active ? "true" : "false"} aria-hidden="true"><span className="vt-studio-split-switch-row__thumb">{active ? <Check size={12} strokeWidth={3} /> : null}</span></span>
 return <StudioButton faceLayout="split" sizeVariant={sizeVariant} disabled={disabled} aria-label={typeof label === "string" ? label : "Toggle setting"} aria-pressed={active} className={["vt-studio-split-switch-row", className].filter(Boolean).join(" ")} onClick={toggle}>
  <StudioSplitShell layout={side === "start" ? "left" : "right"} sizeVariant={sizeVariant} faceOnly leftRailContent={side === "start" ? rail : undefined} rightRailContent={side === "end" ? rail : undefined}><span className="vt-studio-split-switch-row__label">{label}</span></StudioSplitShell>
 </StudioButton>
}
StudioSplitSwitchRow.displayName = "StudioSplitSwitchRow"
