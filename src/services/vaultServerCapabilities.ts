/**
 * Client probe for server-backed Vault capabilities (RH-CAP204).
 * The Adaptive Workbench must not advertise video processing, transcription
 * or vision tagging unless the API server reports them as available.
 */
export type VaultServerCapabilityState = { available: boolean; reason?: string; model?: string; maxBytes?: number; maxSeconds?: number; videoInput?: boolean }
export type VaultServerCapabilities = {
 checked: boolean
 videoProcessor: VaultServerCapabilityState
 transcription: VaultServerCapabilityState
 visionTags: VaultServerCapabilityState
}

const UNCHECKED_REASON = "Checking the Vault API server…"
const UNREACHABLE_REASON = "The Vault API server is unreachable or you are signed out, so server processing is unavailable."

export const UNCHECKED_VAULT_SERVER_CAPABILITIES: VaultServerCapabilities = {
 checked: false,
 videoProcessor: { available: false, reason: UNCHECKED_REASON },
 transcription: { available: false, reason: UNCHECKED_REASON },
 visionTags: { available: false, reason: UNCHECKED_REASON },
}

const normalizeState = (value: unknown, fallbackReason: string): VaultServerCapabilityState => {
 if (!value || typeof value !== "object") return { available: false, reason: fallbackReason }
 const record = value as Record<string, unknown>
 const available = record.available === true
 return {
  available,
  reason: available ? undefined : typeof record.reason === "string" && record.reason ? record.reason : fallbackReason,
  model: typeof record.model === "string" ? record.model : undefined,
  maxBytes: typeof record.maxBytes === "number" ? record.maxBytes : undefined,
  maxSeconds: typeof record.maxSeconds === "number" ? record.maxSeconds : undefined,
  videoInput: typeof record.videoInput === "boolean" ? record.videoInput : undefined,
 }
}

export const unreachableVaultServerCapabilities = (reason = UNREACHABLE_REASON): VaultServerCapabilities => ({
 checked: true,
 videoProcessor: { available: false, reason },
 transcription: { available: false, reason },
 visionTags: { available: false, reason },
})

export const fetchVaultServerCapabilities = async (fetchImpl: typeof fetch = fetch): Promise<VaultServerCapabilities> => {
 try {
  const response = await fetchImpl("/api/vault/capabilities", { credentials: "include", headers: { Accept: "application/json" } })
  if (response.status === 401) return unreachableVaultServerCapabilities("Sign in to use server-backed Vault processing.")
  if (!response.ok) return unreachableVaultServerCapabilities(`The Vault API server returned HTTP ${response.status}.`)
  const payload = await response.json().catch(() => null) as Record<string, unknown> | null
  if (!payload) return unreachableVaultServerCapabilities("The Vault API server returned an unreadable capability response.")
  return {
   checked: true,
   videoProcessor: normalizeState(payload.videoProcessor, "Video processing is not reported by the Vault API server."),
   transcription: normalizeState(payload.transcription, "Transcription is not reported by the Vault API server."),
   visionTags: normalizeState(payload.visionTags, "Tag suggestions are not reported by the Vault API server."),
  }
 } catch {
  return unreachableVaultServerCapabilities()
 }
}
