import React from "react"
import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { StudioThreePositionSwitch } from "./StudioThreePositionSwitch"

describe("StudioThreePositionSwitch", () => {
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
