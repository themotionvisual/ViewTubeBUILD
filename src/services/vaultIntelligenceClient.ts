import type { VaultAsset } from "../types"
import { loadVaultAssetSourceBlob } from "./vaultMediaSource"

export type VaultLocalTranscript = { status: "available" | "empty"; text: string; languageCode: string | null; source: string; model?: string }
export type VaultTagSuggestionResponse = { tags: string[]; description: string; source: string; model?: string }

const readError = async (response: Response, fallback: string) => {
 const payload = await response.json().catch(() => null) as { message?: string; error?: string } | null
 return payload?.message || payload?.error || `${fallback} (HTTP ${response.status}).`
}

const postAssetFile = async (endpoint: string, asset: VaultAsset, fetchImpl: typeof fetch, fallback: string) => {
 const blob = await loadVaultAssetSourceBlob(asset, fetchImpl)
 const form = new FormData()
 const mimeType = blob.type || asset.mimeType || "application/octet-stream"
 form.append("file", new File([blob], asset.name || "vault-asset", { type: mimeType }))
 const response = await fetchImpl(endpoint, { method: "POST", body: form, credentials: "include" })
 if (!response.ok) throw new Error(await readError(response, fallback))
 return response.json()
}

/** RH-C050: transcribe a local Vault audio/video file through the authenticated API server. */
export const requestVaultLocalTranscript = async (asset: VaultAsset, fetchImpl: typeof fetch = fetch): Promise<VaultLocalTranscript> => {
 const payload = await postAssetFile("/api/vault/transcribe", asset, fetchImpl, "Transcription failed") as Partial<VaultLocalTranscript>
 return {
  status: payload.status === "available" ? "available" : "empty",
  text: typeof payload.text === "string" ? payload.text : "",
  languageCode: typeof payload.languageCode === "string" ? payload.languageCode : null,
  source: typeof payload.source === "string" ? payload.source : "vault-local-file-stt",
  model: typeof payload.model === "string" ? payload.model : undefined,
 }
}

/** RH-C049: ask the server for tag proposals. The result is never applied automatically. */
export const requestVaultTagSuggestions = async (asset: VaultAsset, fetchImpl: typeof fetch = fetch): Promise<VaultTagSuggestionResponse> => {
 const payload = await postAssetFile("/api/vault/suggest-tags", asset, fetchImpl, "Tag suggestion failed") as Partial<VaultTagSuggestionResponse>
 return {
  tags: Array.isArray(payload.tags) ? payload.tags.filter((tag): tag is string => typeof tag === "string") : [],
  description: typeof payload.description === "string" ? payload.description : "",
  source: typeof payload.source === "string" ? payload.source : "vault-vision-suggestions",
  model: typeof payload.model === "string" ? payload.model : undefined,
 }
}
