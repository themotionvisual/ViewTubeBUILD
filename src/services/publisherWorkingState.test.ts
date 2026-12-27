// @vitest-environment jsdom

import { beforeEach, describe, expect, it } from "vitest"
import {
  readPublisherToolPreferences,
  readPublisherWorkingState,
  resetPublisherWorkingStateForTests,
  writePublisherToolPreferences,
  writePublisherWorkingState,
} from "./publisherWorkingState"

describe("Publisher working state", () => {
  beforeEach(() => {
    localStorage.clear()
    resetPublisherWorkingStateForTests()
  })

  it("keeps last-edited working inputs project-specific", () => {
    writePublisherWorkingState("project-a", { title: "Draft A", description: "A", tags: "a" })
    writePublisherWorkingState("project-b", { title: "Draft B", description: "B", tags: "b" })

    expect(readPublisherWorkingState("project-a")?.title).toBe("Draft A")
    expect(readPublisherWorkingState("project-b")?.title).toBe("Draft B")
    expect(readPublisherWorkingState("project-c")).toBeNull()
  })

  it("persists tool preferences across projects without storing package values", () => {
    writePublisherToolPreferences({ showFieldActions: false })
    expect(readPublisherToolPreferences().showFieldActions).toBe(false)
    expect(readPublisherWorkingState("project-a")).toBeNull()
  })
})
