import React from "react"
import { getAlphabeticalSpectrumColor } from "../../styles/toolboxPalette"
import "../../styles/studio-split-left-spectrum-tag.css"

/** Same two brackets as StudioSpectrumTag. */
export type StudioSplitLeftSpectrumTagSize = "16px" | "20px"

export interface StudioSplitLeftSpectrumTagProps {
  /** Text area content, for example "1.2K", "1:30" or "12/4/26". */
  label: string
  /** Icon drawn in the square left split (a lucide icon element). */
  icon: React.ReactNode
  /** Preserve spectrum identity when the visible label is a value rather than a name. */
  spectrumKey?: string
  size?: StudioSplitLeftSpectrumTagSize
  /** Accessible name when the icon alone carries the meaning (views / length / date). */
  ariaLabel?: string
  className?: string
}

/**
 * Split-left spectrum tag: a square icon section on the left and the tinted text area on the right.
 * It reuses the Spectrum Tag colour resolver, the 16px / 20px brackets and the 50% text + 50% fill
 * border recipe, but owns its own geometry in studio-split-left-spectrum-tag.css so the shared
 * StudioSpectrumTag chip is untouched.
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
      data-vt-studio-split="left"
      role={ariaLabel ? "img" : undefined}
      aria-label={ariaLabel}
    >
      <span className="vt-studio-split-left-spectrum-tag__icon" aria-hidden="true">{icon}</span>
      <span className="vt-studio-split-left-spectrum-tag__text" aria-hidden={ariaLabel ? true : undefined}>{label}</span>
    </span>
  )
}
StudioSplitLeftSpectrumTag.displayName = "StudioSplitLeftSpectrumTag"
