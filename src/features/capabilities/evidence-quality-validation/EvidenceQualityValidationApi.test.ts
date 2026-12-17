import { describe, expect, it } from "vitest"
import { fetchEvidenceQualityValidation } from "./EvidenceQualityValidationApi"
import type { EvidenceIntelligenceEnvelope } from "../../../services/brain/EvidenceIntelligenceResolver"

const envelope = {
  channelId: "channel-1",
  provenance: { analyticsOwner: "analytics-canon", sourceSnapshotId: "snapshot-1" },
  evidenceQuality: {
    version: "vt-brain-evidence-quality-v1",
    scopeMatch: "exact",
    confidence: "high",
    datasets: [],
  },
} as unknown as EvidenceIntelligenceEnvelope

describe("fetchEvidenceQualityValidation", () => {
  it("returns the canonical deterministic quality report for the active channel", async () => {
    const result = await fetchEvidenceQualityValidation(
      { channelId: "channel-1" },
      undefined,
      (() => envelope) as never,
    )
    expect(result.channelId).toBe("channel-1")
    expect(result.sourceOwner).toBe("analytics-canon")
    expect(result.sourceSnapshotId).toBe("snapshot-1")
    expect(result.report.version).toBe("vt-brain-evidence-quality-v1")
    expect(result.report.scopeMatch).toBe("exact")
    expect(result.report.datasets).toEqual([])
  })

  it("fails closed for a missing channel scope", async () => {
    const unscopedEnvelope = {
      ...envelope,
      channelId: null,
      evidenceQuality: { ...envelope.evidenceQuality, scopeMatch: "not_requested" },
    } as unknown as EvidenceIntelligenceEnvelope
    const result = await fetchEvidenceQualityValidation(
      {},
      undefined,
      (() => unscopedEnvelope) as never,
    )
    expect(result.report.scopeMatch).toBe("not_requested")
  })

  it("honors an already-aborted request", async () => {
    const controller = new AbortController()
    controller.abort()
    await expect(fetchEvidenceQualityValidation({}, controller.signal)).rejects.toMatchObject({ name: "AbortError" })
  })
})
