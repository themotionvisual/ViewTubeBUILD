import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { MemoryRouter } from "react-router-dom"
import { describe, expect, it } from "vitest"
import { BrainUserToolbox } from "./BrainUserToolbox"

const renderToolbox = () => renderToStaticMarkup(
  <MemoryRouter>
    <BrainUserToolbox />
  </MemoryRouter>,
)

describe("BrainUserToolbox", () => {
  it("presents the Brain as a user workspace rather than a developer inventory", () => {
    const html = renderToolbox()

    expect(html).toContain("YOUR AI WORKSPACE")
    expect(html).toContain("What would you like to work on?")
    expect(html).toContain("Knowledge & memory")
    expect(html).toContain("Research & evidence")
    expect(html).toContain("Personalization")
    expect(html).not.toContain("Developer toolbox")
    expect(html).not.toContain("Runtime capability registry")
    expect(html).not.toContain("Trace inspector")
  })

  it("links user actions to existing Brain and creator destinations", () => {
    const html = renderToolbox()

    expect(html).toContain('data-vt-brain-destination="/ai-brain"')
    expect(html).toContain('data-vt-brain-destination="/brain-controls"')
    expect(html).toContain('data-vt-brain-destination="/research-lab"')
    expect(html).toContain('data-vt-brain-destination="/tools"')
    expect(html).toContain('data-vt-brain-destination="/brain/toolbox/capabilities"')
    expect(html).toContain('data-vt-brain-destination="/brain/toolbox/knowledge"')
    expect(html).toContain('data-vt-brain-destination="/analytics"')
    expect(html).toContain('data-vt-brain-destination="/projects"')
    expect(html).toContain('data-vt-brain-destination="/account/connect"')
  })

  it("keeps user-facing capability language separate from implementation status", () => {
    const html = renderToolbox()

    expect(html).toContain("Explore what your Brain can help with")
    expect(html).toContain("Connect the services you want your Brain to use")
    expect(html).toContain("Choose how your Brain works with your information")
    expect(html).not.toContain("NOT A LIVE EXECUTION CLAIM")
  })
})
