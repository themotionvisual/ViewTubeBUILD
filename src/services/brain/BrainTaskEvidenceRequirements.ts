import type { BrainTaskProfileId } from "./BrainTaskProfileRegistry"
import type { EvidenceOwner, EvidenceRecord } from "./EvidenceRecord"
import {
 evaluatePromptEvidenceReadiness,
 registerPromptEvidenceRequirement,
 type PromptEvidenceReadiness,
} from "./PromptEvidenceReadiness"

/**
 * Which evidence owners a task profile cannot be answered without. The readiness registry is
 * keyed by task profile id because the Brain selects one prompt family per task profile, and
 * every task profile absent from this table stays unconstrained on purpose: a creator with no
 * connected data must still get strategy, drafting and planning help. Widening this table
 * widens what the Brain refuses to answer, so it is a product decision, not tuning.
 */
export const TASK_EVIDENCE_REQUIREMENTS: Partial<Record<BrainTaskProfileId, readonly EvidenceOwner[]>> = {
 analytics: ["analytics-canon"],
 best_video_autopsy: ["analytics-canon"],
 seo: ["analytics-canon"],
 publishing: ["publishing"],
}

/**
 * Register the Brain's task-profile evidence requirements. Registration is first-wins and
 * identical re-registration is a no-op, so calling this on every turn is safe.
 */
export const registerTaskEvidenceRequirements = (): void => {
 for (const [taskProfileId, owners] of Object.entries(TASK_EVIDENCE_REQUIREMENTS)) {
  if (!owners?.length) continue
  registerPromptEvidenceRequirement({ promptId: taskProfileId, requiredOwners: owners })
 }
}

export const evaluateTaskEvidenceReadiness = (
 taskProfileId: BrainTaskProfileId,
 records: readonly EvidenceRecord[],
): PromptEvidenceReadiness => evaluatePromptEvidenceReadiness(taskProfileId, records)
