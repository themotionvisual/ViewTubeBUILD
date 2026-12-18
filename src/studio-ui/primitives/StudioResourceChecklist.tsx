import React from "react"
import { ListChecks } from "lucide-react"
import { StudioTopSplitModule, StudioXCheckbox } from "./StudioControls"
import "../../styles/studio-control-entry.css"
import "../../styles/studio-resource-checklist.css"

export type StudioResourceChecklistItem = {
  id: string
  label: React.ReactNode
  ariaLabel?: string
  checked?: boolean
  disabled?: boolean
}

export type StudioResourceChecklistProps = {
  items: readonly StudioResourceChecklistItem[]
  onItemChange?: (id: string, checked: boolean) => void
  controlled?: boolean
  title?: React.ReactNode
  className?: string
  style?: React.CSSProperties
}

/**
 * Resource-library checklist module. Unlike the task-authoring checklist, this
 * version is read-and-check only: no add-task field, subtitle field, or editor
 * state. The header grows naturally when its title needs a second line.
 */
function splitResourceChecklistHeader(title: React.ReactNode): { first: React.ReactNode; second?: React.ReactNode } {
  if (typeof title !== "string" || title.trim().length <= 18) return { first: title }
  const words = title.trim().split(/\s+/)
  if (words.length < 2) {\n    const midpoint = Math.ceil(title.trim().length / 2)\n    return { first: title.trim().slice(0, midpoint), second: title.trim().slice(midpoint) }\n  }
  let bestIndex = 1
  let bestDifference = Number.POSITIVE_INFINITY
  for (let index = 1; index < words.length; index += 1) {
    const firstLength = words.slice(0, index).join(" ").length
    const secondLength = words.slice(index).join(" ").length
    const difference = Math.abs(firstLength - secondLength)
    if (difference < bestDifference) {
      bestDifference = difference
      bestIndex = index
    }
  }
  return { first: words.slice(0, bestIndex).join(" "), second: words.slice(bestIndex).join(" ") }
}

export function StudioResourceChecklist({
  items,
  onItemChange,
  controlled = false,
  title = "CHECKLIST",
  className,
  style,
}: StudioResourceChecklistProps) {
  const [localChecked, setLocalChecked] = React.useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {}
    for (const item of items) initial[item.id] = Boolean(item.checked)
    return initial
  })

  React.useEffect(() => {
    if (controlled) return
    setLocalChecked((previous) => {
      const next = { ...previous }
      for (const item of items) {
        if (!(item.id in next)) next[item.id] = Boolean(item.checked)
      }
      return next
    })
  }, [items, controlled])

  const isChecked = (item: StudioResourceChecklistItem) =>
    controlled ? Boolean(item.checked) : Boolean(localChecked[item.id])

  const headerLines = splitResourceChecklistHeader(title)
  const completed = items.filter(isChecked).length
  const percent = items.length === 0 ? 0 : Math.round((completed / items.length) * 100)

  const toggle = (item: StudioResourceChecklistItem) => {
    if (item.disabled) return
    const next = !isChecked(item)
    if (!controlled) {
      setLocalChecked((previous) => ({ ...previous, [item.id]: next }))
    }
    onItemChange?.(item.id, next)
  }

  return (
    <StudioTopSplitModule
      title={headerLines.second ? (
        <span className="vt-studio-resource-checklist__header-two-line" data-vt-studio-resource-header="two-line">
          <span data-vt-studio-header-line="first">{headerLines.first}</span>
          <span data-vt-studio-header-line="second">{headerLines.second}</span>
        </span>
      ) : (
        <span data-vt-studio-resource-header="single-line">{headerLines.first}</span>
      )}
      split="left"
      startIcon={<ListChecks aria-hidden="true" />}
      sizeVariant="standard"
      className={["vt-studio-resource-checklist-module", className].filter(Boolean).join(" ")}
      style={style}
      data-vt-studio-control-kind="resource-checklist"
      data-vt-studio-resource-checklist="true"
    >
      <div className="vt-studio-resource-checklist" data-size="standard">
        <ul className="vt-studio-resource-checklist__list" role="list">
          {items.map((item) => {
            const checked = isChecked(item)
            return (
              <li
                key={item.id}
                className="vt-studio-resource-checklist__row"
                data-checked={checked ? "true" : "false"}
                data-disabled={item.disabled ? "true" : "false"}
              >
                <StudioXCheckbox
                  checked={checked}
                  onClick={() => toggle(item)}
                  sizeVariant="standard"
                  aria-label={item.ariaLabel ?? (typeof item.label === "string" ? item.label : "Checklist item")}
                  disabled={item.disabled}
                />
                <span className="vt-studio-resource-checklist__label">{item.label}</span>
              </li>
            )
          })}
        </ul>
        <div
          className="vt-studio-resource-checklist__progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-label={`Completion ${percent}%`}
        >
          <div className="vt-studio-resource-checklist__progress-fill" style={{ width: `${percent}%` }} />
          <span className="vt-studio-resource-checklist__progress-label">COMPLETION {percent}%</span>
        </div>
      </div>
    </StudioTopSplitModule>
  )
}

StudioResourceChecklist.displayName = "StudioResourceChecklist"
