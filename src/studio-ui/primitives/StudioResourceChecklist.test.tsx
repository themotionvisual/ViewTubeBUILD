import React from "react"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { StudioResourceChecklist } from "./StudioResourceChecklist"

describe("StudioResourceChecklist", () => {
  it("renders an interactive read-only checklist with completion state and no authoring inputs", () => {
    const html = renderToStaticMarkup(
      <StudioResourceChecklist
        title="PUBLISHING SETTINGS CHECKLIST"
        items={[
          { id: "visibility", label: "Visibility matches the release plan", checked: true },
          { id: "schedule", label: "Schedule is correct", checked: false },
        ]}
      />,
    )

    expect(html).toContain('data-vt-studio-resource-checklist="true"')
    expect(html).toContain('data-vt-studio-control-kind="resource-checklist"')
    expect(html).toContain('role="progressbar"')
    expect(html).toContain('aria-valuenow="50"')
    expect(html).toContain("COMPLETION 50%")
    expect(html).toContain("PUBLISHING SETTINGS CHECKLIST")
    expect(html).not.toContain("ADD A TASK")
    expect(html).not.toContain("SUBTITLE")
    expect(html).not.toContain("<input")
    expect(html).not.toContain("vt-studio-checkbox-card")
  })

  it("keeps disabled rows visible and exposes their disabled state", () => {
    const html = renderToStaticMarkup(
      <StudioResourceChecklist items={[
        { id: "ready", label: "Ready", checked: true },
        { id: "pending", label: "Pending", disabled: true },
      ]} />,
    )
    expect(html).toContain('data-disabled="true"')
    expect(html).toContain('aria-valuenow="50"')
  })

  it("allows long header text and checklist labels to wrap without clipping", () => {
    const css = readFileSync(resolve(process.cwd(), "src/styles/studio-resource-checklist.css"), "utf8")
    expect(css).toContain("height: auto")
    expect(css).toContain("max-height: none")
    expect(css).toContain("white-space: normal")
    expect(css).toContain("overflow-wrap: anywhere")
    expect(css).toContain("text-wrap: balance")
    expect(css).not.toContain("text-overflow: ellipsis")
  })
  it("uses the tightened checklist task typography", () => {
    const css = readFileSync(resolve(process.cwd(), "src/styles/studio-resource-checklist.css"), "utf8")
    expect(css).toContain("font-size: 14.8px")
    expect(css).toContain("line-height: 1.0")
  })

})
