import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"

describe("StudioInteractiveChecklist task typography", () => {
  it("reduces task labels by 2px and line-height by 0.1", () => {
    const css = readFileSync(resolve(process.cwd(), "src/styles/studio-interactive-checklist.css"), "utf8")
    expect(css).toContain("font-size: 14.8px")
    expect(css).toContain("line-height: 0.95")
    expect(css).not.toContain("font-size: 16.8px")
  })
})
