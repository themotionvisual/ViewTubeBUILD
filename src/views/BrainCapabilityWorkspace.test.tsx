import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { MemoryRouter } from "react-router-dom"
import { describe, expect, it } from "vitest"
import BrainCapabilityWorkspace from "./BrainCapabilityWorkspace"

const renderWorkspace = () => renderToStaticMarkup(
  <MemoryRouter>
    <BrainCapabilityWorkspace />
  </MemoryRouter>,
)

describe("BrainCapabilityWorkspace", () => {
  it("groups Brain help by creator outcomes rather than internal capability families", () => {
    const html = renderWorkspace()

    expect(html).toContain("Understand your channel")
    expect(html).toContain("Plan your next move")
    expect(html).toContain("Create better content")
    expect(html).not.toContain("Runtime capability registry")
    expect(html).not.toContain("maximumInvocationsPerTurn")
    expect(html).not.toContain("Evidence sections")
  })

  it("lets creators search and prepare a guided request in the existing Brain chat", () => {
    const html = renderWorkspace()

    expect(html).toContain("Search what you want help with")
    expect(html).toContain('data-vt-brain-capability-search="true"')
    expect(html).toContain('data-vt-brain-capability-action="true"')
    expect(html).toContain("The Brain checks your access and available information when you send a request.")
  })

  it("keeps capability discovery honest about availability", () => {
    const html = renderWorkspace()

    expect(html).toContain("Some help depends on channel information, a project, or connected services.")
    expect(html).toContain("Nothing runs just because you open this page.")
  })
})
