import React from "react"
import { getAlphabeticalSpectrumColor } from "../../styles/toolboxPalette"
import "../../styles/studio-split-left-spectrum-tag.css"

/** Same two brackets as StudioSpectrumTag. */
export type StudioSplitLeftSpectrumTagSize = "16px" | "20px"

export interface StudioSplitLeftSpectrumTagProps {
  /** Text content, for example "1.2K", "1:30" or "12/4/26". */
  label: string
  /** Icon drawn at the left of the text, in the text colour and weight (a lucide icon element). */
  icon: React.ReactNode
  /** Preserve spectrum identity when the visible label is a value rather than a name. */
  spectrumKey?: string
  size?: StudioSplitLeftSpectrumTagSize
  /** Accessible name when the icon alone carries the meaning (views / length / date). */
  ariaLabel?: string
  className?: string
}

/**
 * Icon spectrum tag: the simple Spectrum Tag design (tinted fill, 50% border, coloured heavy text)
 * with an icon at the left of the text. The icon has no section of its own: it uses the text colour and
 * a stroke weight that matches the text. Reuses the Spectrum Tag colour resolver and 16px / 20px
 * brackets, but owns its geometry in studio-split-left-spectrum-tag.css so StudioSpectrumTag is untouched.
 */
export const StudioSplitLeftSpectrumTag: React.FC<StudioSplitLeftSpectrumTagProps> = ({
  label,
  icon,
  spectrumKey,
  size = "16px",
  ariaLabel,
  className,
}) => {
  const identity = (spectrumKey ?? label).trim().toUpperCase()
  const color = getAlphabeticalSpectrumColor(identity)
  const resolvedSize: StudioSplitLeftSpectrumTagSize = size === "20px" ? "20px" : "16px"
  const classes = ["vt-studio-split-left-spectrum-tag", resolvedSize === "20px" && "is-20px", className].filter(Boolean).join(" ")
  const style = { ["--vt-spectrum-tag-color" as string]: color } as React.CSSProperties
  return (
    <span
      className={classes}
      style={style}
      data-vt-library-component="StudioSplitLeftSpectrumTag"
      role={ariaLabel ? "img" : undefined}
      aria-label={ariaLabel}
    >
      <span className="vt-studio-split-left-spectrum-tag__icon" aria-hidden="true">{icon}</span>
      <span className="vt-studio-split-left-spectrum-tag__text" aria-hidden={ariaLabel ? true : undefined}>{label}</span>
    </span>
  )
}
StudioSplitLeftSpectrumTag.displayName = "StudioSplitLeftSpectrumTag"
