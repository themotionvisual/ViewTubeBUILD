import { describe, expect, it } from "vitest"
import { assessBrainEvidence, MIN_USABLE_RECORDS_PER_SOURCE } from "../BrainEvidenceAssessment"
import type { EvidenceRecord } from "../EvidenceRecord"

const record = (over: Partial<EvidenceRecord> & Pick<EvidenceRecord, "id" | "owner">): EvidenceRecord => ({
 sourceRef: "test-source",
 freshness: "fresh",
 epistemicState: "OBSERVED",
 provenance: { evidenceIds: [] },
 ...over,
})

describe("brain evidence assessment", () => {
 it("reports a complete packet for no records and no requirements", () => {
  const assessment = assessBrainEvidence({ records: [] })
  expect(assessment.verdict).toBe("complete")
  expect(assessment.total).toBe(0)
  expect(assessment.byOwner).toEqual([])
  expect(assessment.meaning).toEqual([])
  expect(assessment.value).toContain("0 of 0 sources usable")
 })

 it("reports insufficient when records are empty but owners are required", () => {
  const assessment = assessBrainEvidence({ records: [], requiredOwners: ["analytics-canon"] })
  expect(assessment.verdict).toBe("insufficient")
  expect(assessment.meaning.join(" ")).toContain("analytics-canon")
 })

 it("classifies an owner with only missing records as missing and unusable", () => {
  const assessment = assessBrainEvidence({
   records: [record({ id: "a1", owner: "analytics-canon", epistemicState: "MISSING" })],
  })
  expect(assessment.byOwnerRecord["analytics-canon"]?.usability).toBe("missing")
  expect(assessment.unusableCount).toBe(1)
  expect(assessment.verdict).toBe("insufficient")
 })

 it("classifies a single usable record as thin and the packet as partial", () => {
  const assessment = assessBrainEvidence({
   records: [record({ id: "a1", owner: "analytics-canon" })],
  })
  expect(MIN_USABLE_RECORDS_PER_SOURCE).toBe(2)
  expect(assessment.byOwnerRecord["analytics-canon"]?.usability).toBe("thin")
  expect(assessment.verdict).toBe("partial")
 })

 it("classifies an owner whose usable records are all stale as stale", () => {
  const assessment = assessBrainEvidence({
   records: [
    record({ id: "a1", owner: "analytics-canon", epistemicState: "STALE" }),
    record({ id: "a2", owner: "analytics-canon", epistemicState: "STALE" }),
   ],
  })
  expect(assessment.byOwnerRecord["analytics-canon"]?.usability).toBe("stale")
  expect(assessment.verdict).toBe("partial")
 })

 it("lets a conflicting record outrank thin and stale", () => {
  const assessment = assessBrainEvidence({
   records: [
    record({ id: "a1", owner: "analytics-canon", epistemicState: "STALE" }),
    record({ id: "a2", owner: "analytics-canon", epistemicState: "CONFLICTING" }),
   ],
  })
  expect(assessment.byOwnerRecord["analytics-canon"]?.usability).toBe("conflicting")
  expect(assessment.verdict).toBe("contradictory")
  expect(assessment.meaning.join(" ")).toContain("Contradictory sources")
 })

 it("resolves, dangles and self-references each declared link", () => {
  const assessment = assessBrainEvidence({
   records: [
    record({ id: "a1", owner: "analytics-canon", provenance: { evidenceIds: ["a2", "missing-id", "a1"] } }),
    record({ id: "a2", owner: "project" }),
    record({ id: "a3", owner: "project" }),
   ],
  })
  const statuses = assessment.links.map((link) => `${link.fromId}->${link.toId}:${link.status}`)
  expect(statuses).toContain("a1->a2:resolved")
  expect(statuses).toContain("a1->missing-id:dangling")
  expect(statuses).toContain("a1->a1:self")
  expect(assessment.links.find((link) => link.toId === "a2")?.toOwner).toBe("project")
  expect(assessment.links.find((link) => link.toId === "missing-id")?.toOwner).toBeNull()
  expect(assessment.unresolvedLinkCount).toBe(2)
 })

 it("excludes a foreign-channel record and states the exclusion", () => {
  const assessment = assessBrainEvidence({
   records: [
    record({ id: "a1", owner: "analytics-canon", channelId: "channel-1" }),
    record({ id: "a2", owner: "analytics-canon", channelId: "channel-2" }),
   ],
   expectedChannelId: "channel-1",
  })
  expect(assessment.total).toBe(1)
  expect(assessment.byOwnerRecord["analytics-canon"]?.recordCount).toBe(1)
  expect(`${assessment.value} ${assessment.meaning.join(" ")}`).toContain("foreign-channel")
 })

 it("keeps channel-less records in scope", () => {
  const assessment = assessBrainEvidence({
   records: [record({ id: "v1", owner: "vault", channelId: null })],
   expectedChannelId: "channel-1",
  })
  expect(assessment.total).toBe(1)
  expect(assessment.byOwnerRecord.vault?.recordCount).toBe(1)
 })

 it("is deterministic regardless of input order", () => {
  const records = [
   record({ id: "a1", owner: "analytics-canon", provenance: { evidenceIds: ["a2"] } }),
   record({ id: "a2", owner: "project" }),
   record({ id: "v1", owner: "vault", epistemicState: "STALE" }),
  ]
  const first = assessBrainEvidence({ records })
  const second = assessBrainEvidence({ records: [...records].reverse() })
  expect(JSON.stringify(first)).toBe(JSON.stringify(second))
 })

 it("summarises confidence and observation times per owner without inventing values", () => {
  const assessment = assessBrainEvidence({
   records: [
    record({ id: "a1", owner: "analytics-canon", confidence: 0.4, observedAt: "2026-12-01T00:00:00.000Z" }),
    record({ id: "a2", owner: "analytics-canon", confidence: 0.8, observedAt: "2026-12-03T00:00:00.000Z" }),
    record({ id: "a3", owner: "analytics-canon", confidence: null }),
   ],
  })
  const dossier = assessment.byOwnerRecord["analytics-canon"]
  expect(dossier?.meanConfidence).toBeCloseTo(0.6)
  expect(dossier?.freshestAt).toBe("2026-12-03T00:00:00.000Z")
  expect(dossier?.stalestAt).toBe("2026-12-01T00:00:00.000Z")
 })
})
