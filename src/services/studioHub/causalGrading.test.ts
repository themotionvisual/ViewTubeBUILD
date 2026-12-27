import { describe, expect, it } from "vitest"
import { gradeCausalEvidence } from "./causalGrading"

describe("causal evidence grading", () => {
  it("returns a hypothesis when no association is supplied", () => {
    const grade = gradeCausalEvidence()
    expect(grade.strength).toBe("hypothesis")
    expect(grade.causalConclusion).toBeNull()
    expect(grade.uncertainty).toBe("high")
  })

  it("labels association without time order as correlation", () => {
    const grade = gradeCausalEvidence({ observedAssociation: true })
    expect(grade.strength).toBe("correlation")
    expect(grade.causalConclusion).toBeNull()
  })

  it("labels timed association as temporal, not causal", () => {
    const grade = gradeCausalEvidence({
      observedAssociation: true,
      temporalOrderKnown: true,
    })
    expect(grade.strength).toBe("temporal_association")
    expect(grade.causalConclusion).toBeNull()
    expect(grade.limitations.join(" ")).toContain("not causal evidence")
  })

  it("keeps incomplete experiment evidence quasi-experimental", () => {
    const grade = gradeCausalEvidence({
      experimentLinked: true,
      hasComparableBaseline: true,
      hasExposureWindow: true,
      confoundersControlled: false,
      alternativeExplanations: ["Seasonality"],
    })
    expect(grade.strength).toBe("quasi_experimental")
    expect(grade.causalConclusion).toBeNull()
    expect(grade.alternatives).toContain("Seasonality")
  })

  it("emits a bounded causal reading only when experiment gates are met", () => {
    const grade = gradeCausalEvidence({
      experimentLinked: true,
      hasComparableBaseline: true,
      hasExposureWindow: true,
      confoundersControlled: true,
      observedAssociation: true,
      alternativeExplanations: [],
    })
    expect(grade.strength).toBe("causal_evidence")
    expect(grade.causalConclusion).toContain("bounded causal reading")
  })

  it("does not emit a causal conclusion when experiment gates are set but no observed result exists", () => {
    const grade = gradeCausalEvidence({
      experimentLinked: true,
      hasComparableBaseline: true,
      hasExposureWindow: true,
      confoundersControlled: true,
      alternativeExplanations: [],
    })
    expect(grade.strength).not.toBe("causal_evidence")
    expect(grade.causalConclusion).toBeNull()
  })
})
