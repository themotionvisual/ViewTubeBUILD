import { describe, expect, it, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { StudioScriptAssemblyModule } from "./StudioScriptAssemblyModule"

describe("StudioScriptAssemblyModule", () => {
  it("renders the four bands in their intended order and calculates allocated time", () => {
    const { container } = render(<StudioScriptAssemblyModule chapters={[{ id: "hook", label: "HOOK", durationSec: 30 }, { id: "body", label: "BODY", durationSec: 90 }]} />)
    expect(screen.getByText("YOUR SCRIPT PIECES · 0")).toBeTruthy()
    expect(screen.getByText("ALLOCATED · 2:00")).toBeTruthy()
    expect(screen.getByText(/TARGET · 2:00/)).toBeTruthy()
    expect((screen.getByRole("button", { name: "ASSEMBLE SCRIPT" }) as HTMLButtonElement).disabled).toBe(true)
    const bands = Array.from(container.querySelectorAll("[data-band]")).map(node => node.getAttribute("data-band"))
    expect(bands).toEqual(["inventory", "section", "timeline", "cta"])
  })

  it("supports controlled section state and chapter/assemble actions", () => {
    const onSectionOpenChange = vi.fn(), onChapterClick = vi.fn(), onAssemble = vi.fn()
    render(<StudioScriptAssemblyModule defaultSectionOpen={false} onSectionOpenChange={onSectionOpenChange}
      chapters={[{ id: "hook", label: "HOOK", durationSec: 30 }]} onChapterClick={onChapterClick} onAssemble={onAssemble} />)
    fireEvent.click(screen.getByRole("button", { name: "Expand section" }))
    expect(onSectionOpenChange).toHaveBeenCalledWith(true)
    expect(screen.getByRole("button", { name: "HOOK, 0:30" })).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "HOOK, 0:30" }))
    fireEvent.click(screen.getByRole("button", { name: "ASSEMBLE SCRIPT" }))
    expect(onChapterClick).toHaveBeenCalledWith("hook")
    expect(onAssemble).toHaveBeenCalledTimes(1)
  })
})
