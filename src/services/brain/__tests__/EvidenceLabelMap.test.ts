import { describe, expect, it } from "vitest"
import type { EvidenceRecord } from "../EvidenceRecord"
import { buildEvidenceLabels } from "../EvidenceLabelMap"

const record = (over: Partial<EvidenceRecord> & Pick<EvidenceRecord, "id" | "owner">): EvidenceRecord => ({
 sourceRef: "source-1",
 freshness: "fresh",
 epistemicState: "OBSERVED",
 provenance: { evidenceIds: [over.id] },
 ...over,
})

describe("buildEvidenceLabels", () => {
 it("labels records by owner, metric or source, and epistemic state", () => {
  const labels = buildEvidenceLabels([
   record({ id: "a", owner: "analytics-canon", metric: "views" }),
   record({ id: "b", owner: "project", metric: null }),
   record({ id: "c", owner: "analytics-canon", metric: "ctr", epistemicState: "MISSING" }),
  ])
  expect(labels.a).toBe("analytics-canon: views [OBSERVED]")
  expect(labels.b).toBe("project: source-1 [OBSERVED]")
  expect(labels.c).toBe("analytics-canon: ctr [MISSING]")
 })

 it("keeps the first label for a duplicate id and tolerates unusual ids", () => {
  const labels = buildEvidenceLabels([
   record({ id: "a", owner: "project", metric: "first" }),
   record({ id: "a", owner: "vault", metric: "second" }),
   record({ id: "__proto__", owner: "project", metric: "odd" }),
  ])
  expect(labels.a).toBe("project: first [OBSERVED]")
  expect(Object.prototype.hasOwnProperty.call(labels, "__proto__")).toBe(true)
 })
})
