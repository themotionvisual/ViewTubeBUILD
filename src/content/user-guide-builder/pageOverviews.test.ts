import { describe, expect, it } from "vitest"
import { PAGE_REGISTRY } from "../../app/pageRegistry"
import { GUIDE_PAGE_MODULES } from "./index"
import { PAGE_OVERVIEWS, PAGE_TOOL_LINKS } from "./pageOverviews"

const FORBIDDEN = [/\bsimply\b/i, /\bjust\b/i, /\bobviously\b/i, /!/, /\bregistry\b/i, /\bcanonical\b/i, /\bprojection\b/i, /\bderived\b/i, /\bexperimental\b/i, /\blegacy\b/i]
const paths = new Set(PAGE_REGISTRY.map((entry) => entry.path))
const entryIds = new Set(GUIDE_PAGE_MODULES.flatMap((page) => page.entries.map((entry) => entry.id)))

describe("page overviews", () => {
  it("only describes registered pages", () => {
    for (const route of Object.keys(PAGE_OVERVIEWS)) expect(paths.has(route), route).toBe(true)
  })

  it("links tool pages to existing guide entries", () => {
    for (const [route, ids] of Object.entries(PAGE_TOOL_LINKS)) {
      expect(paths.has(route), route).toBe(true)
      for (const id of ids) expect(entryIds.has(id), `${route}: ${id}`).toBe(true)
    }
  })

  it("keeps forbidden terms out of reader-facing copy", () => {
    for (const [route, overview] of Object.entries(PAGE_OVERVIEWS)) {
      for (const text of Object.values(overview)) {
        for (const pattern of FORBIDDEN) expect(pattern.test(text), `${route}: ${text}`).toBe(false)
      }
    }
  })
})
