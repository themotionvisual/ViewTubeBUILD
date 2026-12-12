// @vitest-environment jsdom

import React, { act } from "react"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { createRoot, type Root } from "react-dom/client"
import { StudioTagEditorBox } from "./StudioTagEditorBox"

describe("StudioTagEditorBox specimen marker ownership", () => {
  let host: HTMLDivElement
  let root: Root

  beforeEach(() => {
    ;(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
    host = document.createElement("div")
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it("uses its own marker when rendered as a standalone primitive", async () => {
    await act(async () => { root.render(<StudioTagEditorBox>BOX</StudioTagEditorBox>) })
    expect(host.firstElementChild?.getAttribute("data-vt-library-component")).toBe("StudioTagEditorBox")
  })

  it("preserves an explicit parent-composition marker instead of overwriting it", async () => {
    await act(async () => {
      root.render(<StudioTagEditorBox data-vt-library-component="StudioTagInputEditor">COMPOSITION</StudioTagEditorBox>)
    })
    expect(host.firstElementChild?.getAttribute("data-vt-library-component")).toBe("StudioTagInputEditor")
  })
})
