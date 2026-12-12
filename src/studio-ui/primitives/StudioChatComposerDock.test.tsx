import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { StudioChatComposerDock } from "./StudioChatComposerDock"

const renderDock = (layout?: "inline-actions" | "toolbar-actions") => {
  const shared = {
    field: <textarea aria-label="Message" />,
    tray: <button type="button">Tools</button>,
    action: <button type="button">Send</button>,
  }
  return layout === "toolbar-actions"
    ? renderToStaticMarkup(<StudioChatComposerDock {...shared} layout="toolbar-actions" />)
    : renderToStaticMarkup(<StudioChatComposerDock {...shared} layout="inline-actions" />)
}

describe("StudioChatComposerDock", () => {
  it("preserves the existing inline-actions layout by default", () => {
    const html = renderDock()

    expect(html).toContain('data-vt-composer-layout="inline-actions"')
    expect(html.indexOf('aria-label="Composer tools"')).toBeLessThan(html.indexOf('aria-label="Message"'))
    expect(html.indexOf('aria-label="Message"')).toBeLessThan(html.indexOf(">Send</button>"))
    expect(html).toContain('data-vt-composer-part="field-row"')
  })


  it("allows toolbar-actions layouts to omit the dock action when the composition owns its action inside the field", () => {
    const html = renderToStaticMarkup(
      <StudioChatComposerDock
        layout="toolbar-actions"
        field={<textarea aria-label="Message" />}
        tray={<button type="button">Tools</button>}
      />,
    )

    expect(html).toContain('data-vt-composer-layout="toolbar-actions"')
    expect(html).toContain('data-vt-composer-part="bottom-row"')
    expect(html).not.toContain('data-vt-composer-part="action"')
  })

  it("supports a bottom toolbar after the message field", () => {
    const html = renderDock("toolbar-actions")

    expect(html).toContain('data-vt-composer-layout="toolbar-actions"')
    expect(html.indexOf('aria-label="Message"')).toBeLessThan(html.indexOf('aria-label="Composer tools"'))
    expect(html.indexOf('aria-label="Composer tools"')).toBeLessThan(html.indexOf(">Send</button>"))
    expect(html).toContain('data-vt-composer-part="bottom-row"')
  })

  it("allows the field to own its action rail without rendering an empty toolbar action slot", () => {
    const html = renderToStaticMarkup(
      <StudioChatComposerDock
        layout="toolbar-actions"
        field={<div><textarea aria-label="Message" /><button type="button">Send</button></div>}
        tray={<button type="button">Tools</button>}
      />,
    )

    expect(html).toContain('data-vt-composer-layout="toolbar-actions"')
    expect(html).toContain(">Send</button>")
    expect(html).not.toContain('data-vt-composer-part="action"')
  })
})
