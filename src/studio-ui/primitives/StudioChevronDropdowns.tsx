import React from "react"
import { ChevronDown, Sparkles } from "lucide-react"
import { STUDIO_DROPDOWN_TOKENS, type StudioControlInteractiveSize } from "../tokens"
import { useStudioMenuPresence } from "./useStudioMenuPresence"
import "../../styles/studio-chevron-dropdowns.css"

export interface StudioChevronDropdownOption {
  value: string
  label: string
  disabled?: boolean
}

export interface StudioChevronDropdownProps {
  /** Accessible name for the trigger and its listbox. */
  label: string
  options: readonly StudioChevronDropdownOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  disabled?: boolean
  sizeVariant?: StudioControlInteractiveSize
  className?: string
  id?: string
}

export interface StudioIconChevronDropdownProps extends StudioChevronDropdownProps {
  /** Left split icon section; defaults to a sparkle glyph. */
  icon?: React.ReactNode
}

type ChevronDropdownVariant = "chevron-left" | "chevron-right" | "icon-chevron"

type CoreProps = StudioChevronDropdownProps & { variant: ChevronDropdownVariant; icon?: React.ReactNode }

const ChevronDropdownCore: React.FC<CoreProps> = ({
  variant,
  icon,
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = "SELECT",
  disabled = false,
  sizeVariant = "standard",
  className = "",
  id,
}) => {
  const [open, setOpen] = React.useState(false)
  const [internalValue, setInternalValue] = React.useState(defaultValue ?? "")
  const presence = useStudioMenuPresence(open && !disabled)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const listId = React.useId()
  const controlled = value !== undefined
  const current = controlled ? value : internalValue
  const selected = options.find(option => option.value === current)

  const close = (restoreFocus: boolean) => {
    setOpen(false)
    if (restoreFocus) triggerRef.current?.focus()
  }

  React.useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [open])

  const choose = (next: string) => {
    if (!controlled) setInternalValue(next)
    onValueChange?.(next)
    close(true)
  }

  const onMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") { event.preventDefault(); close(true); return }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
    const rows = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("[role=option]:not(:disabled)"))
    const index = rows.indexOf(document.activeElement as HTMLButtonElement)
    event.preventDefault()
    if (event.key === "ArrowDown") rows[Math.min(rows.length - 1, index + 1)]?.focus()
    else rows[Math.max(0, index - 1)]?.focus()
  }

  const chevron = (
    <span className={`vt-studio-chevron-dropdown__rail vt-studio-chevron-dropdown__rail--chevron vt-studio-chevron-dropdown__rail--${variant === "chevron-left" ? "start" : "end"}`} aria-hidden="true" data-vt-studio-dropdown-chevron="true" data-vt-studio-split-rail data-vt-split-icon-section data-rail={variant === "chevron-left" ? "start" : "end"}>
      <ChevronDown size={STUDIO_DROPDOWN_TOKENS.chevronSize[sizeVariant]} strokeWidth={STUDIO_DROPDOWN_TOKENS.chevronStroke[sizeVariant]} />
    </span>
  )

  return (
    <div
      ref={rootRef}
      className={`vt-studio-dropdown vt-studio-chevron-dropdown is-${variant} ${className}`.trim()}
      data-vt-studio-dropdown
      data-vt-studio-control="true"
      data-vt-studio-control-family="dropdown"
      data-vt-studio-dropdown-variant={variant}
      data-size={sizeVariant}
      data-open={open ? "true" : "false"}
    >
      <button
        ref={triggerRef}
        id={id}
        type="button"
        data-vt-studio-control="true"
        data-size={sizeVariant}
        data-dropdown-trigger="true"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        disabled={disabled}
        onClick={() => (open ? close(false) : setOpen(true))}
        onKeyDown={event => { if (event.key === "ArrowDown" && !disabled) { event.preventDefault(); setOpen(true) } }}
      >
        {variant === "chevron-left" ? chevron : null}
        {variant === "icon-chevron" ? (
          <span className="vt-studio-chevron-dropdown__rail vt-studio-chevron-dropdown__rail--icon vt-studio-chevron-dropdown__rail--start" aria-hidden="true" data-vt-studio-split-rail data-vt-split-icon-section data-rail="start">
            {icon ?? <Sparkles />}
          </span>
        ) : null}
        <span className="vt-studio-chevron-dropdown__label">{selected?.label ?? placeholder}</span>
        {variant !== "chevron-left" ? chevron : null}
      </button>
      {presence.mounted && !disabled ? (
        <div
          id={listId}
          className="vt-studio-dropdown-menu"
          role="listbox"
          aria-label={label}
          data-size={sizeVariant}
          data-state={presence.state}
          aria-hidden={open ? undefined : true}
          onKeyDown={onMenuKeyDown}
        >
          {options.map(option => (
            <button
              key={option.value}
              type="button"
              role="option"
              className="vt-studio-dropdown-option"
              data-vt-studio-control="true"
              data-size={sizeVariant}
              data-selected={option.value === current || undefined}
              aria-selected={option.value === current}
              disabled={option.disabled}
              onClick={() => choose(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

/** Dropdown with the chevron in a split-left section; the label fills the rest. */
export const StudioChevronLeftDropdown: React.FC<StudioChevronDropdownProps> = props => <ChevronDropdownCore {...props} variant="chevron-left" />
StudioChevronLeftDropdown.displayName = "StudioChevronLeftDropdown"

/** Dropdown with the chevron in a split-right section. */
export const StudioChevronRightDropdown: React.FC<StudioChevronDropdownProps> = props => <ChevronDropdownCore {...props} variant="chevron-right" />
StudioChevronRightDropdown.displayName = "StudioChevronRightDropdown"

/** Double split dropdown: icon in the split-left section, chevron in the split-right section. */
export const StudioIconChevronDropdown: React.FC<StudioIconChevronDropdownProps> = ({ icon, ...props }) => (
  <ChevronDropdownCore {...props} variant="icon-chevron" icon={icon} />
)
StudioIconChevronDropdown.displayName = "StudioIconChevronDropdown"
