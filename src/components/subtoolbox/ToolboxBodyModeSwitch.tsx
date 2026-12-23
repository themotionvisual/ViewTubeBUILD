import React from "react"
import { StudioSplitLeftSegmentedButton } from "../../studio-ui"

export interface ToolboxBodyModeOption {
  value: string
  label: string
  icon: React.ReactNode
}

export interface ToolboxBodyModeSwitchProps {
  value: string
  options: readonly [ToolboxBodyModeOption, ToolboxBodyModeOption]
  onValueChange: (value: string) => void
  ariaLabel: string
  className?: string
}

/**
 * Two-piece split-left segmented switch for the top of a toolbox body.
 * Replaces the word toggles that used to sit in toolbox headers.
 */
export const ToolboxBodyModeSwitch: React.FC<ToolboxBodyModeSwitchProps> = ({
  value,
  options,
  onValueChange,
  ariaLabel,
  className,
}) => (
  <div className={["w-full min-w-0 p-2 sm:p-3", className].filter(Boolean).join(" ")} data-vt-toolbox-body-mode-switch="true">
    <StudioSplitLeftSegmentedButton
      ariaLabel={ariaLabel}
      sizeVariant="standard"
      value={value}
      onValueChange={onValueChange}
      options={[...options]}
    />
  </div>
)

export default ToolboxBodyModeSwitch
