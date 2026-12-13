import React from "react"
import "../../styles/studio-chat-composer-dock.css"

export type StudioChatComposerDockLayout = "inline-actions" | "toolbar-actions"

type StudioChatComposerDockBaseProps = {
  status?: React.ReactNode
  chips?: React.ReactNode
  tray?: React.ReactNode
  field: React.ReactNode
  className?: string
  "aria-label"?: string
}

/** Inline layout requires its trailing action; toolbar layout may omit it when the composition owns its action inside the field. */
export type StudioChatComposerDockProps =
  | (StudioChatComposerDockBaseProps & { layout?: "inline-actions"; action: React.ReactNode })
  | (StudioChatComposerDockBaseProps & { layout: "toolbar-actions"; action?: React.ReactNode })

export const StudioChatComposerDock = React.forwardRef<HTMLElement, StudioChatComposerDockProps>(
  function StudioChatComposerDock(
    {
      status,
      chips,
      tray,
      field,
      action,
      layout = "inline-actions",
      className = "",
      "aria-label": ariaLabel = "Message composer",
    },
    ref,
  ) {
    const trayNode = tray ? (
      <div className="vt-studio-chat-composer-dock__tray" data-vt-composer-part="tray" role="toolbar" aria-label="Composer tools">
        {tray}
      </div>
    ) : null

    const actionNode = action ? <div className="vt-studio-chat-composer-dock__action" data-vt-composer-part="action">{action}</div> : null

    return (
      <footer
        ref={ref}
        data-vt-studio-primitive="StudioChatComposerDock"
        data-vt-library-component="StudioChatComposerDock"
        data-vt-composer-layout={layout}
        aria-label={ariaLabel}
        className={["vt-studio-chat-composer-dock", className].filter(Boolean).join(" ")}
      >
        {status ? <div className="vt-studio-chat-composer-dock__status" data-vt-composer-part="status">{status}</div> : null}
        {chips ? <div className="vt-studio-chat-composer-dock__chips" data-vt-composer-part="chips" role="group" aria-label="Composer context">{chips}</div> : null}
        {layout === "inline-actions" ? trayNode : null}
        <div className="vt-studio-chat-composer-dock__field-row" data-vt-composer-part="field-row">
          <div className="vt-studio-chat-composer-dock__field" data-vt-composer-part="field">{field}</div>
          {layout === "inline-actions" ? actionNode : null}
        </div>
        {layout === "toolbar-actions" ? (
          <div className="vt-studio-chat-composer-dock__bottom-row" data-vt-composer-part="bottom-row">
            {trayNode}
            {actionNode}
          </div>
        ) : null}
      </footer>
    )
  },
)
StudioChatComposerDock.displayName = "StudioChatComposerDock"
export default StudioChatComposerDock
