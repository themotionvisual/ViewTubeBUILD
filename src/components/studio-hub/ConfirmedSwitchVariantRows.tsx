import React from "react"
import { Studioswitch as StudioSwitch } from "../../studio-ui/primitives/StudioControls"
import "./studio-confirmed-switch-variants.css"

const SKINS = [
  { skin: "solid", label: "SOLID" },
  { skin: "color-swap", label: "COLOR SWAP" },
  { skin: "black-indicator", label: "BLACK" },
  { skin: "white-indicator", label: "WHITE" },
] as const

const SHAPES = [
  { shape: "round", label: "ROUND" },
  { shape: "rect", label: "RECTANGULAR" },
] as const

/**
 * Standard 44px StudioSwitch shown as two rows of four: ROUND then RECTANGULAR, each with the SOLID,
 * COLOR SWAP, BLACK and WHITE selected-indicator skins. Every cell is the production primitive.
 */
export const ConfirmedSwitchVariantRows: React.FC = () => {
  const [checked, setChecked] = React.useState<Record<string, boolean>>({ "rect-solid": true })
  return (
    <div className="vt-confirmed-switch-variants">
      {SHAPES.map(shape => (
        <section key={shape.shape} className="vt-confirmed-switch-variants__shape" aria-label={`${shape.label} switches`}>
          <h4 className="vt-confirmed-representative-heading">{shape.label}</h4>
          <div className="vt-confirmed-switch-variants__row">
            {SKINS.map(variant => {
              const key = `${shape.shape}-${variant.skin === "solid" ? "solid" : variant.skin}`
              return (
                <div key={key} className="vt-confirmed-switch-variants__cell" data-vt-library-component="StudioSwitch" data-switch-shape={shape.shape} data-switch-skin={variant.skin}>
                  <span className="vt-confirmed-switch-variants__label">{variant.label}</span>
                  <StudioSwitch
                    shape={shape.shape}
                    skin={variant.skin}
                    checked={Boolean(checked[key])}
                    aria-label={`${shape.label} switch ${variant.label}`}
                    onClick={() => setChecked(current => ({ ...current, [key]: !current[key] }))}
                  />
                </div>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
ConfirmedSwitchVariantRows.displayName = "ConfirmedSwitchVariantRows"
