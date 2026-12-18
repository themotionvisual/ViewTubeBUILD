import { describe, expect, it } from "vitest"
import { GUIDE_ARTICLES } from "./articleRegistry"
import { MODULE_HELP, moduleHelpFor } from "./moduleHelpRegistry"

describe("module help registry", () => {
  it("keeps one entry per level and module title", () => {
    const keys = MODULE_HELP.map((entry) => `${entry.level}:${entry.title.trim().toLowerCase()}`)
    expect(new Set(keys).size).toBe(keys.length)
  })

  it("keeps summaries short and every entry actionable", () => {
    for (const entry of MODULE_HELP) {
      expect(entry.title.trim().length).toBeGreaterThan(0)
      expect(entry.summary.length).toBeLessThanOrEqual(140)
      expect(entry.summary.trim().length).toBeGreaterThan(0)
      expect(entry.nextAction.trim().length).toBeGreaterThan(0)
    }
  })

  it("only links to guide pages that render an article", () => {
    const articlePageIds = new Set(GUIDE_ARTICLES.map((article) => article.pageId))
    for (const entry of MODULE_HELP) {
      if (entry.guidePageId) expect(articlePageIds.has(entry.guidePageId)).toBe(true)
    }
  })

  it("resolves by level and title without case or whitespace sensitivity", () => {
    expect(moduleHelpFor("toolbox", "  seo generator ")?.guidePageId).toBe("publish")
    expect(moduleHelpFor("subtoolbox", "widget visibility")?.title).toBe("Widget Visibility")
    expect(moduleHelpFor("subtoolbox", "SEO GENERATOR")).toBeUndefined()
  })
})
