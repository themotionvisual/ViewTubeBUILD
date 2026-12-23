import React from "react"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { renderToStaticMarkup } from "react-dom/server"
import { MemoryRouter } from "react-router-dom"
import { describe, expect, it } from "vitest"
import ResourceLibrary from "./ResourceLibrary"
import { StudioResourceSplitButton, StudioSpectrumTag } from "../../studio-ui"

describe("Resource Library production reader", () => {
  it("restores the original Resource Index row treatment while keeping a square canonical split-left rail", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter initialEntries={["/resources?resource=youtube-recommendations-discovery"]}>
        <ResourceLibrary />
      </MemoryRouter>,
    )
    const css = readFileSync(resolve(process.cwd(), "src/features/resource-library/resource-library.css"), "utf8")
    const primitiveCss = readFileSync(resolve(process.cwd(), "src/styles/studio-control-system.css"), "utf8")

    expect(html).toContain('data-vt-library-component="StudioResourceSplitButton"')
    expect(html).toContain('data-vt-studio-split="left"')
    expect(html).toContain('data-rail="start"')
    expect(html).toContain("vt-studio-resource-split-button__copy")
    expect(html).toContain("vt-studio-resource-split-button__category")
    expect(html).toContain("YouTube Strategy")
    expect(css).not.toContain(".vt-resource-card[data-vt-studio-button")
    expect(primitiveCss).toContain("border-radius: var(--vt-studio-control-radius, 6px)")
    expect(primitiveCss).toContain("aspect-ratio: 1 / 1")
    expect(primitiveCss).toContain("width: var(--vt-studio-control-height, 44px)")
    expect(primitiveCss).toContain("height: var(--vt-studio-control-height, 44px)")
  })

  it("uses the canonical Spectrum tag for completed document status", () => {
    const html = renderToStaticMarkup(
      <StudioSpectrumTag label="COMPLETED" spectrumKey="completed" className="vt-resource-complete-tag" />,
    )

    expect(html).toContain("COMPLETED")
    expect(html).toContain("vt-resource-complete-tag")
    expect(html).toContain('data-vt-studio-exception="vault-spectrum-tag"')
  })

  it("renders the creator-first recommendations guide through Toolbox document modules", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter
        initialEntries={[
          "/resources?resource=youtube-recommendations-discovery",
        ]}
      >
        <ResourceLibrary />
      </MemoryRouter>,
    )

    expect(html).toContain("RESOURCE LIBRARY")
    expect(html).toContain("How YouTube Finds Viewers for Your Videos")
    expect(html).toContain("The Creator Mental Model")
    expect(html).toContain("Diagnose a Video in ViewTube")
    expect(html).toContain("vt-resource-table")
    expect(html).toContain('data-vt-studio-resource-checklist="true"')
    expect(html).toContain("vt-resource-flow")
  })

  it("renders the creator-first analytics guide with practical analytics modules", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter
        initialEntries={[
          "/resources?resource=youtube-metrics-dimensions-glossary",
        ]}
      >
        <ResourceLibrary />
      </MemoryRouter>,
    )

    expect(html).toContain("How to Read YouTube Analytics")
    expect(html).toContain("Metrics, Dimensions, Filters and Time Windows")
    expect(html).toContain("Answer Creator Questions by Combining Data")
    expect(html).toContain("vt-resource-table")
    expect(html).toContain('data-vt-studio-resource-checklist="true"')
    expect(html).toContain("vt-resource-flow")
  })
  it("renders the creator-first Shorts vs long-form guide", () => {
    const html = renderToStaticMarkup(
      <MemoryRouter
        initialEntries={[
          "/resources?resource=shorts-vs-long-form-signals",
        ]}
      >
        <ResourceLibrary />
      </MemoryRouter>,
    )

    expect(html).toContain("Shorts vs Long-Form: Different Systems, Different Signals")
    expect(html).toContain("Same Goal, Different Viewing Experience")
    expect(html).toContain("What Counts as a View in 2026")
    expect(html).toContain("Diagnose Shorts vs Long-Form in ViewTube")
    expect(html).toContain("vt-resource-table")
    expect(html).toContain('data-vt-studio-resource-checklist="true"')
    expect(html).toContain("vt-resource-flow")
  })

})


describe("StudioResourceSplitButton primitive", () => {
  it("renders its own left rail, resource copy, completion tag, and selected size tier", () => {
    const html = renderToStaticMarkup(
      <StudioResourceSplitButton
        icon={<span aria-hidden="true">ICON</span>}
        category="GUIDE"
        title="CREATOR STRATEGY"
        time="8 MIN"
        level="BEGINNER"
        completed
        sizeVariant="compact"
      />,
    );
    expect(html).toContain('data-vt-library-component="StudioResourceSplitButton"');
    expect(html).toContain('data-size="compact"');
    expect(html).toContain('data-vt-studio-split="left"');
    expect(html).toContain('data-rail="start"');
    expect(html).toContain("CREATOR STRATEGY");
    expect(html).toContain("COMPLETED");
  });
});
