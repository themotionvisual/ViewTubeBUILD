import type { AiBrainContext } from "../aiBrainContext"
import { buildCreatorAnswerEvidenceRecords } from "./CreatorAnswerEvidence"
import { isEvidenceRecord, type EvidenceOwner, type EvidenceRecord } from "./EvidenceRecord"

export type EvidenceProducerScopeKey = "channelId" | "projectId" | "contentBuildId" | "videoId"
export type EvidenceProducerScope = Partial<Record<EvidenceProducerScopeKey, string | null>>

/**
 * A producer projects an owner's existing data into EvidenceRecords.
 * It never stores, caches or invents data. Model output is never evidence.
 */
export interface EvidenceProducer<TInput> {
 readonly owner: EvidenceOwner
 readonly requiredScope: readonly EvidenceProducerScopeKey[]
 project(input: TInput, scope: EvidenceProducerScope): EvidenceRecord[]
}

const normalize = (value?: string | null): string => String(value ?? "").trim()

export const hasRequiredEvidenceScope = (
 producer: Pick<EvidenceProducer<unknown>, "requiredScope">,
 scope: EvidenceProducerScope,
): boolean => producer.requiredScope.every((key) => normalize(scope[key]).length > 0)

const matchesScope = (
 record: EvidenceRecord,
 producer: Pick<EvidenceProducer<unknown>, "requiredScope">,
 scope: EvidenceProducerScope,
): boolean => producer.requiredScope.every((key) => normalize(record[key]) === normalize(scope[key]))

/** Missing is never zero: a MISSING record must not carry a value. */
const violatesMissingNotZero = (record: EvidenceRecord): boolean =>
 record.epistemicState === "MISSING" && record.value !== null && record.value !== undefined

/**
 * Run a producer and fail closed. Returns [] when required scope is absent, and drops any
 * record that is malformed, owned by another owner, outside the requested scope, or that
 * reports a value while MISSING.
 */
export const runEvidenceProducer = <TInput>(
 producer: EvidenceProducer<TInput>,
 input: TInput,
 scope: EvidenceProducerScope,
): EvidenceRecord[] => {
 if (!hasRequiredEvidenceScope(producer, scope)) return []
 return producer.project(input, scope).filter((record) =>
  isEvidenceRecord(record)
  && record.owner === producer.owner
  && matchesScope(record, producer, scope)
  && !violatesMissingNotZero(record))
}

/** Adapter over the existing creator-answer projection. Behavior is unchanged. */
export const creatorConfirmedEvidenceProducer: EvidenceProducer<AiBrainContext> = {
 owner: "creator-confirmed",
 requiredScope: ["channelId"],
 project: (context, scope) => buildCreatorAnswerEvidenceRecords(context, scope.channelId),
}
