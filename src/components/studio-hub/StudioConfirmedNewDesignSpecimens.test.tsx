import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { ConfirmedNewDesignSpecimens } from "./StudioConfirmedNewDesignSpecimens"

const html = renderToStaticMarkup(<ConfirmedNewDesignSpecimens />)

describe("confirmed new-design primitive specimens", () => {
  it("shows both populated-track and empty-track bar tooltip states", () => {
    expect(html).toContain('data-vt-tooltip-specimen="filled"')
    expect(html).toContain('data-vt-tooltip-specimen="empty"')
  })

  it("shows one standard-size labeled double-side toggle specimen", () => {
    expect([...html.matchAll(/data-vt-library-component="StudioLabeledDoubleSideToggle"/g)]).toHaveLength(1)
    expect(html).toContain('data-vt-library-specimen="StudioLabeledDoubleSideToggle" data-vt-specimen-size="standard"')
    expect(html).toContain('data-size="standard"')
  })

  it("shows one standard-size tag editor box specimen", () => {
    expect([...html.matchAll(/data-vt-library-component="StudioTagEditorBox"/g)]).toHaveLength(1)
    expect(html).toContain('data-vt-library-specimen="StudioTagEditorBox" data-vt-specimen-size="standard"')
  })

  it("keeps one library-component marker on each production root", () => {
    expect([...html.matchAll(/data-vt-library-component="StudioLabeledDoubleSideToggle"/g)]).toHaveLength(1)
    expect([...html.matchAll(/data-vt-library-component="StudioTagEditorBox"/g)]).toHaveLength(1)
    expect([...html.matchAll(/data-vt-library-component="StudioBarToggleTooltip"/g)]).toHaveLength(3)
    expect(html).toContain('data-vt-library-specimen="StudioBarToggleTooltip" data-vt-library-component="StudioBarToggleTooltip"')
    expect(html).toContain('data-vt-library-specimen="StudioLabeledDoubleSideToggle"')
    expect(html).toContain('data-vt-library-specimen="StudioTagEditorBox"')
    expect(html).toContain('data-vt-library-specimen="StudioBarToggleTooltip"')
  })
})
