import { describe, expect, it } from "vitest"
import { buildStyleDnaView } from "../StyleDnaView"
import type { StyleProfile } from "../StyleProfile"

const profile = (overrides: Partial<StyleProfile> = {}): StyleProfile => ({
 id: "style-1",
 channelId: "channel-1",
 scope: "channel",
 descriptor: {
  voice: "wry, technical",
  pacing: "",
  vocabulary: { prefer: ["honestly"], avoid: [] },
  structure: "",
  openingPattern: "",
  closingPattern: "",
  productionQuality: "",
 },
 exemplars: [
  { id: "e1", text: "One.", createdAt: "2026-12-01T00:00:00.000Z" },
  { id: "e2", text: "Two.", createdAt: "2026-12-01T00:00:00.000Z" },
 ],
 features: {
  meanSentenceLength: 14.4,
  sentenceLengthVariation: 0,
  meanWordLength: 4,
  typeTokenRatio: 0.5,
  questionRate: 0,
  exclamationRate: 0.5,
  secondPersonRate: 3,
  contractionRate: 0,
  emojiDensity: 0,
  allCapsRate: 0,
  meanParagraphSentences: 3,
 } as StyleProfile["features"],
 source: "creator_authored",
 confidence: "medium",
 createdAt: "2026-12-01T00:00:00.000Z",
 updatedAt: "2026-12-01T00:00:00.000Z",
 contradictions: [],
 ...overrides,
})

describe("buildStyleDnaView", () => {
 it("describes scope, source, completeness and measured traits", () => {
  const view = buildStyleDnaView(profile())
  expect(view.scopeLabel).toBe("Whole channel")
  expect(view.sourceLabel).toBe("Written by you")
  expect(view.completenessPercent).toBe(29)
  expect(view.measuredTraits).toEqual(["Sentences average 14 words", "Uses exclamation marks", "Addresses the viewer directly"])
  expect(view.exemplarCap).toBe(5)
  expect(view.notes).toEqual([])
 })

 it("labels format scope with the asset type", () => {
  expect(buildStyleDnaView(profile({ scope: "format", assetType: "script" })).scopeLabel).toBe("Format: script")
 })

 it("notes an empty voice, an unconfirmed proposal and missing examples", () => {
  const view = buildStyleDnaView(profile({
   source: "extracted_from_published",
   exemplars: [],
   descriptor: { voice: "", pacing: "", vocabulary: { prefer: [], avoid: [] }, structure: "", openingPattern: "", closingPattern: "", productionQuality: "" },
  }))
  expect(view.completenessPercent).toBe(0)
  expect(view.notes).toEqual([
   "Voice summary is empty; the Brain has measurements but no stated voice.",
   "Proposed from published work; not yet confirmed by you.",
   "No examples; style fidelity is not scored.",
  ])
 })

 it("reports contradictions and a single weak example", () => {
  const view = buildStyleDnaView(profile({ contradictions: ["Now uses emoji"], exemplars: [{ id: "e1", text: "One.", createdAt: "x" }] }))
  expect(view.contradictions).toEqual(["Now uses emoji"])
  expect(view.notes).toContain("Fewer than 2 examples; style scoring is weak.")
  expect(view.notes).toContain("New evidence disagrees with part of this profile.")
 })
})
