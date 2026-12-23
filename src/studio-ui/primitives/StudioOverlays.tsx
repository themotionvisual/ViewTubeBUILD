import React from "react"
import { AlertTriangle, CheckCircle2, Info, OctagonAlert, X } from "lucide-react"
import type { StudioControlSize } from "../tokens"
import "../../styles/studio-extended-primitives.css"

export type StudioTone = "info" | "success" | "warning" | "danger"
const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(" ")
const TONE_ICON: Record<StudioTone, React.ReactNode> = {
  info: <Info aria-hidden="true" />, success: <CheckCircle2 aria-hidden="true" />, warning: <AlertTriangle aria-hidden="true" />, danger: <OctagonAlert aria-hidden="true" />,
}
const rootProps = (kind: string, size: StudioControlSize) => ({
  "data-vt-studio-control": "true", "data-vt-studio-control-kind": kind, "data-vt-library-component": kind, "data-size": size,
}) as const

/* ───────── StudioTooltip ───────── */
export interface StudioTooltipProps { label: string; side?: "top" | "bottom"; sizeVariant?: StudioControlSize; children: React.ReactNode; className?: string }
/** Hover / focus label for icon-only controls and truncated text. The bubble is the secondary fill with a black stroke. */
export const StudioTooltip: React.FC<StudioTooltipProps> = ({ label, side = "top", sizeVariant = "standard", children, className }) => {
  const id = React.useId()
  const child = React.isValidElement(children)
    ? React.cloneElement(children as React.ReactElement<Record<string, unknown>>, { "aria-describedby": id })
    : children
  return (
    <span className={cx("vt-x vt-x-tooltip", className)} data-side={side} {...rootProps("StudioTooltip", sizeVariant)}>
      {child}
      <span id={id} role="tooltip" className="vt-x-tooltip__bubble">{label}</span>
    </span>
  )
}
StudioTooltip.displayName = "StudioTooltip"

/* ───────── StudioPopover ───────── */
export interface StudioPopoverProps {
  trigger: React.ReactElement<{ onClick?: React.MouseEventHandler; "aria-expanded"?: boolean; "aria-haspopup"?: string }>
  children: React.ReactNode
  open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void
  align?: "start" | "end"; label?: string; sizeVariant?: StudioControlSize; className?: string
}
/** Anchored panel for any content; the shared base for date pickers, colour pickers and filter menus. Closes on outside press and Escape. */
export const StudioPopover: React.FC<StudioPopoverProps> = ({ trigger, children, open: controlled, defaultOpen = false, onOpenChange, align = "start", label = "Popover", sizeVariant = "standard", className }) => {
  const [inner, setInner] = React.useState(defaultOpen)
  const open = controlled ?? inner
  const ref = React.useRef<HTMLSpanElement>(null)
  const set = React.useCallback((next: boolean) => { if (controlled === undefined) setInner(next); onOpenChange?.(next) }, [controlled, onOpenChange])
  React.useEffect(() => {
    if (!open) return
    const down = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) set(false) }
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") set(false) }
    document.addEventListener("pointerdown", down); document.addEventListener("keydown", key)
    return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key) }
  }, [open, set])
  return (
    <span ref={ref} className={cx("vt-x vt-x-popover", className)} data-align={align} data-open={open || undefined} {...rootProps("StudioPopover", sizeVariant)}>
      {React.cloneElement(trigger, { "aria-expanded": open, "aria-haspopup": "dialog", onClick: (e: React.MouseEvent) => { trigger.props.onClick?.(e); set(!open) } })}
      {open ? <div role="dialog" aria-label={label} className="vt-x-box vt-x-popover__panel">{children}</div> : null}
    </span>
  )
}
StudioPopover.displayName = "StudioPopover"

/* ───────── StudioModal / StudioDrawer ───────── */
interface DialogBase {
  open: boolean; onClose: () => void; title: string; children?: React.ReactNode; actions?: React.ReactNode
  tone?: StudioTone; sizeVariant?: StudioControlSize; className?: string; closeLabel?: string
}
const useDialogBehavior = (open: boolean, onClose: () => void, ref: React.RefObject<HTMLDivElement | null>) => {
  React.useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const node = ref.current
    node?.querySelector<HTMLElement>("[data-autofocus], button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])")?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); onClose(); return }
      if (e.key !== "Tab" || !node) return
      const items = Array.from(node.querySelectorAll<HTMLElement>("button:not(:disabled), [href], input:not(:disabled), select, textarea, [tabindex]:not([tabindex='-1'])"))
      if (!items.length) return
      const first = items[0], last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener("keydown", key)
    return () => { document.removeEventListener("keydown", key); previous?.focus?.() }
  }, [open, onClose, ref])
}
const Dialog: React.FC<DialogBase & { kind: "modal" | "drawer"; side?: "left" | "right"; name: string }> = ({ open, onClose, title, children, actions, tone, sizeVariant = "standard", className, closeLabel = "Close", kind, side = "right", name }) => {
  const ref = React.useRef<HTMLDivElement>(null)
  const titleId = React.useId()
  useDialogBehavior(open, onClose, ref)
  if (!open) return null
  return (
    <div className={cx("vt-x vt-x-scrim", className)} data-kind={kind} data-side={side} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }} {...rootProps(name, sizeVariant)}>
      <div ref={ref} role={tone === "danger" ? "alertdialog" : "dialog"} aria-modal="true" aria-labelledby={titleId} className="vt-x-dialog" data-tone={tone}>
        <div className="vt-x-dialog__head">
          <h2 id={titleId} className="vt-x-dialog__title">{title}</h2>
          <button type="button" className="vt-x-dialog__close" data-vt-studio-split-rail aria-label={closeLabel} onClick={onClose}><X aria-hidden="true" /></button>
        </div>
        <div className="vt-x-dialog__body">{children}</div>
        {actions ? <div className="vt-x-dialog__foot">{actions}</div> : null}
      </div>
    </div>
  )
}
/** Focus-trapped dialog. `tone="danger"` is the destructive-confirm variant (role=alertdialog). */
export const StudioModal: React.FC<DialogBase> = (props) => <Dialog {...props} kind="modal" name="StudioModal" />
StudioModal.displayName = "StudioModal"
/** Edge-anchored sheet for details, threads and assistant panels without leaving the page. */
export const StudioDrawer: React.FC<DialogBase & { side?: "left" | "right" }> = (props) => <Dialog {...props} kind="drawer" name="StudioDrawer" />
StudioDrawer.displayName = "StudioDrawer"

/* ───────── StudioAlert (inline banner) ───────── */
export interface StudioAlertProps {
  tone?: StudioTone; title: string; children?: React.ReactNode; onDismiss?: () => void
  action?: { label: string; onClick: () => void }; sizeVariant?: StudioControlSize; className?: string; role?: "alert" | "status"
}
/** Inline status banner: tone rail + tinted copy; use for quota warnings, expired auth and policy flags. */
export const StudioAlert: React.FC<StudioAlertProps> = ({ tone = "info", title, children, onDismiss, action, sizeVariant = "standard", className, role }) => (
  <div className={cx("vt-x vt-x-banner", className)} data-tone={tone} role={role ?? (tone === "danger" || tone === "warning" ? "alert" : "status")} {...rootProps("StudioAlert", sizeVariant)}>
    <span className="vt-x-banner__rail" data-vt-studio-split-rail>{TONE_ICON[tone]}</span>
    <span className="vt-x-banner__copy">
      <span className="vt-x-banner__title">{title}</span>
      {children ? <span className="vt-x-banner__text">{children}</span> : null}
    </span>
    {action ? <span className="vt-x-banner__actions"><button type="button" className="vt-x-link" onClick={action.onClick}>{action.label}</button></span> : null}
    {onDismiss ? <button type="button" className="vt-x-banner__x" data-vt-studio-split-rail aria-label="Dismiss" onClick={onDismiss}><X aria-hidden="true" /></button> : null}
  </div>
)
StudioAlert.displayName = "StudioAlert"

/* ───────── StudioToastStack ───────── */
export interface StudioToastItem { id: string; tone?: StudioTone; title: string; message?: string; actionLabel?: string; onAction?: () => void; durationMs?: number }
export interface StudioToastStackProps { toasts: readonly StudioToastItem[]; onDismiss: (id: string) => void; inline?: boolean; sizeVariant?: StudioControlSize; className?: string }
/** Stack of auto-dismissing toasts (default 5s, `durationMs: 0` keeps it). Pair with useStudioToasts(). */
export const StudioToastStack: React.FC<StudioToastStackProps> = ({ toasts, onDismiss, inline = false, sizeVariant = "standard", className }) => {
  React.useEffect(() => {
    const timers = toasts.filter((t) => t.durationMs !== 0).map((t) => window.setTimeout(() => onDismiss(t.id), t.durationMs ?? 5000))
    return () => timers.forEach(window.clearTimeout)
  }, [toasts, onDismiss])
  return (
    <div className={cx("vt-x vt-x-toasts", className)} data-inline={inline || undefined} aria-live="polite" {...rootProps("StudioToastStack", sizeVariant)}>
      {toasts.map((t) => (
        <StudioAlert key={t.id} tone={t.tone ?? "info"} title={t.title} sizeVariant={sizeVariant} role="status" onDismiss={() => onDismiss(t.id)} action={t.actionLabel ? { label: t.actionLabel, onClick: () => { t.onAction?.(); onDismiss(t.id) } } : undefined}>{t.message}</StudioAlert>
      ))}
    </div>
  )
}
StudioToastStack.displayName = "StudioToastStack"
export const useStudioToasts = () => {
  const [toasts, setToasts] = React.useState<StudioToastItem[]>([])
  const dismiss = React.useCallback((id: string) => setToasts((list) => list.filter((t) => t.id !== id)), [])
  const push = React.useCallback((toast: Omit<StudioToastItem, "id">) => { const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`; setToasts((list) => [...list, { ...toast, id }].slice(-5)); return id }, [])
  return { toasts, push, dismiss }
}
