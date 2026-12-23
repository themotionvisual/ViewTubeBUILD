import React from "react"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { StudioBadgeSwitch, type StudioBadgeSwitchVariant } from "./StudioBadgeSwitch"

const css = readFileSync(resolve(process.cwd(), "src/styles/studio-split-left-badge-switch.css"), "utf8")

const designs: Array<[StudioBadgeSwitchVariant, boolean, boolean]> = [
  ["split-left", true, false],
  ["split-left-two-line", true, true],
  ["single", false, false],
  ["two-line", false, true],
]

describe("StudioBadgeSwitch designs", () => {
  for (const [variant, hasRail, twoLine] of designs) {
    it(`renders the ${variant} design`, () => {
      const html = renderToStaticMarkup(<StudioBadgeSwitch variant={variant} label="PINNED" secondaryLabel="SHOWS AT THE TOP" />)
      expect(html).toContain(`data-vt-badge-switch-variant="${variant}"`)
      expect(html).toContain('data-vt-library-component="StudioBadgeSwitch"')
      expect(html).toContain('data-vt-studio-control="true"')
      expect(html).toContain("vt-studio-shared-focus-shell")
      expect(html.includes("data-vt-studio-split-rail")).toBe(hasRail)
      expect(html.includes("vt-studio-badge-switch__line--secondary")).toBe(twoLine)
      expect(html).toContain('role="switch"')
      expect(html.indexOf("vt-studio-badge-switch__switch")).toBeGreaterThan(html.indexOf("vt-studio-badge-switch__copy"))
    })
  }

  it("puts a direct svg icon in the rail so the single-source split icon geometry applies", () => {
    const html = renderToStaticMarkup(<StudioBadgeSwitch label="PINNED" defaultChecked />)
    expect(html).toMatch(/data-vt-studio-split-rail="true"[^>]*><svg/)
    expect(html).toContain('aria-checked="true"')
    expect(html.indexOf("vt-studio-badge-switch__text")).toBeGreaterThan(html.indexOf("data-vt-studio-split-rail"))
  })
})

describe("StudioBadgeSwitch CSS contract", () => {
  it("does not size the split rail or its icon (single-source geometry guard)", () => {
    const rail = css.match(/\.vt-studio-badge-switch__rail\s*\{([^}]*)\}/)?.[1] ?? ""
    expect(rail).not.toBe("")
    expect(rail).not.toMatch(/(^|[;\s])(width|height|min-width|max-width|margin|place-items|stroke-width)\s*:/)
    expect(css).not.toMatch(/__rail\s*>\s*svg/)
  })

  it("centers the copy on the whole badge and pins the switch without transform", () => {
    expect(css).toContain("--vt-badge-switch-inset: 4px")
    expect(css).toMatch(/__text\s*\{[^}]*position:\s*absolute;[^}]*inset:\s*0/s)
    expect(css).toMatch(/__text\s*\{[^}]*padding-inline:\s*calc\(var\(--vt-badge-switch-width\)/s)
    expect(css).toMatch(/right:\s*var\(--vt-badge-switch-inset\)/)
    expect(css).toMatch(/margin-block:\s*auto/)
    expect(css).not.toMatch(/transform:/)
  })

  it("uses a primary handle, 50% white secondary track off and 100% secondary track on", () => {
    expect(css).toContain("color-mix(in srgb, var(--vt-studio-control-secondary, var(--pair-b, #ff7f6b)) 50%, white)")
    expect(css).toMatch(/:is\(\.is-on, \.is-checked, \[aria-checked="true"\]\)\s*\{[^}]*background:\s*var\(--vt-studio-control-secondary/s)
    expect(css).toMatch(/\.vt-studio-44-handle:not\(#vt-badge-switch-ids\)\s*\{[^}]*background:\s*var\(--vt-studio-control-accent/s)
  })

  it("imports the secondary focus outline from the unified focus contract tokens", () => {
    expect(css).toContain("outline: var(--vt-studio-focus-outline-stroke) solid var(--vt-studio-focus-outline-color)")
    expect(css).toContain("outline-offset: var(--vt-studio-focus-outline-offset-resolved)")
    expect(css).toContain('[data-vt-interaction-focus="true"]')
    const contract = readFileSync(resolve(process.cwd(), "src/styles/studio-control-shared-focus-contract.css"), "utf8")
    expect(contract).toContain("--vt-studio-focus-outline-stroke")
    expect(contract).toContain("--vt-studio-focus-outline-color")
  })

  it("is imported by the control entry sheet", () => {
    const entry = readFileSync(resolve(process.cwd(), "src/styles/studio-control-entry.css"), "utf8")
    expect(entry).toContain('@import "./studio-split-left-badge-switch.css"')
  })
})
