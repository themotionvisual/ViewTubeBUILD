// @vitest-environment jsdom
import React, { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import StudioCsvImportWorkspace from "./StudioCsvImportWorkspace"

vi.mock("../../../context/useBrain", () => ({
  useBrain: () => ({
    brain: { channelyticsState: { csvFiles: [] }, researchLabState: {} },
    updateBrain: vi.fn(),
    setResearchLabState: vi.fn(),
  }),
}))

vi.mock("../../../services/DataEngine", () => ({
  expandCsvAndZipFiles: vi.fn(async () => ({ csvFiles: [], extractedDateRange: null })),
  buildCsvFilesWithTags: vi.fn(async () => []),
}))

describe("StudioCsvImportWorkspace", () => {
  let container: HTMLDivElement
  let root: Root

  beforeEach(() => {
    container = document.createElement("div")
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(() => {
    act(() => root.unmount())
    container.remove()
    localStorage.clear()
  })

  it("renders the upload surface and the master column reveal state", () => {
    act(() => {
      root.render(<StudioCsvImportWorkspace />)
    })

    const text = container.textContent || ""
    expect(text).toContain("Upload YouTube Studio CSV exports")
    expect(text).toContain("CSV-critical statistics in this upload")
    expect(text).toContain("Organised import packages")
    expect(text).toContain("Master table columns this data unlocks")
    expect(text).toContain("Merge result for CSV-critical metrics")

    const buttons = Array.from(container.querySelectorAll("button")).map(
      (button) => button.textContent || "",
    )
    expect(buttons.some((label) => label.includes("Choose files"))).toBe(true)

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement | null
    expect(fileInput?.accept).toBe(".csv,.zip")
    expect(fileInput?.multiple).toBe(true)
  })

  it("keeps Stayed to watch visible only when data exists", () => {
    act(() => {
      root.render(<StudioCsvImportWorkspace />)
    })

    const text = container.textContent || ""
    const stwCard = Array.from(container.querySelectorAll("div")).find((node) =>
      (node.textContent || "").includes("Stayed to watch (%)"),
    )
    expect(stwCard?.textContent).toContain("hidden")
    expect(text).toContain("No files yet")
  })
})
