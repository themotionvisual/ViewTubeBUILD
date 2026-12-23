import React from "react"
import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { StudioThreePositionSwitch } from "./StudioThreePositionSwitch"

describe("StudioThreePositionSwitch", () => {
  it("keeps compact intrinsic width and saturated primary track with secondary handle", () => {
    const css = readFileSync(resolve(process.cwd(), "src/styles/studio-three-position-switch.css"), "utf8")
    expect(css).toContain("width: calc(var(--vt-three-switch-height) * 2.25)")
    expect(css).toContain("flex: 0 0 auto")
    expect(css).toContain("background: var(--vt-studio-control-primary, var(--vt-studio-control-accent, var(--pair-a)))")
    expect(css).toContain("background: var(--vt-studio-control-secondary, var(--pair-b))")
    expect(css).not.toContain("width: 100%")
  })

  it("renders a long rounded track with three discrete handle positions", () => {
    const html = renderToStaticMarkup(<StudioThreePositionSwitch defaultValue={1} aria-label="Playback mode" />)
    expect(html).toContain('role="slider"')
    expect(html).toContain('aria-valuemin="0"')
    expect(html).toContain('aria-valuemax="2"')
    expect(html).toContain('aria-valuenow="1"')
    expect(html).toContain('data-vt-studio-three-position-switch="true"')
    expect(html).toContain('data-position="middle"')
    expect((html.match(/data-vt-switch-slot=/g) || []).length).toBe(3)
  })

  it("preserves the requested position and size skin in its markup", () => {
    const html = renderToStaticMarkup(<StudioThreePositionSwitch value={2} skin="white-indicator" sizeVariant="compact" aria-label="Mode" />)
    expect(html).toContain('data-size="compact"')
    expect(html).toContain('data-skin="white-indicator"')
    expect(html).toContain('data-position="right"')
    expect(html).toContain('aria-valuetext="Right"')
  })
})
