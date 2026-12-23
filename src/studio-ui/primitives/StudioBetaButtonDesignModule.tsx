import React from "react"
import { ChevronRight, Plus, Settings2 } from "lucide-react"
import "../../styles/studio-control-entry.css"
import "../../styles/studio-beta-button-design.css"
import "../../styles/studio-beta-button-design-module.css"
import { StudioButton, StudioCircleIconButton, StudioSplitLeftButton, StudioSquareIconButton } from "./StudioControls"

export interface StudioBetaButtonDesignModuleProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Module heading. */
  title?: React.ReactNode
  /** One-line summary of the design being proposed. */
  note?: React.ReactNode
  /** Optional representative row; the four canonical representatives render by default. */
  children?: React.ReactNode
}

/**
 * Beta button design module.
 *
 * A presentation module, not a new control: it renders the canonical Button,
 * Split Button, Square Icon Button and Circle Icon Button at the 44px standard
 * tier inside one opt-in scope, where buttons carry a 50% secondary drop
 * shadow and travel on hover and press. Canonical Studio buttons stay flat;
 * everything here is scoped to `.vt-studio-beta-button-design`.
 */
export const StudioBetaButtonDesignModule: React.FC<StudioBetaButtonDesignModuleProps> = ({
  title = "BETA BUTTON DESIGN",
  note = "Shadow plus hover and press travel, standard 44px tier.",
  children,
  className,
  ...props
}) => (
  <section
    {...props}
    className={["vt-studio-beta-button-design-module", "vt-studio-beta-button-design", className].filter(Boolean).join(" ")}
    data-vt-studio-control="true"
    data-vt-studio-control-kind="beta-button-design-module"
    data-vt-studio-exception="beta-button-design"
    data-size="standard"
  >
    <header className="vt-studio-beta-button-design-module__head">
      <span className="vt-studio-beta-button-design-module__title">{title}</span>
      {note ? <span className="vt-studio-beta-button-design-module__note">{note}</span> : null}
    </header>
    <div className="vt-studio-beta-button-design-module__row">
      {children ?? (
        <>
          <StudioButton sizeVariant="standard">Button</StudioButton>
          <StudioSplitLeftButton sizeVariant="standard" icon={<ChevronRight aria-hidden="true" focusable="false" />}>Split</StudioSplitLeftButton>
          <StudioSquareIconButton sizeVariant="standard" label="Square icon button" icon={<Plus aria-hidden="true" focusable="false" />} />
          <StudioCircleIconButton sizeVariant="standard" label="Circle icon button" icon={<Settings2 aria-hidden="true" focusable="false" />} />
        </>
      )}
    </div>
  </section>
)
StudioBetaButtonDesignModule.displayName = "StudioBetaButtonDesignModule"

export default StudioBetaButtonDesignModule
