import { afterEach, describe, expect, it } from "vitest"
import type { EvidenceRecord } from "../EvidenceRecord"
import {
 buildPromptTurnProvenance,
 describeEvidenceGap,
 evaluatePromptEvidenceReadiness,
 getPromptEvidenceRequirement,
 registerPromptEvidenceRequirement,
 resetPromptEvidenceRequirementsForTests,
} from "../PromptEvidenceReadiness"

const record = (over: Partial<EvidenceRecord> & Pick<EvidenceRecord, "id" | "owner">): EvidenceRecord => ({
 sourceRef: "test-source",
 freshness: "fresh",
 epistemicState: "OBSERVED",
 provenance: { evidenceIds: [over.id] },
 ...over,
})

afterEach(() => resetPromptEvidenceRequirementsForTests())

describe("registerPromptEvidenceRequirement", () => {
 it("deduplicates owners and allows an identical re-registration", () => {
  registerPromptEvidenceRequirement({ promptId: "p1", requiredOwners: ["project", "project", "analytics-canon"] })
  registerPromptEvidenceRequirement({ promptId: "p1", requiredOwners: ["analytics-canon", "project"] })
  expect(getPromptEvidenceRequirement("p1")?.requiredOwners).toEqual(["project", "analytics-canon"])
 })

 it("rejects a conflicting re-registration and an empty id", () => {
  registerPromptEvidenceRequirement({ promptId: "p1", requiredOwners: ["project"] })
  expect(() => registerPromptEvidenceRequirement({ promptId: "p1", requiredOwners: ["vault"] })).toThrow()
  expect(() => registerPromptEvidenceRequirement({ promptId: "  ", requiredOwners: [] })).toThrow()
 })
})

describe("evaluatePromptEvidenceReadiness", () => {
 it("reports unconstrained when no requirement is declared", () => {
  expect(evaluatePromptEvidenceReadiness("none", []).status).toBe("unconstrained")
 })

 it("blocks when a required owner has no usable record", () => {
  registerPromptEvidenceRequirement({ promptId: "p1", requiredOwners: ["analytics-canon", "project"] })
  const readiness = evaluatePromptEvidenceReadiness("p1", [record({ id: "a", owner: "analytics-canon" })])
  expect(readiness.status).toBe("blocked")
  expect(readiness.missing).toEqual(["project"])
  expect(describeEvidenceGap(readiness)).toContain("select or create a project")
 })

 it("is degraded when the only usable evidence is stale, and ready otherwise", () => {
  registerPromptEvidenceRequirement({ promptId: "p1", requiredOwners: ["analytics-canon"] })
  const stale = evaluatePromptEvidenceReadiness("p1", [record({ id: "a", owner: "analytics-canon", epistemicState: "STALE" })])
  expect(stale.status).toBe("degraded")
  expect(describeEvidenceGap(stale)).toContain("stale")
  const ready = evaluatePromptEvidenceReadiness("p1", [record({ id: "a", owner: "analytics-canon" })])
  expect(ready.status).toBe("ready")
  expect(describeEvidenceGap(ready)).toBeNull()
 })
})

describe("buildPromptTurnProvenance", () => {
 it("records the prompt version, rendered ids and omitted ids", () => {
  registerPromptEvidenceRequirement({ promptId: "p1", requiredOwners: ["analytics-canon"] })
  const a = record({ id: "a", owner: "analytics-canon" })
  const b = record({ id: "b", owner: "project" })
  const provenance = buildPromptTurnProvenance({ prompt: { id: "p1", version: 3 }, supplied: [a, b], rendered: [a] })
  expect(provenance).toEqual({
   promptId: "p1",
   promptVersion: 3,
   evidenceRecordIds: ["a"],
   omittedEvidenceRecordIds: ["b"],
   missingOwners: [],
   degradedOwners: [],
  })
 })

 it("reports an owner as missing when its records were clipped out of the prompt", () => {
  registerPromptEvidenceRequirement({ promptId: "p1", requiredOwners: ["analytics-canon"] })
  const a = record({ id: "a", owner: "analytics-canon" })
  const provenance = buildPromptTurnProvenance({ prompt: { id: "p1", version: 1 }, supplied: [a], rendered: [] })
  expect(provenance.missingOwners).toEqual(["analytics-canon"])
  expect(provenance.omittedEvidenceRecordIds).toEqual(["a"])
 })
})
