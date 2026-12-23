import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { Image as ImageGlyph, Upload } from "lucide-react"
import type { StudioControlInteractiveSize } from "../tokens"
import { StudioSplitShell } from "./StudioControls"
import "../../styles/studio-upload-frame.css"

/**
 * Upload frame (rewrite, built from the screenshots and the tokens visible in the visual-fixes zip).
 * The original component was not in that zip, so this is a drop-in candidate: diff it against the
 * real file and keep whatever your version does beyond this (sizes, upload state, error states).
 *
 * Behaviour
 *  - Empty: a circle 1.5x the old size, centred on both axes, with a large upload glyph.
 *  - Image: the circle is 2x the old size; the frame rectangle clips its top and bottom.
 *  - The double split badge sits in the same spot in both modes (anchored by its bottom edge),
 *    above the circle so it overlaps the circle's lower part. Left section: upload icon.
 *    Right section: image icon. The label uses the global two-line style when it does not fit.
 *  - Clicking pops the circle, then opens the file picker after `popMs`.
 */
export interface StudioUploadFrameProps {
  /** Preview URL of the chosen image. Omit or null for the empty state. */
  src?: string | null
  /** File name shown in the badge when `src` is set. */
  fileName?: string
  onFileSelected: (file: File) => void
  accept?: string
  emptyLabel?: string
  /** Accessible name when empty. */
  label?: string
  disabled?: boolean
  /** Pop animation length; the picker opens when it ends. 0 opens immediately. */
  popMs?: number
  sizeVariant?: StudioControlInteractiveSize
  className?: string
  id?: string
}

/** One line at full size; when the text does not fit, flag it so CSS applies the two-line style. */
function useTwoLineFlag(ref: React.RefObject<HTMLElement | null>, dep: unknown) {
  useLayoutEffect(() => {
    const el = ref.current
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
  }, [ref, dep])
}

export const StudioUploadFrame: React.FC<StudioUploadFrameProps> = ({
  src,
  fileName,
  onFileSelected,
  accept = "image/*",
  emptyLabel = "Upload image or drag it here",
  label = "Upload image",
  disabled = false,
  popMs = 240,
  sizeVariant = "standard" as StudioControlInteractiveSize,
  className = "",
  id,
}) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [popping, setPopping] = useState(false)
  const [dragging, setDragging] = useState(false)

  const hasImage = Boolean(src)
  const badgeText = hasImage ? (fileName ?? "Image") : emptyLabel
  useTwoLineFlag(labelRef, badgeText)

  useEffect(() => () => { if (timer.current !== null) clearTimeout(timer.current) }, [])

  const openPicker = useCallback(() => {
    if (disabled || popping) return
    const reduce = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduce || popMs <= 0) { inputRef.current?.click(); return }
    setPopping(true)
    timer.current = setTimeout(() => {
      timer.current = null
      setPopping(false)
      inputRef.current?.click()
    }, popMs)
  }, [disabled, popping, popMs])

  const take = (file: File | undefined) => {
    if (file && file.type.startsWith("image/")) onFileSelected(file)
  }

  return (
    <div
      id={id}
      className={`vt-studio-upload-frame ${className}`.trim()}
      data-vt-studio-control="true"
      data-vt-studio-upload-frame
      data-size={sizeVariant}
      data-mode={hasImage ? "image" : "empty"}
      data-popping={popping || undefined}
      data-dragging={dragging || undefined}
      style={{ "--vt-upload-pop-ms": `${popMs}ms` } as React.CSSProperties}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled || undefined}
      aria-label={hasImage ? `Replace image ${fileName ?? ""}`.trim() : label}
      onClick={openPicker}
      onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openPicker() } }}
      onDragOver={event => { if (disabled) return; event.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={event => { event.preventDefault(); setDragging(false); if (!disabled) take(event.dataTransfer.files[0]) }}
    >
      <div className="vt-studio-upload-frame__shell">
        <div className="vt-studio-upload-frame__inner">
          <div className="vt-studio-upload-frame__halo" aria-hidden="true" />
          <div className="vt-studio-upload-frame__disc">
            {hasImage ? <img src={src ?? undefined} alt="" draggable={false} /> : null}
            <Upload className="vt-studio-upload-frame__glyph" aria-hidden="true" />
          </div>
          <div className="vt-studio-upload-frame__badge">
            <StudioSplitShell
              layout="double"
              sizeVariant={sizeVariant}
              leftRailContent={<Upload aria-hidden="true" />}
              rightRailContent={<ImageGlyph aria-hidden="true" />}
            >
              <span ref={labelRef} className="vt-studio-upload-frame__label">{badgeText}</span>
            </StudioSplitShell>
          </div>
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        hidden
        tabIndex={-1}
        onClick={event => event.stopPropagation()}
        onChange={event => { take(event.target.files?.[0]); event.target.value = "" }}
      />
    </div>
  )
}
