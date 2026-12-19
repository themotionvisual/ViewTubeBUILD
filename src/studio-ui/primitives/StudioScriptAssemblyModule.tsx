/**
 * StudioScriptAssemblyModule
 *
 * Four-band script assembly composition: inventory, collapsible section,
 * chapter timeline, and primary assembly action.
 */
import React, { useCallback, useId, useMemo, useState } from "react"
import type { StudioControlSize } from "../tokens"
import "../../styles/studio-control-entry.css"
import "../../styles/studio-script-assembly-module.css"

export type StudioScriptAssemblyModuleSize = Extract<StudioControlSize, "standard" | "compact">
export type StudioScriptChapterTone = "hook" | "body" | "outro" | "custom"
export type StudioScriptChapter = {
  id: string
  label: string
  durationSec: number
  tone?: StudioScriptChapterTone
  color?: string
  disabled?: boolean
}
export type StudioScriptAssemblyModuleProps = Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> & {
  inventoryLabel?: string
  inventoryCount?: number
  inventoryIcon?: React.ReactNode
  onExpandInventory?: () => void
  onHelpInventory?: () => void
  sectionTitle?: string
  sectionIcon?: React.ReactNode
  sectionOpen?: boolean
  defaultSectionOpen?: boolean
  onSectionOpenChange?: (open: boolean) => void
  onHelpSection?: () => void
  chapters: readonly StudioScriptChapter[]
  allocatedSec?: number
  targetSec?: number
  onChapterClick?: (id: string) => void
  ctaLabel?: string
  ctaIcon?: React.ReactNode
  ctaDisabled?: boolean
  onAssemble?: () => void
  sizeVariant?: StudioScriptAssemblyModuleSize
  disabled?: boolean
  accessibleLabel?: string
}

const formatDuration = (totalSec: number): string => {
  const safe = Math.max(0, Math.round(Number.isFinite(totalSec) ? totalSec : 0))
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`
}
const sumDurations = (chapters: readonly StudioScriptChapter[]): number =>
  chapters.reduce((sum, chapter) => sum + Math.max(0, Number.isFinite(chapter.durationSec) ? chapter.durationSec : 0), 0)

function DocIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 3.5h7.2L19 8.3v12.2H7zM14.2 3.5v4.8H19M9.5 12h5m-5 3.5h5" /></svg>
}
function SparkleIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m12 3.5 1.2 4.2L17.5 9l-4.3 1.3L12 14.5l-1.2-4.2L6.5 9l4.3-1.3zM18.5 14.5l.6 2.1 2.1.6-2.1.6-.6 2.1-.6-2.1-2.1-.6 2.1-.6z" /></svg>
}
function HelpGlyph() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" /><path d="M9.6 9.4a2.4 2.4 0 0 1 4.5.9c0 1.5-2.1 2-2.1 3.4" /><circle cx="12" cy="17.2" r=".9" fill="currentColor" stroke="none" /></svg>
}
function ExpandGlyph() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 5H5v4m10-4h4v4m0 6v4h-4M5 15v4h4M5 9l4-4m10 4-4-4m4 10-4 4m-6-4-4 4" /></svg>
}
function CollapseGlyph() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 4v4H4m12-4v4h4M4 16h4v4m12-4h-4v4M8 8 4 4m12 4 4-4M8 16l-4 4m12-4 4 4" /></svg>
}

export const StudioScriptAssemblyModule = React.forwardRef<HTMLDivElement, StudioScriptAssemblyModuleProps>(
  function StudioScriptAssemblyModule({
    inventoryLabel = "YOUR SCRIPT PIECES", inventoryCount = 0, inventoryIcon, onExpandInventory, onHelpInventory,
    sectionTitle = "ASSEMBLE", sectionIcon, sectionOpen: controlledOpen, defaultSectionOpen = true,
    onSectionOpenChange, onHelpSection, chapters, allocatedSec, targetSec, onChapterClick,
    ctaLabel = "ASSEMBLE SCRIPT", ctaIcon, ctaDisabled = false, onAssemble,
    sizeVariant = "standard", disabled = false, accessibleLabel = "Script assembly module",
    className, ...rest
  }, ref) {
    const reactId = useId().replace(/:/g, "")
    const controlled = controlledOpen !== undefined
    const [localOpen, setLocalOpen] = useState(defaultSectionOpen)
    const open = controlled ? Boolean(controlledOpen) : localOpen
    const setOpen = useCallback((next: boolean) => {
      if (!controlled) setLocalOpen(next)
      onSectionOpenChange?.(next)
    }, [controlled, onSectionOpenChange])
    const toggle = useCallback(() => {
      if (!disabled) setOpen(!open)
    }, [disabled, open, setOpen])
    const allocated = allocatedSec ?? sumDurations(chapters)
    const target = targetSec ?? allocated
    const delta = allocated - target
    const deltaTone = delta === 0 ? "on" : delta > 0 ? "over" : "under"
    const total = Math.max(sumDurations(chapters), 1)
    const rootClass = useMemo(() => ["vt-studio-script-assembly-module", className].filter(Boolean).join(" "), [className])
    const headerId = `${reactId}-section-header`
    const bodyId = `${reactId}-section-body`
    return (
      <div ref={ref} className={rootClass} data-vt-studio-control="true"
        data-vt-studio-control-family="module" data-vt-studio-control-kind="studio-script-assembly-module"
        data-vt-library-component="StudioScriptAssemblyModule" data-size={sizeVariant}
        data-section-open={open ? "true" : "false"} data-disabled={disabled ? "true" : "false"}
        role="region" aria-label={accessibleLabel} aria-disabled={disabled || undefined} {...rest}>
        <div className="vt-studio-sam__inventory" data-band="inventory">
          <span className="vt-studio-sam__rail vt-studio-sam__rail--inventory" aria-hidden="true">{inventoryIcon ?? <DocIcon />}</span>
          <span className="vt-studio-sam__inventory-label">{inventoryLabel} · {inventoryCount}</span>
          <span className="vt-studio-sam__utils">
            <button type="button" className="vt-studio-sam__util" aria-label="Inventory help" disabled={disabled || !onHelpInventory} onClick={() => onHelpInventory?.()}><HelpGlyph /></button>
            <button type="button" className="vt-studio-sam__util" aria-label="Expand inventory" disabled={disabled || !onExpandInventory} onClick={() => onExpandInventory?.()}><ExpandGlyph /></button>
          </span>
        </div>
        <div className="vt-studio-sam__section-header" data-band="section">
          <button type="button" id={headerId} className="vt-studio-sam__section-toggle" aria-expanded={open}
            aria-controls={bodyId} disabled={disabled} onClick={toggle}>
            <span className="vt-studio-sam__rail vt-studio-sam__rail--section" aria-hidden="true">{sectionIcon ?? <SparkleIcon />}</span>
            <span className="vt-studio-sam__section-label">{sectionTitle}</span>
          </button>
          <span className="vt-studio-sam__utils">
            <button type="button" className="vt-studio-sam__util" aria-label="Section help" disabled={disabled || !onHelpSection} onClick={() => onHelpSection?.()}><HelpGlyph /></button>
            <button type="button" className="vt-studio-sam__util" aria-label={open ? "Collapse section" : "Expand section"} disabled={disabled} onClick={toggle}>{open ? <CollapseGlyph /> : <ExpandGlyph />}</button>
          </span>
        </div>
        <div id={bodyId} role="region" aria-labelledby={headerId} className="vt-studio-sam__body"
          data-open={open ? "true" : "false"} aria-hidden={open ? undefined : true}>
          <div className="vt-studio-sam__body-inner">
            <div className="vt-studio-sam__timeline" data-band="timeline">
              <div className="vt-studio-sam__segments" role="group" aria-label="Script chapters">
                {chapters.map(chapter => {
                  const duration = Math.max(0, Number.isFinite(chapter.durationSec) ? chapter.durationSec : 0)
                  const flex = Math.max(duration, 0.01) / total
                  return <button key={chapter.id} type="button" className="vt-studio-sam__segment"
                    data-tone={chapter.tone ?? "body"} data-disabled={chapter.disabled || disabled ? "true" : "false"}
                    style={{ flexGrow: flex, flexBasis: 0, ...(chapter.color ? { "--vt-sam-segment-color": chapter.color } as React.CSSProperties : {}) }}
                    disabled={disabled || chapter.disabled || !onChapterClick} onClick={() => onChapterClick?.(chapter.id)}
                    aria-label={`${chapter.label}, ${formatDuration(duration)}`}>
                    <span className="vt-studio-sam__segment-label">{chapter.label}</span>
                    <span className="vt-studio-sam__segment-time">{formatDuration(duration)}</span>
                  </button>
                })}
              </div>
              <div className="vt-studio-sam__meta" data-delta={deltaTone}>
                <span className="vt-studio-sam__meta-allocated">ALLOCATED · {formatDuration(allocated)}</span>
                <span className="vt-studio-sam__meta-target">TARGET · {formatDuration(target)}
                  <span className="vt-studio-sam__meta-delta" aria-label={`Difference ${formatDuration(Math.abs(delta))}`}>{deltaTone === "on" ? "●" : deltaTone === "over" ? "▲" : "▼"} {formatDuration(Math.abs(delta))}</span>
                </span>
              </div>
            </div>
            <button type="button" className="vt-studio-sam__cta" data-band="cta" disabled={disabled || ctaDisabled || !onAssemble} onClick={() => onAssemble?.()}>
              <span className="vt-studio-sam__rail vt-studio-sam__rail--cta" aria-hidden="true">{ctaIcon ?? <SparkleIcon />}</span>
              <span className="vt-studio-sam__cta-label">{ctaLabel}</span>
            </button>
          </div>
        </div>
      </div>
    )
  },
)
StudioScriptAssemblyModule.displayName = "StudioScriptAssemblyModule"
export default StudioScriptAssemblyModule
