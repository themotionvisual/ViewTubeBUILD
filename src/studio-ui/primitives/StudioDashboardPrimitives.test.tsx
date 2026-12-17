import React from "react"
import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { STUDIO_CONTROL_SIZE_BASE } from "../tokens"
import {
  STUDIO_METRIC_ICON_SET,
  StudioMetricIcon,
  StudioSpectrumIcon,
} from "./StudioDashboardPrimitives"

describe("Studio dashboard-derived primitives", () => {
  it("keeps a complete, stable semantic metric icon registry", () => {
    expect(Object.keys(STUDIO_METRIC_ICON_SET)).toHaveLength(12)
    expect(STUDIO_METRIC_ICON_SET.views.label).toBe("Views")
    expect(STUDIO_METRIC_ICON_SET.revenue.spectrum).toBe("lime")
  })

  it("renders spectrum and metric icons with accessible semantics", () => {
    const html = renderToStaticMarkup(
      <div>
        <StudioSpectrumIcon icon={<span>i</span>} spectrum="cyan" label="Information" />
        <StudioMetricIcon metric="views" />
      </div>,
    )
    expect(html).toContain('data-vt-studio-spectrum-icon="true"')
    expect(html).toContain('aria-label="Information"')
    expect(html).toContain('data-spectrum="rose"')
    expect(html).toContain('aria-label="Views"')
    expect(html).toContain(`--studio-icon-glyph-size:${STUDIO_CONTROL_SIZE_BASE.standard.iconSize}px`)
    expect(html).toContain(`--studio-icon-glyph-stroke:${STUDIO_CONTROL_SIZE_BASE.standard.iconStroke}`)
  })

  it("uses the global five-tier icon dimensions and stroke tokens", () => {
    for (const size of Object.keys(STUDIO_CONTROL_SIZE_BASE) as Array<keyof typeof STUDIO_CONTROL_SIZE_BASE>) {
      const html = renderToStaticMarkup(<StudioSpectrumIcon icon={<span>i</span>} spectrum="cyan" size={size} />)
      const tokens = STUDIO_CONTROL_SIZE_BASE[size]
      expect(html).toContain(`--studio-icon-dimension:${tokens.height}px`)
      expect(html).toContain(`--studio-icon-glyph-size:${tokens.iconSize}px`)
      expect(html).toContain(`--studio-icon-glyph-stroke:${tokens.iconStroke}`)
    }
  })
})
