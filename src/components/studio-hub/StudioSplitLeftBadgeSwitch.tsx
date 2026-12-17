import React from "react"
import { StudioBadgeSwitch } from "../../studio-ui/compositions/StudioBadgeSwitch"

/** The single Studio Split-Left Badge Switch specimen: all four designs of the one badge-switch family. */
export const StudioSplitLeftBadgeSwitch: React.FC = () => {
  return (
    <section
      className="vt-confirmed-split-left-badge-switch"
      data-vt-library-component="StudioSplitLeftBadgeSwitch"
      aria-label="Interactive badge switch designs"
      style={{ display: "grid", gap: 8, minWidth: 0 }}
    >
      <small>INTERACTIVE SPLIT-LEFT BADGE SWITCH · CLICK TO TOGGLE</small>
      <small>1 · SPLIT-LEFT · SINGLE LINE</small>
      <StudioBadgeSwitch variant="split-left" label="PINNED" switchLabel="Pin item" />
      <small>2 · SPLIT-LEFT · TWO LINES</small>
      <StudioBadgeSwitch variant="split-left-two-line" label="PINNED" secondaryLabel="SHOWS AT THE TOP" switchLabel="Pin item" />
      <small>3 · SINGLE LINE · NO SPLIT SECTION</small>
      <StudioBadgeSwitch variant="single" label="PINNED" switchLabel="Pin item" />
      <small>4 · TWO LINES · NO SPLIT SECTION</small>
      <StudioBadgeSwitch variant="two-line" label="PINNED" secondaryLabel="SHOWS AT THE TOP" switchLabel="Pin item" />
    </section>
  )
}
StudioSplitLeftBadgeSwitch.displayName = "StudioSplitLeftBadgeSwitch"
