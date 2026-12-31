import { checkRequiredEvidenceOwners } from "./EvidenceProducerRegistry"
import type { EvidenceOwner, EvidenceRecord } from "./EvidenceRecord"

/**
 * Declares which evidence owners a registered prompt cannot be answered without.
 * This is metadata about a prompt id; it stores no prompt text and no evidence. The prompt
 * itself stays in src/services/ai/promptRegistry.ts.
 */
export interface PromptEvidenceRequirement {
 promptId: string
 requiredOwners: readonly EvidenceOwner[]
}

const requirements = new Map<string, PromptEvidenceRequirement>()

const sameOwners = (left: readonly EvidenceOwner[], right: readonly EvidenceOwner[]): boolean =>
 left.length === right.length && left.every((owner) => right.includes(owner))

/**
 * Registration is first-wins: an identical re-registration (same owners in any order) is a
 * no-op, so the stored owner order stays the order of the first registration. A different
 * owner set for the same prompt id is an error.
 */
export const registerPromptEvidenceRequirement = (requirement: PromptEvidenceRequirement): void => {
 const promptId = requirement.promptId.trim()
 if (!promptId) throw new Error("A prompt evidence requirement needs a prompt id.")
 const requiredOwners = Array.from(new Set(requirement.requiredOwners))
 const existing = requirements.get(promptId)
 if (existing) {
  if (!sameOwners(existing.requiredOwners, requiredOwners)) {
   throw new Error(`Prompt ${promptId} already declares different required evidence owners.`)
  }
  return
 }
 requirements.set(promptId, { promptId, requiredOwners })
}

export const getPromptEvidenceRequirement = (promptId: string): PromptEvidenceRequirement | null =>
 requirements.get(promptId) ?? null

export const resetPromptEvidenceRequirementsForTests = (): void => requirements.clear()

export type PromptEvidenceReadinessStatus = "unconstrained" | "ready" | "degraded" | "blocked"

export interface PromptEvidenceReadiness {
 promptId: string
 status: PromptEvidenceReadinessStatus
 missing: EvidenceOwner[]
 degraded: EvidenceOwner[]
}

/**
 * Fails closed: a prompt with a declared requirement is blocked when a required owner has no
 * usable record. A prompt with no declared requirement is reported as unconstrained rather
 * than ready, so callers can tell the difference.
 */
export const evaluatePromptEvidenceReadiness = (
 promptId: string,
 records: readonly EvidenceRecord[],
): PromptEvidenceReadiness => {
 const requirement = requirements.get(promptId)
 if (!requirement) return { promptId, status: "unconstrained", missing: [], degraded: [] }
 const check = checkRequiredEvidenceOwners(records, requirement.requiredOwners)
 const status: PromptEvidenceReadinessStatus = check.missing.length ? "blocked" : check.degraded.length ? "degraded" : "ready"
 return { promptId, status, missing: check.missing, degraded: check.degraded }
}

const OWNER_NEXT_STEP: Record<EvidenceOwner, string> = {
 "analytics-canon": "sync channel analytics",
 "creator-confirmed": "complete the channel context questions",
 "project": "select or create a project",
 "outcomes": "record outcomes for published videos",
 "publishing": "publish or approve a package",
 "vault": "add assets to the Vault",
 "experiment": "recorded experiment tracking is not yet implemented",
 "comments": "comment ingestion is not yet connected; the access toggle alone does not load comments",
 "transcript": "transcript acquisition and storage are not yet connected",
 "research": "add research sources",
 "youtube-read": "refresh the imported channel, video and playlist catalog",
}

/** Plain-language gap statement the Brain can show instead of answering from absent evidence. */
export const describeEvidenceGap = (readiness: PromptEvidenceReadiness): string | null => {
 const steps = (owners: EvidenceOwner[]): string => owners.map((owner) => `${owner} (${OWNER_NEXT_STEP[owner]})`).join("; ")
 if (readiness.status === "blocked") return `This prompt needs evidence that is not available yet: ${steps(readiness.missing)}.`
 if (readiness.status === "degraded") return `Some evidence for this prompt is stale: ${steps(readiness.degraded)}.`
 return null
}

export interface PromptTurnProvenance {
 promptId: string
 promptVersion: number
 evidenceRecordIds: string[]
 omittedEvidenceRecordIds: string[]
 missingOwners: EvidenceOwner[]
 degradedOwners: EvidenceOwner[]
}

/**
 * Per-turn record tying a prompt version to the evidence the model actually saw. Pass the
 * records that survived prompt rendering (getEvidenceRecordsActuallyRendered) as rendered.
 */
export const buildPromptTurnProvenance = (input: {
 prompt: { id: string; version: number }
 supplied: readonly EvidenceRecord[]
 rendered: readonly EvidenceRecord[]
}): PromptTurnProvenance => {
 const readiness = evaluatePromptEvidenceReadiness(input.prompt.id, input.rendered)
 const renderedIds = new Set(input.rendered.map((record) => record.id))
 return {
  promptId: input.prompt.id,
  promptVersion: input.prompt.version,
  evidenceRecordIds: input.rendered.map((record) => record.id),
  omittedEvidenceRecordIds: input.supplied.filter((record) => !renderedIds.has(record.id)).map((record) => record.id),
  missingOwners: readiness.missing,
  degradedOwners: readiness.degraded,
 }
}
