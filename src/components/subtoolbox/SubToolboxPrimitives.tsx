import React from "react"
import { toolboxHeaderToggleWord } from "./toolboxHeaderToggleWord"
import { StudioWordToggle, StudioTextBox } from "../../studio-ui/primitives/StudioControls"
import { StudioSegmentedButton } from "../../studio-ui/primitives/StudioSegmentedControls"
import { createPortal } from "react-dom"
import { CircleQuestionMark, Upload } from "lucide-react"
import "../../styles/toolbox-entry.css"
import { getComponentLevelCssVars } from "./tokens"
import type { SubToolboxControlSize, SubToolboxState, ToolboxControlLevel } from "./tokens"
import { getAlphabeticalSpectrumColor } from "../../styles/toolboxPalette"
import { StudioTextInput as CanonicalStudioTextInput, StudioTextArea as CanonicalStudioTextArea, Studiotoggle } from "../../studio-ui/primitives/StudioControls"

type PrimitiveTone = "accent" | "neutral" | "ink" | "danger" | "warning" | "success"
type SplitActionVariant = "head" | "tail"

const classes = (...values: Array<string | false | null | undefined>) => values.filter(Boolean).join(" ")

/** Strip legacy field classes that can override canonical Studio Controls defaults. */
const canonicalStudioFieldClasses = (className?: string) => classes(
  ...(className ?? "").split(/\s+/).filter((token) => token && ![
    "vt-subtoolbox-input", "vt-subtoolbox-textarea", "has-component-level",
    "is-standard", "is-compact", "is-micro", "is-fill",
  ].includes(token)),
)

const withComponentLevelStyle = (
  level: ToolboxControlLevel | undefined,
  style: React.CSSProperties | undefined,
): React.CSSProperties | undefined => level
  ? { ...style, ...getComponentLevelCssVars(level) } as React.CSSProperties
  : style

export const SubToolboxFieldLabel: React.FC<React.LabelHTMLAttributes<HTMLLabelElement> & { level?: ToolboxControlLevel }> = ({ level, className, style, ...props }) => <label data-vt-control-level={level} style={withComponentLevelStyle(level, style)} className={classes("vt-subtoolbox-label", level && "has-component-level", className)} {...props} />

export interface SubToolboxInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  controlSize?: "micro" | "compact" | "standard"
  level?: ToolboxControlLevel
  variant?: "default" | "right-label" | "floating-label"
}
/** Compatibility API for primitive 20; rendering and visual ownership live in Studio Controls. */
export const SubToolboxInput20 = React.forwardRef<HTMLInputElement, SubToolboxInputProps>(({ className, controlSize = "standard", level, variant = "default", style, ...props }, ref) => (
  <CanonicalStudioTextInput
    ref={ref}
    sizeVariant={controlSize === "standard" ? "standard" : "compact"}
    data-size={controlSize === "micro" ? "micro" : controlSize === "compact" ? "compact" : "standard"}
    data-vt-primitive-id="20"
    data-vt-control-level={level}
    data-vt-input-variant={variant}
    style={style}
    className={canonicalStudioFieldClasses(className)}
    {...props}
  />
))
SubToolboxInput20.displayName = "SubToolboxInput20"

/** Backwards-compatible name; implementation and styling are owned by Studio Controls. */
export const SubToolboxInput = SubToolboxInput20
SubToolboxInput.displayName = "SubToolboxInput"

/** Compatibility API for primitive 21; textarea styling is owned by Studio Controls. */
export const SubToolboxTextArea21 = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement> & { height?: "compact" | "standard" | "fill"; level?: ToolboxControlLevel; variant?: "default" | "right-label" | "floating-label" }>(({ className, height = "standard", level, variant = "default", style, ...props }, ref) => (
  <CanonicalStudioTextArea
    ref={ref}
    sizeVariant={height === "compact" ? "compact" : "standard"}
    data-size={height === "compact" ? "compact" : "standard"}
    data-vt-primitive-id="21"
    data-vt-control-level={level}
    data-vt-input-variant={variant}
    style={height === "fill" ? { ...style, minHeight: "100%", resize: "none" } : style}
    className={canonicalStudioFieldClasses(className)}
    {...props}
  />
))
SubToolboxTextArea21.displayName = "SubToolboxTextArea21"

/** Backwards-compatible name; implementation and styling are owned by Studio Controls. */
export const SubToolboxTextArea = SubToolboxTextArea21
SubToolboxTextArea.displayName = "SubToolboxTextArea"

export interface SubToolboxSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  controlSize?: "micro" | "standard"
}
const SEGMENTED_SELECT_MAX = 6

export const SubToolboxSelect = React.forwardRef<HTMLSelectElement, SubToolboxSelectProps>(
  ({ className, controlSize = "standard", ...props }, ref) => {
    const optionNodes = React.Children.toArray(props.children)
    const allOptions = optionNodes.every(
      (n) => React.isValidElement(n) && n.type === "option" && typeof (n.props as any).children === "string",
    )
    const canSegment =
      allOptions && !ref && !props.multiple && props.value !== undefined && typeof props.onChange === "function" &&
      optionNodes.length >= 2 && optionNodes.length <= SEGMENTED_SELECT_MAX

    if (canSegment) {
      const options = (optionNodes as React.ReactElement<any>[]).map((n) => ({
        value: String(n.props.value ?? n.props.children),
        label: n.props.children as string,
        disabled: n.props.disabled,
      }))
      return (
        <StudioSegmentedButton
          ariaLabel={props["aria-label"] ?? props.name ?? "Choose an option"}
          options={options}
          value={String(props.value)}
          disabled={props.disabled}
          className={className}
          onValueChange={(next) =>
            props.onChange?.({ target: { value: next, name: props.name }, currentTarget: { value: next, name: props.name } } as unknown as React.ChangeEvent<HTMLSelectElement>)
          }
        />
      )
    }
    return <select ref={ref} className={classes("vt-subtoolbox-input", "vt-subtoolbox-select", `is-${controlSize}`, className)} {...props} />
  },
)
SubToolboxSelect.displayName = "SubToolboxSelect"

export interface SubToolboxButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { size?: SubToolboxControlSize; tone?: PrimitiveTone; selected?: boolean; icon?: React.ReactNode; level?: ToolboxControlLevel }
export type PrimaryButtonProps = SubToolboxButtonProps
export const PrimaryButton: React.FC<SubToolboxButtonProps> = ({ className, size = "standard", tone = "accent", selected = false, icon, children, type = "button", level, style, ...props }) => <button type={type} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} className={classes("vt-subtoolbox-button", `is-${size}`, `is-${tone}`, level && "has-component-level", selected && "is-selected", className)} aria-pressed={props["aria-pressed"] ?? (selected || undefined)} {...props}>{icon ? <span className="vt-subtoolbox-button-icon" aria-hidden="true">{icon}</span> : null}<span className="vt-subtoolbox-button-label">{children}</span></button>
PrimaryButton.displayName = "PrimaryButton"

/** Backwards-compatible name; all styling and behavior stay in PrimaryButton. */
export const SubToolboxButton: React.FC<SubToolboxButtonProps> = (props) => <PrimaryButton {...props} />

/** Explicit icon-plus-label API backed by the canonical SubToolboxButton primitive. */
export interface SubToolboxIconTextButtonProps extends SubToolboxButtonProps { icon: React.ReactNode }
export const SubToolboxIconTextButton: React.FC<SubToolboxIconTextButtonProps> = ({ icon, ...props }) => <PrimaryButton icon={icon} {...props} />

export interface SubToolboxIconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  level?: ToolboxControlLevel
  icon: React.ReactNode
  ariaLabel: string
}
export const SubToolboxIconButton: React.FC<SubToolboxIconButtonProps> = ({ level = "l0", icon, ariaLabel, className, style, type = "button", ...props }) => (
  <button type={type} aria-label={ariaLabel} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} className={classes("vt-subtoolbox-icon-button", className)} {...props}>{icon}</button>
)

export type ToolboxHeaderPrimitiveLevel = "toolbox" | "subtoolbox"

export interface ToolboxHeaderIconRailProps extends React.HTMLAttributes<HTMLDivElement> {
  level?: ToolboxHeaderPrimitiveLevel
  backgroundColor?: string
  children: React.ReactNode
}
export const ToolboxHeaderIconRail: React.FC<ToolboxHeaderIconRailProps> = ({
  level = "toolbox",
  backgroundColor,
  className,
  style,
  children,
  ...props
}) => (
  <div
    data-vt-header-icon-rail={level}
    className={classes("vt-toolbox-header-icon-rail", `is-${level}`, className)}
    style={{ ...style, backgroundColor: backgroundColor ?? style?.backgroundColor }}
    {...props}
  >
    {children}
  </div>
)

export interface ToolboxHeaderTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  level?: ToolboxHeaderPrimitiveLevel
  children: React.ReactNode
}
export const ToolboxHeaderTitle: React.FC<ToolboxHeaderTitleProps> = ({
  level = "toolbox",
  className,
  children,
  ...props
}) => level === "toolbox"
  ? <h1 className={classes("vt-toolbox-title", "vt-toolbox-header-title", "is-toolbox", className)} {...props}>{children}</h1>
  : <h3 className={classes("vt-subtoolbox-title", "vt-toolbox-header-title", "is-subtoolbox", className)} {...props}>{children}</h3>

export interface ToolboxHeaderHelpButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  level?: ToolboxHeaderPrimitiveLevel
}
export const ToolboxHeaderHelpButton: React.FC<ToolboxHeaderHelpButtonProps> = ({
  level = "toolbox",
  className,
  type = "button",
  ...props
}) => (
  <button
    type={type}
    data-vt-toolbox-help={level === "toolbox" ? "true" : undefined}
    data-vt-subtoolbox-help={level === "subtoolbox" ? "true" : undefined}
    className={classes("vt-toolbox-header-control", "vt-toolbox-header-help", `is-${level}`, className)}
    {...props}
  >
    <span><CircleQuestionMark aria-hidden="true" /></span>
  </button>
)

export interface ToolboxHeaderCollapseButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  level?: ToolboxHeaderPrimitiveLevel
  open: boolean
  icon: React.ReactNode
}
export const ToolboxHeaderCollapseButton: React.FC<ToolboxHeaderCollapseButtonProps> = ({
  level = "toolbox",
  open,
  icon,
  className,
  type = "button",
  ...props
}) => (
  <button
    type={type}
    data-vt-toolbox-toggle={level === "toolbox" ? "true" : undefined}
    data-vt-subtoolbox-toggle={level === "subtoolbox" ? "true" : undefined}
    aria-expanded={open}
    className={classes("vt-toolbox-header-control", "vt-toolbox-header-collapse", `is-${level}`, className)}
    {...props}
  >
    {icon}
  </button>
)

export interface ToolboxHeaderToggleOption {
  value: string
  label: React.ReactNode
  ariaLabel?: string
}
export interface ToolboxHeaderToggleProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  value: string
  options: ToolboxHeaderToggleOption[]
  onValueChange?: (value: string) => void
  level?: "toolbox" | "subtoolbox"
}
export const ToolboxHeaderToggle: React.FC<ToolboxHeaderToggleProps> = ({
  value, options, onValueChange, level = "toolbox", className, style, ...props
}) => {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const [size, setSize] = React.useState<"44" | "28">(() => {
    if (typeof window === "undefined") return "44"
    return window.matchMedia("(orientation: portrait) and (max-width: 768px)").matches ? "28" : "44"
  })

  React.useEffect(() => {
    if (typeof window === "undefined") return

    const portraitMobile = window.matchMedia("(orientation: portrait) and (max-width: 768px)")

    const updateSize = () => {
      // Compact whenever portrait-mobile OR the header cannot fit title + icon rail + toggle.
      let cramped = false
      const host = rootRef.current?.closest("header")
      if (host) {
        const identity = host.querySelector(".vt-toolbox-header-identity, [data-vt-header-identity]") as HTMLElement | null
        const actions = host.querySelector(".vt-toolbox-header-actions") as HTMLElement | null
        const titleSlot = host.querySelector(".vt-toolbox-header-title-slot") as HTMLElement | null
        const available = host.clientWidth
        const used =
          (identity?.scrollWidth ?? 0) +
          (actions?.scrollWidth ?? 0) +
          (titleSlot?.scrollWidth ?? 0)
        // Leave a small buffer so we compact before overflow clips the title.
        cramped = used > available - 8
      }
      setSize(portraitMobile.matches || cramped ? "28" : "44")
    }

    updateSize()
    portraitMobile.addEventListener?.("change", updateSize)
    window.addEventListener("resize", updateSize)

    const host = rootRef.current?.closest("header")
    const ro = typeof ResizeObserver !== "undefined" && host
      ? new ResizeObserver(() => updateSize())
      : null
    if (host && ro) ro.observe(host)

    return () => {
      portraitMobile.removeEventListener?.("change", updateSize)
      window.removeEventListener("resize", updateSize)
      ro?.disconnect()
    }
  }, [])

  const selectedIndex = Math.max(0, options.findIndex(option => option.value === value))
  const words = [
    toolboxHeaderToggleWord(options[0]),
    toolboxHeaderToggleWord(options[1]),
  ] as const

  return (
    <div ref={rootRef} className="vt-toolbox-header-toggle-host">
      <Studiotoggle
        value={selectedIndex > 0}
        onValueChange={(next) => onValueChange?.(options[next ? 1 : 0]?.value ?? value)}
        words={words}
        size={size}
        skin="black-indicator"
        orientation="horizontal"
        verticalOnMobilePortrait
        className={classes(
          "vt-toolbox-header-toggle-replacement",
          "vt-toolbox-header-word-toggle",
          className,
        )}
        aria-label={props["aria-label"] ?? "Choose an option"}
        data-vt-header-toggle={level}
        data-vt-header-toggle-primitive="studio-word-toggle"
      />
    </div>
  )
}
export interface SubToolboxToggleSwitchProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  level?: ToolboxControlLevel
  pressed: boolean
}
export const SubToolboxToggleSwitch: React.FC<SubToolboxToggleSwitchProps> = ({ level = "l0", pressed, className, style, type = "button", ...props }) => (
  <button type={type} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} className={classes("vt-subtoolbox-toggle-switch", pressed && "is-on", className)} aria-pressed={pressed} {...props}><span aria-hidden="true" /></button>
)

export interface SubToolboxCheckControlProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  level?: ToolboxControlLevel
  checked: boolean
}
export const SubToolboxCheckControl: React.FC<SubToolboxCheckControlProps> = ({ level = "l0", checked, className, style, type = "button", ...props }) => (
  <button type={type} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} className={classes("vt-subtoolbox-check-control", checked && "is-on", className)} aria-pressed={checked} {...props}><span aria-hidden="true" /></button>
)

export interface SubToolboxRadioControlProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  level?: ToolboxControlLevel
  checked: boolean
}
export const SubToolboxRadioControl: React.FC<SubToolboxRadioControlProps> = ({ level = "l0", checked, className, style, type = "button", ...props }) => (
  <button type={type} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} className={classes("vt-subtoolbox-radio-control", checked && "is-on", className)} aria-pressed={checked} {...props}><span aria-hidden="true" /></button>
)

export type SubToolboxStatusBadgeTone = "blue" | "cyan" | "green" | "pink" | "orange" | "yellow" | "purple" | "neutral"
export interface SubToolboxStatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  level?: ToolboxControlLevel
  /** Monochromatic outlined status/result badge, matching Analytics sync-controller rows. */
  variant?: "default" | "outlined"
  tone?: SubToolboxStatusBadgeTone
  /** Compact, low-height variant for calendar cells and dense metadata rows. */
  dense?: boolean
}
export const SubToolboxStatusBadge: React.FC<SubToolboxStatusBadgeProps> = ({ level = "l0", variant = "default", tone = "cyan", dense = false, className, style, children, ...props }) => (
  <span data-vt-control-level={level} data-vt-badge-variant={variant} data-vt-badge-tone={tone} style={withComponentLevelStyle(level, style)} className={classes("vt-subtoolbox-status-badge", variant === "outlined" && "is-outlined", dense && "is-dense", className)} {...props}><i aria-hidden="true" />{children}</span>
)

export const SubToolboxLinkButton: React.FC<React.AnchorHTMLAttributes<HTMLAnchorElement> & { size?: SubToolboxControlSize; tone?: PrimitiveTone; icon?: React.ReactNode; level?: ToolboxControlLevel }> = ({ className, size = "action", tone = "accent", icon, children, level, style, ...props }) => <a data-vt-control-level={level} style={withComponentLevelStyle(level, style)} className={classes("vt-subtoolbox-button", `is-${size}`, `is-${tone}`, level && "has-component-level", className)} {...props}>{icon ? <span className="vt-subtoolbox-button-icon" aria-hidden="true">{icon}</span> : null}<span className="vt-subtoolbox-button-label">{children}</span></a>

export interface SubToolboxSplitActionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: SplitActionVariant
  icon: React.ReactNode
  children: React.ReactNode
}
export const SubToolboxSplitActionButton: React.FC<SubToolboxSplitActionButtonProps> = ({ variant = "head", icon, children, className, type = "button", ...props }) => (
  <button type={type} className={classes("vt-subtoolbox-split-action", `is-${variant}`, className)} {...props}>
    <span className="vt-subtoolbox-split-action-icon" aria-hidden="true">{icon}</span>
    <span className="vt-subtoolbox-split-action-title">{children}</span>
  </button>
)

export const SubToolboxCheckbox: React.FC<Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> & { label: React.ReactNode }> = ({ label, className, ...props }) => (
  <label className={classes("vt-subtoolbox-binary", "is-checkbox", className)}>
    <input type="checkbox" {...props} />
    <span className="vt-subtoolbox-binary-mark" aria-hidden="true" />
    <span className="vt-subtoolbox-binary-label">{label}</span>
  </label>
)

export const SubToolboxRadio: React.FC<Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> & { label: React.ReactNode }> = ({ label, className, ...props }) => (
  <label className={classes("vt-subtoolbox-binary", "is-radio", className)}>
    <input type="radio" {...props} />
    <span className="vt-subtoolbox-binary-mark" aria-hidden="true" />
    <span className="vt-subtoolbox-binary-label">{label}</span>
  </label>
)

export const SubToolboxToggle: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { pressed: boolean; label: React.ReactNode }> = ({ pressed, label, className, type = "button", ...props }) => (
  <button type={type} className={classes("vt-subtoolbox-binary", "is-toggle", pressed && "is-on", className)} aria-pressed={pressed} {...props}>
    <span className="vt-subtoolbox-toggle-track" aria-hidden="true"><span className="vt-subtoolbox-toggle-thumb" /></span>
    <span className="vt-subtoolbox-binary-label">{label}</span>
  </button>
)

export const SubToolboxBadge: React.FC<React.HTMLAttributes<HTMLSpanElement> & { active?: boolean; level?: ToolboxControlLevel }> = ({ active = true, level, className, children, style, ...props }) => <span data-vt-control-level={level} style={withComponentLevelStyle(level, style)} className={classes("vt-subtoolbox-chip", "is-badge", level && "has-component-level", active && "is-active", className)} {...props}>{children}</span>

export const SubToolboxTag: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean; level?: ToolboxControlLevel; variant?: "standard" | "dashboard-pill" }> = ({ selected = false, level, variant = "standard", className, children, type = "button", style, ...props }) => <button type={type} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} className={classes("vt-subtoolbox-chip", "is-tag", `is-${variant}`, level && "has-component-level", selected && "is-active", className)} aria-pressed={selected} {...props}>{children}</button>

interface SubToolboxOverlayPosition {
  left: number
  top: number
  placement: "above" | "below"
  pairA?: string
  pairB?: string
}

const useSubToolboxOverlayPosition = (
  open: boolean,
  anchorRef: React.RefObject<HTMLElement | null>,
  panelRef: React.RefObject<HTMLElement | null>,
  gap = 10,
) => {
  const [position, setPosition] = React.useState<SubToolboxOverlayPosition | null>(null)

  const recalc = React.useCallback(() => {
    const anchor = anchorRef.current
    if (!anchor || typeof window === "undefined") return

    const rect = anchor.getBoundingClientRect()
    const panelRect = panelRef.current?.getBoundingClientRect()
    const panelWidth = panelRect?.width ?? 220
    const panelHeight = panelRect?.height ?? 84
    const viewportPadding = 12
    const idealLeft = rect.left + rect.width / 2
    const minLeft = viewportPadding + panelWidth / 2
    const maxLeft = Math.max(minLeft, window.innerWidth - viewportPadding - panelWidth / 2)
    const roomAbove = rect.top - viewportPadding
    const roomBelow = window.innerHeight - rect.bottom - viewportPadding
    const placement: "above" | "below" = roomAbove >= panelHeight + gap || roomAbove >= roomBelow ? "above" : "below"
    const rootStyle = getComputedStyle(anchor)

    setPosition({
      left: Math.min(maxLeft, Math.max(minLeft, idealLeft)),
      top: placement === "above" ? rect.top - gap : rect.bottom + gap,
      placement,
      pairA: rootStyle.getPropertyValue("--pair-a").trim() || rootStyle.getPropertyValue("--vt-subtoolbox-fill").trim(),
      pairB: rootStyle.getPropertyValue("--pair-b").trim() || rootStyle.getPropertyValue("--vt-subtoolbox-shadow").trim(),
    })
  }, [anchorRef, panelRef, gap])

  React.useLayoutEffect(() => {
    if (!open) {
      setPosition(null)
      return
    }
    recalc()
    const frame = window.requestAnimationFrame(recalc)
    return () => window.cancelAnimationFrame(frame)
  }, [open, recalc])

  React.useEffect(() => {
    if (!open) return
    const sync = () => recalc()
    window.addEventListener("resize", sync)
    window.addEventListener("scroll", sync, true)
    return () => {
      window.removeEventListener("resize", sync)
      window.removeEventListener("scroll", sync, true)
    }
  }, [open, recalc])

  return position
}

export type SubToolboxTooltipLevel = ToolboxControlLevel

export interface SubToolboxTooltipProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "content"> {
  content?: React.ReactNode
  level?: SubToolboxTooltipLevel
  forceOpen?: boolean
  variant?: "default" | "dark" | "color" | "legend"
  triggerLabel?: React.ReactNode
  triggerAriaLabel?: string
}

export const SubToolboxTooltip: React.FC<SubToolboxTooltipProps> = ({
  content = "TOOLTIP",
  level = "l0",
  forceOpen = false,
  variant = "default",
  triggerLabel = "?",
  triggerAriaLabel = "Show tooltip",
  className,
  style,
  ...props
}) => {
  const tooltipId = React.useId()
  const rootRef = React.useRef<HTMLSpanElement>(null)
  const panelRef = React.useRef<HTMLSpanElement>(null)
  const [hovered, setHovered] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const open = forceOpen || hovered || focused
  const position = useSubToolboxOverlayPosition(open, rootRef, panelRef, 10)
  const mergedStyle = withComponentLevelStyle(level, style)

  return (
    <span
      ref={rootRef}
      className={classes("vt-subtoolbox-tooltip", `is-${level}`, `is-${variant}`, open && "is-open", className)}
      data-vt-control-level={level}
      style={mergedStyle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      {...props}
    >
      <button
        type="button"
        className="vt-subtoolbox-tooltip-trigger"
        aria-label={triggerAriaLabel}
        aria-describedby={open ? tooltipId : undefined}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        {triggerLabel}
      </button>
      {open && typeof document === "undefined" ? (
        <span id={tooltipId} role="tooltip" className={classes("vt-subtoolbox-tooltip-bubble", `is-${level}`, `is-${variant}`)}>{content}</span>
      ) : null}
      {open && position && typeof document !== "undefined" ? createPortal(
        <span
          ref={panelRef}
          id={tooltipId}
          role="tooltip"
          className={classes("vt-subtoolbox-tooltip-bubble", `is-${level}`, `is-${variant}`, "is-portal-open")}
          data-vt-overlay="tooltip"
          data-placement={position.placement}
          data-vt-control-level={level}
          style={{
            ...withComponentLevelStyle(level, mergedStyle),
            ...(position.pairA ? { ["--pair-a" as string]: position.pairA } : {}),
            ...(position.pairB ? { ["--pair-b" as string]: position.pairB } : {}),
            position: "fixed",
            left: position.left,
            top: position.top,
          }}
        >
          {content}
        </span>,
        document.body,
      ) : null}
    </span>
  )
}

export interface SubToolboxLegendTooltipItem {
  label: React.ReactNode
  detail?: React.ReactNode
  color?: string
  icon?: React.ReactNode
}

export interface SubToolboxLegendTooltipProps extends Omit<SubToolboxTooltipProps, "content" | "variant" | "triggerLabel" | "title"> {
  title?: React.ReactNode
  items: SubToolboxLegendTooltipItem[]
  note?: React.ReactNode
  triggerLabel?: React.ReactNode
}

export const SubToolboxLegendTooltip: React.FC<SubToolboxLegendTooltipProps> = ({
  title = "VISUAL KEY",
  items,
  note,
  triggerLabel = "KEY",
  triggerAriaLabel = "Show visual key",
  ...props
}) => (
  <SubToolboxTooltip
    {...props}
    variant="legend"
    triggerLabel={triggerLabel}
    triggerAriaLabel={triggerAriaLabel}
    content={(
      <span className="vt-subtoolbox-tooltip-legend">
        <span className="vt-subtoolbox-tooltip-legend-title">{title}</span>
        <span className="vt-subtoolbox-tooltip-legend-list">
          {items.map((item, index) => (
            <span className="vt-subtoolbox-tooltip-legend-row" key={index}>
              <span
                className="vt-subtoolbox-tooltip-legend-key"
                style={item.color ? { background: item.color } : undefined}
                aria-hidden="true"
              >
                {item.icon}
              </span>
              <span className="vt-subtoolbox-tooltip-legend-copy">
                <b>{item.label}</b>
                {item.detail ? <small>{item.detail}</small> : null}
              </span>
            </span>
          ))}
        </span>
        {note ? <span className="vt-subtoolbox-tooltip-legend-note">{note}</span> : null}
      </span>
    )}
  />
)


export interface SubToolboxStepperProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  level?: ToolboxControlLevel
  value: React.ReactNode
  onDecrease?: () => void
  onIncrease?: () => void
  decreaseIcon?: React.ReactNode
  increaseIcon?: React.ReactNode
  decreaseLabel?: string
  increaseLabel?: string
}
export const SubToolboxStepper: React.FC<SubToolboxStepperProps> = ({
  level = "l0",
  value,
  onDecrease,
  onIncrease,
  decreaseIcon = "−",
  increaseIcon = "+",
  decreaseLabel = "Decrease",
  increaseLabel = "Increase",
  className,
  style,
  ...props
}) => (
  <div className={classes("vt-subtoolbox-stepper", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props}>
    <button type="button" aria-label={decreaseLabel} onClick={onDecrease}>{decreaseIcon}</button>
    <strong>{value}</strong>
    <button type="button" aria-label={increaseLabel} onClick={onIncrease}>{increaseIcon}</button>
  </div>
)

export interface SubToolboxSegmentedOption {
  value: string
  label: React.ReactNode
}
export interface SubToolboxSegmentedToggleProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  level?: ToolboxControlLevel
  options: SubToolboxSegmentedOption[]
  value: string
  onValueChange?: (value: string) => void
  ariaLabel?: string
}
export const SubToolboxSegmentedToggle: React.FC<SubToolboxSegmentedToggleProps> = ({
  level = "l0",
  options,
  value,
  onValueChange,
  ariaLabel = "Choose an option",
  className,
  style,
  ...props
}) => {
  const mergedStyle = withComponentLevelStyle(level, style)
  // Binary word choices are the shared Studio Word Toggle use case. Keep the
  // legacy segmented layout for 3+ options and non-text labels, which the
  // canonical word-toggle API intentionally does not represent.
  const wordOptions = options.length === 2 && options.every(option => typeof option.label === "string")
    ? options as Array<SubToolboxSegmentedOption & { label: string }>
    : null

  if (wordOptions) {
    return (
      <StudioWordToggle
        value={value === wordOptions[1].value}
        onValueChange={(selected) => onValueChange?.(wordOptions[selected ? 1 : 0].value)}
        words={[wordOptions[0].label, wordOptions[1].label]}
        size={level === "l0" ? "44" : "28"}
        className={classes("vt-subtoolbox-word-toggle-adapter", className)}
        style={mergedStyle}
        aria-label={ariaLabel}
        data-vt-control-level={level}
        {...props}
      />
    )
  }

  return (
    <div className={classes("vt-subtoolbox-segmented", className)} data-vt-control-level={level} style={mergedStyle} role="group" aria-label={ariaLabel} {...props}>
      {options.map((option) => (
        <button type="button" key={option.value} className={value === option.value ? "is-active" : ""} aria-pressed={value === option.value} onClick={() => onValueChange?.(option.value)}>
          {option.label}
        </button>
      ))}
    </div>
  )
}


export interface SubToolboxTopTitleDropdownOption {
  value: string
  label: React.ReactNode
  disabled?: boolean
}

export interface SubToolboxTopTitleDropdownProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  level?: ToolboxControlLevel
  label: React.ReactNode
  value: React.ReactNode
  options: SubToolboxTopTitleDropdownOption[]
  onValueChange?: (value: string) => void
  multiSelect?: boolean
  selectedValues?: string[]
  onClear?: () => void
  ariaLabel?: string
}

export const SubToolboxTopTitleDropdown: React.FC<SubToolboxTopTitleDropdownProps> = ({
  level = "l1",
  label,
  value,
  options,
  onValueChange,
  multiSelect = false,
  selectedValues = [],
  onClear,
  ariaLabel = "Choose an option",
  className,
  style,
  ...props
}) => {
  const [open, setOpen] = React.useState(false)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const panelRef = React.useRef<HTMLDivElement>(null)
  const [menuRect, setMenuRect] = React.useState<{ left: number; top: number; width: number } | null>(null)
  const [inheritedPair, setInheritedPair] = React.useState({ pairA: "", pairB: "" })

  const recalcMenuRect = React.useCallback(() => {
    const root = rootRef.current
    const trigger = root?.querySelector<HTMLButtonElement>(".vt-subtoolbox-top-title-dropdown-trigger")
    if (!root || !trigger) return
    const rect = trigger.getBoundingClientRect()
    const triggerStyle = getComputedStyle(trigger)
    const inheritedStyle = getComputedStyle(root)
    const stroke = Number.parseFloat(triggerStyle.getPropertyValue("--vt-component-stroke")) || 3
    setInheritedPair({
      pairA: inheritedStyle.getPropertyValue("--pair-a").trim(),
      pairB: inheritedStyle.getPropertyValue("--pair-b").trim(),
    })
    setMenuRect({ left: rect.left, top: rect.bottom - stroke, width: rect.width })
  }, [])

  React.useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (!rootRef.current?.contains(target) && !panelRef.current?.contains(target)) setOpen(false)
    }
    document.addEventListener("mousedown", onPointerDown)
    return () => document.removeEventListener("mousedown", onPointerDown)
  }, [])

  React.useEffect(() => {
    if (!open) return
    recalcMenuRect()
    const sync = () => recalcMenuRect()
    window.addEventListener("resize", sync)
    window.addEventListener("scroll", sync, true)
    return () => {
      window.removeEventListener("resize", sync)
      window.removeEventListener("scroll", sync, true)
    }
  }, [open, recalcMenuRect])

  const mergedStyle = withComponentLevelStyle(level, style)
  const isLegendMultiDropdown = className?.split(/\s+/).includes("vt-legend-multi-dropdown") ?? false

  return (
    <div
      ref={rootRef}
      className={classes("vt-subtoolbox-top-title-dropdown", open && "is-open", className)}
      data-vt-control-level={level}
      style={mergedStyle}
      {...props}
    >
      <button
        type="button"
        className="vt-subtoolbox-top-title-dropdown-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((current) => !current)}
      >
        <span className="vt-subtoolbox-top-title-dropdown-title">{label}</span>
        <span className="vt-subtoolbox-top-title-dropdown-value">
          <b>{value}</b>
          {isLegendMultiDropdown && multiSelect ? <span className={classes("vt-legend-multi-dropdown-count", selectedValues.length > 0 && "is-active")} aria-label={`${selectedValues.length} selected`}>{selectedValues.length}</span> : null}
          <span className="vt-subtoolbox-top-title-dropdown-chevron" aria-hidden="true">⌄</span>
        </span>
      </button>
      {open && menuRect ? createPortal(
        <div
          ref={panelRef}
          className={classes("vt-subtoolbox-top-title-dropdown-panel", isLegendMultiDropdown && "vt-legend-multi-dropdown-panel")}
          role="menu"
          aria-label={ariaLabel}
          data-vt-control-level={level}
          style={{
            ...withComponentLevelStyle(level, mergedStyle),
            ...(inheritedPair.pairA ? { ["--pair-a" as string]: inheritedPair.pairA } : {}),
            ...(inheritedPair.pairB ? { ["--pair-b" as string]: inheritedPair.pairB } : {}),
            position: "fixed",
            left: menuRect.left,
            top: menuRect.top,
            width: menuRect.width,
          }}
        >
          {options.map((option) => {
            const selected = multiSelect ? selectedValues.includes(option.value) : false
            return (
              <button
                type="button"
                role={multiSelect ? "menuitemcheckbox" : "menuitem"}
                aria-checked={multiSelect ? selected : undefined}
                key={option.value}
                disabled={option.disabled}
                className={selected ? "is-selected" : ""}
                onClick={() => {
                  if (option.disabled) return
                  onValueChange?.(option.value)
                  if (!multiSelect) setOpen(false)
                }}
              >
                {multiSelect ? <span className={classes("vt-subtoolbox-top-title-dropdown-check", selected && "is-checked")} aria-hidden="true">{selected ? "✓" : ""}</span> : null}
                <span>{option.label}</span>
              </button>
            )
          })}
          {isLegendMultiDropdown && multiSelect ? (
            <button
              type="button"
              className="vt-legend-multi-dropdown-clear"
              disabled={selectedValues.length === 0}
              onClick={() => onClear?.()}
            >
              CLEAR ALL
            </button>
          ) : null}
        </div>,
        document.body,
      ) : null}
    </div>
  )
}

/** 09 V2 Legend Multi dropdown. Uses the shared accessible menu/state engine and canonical control tokens. */
export const LegendMultiDropdown: React.FC<SubToolboxTopTitleDropdownProps> = ({ className, ...props }) => (
  <SubToolboxTopTitleDropdown {...props} className={classes("vt-legend-multi-dropdown", className)} />
)
LegendMultiDropdown.displayName = "LegendMultiDropdown"

export interface SubToolboxMenuOption {
  value: string
  label: React.ReactNode
  disabled?: boolean
}
export interface SubToolboxMenuProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  level?: ToolboxControlLevel
  value: string
  options: SubToolboxMenuOption[]
  onValueChange?: (value: string) => void
  variant?: "dropdown" | "select" | "context"
  triggerLabel?: React.ReactNode
  triggerIcon?: React.ReactNode
  chevronIcon?: React.ReactNode
  ariaLabel?: string
}
export const SubToolboxMenu: React.FC<SubToolboxMenuProps> = ({
  level = "l0",
  value,
  options,
  onValueChange,
  variant = "dropdown",
  triggerLabel,
  triggerIcon,
  chevronIcon,
  ariaLabel = "Choose an option",
  className,
  style,
  ...props
}) => {
  const [open, setOpen] = React.useState(false)
  const selected = options.find((option) => option.value === value)
  return (
    <div className={classes("vt-subtoolbox-menu", `is-${variant}`, open && "is-open", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props}>
      <button type="button" className="vt-subtoolbox-menu-trigger" aria-haspopup="menu" aria-expanded={open} aria-label={ariaLabel} onClick={() => setOpen((current) => !current)}>
        {variant === "context" ? <span className="vt-subtoolbox-menu-context-icon" aria-hidden="true">{triggerIcon}</span> : <span className="vt-subtoolbox-menu-label"><b>{triggerLabel ?? selected?.label ?? value}</b>{chevronIcon ? <span aria-hidden="true">{chevronIcon}</span> : null}</span>}
      </button>
      {open ? (
        <div className="vt-subtoolbox-menu-panel" role="menu" aria-label={ariaLabel}>
          {options.map((option) => (
            <button type="button" role="menuitem" key={option.value} disabled={option.disabled} className={value === option.value ? "is-selected" : ""} onClick={() => { if (!option.disabled) { onValueChange?.(option.value); setOpen(false) } }}>
              {option.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export interface SubToolboxSplitFieldProps extends React.HTMLAttributes<HTMLDivElement> {
  level?: ToolboxControlLevel
  variant?: "search" | "action"
  icon?: React.ReactNode
  actionIcon?: React.ReactNode
  actionLabel?: string
  onAction?: () => void
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>
  inputRef?: React.Ref<HTMLInputElement>
}
export const SubToolboxSplitField: React.FC<SubToolboxSplitFieldProps> = ({
  level = "l0",
  variant = "search",
  icon,
  actionIcon,
  actionLabel = variant === "search" ? "Clear search" : "Submit",
  onAction,
  inputProps,
  inputRef,
  className,
  style,
  ...props
}) => (
  <div className={classes("vt-subtoolbox-split-field", `is-${variant}`, Boolean(actionIcon) && "has-action", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props}>
    {variant === "search" && icon ? <span className="vt-subtoolbox-split-field-rail" aria-hidden="true">{icon}</span> : null}
    <SubToolboxInput20 ref={inputRef} {...inputProps} />
    {actionIcon ? <button type="button" className="vt-subtoolbox-split-field-action" aria-label={actionLabel} onClick={onAction}>{actionIcon}</button> : null}
  </div>
)

export interface SubToolboxSliderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  level?: ToolboxControlLevel
  value: number
  onValueChange?: (value: number) => void
  railIcon?: React.ReactNode
  onReset?: () => void
}
export const SubToolboxSlider: React.FC<SubToolboxSliderProps> = ({ level = "l0", value, onValueChange, railIcon, onReset, className, style, ...props }) => (
  <div className={classes("vt-subtoolbox-slider", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props}>
    <button type="button" className="vt-subtoolbox-slider-rail" aria-label="Reset slider" onClick={onReset}>{railIcon}</button>
    <div className="vt-subtoolbox-slider-center"><input aria-label="Slider value" type="range" min="0" max="100" value={value} style={{ ["--pct" as string]: `${value}%` }} onChange={(event) => onValueChange?.(Number(event.target.value))} /></div>
    <output>{value}</output>
  </div>
)

export interface SubToolboxRangeSliderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  level?: ToolboxControlLevel
  low: number
  high: number
  onLowChange?: (value: number) => void
  onHighChange?: (value: number) => void
  railIcon?: React.ReactNode
  onReset?: () => void
}
export const SubToolboxRangeSlider: React.FC<SubToolboxRangeSliderProps> = ({ level = "l0", low, high, onLowChange, onHighChange, railIcon, onReset, className, style, ...props }) => (
  <div className={classes("vt-subtoolbox-range", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props}>
    <button type="button" className="vt-subtoolbox-slider-rail" aria-label="Reset range" onClick={onReset}>{railIcon}</button>
    <div className="vt-subtoolbox-range-center">
      <div className="vt-subtoolbox-range-track"><span className="vt-subtoolbox-range-fill" style={{ left: `${low}%`, right: `${100-high}%` }} /></div>
      <input aria-label="Range minimum" type="range" min="0" max="100" value={low} onChange={(event) => onLowChange?.(Math.min(Number(event.target.value), high - 1))} />
      <input aria-label="Range maximum" type="range" min="0" max="100" value={high} onChange={(event) => onHighChange?.(Math.max(Number(event.target.value), low + 1))} />
    </div>
    <output>{low}–{high}</output>
  </div>
)

export interface SubToolboxSettingsSwitchProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  level?: ToolboxControlLevel
  pressed: boolean
}
export const SubToolboxSettingsSwitch: React.FC<SubToolboxSettingsSwitchProps> = ({ level = "l0", pressed, className, style, type = "button", ...props }) => (
  <button type={type} className={classes("vt-subtoolbox-settings-switch", pressed && "is-on", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} aria-pressed={pressed} {...props}><span aria-hidden="true" /></button>
)

export interface SubToolboxButtonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  level?: ToolboxControlLevel
  items: Array<{ value: string; label: React.ReactNode; disabled?: boolean }>
  /** Single-select mode preserves the original value/onValueChange contract. */
  value?: string
  onValueChange?: (value: string) => void
  /** Multiple-select mode supports independently toggling any number of options. */
  selectionMode?: "single" | "multiple"
  values?: string[]
  onValuesChange?: (values: string[]) => void
}
export const SubToolboxButtonGroup: React.FC<SubToolboxButtonGroupProps> = ({
  level = "l0", items, value, onValueChange, selectionMode = "single", values = [], onValuesChange, className, style, ...props
}) => (
  <div className={classes("vt-subtoolbox-button-group", selectionMode === "multiple" && "is-multiple", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props}>
    {items.map((item) => {
      const active = selectionMode === "multiple" ? values.includes(item.value) : value === item.value
      return (
        <button
          type="button"
          key={item.value}
          disabled={item.disabled}
          className={active ? "is-active" : ""}
          aria-pressed={active}
          onClick={() => {
            if (item.disabled) return
            if (selectionMode === "multiple") {
              const nextValues = active ? values.filter(selected => selected !== item.value) : [...values, item.value]
              onValuesChange?.(nextValues)
            } else {
              onValueChange?.(item.value)
            }
          }}
        >
          {item.label}
        </button>
      )
    })}
  </div>
)

export interface SubToolboxRemovableTagProps extends React.HTMLAttributes<HTMLSpanElement> {
  level?: ToolboxControlLevel
  onRemove?: () => void
  removeIcon?: React.ReactNode
  color?: string
}
export const SubToolboxRemovableTag: React.FC<SubToolboxRemovableTagProps> = ({ level = "l0", onRemove, removeIcon = "×", color, children, className, style, ...props }) => (
  <span className={classes("vt-subtoolbox-removable-tag", className)} data-vt-control-level={level} style={{ ...(withComponentLevelStyle(level, style) ?? {}), ...(color ? { ["--vt-tag-color" as string]: color } : {}) } as React.CSSProperties} {...props}>{children}<button type="button" aria-label="Remove" onClick={onRemove}>{removeIcon}</button></span>
)

export interface SubToolboxSelectableTagProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  level?: ToolboxControlLevel
  selected: boolean
  selectedIcon?: React.ReactNode
  unselectedIcon?: React.ReactNode
}
export const SubToolboxSelectableTag: React.FC<SubToolboxSelectableTagProps> = ({ level = "l0", selected, selectedIcon, unselectedIcon, children, className, style, type = "button", ...props }) => (
  <button type={type} className={classes("vt-subtoolbox-selectable-tag", selected && "is-selected", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} aria-pressed={selected} {...props}><span aria-hidden="true">{selected ? selectedIcon : unselectedIcon}</span><span>{children}</span></button>
)

export interface SubToolboxSpectrumRemovableTagProps extends React.HTMLAttributes<HTMLSpanElement> {
  level?: SubToolboxSpectrumTagLevel
  label: string
  spectrumKey?: string
  onRemove?: () => void
  removeIcon?: React.ReactNode
}
export const SubToolboxSpectrumRemovableTag: React.FC<SubToolboxSpectrumRemovableTagProps> = ({
  level = "l3",
  label,
  spectrumKey,
  onRemove,
  removeIcon = "×",
  className,
  style,
  ...props
}) => {
  const color = getAlphabeticalSpectrumColor(spectrumKey || label)
  const structuralLevel: ToolboxControlLevel = level === "l3" ? "l2" : level
  return (
    <span
      className={classes("vt-subtoolbox-alpha-tag", "vt-subtoolbox-spectrum-removable", level === "l3" && "is-l3", className)}
      data-vt-control-level={structuralLevel}
      data-vt-spectrum-level={level}
      style={{
        ...(withComponentLevelStyle(structuralLevel, style) ?? {}),
        ["--vt-alpha-color" as string]: color,
      } as React.CSSProperties}
      {...props}
    >
      <span>{label}</span>
      <button type="button" aria-label={`Remove tag ${label}`} onClick={onRemove}>{removeIcon}</button>
    </span>
  )
}

export interface SubToolboxTagEditorProps extends React.HTMLAttributes<HTMLDivElement> {
  level?: ToolboxControlLevel
  tags: string[]
  onTagsChange?: (tags: string[]) => void
  addIcon?: React.ReactNode
  saveIcon?: React.ReactNode
  removeIcon?: React.ReactNode
  label?: React.ReactNode
  tagLevel?: SubToolboxSpectrumTagLevel
  spectrum?: boolean
  renderTag?: (tag: string, onRemove: () => void) => React.ReactNode
}
export const SubToolboxTagEditor: React.FC<SubToolboxTagEditorProps> = ({
  level = "l0",
  tags,
  onTagsChange,
  addIcon = "+",
  saveIcon = "✓",
  removeIcon = "×",
  label,
  tagLevel,
  spectrum = false,
  renderTag,
  className,
  style,
  ...props
}) => {
  const [editing, setEditing] = React.useState(false)
  const [draft, setDraft] = React.useState("")
  const [committingTag, setCommittingTag] = React.useState("")
  const save = () => {
    const next = draft.trim().toUpperCase()
    if (!next) { setDraft(""); setEditing(false); return }
    if (tags.includes(next)) { setDraft(""); setEditing(false); return }
    setCommittingTag(next)
    onTagsChange?.([...tags, next])
    // Preserve the text for the full morph; clear it only after the transition finishes.
    window.setTimeout(() => {
      setDraft("")
      setCommittingTag("")
      setEditing(false)
    }, 360)
  }

  return (
    <div className={classes("vt-subtoolbox-tag-editor", editing && "is-editing", committingTag && "is-committing", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props}>
      {label ? <strong className="vt-subtoolbox-tag-editor-label">{label}</strong> : null}
      <div className="vt-subtoolbox-tag-editor-tags">
        {tags.map((tag) => renderTag ? renderTag(tag, () => onTagsChange?.(tags.filter((item) => item !== tag))) : spectrum ? (
          <SubToolboxSpectrumRemovableTag
            key={tag}
            level={tagLevel ?? "l3"}
            label={tag}
            spectrumKey={tag}
            onRemove={() => onTagsChange?.(tags.filter((item) => item !== tag))}
            removeIcon={removeIcon}
          />
        ) : (
          <SubToolboxRemovableTag
            key={tag}
            level={level}
            onRemove={() => onTagsChange?.(tags.filter((item) => item !== tag))}
            removeIcon={removeIcon}
          >
            {tag}
          </SubToolboxRemovableTag>
        ))}
        {editing ? (
          <>
            <span className="vt-subtoolbox-tag-entry">
              {committingTag ? <span className="vt-subtoolbox-tag-morph" aria-hidden="true">{committingTag}</span> : null}
              <SubToolboxInput20
              controlSize="micro"
              autoFocus
              className="vt-subtoolbox-tag-editor-input"
              aria-label="New tag"
              value={draft}
              placeholder="ADD TAG"
              onChange={(event) => setDraft(event.target.value.toUpperCase())}
              onKeyDown={(event) => {
                if (event.key === "Enter") save()
                if (event.key === "Escape") { setDraft(""); setEditing(false) }
              }}
              />
            </span>
            <button type="button" className="submit" aria-label="Save tag" onClick={save}>{saveIcon}</button>
          </>
        ) : <button type="button" className="add" aria-label="Add tag" onClick={() => setEditing(true)}>{addIcon}</button>}
      </div>
    </div>
  )
}

export interface SubToolboxProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
  level?: ToolboxControlLevel
  value: number
}
export const SubToolboxProgressBar: React.FC<SubToolboxProgressBarProps> = ({ level = "l0", value, className, style, ...props }) => (
  <div className={classes("vt-subtoolbox-progress-stack", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props}><div className="vt-subtoolbox-progress is-rounded"><span style={{ width: `${value}%` }} /></div><div className="vt-subtoolbox-progress is-rect"><span style={{ width: `${value}%` }} /></div></div>
)

export interface SubToolboxProgressValueProps extends React.HTMLAttributes<HTMLDivElement> {
  level?: ToolboxControlLevel
  value: number
  label?: React.ReactNode
}
export const SubToolboxProgressValue: React.FC<SubToolboxProgressValueProps> = ({ level = "l0", value, label = "PROGRESS", className, style, ...props }) => {
  const clamped = Math.min(100, Math.max(0, value))
  return (
    <div className={classes("vt-subtoolbox-progress-value", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={clamped} {...props}>
      <div className="bar"><span className="fill" style={{ width: `${clamped}%` }} /><strong>{label}</strong></div>
      <output>{clamped}%</output>
    </div>
  )
}

export interface SubToolboxStatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  level?: ToolboxControlLevel
  label: React.ReactNode
  value: React.ReactNode
  delta?: React.ReactNode
}
export const SubToolboxStatCard: React.FC<SubToolboxStatCardProps> = ({ level = "l0", label, value, delta, className, style, ...props }) => (
  <div className={classes("vt-subtoolbox-stat-card", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props}><small>{label}</small><strong>{value}</strong>{delta != null ? <span>{delta}</span> : null}</div>
)

export interface SubToolboxKnobProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  level?: ToolboxControlLevel
  value: number
  min?: number
  max?: number
  step?: number
  onValueChange?: (value: number) => void
  label?: React.ReactNode
  ariaLabel?: string
}
export const SubToolboxKnob: React.FC<SubToolboxKnobProps> = ({
  level = "l0",
  value,
  min = 0,
  max = 100,
  step = 1,
  onValueChange,
  label = "VALUE",
  ariaLabel = "Dial value",
  className,
  style,
  ...props
}) => {
  const dialRef = React.useRef<HTMLDivElement>(null)
  const safeMax = max <= min ? min + 1 : max
  const clamp = (next: number) => Math.min(safeMax, Math.max(min, min + Math.round((next - min) / step) * step))
  const clamped = clamp(value)
  const pct = (clamped - min) / (safeMax - min)
  const angle = -135 + pct * 270
  const mergedStyle = {
    ...(withComponentLevelStyle(level, style) ?? {}),
    ["--vt-knob-angle" as string]: `${angle}deg`,
    ["--vt-knob-pct" as string]: `${pct * 100}%`,
    ["--vt-knob-sweep" as string]: `${pct * 75}%`,
  } as React.CSSProperties

  const emit = (next: number) => onValueChange?.(clamp(next))
  const updateFromPointer = (clientX: number, clientY: number) => {
    const rect = dialRef.current?.getBoundingClientRect()
    if (!rect) return
    const dx = clientX - (rect.left + rect.width / 2)
    const dy = clientY - (rect.top + rect.height / 2)
    let degrees = Math.atan2(dx, -dy) * 180 / Math.PI
    if (degrees < 0) degrees += 360
    const swept = degrees >= 225 ? degrees - 360 : degrees <= 135 ? degrees : degrees < 180 ? 135 : -135
    const ratio = (swept + 135) / 270
    emit(min + ratio * (safeMax - min))
  }

  return (
    <div className={classes("vt-subtoolbox-knob", className)} data-vt-control-level={level} style={mergedStyle} {...props}>
      <div
        ref={dialRef}
        className="vt-subtoolbox-knob-dial"
        role="slider"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-valuemin={min}
        aria-valuemax={safeMax}
        aria-valuenow={clamped}
        onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); updateFromPointer(event.clientX, event.clientY) }}
        onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) updateFromPointer(event.clientX, event.clientY) }}
        onPointerUp={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId) }}
        onWheel={(event) => { event.preventDefault(); emit(clamped + (event.deltaY < 0 ? step : -step)) }}
        onKeyDown={(event) => {
          if (event.key === "ArrowUp" || event.key === "ArrowRight") { event.preventDefault(); emit(clamped + step) }
          if (event.key === "ArrowDown" || event.key === "ArrowLeft") { event.preventDefault(); emit(clamped - step) }
          if (event.key === "Home") { event.preventDefault(); emit(min) }
          if (event.key === "End") { event.preventDefault(); emit(safeMax) }
        }}
      >
        <span className="vt-subtoolbox-knob-arc" aria-hidden="true" />
        <span className="vt-subtoolbox-knob-face" aria-hidden="true">
          <i className="vt-subtoolbox-knob-pointer" />
          <strong>{clamped}</strong>
        </span>
      </div>
      <div className="vt-subtoolbox-knob-readout">
        <b className="vt-subtoolbox-knob-label">{label}</b>
        <output>{clamped}</output>
      </div>
    </div>
  )
}

export type SubToolboxSpectrumTagLevel = ToolboxControlLevel | "l3"

export interface SubToolboxAlphabeticalTagProps extends React.HTMLAttributes<HTMLSpanElement> {
  level?: SubToolboxSpectrumTagLevel
  label: string
  spectrumKey?: string
}
export const SubToolboxAlphabeticalTag: React.FC<SubToolboxAlphabeticalTagProps> = ({
  level = "l0",
  label,
  spectrumKey,
  className,
  style,
  ...props
}) => {
  const color = getAlphabeticalSpectrumColor(spectrumKey || label)
  const structuralLevel: ToolboxControlLevel = level === "l3" ? "l2" : level
  return (
    <span
      className={classes("vt-subtoolbox-alpha-tag", level === "l3" && "is-l3", className)}
      data-vt-control-level={structuralLevel}
      data-vt-spectrum-level={level}
      style={{
        ...(withComponentLevelStyle(structuralLevel, style) ?? {}),
        ["--vt-alpha-color" as string]: color,
      } as React.CSSProperties}
      {...props}
    >
      {label}
    </span>
  )
}

export const SubToolboxAlphabeticalSpectrumTags: React.FC<{
  level?: ToolboxControlLevel
  className?: string
  suffix?: string
}> = ({ level = "l0", className, suffix = "TAG" }) => (
  <div className={classes("vt-subtoolbox-alpha-tag-row", className)}>
    {"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((letter) => (
      <SubToolboxAlphabeticalTag key={letter} level={level} label={`${letter} · ${suffix}`} />
    ))}
  </div>
)

export interface SubToolboxDataTableColumn<T extends Record<string, React.ReactNode>> {
  key: keyof T
  label: React.ReactNode
  align?: "left" | "center" | "right"
}
export interface SubToolboxDataTableProps<T extends Record<string, React.ReactNode>> extends React.HTMLAttributes<HTMLDivElement> {
  level?: ToolboxControlLevel
  columns: SubToolboxDataTableColumn<T>[]
  rows: T[]
  getRowKey?: (row: T, index: number) => React.Key
}
export const SubToolboxDataTable = <T extends Record<string, React.ReactNode>,>({
  level = "l0",
  columns,
  rows,
  getRowKey,
  className,
  style,
  ...props
}: SubToolboxDataTableProps<T>) => (
  <div className={classes("vt-subtoolbox-data-table-wrap", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props}>
    <table className="vt-subtoolbox-data-table">
      <thead><tr>{columns.map((column) => <th key={String(column.key)} data-align={column.align ?? "left"}>{column.label}</th>)}</tr></thead>
      <tbody>{rows.map((row, index) => <tr key={getRowKey?.(row, index) ?? index}>{columns.map((column) => <td key={String(column.key)} data-align={column.align ?? "left"}>{row[column.key]}</td>)}</tr>)}</tbody>
    </table>
  </div>
)

export interface SubToolboxColorPickerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  level?: ToolboxControlLevel
  value: string
  onValueChange?: (value: string) => void
  label?: React.ReactNode
}
export const SubToolboxColorPicker: React.FC<SubToolboxColorPickerProps> = ({ level = "l0", value, onValueChange, label = "COLOR", className, style, ...props }) => (
  <div className={classes("vt-subtoolbox-color-picker", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props}>
    <label>
      <input type="color" value={value} aria-label={typeof label === "string" ? label : "Choose color"} onChange={(event) => onValueChange?.(event.target.value)} />
      <span className="vt-subtoolbox-color-swatch" style={{ background: value }} aria-hidden="true" />
      <strong>{label}</strong>
    </label>
    <SubToolboxInput20 controlSize="micro" className="vt-subtoolbox-color-value" value={value.toUpperCase()} aria-label="Color hex value" onChange={(event) => onValueChange?.(event.target.value)} />
  </div>
)

export interface SubToolboxMediaCardProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "title"> {
  level?: ToolboxControlLevel
  title: React.ReactNode
  meta?: React.ReactNode
  preview?: React.ReactNode
  selected?: boolean
  trailing?: React.ReactNode
}
export const SubToolboxMediaCard: React.FC<SubToolboxMediaCardProps> = ({ level = "l0", title, meta, preview, selected = false, trailing, className, style, type = "button", ...props }) => (
  <button type={type} className={classes("vt-subtoolbox-media-card", selected && "is-selected", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} aria-pressed={selected} {...props}>
    <span className="vt-subtoolbox-media-card-preview">{preview}</span>
    <span className="vt-subtoolbox-media-card-copy"><strong>{title}</strong>{meta ? <small>{meta}</small> : null}</span>
    {trailing ? <span className="vt-subtoolbox-media-card-trailing">{trailing}</span> : null}
  </button>
)

export interface SubToolboxSelectableListRowProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "title"> {
  level?: ToolboxControlLevel
  title: React.ReactNode
  detail?: React.ReactNode
  leading?: React.ReactNode
  trailing?: React.ReactNode
  selected?: boolean
}
export const SubToolboxSelectableListRow: React.FC<SubToolboxSelectableListRowProps> = ({ level = "l0", title, detail, leading, trailing, selected = false, className, style, type = "button", ...props }) => (
  <button type={type} className={classes("vt-subtoolbox-list-row", selected && "is-selected", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} aria-pressed={selected} {...props}>
    {leading ? <span className="vt-subtoolbox-list-row-leading" aria-hidden="true">{leading}</span> : null}
    <span className="vt-subtoolbox-list-row-copy"><strong>{title}</strong>{detail ? <small>{detail}</small> : null}</span>
    {trailing ? <span className="vt-subtoolbox-list-row-trailing">{trailing}</span> : null}
  </button>
)

export interface SubToolboxReorderRowProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  level?: ToolboxControlLevel
  title: React.ReactNode
  detail?: React.ReactNode
  onMoveUp?: () => void
  onMoveDown?: () => void
  onRemove?: () => void
  disableUp?: boolean
  disableDown?: boolean
  upIcon?: React.ReactNode
  downIcon?: React.ReactNode
  removeIcon?: React.ReactNode
}
export const SubToolboxReorderRow: React.FC<SubToolboxReorderRowProps> = ({
  level = "l0", title, detail, onMoveUp, onMoveDown, onRemove, disableUp = false, disableDown = false,
  upIcon = "↑", downIcon = "↓", removeIcon = "×", className, style, ...props
}) => (
  <div className={classes("vt-subtoolbox-reorder-row", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props}>
    <span className="vt-subtoolbox-reorder-row-copy"><strong>{title}</strong>{detail ? <small>{detail}</small> : null}</span>
    <span className="vt-subtoolbox-reorder-row-actions">
      <button type="button" aria-label="Move up" disabled={disableUp} onClick={onMoveUp}>{upIcon}</button>
      <button type="button" aria-label="Move down" disabled={disableDown} onClick={onMoveDown}>{downIcon}</button>
      <button type="button" aria-label="Remove" onClick={onRemove}>{removeIcon}</button>
    </span>
  </div>
)

export interface SubToolboxTabsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  level?: ToolboxControlLevel
  items: Array<{ value: string; label: React.ReactNode }>
  value: string
  onValueChange?: (value: string) => void
  ariaLabel?: string
}
export const SubToolboxTabs: React.FC<SubToolboxTabsProps> = ({ level = "l0", items, value, onValueChange, ariaLabel = "Sections", className, style, ...props }) => (
  <div className={classes("vt-subtoolbox-tabs", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} role="tablist" aria-label={ariaLabel} {...props}>
    {items.map((item) => <button type="button" role="tab" key={item.value} aria-selected={value === item.value} className={value === item.value ? "is-active" : ""} onClick={() => onValueChange?.(item.value)}>{item.label}</button>)}
  </div>
)

export interface SubToolboxAlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  level?: ToolboxControlLevel
  tone?: "info" | "success" | "warning" | "danger"
  title: React.ReactNode
  detail?: React.ReactNode
  icon?: React.ReactNode
  action?: React.ReactNode
}
export const SubToolboxAlert: React.FC<SubToolboxAlertProps> = ({ level = "l0", tone = "info", title, detail, icon, action, className, style, ...props }) => (
  <div className={classes("vt-subtoolbox-alert", `is-${tone}`, className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} role={tone === "danger" ? "alert" : "status"} {...props}>
    {icon ? <span className="vt-subtoolbox-alert-icon" aria-hidden="true">{icon}</span> : null}
    <span className="vt-subtoolbox-alert-copy"><strong>{title}</strong>{detail ? <small>{detail}</small> : null}</span>
    {action ? <span className="vt-subtoolbox-alert-action">{action}</span> : null}
  </div>
)

export interface SubToolboxStepIndicatorProps extends React.HTMLAttributes<HTMLOListElement> {
  level?: ToolboxControlLevel
  steps: Array<{ label: React.ReactNode; state?: "complete" | "active" | "upcoming" }>
}
export const SubToolboxStepIndicator: React.FC<SubToolboxStepIndicatorProps> = ({ level = "l0", steps, className, style, ...props }) => (
  <ol className={classes("vt-subtoolbox-step-indicator", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props}>
    {steps.map((step, index) => <li key={index} className={`is-${step.state ?? "upcoming"}`}><span>{index + 1}</span><b>{step.label}</b></li>)}
  </ol>
)

export interface SubToolboxDialogProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  level?: ToolboxControlLevel
  open: boolean
  onOpenChange?: (open: boolean) => void
  title: React.ReactNode
  triggerLabel?: React.ReactNode
  children: React.ReactNode
}
export const SubToolboxDialog: React.FC<SubToolboxDialogProps> = ({ level = "l0", open, onOpenChange, title, triggerLabel = "OPEN DIALOG", children, className, style, ...props }) => (
  <div className={classes("vt-subtoolbox-dialog-host", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props}>
    <button type="button" className="vt-subtoolbox-dialog-trigger" onClick={() => onOpenChange?.(true)}>{triggerLabel}</button>
    {open ? <div className="vt-subtoolbox-dialog-overlay" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) onOpenChange?.(false) }}>
      <section className="vt-subtoolbox-dialog" role="dialog" aria-modal="true" aria-label={typeof title === "string" ? title : "Dialog"}>
        <header><strong>{title}</strong><button type="button" aria-label="Close dialog" onClick={() => onOpenChange?.(false)}>×</button></header>
        <div className="vt-subtoolbox-dialog-body">{children}</div>
      </section>
    </div> : null}
  </div>
)

export interface SubToolboxDrawerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  level?: ToolboxControlLevel
  open: boolean
  onOpenChange?: (open: boolean) => void
  title: React.ReactNode
  triggerLabel?: React.ReactNode
  side?: "left" | "right"
  children: React.ReactNode
}
export const SubToolboxDrawer: React.FC<SubToolboxDrawerProps> = ({ level = "l0", open, onOpenChange, title, triggerLabel = "OPEN DRAWER", side = "right", children, className, style, ...props }) => (
  <div className={classes("vt-subtoolbox-drawer-host", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props}>
    <button type="button" className="vt-subtoolbox-drawer-trigger" onClick={() => onOpenChange?.(true)}>{triggerLabel}</button>
    {open ? <div className="vt-subtoolbox-drawer-overlay" role="presentation" onMouseDown={(event) => { if (event.currentTarget === event.target) onOpenChange?.(false) }}>
      <aside className={classes("vt-subtoolbox-drawer", `is-${side}`)} role="dialog" aria-modal="true" aria-label={typeof title === "string" ? title : "Drawer"}>
        <header><strong>{title}</strong><button type="button" aria-label="Close drawer" onClick={() => onOpenChange?.(false)}>×</button></header>
        <div className="vt-subtoolbox-drawer-body">{children}</div>
      </aside>
    </div> : null}
  </div>
)

export interface SubToolboxCalendarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  level?: ToolboxControlLevel
  monthLabel?: React.ReactNode
  days?: number
  startOffset?: number
  selectedDay?: number
  onSelectDay?: (day: number) => void
}
export const SubToolboxCalendar: React.FC<SubToolboxCalendarProps> = ({ monthLabel = "SEPTEMBER", days = 30, startOffset = 2, selectedDay, onSelectDay, className, style, ...props }) => (
  <div className={classes("vt-subtoolbox-calendar", className)} data-vt-control-level="l0" style={withComponentLevelStyle("l0", style)} {...props}>
    <header>{monthLabel}</header>
    <div className="vt-subtoolbox-calendar-weekdays">{"SMTWTFS".split("").map((day, index) => <b key={index}>{day}</b>)}</div>
    <div className="vt-subtoolbox-calendar-grid">
      {Array.from({ length: Math.max(0, startOffset) }, (_, index) => <span key={`blank-${index}`} aria-hidden="true" />)}
      {Array.from({ length: Math.max(1, days) }, (_, index) => index + 1).map((day) => <button type="button" key={day} className={selectedDay === day ? "is-selected" : ""} aria-pressed={selectedDay === day} onClick={() => onSelectDay?.(day)}><b>{day}</b></button>)}
    </div>
  </div>
)

export interface SubToolboxLoaderProps extends React.HTMLAttributes<HTMLDivElement> {
  level?: ToolboxControlLevel
  variant?: "spinner" | "dots" | "progress" | "split" | "orbit" | "bars"
  label?: React.ReactNode
}
export const SubToolboxLoader: React.FC<SubToolboxLoaderProps> = ({ level = "l0", variant = "spinner", label = "LOADING", className, style, ...props }) => (
  <div className={classes("vt-subtoolbox-loader", `is-${variant}`, className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} role="status" aria-live="polite" {...props}>
    {variant === "spinner" ? <><span className="vt-subtoolbox-loader-spinner" aria-hidden="true" /><b>{label}</b></> : null}
    {variant === "dots" ? <><span className="vt-subtoolbox-loader-dots" aria-hidden="true"><i /><i /><i /></span><b>{label}</b></> : null}
    {variant === "progress" ? <><b>{label}</b><span className="vt-subtoolbox-loader-progress" aria-hidden="true"><i /></span></> : null}
    {variant === "split" ? <><span className="vt-subtoolbox-loader-split-rail" aria-hidden="true"><i /></span><b className="vt-subtoolbox-loader-split-title">{label}</b></> : null}
    {variant === "orbit" ? <><span className="vt-subtoolbox-loader-orbit" aria-hidden="true"><i /><i /></span><b>{label}</b></> : null}
    {variant === "bars" ? <><span className="vt-subtoolbox-loader-bars" aria-hidden="true"><i /><i /><i /><i /></span><b>{label}</b></> : null}
  </div>
)

export interface SubToolboxSkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  level?: ToolboxControlLevel
  lines?: number
  variant?: "lines" | "compact" | "media"
  ratio?: "16:9" | "1:1" | "4:5"
}
export const SubToolboxSkeleton: React.FC<SubToolboxSkeletonProps> = ({
  level = "l0",
  lines = 3,
  variant = "lines",
  ratio = "16:9",
  className,
  style,
  ...props
}) => (
  <div
    className={classes("vt-subtoolbox-skeleton", `is-${variant}`, className)}
    data-vt-control-level={level}
    data-ratio={variant === "media" ? ratio : undefined}
    style={withComponentLevelStyle(level, style)}
    aria-busy="true"
    aria-label="Loading content"
    {...props}
  >
    {variant === "lines"
      ? Array.from({ length: Math.max(1, lines) }, (_, index) => (
          <span
            className="vt-subtoolbox-skeleton-line vt-subtoolbox-skeleton-shimmer"
            key={index}
            style={{ width: `${Math.max(42, 100 - index * 16)}%` }}
          />
        ))
      : null}
    {variant === "compact" ? (
      <>
        <span className="vt-subtoolbox-skeleton-compact-icon vt-subtoolbox-skeleton-shimmer" />
        <span className="vt-subtoolbox-skeleton-compact-copy">
          <i className="vt-subtoolbox-skeleton-shimmer" />
          <i className="vt-subtoolbox-skeleton-shimmer" />
        </span>
        <span className="vt-subtoolbox-skeleton-compact-action vt-subtoolbox-skeleton-shimmer" />
      </>
    ) : null}
    {variant === "media" ? (
      <>
        <span className="vt-subtoolbox-skeleton-media-frame vt-subtoolbox-skeleton-shimmer" />
        <span className="vt-subtoolbox-skeleton-media-meta">
          <i className="vt-subtoolbox-skeleton-shimmer" />
          <i className="vt-subtoolbox-skeleton-shimmer" />
          <i className="vt-subtoolbox-skeleton-shimmer" />
        </span>
      </>
    ) : null}
  </div>
)

export interface SubToolboxToastProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  level?: ToolboxControlLevel
  tone?: "info" | "success" | "warning" | "danger"
  title: React.ReactNode
  detail?: React.ReactNode
  onDismiss?: () => void
}
export const SubToolboxToast: React.FC<SubToolboxToastProps> = ({ level = "l0", tone = "info", title, detail, onDismiss, className, style, ...props }) => (
  <div className={classes("vt-subtoolbox-toast", `is-${tone}`, className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} role={tone === "danger" ? "alert" : "status"} {...props}>
    <span className="vt-subtoolbox-toast-rail" aria-hidden="true" />
    <span className="vt-subtoolbox-toast-copy"><strong>{title}</strong>{detail ? <small>{detail}</small> : null}</span>
    {onDismiss ? <button type="button" aria-label="Dismiss notification" onClick={onDismiss}>×</button> : null}
  </div>
)

export interface SubToolboxPopoverProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  level?: ToolboxControlLevel
  title?: React.ReactNode
  trigger: React.ReactNode
  children: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
}
export const SubToolboxPopover: React.FC<SubToolboxPopoverProps> = ({ level = "l0", title = "OPTIONS", trigger, children, open: controlledOpen, onOpenChange, className, style, ...props }) => {
  const [internalOpen, setInternalOpen] = React.useState(false)
  const open = controlledOpen ?? internalOpen
  const setOpen = (next: boolean) => { setInternalOpen(next); onOpenChange?.(next) }
  return (
    <div className={classes("vt-subtoolbox-popover", open && "is-open", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props}>
      <button type="button" className="vt-subtoolbox-popover-trigger" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}>{trigger}</button>
      {open ? <div className="vt-subtoolbox-popover-panel" role="dialog" aria-label={typeof title === "string" ? title : "Popover"}>
        <header><strong>{title}</strong><button type="button" aria-label="Close popover" onClick={() => setOpen(false)}>×</button></header>
        <div>{children}</div>
      </div> : null}
    </div>
  )
}

export interface SubToolboxDisclosureProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  level?: ToolboxControlLevel
  title: React.ReactNode
  icon?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}
export const SubToolboxDisclosure: React.FC<SubToolboxDisclosureProps> = ({ level = "l0", title, icon, open: controlledOpen, onOpenChange, children, className, style, ...props }) => {
  const [internalOpen, setInternalOpen] = React.useState(false)
  const open = controlledOpen ?? internalOpen
  const setOpen = (next: boolean) => { setInternalOpen(next); onOpenChange?.(next) }
  return (
    <section className={classes("vt-subtoolbox-disclosure", open && "is-open", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props}>
      <button type="button" className="vt-subtoolbox-disclosure-head" aria-expanded={open} onClick={() => setOpen(!open)}>
        {icon ? <span aria-hidden="true">{icon}</span> : null}<strong>{title}</strong><i aria-hidden="true">›</i>
      </button>
      {open ? <div className="vt-subtoolbox-disclosure-body">{children}</div> : null}
    </section>
  )
}

export interface SubToolboxDividerProps extends React.HTMLAttributes<HTMLHRElement> {
  level?: ToolboxControlLevel
}
export const SubToolboxDivider: React.FC<SubToolboxDividerProps> = ({ level = "l0", className, style, ...props }) => (
  <hr className={classes("vt-subtoolbox-divider", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props} />
)

export interface SubToolboxPaginationProps extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
  level?: ToolboxControlLevel
  page: number
  pages: number
  onPageChange?: (page: number) => void
  previousIcon?: React.ReactNode
  nextIcon?: React.ReactNode
}
export const SubToolboxPagination: React.FC<SubToolboxPaginationProps> = ({ level = "l0", page, pages, onPageChange, previousIcon = "‹", nextIcon = "›", className, style, ...props }) => {
  const total = Math.max(1, pages)
  const current = Math.min(total, Math.max(1, page))
  const visible = Array.from({ length: Math.min(total, 5) }, (_, index) => index + 1)
  return (
    <nav className={classes("vt-subtoolbox-pagination", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} aria-label="Pagination" {...props}>
      <button type="button" aria-label="Previous page" disabled={current <= 1} onClick={() => onPageChange?.(current - 1)}>{previousIcon}</button>
      {visible.map((item) => <button type="button" key={item} aria-current={current === item ? "page" : undefined} className={current === item ? "is-active" : ""} onClick={() => onPageChange?.(item)}>{item}</button>)}
      <button type="button" aria-label="Next page" disabled={current >= total} onClick={() => onPageChange?.(current + 1)}>{nextIcon}</button>
    </nav>
  )
}

export interface SubToolboxControllerSwitchProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  level?: ToolboxControlLevel
  pressed: boolean
  labelOn?: React.ReactNode
  labelOff?: React.ReactNode
}
export const SubToolboxControllerSwitch: React.FC<SubToolboxControllerSwitchProps> = ({ level = "l0", pressed, labelOn = "ON", labelOff = "OFF", className, style, type = "button", ...props }) => (
  <button type={type} className={classes("vt-subtoolbox-controller-switch", pressed && "is-on", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} aria-pressed={pressed} {...props}>
    <span className="vt-subtoolbox-controller-track" aria-hidden="true">
      <i className="vt-subtoolbox-controller-thumb"><b>{pressed ? labelOn : labelOff}</b></i>
    </span>
  </button>
)

export interface SubToolboxLedProps extends React.HTMLAttributes<HTMLDivElement> {
  level?: ToolboxControlLevel
  active?: boolean
  label?: React.ReactNode
}
const SubToolboxLedEmitter: React.FC<{ active?: boolean; bare?: boolean }> = ({ active = true, bare = false }) => (
  <span className={classes("vt-subtoolbox-led-emitter", active && "is-active", bare && "is-bare")} aria-hidden="true">
    <i className="vt-subtoolbox-led-core" />
    <i className="vt-subtoolbox-led-ripple" />
  </span>
)

export const SubToolboxLed: React.FC<SubToolboxLedProps> = ({ level = "l0", active = true, label = "ACTIVE", className, style, ...props }) => (
  <div className={classes("vt-subtoolbox-led", active && "is-active", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} role="status" aria-label={typeof label === "string" ? label : "Status"} {...props}>
    <SubToolboxLedEmitter active={active} />
    <strong>{label}</strong>
  </div>
)

export interface SubToolboxLedDotProps extends React.HTMLAttributes<HTMLDivElement> {
  level?: ToolboxControlLevel
  active?: boolean
  label?: string
}
export const SubToolboxLedDot: React.FC<SubToolboxLedDotProps> = ({ level = "l0", active = true, label = "Status light", className, style, ...props }) => (
  <div
    className={classes("vt-subtoolbox-led-dot", active && "is-active", className)}
    data-vt-control-level={level}
    style={withComponentLevelStyle(level, style)}
    role="status"
    aria-label={label}
    {...props}
  >
    <SubToolboxLedEmitter active={active} bare />
  </div>
)

export interface SubToolboxIconRailControlProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  level?: ToolboxControlLevel
  icon: React.ReactNode
  label: React.ReactNode
}
export const SubToolboxIconRailControl: React.FC<SubToolboxIconRailControlProps> = ({ level = "l0", icon, label, className, style, type = "button", ...props }) => (
  <button type={type} className={classes("vt-subtoolbox-icon-rail-control", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props}>
    <span aria-hidden="true">{icon}</span><strong>{label}</strong>
  </button>
)

export interface SubToolboxHoverCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "content"> {
  level?: ToolboxControlLevel
  trigger: React.ReactNode
  content: React.ReactNode
  forceOpen?: boolean
}
export const SubToolboxHoverCard: React.FC<SubToolboxHoverCardProps> = ({ level = "l0", trigger, content, forceOpen = false, className, style, ...props }) => {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const panelRef = React.useRef<HTMLDivElement>(null)
  const closeTimer = React.useRef<number | null>(null)
  const [hovered, setHovered] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const open = forceOpen || hovered || focused
  const position = useSubToolboxOverlayPosition(open, rootRef, panelRef, 12)
  const mergedStyle = withComponentLevelStyle(level, style)

  const cancelClose = () => {
    if (closeTimer.current != null && typeof window !== "undefined") {
      window.clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
    setHovered(true)
  }
  const scheduleClose = () => {
    if (forceOpen || typeof window === "undefined") return
    if (closeTimer.current != null) window.clearTimeout(closeTimer.current)
    closeTimer.current = window.setTimeout(() => {
      setHovered(false)
      closeTimer.current = null
    }, 90)
  }

  React.useEffect(() => () => {
    if (closeTimer.current != null && typeof window !== "undefined") window.clearTimeout(closeTimer.current)
  }, [])

  return (
    <div
      ref={rootRef}
      className={classes("vt-subtoolbox-hover-card", open && "is-open", className)}
      data-vt-control-level={level}
      style={mergedStyle}
      onMouseEnter={cancelClose}
      onMouseLeave={scheduleClose}
      {...props}
    >
      <button
        type="button"
        className="vt-subtoolbox-hover-card-trigger"
        aria-expanded={open}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        {trigger}
      </button>
      {open && position && typeof document !== "undefined" ? createPortal(
        <div
          ref={panelRef}
          className={classes("vt-subtoolbox-hover-card-panel", `is-${level}`, "is-portal-open")}
          role="note"
          data-vt-overlay="hover-card"
          data-placement={position.placement}
          data-vt-control-level={level}
          style={{
            ...withComponentLevelStyle(level, mergedStyle),
            ...(position.pairA ? { ["--pair-a" as string]: position.pairA } : {}),
            ...(position.pairB ? { ["--pair-b" as string]: position.pairB } : {}),
            position: "fixed",
            left: position.left,
            top: position.top,
          }}
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
        >
          <span className="vt-subtoolbox-hover-card-rail" aria-hidden="true" />
          <div className="vt-subtoolbox-hover-card-content">{content}</div>
        </div>,
        document.body,
      ) : null}
    </div>
  )
}

export interface SubToolboxMeterProps extends React.HTMLAttributes<HTMLDivElement> {
  level?: ToolboxControlLevel
  value: number
  max?: number
  label?: React.ReactNode
}
export const SubToolboxMeter: React.FC<SubToolboxMeterProps> = ({ level = "l0", value, max = 100, label = "METER", className, style, ...props }) => {
  const safeMax = max <= 0 ? 100 : max
  const clamped = Math.min(safeMax, Math.max(0, value))
  const pct = (clamped / safeMax) * 100
  return (
    <div className={classes("vt-subtoolbox-meter", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props}>
      <span><b>{label}</b><output>{clamped}</output></span>
      <div role="meter" aria-valuemin={0} aria-valuemax={safeMax} aria-valuenow={clamped}><i style={{ width: `${pct}%` }} /></div>
    </div>
  )
}

export interface SubToolboxAvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  level?: ToolboxControlLevel
  name: string
  src?: string
  meta?: React.ReactNode
}
export const SubToolboxAvatar: React.FC<SubToolboxAvatarProps> = ({ level = "l0", name, src, meta, className, style, ...props }) => {
  const initials = name.trim().split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase()
  return (
    <div className={classes("vt-subtoolbox-avatar", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props}>
      <span className="vt-subtoolbox-avatar-image">{src ? <img src={src} alt="" /> : <b>{initials}</b>}</span>
      <span className="vt-subtoolbox-avatar-copy"><strong>{name}</strong>{meta ? <small>{meta}</small> : null}</span>
    </div>
  )
}

export interface SubToolboxNameValueListProps extends React.HTMLAttributes<HTMLDListElement> {
  level?: ToolboxControlLevel
  items: Array<{ name: React.ReactNode; value: React.ReactNode }>
}
export const SubToolboxNameValueList: React.FC<SubToolboxNameValueListProps> = ({ level = "l0", items, className, style, ...props }) => (
  <dl className={classes("vt-subtoolbox-name-value", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props}>
    {items.map((item, index) => <React.Fragment key={index}><dt>{item.name}</dt><dd>{item.value}</dd></React.Fragment>)}
  </dl>
)

export interface SubToolboxBreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
  level?: ToolboxControlLevel
  items: Array<{ label: React.ReactNode; href?: string }>
  separator?: React.ReactNode
}
export const SubToolboxBreadcrumb: React.FC<SubToolboxBreadcrumbProps> = ({ level = "l0", items, separator = "›", className, style, ...props }) => (
  <nav className={classes("vt-subtoolbox-breadcrumb", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} aria-label="Breadcrumb" {...props}>
    <ol>{items.map((item, index) => <React.Fragment key={index}><li>{item.href ? <a href={item.href}>{item.label}</a> : <span aria-current={index === items.length - 1 ? "page" : undefined}>{item.label}</span>}</li>{index < items.length - 1 ? <li className="separator" aria-hidden="true">{separator}</li> : null}</React.Fragment>)}</ol>
  </nav>
)

export interface SubToolboxCarouselProps extends React.HTMLAttributes<HTMLDivElement> {
  level?: ToolboxControlLevel
  items: React.ReactNode[]
  index?: number
  onIndexChange?: (index: number) => void
  previousIcon?: React.ReactNode
  nextIcon?: React.ReactNode
}
export const SubToolboxCarousel: React.FC<SubToolboxCarouselProps> = ({ level = "l0", items, index: controlledIndex, onIndexChange, previousIcon = "‹", nextIcon = "›", className, style, ...props }) => {
  const [internalIndex, setInternalIndex] = React.useState(0)
  const count = Math.max(1, items.length)
  const index = Math.min(count - 1, Math.max(0, controlledIndex ?? internalIndex))
  const setIndex = (next: number) => { const normalized = ((next % count) + count) % count; setInternalIndex(normalized); onIndexChange?.(normalized) }
  return (
    <div className={classes("vt-subtoolbox-carousel", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props}>
      <button type="button" aria-label="Previous item" onClick={() => setIndex(index - 1)}>{previousIcon}</button>
      <div className="vt-subtoolbox-carousel-stage">{items[index] ?? null}</div>
      <button type="button" aria-label="Next item" onClick={() => setIndex(index + 1)}>{nextIcon}</button>
    </div>
  )
}

export interface SubToolboxCommandPaletteProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  level?: ToolboxControlLevel
  items: Array<{ id: string; label: React.ReactNode; keywords?: string }>
  onSelect?: (id: string) => void
  placeholder?: string
}
export const SubToolboxCommandPalette: React.FC<SubToolboxCommandPaletteProps> = ({ level = "l0", items, onSelect, placeholder = "SEARCH COMMANDS", className, style, ...props }) => {
  const [query, setQuery] = React.useState("")
  const normalized = query.trim().toLowerCase()
  const matches = items.filter((item) => !normalized || `${String(item.label)} ${item.keywords ?? ""}`.toLowerCase().includes(normalized))
  return (
    <div className={classes("vt-subtoolbox-command", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props}>
      <SubToolboxInput20 controlSize="micro" value={query} placeholder={placeholder} aria-label={placeholder} onChange={(event) => setQuery(event.target.value)} />
      <div role="listbox" aria-label="Commands">{matches.map((item) => <button type="button" role="option" key={item.id} onClick={() => onSelect?.(item.id)}>{item.label}</button>)}</div>
    </div>
  )
}

export const SubToolboxSurface: React.FC<React.HTMLAttributes<HTMLDivElement> & { tone?: "white" | "subtle" | "accent"; scroll?: boolean; children: React.ReactNode; level?: ToolboxControlLevel }> = ({ tone = "white", scroll = false, level, className, children, style, ...props }) => <div data-vt-control-level={level} style={withComponentLevelStyle(level, style)} className={classes("vt-subtoolbox-surface", `is-${tone}`, scroll && "is-scroll", level && "has-component-level", className)} {...props}>{children}</div>

export const SubToolboxMetric: React.FC<{ label: React.ReactNode; value: React.ReactNode; className?: string; level?: ToolboxControlLevel; style?: React.CSSProperties }> = ({ label, value, className, level, style }) => <SubToolboxSurface level={level} className={classes("vt-subtoolbox-metric", className)} style={style}><div className="vt-subtoolbox-metric-label">{label}</div><div className="vt-subtoolbox-metric-value">{value}</div></SubToolboxSurface>

export const SubToolboxOutputCard: React.FC<Omit<React.HTMLAttributes<HTMLElement>, "title"> & { title: React.ReactNode; icon?: React.ReactNode; badge?: React.ReactNode; action?: React.ReactNode; scroll?: boolean; children: React.ReactNode; level?: ToolboxControlLevel }> = ({ title, icon, badge, action, scroll = false, level, className, children, style, ...props }) => <article data-vt-control-level={level} className={classes("vt-subtoolbox-output", scroll && "is-scroll", level && "has-component-level", className)} style={withComponentLevelStyle(level, style)} {...props}><header className="vt-subtoolbox-output-header"><div className="vt-subtoolbox-output-title">{icon ? <span aria-hidden="true">{icon}</span> : null}<span>{title}</span></div>{action ?? (badge ? <span className="vt-subtoolbox-output-badge">{badge}</span> : null)}</header><div className="vt-subtoolbox-output-body">{children}</div></article>

/* Canonical Toolbox upload primitive: Tight Reveal (#05).
 * Seven flush nested bands replace the legacy dashed drop-zone treatment. */
export const SubToolboxFileTarget: React.FC<{
  label: React.ReactNode
  icon?: React.ReactNode
  accept?: string
  multiple?: boolean
  minHeight?: number
  onFiles?: (files: FileList | null) => void
  className?: string
  level?: ToolboxControlLevel
  style?: React.CSSProperties
  preview?: string | null
  file?: File | null
  tooltip?: string
  previewAlt?: string
}> = ({
  label, icon, accept, multiple = false, minHeight = 220, onFiles,
  className, level, style, preview, file, tooltip = "Click or drop a file to upload or change it.",
  previewAlt = "Uploaded file preview",
}) => {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = React.useState(false)
  const [internalFile, setInternalFile] = React.useState<File | null>(null)
  const effectiveFile = file === undefined ? internalFile : file
  const [localPreview, setLocalPreview] = React.useState<string | null>(null)
  React.useEffect(() => {
    if (!effectiveFile || !(effectiveFile.type.startsWith("image/") || effectiveFile.type.startsWith("video/"))) {
      setLocalPreview(null)
      return
    }
    const url = URL.createObjectURL(effectiveFile)
    setLocalPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [effectiveFile])
  const resolvedPreview = preview || localPreview
  const isVideo = Boolean(effectiveFile?.type.startsWith("video/") || (!effectiveFile && accept?.includes("video")))
  const handleFiles = (files: FileList | null) => {
    const first = files?.[0] || null
    if (file === undefined) setInternalFile(first)
    onFiles?.(files)
  }
  const choose = () => inputRef.current?.click()
  const iconNode = icon || <Upload size={28} strokeWidth={3} />
  return <SubToolboxSurface
    level={level}
    className={classes("vt-subtoolbox-file-target", "vt-upload-tight-reveal", resolvedPreview && "has-preview", dragging && "is-dragging", className)}
    style={{ ...style, ["--vt-upload-target-min-height" as string]: `${minHeight}px` } as React.CSSProperties}
  >
    <input ref={inputRef} type="file" accept={accept} multiple={multiple} className="hidden" onChange={(event) => { handleFiles(event.target.files); event.currentTarget.value = "" }} />
    <button
      type="button"
      className="vt-subtoolbox-file-target-button"
      title={tooltip}
      aria-label={typeof label === "string" ? `${label}. ${tooltip}` : tooltip}
      onClick={choose}
      onDragEnter={(e) => { e.preventDefault(); setDragging(true) }}
      onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
      onDragLeave={(e) => { e.preventDefault(); setDragging(false) }}
      onDrop={(e) => { e.preventDefault(); setDragging(false); if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files) }}
    >
      <span className="vt-upload-tight-reveal-layers" aria-hidden="true">{[7,6,5,4,3,2,1].map((layer) => <span key={layer} className={`vt-upload-tight-reveal-layer is-l${layer}`} />)}</span>
      {resolvedPreview ? (
        <span className="vt-upload-preview-frame" aria-hidden="true">
          {isVideo ? <video src={resolvedPreview} muted playsInline preload="metadata" onLoadedMetadata={event => { try { event.currentTarget.currentTime = 0.1 } catch { /* Browser may not seek until data is ready. */ } }} /> : <img src={resolvedPreview} alt={previewAlt} />}
        </span>
      ) : null}
      <span className={classes("vt-upload-tight-reveal-center", resolvedPreview && "has-preview")}>
        <span className="vt-subtoolbox-file-target-icon" aria-hidden="true">{iconNode}</span>
        {!resolvedPreview ? <span className="vt-upload-tight-reveal-label">{label}</span> : null}
      </span>
      <span className="vt-upload-target-tooltip" role="tooltip">{tooltip}</span>
    </button>
  </SubToolboxSurface>
}


const DEFAULT_STATE_COPY: Record<SubToolboxState, string> = { loading: "Loading…", ready: "Ready.", empty: "Nothing to show yet.", "filtered-empty": "No results match the current filters.", disconnected: "Connect your channel to load this.", blocked: "A required connection is unavailable.", stale: "This information may be out of date.", permission: "You do not have access to this.", error: "This section could not be loaded." }
export const SubToolboxStatePanel: React.FC<{ state: SubToolboxState; message?: React.ReactNode; action?: React.ReactNode; className?: string; level?: ToolboxControlLevel; style?: React.CSSProperties }> = ({ state, message, action, className, level, style }) => { const urgent = state === "error" || state === "blocked"; const copy = message ?? DEFAULT_STATE_COPY[state]; return <section className={classes("vt-subtoolbox-state", `is-${state}`, typeof copy === "string" && "has-studio-text-box", level && "has-component-level", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} data-subtoolbox-state={state} role={urgent ? "alert" : "status"} aria-live={urgent ? "assertive" : "polite"}>{typeof copy === "string" ? <StudioTextBox size="standard">{copy}</StudioTextBox> : <div>{copy}</div>}{action}</section> }


export interface SubToolboxScrollbarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  level?: ToolboxControlLevel
  orientation?: "horizontal" | "vertical"
  value: number
  onValueChange?: (value: number) => void
  decrementIcon?: React.ReactNode
  incrementIcon?: React.ReactNode
}
export const SubToolboxScrollbar: React.FC<SubToolboxScrollbarProps> = ({ level = "l0", orientation = "horizontal", value, onValueChange, decrementIcon, incrementIcon, className, style, ...props }) => {
  const clamped = Math.min(100, Math.max(0, value))
  const resolvedDecrementIcon = decrementIcon ?? (orientation === "horizontal" ? "←" : "↑")
  const resolvedIncrementIcon = incrementIcon ?? (orientation === "horizontal" ? "→" : "↓")
  return (
    <div className={classes("vt-subtoolbox-scrollbar", `is-${orientation}`, className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props}>
      <button type="button" aria-label={orientation === "horizontal" ? "Scroll left" : "Scroll up"} onClick={() => onValueChange?.(Math.max(0, clamped - 10))}>{resolvedDecrementIcon}</button>
      <div className="vt-subtoolbox-scrollbar-track"><span style={orientation === "horizontal" ? { left: `${clamped * .58}%` } : { top: `${clamped * .58}%` }} /></div>
      <button type="button" aria-label={orientation === "horizontal" ? "Scroll right" : "Scroll down"} onClick={() => onValueChange?.(Math.min(100, clamped + 10))}>{resolvedIncrementIcon}</button>
    </div>
  )
}

export interface SubToolboxMetricStripProps extends React.HTMLAttributes<HTMLDivElement> {
  level?: ToolboxControlLevel
  items: Array<{ label: React.ReactNode; value: React.ReactNode }>
}
export const SubToolboxMetricStrip: React.FC<SubToolboxMetricStripProps> = ({ level = "l0", items, className, style, ...props }) => (
  <div className={classes("vt-subtoolbox-metric-strip", className)} data-vt-control-level={level} style={{ ...(withComponentLevelStyle(level, style) ?? {}), ["--vt-metric-count" as string]: Math.max(1, items.length) } as React.CSSProperties} {...props}>
    {items.map((item, index) => <span key={index}><b>{item.label}</b><strong>{item.value}</strong></span>)}
  </div>
)

export interface SubToolboxDataStatsProps extends React.HTMLAttributes<HTMLDivElement> {
  level?: ToolboxControlLevel
  label: React.ReactNode
  value: React.ReactNode
  delta?: React.ReactNode
  variant?: "standard" | "two-color" | "monochrome" | "tiny"
}
export const SubToolboxDataStats: React.FC<SubToolboxDataStatsProps> = ({ level = "l0", label, value, delta, variant = "standard", className, style, ...props }) => (
  <div className={classes("vt-subtoolbox-data-stats", `is-${variant}`, className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} {...props}>
    <small>{label}</small><strong>{value}</strong>{delta != null ? <span>{delta}</span> : null}
  </div>
)

export type SubToolboxVaultAssetKind = "landscape" | "portrait" | "audio" | "document"
export interface SubToolboxVaultAssetProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  level?: ToolboxControlLevel
  kind: SubToolboxVaultAssetKind
  title: React.ReactNode
  onTitleChange?: (title: string) => void
  titleAriaLabel?: string
  preview?: React.ReactNode
  previewAspectRatio?: number
  tags?: React.ReactNode
  notes?: React.ReactNode
  icon?: React.ReactNode
  selected?: boolean
  onSelectedChange?: (selected: boolean) => void
  onRemove?: () => void
  removeIcon?: React.ReactNode
}
export const SubToolboxVaultAsset: React.FC<SubToolboxVaultAssetProps> = ({
  level = "l0",
  kind,
  title,
  onTitleChange,
  titleAriaLabel,
  preview,
  previewAspectRatio,
  tags,
  notes,
  icon,
  selected = false,
  onSelectedChange,
  onRemove,
  removeIcon = "×",
  className,
  style,
  ...props
}) => {
  const editableTitle = typeof title === "string" && Boolean(onTitleChange)
  const [titleDraft, setTitleDraft] = React.useState(typeof title === "string" ? title : "")
  React.useEffect(() => {
    if (typeof title === "string") setTitleDraft(title)
  }, [title])
  const commitTitle = () => {
    const next = titleDraft.trim()
    if (next && typeof title === "string" && next !== title) onTitleChange?.(next)
    else if (!next && typeof title === "string") setTitleDraft(title)
  }

  const safeRatio = Number.isFinite(previewAspectRatio)
    ? Math.min(16 / 9, Math.max(9 / 16, Number(previewAspectRatio)))
    : kind === "portrait" ? 9 / 16 : 16 / 9
  const normalized = (safeRatio - 9 / 16) / (16 / 9 - 9 / 16)
  const previewShare = kind === "audio" || kind === "document"
    ? 44
    : Math.round(42 + normalized * 18)

  const mergedStyle = {
    ...(withComponentLevelStyle(level, style) ?? {}),
    ["--vt-vault-preview-share" as string]: `${previewShare}%`,
  } as React.CSSProperties

  return (
    <article
      className={classes("vt-subtoolbox-vault-asset", `is-${kind}`, selected && "is-selected", className)}
      data-vt-control-level={level}
      style={mergedStyle}
      {...props}
    >
      <header>
        <button type="button" className="select" aria-pressed={selected} aria-label="Select asset" onClick={() => onSelectedChange?.(!selected)}><span /></button>
        {editableTitle ? (
          <SubToolboxInput20
            controlSize="micro"
            className="vt-subtoolbox-vault-title-input"
            value={titleDraft}
            aria-label={titleAriaLabel ?? `Edit title ${String(title)}`}
            onChange={(event) => setTitleDraft(event.target.value)}
            onBlur={commitTitle}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur()
              if (event.key === "Escape") {
                setTitleDraft(typeof title === "string" ? title : "")
                event.currentTarget.blur()
              }
            }}
          />
        ) : <strong>{title}</strong>}
      </header>
      <div className="vt-subtoolbox-vault-body">
        <div className="vt-subtoolbox-vault-preview">{preview ?? icon}</div>
        <div className="vt-subtoolbox-vault-meta">
          <div className="tags">{tags ?? "ASSET"}</div>
          <div className="notes">{notes ?? "NOTES"}</div>
        </div>
      </div>
      {onRemove ? <button type="button" className="remove" aria-label="Remove asset" onClick={onRemove}>{removeIcon}</button> : null}
    </article>
  )
}

export interface SubToolboxTreeNode {
  id: string
  label: React.ReactNode
  icon?: React.ReactNode
  secondaryIcon?: React.ReactNode
  children?: SubToolboxTreeNode[]
}
export interface SubToolboxTreeProps extends React.HTMLAttributes<HTMLDivElement> {
  level?: ToolboxControlLevel
  nodes: SubToolboxTreeNode[]
  defaultOpenIds?: string[]
}
export const SubToolboxTree: React.FC<SubToolboxTreeProps> = ({ level = "l0", nodes, defaultOpenIds = [], className, style, ...props }) => {
  const [openIds, setOpenIds] = React.useState<string[]>(defaultOpenIds)
  const toggle = (id: string) => setOpenIds((ids) => ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id])
  const renderNodes = (items: SubToolboxTreeNode[], depth = 0): React.ReactNode => items.map((node) => {
    const hasChildren = Boolean(node.children?.length)
    const open = openIds.includes(node.id)
    const opacity = `${Math.max(20, 50 - depth * 15)}%`
    return <React.Fragment key={node.id}>
      <button
        type="button"
        className="vt-subtoolbox-tree-row"
        data-depth={depth}
        style={{ ["--vt-tree-depth" as string]: depth, ["--vt-tree-row-opacity" as string]: opacity } as React.CSSProperties}
        aria-expanded={hasChildren ? open : undefined}
        onClick={() => hasChildren && toggle(node.id)}
      >
        <span className="vt-subtoolbox-tree-icon is-primary" aria-hidden="true">{node.icon ?? (hasChildren ? (open ? "−" : "+") : "·")}</span>
        {depth > 0 ? <span className="vt-subtoolbox-tree-icon is-secondary" aria-hidden="true">{node.secondaryIcon ?? (hasChildren ? (open ? "−" : "+") : "·")}</span> : null}
        <strong>{node.label}</strong>
      </button>
      {hasChildren && open ? <div className="vt-subtoolbox-tree-children">{renderNodes(node.children ?? [], depth + 1)}</div> : null}
    </React.Fragment>
  })
  return <div className={classes("vt-subtoolbox-tree", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} role="tree" {...props}>{renderNodes(nodes)}</div>
}

export interface SubToolboxAspectRatioFrameProps extends React.HTMLAttributes<HTMLDivElement> {
  level?: ToolboxControlLevel
  ratio?: "16:9" | "9:16" | "1:1"
  label?: React.ReactNode
  children?: React.ReactNode
}
export const SubToolboxAspectRatioFrame: React.FC<SubToolboxAspectRatioFrameProps> = ({ level = "l0", ratio = "16:9", label, children, className, style, ...props }) => (
  <div className={classes("vt-subtoolbox-aspect-frame", className)} data-vt-control-level={level} data-ratio={ratio} style={withComponentLevelStyle(level, style)} {...props}>
    <div className="vt-subtoolbox-aspect-frame-canvas">{children}</div>
    {label ? <strong className="vt-subtoolbox-aspect-frame-label">{label}</strong> : null}
  </div>
)

export interface SubToolboxToolbarProps extends React.HTMLAttributes<HTMLDivElement> {
  level?: ToolboxControlLevel
  leading?: React.ReactNode
  trailing?: React.ReactNode
  children?: React.ReactNode
}
export const SubToolboxToolbar: React.FC<SubToolboxToolbarProps> = ({ level = "l0", leading, trailing, children, className, style, ...props }) => (
  <div className={classes("vt-subtoolbox-toolbar", className)} data-vt-control-level={level} style={withComponentLevelStyle(level, style)} role="toolbar" {...props}>
    {leading ? <div className="vt-subtoolbox-toolbar-leading">{leading}</div> : null}
    <div className="vt-subtoolbox-toolbar-main">{children}</div>
    {trailing ? <div className="vt-subtoolbox-toolbar-trailing">{trailing}</div> : null}
  </div>
)

export * from "./SubToolboxMediaPrimitives"

export * from "./SubToolboxWorkflowPrimitives"

/** A weighted, multi-section timeline used by Script Architect and reusable in other editors. */
export interface SubToolboxScriptBarSegment {
  id: string
  label: string
  minutes: number
  words?: number
  color: string
  durationLabel?: string
}

export interface SubToolboxScriptBarProps extends React.HTMLAttributes<HTMLDivElement> {
  segments: SubToolboxScriptBarSegment[]
  level?: ToolboxControlLevel
  onSegmentSelect?: (segmentId: string) => void
  selectedSegmentId?: string | null
}

export const SubToolboxScriptBar: React.FC<SubToolboxScriptBarProps> = ({
  segments,
  level = "l1",
  onSegmentSelect,
  selectedSegmentId = null,
  className,
  style,
  ...props
}) => (
  <div
    className={classes("vt-subtoolbox-script-bar", "flex w-full min-w-0 overflow-hidden rounded-xl border-[3px] border-black bg-white", className)}
    data-vt-control-level={level}
    role={onSegmentSelect ? "group" : "list"}
    aria-label={props["aria-label"] || "Script section timeline"}
    style={withComponentLevelStyle(level, style)}
    {...props}
  >
    {segments.map((segment, index) => {
      const content = (
        <>
          <span className="block truncate text-[9px] font-black uppercase leading-tight">{segment.label}</span>
          <span className="block text-[10px] font-black leading-tight">{segment.durationLabel || `${segment.minutes} MIN`}</span>
        </>
      )
      const sharedClass = classes(
        "flex min-w-0 flex-col justify-center gap-1 border-r-[3px] border-black px-2 py-2 text-left last:border-r-0",
        selectedSegmentId === segment.id && "ring-2 ring-inset ring-black",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-5px] focus-visible:outline-black",
      )
      const sharedStyle = { flex: Math.max(0.4, segment.minutes), backgroundColor: segment.color }
      const label = `${segment.label}, ${segment.durationLabel || `${segment.minutes} minutes`}${typeof segment.words === "number" ? `, ${segment.words} words` : ""}`
      return onSegmentSelect ? (
        <button
          key={segment.id}
          type="button"
          className={sharedClass}
          style={sharedStyle}
          title={label}
          aria-label={label}
          aria-pressed={selectedSegmentId === segment.id}
          onClick={() => onSegmentSelect(segment.id)}
        >{content}</button>
      ) : (
        <div key={segment.id} role="listitem" className={sharedClass} style={sharedStyle} title={label}>{content}</div>
      )
    })}
  </div>
)

/** Backward-compatible exports. Studio Controls owns implementation and CSS. */
export type SubToolboxControlSkin = import("../../studio-ui/primitives/StudioControls").StudioControlSkin;
export type SubToolbox44ControlProps = import("../../studio-ui/primitives/StudioControls").StudioControlButtonProps;
export type SubToolbox44ChoiceKind = import("../../studio-ui/primitives/StudioControls").StudioChoiceKind;
export type SubToolbox44ChoiceProps = import("../../studio-ui/primitives/StudioControls").StudioChoiceProps;
export type SubToolbox44WordToggleProps = import("../../studio-ui/primitives/StudioControls").StudioWordToggleProps;
export { Studioswitch as SubToolbox44Switch, StudioChoice as SubToolbox44Choice, Studiotoggle as SubToolbox44WordToggle } from "../../studio-ui/primitives/StudioControls";
