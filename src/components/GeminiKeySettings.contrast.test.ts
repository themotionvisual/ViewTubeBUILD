import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"

describe("GeminiKeySettings contrast", () => {
  it("keeps dialog surfaces and text readable in light and dark OS themes", () => {
    const source = readFileSync(resolve("src/components/GeminiKeySettings.tsx"), "utf8")
    expect(source).toContain("bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100")
    expect(source).not.toContain("bg-white text-black")
    expect(source).toContain("dark:text-blue-100")
    expect(source).toContain("dark:text-amber-100")
    expect(source).toContain("dark:text-green-100")
    expect(source).toContain("dark:text-slate-300/80")
    expect(source).toContain("dark:text-amber-200")
  })
})
