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

  it("uses the canonical two-line text format for long headers without growing the Standard module", () => {
    const css = readFileSync(resolve(process.cwd(), "src/styles/studio-resource-checklist.css"), "utf8")
    expect(css).toContain("height: var(--vt-top-split-size, 44px)")
    expect(css).toContain("max-height: var(--vt-top-split-size, 44px)")
    expect(css).toContain("white-space: nowrap")
    expect(css).toContain(".vt-studio-resource-checklist__header-two-line")
    expect(css).not.toContain("max-height: none")
    expect(css).not.toContain("text-wrap: balance")
    expect(css).not.toContain("height: auto")
  })

  it("keeps the resource header at the standard 44px bracket with a square 1:1 icon rail", () => {
    const html = renderToStaticMarkup(
      <StudioResourceChecklist title="PRE-PUBLICATION CHECKLIST" items={[{ id: "one", label: "Ready" }]} />,
    )
    const css = readFileSync(resolve(process.cwd(), "src/styles/studio-resource-checklist.css"), "utf8")
    expect(html).toContain('data-vt-studio-resource-header="two-line"')
    expect(html).toContain('data-vt-studio-header-line="first"')
    expect(html).toContain('data-vt-studio-header-line="second"')
    expect(css).toContain("height: var(--vt-top-split-size, 44px)")
    expect(css).toContain("max-height: var(--vt-top-split-size, 44px)")
    expect(css).toContain("aspect-ratio: 1 / 1")
    expect(css).not.toContain("max-height: none")
    expect(css).not.toContain("height: auto")
  })

  it("splits a long unbroken header token into two valid text lines", () => {
    const html = renderToStaticMarkup(
      <StudioResourceChecklist title="PREPUBLICATIONCHECKLIST" items={[]} />,
    )
    expect(html).toContain('data-vt-studio-resource-header="two-line"')
    expect(html).toContain("PREPUBLICATI")
    expect(html).toContain("ONCHECKLIST")
  })

  it("keeps short resource checklist titles on the standard single-line header", () => {
    const html = renderToStaticMarkup(
      <StudioResourceChecklist title="CHECKLIST" items={[]} />,
    )
    expect(html).toContain('data-vt-studio-resource-header="single-line"')
    expect(html).not.toContain('data-vt-studio-header-line="second"')
  })

  it("uses the tightened checklist task typography", () => {
    const css = readFileSync(resolve(process.cwd(), "src/styles/studio-resource-checklist.css"), "utf8")
    expect(css).toContain("font-size: 14.8px")
    expect(css).toContain("line-height: 1.0")
  })

})
