import { describe, expect, it } from "vitest"
import type { BrainResponseCitation } from "../../../types"
import { runEvidenceProducer } from "../EvidenceProducer"
import { isEvidenceRecord } from "../EvidenceRecord"
import {
 buildResearchEvidenceRecords,
 RESEARCH_EVIDENCE_LIMITATIONS,
 researchEvidenceProducer,
 type ResearchEvidenceInput,
} from "../ResearchEvidence"

const citation = (over: Partial<BrainResponseCitation> = {}): BrainResponseCitation => ({
 id: "citation-1",
 title: "Napoleonic logistics",
 url: "https://example.org/napoleon",
 source: "google",
 accessedAt: "2026-12-20T00:00:00.000Z",
 ...over,
})

const input = (citations: BrainResponseCitation[], text = ""): ResearchEvidenceInput => ({ text, citations })

describe("research evidence", () => {
 it("produces nothing without a citation", () => {
  expect(buildResearchEvidenceRecords(null)).toEqual([])
  expect(buildResearchEvidenceRecords(undefined)).toEqual([])
  expect(buildResearchEvidenceRecords(input([]))).toEqual([])
  expect(buildResearchEvidenceRecords(input([], "Uncited research prose"))).toEqual([])
 })

 it("projects one channel-less record per citation", () => {
  const records = buildResearchEvidenceRecords(input([citation()]))
  expect(records).toHaveLength(1)
  const record = records[0]
  expect(record.id).toBe("research:https://example.org/napoleon")
  expect(record.owner).toBe("research")
  expect(record.sourceRef).toBe("https://example.org/napoleon")
  expect(record.sourceSnapshotId).toBe("citation-1")
  expect(record.epistemicState).toBe("KNOWN")
  expect(record.channelId).toBeNull()
  expect(record.missingness).toContain("no_channel_scope")
  expect(record.value).toBe("Napoleonic logistics")
 })

 it("states the external limitation, plus the community-edited one for wikipedia", () => {
  const records = buildResearchEvidenceRecords(input([
   citation({ id: "c1", url: "https://en.wikipedia.org/wiki/Austerlitz", source: "wikipedia" }),
   citation({ id: "c2", url: "https://example.org/google-source", source: "google" }),
  ]))
  const wikipedia = records.find((record) => record.sourceRef?.includes("wikipedia"))
  const google = records.find((record) => record.sourceRef?.includes("google-source"))
  expect(wikipedia?.limitations).toContain(RESEARCH_EVIDENCE_LIMITATIONS.external)
  expect(wikipedia?.limitations).toContain(RESEARCH_EVIDENCE_LIMITATIONS.communityEdited)
  expect(google?.limitations).toContain(RESEARCH_EVIDENCE_LIMITATIONS.external)
  expect(google?.limitations).not.toContain(RESEARCH_EVIDENCE_LIMITATIONS.communityEdited)
 })

 it("declares the citation in provenance", () => {
  const [record] = buildResearchEvidenceRecords(input([citation({ id: "citation-9", source: "youtube" })]))
  expect(record.provenance.evidenceIds).toEqual(["citation-9"])
  expect(record.provenance.sourceRoute).toBe("youtube")
 })

 it("orders records by url and is independent of input order", () => {
  const citations = [
   citation({ id: "c3", url: "https://example.org/c" }),
   citation({ id: "c1", url: "https://example.org/a" }),
   citation({ id: "c2", url: "https://example.org/b" }),
  ]
  const forward = buildResearchEvidenceRecords(input(citations))
  const reversed = buildResearchEvidenceRecords(input([...citations].reverse()))
  expect(forward.map((record) => record.id)).toEqual([
   "research:https://example.org/a",
   "research:https://example.org/b",
   "research:https://example.org/c",
  ])
  expect(JSON.stringify(forward)).toBe(JSON.stringify(reversed))
 })

 it("passes the evidence record guard and needs no scope", () => {
  const source = input([citation()])
  const records = buildResearchEvidenceRecords(source)
  expect(records.every(isEvidenceRecord)).toBe(true)
  expect(runEvidenceProducer(researchEvidenceProducer, source, {})).toEqual(records)
 })

 it("does not fabricate a date from an unparseable access time", () => {
  const [record] = buildResearchEvidenceRecords(input([citation({ accessedAt: "not-a-date" })]))
  expect(record.observedAt).toBeNull()
  expect(record.freshness).toBe("unknown")
 })

 it("marks an access time far behind the newest citation as unknown freshness", () => {
  const records = buildResearchEvidenceRecords(input([
   citation({ id: "c1", url: "https://example.org/old", accessedAt: "2026-01-01T00:00:00.000Z" }),
   citation({ id: "c2", url: "https://example.org/new", accessedAt: "2026-12-20T00:00:00.000Z" }),
  ]))
  const old = records.find((record) => record.id.includes("old"))
  const recent = records.find((record) => record.id.includes("new"))
  expect(old?.freshness).toBe("unknown")
  expect(recent?.freshness).toBe("fresh")
 })
})
