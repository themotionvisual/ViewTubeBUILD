import { describe, expect, it } from "vitest"
import { adaptMediaAnalysisToVideoGenome } from "./videoGenomeAdapter"

describe("Video Genome adapter", () => {
  it("projects measured retention as observed patterns and never emits a causal claim", () => {
    const projection = adaptMediaAnalysisToVideoGenome({
      videoId: "video-1",
      title: "Cavalry Explained",
      analysis: "The opening states the outcome, then reconstructs the decision.",
      strategicAnalysis: "Title promise and first proof beat are aligned.",
      suggestions: ["Move the map earlier"],
      retentionCurve: [
        { timePoint: "0%", retention: 100 },
        { timePoint: "10%", retention: 82 },
        { timePoint: "20%", retention: 70 },
        { timePoint: "50%", retention: 55 },
        { timePoint: "80%", retention: 48 },
        { timePoint: "100%", retention: 41 },
      ],
      retentionSource: "measured",
    })

    expect(projection.version).toBe("video-genome-adapter-v1")
    expect(projection.causalClaim).toBeNull()
    expect(projection.sampleSize).toBe(1)
    expect(projection.patterns.some((pattern) => pattern.kind === "retention-shape" && pattern.epistemicState === "OBSERVED")).toBe(true)
    expect(projection.patterns.some((pattern) => pattern.kind === "hook")).toBe(true)
    expect(projection.limitations.join(" ")).toContain("not causal")
    expect(projection.limitations.join(" ")).toContain("One video cannot be generalized")
  })

  it("labels predicted retention as inferred rather than measured", () => {
    const projection = adaptMediaAnalysisToVideoGenome({
      videoId: "video-1",
      retentionCurve: [
        { timePoint: "0%", retention: 100 },
        { timePoint: "20%", retention: 70 },
      ],
      retentionSource: "predicted",
    })
    const retention = projection.patterns.find((pattern) => pattern.kind === "retention-shape")
    expect(retention?.epistemicState).toBe("INFERRED")
    expect(retention?.observation).toContain("Predicted retention")
    expect(retention?.observation).not.toContain("Measured retention")
  })

  it("keeps missing analysis explicit instead of inventing patterns", () => {
    const projection = adaptMediaAnalysisToVideoGenome({})
    expect(projection.patterns).toEqual([])
    expect(projection.sampleSize).toBe(0)
    expect(projection.causalClaim).toBeNull()
    expect(projection.limitations).toContain("No analysis, retention curve, or suggestion evidence was available to project.")
    expect(projection.limitations).toContain("Video identity is missing; patterns stay unscoped.")
  })
})
