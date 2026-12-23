import React from "react"
import { describe, expect, it, vi } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { SubToolboxSelect } from "./SubToolboxPrimitives"

describe("SubToolboxSelect segmented rollout", () => {
  it("renders a controlled two-option plain-text select as a segmented button", () => {
    const html = renderToStaticMarkup(
      <SubToolboxSelect value="recent" onChange={vi.fn()} aria-label="Sort order">
        <option value="recent">Recent</option>
        <option value="popular">Popular</option>
      </SubToolboxSelect>,
    )

    expect(html).toContain('role="group"')
    expect(html).toContain('aria-label="Sort order"')
    expect(html).toContain('data-vt-studio-segmented-option="recent"')
    expect(html).toContain('data-selected="true"')
    expect(html).not.toContain("<select")
  })

  it("supports the six-option upper limit", () => {
    const html = renderToStaticMarkup(
      <SubToolboxSelect value="six" onChange={vi.fn()}>
        <option value="one">One</option>
        <option value="two">Two</option>
        <option value="three">Three</option>
        <option value="four">Four</option>
        <option value="five">Five</option>
        <option value="six">Six</option>
      </SubToolboxSelect>,
    )

    expect((html.match(/data-vt-studio-segmented-option=/g) ?? []).length).toBe(6)
    expect(html).not.toContain("<select")
  })

  it("keeps selects with more than six options native", () => {
    const html = renderToStaticMarkup(
      <SubToolboxSelect value="seven" onChange={vi.fn()}>
        <option value="one">One</option>
        <option value="two">Two</option>
        <option value="three">Three</option>
        <option value="four">Four</option>
        <option value="five">Five</option>
        <option value="six">Six</option>
        <option value="seven">Seven</option>
      </SubToolboxSelect>,
    )

    expect(html).toContain("<select")
    expect(html).not.toContain('role="group"')
  })

  it("keeps uncontrolled selects native", () => {
    const html = renderToStaticMarkup(
      <SubToolboxSelect defaultValue="one">
        <option value="one">One</option>
        <option value="two">Two</option>
      </SubToolboxSelect>,
    )

    expect(html).toContain("<select")
    expect(html).not.toContain('role="group"')
  })

  it("keeps selects with refs native", () => {
    const ref = React.createRef<HTMLSelectElement>()
    const html = renderToStaticMarkup(
      <SubToolboxSelect ref={ref} value="one" onChange={vi.fn()}>
        <option value="one">One</option>
        <option value="two">Two</option>
      </SubToolboxSelect>,
    )

    expect(html).toContain("<select")
    expect(html).not.toContain('role="group"')
  })

  it("keeps multiple selects native", () => {
    const html = renderToStaticMarkup(
      <SubToolboxSelect multiple value={["one"]} onChange={vi.fn()}>
        <option value="one">One</option>
        <option value="two">Two</option>
      </SubToolboxSelect>,
    )

    expect(html).toContain("<select")
    expect(html).not.toContain('role="group"')
  })

  it("keeps non-plain-text options native", () => {
    const html = renderToStaticMarkup(
      <SubToolboxSelect value="one" onChange={vi.fn()}>
        <option value="one"><span>One</span></option>
        <option value="two">Two</option>
      </SubToolboxSelect>,
    )

    expect(html).toContain("<select")
    expect(html).not.toContain('role="group"')
  })
})
