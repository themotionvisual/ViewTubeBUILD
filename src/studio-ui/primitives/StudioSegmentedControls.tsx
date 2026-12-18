import React from "react"
import { STUDIO_CONTROL_SIZE_BASE, type StudioControlSize } from "../tokens"
import { StudioSplitIconSection } from "./StudioControls"
import "../../styles/studio-segmented-controls.css"

export interface StudioSegmentedOption {
  value: string
  label: React.ReactNode
  /** Visible text used for ordering when label is a custom React element. */
  labelText?: string
  icon?: React.ReactNode
  disabled?: boolean
}

interface SharedProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  options: StudioSegmentedOption[]
  ariaLabel: string
  sizeVariant?: StudioControlSize
  /** Sorts options longest-label-first so natural wrapping prioritizes long labels. Defaults to true. */
  autoArrange?: boolean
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

const getVisibleLabelText = (node: React.ReactNode): string => {
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(getVisibleLabelText).join(" ")
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return getVisibleLabelText(node.props.children)
  return ""
}

export const arrangeStudioSegmentedOptions = (
  options: StudioSegmentedOption[],
  autoArrange = true,
): StudioSegmentedOption[] => autoArrange
  ? options
      .map((option, index) => ({ option, index, text: option.labelText ?? getVisibleLabelText(option.label) }))
      .sort((a, b) => b.text.length - a.text.length || a.index - b.index)
      .map(({ option }) => option)
  : options

function SegmentedControl({
  options,
  ariaLabel,
  sizeVariant = "standard",
  className,
  style,
  autoArrange = true,
  disabled = false,
  layout,
  mode,
  value,
  values,
  defaultValue,
  defaultValues,
  onValueChange,
  onValuesChange,
  ...rootProps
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
  const isControlled = mode === "single" ? value !== undefined : values !== undefined
  const selectedValues = mode === "single"
    ? (isControlled ? (value ? [value] : []) : (internalValue ? [internalValue] : []))
    : (isControlled ? (values ?? []) : internalValues)
  const tier = STUDIO_CONTROL_SIZE_BASE[sizeVariant]
  const arrangedOptions = React.useMemo(
    () => arrangeStudioSegmentedOptions(options, autoArrange),
    [options, autoArrange],
  )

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

  return (
    <div
      {...rootProps}
      role="group"
      aria-label={ariaLabel}
      className={classes("vt-studio-segmented-control", className)}
      data-vt-studio-control="true"
      data-vt-library-component={layout === "split-left"
        ? mode === "single" ? "StudioSplitLeftSegmentedButton" : "StudioSplitLeftSegmentedMultiSelect"
        : mode === "single" ? "StudioSegmentedButton" : "StudioSegmentedMultiSelect"}
      data-vt-studio-segmented-layout={layout}
      data-vt-studio-segmented-mode={mode === "single" ? "single" : "multiple"}
      data-vt-studio-segmented-auto-arrange={autoArrange ? "longest-first" : "provided"}
      data-size={sizeVariant}
      data-disabled={disabled ? "true" : undefined}
      style={{
        ...style,
        /* Mirror the selected tier onto canonical Studio tokens so nested split rails
           and shared primitives inherit the same geometry as the segmented face. */
        "--vt-studio-control-height": `${tier.height}px`,
        "--vt-studio-control-stroke": `${tier.stroke}px`,
        "--vt-studio-control-radius": `${tier.radius}px`,
        "--vt-studio-control-font-size": `${tier.fontSize}px`,
        "--vt-studio-control-text-stroke": `${tier.textStroke}px`,
        "--vt-studio-control-line-height": "1",
        "--vt-segment-height": `${tier.height}px`,
        "--vt-segment-stroke": `${tier.stroke}px`,
        "--vt-segment-radius": `${tier.radius}px`,
        "--vt-segment-font-size": `${tier.fontSize}px`,
        "--vt-segment-text-stroke": `${tier.textStroke}px`,
        "--vt-segment-focus-outline": `${tier.secondaryFocusOutlineWidth}px`,
      } as React.CSSProperties}
    >
      {arrangedOptions.map(option => {
        const selected = selectedValues.includes(option.value)
        const optionDisabled = disabled || Boolean(option.disabled)
        return (
          <button
            key={option.value}
            type="button"
            role="button"
            aria-pressed={selected}
            aria-label={option.labelText ?? (typeof option.label === "string" ? option.label : undefined)}
            disabled={optionDisabled}
            onClick={() => select(option.value)}
            className="vt-studio-segmented-control__option"
            data-vt-studio-segmented-option={option.value}
            data-selected={selected ? "true" : "false"}
            data-disabled={optionDisabled ? "true" : "false"}
          >
            {layout === "split-left" ? (
              <StudioSplitIconSection side="start" className="vt-studio-segmented-control__rail">
                {option.icon ?? <span aria-hidden="true" />}
              </StudioSplitIconSection>
            ) : null}
            <span className="vt-studio-segmented-control__label">{option.label}</span>
          </button>
        )
      })}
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
