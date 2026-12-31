import { describe, expect, it } from "vitest"
import { gradeExperimentExposure, gradeQueuedRetentionExperiment } from "./experimentExposure"

describe("experiment exposure grading", () => {
  it("refuses to attribute a queued experiment with no exposure", () => {
    const grade = gradeQueuedRetentionExperiment({
      id: "exp-1",
      hypothesis: "Move proof earlier",
      metric: "average_view_percentage",
      status: "queued",
    })
    expect(grade.validity).toBe("insufficient_exposure")
    expect(grade.attributedVariantId).toBeNull()
    expect(grade.conclusion).toBeNull()
  })

  it("attributes outcomes only to the exposed variant", () => {
    const mismatch = gradeExperimentExposure({
      experimentId: "exp-2",
      hypothesis: "Rewrite the hook",
      metric: "avp",
      assignedVariantId: "variant-a",
      exposedVariantId: "variant-b",
      baselineValue: 40,
      observedValue: 48,
      sampleSize: 80,
    })
    expect(mismatch.validity).toBe("assignment_mismatch")
    expect(mismatch.attributedVariantId).toBe("variant-b")
    expect(mismatch.conclusion).toBeNull()
  })

  it("keeps missing baselines and small samples from becoming results", () => {
    expect(gradeExperimentExposure({
      experimentId: "exp-3",
      hypothesis: "Packaging test",
      metric: "ctr",
      exposedVariantId: "variant-a",
      baselineValue: null,
      observedValue: 6.2,
      sampleSize: 90,
    }).validity).toBe("insufficient_baseline")

    expect(gradeExperimentExposure({
      experimentId: "exp-4",
      hypothesis: "Packaging test",
      metric: "ctr",
      exposedVariantId: "variant-a",
      baselineValue: 4.1,
      observedValue: 6.2,
      sampleSize: 8,
    }).validity).toBe("insufficient_sample")
  })

  it("returns a reviewable comparison only after exposure, baseline, sample, and comparability exist", () => {
    const grade = gradeExperimentExposure({
      experimentId: "exp-5",
      hypothesis: "Packaging test",
      metric: "ctr",
      assignedVariantId: "variant-a",
      exposedVariantId: "variant-a",
      baselineValue: 4.1,
      observedValue: 6.2,
      sampleSize: 120,
      comparable: true,
      confounders: [],
    })
    expect(grade.validity).toBe("reviewable")
    expect(grade.attributedVariantId).toBe("variant-a")
    expect(grade.conclusion).toContain("not an automatic causal claim")
  })
})
