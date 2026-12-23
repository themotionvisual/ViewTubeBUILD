import { beforeEach, describe, expect, it } from "vitest"
import {
 evaluateTaskEvidenceReadiness,
 registerTaskEvidenceRequirements,
} from "../BrainTaskEvidenceRequirements"
import type { EvidenceRecord } from "../EvidenceRecord"
import { describeEvidenceGap, resetPromptEvidenceRequirementsForTests } from "../PromptEvidenceReadiness"

const record = (over: Partial<EvidenceRecord> & Pick<EvidenceRecord, "id" | "owner">): EvidenceRecord => ({
 sourceRef: "test-source",
 freshness: "fresh",
 epistemicState: "OBSERVED",
 provenance: { evidenceIds: [] },
 ...over,
})

describe("brain task evidence requirements", () => {
 beforeEach(() => {
  resetPromptEvidenceRequirementsForTests()
  registerTaskEvidenceRequirements()
 })

 it("blocks an analytics task with no analytics evidence", () => {
  const readiness = evaluateTaskEvidenceReadiness("analytics", [])
  expect(readiness.status).toBe("blocked")
  expect(readiness.missing).toContain("analytics-canon")
 })

 it("reports ready once one usable analytics record exists", () => {
  const readiness = evaluateTaskEvidenceReadiness("analytics", [
   record({ id: "a1", owner: "analytics-canon" }),
  ])
  expect(readiness.status).toBe("ready")
  expect(readiness.missing).toEqual([])
 })

 it("degrades rather than blocks when analytics evidence is only stale", () => {
  const readiness = evaluateTaskEvidenceReadiness("analytics", [
   record({ id: "a1", owner: "analytics-canon", epistemicState: "STALE" }),
  ])
  expect(readiness.status).toBe("degraded")
  expect(readiness.degraded).toContain("analytics-canon")
 })

 it("leaves task profiles outside the table unconstrained", () => {
  const readiness = evaluateTaskEvidenceReadiness("strategy", [])
  expect(readiness.status).toBe("unconstrained")
  expect(readiness.missing).toEqual([])
 })

 it("is safe to register on every turn", () => {
  expect(() => registerTaskEvidenceRequirements()).not.toThrow()
  expect(evaluateTaskEvidenceReadiness("seo", []).status).toBe("blocked")
 })

 it("describes the gap with the owner's next step", () => {
  const gap = describeEvidenceGap(evaluateTaskEvidenceReadiness("analytics", []))
  expect(gap).toContain("analytics-canon")
  expect(gap).toContain("sync channel analytics")
 })

 it("requires publishing evidence for publishing tasks", () => {
  expect(evaluateTaskEvidenceReadiness("publishing", []).status).toBe("blocked")
  expect(evaluateTaskEvidenceReadiness("publishing", [
   record({ id: "p1", owner: "publishing" }),
  ]).status).toBe("ready")
 })
})
