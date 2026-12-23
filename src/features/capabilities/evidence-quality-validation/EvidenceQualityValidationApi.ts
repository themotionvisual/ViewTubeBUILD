/**
 * Evidence Quality Validation adapter.
 *
 * The canonical owner is BrainEvidenceQuality over the analytics-canon bundle.
 * This capability is a read-only projection; it must not introduce a second
 * evidence store, API endpoint, quality formula, or write path.
 */
import { resolveEvidenceIntelligence } from "../../../services/brain/EvidenceIntelligenceResolver"
import type { BrainEvidenceQualityReport } from "../../../services/brain/BrainEvidenceQuality"

export interface EvidenceQualityValidationRequest {
  channelId?: string | null
  sectionIds?: string[]
}

export interface EvidenceQualityValidationData {
  channelId: string | null
  sourceOwner: "analytics-canon"
  sourceSnapshotId: string
  report: BrainEvidenceQualityReport
}

export async function fetchEvidenceQualityValidation(
  request: EvidenceQualityValidationRequest = {},
  signal?: AbortSignal,
  resolve = resolveEvidenceIntelligence,
): Promise<EvidenceQualityValidationData> {
  if (signal?.aborted) {
    throw new DOMException("The operation was aborted.", "AbortError")
  }
  const envelope = resolve({
    channelId: request.channelId,
    sectionIds: request.sectionIds,
  })
  if (signal?.aborted) {
    throw new DOMException("The operation was aborted.", "AbortError")
  }
  return {
    channelId: envelope.channelId,
    sourceOwner: envelope.provenance.analyticsOwner,
    sourceSnapshotId: envelope.provenance.sourceSnapshotId,
    report: envelope.evidenceQuality,
  }
}
