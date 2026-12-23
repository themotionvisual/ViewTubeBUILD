import { describe, expect, it } from "vitest"
import { GUIDE_PAGE_MODULES, type GuideEntry } from "./index"

const FORBIDDEN = [/\bsimply\b/i, /\bjust\b/i, /\bobviously\b/i, /!/, /\bregistry\b/i, /\bcanonical\b/i, /\bprojection\b/i, /\bderived\b/i, /\bexperimental\b/i, /\blegacy\b/i]

const beginnerText = (entry: GuideEntry): string[] => [
  entry.brief,
  entry.next,
  entry.quick ?? "",
  entry.beforeYouStart ?? "",
  ...(entry.steps ?? []).flatMap((step) => [step.action, step.result]),
  ...(entry.sections ?? []).flatMap((section) => [section.title, section.text]),
  ...(entry.mistakes ?? []),
  entry.example ?? "",
]

const entries = GUIDE_PAGE_MODULES.flatMap((page) => page.entries)

describe("user guide builder entries", () => {
  it("uses unique entry ids", () => {
    const ids = entries.map((entry) => entry.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it("keeps briefs at 140 characters or fewer and quick copy at 25 words or fewer", () => {
    for (const entry of entries) {
      expect(entry.brief.length, entry.id).toBeLessThanOrEqual(140)
      if (entry.quick) expect(entry.quick.split(/\s+/).length, entry.id).toBeLessThanOrEqual(25)
    }
  })

  it("keeps forbidden beginner terms out of reader-facing copy", () => {
    for (const entry of entries) {
      for (const text of beginnerText(entry)) {
        for (const pattern of FORBIDDEN) expect(pattern.test(text), `${entry.id}: ${text}`).toBe(false)
      }
    }
  })

  it("names a source for every verified or drafted entry", () => {
    for (const entry of entries.filter((item) => item.status === "verified" || item.status === "drafted")) {
      expect(entry.verifiedAgainst, entry.id).toBeTruthy()
    }
  })
})
