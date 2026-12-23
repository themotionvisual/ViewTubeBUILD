// @vitest-environment jsdom
import React, { act } from "react"
import { createRoot } from "react-dom/client"
import { afterEach, describe, expect, it, vi } from "vitest"
import { StudioSliderInput } from "./StudioSliderInput"

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe("StudioSliderInput keyboard editing", () => {
  let host: HTMLDivElement
  let root: ReturnType<typeof createRoot>

  const mount = async (onValueChange = vi.fn()) => {
    host = document.createElement("div")
    document.body.appendChild(host)
    root = createRoot(host)
    await act(async () => {
      root.render(<StudioSliderInput ariaLabel="Brightness" value={10} min={-100} max={100} step={1} onValueChange={onValueChange} />)
    })
    return { input: host.querySelector("input") as HTMLInputElement, onValueChange }
  }

  afterEach(async () => {
    if (root) await act(async () => root.unmount())
    host?.remove()
  })

  const typeDraft = async (input: HTMLInputElement, value: string) => {
    await act(async () => {
      input.value = value
      input.dispatchEvent(new Event("input", { bubbles: true }))
    })
  }

  it("discards the typed draft on Escape without committing it during blur", async () => {
    const { input, onValueChange } = await mount()
    await typeDraft(input, "42")
    await act(async () => {
      input.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))
    })
    expect(onValueChange).not.toHaveBeenCalled()
    expect(input.value).toBe("10")
  })

  it("ArrowUp nudges from the current valid draft instead of the committed value", async () => {
    const { input, onValueChange } = await mount()
    await typeDraft(input, "42")
    await act(async () => {
      input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }))
    })
    expect(onValueChange).toHaveBeenCalledWith(43)
  })

  it("uses a single value suffix in the editable field accessible name", async () => {
    const { input } = await mount()
    expect(input.getAttribute("aria-label")).toBe("Brightness value")
  })
})
