import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { SubToolbox, ToolboxScaffold } from "./Toolbox"

describe("toolbox help panels", () => {
  it("renders registry copy for a matching toolbox title", () => {
    const html = renderToStaticMarkup(
      <ToolboxScaffold title="SEO GENERATOR" icon={<span aria-hidden="true">S</span>}>
        <div>Body</div>
      </ToolboxScaffold>,
    )

    expect(html).toContain('aria-label="Toggle toolbox help"')
    expect(html).toContain("Create a metadata package with titles, descriptions, tags and packaging prompts.")
    expect(html).toContain("Next: ")
    expect(html).toContain("Check the title promise against the script.")
    expect(html).toContain("/user-guide#guide-publish")
  })

  it("renders registry copy for a matching subtoolbox title", () => {
    const html = renderToStaticMarkup(
      <SubToolbox title="Widget Visibility" icon={<span aria-hidden="true">W</span>}>
        <div>Body</div>
      </SubToolbox>,
    )

    expect(html).toContain('aria-label="Toggle subtoolbox help"')
    expect(html).toContain("Choose which supported and preview widgets appear on the Dashboard.")
    expect(html).toContain("Hide a widget here, then set its size on the Dashboard.")
  })

  it("does not invent help for an unknown module with no copy", () => {
    const html = renderToStaticMarkup(
      <ToolboxScaffold title="Unmapped surface" icon={<span aria-hidden="true">U</span>}>
        <div>Body</div>
      </ToolboxScaffold>,
    )

    expect(html).not.toContain('aria-label="Toggle toolbox help"')
  })
})
