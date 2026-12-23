import type { BrainVaultSearchResult } from "./BrainVaultAdapter"
import type { EvidenceProducer } from "./EvidenceProducer"
import type { EvidenceRecord } from "./EvidenceRecord"

export const MAX_VAULT_EVIDENCE_RECORDS = 20
export const MAX_VAULT_NAME_LENGTH = 120

/**
 * Output of searchVaultForBrain plus an explicit statement that the Vault Brain control
 * allowed the read. The producer fails closed unless vaultAccessAllowed is exactly true.
 */
export interface VaultEvidenceInput {
 assets: BrainVaultSearchResult["assets"]
 vaultAccessAllowed: boolean
}

const clean = (value: unknown): string => (typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "")

const isoFrom = (milliseconds: unknown): string | null => {
 if (typeof milliseconds !== "number" || !Number.isFinite(milliseconds) || milliseconds <= 0) return null
 const date = new Date(milliseconds)
 return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

/**
 * Projects Vault asset metadata into the shared evidence contract. Vault assets carry a
 * project id but no channel id, so only assets whose project matches the requested project
 * are included, and the channel association is inherited from that project. Names are
 * clamped; tags, generation ids and file contents are not copied. No new storage.
 */
export const buildVaultEvidenceRecords = (
 input: VaultEvidenceInput | null | undefined,
 channelId: string | null | undefined,
 projectId: string | null | undefined,
 options: { maximumRecords?: number } = {},
): EvidenceRecord[] => {
 const channel = clean(channelId)
 const project = clean(projectId)
 if (!channel || !project || !input || input.vaultAccessAllowed !== true || !Array.isArray(input.assets)) return []
 const maximumRecords = options.maximumRecords ?? MAX_VAULT_EVIDENCE_RECORDS
 const ordered = [...input.assets]
  .filter((asset) => asset && clean(asset.id) && clean(asset.projectId) === project)
  .sort((left, right) => (right.updatedAt || 0) - (left.updatedAt || 0))

 const seen = new Set<string>()
 const records: EvidenceRecord[] = []
 for (const asset of ordered) {
  if (records.length >= maximumRecords) break
  const assetId = clean(asset.id)
  const name = clean(asset.name).slice(0, MAX_VAULT_NAME_LENGTH)
  const id = `vault-asset:${channel}:${project}:${assetId}`
  if (!name || seen.has(id)) continue
  seen.add(id)
  const kind = clean(asset.kind) || "asset"
  records.push({
   id,
   owner: "vault",
   sourceRef: `vault-asset:${assetId}`,
   sourceSnapshotId: null,
   channelId: channel,
   projectId: project,
   assetId,
   entityType: `vault-${kind}`,
   entityId: assetId,
   metric: "vault_asset",
   value: name,
   unit: null,
   freshness: "unknown",
   epistemicState: "OBSERVED",
   confidence: null,
   observedAt: null,
   updatedAt: isoFrom(asset.updatedAt),
   limitations: [
    "Vault asset metadata only; file contents are not evidence.",
    "Vault assets carry no channel id; the channel association comes from the project.",
    "An asset existing in the Vault is not evidence that it was used or how it performed.",
   ],
   provenance: {
    evidenceIds: [id],
    sourceRoute: "vault",
    sourceVersion: "vault-evidence-v1",
   },
  })
 }
 return records
}

/** Adapter registered in EvidenceProducerRegistry. Requires channel and project scope. */
export const vaultEvidenceProducer: EvidenceProducer<VaultEvidenceInput | null | undefined> = {
 owner: "vault",
 requiredScope: ["channelId", "projectId"],
 project: (input, scope) => buildVaultEvidenceRecords(input, scope.channelId, scope.projectId),
}
