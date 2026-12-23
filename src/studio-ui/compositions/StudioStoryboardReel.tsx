import React from "react"
import { Clapperboard, Plus } from "lucide-react"
import { StudioComponentGrid, StudioComponentGridCell } from "../primitives/StudioComponentGrid"
import { StudioSplitLeftBadge, StudioSquareIconButton } from "../primitives/StudioControls"

export interface StudioStoryboardShot { id: string; title: string; preview?: React.ReactNode; selected?: boolean }
export interface StudioStoryboardReelProps {
  shots: StudioStoryboardShot[]
  columns?: 2 | 3 | 4
  onAdd?: () => void
  onSelect?: (id: string) => void
  className?: string
}

/** Thumbnail storyboard grid with split badge labels and square action buttons. */
export function StudioStoryboardReel({ shots, columns = 4, onAdd, onSelect, className }: StudioStoryboardReelProps) {
  const rows = Math.max(1, Math.ceil(Math.max(1, shots.length) / columns))
  return (
    <section className={["vt-studio-storyboard-reel", className].filter(Boolean).join(" ")} data-vt-library-component="StudioStoryboardReel">
      <div className="vt-studio-storyboard-reel__head"><StudioSplitLeftBadge icon={<Clapperboard size={14} />}>STORYBOARD · {shots.length} SHOTS</StudioSplitLeftBadge><StudioSquareIconButton label="Add storyboard shot" icon={<Plus size={16} />} sizeVariant="compact" onClick={onAdd} /></div>
      <StudioComponentGrid cols={columns} rows={Math.min(3, rows) as 1 | 2 | 3} size="standard" aria-label="Storyboard reel">
        {shots.slice(0, columns * 3).map((shot, index) => (
          <StudioComponentGridCell key={shot.id} col={index % columns + 1} row={Math.floor(index / columns) + 1}>
            <button type="button" className="vt-studio-storyboard-reel__shot" data-selected={shot.selected ? "true" : "false"} onClick={() => onSelect?.(shot.id)}>
              <span className="vt-studio-storyboard-reel__preview">{shot.preview ?? <span>{String(index + 1).padStart(2, "0")}</span>}</span>
              <span className="vt-studio-storyboard-reel__label">{shot.title}</span>
            </button>
          </StudioComponentGridCell>
        ))}
      </StudioComponentGrid>
    </section>
  )
}
StudioStoryboardReel.displayName = "StudioStoryboardReel"
