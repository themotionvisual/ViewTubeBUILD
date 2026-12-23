import type { VaultScratchpad } from "./vaultScratchpads"
import type { VaultChecklistItem } from "./vaultChecklists"

export type VaultScratchpadExportInput = {
 scratchpads: VaultScratchpad[]
 checklistItems: VaultChecklistItem[]
 exportedAt?: number
}

export const serializeVaultScratchpadExport = ({
 scratchpads,
 checklistItems,
 exportedAt = Date.now(),
}: VaultScratchpadExportInput): string => JSON.stringify({
 format: "viewtube-vault-notes",
 version: 1,
 exportedAt,
 scratchpads,
 checklistItems,
}, null, 2)
