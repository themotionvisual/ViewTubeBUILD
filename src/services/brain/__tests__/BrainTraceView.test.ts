import { describe, expect, it } from "vitest"
import { listBrainTraceSummaries, summarizeBrainTrace } from "../BrainTraceView"
import type { BrainTrace } from "../BrainTrace"

const trace = (overrides: Partial<BrainTrace> = {}): BrainTrace => ({
 id: "trace-1",
 channelId: "channel-1",
 kind: "question",
 createdAt: "2026-12-16T10:00:00.000Z",
 status: "complete",
 latencyMs: 1500,
 capabilitiesInvoked: ["analytics"],
 evidence: { requested: ["a", "b", "c", "d"], returned: ["r1", "r2", "r3"], missing: [] },
 context: { tokensEstimated: 1200, sectionsIncluded: ["x"], sectionsDropped: [] },
 claims: { fabricated: [], unverifiedDerived: [] },
 promptVersions: {},
 grades: { clarity: 88 },
 repairAttempts: 0,
 modelIdentityStatus: "served_known",
 modelRequested: "m1",
 modelServed: "m1",
 ...overrides,
})

describe("summarizeBrainTrace", () => {
 it("summarizes a clean trace with no warnings", () => {
  const summary = summarizeBrainTrace(trace())
  expect(summary.headline).toBe("Question - Complete")
  expect(summary.durationLabel).toBe("1.5 s")
  expect(summary.evidence.coveragePercent).toBe(100)
  expect(summary.grades).toEqual([{ name: "clarity", score: 88 }])
  expect(summary.warnings).toEqual([])
 })

 it("surfaces missing evidence, fabrication, repairs and dropped context", () => {
  const summary = summarizeBrainTrace(trace({
   evidence: { requested: ["a", "b"], returned: ["r1"], missing: ["b"] },
   claims: { fabricated: ["12%"], unverifiedDerived: ["CTR 4%", "AVD 3m"] },
   repairAttempts: 2,
   context: { tokensEstimated: 10, sectionsIncluded: [], sectionsDropped: ["history"] },
  }))
  expect(summary.evidence.coveragePercent).toBe(50)
  expect(summary.warnings.map((w) => w.kind)).toEqual(["missing_evidence", "fabricated_claims", "unverified_derived", "repaired", "dropped_context"])
 })

 it("flags failed, fallback and unconfirmed model identity", () => {
  const failed = summarizeBrainTrace(trace({ status: "failed", failureReason: "timeout" }))
  expect(failed.warnings[0].message).toBe("Failed: timeout")
  expect(summarizeBrainTrace(trace({ status: "fallback" })).warnings.map((w) => w.kind)).toContain("fallback")
  const identity = summarizeBrainTrace(trace({ modelIdentityStatus: "requested_known_served_not_exposed", modelServed: null }))
  expect(identity.warnings.map((w) => w.kind)).toContain("model_identity")
  expect(identity.model.served).toBeNull()
 })

 it("handles missing optional fields", () => {
  const summary = summarizeBrainTrace(trace({ latencyMs: undefined, modelIdentityStatus: undefined, evidence: { requested: [], returned: [], missing: [] } }))
  expect(summary.durationLabel).toBeNull()
  expect(summary.model.identityLabel).toBe("Model identity not recorded")
  expect(summary.evidence.coveragePercent).toBeNull()
  expect(summary.style).toEqual({ profileId: null, score: null })
 })
})

describe("listBrainTraceSummaries", () => {
 it("scopes to the channel, sorts newest first and can filter to warnings", () => {
  const traces = [
   trace({ id: "old", createdAt: "2026-12-01T00:00:00.000Z" }),
   trace({ id: "new", createdAt: "2026-12-15T00:00:00.000Z", repairAttempts: 1 }),
   trace({ id: "other", channelId: "channel-2" }),
  ]
  expect(listBrainTraceSummaries(traces, { channelId: "channel-1" }).map((s) => s.id)).toEqual(["new", "old"])
  expect(listBrainTraceSummaries(traces, { channelId: "channel-1", onlyWithWarnings: true }).map((s) => s.id)).toEqual(["new"])
 })
})
