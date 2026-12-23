import type { AlgorithmProjectContext } from "./AlgorithmIntelligenceOrchestrator"
import type { EvidenceRecord } from "./EvidenceRecord"

const clean = (value: unknown): string => {
 if (Array.isArray(value)) return value.map((item) => clean(item)).filter(Boolean).join(", ")
 if (typeof value === "number" || typeof value === "boolean") return String(value)
 return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : ""
}

const PROJECT_FIELDS: Array<{ field: string; label: string }> = [
 { field: "title", label: "Working title" },
 { field: "topic", label: "Topic" },
 { field: "format", label: "Format" },
 { field: "plannedPublishAt", label: "Planned publish date" },
 { field: "targetAudience", label: "Target audience" },
]

/**
 * Projects the active Project / ContentBuild plan fields into the shared evidence
 * contract. These records state what the project plan says, not measured
 * performance. Fails closed when the project cannot be proven to belong to the
 * active channel. No separate persistence is introduced.
 */
export const buildProjectEvidenceRecords = (
 project: AlgorithmProjectContext | null | undefined,
 channelId: string | null | undefined,
): EvidenceRecord[] => {
 const scope = String(channelId || "").trim()
 if (!project || !scope) return []
 const source = project as unknown as Record<string, unknown>
 if (clean(source.channelId) !== scope) return []
 const projectId = clean(source.projectId)
 if (!projectId) return []
 const contentBuildId = clean(source.contentBuildId) || null

 const records: EvidenceRecord[] = []
 for (const { field, label } of PROJECT_FIELDS) {
  const value = clean(source[field])
  if (!value) continue
  const id = `project-fact:${scope}:${projectId}:${field}`
  records.push({
   id,
   owner: "project",
   sourceRef: `project:${projectId}:${field}`,
   sourceSnapshotId: contentBuildId,
   channelId: scope,
   projectId,
   contentBuildId,
   metric: null,
   value,
   unit: null,
   freshness: "unknown",
   epistemicState: "USER_PROVIDED",
   confidence: 1,
   observedAt: null,
   limitations: [`Project plan field (${label}); planning state, not measured performance evidence.`],
   provenance: {
    evidenceIds: [id],
    sourceRoute: "projects",
    sourceVersion: "project-evidence-v1",
   },
  })
 }
 return records
}
