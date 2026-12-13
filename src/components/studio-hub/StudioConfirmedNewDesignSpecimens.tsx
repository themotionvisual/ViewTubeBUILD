import React from "react"
import { Plus } from "lucide-react"
import { StudioCloseableBadge, StudioSquareIconButton, StudioTextInput } from "../../studio-ui/primitives/StudioControls"
import { StudioLabeledDoubleSideToggle } from "../../studio-ui/primitives/StudioLabeledDoubleSideToggle"
import { StudioBarToggleTooltip } from "../../studio-ui/primitives/StudioBarToggleTooltip"
import { StudioTagEditorBox } from "../../studio-ui/primitives/StudioTagEditorBox"

const FORMAT_OPTIONS = ["ALL VIDEOS", "SHORTS ONLY", "LONG FORM ONLY"] as const
const SORT_OPTIONS = ["DATE", "VIEWS", "LENGTH", "TITLE"] as const
const SIZE_TIERS = ["supreme", "standard", "compact", "mini", "micro"] as const
type SpecimenSize = typeof SIZE_TIERS[number]

const withSizeValues = <T,>(value: T): Record<SpecimenSize, T> =>
  Object.fromEntries(SIZE_TIERS.map(size => [size, value])) as Record<SpecimenSize, T>

/**
 * Direct-primitive specimens for the newest building blocks. Each row renders ONE production export
 * (no catalog-only lookalike) and carries data-vt-library-component so the confirmed library can list it.
 */
export const ConfirmedNewDesignSpecimens: React.FC = () => {
  const [formatBySize, setFormatBySize] = React.useState<Record<SpecimenSize, string>>(() => withSizeValues(FORMAT_OPTIONS[0]))
  const [sortBySize, setSortBySize] = React.useState<Record<SpecimenSize, string>>(() => withSizeValues(SORT_OPTIONS[0]))
  const [tagsBySize, setTagsBySize] = React.useState<Record<SpecimenSize, string[]>>(() => withSizeValues(["CREATOR", "VIDEO"]))
  const [draftBySize, setDraftBySize] = React.useState<Record<SpecimenSize, string>>(() => withSizeValues(""))

  const add = (size: SpecimenSize) => {
    const next = draftBySize[size].trim().toUpperCase()
    if (next && !tagsBySize[size].includes(next)) {
      setTagsBySize(current => ({ ...current, [size]: [...current[size], next] }))
    }
    setDraftBySize(current => ({ ...current, [size]: "" }))
  }
  const remove = (size: SpecimenSize, tag: string) => {
    setTagsBySize(current => ({ ...current, [size]: current[size].filter(item => item !== tag) }))
  }

  return (
    <div className="vt-confirmed-new-design-specimens" style={{ display: "grid", gap: 16 }}>
      <div data-vt-library-specimen="StudioLabeledDoubleSideToggle">
        <small>LABELED DOUBLE SIDE TOGGLE · FIVE SIZE TIERS</small>
        {SIZE_TIERS.map(size => (
          <div key={size} data-vt-specimen-size={size} style={{ display: "grid", gap: 4 }}>
            <small>{size.toUpperCase()}</small>
            <StudioLabeledDoubleSideToggle
              size={size}
              centerLabel="SORT BY:"
              left={{ options: FORMAT_OPTIONS, value: formatBySize[size], onValueChange: value => setFormatBySize(current => ({ ...current, [size]: value })), ariaLabel: "Format " + size }}
              right={{ options: SORT_OPTIONS, value: sortBySize[size], onValueChange: value => setSortBySize(current => ({ ...current, [size]: value })), ariaLabel: "Sort " + size }}
            />
          </div>
        ))}
      </div>
      <div data-vt-library-specimen="StudioBarToggleTooltip">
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
      <div data-vt-library-specimen="StudioTagEditorBox">
        <small>TAG EDITOR BOX · FIVE SIZE TIERS · CLOSEABLE BADGES + ICON BUTTON + TEXT INPUT</small>
        {SIZE_TIERS.map(size => (
          <div key={size} data-vt-specimen-size={size} style={{ display: "grid", gap: 4 }}>
            <small>{size.toUpperCase()}</small>
            <StudioTagEditorBox sizeVariant={size} role="group" aria-label={"Tag editor box " + size + " specimen"}>
              {tagsBySize[size].map(tag => <StudioCloseableBadge key={tag} sizeVariant={size} label={tag} entering={false} onClose={() => remove(size, tag)} />)}
              <StudioTextInput sizeVariant={size} value={draftBySize[size]} placeholder="ADD A TAG" aria-label={"New tag " + size} onChange={event => setDraftBySize(current => ({ ...current, [size]: event.target.value }))} onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); add(size) } }} />
              <StudioSquareIconButton sizeVariant={size} label="Add tag" icon={<Plus aria-hidden="true" />} disabled={!draftBySize[size].trim()} onClick={() => add(size)} />
            </StudioTagEditorBox>
          </div>
        ))}
      </div>
    </div>
  )
}
ConfirmedNewDesignSpecimens.displayName = "ConfirmedNewDesignSpecimens"
