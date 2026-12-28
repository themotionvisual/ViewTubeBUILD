/**
 * Causal evidence grading.
 *
 * Separates correlation, temporal association, hypothesis, quasi-experimental
 * evidence, and validated causal evidence. When assumptions are unmet, the
 * grade stays a hypothesis with uncertainty rather than a causal claim.
 */

export const CAUSAL_GRADING_VERSION = "causal-grading-v1" as const

export type CausalStrength =
  | "correlation"
  | "temporal_association"
  | "hypothesis"
  | "quasi_experimental"
  | "causal_evidence"

export interface CausalGradingInput {
  hasComparableBaseline?: boolean | null
  hasExposureWindow?: boolean | null
  confoundersControlled?: boolean | null
  experimentLinked?: boolean | null
  temporalOrderKnown?: boolean | null
  observedAssociation?: boolean | null
  alternativeExplanations?: string[] | null
}

export interface CausalGrade {
  version: typeof CAUSAL_GRADING_VERSION
  strength: CausalStrength
  causalConclusion: string | null
  alternatives: string[]
  limitations: string[]
  uncertainty: "high" | "medium" | "low"
}

export const gradeCausalEvidence = (input: CausalGradingInput = {}): CausalGrade => {
  const alternatives = Array.isArray(input.alternativeExplanations)
    ? input.alternativeExplanations.map((item) => String(item).trim()).filter(Boolean)
    : []
  const limitations = [
    "Causal Intelligence grades explanation strength; it does not create a second analytics store.",
    "Missing baselines, exposure, or confounder control keep the result below a causal claim.",
  ]

  const comparable = input.hasComparableBaseline === true
  const exposure = input.hasExposureWindow === true
  const confoundersControlled = input.confoundersControlled === true
  const experimentLinked = input.experimentLinked === true
  const temporal = input.temporalOrderKnown === true
  const association = input.observedAssociation === true

  if (experimentLinked && comparable && exposure && confoundersControlled && association && alternatives.length === 0) {
    return {
      version: CAUSAL_GRADING_VERSION,
      strength: "causal_evidence",
      causalConclusion: "A linked experiment with comparable baseline, recorded exposure, and controlled confounders supports a bounded causal reading. Alternative explanations still need creator review.",
      alternatives,
      limitations,
      uncertainty: "medium",
    }
  }

  if (experimentLinked && comparable && exposure) {
    return {
      version: CAUSAL_GRADING_VERSION,
      strength: "quasi_experimental",
      causalConclusion: null,
      alternatives: alternatives.length ? alternatives : ["Uncontrolled confounders remain possible."],
      limitations: [
        ...limitations,
        "Experiment linkage is present, but confounder control or remaining alternatives block a causal conclusion.",
      ],
      uncertainty: "medium",
    }
  }

  if (temporal && association) {
    return {
      version: CAUSAL_GRADING_VERSION,
      strength: "temporal_association",
      causalConclusion: null,
      alternatives: alternatives.length ? alternatives : ["The later result may have another cause."],
      limitations: [
        ...limitations,
        "Temporal order plus association is not causal evidence.",
      ],
      uncertainty: "high",
    }
  }

  if (association) {
    return {
      version: CAUSAL_GRADING_VERSION,
      strength: "correlation",
      causalConclusion: null,
      alternatives: alternatives.length ? alternatives : ["The association may be coincidental or jointly caused."],
      limitations: [
        ...limitations,
        "Correlation is not a causal finding.",
      ],
      uncertainty: "high",
    }
  }

  return {
    version: CAUSAL_GRADING_VERSION,
    strength: "hypothesis",
    causalConclusion: null,
    alternatives: alternatives.length ? alternatives : ["Evidence is insufficient to rank explanations."],
    limitations: [
      ...limitations,
      "No comparable association was supplied, so only a hypothesis remains.",
    ],
    uncertainty: "high",
  }
}
