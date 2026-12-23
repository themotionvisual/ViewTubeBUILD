import { describe, expect, it } from "vitest"
import { summarizeProfileCompleteness } from "../ProfileCompleteness"
import type { BrainProfileCoverageItem } from "../profileCoverage"

const item = (id: string, complete: boolean, extra: Partial<BrainProfileCoverageItem> = {}): BrainProfileCoverageItem => ({
 id,
 label: id,
 complete,
 ...extra,
})

describe("summarizeProfileCompleteness", () => {
 it("computes the percentage and lists what is missing", () => {
  const result = summarizeProfileCompleteness([item("a", true), item("b", false), item("c", true), item("d", false)])
  expect(result.percent).toBe(50)
  expect(result.completeCount).toBe(2)
  expect(result.total).toBe(4)
  expect(result.missing.map((entry) => entry.id)).toEqual(["b", "d"])
 })

 it("suggests the first missing item that has an action", () => {
  const result = summarizeProfileCompleteness([
   item("no-action", false),
   item("with-action", false, { actionPrompt: "Do this" }),
  ])
  expect(result.next?.id).toBe("with-action")
 })

 it("falls back to the first missing item without an action", () => {
  expect(summarizeProfileCompleteness([item("only", false)]).next?.id).toBe("only")
 })

 it("handles complete and empty lists", () => {
  expect(summarizeProfileCompleteness([item("a", true)])).toMatchObject({ percent: 100, next: null })
  expect(summarizeProfileCompleteness([])).toMatchObject({ percent: 0, total: 0, next: null })
 })
})
