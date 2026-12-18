import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { MemoryRouter } from "react-router-dom"
import { describe, expect, it } from "vitest"
import UserGuide from "./UserGuide"

const renderGuide = () =>
  renderToStaticMarkup(
    <MemoryRouter>
      <UserGuide />
    </MemoryRouter>,
  )

describe("UserGuide page", () => {
  it("renders every guide page with its approved summary", () => {
    const html = renderGuide()

    expect(html).toContain("Every guide page")
    expect(html).toContain("Analytics turns synced YouTube data into evidence you can act on.")
    expect(html).toContain("You stay in control of your data.")
  })

  it("keeps section identifiers unique", () => {
    const html = renderGuide()
    const ids = Array.from(html.matchAll(/id="([a-z-]+)"/g), (match) => match[1])

    expect(new Set(ids).size).toBe(ids.length)
  })

  it("uses humanized lifecycle labels and plain product summaries", () => {
    const html = renderGuide()

    expect(html).toContain("Older analytics surface kept for previous links.")
    expect(html).not.toContain("Legacy analytics monolith")
    expect(html).toContain(">Retired<")
  })
})
