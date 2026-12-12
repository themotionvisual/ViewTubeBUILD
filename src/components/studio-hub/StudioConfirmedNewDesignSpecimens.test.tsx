import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { ConfirmedNewDesignSpecimens } from "./StudioConfirmedNewDesignSpecimens"

const html = renderToStaticMarkup(<ConfirmedNewDesignSpecimens />)
const sizeTiers = ["supreme", "standard", "compact", "mini", "micro"] as const

describe("confirmed new-design primitive specimens", () => {
  it("shows both populated-track and empty-track bar tooltip states", () => {
    expect(html).toContain('data-vt-tooltip-specimen="filled"')
    expect(html).toContain('data-vt-tooltip-specimen="empty"')
  })

  it("shows the labeled double-side toggle in all five supported size tiers", () => {
    const sizes = [...html.matchAll(/data-vt-library-component="StudioLabeledDoubleSideToggle"[^>]*data-size="(supreme|standard|compact|mini|micro)"/g)].map(match => match[1])
    expect(sizes).toEqual(sizeTiers)
  })

  it("shows the tag editor box in all five supported size tiers", () => {
    const sizes = [...html.matchAll(/data-vt-library-component="StudioTagEditorBox"[^>]*data-size="(supreme|standard|compact|mini|micro)"/g)].map(match => match[1])
    expect(sizes).toEqual(sizeTiers)
  })

  it("keeps one library-component marker on each production root", () => {
    expect([...html.matchAll(/data-vt-library-component="StudioLabeledDoubleSideToggle"/g)]).toHaveLength(5)
    expect([...html.matchAll(/data-vt-library-component="StudioTagEditorBox"/g)]).toHaveLength(5)
    expect([...html.matchAll(/data-vt-library-component="StudioBarToggleTooltip"/g)]).toHaveLength(2)
    expect(html).toContain('data-vt-library-specimen="StudioLabeledDoubleSideToggle"')
    expect(html).toContain('data-vt-library-specimen="StudioTagEditorBox"')
    expect(html).toContain('data-vt-library-specimen="StudioBarToggleTooltip"')
  })
})
