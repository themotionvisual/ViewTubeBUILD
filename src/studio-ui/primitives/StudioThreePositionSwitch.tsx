import React from "react"
import type { StudioControlSize } from "../tokens"
import "../../styles/studio-three-position-switch.css"

export type StudioThreePosition = 0 | 1 | 2
export type StudioThreePositionSwitchSkin = "solid" | "color-swap" | "black-indicator" | "white-indicator"

export interface StudioThreePositionSwitchProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value" | "defaultValue" | "onChange"> {
  value?: StudioThreePosition
  defaultValue?: StudioThreePosition
  onValueChange?: (value: StudioThreePosition) => void
  skin?: StudioThreePositionSwitchSkin
  sizeVariant?: StudioControlSize
}

/** Extended rounded switch with three equally spaced, discrete handle positions. */
export const StudioThreePositionSwitch = React.forwardRef<HTMLButtonElement, StudioThreePositionSwitchProps>(
  ({ value, defaultValue = 0, onValueChange, skin = "solid", sizeVariant = "standard", className, onClick, onKeyDown, type = "button", ...props }, ref) => {
    const [localValue, setLocalValue] = React.useState<StudioThreePosition>(defaultValue)
    const current = value ?? localValue
    const position = current === 0 ? "left" : current === 1 ? "middle" : "right"
    const update = (next: StudioThreePosition) => {
      if (value === undefined) setLocalValue(next)
      if (next !== current) onValueChange?.(next)
    }
    const step = (direction: -1 | 1) => update(Math.max(0, Math.min(2, current + direction)) as StudioThreePosition)
    return (
      <button
        ref={ref}
        type={type}
        {...props}
        role="slider"
        aria-valuemin={0}
        aria-valuemax={2}
        aria-valuenow={current}
        aria-valuetext={position === "middle" ? "Middle" : position === "left" ? "Left" : "Right"}
        data-vt-studio-control="true"
        data-vt-studio-three-position-switch="true"
        data-size={sizeVariant}
        data-skin={skin}
        data-position={position}
        className={["vt-studio-three-position-switch", `is-${skin}`, className].filter(Boolean).join(" ")}
        onClick={event => {
          onClick?.(event)
          if (!event.defaultPrevented) update(((current + 1) % 3) as StudioThreePosition)
        }}
        onKeyDown={event => {
          onKeyDown?.(event)
          if (event.defaultPrevented) return
          if (event.key === "ArrowLeft" || event.key === "ArrowDown") { event.preventDefault(); step(-1) }
          else if (event.key === "ArrowRight" || event.key === "ArrowUp") { event.preventDefault(); step(1) }
          else if (event.key === "Home") { event.preventDefault(); update(0) }
          else if (event.key === "End") { event.preventDefault(); update(2) }
        }}
      >
        {[0, 1, 2].map((slot) => (
          <span key={slot} data-vt-switch-slot={slot} className="vt-studio-three-position-switch__slot">
            {current === slot ? <span className="vt-studio-three-position-switch__handle" aria-hidden="true" /> : null}
          </span>
        ))}
      </button>
    )
  },
)
StudioThreePositionSwitch.displayName = "StudioThreePositionSwitch"
