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

})

describe("segmented control perimeter geometry", () => {
  it("rounds the first and last segment faces to the inner edge of the shared perimeter", () => {
    const css = readFileSync(resolve(process.cwd(), "src/styles/studio-segmented-controls.css"), "utf8")
    expect(css).toContain(".vt-studio-segmented-control__option:first-child")
    expect(css).toContain("border-top-left-radius: max(0px, calc(var(--vt-segment-radius")
    expect(css).toContain("border-bottom-left-radius: max(0px, calc(var(--vt-segment-radius")
    expect(css).toContain(".vt-studio-segmented-control__option:last-child")
    expect(css).toContain("border-top-right-radius: max(0px, calc(var(--vt-segment-radius")
    expect(css).toContain("border-bottom-right-radius: max(0px, calc(var(--vt-segment-radius")
  })
})
