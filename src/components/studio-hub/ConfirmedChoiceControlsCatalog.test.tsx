import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { StudioHubConfirmedPrimitiveCatalog } from "./StudioHubConfirmedPrimitiveCatalog"

describe("confirmed switch and choice-control families", () => {
  const html = renderToStaticMarkup(<StudioHubConfirmedPrimitiveCatalog />)

  it("registers both 44px families in the Controls taxonomy group", () => {
    expect(html).toContain('data-vt-confirmed-family-id="choice-toggles"')
    expect(html).toContain('data-vt-primitive-title="44px StudioSwitch"')
    expect(html).toContain('data-vt-primitive-title="44px StudioRadio, StudioCheckbox &amp; StudioXCheckbox"')
  })

  it("renders round and rectangular switches with all four production skins", () => {
    const switchFamily = html.slice(
      html.indexOf('data-vt-primitive-title="44px StudioSwitch"'),
      html.indexOf("</details>", html.indexOf('data-vt-primitive-title="44px StudioSwitch"')),
    )
    expect((switchFamily.match(/data-vt-library-component="StudioSwitch"/g) ?? [])).toHaveLength(8)
    for (const shape of ["round", "rect"]) {
      expect(switchFamily).toContain('data-switch-shape="' + shape + '"')
    }
    for (const skin of ["solid", "color-swap", "black-indicator", "white-indicator"]) {
      expect(switchFamily).toContain('data-switch-skin="' + skin + '"')
    }
    expect(switchFamily).toContain("RECTANGULAR")
    expect(switchFamily).toContain("COLOR SWAP")
  })

  it("renders radio, checkbox and X checkbox with all four skins and source settings", () => {
    const choiceTitle = 'data-vt-primitive-title="44px StudioRadio, StudioCheckbox &amp; StudioXCheckbox"'
    const start = html.indexOf(choiceTitle)
    const choiceFamily = html.slice(start, html.indexOf("</details>", start))
    expect((choiceFamily.match(/data-vt-library-component="StudioRadio"/g) ?? [])).toHaveLength(4)
    expect((choiceFamily.match(/data-vt-library-component="StudioCheckbox"/g) ?? [])).toHaveLength(4)
    expect((choiceFamily.match(/data-vt-library-component="StudioXCheckbox"/g) ?? [])).toHaveLength(4)
    for (const skin of ["solid", "color-swap", "black-indicator", "white-indicator"]) {
      expect(choiceFamily).toContain('data-choice-skin="' + skin + '"')
    }
    expect(choiceFamily).toContain("Selected-indicator colouring")
    expect(choiceFamily).toContain("Radio is round")
    expect(choiceFamily).toContain("Settings + source")
  })
})
