import React from "react"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import {
  StudioSingleLineBadgeSwitch,
  StudioSplitLeftBadgeSwitch,
  StudioSplitLeftTwoLineBadgeSwitch,
  StudioTwoLineBadgeSwitch,
} from "./StudioSplitLeftBadgeSwitch"

const css = readFileSync(resolve(process.cwd(), "src/styles/studio-split-left-badge-switch.css"), "utf8")

describe("badge switch designs", () => {
  const designs = [
    ["split-left", true, false, <StudioSplitLeftBadgeSwitch key="a" label="PINNED" />],
    ["split-left-two-line", true, true, <StudioSplitLeftTwoLineBadgeSwitch key="b" label="PINNED" secondaryLabel="SHOWS AT THE TOP" />],
    ["single", false, false, <StudioSingleLineBadgeSwitch key="c" label="PINNED" />],
    ["two-line", false, true, <StudioTwoLineBadgeSwitch key="d" label="PINNED" secondaryLabel="SHOWS AT THE TOP" />],
  ] as const

  for (const [variant, hasRail, twoLine, node] of designs) {
    it(`renders the ${variant} design`, () => {
      const html = renderToStaticMarkup(node)
      expect(html).toContain(`data-vt-badge-switch-variant="${variant}"`)
      expect(html.includes("vt-studio-badge-switch__rail")).toBe(hasRail)
      expect(html.includes("vt-studio-badge-switch__line--secondary")).toBe(twoLine)
      expect(html).toContain('role="switch"')
      expect(html.indexOf("vt-studio-badge-switch__switch")).toBeGreaterThan(html.indexOf("vt-studio-badge-switch__copy"))
      expect(html.indexOf("vt-studio-badge-switch__switch")).toBeGreaterThan(html.indexOf("vt-studio-badge-switch__text"))
      expect(html).not.toContain("disabled")
    })
  }

  it("keeps the switch out of the rail and reflects the checked state", () => {
    const html = renderToStaticMarkup(<StudioSplitLeftBadgeSwitch label="PINNED" defaultChecked />)
    expect(html.indexOf("vt-studio-badge-switch__text")).toBeGreaterThan(html.indexOf("vt-studio-badge-switch__rail"))
    expect(html.indexOf("vt-studio-badge-switch__switch")).toBeGreaterThan(html.indexOf("vt-studio-badge-switch__text"))
    expect(html).toContain('aria-checked="true"')
  })
})

describe("badge switch CSS contract", () => {
  it("centers the copy on the whole text area and positions the switch without transform", () => {
    expect(css).toContain("--vt-badge-switch-inset: 4px")
    expect(css).toMatch(/__text\s*\{[^}]*padding-inline:\s*calc\(var\(--vt-badge-switch-width\)/s)
    expect(css).toMatch(/position:\s*absolute\s*!important/)
    expect(css).toMatch(/right:\s*var\(--vt-badge-switch-inset\)/)
    expect(css).toMatch(/margin-block:\s*auto/)
    expect(css).not.toMatch(/transform:/)
  })

  it("uses a primary handle, 50% white secondary track off and 100% secondary track on", () => {
    expect(css).toContain("color-mix(in srgb, var(--vt-studio-control-secondary, var(--pair-b, #ff7f6b)) 50%, white)")
    expect(css).toMatch(/:is\(\.is-on, \.is-checked, \[aria-checked="true"\]\)\s*\{[^}]*background:\s*var\(--vt-studio-control-secondary/s)
    expect(css).toMatch(/\.vt-studio-44-handle\s*\{[^}]*background:\s*var\(--vt-studio-control-accent/s)
  })

  it("is imported by the control entry sheet", () => {
    const entry = readFileSync(resolve(process.cwd(), "src/styles/studio-control-entry.css"), "utf8")
    expect(entry).toContain('@import "./studio-split-left-badge-switch.css"')
  })
})
