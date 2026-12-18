import React from "react"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { SubToolboxSegmentedToggle } from "./SubToolboxPrimitives"

describe("shared segmented-toggle adapter", () => {
  it("uses the canonical Studio Word Toggle for binary text options and preserves values", () => {
    const html = renderToStaticMarkup(
      <SubToolboxSegmentedToggle
        level="l1"
        ariaLabel="Vault source"
        options={[{ value: "tags", label: "TAGS" }, { value: "import", label: "IMPORT" }]}
        value="import"
        onValueChange={() => undefined}
      />,
    )
    expect(html).toContain("vt-studio-44-word-toggle")
    expect(html).toContain('aria-label="Vault source"')
    expect(html).toContain('data-vt-word-toggle-size="28"')
    expect(html).toContain(">TAGS</button>")
    expect(html).toContain(">IMPORT</button>")
    expect(html).toContain('aria-pressed="true"')
    expect(html).not.toContain("vt-subtoolbox-segmented")
  })

  it("uses the adaptive Studio segmented primitive for every multi-option menu", () => {
    const html = renderToStaticMarkup(
      <SubToolboxSegmentedToggle
        ariaLabel="Vault media type"
        options={[
          { value: "all", label: "ALL", icon: <span>◎</span> },
          { value: "video", label: "LONG VIDEO CATEGORY", icon: <span>▶</span> },
          { value: "image", label: "EXTRA IMAGE CATEGORY", icon: <span>▧</span> },
          { value: "audio", label: "AUDIO", icon: <span>♫</span> },
          { value: "docs", label: "DOCS", icon: <span>▤</span> },
        ]}
        value="video"
        onValueChange={() => undefined}
      />,
    )
    expect(html).toContain('aria-label="Vault media type"')
    expect(html).toContain('data-vt-studio-segmented-layout="split-left"')
    expect(html).toContain('data-vt-studio-segmented-auto-arrange="longest-first"')
    expect(html).toContain('aria-pressed="true"')
    expect(html).not.toContain("vt-subtoolbox-segmented")
    const order = [...html.matchAll(/data-vt-studio-segmented-option="([^"]+)"/g)].map(match => match[1])
    expect(order).toEqual(["image", "video", "audio", "docs", "all"])
    for (const label of ["ALL", "LONG VIDEO CATEGORY", "EXTRA IMAGE CATEGORY", "AUDIO", "DOCS"]) {
      expect(html).toContain(label)
    }
  })

  it("keeps the legacy segmented menu styling out of the adapter while retaining responsive Studio rows", () => {
    const source = readFileSync(resolve(process.cwd(), "src/components/subtoolbox/SubToolboxPrimitives.tsx"), "utf8")
    const legacyCss = readFileSync(resolve(process.cwd(), "src/styles/subtoolbox-system.css"), "utf8")
    const css = readFileSync(resolve(process.cwd(), "src/styles/studio-segmented-controls.css"), "utf8")
    expect(source).toContain("StudioSegmentedButton")
    expect(source).toContain("StudioSplitLeftSegmentedButton")
    expect(source).not.toContain("vt-subtoolbox-segmented")
    expect(legacyCss).not.toContain(".vt-subtoolbox-segmented")
    expect(css).toContain("flex-wrap: wrap")
    expect(css).toContain("row-gap: 0")
    expect(css).toContain("white-space: normal")
    expect(css).toContain("overflow-wrap: anywhere")
    expect(css).toContain("overflow: visible")
  })
})
