import type { BrainTrace, BrainTraceKind, BrainTraceStatus } from "./BrainTrace"

export interface BrainTraceWarning {
 kind: "failed" | "fallback" | "missing_evidence" | "fabricated_claims" | "unverified_derived" | "repaired" | "dropped_context" | "model_identity"
 message: string
}

export interface BrainTraceSummary {
 id: string
 kind: BrainTraceKind
 headline: string
 statusLabel: string
 durationLabel: string | null
 createdAt: string
 outputRef: string | null
 evidence: {
  requestedCount: number
  returnedCount: number
  missing: string[]
  /** Share of requested evidence classes that were not reported missing, or null when none were requested. */
  coveragePercent: number | null
 }
 context: { tokensEstimated: number; dropped: string[] }
 model: { requested: string | null; served: string | null; identityLabel: string }
 style: { profileId: string | null; score: number | null }
 grades: Array<{ name: string; score: number }>
 repairAttempts: number
 capabilities: string[]
 warnings: BrainTraceWarning[]
}

const KIND_LABELS: Record<BrainTraceKind, string> = {
 question: "Question",
 asset: "Asset",
 report: "Report",
 analysis: "Analysis",
}

const STATUS_LABELS: Record<BrainTraceStatus, string> = {
 running: "Running",
 complete: "Complete",
 fallback: "Fallback used",
 failed: "Failed",
}

const IDENTITY_LABELS: Record<NonNullable<BrainTrace["modelIdentityStatus"]>, string> = {
 served_known: "Served model confirmed",
 requested_known_served_not_exposed: "Requested model known; served model not exposed by provider",
 generator_identity_unavailable: "Generator identity unavailable",
 model_disabled: "Model disabled",
}

const durationLabel = (latencyMs: number | undefined): string | null => {
 if (typeof latencyMs !== "number" || !Number.isFinite(latencyMs) || latencyMs < 0) return null
 return latencyMs < 1000 ? `${Math.round(latencyMs)} ms` : `${(latencyMs / 1000).toFixed(1)} s`
}

const warningsFor = (trace: BrainTrace): BrainTraceWarning[] => {
 const warnings: BrainTraceWarning[] = []
 if (trace.status === "failed") warnings.push({ kind: "failed", message: trace.failureReason ? `Failed: ${trace.failureReason}` : "Operation failed." })
 if (trace.status === "fallback") warnings.push({ kind: "fallback", message: "A fallback path produced this result." })
 if (trace.evidence.missing.length) warnings.push({ kind: "missing_evidence", message: `Evidence requested but unavailable: ${trace.evidence.missing.join(", ")}.` })
 if (trace.claims.fabricated.length) warnings.push({ kind: "fabricated_claims", message: `${trace.claims.fabricated.length} figure(s) had no basis in evidence.` })
 if (trace.claims.unverifiedDerived.length) warnings.push({ kind: "unverified_derived", message: `${trace.claims.unverifiedDerived.length} derived rate(s) were not directly present in evidence.` })
 if (trace.repairAttempts > 0) warnings.push({ kind: "repaired", message: `Repaired ${trace.repairAttempts} time(s) before delivery.` })
 if (trace.context.sectionsDropped.length) warnings.push({ kind: "dropped_context", message: `Context sections dropped to fit the budget: ${trace.context.sectionsDropped.join(", ")}.` })
 if (trace.modelIdentityStatus && trace.modelIdentityStatus !== "served_known") warnings.push({ kind: "model_identity", message: IDENTITY_LABELS[trace.modelIdentityStatus] + "." })
 return warnings
}

/** Pure read-only summary of one trace for the trace viewer. Writes nothing. */
export const summarizeBrainTrace = (trace: BrainTrace): BrainTraceSummary => {
 const requestedCount = trace.evidence.requested.length
 const missingCount = trace.evidence.missing.length
 return {
  id: trace.id,
  kind: trace.kind,
  headline: `${KIND_LABELS[trace.kind]}${trace.assetType ? ` (${trace.assetType})` : ""} - ${STATUS_LABELS[trace.status]}`,
  statusLabel: STATUS_LABELS[trace.status],
  durationLabel: durationLabel(trace.latencyMs),
  createdAt: trace.createdAt,
  outputRef: trace.outputRef ?? null,
  evidence: {
   requestedCount,
   returnedCount: trace.evidence.returned.length,
   missing: [...trace.evidence.missing],
   coveragePercent: requestedCount ? Math.round((Math.max(0, requestedCount - missingCount) / requestedCount) * 100) : null,
  },
  context: { tokensEstimated: trace.context.tokensEstimated, dropped: [...trace.context.sectionsDropped] },
  model: {
   requested: trace.modelRequested ?? null,
   served: trace.modelServed ?? null,
   identityLabel: trace.modelIdentityStatus ? IDENTITY_LABELS[trace.modelIdentityStatus] : "Model identity not recorded",
  },
  style: { profileId: trace.styleProfileId ?? null, score: typeof trace.styleScore === "number" ? trace.styleScore : null },
  grades: Object.entries(trace.grades).map(([name, score]) => ({ name, score })),
  repairAttempts: trace.repairAttempts,
  capabilities: [...trace.capabilitiesInvoked],
  warnings: warningsFor(trace),
 }
}

/** Newest first, scoped to one channel, optionally only traces that need attention. */
export const listBrainTraceSummaries = (
 traces: BrainTrace[],
 options: { channelId: string | null; status?: BrainTraceStatus; onlyWithWarnings?: boolean },
): BrainTraceSummary[] => traces
 .filter((trace) => trace.channelId === options.channelId)
 .filter((trace) => !options.status || trace.status === options.status)
 .sort((left, right) => (Date.parse(right.createdAt) || 0) - (Date.parse(left.createdAt) || 0))
 .map(summarizeBrainTrace)
 .filter((summary) => !options.onlyWithWarnings || summary.warnings.length > 0)
