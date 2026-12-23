import { afterEach, describe, expect, it } from "vitest"
import { loadAiBrainContext, saveChannelContextProfile } from "../aiBrainContext"
import { buildCreatorAnswerEvidenceRecords } from "./CreatorAnswerEvidence"
import type { EvidenceRecord } from "./EvidenceRecord"
import {
 creatorConfirmedEvidenceProducer,
 hasRequiredEvidenceScope,
 runEvidenceProducer,
 type EvidenceProducer,
} from "./EvidenceProducer"

afterEach(() => localStorage.clear())

const record = (overrides: Partial<EvidenceRecord> = {}): EvidenceRecord => ({
 id: "project:p1:stage",
 owner: "project",
 sourceRef: "project:p1",
 projectId: "p1",
 metric: null,
 value: "script",
 freshness: "fresh",
 epistemicState: "OBSERVED",
 provenance: { evidenceIds: ["project:p1:stage"] },
 ...overrides,
})

const projectProducer = (records: EvidenceRecord[]): EvidenceProducer<null> => ({
 owner: "project",
 requiredScope: ["projectId"],
 project: () => records,
})

describe("EvidenceProducer contract", () => {
 it("reports whether required scope is present", () => {
  const producer = projectProducer([])
  expect(hasRequiredEvidenceScope(producer, { projectId: "p1" })).toBe(true)
  expect(hasRequiredEvidenceScope(producer, { projectId: "  " })).toBe(false)
  expect(hasRequiredEvidenceScope(producer, { channelId: "c1" })).toBe(false)
 })

 it("returns nothing when required scope is absent", () => {
  expect(runEvidenceProducer(projectProducer([record()]), null, {})).toEqual([])
 })

 it("keeps valid in-scope records", () => {
  expect(runEvidenceProducer(projectProducer([record()]), null, { projectId: "p1" })).toHaveLength(1)
 })

 it("drops records from a different scope", () => {
  const records = [record(), record({ id: "project:p2:stage", projectId: "p2" })]
  const result = runEvidenceProducer(projectProducer(records), null, { projectId: "p1" })
  expect(result.map((item) => item.id)).toEqual(["project:p1:stage"])
 })

 it("drops records owned by another owner", () => {
  const result = runEvidenceProducer(projectProducer([record({ owner: "outcomes" })]), null, { projectId: "p1" })
  expect(result).toEqual([])
 })

 it("drops malformed records", () => {
  const malformed = record({ id: "" })
  expect(runEvidenceProducer(projectProducer([malformed]), null, { projectId: "p1" })).toEqual([])
 })

 it("never lets a MISSING record carry a value", () => {
  const zero = record({ id: "project:p1:zero", epistemicState: "MISSING", value: 0 })
  const missing = record({ id: "project:p1:missing", epistemicState: "MISSING", value: null })
  const result = runEvidenceProducer(projectProducer([zero, missing]), null, { projectId: "p1" })
  expect(result.map((item) => item.id)).toEqual(["project:p1:missing"])
 })

 it("wraps the creator-answer projection without changing its output", () => {
  saveChannelContextProfile({ identity: { name: "History Channel" }, goals: {}, audience: {}, content: {}, brand: {}, intelligence: {} })
  const saved = loadAiBrainContext()
  const direct = buildCreatorAnswerEvidenceRecords(saved, "channel-123")
  const viaProducer = runEvidenceProducer(creatorConfirmedEvidenceProducer, saved, { channelId: "channel-123" })
  expect(viaProducer.map((item) => item.id)).toEqual(direct.map((item) => item.id))
  expect(runEvidenceProducer(creatorConfirmedEvidenceProducer, saved, {})).toEqual([])
 })
})
