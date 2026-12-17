import React from "react"
import { Calendar, ChevronDown, Clock, Eye, Search, X } from "lucide-react"
import { VT_SPECTRUM_PALETTE_06 } from "../../styles/toolboxPalette"
import { STUDIO_DROPDOWN_TOKENS, type StudioControlInteractiveSize } from "../tokens"
import { StudioDoubleSplitTextInput, StudioSplitShell } from "./StudioControls"
import { StudioLabeledDoubleSideToggle } from "./StudioLabeledDoubleSideToggle"
import { StudioSplitLeftSpectrumTag } from "./StudioSplitLeftSpectrumTag"
import { useStudioMenuPresence } from "./useStudioMenuPresence"
import "../../styles/studio-video-catalog-dropdown.css"

/** Catalog record shown by StudioVideoCatalogDropdown. */
export interface StudioVideoOption {
  id: string
  title: string
  thumbnailUrl?: string | null
  duration?: string
  metadata?: string
  status?: string
  /** Catalog statistics rendered as the stacked spectrum tag column on each row. */
  viewCount?: string
  publishedAt?: string
  /** Format bracket used by the mini format side toggle. */
  format?: "short" | "long"
}

export interface StudioVideoCatalogDropdownProps {
  /** Accessible name for the control and its listbox. */
  label: string
  /** Caller-owned catalog records; the dropdown performs no data fetching. */
  options: readonly StudioVideoOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  searchPlaceholder?: string
  disabled?: boolean
  loading?: boolean
  emptyMessage?: string
  sizeVariant?: StudioControlInteractiveSize
  className?: string
  id?: string
  /** Closed-trigger height multiplier; the search bar and menu rows keep their tier height. */
  closedHeightScale?: number
  formatFilter?: string
  onFormatFilterChange?: (value: string) => void
  sortBy?: string
  onSortByChange?: (value: string) => void
}

export const STUDIO_VIDEO_FORMAT_OPTIONS = ["ALL VIDEOS", "SHORTS ONLY", "LONG FORM ONLY"] as const
export const STUDIO_VIDEO_SORT_OPTIONS = ["DATE", "VIEWS", "LENGTH", "TITLE"] as const

/**
 * Stand-in for a missing thumbnail: a 16:9 spectrum-tinted frame with a play mark and a simple
 * landscape. `tone` indexes the 12-colour spectrum so rows stay distinguishable.
 */
export const StudioVideoStandIn: React.FC<{ tone?: number }> = ({ tone = 0 }) => {
  const base = VT_SPECTRUM_PALETTE_06[((tone % 12) + 12) % 12]
  const accent = VT_SPECTRUM_PALETTE_06[(((tone + 4) % 12) + 12) % 12]
  return (
    <svg className="vt-studio-video-catalog-standin" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width="160" height="90" fill={base} />
      <circle cx="124" cy="24" r="10" fill={accent} stroke="#000" strokeWidth="3" />
      <path d="M0 90 L0 66 L34 38 L62 62 L92 34 L160 80 L160 90 Z" fill={accent} stroke="#000" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="80" cy="45" r="17" fill="#fff" stroke="#000" strokeWidth="3" />
      <path d="M75 37 L90 45 L75 53 Z" fill="#000" />
    </svg>
  )
}

const Thumb: React.FC<{ video?: StudioVideoOption; tone?: number }> = ({ video, tone = 0 }) =>
  video?.thumbnailUrl
    ? <img src={video.thumbnailUrl} alt="" draggable={false} />
    : <StudioVideoStandIn tone={tone} />

/**
 * Searchable dropdown for a creator's video catalog. Same trigger and menu chrome as the
 * StudioDropdown split-left variant; the left split is a 16:9 thumbnail section, the menu
 * opens with a fixed double-split search input (X clear on the left, magnifier on the right), and options are full-width split-left rows: a
 * flush-left thumbnail section with a single vertical divider (no box, no left gap) and up to two
 * lines of title. The selected row is shown by its colour fill alone (no check mark). The closed
 * trigger switches to the same two-line row typography when its title is too long for one line.
 */
export const StudioVideoCatalogDropdown: React.FC<StudioVideoCatalogDropdownProps> = ({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = "SELECT A VIDEO",
  searchPlaceholder = "SEARCH BY TITLE",
  disabled = false,
  loading = false,
  emptyMessage = "NO VIDEOS FOUND",
  sizeVariant = "standard",
  className = "",
  id,
  closedHeightScale = 1.75,
  formatFilter,
  onFormatFilterChange,
  sortBy,
  onSortByChange,
}) => {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [internalValue, setInternalValue] = React.useState(defaultValue ?? "")
  const menuPresence = useStudioMenuPresence(open && !disabled)
  const [internalFormat, setInternalFormat] = React.useState<string>(STUDIO_VIDEO_FORMAT_OPTIONS[0])
  const [internalSort, setInternalSort] = React.useState<string>(STUDIO_VIDEO_SORT_OPTIONS[0])
  const activeFormat = formatFilter ?? internalFormat
  const activeSort = sortBy ?? internalSort
  const setFormat = (next: string) => {
    if (formatFilter === undefined) setInternalFormat(next)
    onFormatFilterChange?.(next)
  }
  const setSort = (next: string) => {
    if (sortBy === undefined) setInternalSort(next)
    onSortByChange?.(next)
  }
  const rootRef = React.useRef<HTMLDivElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const searchRef = React.useRef<HTMLInputElement>(null)
  const titleRef = React.useRef<HTMLSpanElement>(null)
  const listId = React.useId()
  const controlled = value !== undefined
  const currentValue = controlled ? value : internalValue
  const selected = options.find(option => option.id === currentValue)
  const needle = query.trim().toLocaleLowerCase()
  const matchesQuery = needle ? options.filter(option => option.title.toLocaleLowerCase().includes(needle)) : [...options]
  const matchesFormat = matchesQuery.filter(option => {
    if (activeFormat === "SHORTS ONLY") return option.format === "short"
    if (activeFormat === "LONG FORM ONLY") return option.format === "long"
    return true
  })
  const parseSeconds = (duration?: string) => {
    if (!duration) return 0
    return duration.split(":").reduce((total, part) => total * 60 + (Number.parseFloat(part) || 0), 0)
  }
  const parseViews = (views?: string) => {
    if (!views) return 0
    const numeric = Number.parseFloat(views.replace(/[^0-9.]/g, ""))
    if (!Number.isFinite(numeric)) return 0
    return /m/i.test(views) ? numeric * 1_000_000 : /k/i.test(views) ? numeric * 1_000 : numeric
  }
  const formatViewCount = (raw?: string) => {
    const numeric = parseViews(raw)
    if (!Number.isFinite(numeric) || numeric <= 0) return "0"
    const trim = (value: number) => (value >= 100 ? String(Math.round(value)) : value >= 10 ? String(Math.round(value)) : value.toFixed(1))
    if (numeric < 1000) return String(Math.round(numeric)).slice(0, 3)
    if (numeric < 1_000_000) return `${trim(numeric / 1_000)}K`
    if (numeric < 1_000_000_000) return `${trim(numeric / 1_000_000)}M`
    return `${trim(numeric / 1_000_000_000)}B`
  }
  const formatDate = (raw?: string) => {
    if (!raw) return "--/--/--"
    const parsed = new Date(raw)
    if (Number.isNaN(parsed.getTime())) return raw
    return `${parsed.getMonth() + 1}/${parsed.getDate()}/${String(parsed.getFullYear()).slice(2)}`
  }
  /** Short length: 1 min 30 secs is "1:30" (not "00:01:30"); hours appear only when present ("1:05:09"). */
  const formatClock = (raw?: string) => {
    if (!raw) return "-:--"
    const parts = raw.split(":").map(part => part.trim())
    if (!parts.length || parts.some(part => part === "" || Number.isNaN(Number(part)))) return raw
    const pad = (value: number) => String(value).padStart(2, "0")
    const numbers = parts.map(Number)
    const [hours, minutes, seconds] = numbers.length >= 3 ? numbers : numbers.length === 2 ? [0, numbers[0], numbers[1]] : [0, 0, numbers[0]]
    if (hours > 0) return `${hours}:${pad(minutes)}:${pad(seconds)}`
    return `${minutes}:${pad(seconds)}`
  }
  const visible = matchesFormat.slice().sort((a, b) => {
    if (activeSort === "VIEWS") return parseViews(b.viewCount) - parseViews(a.viewCount)
    if (activeSort === "LENGTH") return parseSeconds(b.duration) - parseSeconds(a.duration)
    if (activeSort === "TITLE") return a.title.localeCompare(b.title)
    return String(b.publishedAt ?? "").localeCompare(String(a.publishedAt ?? ""))
  })

  const triggerTitle = selected?.title ?? placeholder

  // Closed trigger: one line at full size; when the title does not fit, switch to the open-row
  // style (half size, up to two lines). Set directly on the node so measuring never re-renders.
  React.useLayoutEffect(() => {
    const el = titleRef.current
    if (!el) return
    const measure = () => {
      el.removeAttribute("data-two-line")
      if (el.scrollWidth > el.clientWidth + 1) el.setAttribute("data-two-line", "true")
    }
    measure()
    if (typeof ResizeObserver === "undefined" || !el.parentElement) return
    const observer = new ResizeObserver(measure)
    observer.observe(el.parentElement)
    return () => observer.disconnect()
  }, [triggerTitle, sizeVariant])

  const close = (restoreFocus: boolean) => {
    setOpen(false)
    setQuery("")
    if (restoreFocus) triggerRef.current?.focus()
  }

  React.useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) { setOpen(false); setQuery("") }
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [open])

  React.useEffect(() => { if (open) searchRef.current?.focus() }, [open])

  const choose = (next: string) => {
    if (!controlled) setInternalValue(next)
    onValueChange?.(next)
    close(true)
  }

  const clearSearch = () => {
    setQuery("")
    searchRef.current?.focus()
  }

  const onMenuKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") { event.preventDefault(); close(true); return }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
    const rows = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("[role=option]"))
    const index = rows.indexOf(document.activeElement as HTMLButtonElement)
    event.preventDefault()
    if (event.key === "ArrowDown") rows[Math.min(rows.length - 1, index + 1)]?.focus()
    else if (index <= 0) searchRef.current?.focus()
    else rows[index - 1]?.focus()
  }

  const chevron = (
    <ChevronDown size={STUDIO_DROPDOWN_TOKENS.chevronSize[sizeVariant]} strokeWidth={STUDIO_DROPDOWN_TOKENS.chevronStroke[sizeVariant]} />
  )

  return (
    <div
      ref={rootRef}
      className={`vt-studio-dropdown is-split-left vt-studio-video-catalog-dropdown ${className}`.trim()}
      data-vt-studio-dropdown
      data-vt-studio-control="true"
      data-vt-studio-control-family="dropdown"
      data-vt-studio-dropdown-variant="video-catalog"
      data-size={sizeVariant}
      data-open={open ? "true" : "false"}
      style={{ "--vt-video-catalog-closed-scale": String(closedHeightScale) } as React.CSSProperties}
    >
      <button
        ref={triggerRef}
        id={id}
        type="button"
        data-vt-studio-control="true"
        data-size={sizeVariant}
        data-dropdown-trigger="true"
        data-vt-studio-split="left"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        disabled={disabled}
        onClick={() => (open ? close(false) : setOpen(true))}
        onKeyDown={event => { if (event.key === "ArrowDown" && !disabled) { event.preventDefault(); setOpen(true) } }}
      >
        <StudioSplitShell
          layout="double"
          sizeVariant={sizeVariant}
          iconLeft={<Thumb video={selected} tone={Math.max(0, options.indexOf(selected as StudioVideoOption))} />}
          iconRight={chevron}
          faceOnly
          railClassName="vt-studio-dropdown-split-rail"
          leftRailClassName="vt-studio-video-catalog-thumb"
          leftRailProps={{ "aria-hidden": true }}
          rightRailClassName="vt-studio-dropdown-chevron is-trailing"
          rightRailProps={{ "data-vt-studio-dropdown-chevron": "true", "aria-hidden": true }}
        >
          <span ref={titleRef} className="vt-studio-video-catalog-trigger-title">{triggerTitle}</span>
        </StudioSplitShell>
      </button>
      {menuPresence.mounted && !disabled ? (
        <div className="vt-studio-video-catalog-menu" data-size={sizeVariant} data-state={menuPresence.state} aria-hidden={open ? undefined : true} onKeyDown={onMenuKeyDown}>
          <div className="vt-studio-video-catalog-menu__search">
            <StudioDoubleSplitTextInput
              ref={searchRef}
              sizeVariant={sizeVariant}
              ariaLabel={`Search ${label}`}
              leftIcon={<X aria-hidden="true" focusable="false" />}
              leftIconLabel="Clear search"
              onLeftIconClick={clearSearch}
              rightIcon={<Search aria-hidden="true" focusable="false" />}
              rightIconLabel="Search"
              onRightIconClick={() => searchRef.current?.focus()}
              value={query}
              onValueChange={setQuery}
              placeholder={searchPlaceholder}
              type="search"
              autoComplete="off"
            />
            <div className="vt-studio-video-catalog-menu__filters">
              <StudioLabeledDoubleSideToggle
                className="vt-studio-video-catalog-filter-toggle"
                size="compact"
                ariaLabel={`Filter and sort ${label}`}
                centerLabel="SORT BY:"
                left={{ options: STUDIO_VIDEO_FORMAT_OPTIONS, value: activeFormat, onValueChange: setFormat, ariaLabel: `Filter ${label} by format` }}
                right={{ options: STUDIO_VIDEO_SORT_OPTIONS, value: activeSort, onValueChange: setSort, ariaLabel: `Sort ${label}` }}
              />
            </div>
          </div>
          <div id={listId} className="vt-studio-video-catalog-menu__list" role="listbox" aria-label={label} aria-busy={loading || undefined}>
            {loading ? (
              <div className="vt-studio-video-catalog-menu__status" role="status">LOADING VIDEOS…</div>
            ) : visible.length ? visible.map((option, rowIndex) => (
              <button
                key={option.id}
                type="button"
                role="option"
                aria-selected={option.id === currentValue}
                className="vt-studio-video-catalog-option"
                data-selected={option.id === currentValue || undefined}
                onClick={() => choose(option.id)}
              >
                <span className="vt-studio-video-catalog-option__thumb">
                  <Thumb video={option} tone={options.indexOf(option)} />
                  <span className="vt-studio-video-catalog-option__index" aria-hidden="true">{rowIndex + 1}</span>
                </span>
                <span className="vt-studio-video-catalog-option__title">{option.title}</span>
                <span className="vt-studio-video-catalog-option__tags">
                  <StudioSplitLeftSpectrumTag icon={<Eye />} label={formatViewCount(option.viewCount)} spectrumKey={`views-${option.id}`} ariaLabel={`${formatViewCount(option.viewCount)} views`} size="16px" />
                  <StudioSplitLeftSpectrumTag icon={<Clock />} label={formatClock(option.duration)} spectrumKey={`length-${option.id}`} ariaLabel={`Length ${formatClock(option.duration)}`} size="16px" />
                  <StudioSplitLeftSpectrumTag icon={<Calendar />} label={formatDate(option.publishedAt)} spectrumKey={`date-${option.id}`} ariaLabel={`Published ${formatDate(option.publishedAt)}`} size="16px" />
                </span>
              </button>
            )) : (
              <div className="vt-studio-video-catalog-menu__status" role="status">{emptyMessage}</div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  )
}
StudioVideoCatalogDropdown.displayName = "StudioVideoCatalogDropdown"
