import React from "react"
import { Settings2 } from "lucide-react"
import { StudioCollapsingSplitModule, StudioCounter } from "../primitives/StudioControls"
import { StudioSegmentedButton } from "../primitives/StudioSegmentedControls"
import { StudioSplitSwitchRow } from "./StudioSplitSwitchRow"

export interface StudioSettingsPanelProps {
  title: React.ReactNode
  defaultOpen?: boolean
  defaultEnabled?: boolean
  className?: string
}

/** Reusable collapsible settings composition built from confirmed Studio controls. */
export function StudioSettingsPanel({ title, defaultOpen = true, defaultEnabled = true, className }: StudioSettingsPanelProps) {
  const [enabled, setEnabled] = React.useState(defaultEnabled)
  const [level, setLevel] = React.useState(3)
  const [quality, setQuality] = React.useState("balanced")
  return (
    <StudioCollapsingSplitModule title={title} split="double" startIcon={<Settings2 size={16} />} sizeVariant="standard" defaultOpen={defaultOpen} className={["vt-studio-settings-panel", className].filter(Boolean).join(" ")}>
      <div className="vt-studio-settings-panel__body">
        <StudioSplitSwitchRow label="ENABLE AUTOMATION" checked={enabled} onCheckedChange={setEnabled} sizeVariant="standard" />
        <div className="vt-studio-settings-panel__row">
          <span className="vt-studio-settings-panel__label">INTENSITY</span>
          <StudioCounter size="standard" layout="double" value={level} onValueChange={setLevel} min={0} max={10} ariaLabel="Settings intensity" />
        </div>
        <div className="vt-studio-settings-panel__quality">
          <span className="vt-studio-settings-panel__label">QUALITY</span>
          <StudioSegmentedButton sizeVariant="standard" ariaLabel="Settings quality" value={quality} onValueChange={setQuality} options={[
            { value: "fast", label: "FAST" },
            { value: "balanced", label: "BALANCED" },
            { value: "best", label: "BEST" },
          ]} />
        </div>
      </div>
    </StudioCollapsingSplitModule>
  )
}
StudioSettingsPanel.displayName = "StudioSettingsPanel"
