import React from "react"
import {
  StudioSingleLineBadgeSwitch,
  StudioSplitLeftBadgeSwitch,
  StudioSplitLeftTwoLineBadgeSwitch,
  StudioTwoLineBadgeSwitch,
} from "../../studio-ui/compositions/StudioSplitLeftBadgeSwitch"

export const StudioSplitLeftBadgeSwitchComposition: React.FC = () => {
  return (
    <section
      className="vt-confirmed-split-left-badge-switch"
      data-vt-library-component="StudioSplitLeftBadgeSwitchComposition"
      aria-label="Interactive badge switch designs"
      style={{ display: "grid", gap: 8, minWidth: 0 }}
    >
      <small>INTERACTIVE SPLIT-LEFT BADGE SWITCH · CLICK TO TOGGLE</small>
      <small>1 · SPLIT-LEFT · SINGLE LINE</small>
      <StudioSplitLeftBadgeSwitch label="PINNED" switchLabel="Pin item" />
      <small>2 · SPLIT-LEFT · TWO LINES</small>
      <StudioSplitLeftTwoLineBadgeSwitch label="PINNED" secondaryLabel="SHOWS AT THE TOP" switchLabel="Pin item" />
      <small>3 · SINGLE LINE · NO SPLIT SECTION</small>
      <StudioSingleLineBadgeSwitch label="PINNED" switchLabel="Pin item" />
      <small>4 · TWO LINES · NO SPLIT SECTION</small>
      <StudioTwoLineBadgeSwitch label="PINNED" secondaryLabel="SHOWS AT THE TOP" switchLabel="Pin item" />
    </section>
  )
}
StudioSplitLeftBadgeSwitchComposition.displayName = "StudioSplitLeftBadgeSwitchComposition"
