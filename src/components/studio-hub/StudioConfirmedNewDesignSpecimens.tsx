import React from "react"
import { Calendar, Clock, Eye, Plus } from "lucide-react"
import { StudioCloseableBadge, StudioSquareIconButton, StudioTextInput } from "../../studio-ui/primitives/StudioControls"
import { StudioLabeledDoubleSideToggle } from "../../studio-ui/primitives/StudioLabeledDoubleSideToggle"
import { StudioBarToggleTooltip } from "../../studio-ui/primitives/StudioBarToggleTooltip"
import { StudioTagEditorBox } from "../../studio-ui/primitives/StudioTagEditorBox"
import { StudioSplitLeftSpectrumTag } from "../../studio-ui/primitives/StudioSplitLeftSpectrumTag"

const FORMAT_OPTIONS = ["ALL VIDEOS", "SHORTS ONLY", "LONG FORM ONLY"] as const
const SORT_OPTIONS = ["DATE", "VIEWS", "LENGTH", "TITLE"] as const

/**
 * One standard-size representative for each new building block. The Direct
 * Primitive Representatives section owns the canonical standard specimens;
 * this section demonstrates composition/anatomy, not a second five-tier ladder.
 */
export const ConfirmedNewDesignSpecimens: React.FC = () => {
  const [format, setFormat] = React.useState<string>(FORMAT_OPTIONS[0])
  const [sort, setSort] = React.useState<string>(SORT_OPTIONS[0])
  const [tags, setTags] = React.useState<string[]>(["CREATOR", "VIDEO"])
  const [draft, setDraft] = React.useState("")

  const add = () => {
    const next = draft.trim().toUpperCase()
    if (next && !tags.includes(next)) setTags(current => [...current, next])
    setDraft("")
  }

  const remove = (tag: string) => setTags(current => current.filter(item => item !== tag))

  return (
    <div className="vt-confirmed-new-design-specimens" style={{ display: "grid", gap: 16 }}>
      <div data-vt-library-specimen="StudioLabeledDoubleSideToggle" data-vt-specimen-size="standard">
        <small>LABELED DOUBLE SIDE TOGGLE · STANDARD</small>
        <StudioLabeledDoubleSideToggle
          size="standard"
          centerLabel="SORT BY:"
          left={{ options: FORMAT_OPTIONS, value: format, onValueChange: setFormat, ariaLabel: "Format" }}
          right={{ options: SORT_OPTIONS, value: sort, onValueChange: setSort, ariaLabel: "Sort" }}
        />
      </div>
      <div data-vt-library-specimen="StudioBarToggleTooltip" data-vt-library-component="StudioBarToggleTooltip">
        <small>BAR TOGGLE TOOLTIP · FILLED + EMPTY TRACK · 2×</small>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 24 }}>
          <div data-vt-tooltip-specimen="filled" style={{ position: "relative", width: 96, height: 44, marginTop: 64 }}>
            <StudioBarToggleTooltip value={63} className="is-specimen" />
          </div>
          <div data-vt-tooltip-specimen="empty" style={{ position: "relative", width: 96, height: 44, marginTop: 64 }}>
            <StudioBarToggleTooltip value={0} empty className="is-specimen" />
          </div>
        </div>
      </div>
      <div data-vt-library-specimen="StudioTagEditorBox" data-vt-specimen-size="standard">
        <small>TAG EDITOR BOX · STANDARD · CLOSEABLE BADGES + ICON BUTTON + TEXT INPUT</small>
        <StudioTagEditorBox sizeVariant="standard" role="group" aria-label="Tag editor box standard specimen">
          {tags.map(tag => <StudioCloseableBadge key={tag} sizeVariant="standard" label={tag} entering={false} onClose={() => remove(tag)} />)}
          <StudioTextInput sizeVariant="standard" value={draft} placeholder="ADD A TAG" aria-label="New tag" onChange={event => setDraft(event.target.value)} onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); add() } }} />
          <StudioSquareIconButton sizeVariant="standard" label="Add tag" icon={<Plus aria-hidden="true" />} disabled={!draft.trim()} onClick={add} />
        </StudioTagEditorBox>
      </div>
      <div data-vt-library-specimen="StudioSplitLeftSpectrumTag" data-vt-specimen-size="16px + 20px">
        <small>SPLIT-LEFT SPECTRUM TAG · 16PX + 20PX · VIEWS (EYE) / LENGTH (CLOCK) / DATE (CALENDAR)</small>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          <StudioSplitLeftSpectrumTag size="16px" icon={<Eye />} label="1.2K" spectrumKey="views-specimen" ariaLabel="1.2K views" />
          <StudioSplitLeftSpectrumTag size="16px" icon={<Clock />} label="1:30" spectrumKey="length-specimen" ariaLabel="Length 1:30" />
          <StudioSplitLeftSpectrumTag size="16px" icon={<Calendar />} label="12/4/26" spectrumKey="date-specimen" ariaLabel="Published 12/4/26" />
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginTop: 8 }}>
          <StudioSplitLeftSpectrumTag size="20px" icon={<Eye />} label="1.2K" spectrumKey="views-specimen" ariaLabel="1.2K views" />
          <StudioSplitLeftSpectrumTag size="20px" icon={<Clock />} label="1:30" spectrumKey="length-specimen" ariaLabel="Length 1:30" />
          <StudioSplitLeftSpectrumTag size="20px" icon={<Calendar />} label="12/4/26" spectrumKey="date-specimen" ariaLabel="Published 12/4/26" />
        </div>
      </div>
    </div>
  )
}
ConfirmedNewDesignSpecimens.displayName = "ConfirmedNewDesignSpecimens"
