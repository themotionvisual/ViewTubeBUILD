import React from "react"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { StudioSplitLeftBadgeSwitch } from "./StudioSplitLeftBadgeSwitch"

describe("StudioSplitLeftBadgeSwitch placement", () => {
  const html = renderToStaticMarkup(<StudioSplitLeftBadgeSwitch label="NOTIFICATIONS" defaultChecked />)

  it("renders the switch after the label text", () => {
    expect(html).toContain('role="switch"')
    expect(html).toContain('aria-checked="true"')
    expect(html.indexOf(">NOTIFICATIONS<")).toBeGreaterThan(-1)
    expect(html.indexOf("vt-studio-split-left-badge-switch__switch")).toBeGreaterThan(html.indexOf(">NOTIFICATIONS<"))
  })

  it("keeps the switch out of the leading rail", () => {
    const railStart = html.indexOf("vt-studio-split-left-badge__rail")
    const contentStart = html.indexOf("vt-studio-split-left-badge-switch__content")
    const switchStart = html.indexOf("vt-studio-split-left-badge-switch__switch")
    expect(railStart).toBeGreaterThan(-1)
    expect(contentStart).toBeGreaterThan(railStart)
    expect(switchStart).toBeGreaterThan(contentStart)
  })

  it("gives the text area the primary color and the rail the secondary color", () => {
    const css = readFileSync(resolve(process.cwd(), "src/styles/studio-split-left-badge-switch.css"), "utf8")
    expect(css).toMatch(/__label\s*\{[^}]*background:\s*var\(--vt-studio-control-accent, var\(--pair-a\)\)\s*!important/s)
    expect(css).toMatch(/__rail\s*\{[^}]*background:\s*var\(--vt-studio-control-secondary, var\(--pair-b\)\)\s*!important/s)
    const entry = readFileSync(resolve(process.cwd(), "src/styles/studio-control-entry.css"), "utf8")
    expect(entry).toContain('@import "./studio-split-left-badge-switch.css"')
  })
})
