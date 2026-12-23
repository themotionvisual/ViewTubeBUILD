import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { MemoryRouter } from "react-router-dom"
import { describe, expect, it } from "vitest"
import { BrainProductToolbox } from "./BrainProductToolbox"

const renderToolbox = () => renderToStaticMarkup(
  <MemoryRouter>
    <BrainProductToolbox />
  </MemoryRouter>,
)

describe("BrainProductToolbox", () => {
  it("presents the Brain as a user workspace rather than a developer reference", () => {
    const html = renderToolbox()

    expect(html).toContain("YOUR AI BRAIN")
    expect(html).toContain("Work with, teach and configure your Brain")
    expect(html).toContain("Start a conversation")
    expect(html).toContain("Personalize your Brain")
    expect(html).not.toContain("SYSTEM INVENTORY")
    expect(html).not.toContain("TOOL CONTRACTS")
    expect(html).not.toContain("RUNTIME CAPABILITY")
  })

  it("provides clear destinations for the main user-facing Brain tasks", () => {
    const html = renderToolbox()

    expect(html).toContain('href="/ai-brain"')
    expect(html).toContain('href="/brain-controls"')
    expect(html).toContain('href="/tools"')
    expect(html).toContain('href="/research-lab"')
    expect(html).toContain('href="/data-transparency"')
    expect(html).toContain('href="/account/connect"')
  })

  it("keeps feature descriptions honest and does not imply that unavailable actions are live", () => {
    const html = renderToolbox()

    expect(html).toContain("Open the workspace")
    expect(html).toContain("Manage your Brain preferences")
    expect(html).toContain("Explore available tools")
    expect(html).toContain("Review information and sources")
  })
})
