import React from "react"
import { describe, expect, it } from "vitest"
import { toolboxHeaderToggleWord } from "./toolboxHeaderToggleWord"

describe("toolboxHeaderToggleWord", () => {
  it("reads text from plain and rich labels instead of [object Object]", () => {
    expect(toolboxHeaderToggleWord({ value: "board", label: "Board" })).toBe("Board")
    expect(toolboxHeaderToggleWord({ value: "calendar", label: <span><svg aria-hidden="true" /> Calendar</span> })).toBe("Calendar")
    expect(toolboxHeaderToggleWord({ value: "list", label: ["Project", " ", "List"] })).toBe("Project List")
  })

  it("falls back to the aria label, then the value, for icon-only labels", () => {
    expect(toolboxHeaderToggleWord({ value: "grid", label: <svg />, ariaLabel: "Grid view" })).toBe("Grid view")
    expect(toolboxHeaderToggleWord({ value: "grid", label: <svg /> })).toBe("grid")
    expect(toolboxHeaderToggleWord(undefined)).toBe("")
  })
})
