/**
 * Experiment exposure and validity grading.
 *
 * Outcomes may be attributed only to the variant that was actually exposed.
 * Queued or assigned-but-unexposed experiments stay proposals, not results.
 */

export const EXPERIMENT_EXPOSURE_VERSION = "experiment-exposure-v1" as const

export type ExperimentValidity =
  | "insufficient_exposure"
  | "assignment_mismatch"
  | "insufficient_baseline"
  | "insufficient_sample"
  | "confounded"
  | "incomparable"
  | "reviewable"

export interface ExperimentExposureRecord {
  experimentId: string
  hypothesis: string
  metric: string
  assignedVariantId?: string | null
  exposedVariantId?: string | null
  baselineValue?: number | null
  observedValue?: number | null
  sampleSize?: number | null
  minimumSampleSize?: number | null
  confounders?: string[] | null
  comparable?: boolean | null
}

export interface ExperimentExposureGrade {
  version: typeof EXPERIMENT_EXPOSURE_VERSION
  experimentId: string
  validity: ExperimentValidity
  attributedVariantId: string | null
  conclusion: string | null
  limitations: string[]
}

const finiteOrNull = (value: unknown): number | null => {
  if (value === null || value === undefined || value === "") return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

const cleanId = (value: unknown): string | null => {
  const text = typeof value === "string" ? value.trim() : ""
  return text || null
}

export const gradeExperimentExposure = (
  record: ExperimentExposureRecord,
): ExperimentExposureGrade => {
  const experimentId = cleanId(record.experimentId) || "unknown-experiment"
  const assignedVariantId = cleanId(record.assignedVariantId)
  const exposedVariantId = cleanId(record.exposedVariantId)
  const baselineValue = finiteOrNull(record.baselineValue)
  const observedValue = finiteOrNull(record.observedValue)
  const sampleSize = finiteOrNull(record.sampleSize)
  const minimumSampleSize = finiteOrNull(record.minimumSampleSize) ?? 30
  const confounders = Array.isArray(record.confounders)
    ? record.confounders.map((item) => String(item).trim()).filter(Boolean)
    : []
  const limitations = [
    "A queued hypothesis is not a measured result.",
    "Outcomes are attributed only to the exposed variant.",
  ]

  if (!exposedVariantId) {
    return {
      version: EXPERIMENT_EXPOSURE_VERSION,
      experimentId,
      validity: "insufficient_exposure",
      attributedVariantId: null,
      conclusion: null,
      limitations: [
        ...limitations,
        "No exposed variant was recorded, so no outcome can be attributed.",
      ],
    }
  }

  if (assignedVariantId && assignedVariantId !== exposedVariantId) {
    return {
      version: EXPERIMENT_EXPOSURE_VERSION,
      experimentId,
      validity: "assignment_mismatch",
      attributedVariantId: exposedVariantId,
      conclusion: null,
      limitations: [
        ...limitations,
        `Assigned variant ${assignedVariantId} was not the exposed variant ${exposedVariantId}.`,
      ],
    }
  }

  if (record.comparable === false) {
    return {
      version: EXPERIMENT_EXPOSURE_VERSION,
      experimentId,
      validity: "incomparable",
      attributedVariantId: exposedVariantId,
      conclusion: null,
      limitations: [
        ...limitations,
        "Baseline and observed windows are not comparable.",
      ],
    }
  }

  if (baselineValue === null) {
    return {
      version: EXPERIMENT_EXPOSURE_VERSION,
      experimentId,
      validity: "insufficient_baseline",
      attributedVariantId: exposedVariantId,
      conclusion: null,
      limitations: [
        ...limitations,
        "Baseline is missing; the observed value is not a measured lift.",
      ],
    }
  }

  if (sampleSize === null || sampleSize < minimumSampleSize) {
    return {
      version: EXPERIMENT_EXPOSURE_VERSION,
      experimentId,
      validity: "insufficient_sample",
      attributedVariantId: exposedVariantId,
      conclusion: null,
      limitations: [
        ...limitations,
        `Sample size ${sampleSize ?? "unknown"} is below the minimum of ${minimumSampleSize}.`,
      ],
    }
  }

  if (confounders.length) {
    return {
      version: EXPERIMENT_EXPOSURE_VERSION,
      experimentId,
      validity: "confounded",
      attributedVariantId: exposedVariantId,
      conclusion: null,
      limitations: [
        ...limitations,
        `Unresolved confounders: ${confounders.join(", ")}.`,
      ],
    }
  }

  if (observedValue === null) {
    return {
      version: EXPERIMENT_EXPOSURE_VERSION,
      experimentId,
      validity: "insufficient_exposure",
      attributedVariantId: exposedVariantId,
      conclusion: null,
      limitations: [
        ...limitations,
        "The exposed variant has no observed metric yet.",
      ],
    }
  }

  return {
    version: EXPERIMENT_EXPOSURE_VERSION,
    experimentId,
    validity: "reviewable",
    attributedVariantId: exposedVariantId,
    conclusion: `Exposed variant ${exposedVariantId} measured ${observedValue} against baseline ${baselineValue} on ${record.metric || "the target metric"}. This remains a reviewable comparison, not an automatic causal claim.`,
    limitations,
  }
}

export const gradeQueuedRetentionExperiment = (experiment: {
  id: string
  hypothesis: string
  metric: string
  status?: string
}): ExperimentExposureGrade =>
  gradeExperimentExposure({
    experimentId: experiment.id,
    hypothesis: experiment.hypothesis,
    metric: experiment.metric,
    assignedVariantId: experiment.id,
    exposedVariantId: experiment.status === "running" || experiment.status === "review"
      ? experiment.id
      : null,
    baselineValue: null,
    observedValue: null,
    sampleSize: null,
  })
