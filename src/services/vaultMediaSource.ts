import type { VaultAsset } from "../types"
import { getVaultMediaBinary } from "./vaultMediaBinaryStore"

/**
 * Resolve the readable binary for a Vault asset, in order of durability:
 * browser IndexedDB derivative -> authenticated server binary -> asset URL.
 * Shared by the Video Workbench, local-file transcription and tag suggestions.
 */
export const loadVaultAssetSourceBlob = async (
 asset: Pick<VaultAsset, "metadata" | "url" | "previewUrl">,
 fetchImpl: typeof fetch = fetch,
): Promise<Blob> => {
 const binaryStoreId = typeof asset.metadata?.binaryStoreId === "string" ? asset.metadata.binaryStoreId : ""
 if (binaryStoreId) {
  const record = await getVaultMediaBinary(binaryStoreId).catch(() => null)
  if (record?.blob) return record.blob
 }
 const serverBinaryId = typeof asset.metadata?.serverBinaryId === "string" ? asset.metadata.serverBinaryId : ""
 if (serverBinaryId) {
  const response = await fetchImpl(`/api/vault/media-binaries/${encodeURIComponent(serverBinaryId)}`, { credentials: "include" })
  if (response.ok) return response.blob()
 }
 if (binaryStoreId || serverBinaryId) {
  throw new Error("The stored derivative binary is unavailable. Check this browser's local storage or the configured Vault media storage service.")
 }
 const sourceUrl = asset.url || asset.previewUrl
 if (!sourceUrl) throw new Error("This asset has no readable source file. Re-import the original file.")
 const response = await fetchImpl(sourceUrl)
 if (!response.ok) throw new Error(`Asset source returned HTTP ${response.status}.`)
 return response.blob()
}
