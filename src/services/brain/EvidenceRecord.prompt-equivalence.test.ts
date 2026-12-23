import { describe, expect, it } from "vitest"
import {
 formatEvidenceRecordForPrompt,
 getEvidenceRecordsActuallyRendered,
 isEvidenceRecord,
 selectEvidenceRecordsForPrompt,
 type EvidenceRecord,
} from "./EvidenceRecord"

const make = (index: number, padding = 0): EvidenceRecord => ({
 id: `analytics:snap:ds:metric${index}`,
 owner: "analytics-canon",
 sourceRef: "ds",
 sourceSnapshotId: "snap",
 channelId: "channel-1",
 metric: `metric${index}`,
 value: index * 10,
 unit: "count",
 aggregation: "sum",
 window: { kind: "last_28_days" },
 observedAt: null,
 freshness: "fresh",
 epistemicState: "OBSERVED",
 confidence: 1,
 availability: "available",
 missingness: [],
 limitations: padding ? ["x".repeat(padding)] : [],
 provenance: { evidenceIds: [`ev-${index}`] },
})

const ids = (records: EvidenceRecord[]): string[] => records.map((item) => item.id)

describe("prompt = graded = persisted evidence", () => {
 it("renders, grades and persists the same selected set", () => {
  const records = Array.from({ length: 8 }, (_, index) => make(index + 1))
  const selected = selectEvidenceRecordsForPrompt(records)
  expect(selected).toHaveLength(5)

  const prompt = ["Context", ...selected.map(formatEvidenceRecordForPrompt)].join("\n")
  const rendered = getEvidenceRecordsActuallyRendered(prompt, selected)
  expect(ids(rendered)).toEqual(ids(selected))

  const persisted = JSON.parse(JSON.stringify(rendered)) as unknown[]
  expect(persisted.every(isEvidenceRecord)).toBe(true)
  expect(persisted).toEqual(rendered)
 })

 it("excludes a record whose line was clipped from the prompt", () => {
  const selected = selectEvidenceRecordsForPrompt(Array.from({ length: 3 }, (_, index) => make(index + 1)))
  const lines = selected.map(formatEvidenceRecordForPrompt)
  const clipped = [...lines.slice(0, -1), lines[lines.length - 1].slice(0, -8)].join("\n")
  const rendered = getEvidenceRecordsActuallyRendered(clipped, selected)
  expect(ids(rendered)).toEqual(ids(selected.slice(0, -1)))
 })

 it("does not count a record id that appears in another prompt section", () => {
  const selected = selectEvidenceRecordsForPrompt([make(1), make(2)])
  const prompt = `Notes mention ${selected[0].id} only.`
  expect(getEvidenceRecordsActuallyRendered(prompt, selected)).toEqual([])
 })

 it("keeps selection inside the character budget", () => {
  const selected = selectEvidenceRecordsForPrompt([make(1, 2000), make(2, 2000)], { maximumCharacters: 3800 })
  expect(selected).toHaveLength(1)
  expect(formatEvidenceRecordForPrompt(selected[0]).length).toBeLessThanOrEqual(3800)
 })
})
