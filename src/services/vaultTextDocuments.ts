import { createLocalVaultAsset, listVaultAssets, updateVaultAsset } from "./vaultAdapter"
import type { VaultAsset } from "../types"

export type VaultTextFormat = "plain" | "markdown" | "html"

const mimeForFormat = (format: VaultTextFormat) =>
  format === "markdown" ? "text/markdown" : format === "html" ? "text/html" : "text/plain"

export const createVaultTextDocument = (input: {
  name: string
  text: string
  format: VaultTextFormat
  projectId?: string | null
  projectName?: string | null
  groupId?: string | null
  tags?: string[]
}): VaultAsset =>
  createLocalVaultAsset({
    name: input.name.trim() || "Untitled Text Document",
    kind: "document",
    projectId: input.projectId || null,
    projectName: input.projectName || null,
    groupId: input.groupId ?? null,
    mimeType: mimeForFormat(input.format),
    tags: Array.from(new Set(["text", ...(input.tags || [])])),
    metadata: {
      textContent: input.text,
      textFormat: input.format,
      editor: "vault-text-editor",
    },
  })

export const saveVaultTextDocument = (
  assetId: string,
  input: {
    name: string
    text: string
    format: VaultTextFormat
  },
): VaultAsset | null => {
  const existing = listVaultAssets().find((asset) => asset.id === assetId)
  if (!existing || existing.kind !== "document") return null
  return updateVaultAsset(assetId, {
    name: input.name.trim() || "Untitled Text Document",
    mimeType: mimeForFormat(input.format),
    metadata: {
      ...(existing.metadata || {}),
      textContent: input.text,
      textFormat: input.format,
      editor: "vault-text-editor",
    },
  })
}

/** Read body for the editor: prefers HTML when format is html. */
export const getVaultTextDocumentBody = (asset: VaultAsset): { format: VaultTextFormat; text: string } => {
  const format = (String(asset.metadata?.textFormat || "plain") as VaultTextFormat)
  const text = String(asset.metadata?.textContent || "")
  if (format === "html" || format === "markdown" || format === "plain") {
    return { format, text }
  }
  return { format: "plain", text }
}
