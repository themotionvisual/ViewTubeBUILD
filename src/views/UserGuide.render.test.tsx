import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { MemoryRouter } from "react-router-dom"
import { describe, expect, it } from "vitest"
import UserGuide from "./UserGuide"
import { GUIDE_FEATURES } from "../content/guide-v2"
import { guideLifecycleLabel } from "./userGuideLifecycle"

const renderGuide = () =>
  renderToStaticMarkup(
    <MemoryRouter>
      <UserGuide />
    </MemoryRouter>,
  )

describe("UserGuide page", () => {
  it("renders the compact guide shell with the studio split rail", () => {
    const html = renderGuide()

    expect(html).toContain("Learn ViewTube by doing.")
    expect(html).toContain("Four ways in")
    expect(html).toContain('aria-label="Guides"')
    expect(html).toContain('aria-label="Product"')
    expect(html).toContain("ViewTube turns channel data into better creative decisions.")
  })

  it("keeps section identifiers unique", () => {
    const html = renderGuide()
    const ids = Array.from(html.matchAll(/id="([a-z-]+)"/g), (match) => match[1])

    expect(new Set(ids).size).toBe(ids.length)
  })

  it("uses humanized lifecycle labels and plain product summaries", () => {
    const performanceHub = GUIDE_FEATURES.find((feature) => feature.id === "performance-hub")

    expect(performanceHub?.summary).toBe("Older analytics surface kept for previous links.")
    expect(performanceHub?.summary).not.toContain("Legacy analytics monolith")
    expect(guideLifecycleLabel.legacy).toBe("Retired")
  })
})
