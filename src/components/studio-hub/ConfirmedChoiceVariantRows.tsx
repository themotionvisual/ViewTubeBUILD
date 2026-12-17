import React from "react"
import { StudioCheckbox, StudioRadio, StudioXCheckbox } from "../../studio-ui/primitives/StudioControls"
import { StudioCheckboxCard } from "../../studio-ui/primitives/StudioCheckboxCard"
import "./studio-confirmed-switch-variants.css"

const SKINS = [
  { skin: "solid", label: "SOLID" },
  { skin: "color-swap", label: "COLOR SWAP" },
  { skin: "black-indicator", label: "BLACK" },
  { skin: "white-indicator", label: "WHITE" },
] as const

const CHOICES = [
  { id: "radio", label: "RADIO", Control: StudioRadio },
  { id: "checkbox", label: "CHECKBOX", Control: StudioCheckbox },
  { id: "x-checkbox", label: "X CHECKBOX", Control: StudioXCheckbox },
] as const

/** Settings text for the Family wrapper: the colouring options these rows demonstrate. */
export const CONFIRMED_CHOICE_COLOURING_SETTINGS = [
  "Selected-indicator colouring: SOLID uses the primary fill, COLOR SWAP swaps the pair, BLACK and WHITE draw a black or white indicator.",
  "Radio is round; checkbox and X checkbox are square. All three use the same four skins and the standard 44px size.",
] as const

/**
 * Standard 44px StudioRadio, StudioCheckbox and StudioXCheckbox, one row of four skins each:
 * SOLID, COLOR SWAP, BLACK and WHITE. Every cell is the production primitive.
 */
export const ConfirmedChoiceVariantRows: React.FC = () => {
  const [checked, setChecked] = React.useState<Record<string, boolean>>({ "radio-solid": true, "checkbox-solid": true, "x-checkbox-solid": true })
  return (
    <div className="vt-confirmed-switch-variants">
      {CHOICES.map(choice => (
        <section key={choice.id} className="vt-confirmed-switch-variants__shape" aria-label={`${choice.label} variants`}>
          <h4 className="vt-confirmed-representative-heading">{choice.label}</h4>
          <div className="vt-confirmed-switch-variants__row">
            {SKINS.map(variant => {
              const key = `${choice.id}-${variant.skin}`
              const Control = choice.Control
              return (
                <div key={key} className="vt-confirmed-switch-variants__cell" data-vt-library-component={choice.id === "radio" ? "StudioRadio" : choice.id === "checkbox" ? "StudioCheckbox" : "StudioXCheckbox"} data-choice-skin={variant.skin}>
                  <span className="vt-confirmed-switch-variants__label">{variant.label}</span>
                  <Control
                    skin={variant.skin}
                    sizeVariant="standard"
                    checked={Boolean(checked[key])}
                    aria-label={`${choice.label} ${variant.label}`}
                    onClick={() => setChecked(current => ({ ...current, [key]: !current[key] }))}
                  />
                </div>
              )
            })}
          </div>
        </section>
      ))}
      <section className="vt-confirmed-switch-variants__shape" aria-label="Checkbox card variants">
        <h4 className="vt-confirmed-representative-heading">CHECKBOX CARD</h4>
        <div style={{ display: "grid", gap: 8, width: "100%" }}>
          <StudioCheckboxCard label="Check traffic sources" />
          <StudioCheckboxCard label="Compare CTR by source, not only channel-wide" defaultChecked />
        </div>
      </section>
    </div>
  )
}
ConfirmedChoiceVariantRows.displayName = "ConfirmedChoiceVariantRows"
