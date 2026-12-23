import React from "react"
import { Plus } from "lucide-react"
import type { StudioControlSize } from "../tokens"
import { StudioCloseableBadge, StudioSpectrumTag, StudioSquareIconButton, StudioTextInput, type SpectrumTagSize } from "./StudioControls"
import { StudioTagEditorBox } from "./StudioTagEditorBox"
import "../../styles/studio-extended-primitives.css"

export type StudioTagInputEditorVariant = "closeable" | "spectrum"

export interface StudioTagInputEditorProps {
  /**
   * closeable: closeable badges are sized to the tier height, matching the input and add button.
   * spectrum:  spectrum tags keep their registered height; the input and add button are sized to MATCH them.
   */
  variant?: StudioTagInputEditorVariant
  /** Size bracket for variant="closeable" (tags, input and button all share this height). */
  sizeVariant?: StudioControlSize
  /** Spectrum tag height for variant="spectrum": 20px pairs with the Mini (20px) tier; 16px drives the controls to 16px. */
  tagSize?: SpectrumTagSize
  value?: readonly string[]
  defaultValue?: readonly string[]
  onChange?: (tags: string[]) => void
  placeholder?: string
  maxTagLength?: number
  maxTags?: number
  ariaLabel?: string
  className?: string
}

const normalize = (raw: string, max: number) => raw.trim().replace(/\s+/g, " ").toUpperCase().slice(0, max)

/**
 * Tag editor composition built from building-block primitives: StudioTagEditorBox (container) holding
 * StudioTextInput + StudioSquareIconButton (add row) over a wrapping list of StudioCloseableBadge / StudioSpectrumTag.
 * Every element in a row shares ONE height — the selected size bracket — so nothing is mismatched.
 * Enter or the add button commits; Backspace on an empty input removes the last tag.
 */
export const StudioTagInputEditor: React.FC<StudioTagInputEditorProps> = ({
  variant = "closeable",
  sizeVariant = "standard",
  tagSize = "16px",
  value,
  defaultValue = [],
  onChange,
  placeholder = "ADD A TAG",
  maxTagLength = 32,
  maxTags = 50,
  ariaLabel = "Tags",
  className,
}) => {
  const [internal, setInternal] = React.useState<string[]>(() => [...defaultValue])
  const tags = value === undefined ? internal : [...value]
  const [draft, setDraft] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)
  // Spectrum variant: controls follow the tag. 20px tag -> Mini tier (20px); 15px tag -> Micro tier scaled to 15px.
  const controlSize: StudioControlSize = variant === "spectrum" ? (tagSize === "20px" ? "mini" : "micro") : sizeVariant
  const rowHeight = variant === "spectrum" ? tagSize : undefined

  const commit = (next: string[]) => { if (value === undefined) setInternal(next); onChange?.(next) }
  const add = () => {
    const label = normalize(draft, maxTagLength)
    if (label && tags.length < maxTags && !tags.includes(label)) commit([...tags, label])
    setDraft("")
    inputRef.current?.focus()
  }
  const remove = (index: number) => commit(tags.filter((_, i) => i !== index))

  const boxStyle: React.CSSProperties = {
    flexDirection: "column",
    flexWrap: "nowrap",
    alignItems: "stretch",
    ...(rowHeight ? ({ "--vt-x-row-h": rowHeight } as React.CSSProperties) : null),
  }

  return (
    <StudioTagEditorBox
      sizeVariant={controlSize}
      className={["vt-x vt-x-tag-editor", className].filter(Boolean).join(" ")}
      role="group"
      aria-label={ariaLabel}
      data-vt-library-component="StudioTagInputEditor"
      data-variant={variant}
      data-tag-size={variant === "spectrum" ? tagSize : undefined}
      style={boxStyle}
    >
      <div className="vt-x-tag-editor__composer" data-vt-studio-control="true" data-size={controlSize}>
        <StudioTextInput
          ref={inputRef}
          sizeVariant={controlSize}
          value={draft}
          placeholder={placeholder}
          maxLength={maxTagLength}
          autoComplete="off"
          spellCheck={false}
          aria-label="New tag name"
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === ",") { event.preventDefault(); add() }
            else if (event.key === "Backspace" && !draft && tags.length) remove(tags.length - 1)
          }}
        />
        <StudioSquareIconButton
          sizeVariant={controlSize}
          label="Add tag"
          icon={<Plus aria-hidden="true" />}
          disabled={!draft.trim() || tags.length >= maxTags}
          onClick={add}
        />
      </div>
      {tags.length ? (
        <ul className="vt-x-tag-editor__list">
          {tags.map((tag, index) => (
            <li key={`${index}:${tag}`}>
              {variant === "closeable" ? (
                <StudioCloseableBadge label={tag} sizeVariant={controlSize} entering={false} onClose={() => remove(index)} />
              ) : (
                <StudioSpectrumTag label={`${tag} ×`} spectrumKey={tag} size={tagSize} ariaLabel={`Remove ${tag}`} onClick={() => remove(index)} />
              )}
            </li>
          ))}
        </ul>
      ) : null}
    </StudioTagEditorBox>
  )
}
StudioTagInputEditor.displayName = "StudioTagInputEditor"
