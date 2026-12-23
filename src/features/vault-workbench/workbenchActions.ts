import type { VaultMediaCapability, VaultMediaCapabilityId } from "./capabilities"

export type VaultWorkbenchActionHandlers = Partial<Record<VaultMediaCapabilityId, () => void>>

export const VAULT_WORKBENCH_UNWIRED_REASON = "No Vault handler is wired for this capability yet."

export const resolveVaultWorkbenchActionState = (
  capability: VaultMediaCapability,
  actions: VaultWorkbenchActionHandlers = {},
): { executable: boolean; reason?: string } => {
  if (!capability.available) return { executable: false, reason: capability.reason || "Unavailable for this selection." }
  if (typeof actions[capability.id] !== "function") return { executable: false, reason: VAULT_WORKBENCH_UNWIRED_REASON }
  return { executable: true }
}
