import React from "react"
import type { StudioControlSize } from "../tokens"
import { StudioSlider } from "./StudioControls"
import { StudioTextInput } from "./StudioTextInput"
import "../../styles/studio-slider-input.css"

export interface StudioSliderInputBounds {
  min: number
  max: number
  step: number
}

const decimalsOf = (value: number) => (String(value).split(".")[1] ?? "").length

/** Parse, snap to the min-anchored step grid, and clamp typed values. */
export function resolveStudioSliderInputValue(raw: string, bounds: StudioSliderInputBounds): number | null {
  const text = raw.trim().replace(",", ".")
  if (!text || text === "-" || text === "." || text === "-.") return null
  const parsed = Number(text)
  if (!Number.isFinite(parsed) || !Number.isFinite(bounds.min) || !Number.isFinite(bounds.max) || bounds.min > bounds.max) return null
  const step = Number.isFinite(bounds.step) && bounds.step > 0 ? bounds.step : 1
  const precision = Math.min(12, Math.max(decimalsOf(step), decimalsOf(bounds.min)))
  const snapped = bounds.min + Math.round((parsed - bounds.min) / step) * step
  return Math.min(bounds.max, Math.max(bounds.min, Number(snapped.toFixed(precision))))
}

export interface StudioSliderInputProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  value: number
  onValueChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  resetValue?: number
  size?: StudioControlSize
  disabled?: boolean
  ariaLabel?: string
}

/**
 * Unified Studio slider + exact numeric editor. The slider owns the reset-left
 * and divided up/down-chevron rails; the fixed-width field edits the same value.
 */
export const StudioSliderInput: React.FC<StudioSliderInputProps> = ({
  value, onValueChange, min = 0, max = 100, step = 1, resetValue,
  size = "standard", disabled = false, ariaLabel = "Value", className, ...props
}) => {
  const safeStep = Number.isFinite(step) && step > 0 ? step : 1
  const bounds = React.useMemo(() => ({ min, max, step: safeStep }), [min, max, safeStep])
  const precision = Math.min(12, Math.max(decimalsOf(safeStep), decimalsOf(min)))
  const current = Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min
  const display = String(Number(current.toFixed(precision)))
  const [draft, setDraft] = React.useState<string | null>(null)
  const discardDraftOnBlurRef = React.useRef(false)

  const commit = (raw: string) => {
    const next = resolveStudioSliderInputValue(raw, bounds)
    setDraft(null)
    if (next !== null && next !== current) onValueChange(next)
  }
  const nudge = (direction: -1 | 1) => {
    const draftValue = draft === null ? null : resolveStudioSliderInputValue(draft, bounds)
    const baseValue = draftValue ?? current
    commit(String(baseValue + direction * safeStep))
  }

  return (
    <div
      {...props}
      className={["vt-studio-slider-input", className].filter(Boolean).join(" ")}
      data-size={size}
      data-vt-studio-slider-input="true"
      data-vt-library-component="StudioSliderInput"
    >
      <StudioSlider
        layout="double"
        leftControls="reset"
        rightControls="counter"
        size={size}
        value={current}
        onValueChange={(next) => { setDraft(null); onValueChange(next) }}
        min={min}
        max={max}
        step={safeStep}
        resetValue={resetValue}
        disabled={disabled}
        ariaLabel={ariaLabel}
      />
      <StudioTextInput
        className="vt-studio-slider-input__field"
        sizeVariant={size}
        inputMode="decimal"
        autoComplete="off"
        spellCheck={false}
        aria-label={`${ariaLabel} value`}
        disabled={disabled}
        value={draft ?? display}
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => { if (/^-?\d*[.,]?\d*$/.test(event.target.value)) setDraft(event.target.value) }}
        onBlur={(event) => {
          if (discardDraftOnBlurRef.current) {
            discardDraftOnBlurRef.current = false
            setDraft(null)
            return
          }
          commit(event.currentTarget.value)
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") { event.preventDefault(); commit(event.currentTarget.value) }
          else if (event.key === "Escape") { event.preventDefault(); discardDraftOnBlurRef.current = true; setDraft(null); event.currentTarget.blur() }
          else if (event.key === "ArrowUp") { event.preventDefault(); nudge(1) }
          else if (event.key === "ArrowDown") { event.preventDefault(); nudge(-1) }
        }}
      />
    </div>
  )
}
StudioSliderInput.displayName = "StudioSliderInput"
