import React from "react"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import {
  StudioSegmentedButton,
  StudioSegmentedMultiSelect,
  StudioSplitLeftSegmentedButton,
  StudioSplitLeftSegmentedMultiSelect,
} from "./StudioSegmentedControls"
import { StudioSegmentedIconButtonGroup } from "./StudioSegmentedIconButtonGroup"

const options = [
  { value: "all", label: "ALL", icon: <span>◉</span> },
  { value: "video", label: "VIDEO", icon: <span>▣</span> },
  { value: "image", label: "IMAGE", icon: <span>▧</span> },
]

describe("Studio segmented controls", () => {
  it("renders single-select options with one selected value", () => {
    const html = renderToStaticMarkup(<StudioSegmentedButton options={options} value="video" ariaLabel="Media type" />)
    expect(html).toContain('role="group"')
    expect(html).toContain('aria-label="Media type"')
    expect(html).toContain('aria-pressed="true"')
    expect(html).toContain('data-selected="true"')
  })

  it("renders multi-select options with independent selected states", () => {
    const html = renderToStaticMarkup(<StudioSegmentedMultiSelect options={options} values={["video", "image"]} ariaLabel="Media filters" />)
    expect((html.match(/aria-pressed="true"/g) ?? []).length).toBe(2)
    expect((html.match(/aria-pressed="false"/g) ?? []).length).toBe(1)
  })

  it("applies default single and multi-select values", () => {
    const single = renderToStaticMarkup(<StudioSegmentedButton options={options} defaultValue="image" ariaLabel="Default single" />)
    const multiple = renderToStaticMarkup(<StudioSegmentedMultiSelect options={options} defaultValues={["all", "image"]} ariaLabel="Default multi" />)
    expect(single).toContain('data-vt-studio-segmented-option="image" data-selected="true"')
    expect((multiple.match(/aria-pressed="true"/g) ?? []).length).toBe(2)
  })

  it("uses the shared split icon rail primitive for every split-left option", () => {
    const html = renderToStaticMarkup(<StudioSplitLeftSegmentedButton options={options} value="all" ariaLabel="Split media type" />)
    expect((html.match(/data-vt-split-icon-section/g) ?? []).length).toBe(3)
    expect(html).toContain('data-vt-studio-segmented-layout="split-left"')
  })

  it("keeps multi-select split-left options independently selectable", () => {
    const html = renderToStaticMarkup(<StudioSplitLeftSegmentedMultiSelect options={options} values={["image"]} ariaLabel="Split media filters" />)
    expect((html.match(/data-vt-studio-segmented-option/g) ?? []).length).toBe(3)
    expect(html).toContain('data-selected="true"')
    expect(html).toContain('data-vt-studio-segmented-mode="multiple"')
  })

  it("automatically orders every full label longest-first while preserving stable ties", () => {
    const adaptiveOptions = [
      { value: "all", label: "ALL" },
      { value: "video", label: "LONG VIDEO" },
      { value: "image", label: "EXTRA IMAGE" },
      { value: "audio", label: "AUDIO" },
      { value: "docs", label: "DOCS" },
    ]
    const html = renderToStaticMarkup(
      <StudioSplitLeftSegmentedButton options={adaptiveOptions} value="video" ariaLabel="Adaptive media categories" />,
    )
    const order = [...html.matchAll(/data-vt-studio-segmented-option="([^"]+)"/g)].map(match => match[1])
    expect(order).toEqual(["image", "video", "audio", "docs", "all"])
    expect(html).toContain('data-vt-studio-segmented-auto-arrange="longest-first"')
    for (const option of adaptiveOptions) expect(html).toContain(option.label)
    expect(html).toContain("EXTRA IMAGE")
    expect(html).toContain("LONG VIDEO")
  })

  it("allows an intentional supplied order when auto arrangement is disabled", () => {
    const html = renderToStaticMarkup(
      <StudioSegmentedButton options={options} defaultValue="all" ariaLabel="Fixed order" autoArrange={false} />,
    )
    const order = [...html.matchAll(/data-vt-studio-segmented-option="([^"]+)"/g)].map(match => match[1])
    expect(order).toEqual(["all", "video", "image"])
    expect(html).toContain('data-vt-studio-segmented-auto-arrange="provided"')
  })
  it("renders the icon-only five-option segmented group as a compact single-select control", () => {
    const html = renderToStaticMarkup(<StudioSegmentedIconButtonGroup ariaLabel="Icon navigation" options={[
      { value: "one", label: "One", icon: <span>1</span> },
      { value: "two", label: "Two", icon: <span>2</span> },
      { value: "three", label: "Three", icon: <span>3</span> },
      { value: "four", label: "Four", icon: <span>4</span> },
      { value: "five", label: "Five", icon: <span>5</span> },
    ]} defaultValue="three" />)
    expect(html).toContain('data-vt-studio-segmented-icon-group="true"')
    expect((html.match(/data-vt-studio-segmented-icon-option=/g) ?? []).length).toBe(5)
    expect(html).toContain('aria-pressed="true"')
    expect(html).toContain('data-width="content"')
    expect(html).toContain('width:calc(5 * var(--vt-segment-height) + 2 * var(--vt-segment-stroke))')
  })


  it("rounds all four outside corners of the segmented icon group while keeping interior faces square", () => {
    const css = readFileSync(resolve(process.cwd(), "src/styles/studio-segmented-controls.css"), "utf8")
    expect(css).toContain(".vt-studio-segmented-icon-group__option:first-child")
    expect(css).toContain("border-top-left-radius: max(0px, calc(var(--vt-segment-radius")
    expect(css).toContain("border-bottom-left-radius: max(0px, calc(var(--vt-segment-radius")
    expect(css).toContain(".vt-studio-segmented-icon-group__option:last-child")
    expect(css).toContain("border-top-right-radius: max(0px, calc(var(--vt-segment-radius")
    expect(css).toContain("border-bottom-right-radius: max(0px, calc(var(--vt-segment-radius")
    expect(css).toContain(".vt-studio-segmented-icon-group__option {")
    expect(css).toContain("border-radius: 0")
  })

  it("maps every size bracket onto canonical Studio control tokens, including split-rail geometry", () => {
    const expected = {
      supreme: ["60px", "3px", "6px", "52px"],
      standard: ["44px", "3px", "6px", "38px"],
      compact: ["28px", "2px", "4px", "24px"],
      mini: ["20px", "1.5px", "3px", "17.5px"],
      micro: ["12px", "1px", "2px", "10px"],
    } as const

    for (const [size, [height, stroke, radius, fontSize]] of Object.entries(expected)) {
      const html = renderToStaticMarkup(
        <StudioSplitLeftSegmentedButton
          sizeVariant={size as keyof typeof expected}
          ariaLabel={`${size} geometry`}
          options={[{ value: "one", label: "LONG LABEL", icon: <span>i</span> }, { value: "two", label: "TWO" }]}
        />,
      )
      expect(html).toContain(`--vt-studio-control-height:${height}`)
      expect(html).toContain(`--vt-studio-control-stroke:${stroke}`)
      expect(html).toContain(`--vt-studio-control-radius:${radius}`)
      expect(html).toContain(`--vt-studio-control-font-size:${fontSize}`)
      expect(html).toContain(`--vt-segment-height:${height}`)
    }
  })

})

describe("adaptive segmented control layout", () => {
  it("wraps full-width labels into automatic rows with zero vertical gap and no clipping", () => {
    const css = readFileSync(resolve(process.cwd(), "src/styles/studio-segmented-controls.css"), "utf8")
    expect(css).toContain("flex-wrap: wrap")
    expect(css).toContain("row-gap: 0")
    expect(css).toContain("margin-block: 0")
    expect(css).toContain("white-space: normal")
    expect(css).toContain("overflow-wrap: anywhere")
    expect(css).toContain("flex: 0 1 auto")
    expect(css).toContain("flex: 1 1 auto")
    expect(css).toContain("width: auto")
    expect(css).toContain("min-height: var(--vt-segment-height, var(--vt-studio-control-height, 44px))")
    expect(css).toContain("overflow: visible")
    expect(css).not.toContain("text-overflow: ellipsis")
  })
})

describe("segmented control perimeter geometry", () => {
  it("rounds only the outside top-left and bottom-right corners across wrapped rows", () => {
    const css = readFileSync(resolve(process.cwd(), "src/styles/studio-segmented-controls.css"), "utf8")
    expect(css).toContain(".vt-studio-segmented-control__option:first-child")
    expect(css).toContain("border-top-left-radius: max(0px, calc(var(--vt-segment-radius")
    expect(css).toContain(".vt-studio-segmented-control__option:last-child")
    expect(css).toContain("border-bottom-right-radius: max(0px, calc(var(--vt-segment-radius")
    expect(css).not.toContain("border-bottom-left-radius:")
    expect(css).not.toContain("border-top-right-radius:")
  })
})
