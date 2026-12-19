import registryData from "./evidenceSourceRegistry.data.json"

/**
 * Machine-readable evidence source registry (Evidence System Unification,
 * Phase 1). The markdown registry (docs/brain/EVIDENCE_SOURCES_REGISTRY*) is
 * generated FROM this data — the registry below is the authority.
 *
 * Invariants enforced by validateEvidenceSourceRegistry + the CI test:
 * - unique source ids;
 * - every anchor path exists in the repository (CI check, node fs);
 * - live producers declare consumers; derived producers declare derivedFrom;
 * - epistemic states belong to the canonical ten-state vocabulary.
 */

export type EvidenceSourceKind =
  | "producer"
  | "declared-producer"
  | "derived-producer"
  | "quality-layer"
  | "derived-layer"
  | "provenance-layer"
  | "integrity-layer"

export type CanonicalEpistemicState =
  | "KNOWN" | "OBSERVED" | "CALCULATED" | "USER_PROVIDED" | "INFERRED"
  | "HYPOTHESIS" | "ESTIMATE" | "STALE" | "MISSING" | "CONFLICTING"

export interface EvidenceSourceRegistration {
  id: string
  title: string
  owner: string | null
  kind: EvidenceSourceKind
  status: "live" | "declared"
  derivedFrom?: string[]
  epistemicStates: CanonicalEpistemicState[]
  anchors: string[]
  consumers: string[]
  notes: string
}

export const CANONICAL_EPISTEMIC_STATES: readonly CanonicalEpistemicState[] = [
  "KNOWN", "OBSERVED", "CALCULATED", "USER_PROVIDED", "INFERRED",
  "HYPOTHESIS", "ESTIMATE", "STALE", "MISSING", "CONFLICTING",
] as const

export const EVIDENCE_SOURCE_REGISTRY_VERSION = String(
  (registryData as { registryVersion: string }).registryVersion,
)

export const EVIDENCE_SOURCE_REGISTRY: readonly EvidenceSourceRegistration[] =
  (registryData as { sources: EvidenceSourceRegistration[] }).sources

export const getEvidenceSource = (id: string): EvidenceSourceRegistration | null =>
  EVIDENCE_SOURCE_REGISTRY.find(source => source.id === id) || null

export type EvidenceRegistryValidation =
  | { ok: true; sourceCount: number }
  | { ok: false; errors: string[] }

/** Pure invariant validation shared by the test suite and the doc generator. */
export const validateEvidenceSourceRegistry = (
  sources: readonly EvidenceSourceRegistration[] = EVIDENCE_SOURCE_REGISTRY,
): EvidenceRegistryValidation => {
  const errors: string[] = []
  const seen = new Set<string>()
  const ids = new Set(sources.map(source => source.id))

  for (const source of sources) {
    if (seen.has(source.id)) errors.push(`duplicate source id: ${source.id}`)
    seen.add(source.id)
    if (!source.title?.trim()) errors.push(`${source.id}: missing title`)
    if (!source.anchors?.length) errors.push(`${source.id}: no code anchors`)
    for (const state of source.epistemicStates || []) {
      if (!CANONICAL_EPISTEMIC_STATES.includes(state)) {
        errors.push(`${source.id}: non-canonical epistemic state ${state}`)
      }
    }
    if (source.status === "live" && !source.consumers?.length) {
      errors.push(`${source.id}: live source must declare at least one consumer`)
    }
    if (source.kind === "derived-producer") {
      for (const parentId of source.derivedFrom || []) {
        if (!ids.has(parentId)) {
          errors.push(`${source.id}: derivedFrom references unknown source ${parentId}`)
        }
      }
      if (!source.derivedFrom?.length) {
        errors.push(`${source.id}: derived producer must declare derivedFrom lineage`)
      }
    }
  }
  return errors.length ? { ok: false, errors } : { ok: true, sourceCount: sources.length }
}
