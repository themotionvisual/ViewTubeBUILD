import React, { useMemo } from "react"
import { ListChecks, Plus } from "lucide-react"
import type { StudioControlSize } from "../tokens"
import { StudioSpectrumTag, StudioSplitRightTextInput, StudioTextInput, StudioTopSplitModule, StudioXCheckbox } from "./StudioControls"
import "../../styles/studio-control-entry.css"
import "../../styles/studio-interactive-checklist.css"

export type StudioChecklistBadgeTone = "high" | "medium" | "today" | "urgent" | "neutral"

export type StudioChecklistItem = {
  id: string
  label: string
  description?: string
  badge?: string
  badgeTone?: StudioChecklistBadgeTone
  checked?: boolean
  disabled?: boolean
}

export type StudioInteractiveChecklistProps = {
  items: readonly StudioChecklistItem[]
  onItemChange?: (id: string, checked: boolean) => void
  /** Called when the user adds a task from the input rows. In controlled mode the caller must append it to `items`. */
  onItemAdd?: (item: StudioChecklistItem) => void
  controlled?: boolean
  /** Retained for compatibility; the checklist is always a standard-size composition. */
  size?: Extract<StudioControlSize, "standard" | "compact">
  className?: string
  style?: React.CSSProperties
  title?: string
  addPlaceholder?: string
  subtitlePlaceholder?: string
}

/**
 * Interactive checklist composition: a standard StudioTopSplitModule (split-left header = title) holding standard
 * X-checkbox rows with 20px spectrum tags, add-task title + subtitle inputs (title first, subtitle underneath),
 * and the completion bar at the bottom. Rows and dividers run edge to edge; each row pads its own sides.
 */
export function StudioInteractiveChecklist({
  items,
  onItemChange,
  onItemAdd,
  controlled = false,
  className,
  style,
  title = "CHECKLIST",
  addPlaceholder = "ADD A TASK",
  subtitlePlaceholder = "SUBTITLE (OPTIONAL)",
}: StudioInteractiveChecklistProps) {
  const [localChecked, setLocalChecked] = React.useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {}
    for (const item of items) init[item.id] = Boolean(item.checked)
    return init
  })
  const [added, setAdded] = React.useState<StudioChecklistItem[]>([])
  const [draft, setDraft] = React.useState("")
  const [subtitleDraft, setSubtitleDraft] = React.useState("")
  const counter = React.useRef(0)
  const rows = controlled ? items : [...items, ...added]

  React.useEffect(() => {
    if (controlled) return
    setLocalChecked((prev) => {
      const next = { ...prev }
      for (const item of items) {
        if (!(item.id in next)) next[item.id] = Boolean(item.checked)
      }
      return next
    })
  }, [items, controlled])

  const isChecked = (item: StudioChecklistItem) =>
    controlled ? Boolean(item.checked) : Boolean(localChecked[item.id])

  const { percent } = useMemo(() => {
    const total = rows.length
    const completed = rows.filter((i) => isChecked(i)).length
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100)
    return { percent }
  }, [rows, localChecked, controlled])

  const toggle = (item: StudioChecklistItem) => {
    if (item.disabled) return
    const next = !isChecked(item)
    if (!controlled) {
      setLocalChecked((prev) => ({ ...prev, [item.id]: next }))
    }
    onItemChange?.(item.id, next)
  }

  const addTask = () => {
    const label = draft.trim().replace(/\s+/g, " ")
    if (!label) return
    const description = subtitleDraft.trim().replace(/\s+/g, " ")
    counter.current += 1
    const item: StudioChecklistItem = {
      id: `added-${counter.current}-${Date.now()}`,
      label,
      description: description || undefined,
      checked: false,
    }
    if (!controlled) setAdded((prev) => [...prev, item])
    onItemAdd?.(item)
    setDraft("")
    setSubtitleDraft("")
  }

  const onEnter = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault()
      addTask()
    }
  }

  return (
    <StudioTopSplitModule
      title={title}
      split="left"
      startIcon={<ListChecks aria-hidden="true" />}
      sizeVariant="standard"
      className={["vt-studio-checklist-module", className].filter(Boolean).join(" ")}
      style={style}
      data-vt-studio-control-kind="interactive-checklist"
    >
      <div className="vt-studio-checklist" data-vt-studio-control-kind="interactive-checklist-body" data-size="standard">
        <ul className="vt-studio-checklist__list" role="list">
          {rows.map((item) => {
            const checked = isChecked(item)
            return (
              <li
                key={item.id}
                className="vt-studio-checklist__row"
                data-checked={checked ? "true" : "false"}
                data-disabled={item.disabled ? "true" : "false"}
              >
                <StudioXCheckbox
                  checked={checked}
                  onClick={() => toggle(item)}
                  sizeVariant="standard"
                  aria-label={item.label}
                  disabled={item.disabled}
                />
                <div className="vt-studio-checklist__copy">
                  <span className="vt-studio-checklist__label">{item.label}</span>
                  {item.description ? (
                    <span className="vt-studio-checklist__desc">{item.description}</span>
                  ) : null}
                </div>
                {item.badge ? (
                  <StudioSpectrumTag
                    label={item.badge}
                    spectrumKey={item.badgeTone ?? item.badge}
                    size="20px"
                  />
                ) : null}
              </li>
            )
          })}
        </ul>
        <div className="vt-studio-checklist__add">
          <StudioSplitRightTextInput
            sizeVariant="standard"
            value={draft}
            onValueChange={setDraft}
            placeholder={addPlaceholder}
            ariaLabel="New task"
            autoComplete="off"
            rightIcon={<Plus aria-hidden="true" />}
            rightIconLabel="Add task"
            onRightIconClick={addTask}
            onKeyDown={onEnter}
          />
          <StudioTextInput
            sizeVariant="standard"
            value={subtitleDraft}
            placeholder={subtitlePlaceholder}
            aria-label="New task subtitle"
            autoComplete="off"
            onChange={(event) => setSubtitleDraft(event.target.value)}
            onKeyDown={onEnter}
          />
        </div>
        <div
          className="vt-studio-checklist__progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-label={`Completion ${percent}%`}
        >
          <div
            className="vt-studio-checklist__progress-fill"
            style={{ width: `${percent}%` }}
          />
          <span className="vt-studio-checklist__progress-label">
            COMPLETION {percent}%
          </span>
        </div>
      </div>
    </StudioTopSplitModule>
  )
}

StudioInteractiveChecklist.displayName = "StudioInteractiveChecklist"
