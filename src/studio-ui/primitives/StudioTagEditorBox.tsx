import React from "react"
import type { StudioControlSize } from "../tokens"
import "../../styles/studio-tag-editor-box.css"

export interface StudioTagEditorBoxProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Size bracket the box and its children follow. */
  sizeVariant?: StudioControlSize
  /** Allows a compound control to own the root specimen marker; standalone use defaults to this primitive. */
  "data-vt-library-component"?: string
}

/**
 * The tag editor's container box as its own building block: a black-stroked, tier-radius panel with the
 * 50% primary fill that holds closeable badges, the square icon (add) button and the text input.
 */
export const StudioTagEditorBox = React.forwardRef<HTMLDivElement, StudioTagEditorBoxProps>(
  ({ sizeVariant = "standard", className, children, "data-vt-library-component": libraryComponent, ...rest }, ref) => (
    <div
      ref={ref}
      {...rest}
      className={["vt-studio-tag-editor-box", className].filter(Boolean).join(" ")}
      data-vt-studio-control="true"
      data-vt-library-component={libraryComponent ?? "StudioTagEditorBox"}
      data-size={sizeVariant}
    >
      {children}
    </div>
  ),
)
StudioTagEditorBox.displayName = "StudioTagEditorBox"
