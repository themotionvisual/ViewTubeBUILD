import React from "react"
import { STUDIO_CONTROL_SIZE_BASE, type StudioControlSize } from "../tokens"
import { StudioSplitIconSection } from "./StudioControls"
import { packSegmentRows } from "./segmentedLayout"
import "../../styles/studio-segmented-controls.css"
import "../../styles/studio-segmented-controls-autofit.css"

export interface StudioSegmentedOption {
  value: string
  label: React.ReactNode
  icon?: React.ReactNode
  disabled?: boolean
}

interface SharedProps {
  options: StudioSegmentedOption[]
  ariaLabel: string
  sizeVariant?: StudioControlSize
  className?: string
  disabled?: boolean
}

export interface StudioSegmentedButtonProps extends SharedProps {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

export interface StudioSegmentedMultiSelectProps extends SharedProps {
  values?: string[]
  defaultValues?: string[]
  onValuesChange?: (values: string[]) => void
}

type Layout = "standard" | "split-left"
type Mode = "single" | "multiple"

const classes = (...parts: Array<string | undefined | false>) => parts.filter(Boolean).join(" ")
const sameRows = (a: number[][] | null, b: number[][]) =>
  a !== null && a.length === b.length && a.every((row, i) => row.length === b[i].length && row.every((v, j) => v === b[i][j]))

function SegmentedControl({
  options,
  ariaLabel,
  sizeVariant = "standard",
  className,
  disabled = false,
  layout,
  mode,
  value,
  values,
  defaultValue,
  defaultValues,
  onValueChange,
  onValuesChange,
}: SharedProps & {
  layout: Layout
  mode: Mode
  value?: string
  values?: string[]
  defaultValue?: string
  defaultValues?: string[]
  onValueChange?: (value: string) => void
  onValuesChange?: (values: string[]) => void
}) {
  const [internalValue, setInternalValue] = React.useState(value ?? defaultValue ?? "")
  const [internalValues, setInternalValues] = React.useState<string[]>(values ?? defaultValues ?? [])
  const [rows, setRows] = React.useState<number[][] | null>(null)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const measureRef = React.useRef<HTMLDivElement>(null)
  const isControlled = mode === "single" ? value !== undefined : values !== undefined
  const selectedValues = mode === "single"
    ? (isControlled ? (value ? [value] : []) : (internalValue ? [internalValue] : []))
    : (isControlled ? (values ?? []) : internalValues)
  const tier = STUDIO_CONTROL_SIZE_BASE[sizeVariant]

  const select = (optionValue: string) => {
    if (disabled || options.find(option => option.value === optionValue)?.disabled) return
    if (mode === "single") {
      setInternalValue(optionValue)
      onValueChange?.(optionValue)
      return
    }
    const next = selectedValues.includes(optionValue)
      ? selectedValues.filter(item => item !== optionValue)
      : [...selectedValues, optionValue]
    setInternalValues(next)
    onValuesChange?.(next)
  }

  // Measure each option's natural width (text + icon rail + padding) and pack into full-width rows.
  const recompute = React.useCallback(() => {
    const root = rootRef.current
    const measure = measureRef.current
    if (!root || !measure) return
    const widths = Array.from(measure.children).map(child => (child as HTMLElement).getBoundingClientRect().width)
    const stroke = parseFloat(getComputedStyle(root).getPropertyValue("--vt-segment-stroke")) || 0
    const next = packSegmentRows(widths, root.clientWidth, stroke)
    setRows(previous => (sameRows(previous, next) ? previous : next))
  }, [])

  React.useLayoutEffect(() => { recompute() })

  React.useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(recompute)
    observer?.observe(root)
    void document.fonts?.ready.then(recompute)
    return () => observer?.disconnect()
  }, [recompute])

  const renderContent = (option: StudioSegmentedOption) => (
    <>
      {layout === "split-left" ? (
        <StudioSplitIconSection side="start" className="vt-studio-segmented-control__rail">
          {option.icon ?? <span aria-hidden="true" />}
        </StudioSplitIconSection>
      ) : null}
      <span className="vt-studio-segmented-control__label">{option.label}</span>
    </>
  )

  const layoutRows = rows ?? [options.map((_, index) => index)]

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={ariaLabel}
      className={classes("vt-studio-segmented-control", className)}
      data-vt-studio-control="true"
      data-vt-library-component={layout === "split-left"
        ? mode === "single" ? "StudioSplitLeftSegmentedButton" : "StudioSplitLeftSegmentedMultiSelect"
        : mode === "single" ? "StudioSegmentedButton" : "StudioSegmentedMultiSelect"}
      data-vt-studio-segmented-layout={layout}
      data-vt-studio-segmented-mode={mode === "single" ? "single" : "multiple"}
      data-vt-studio-segmented-rows={layoutRows.length}
      data-size={sizeVariant}
      data-disabled={disabled ? "true" : undefined}
      style={{
        "--vt-segment-height": `${tier.height}px`,
        "--vt-segment-stroke": `${tier.stroke}px`,
        "--vt-segment-radius": `${tier.radius}px`,
        "--vt-segment-font-size": `${tier.fontSize}px`,
        "--vt-segment-text-stroke": `${tier.textStroke}px`,
        "--vt-segment-focus-outline": `${tier.secondaryFocusOutlineWidth}px`,
      } as React.CSSProperties}
    >
      <div ref={measureRef} className="vt-studio-segmented-control__measure" aria-hidden="true">
        {options.map(option => (
          <button key={option.value} type="button" tabIndex={-1} disabled className="vt-studio-segmented-control__option">
            {renderContent(option)}
          </button>
        ))}
      </div>
      {layoutRows.map((row, rowIndex) => (
        <div key={rowIndex} className="vt-studio-segmented-control__row" data-vt-studio-segmented-row={rowIndex} data-vt-studio-segmented-last={rowIndex === layoutRows.length - 1 ? "true" : undefined}>
          {row.map(optionIndex => {
            const option = options[optionIndex]
            const selected = selectedValues.includes(option.value)
            const optionDisabled = disabled || Boolean(option.disabled)
            return (
              <button
                key={option.value}
                type="button"
                role="button"
                aria-pressed={selected}
                aria-label={typeof option.label === "string" ? option.label : undefined}
                disabled={optionDisabled}
                onClick={() => select(option.value)}
                className="vt-studio-segmented-control__option"
                data-vt-studio-segmented-option={option.value}
                data-selected={selected ? "true" : "false"}
                data-disabled={optionDisabled ? "true" : "false"}
              >
                {renderContent(option)}
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}

export const StudioSegmentedButton: React.FC<StudioSegmentedButtonProps> = props => (
  <SegmentedControl {...props} layout="standard" mode="single" />
)
StudioSegmentedButton.displayName = "StudioSegmentedButton"

export const StudioSegmentedMultiSelect: React.FC<StudioSegmentedMultiSelectProps> = props => (
  <SegmentedControl {...props} layout="standard" mode="multiple" />
)
StudioSegmentedMultiSelect.displayName = "StudioSegmentedMultiSelect"

export const StudioSplitLeftSegmentedButton: React.FC<StudioSegmentedButtonProps> = props => (
  <SegmentedControl {...props} layout="split-left" mode="single" />
)
StudioSplitLeftSegmentedButton.displayName = "StudioSplitLeftSegmentedButton"

export const StudioSplitLeftSegmentedMultiSelect: React.FC<StudioSegmentedMultiSelectProps> = props => (
  <SegmentedControl {...props} layout="split-left" mode="multiple" />
)
StudioSplitLeftSegmentedMultiSelect.displayName = "StudioSplitLeftSegmentedMultiSelect"
