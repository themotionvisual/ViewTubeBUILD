import type { VaultAsset } from "../types"
import { createImportedVaultAsset } from "./vaultAdapter"
import { saveVaultMediaBinary } from "./vaultMediaBinaryStore"
import { resolveVaultMediaOperationPlan } from "./vaultMediaOperations"
import { loadVaultAssetSourceBlob } from "./vaultMediaSource"
import { createVaultOperation, transitionVaultOperation } from "./vaultOperationLedger"
import { createVaultTask, getVaultTask, updateVaultTask, type VaultTask } from "./vaultTaskCenter"
import { extractVaultVideoThumbnail } from "./vaultVideoThumbnail"
import {
 processVaultVideo,
 type VaultVideoOperation,
 type VaultVideoOperationConfig,
 type VaultVideoOperationResult,
} from "./vaultVideoWorkbench"

export const vaultVideoOperationType = (operation: VaultVideoOperation) =>
 operation === "trim" ? "video-trim"
  : operation === "proxy" ? "video-proxy"
   : operation === "extract-frame" ? "frame-extract"
    : operation === "extract-audio" ? "audio-extract"
     : "video-transcode"

export const vaultDerivativeExtension = (mimeType: string) =>
 mimeType === "image/jpeg" ? "jpg" : mimeType === "image/png" ? "png" : mimeType === "audio/mp4" ? "m4a" : mimeType === "video/webm" ? "webm" : "mp4"

const isProtected = (asset: Pick<VaultAsset, "metadata">) =>
 asset.metadata?.protected === true
 || (String(asset.metadata?.lifecycle || "").toUpperCase() === "GOLDEN" && asset.metadata?.protected !== false)

const createCompactImagePreview = async (blob: Blob): Promise<string | null> => {
 if (typeof createImageBitmap !== "function" || typeof document === "undefined") return null
 const bitmap = await createImageBitmap(blob)
 try {
  const scale = Math.min(1, 640 / bitmap.width)
  const canvas = document.createElement("canvas")
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  const context = canvas.getContext("2d")
  if (!context) return null
  context.fillStyle = "#ffffff"
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL("image/jpeg", 0.72)
 } finally {
  bitmap.close()
 }
}

export type VaultDerivativeSaveDeps = {
 fetchImpl?: typeof fetch
 saveBinary?: typeof saveVaultMediaBinary
 createPreview?: (blob: Blob, mimeType: string, name: string) => Promise<string | null>
}

/**
 * Persist a processed video result as a new CANDIDATE derivative asset with
 * lineage, an operation-ledger receipt, IndexedDB bytes and (when available)
 * authenticated server bytes. The source asset is never modified.
 */
export const saveVaultVideoDerivative = async (input: {
 asset: VaultAsset
 result: VaultVideoOperationResult
 operation: VaultVideoOperation
 parameters: Record<string, unknown>
 deps?: VaultDerivativeSaveDeps
}): Promise<{ asset: VaultAsset; serverBinaryId: string | null; operationId: string }> => {
 const { asset, result, operation, parameters } = input
 const fetchImpl = input.deps?.fetchImpl || fetch
 const saveBinary = input.deps?.saveBinary || saveVaultMediaBinary
 const createPreview = input.deps?.createPreview || (async (blob: Blob, mimeType: string, name: string) => (
  mimeType.startsWith("video/")
   ? extractVaultVideoThumbnail(new File([blob], name, { type: mimeType }))
   : mimeType.startsWith("image/") ? createCompactImagePreview(blob) : null
 ))
 const operationRecord = createVaultOperation({
  type: vaultVideoOperationType(operation),
  label: "Video derivative · " + asset.name,
  inputAssetIds: [asset.id],
  parameters,
 })
 transitionVaultOperation(operationRecord.id, "queued")
 transitionVaultOperation(operationRecord.id, "processing")
 try {
  const outputName = `${asset.name.replace(/\.[^.]+$/, "")}-${operation}.${vaultDerivativeExtension(result.mimeType)}`
  const binary = await saveBinary({ blob: result.blob, name: outputName, mimeType: result.mimeType, sourceAssetId: asset.id, operation, parameters })
  let serverBinaryId: string | null = null
  try {
   const form = new FormData()
   form.append("file", result.blob, outputName)
   form.append("name", outputName)
   form.append("sourceAssetId", asset.id)
   form.append("operation", operation)
   form.append("parameters", JSON.stringify(parameters))
   const response = await fetchImpl("/api/vault/media-binaries", { method: "POST", body: form, credentials: "include" })
   if (response.ok) {
    const payload = await response.json() as { asset?: { id?: string } }
    serverBinaryId = payload.asset?.id || null
   }
  } catch {
   // Local IndexedDB storage remains a supported fallback when server storage is unavailable.
  }
  const previewUrl = await createPreview(result.blob, result.mimeType, outputName).catch(() => null)
  const created = createImportedVaultAsset({
   name: outputName,
   kind: result.mimeType.startsWith("image/") ? "image" : result.mimeType.startsWith("audio/") ? "audio" : "video",
   projectId: asset.projectId,
   projectName: asset.projectName,
   toolId: "creator-vault-os",
   url: null,
   previewUrl,
   mimeType: result.mimeType,
   tags: [...new Set([...(asset.tags || []), "derivative", "processed", ...(operation === "proxy" ? ["proxy"] : [])])],
   metadata: {
    binaryStoreId: binary.id,
    serverBinaryId,
    derivativeOfAssetId: asset.id,
    sourceAssetId: asset.id,
    derivativeOperation: operation,
    operationId: operationRecord.id,
    operationReceipt: "Media derivative created from the original asset; source preserved.",
    operationParameters: parameters,
    byteSize: result.byteSize,
    lifecycle: "CANDIDATE",
    storage: serverBinaryId ? "server-persistent-disk+indexeddb-local" : "indexeddb-local",
    durableAcrossReloads: true,
   },
  })
  if (!created.id) throw new Error("Vault did not return an asset identity.")
  transitionVaultOperation(operationRecord.id, "completed", {
   outputAssetIds: [created.id],
   receipt: "Derivative " + created.id + " registered; original " + asset.id + " preserved.",
  })
  return { asset: created, serverBinaryId, operationId: operationRecord.id }
 } catch (caught) {
  transitionVaultOperation(operationRecord.id, "failed", {
   error: caught instanceof Error ? caught.message : "Could not store the media derivative.",
  })
  throw caught
 }
}

/**
 * RH-C051: background proxy derivative task. Runs the real server FFmpeg proxy
 * operation, stores the output as a lineage-linked derivative, and records a
 * retryable Task Center job. Protected/GOLDEN sources are processed read-only
 * (derivatives never overwrite the source) but the plan policy is respected.
 */
export const runVaultProxyDerivativeTask = async (input: {
 asset: VaultAsset
 taskId?: string | null
 quality?: VaultVideoOperationConfig["quality"]
 loadSource?: (asset: VaultAsset) => Promise<Blob>
 process?: typeof processVaultVideo
 save?: typeof saveVaultVideoDerivative
}): Promise<{ task: VaultTask; asset: VaultAsset | null }> => {
 const loadSource = input.loadSource || ((asset: VaultAsset) => loadVaultAssetSourceBlob(asset))
 const process = input.process || processVaultVideo
 const save = input.save || saveVaultVideoDerivative
 const quality = input.quality || "small"
 let task = input.taskId ? getVaultTask(input.taskId) : null
 if (!task) {
  task = createVaultTask({
   type: "proxy",
   label: `Proxy · ${input.asset.name}`,
   assetName: input.asset.name,
   targetAssetId: input.asset.id,
   detail: "Queued for proxy derivative generation.",
  })
 }
 const fail = (message: string) => {
  task = updateVaultTask(task!.id, { status: "failed", progress: 100, detail: message, error: message }) || task
  return { task: task!, asset: null }
 }
 if (input.asset.kind !== "video") return fail("Only video assets can generate a proxy derivative.")
 task = updateVaultTask(task.id, { status: "processing", progress: 20, detail: "Loading the source video." }) || task
 try {
  const source = await loadSource(input.asset)
  const plan = resolveVaultMediaOperationPlan({
   operation: "video-proxy",
   assets: [{ id: input.asset.id, kind: input.asset.kind, byteSize: source.size, protected: isProtected(input.asset) }],
  })
  if (!plan.allowed) return fail(plan.reason || "Proxy generation is not available for this asset.")
  task = updateVaultTask(task.id, { progress: 45, detail: "Generating a proxy with the Vault media processor." }) || task
  const mimeType = source.type.startsWith("video/") ? source.type : input.asset.mimeType?.startsWith("video/") ? input.asset.mimeType : "video/mp4"
  const result = await process(new File([source], input.asset.name, { type: mimeType }), { operation: "proxy", quality })
  task = updateVaultTask(task.id, { progress: 80, detail: "Saving the proxy derivative with source lineage." }) || task
  const saved = await save({ asset: input.asset, result, operation: "proxy", parameters: { operation: "proxy", quality } })
  task = updateVaultTask(task.id, {
   status: "completed",
   progress: 100,
   detail: saved.serverBinaryId
    ? `Proxy saved as ${saved.asset.name} (browser + server storage).`
    : `Proxy saved as ${saved.asset.name} (browser storage only).`,
   error: null,
   resultAssetId: saved.asset.id,
   resultAssetName: saved.asset.name,
  }) || task
  return { task, asset: saved.asset }
 } catch (error) {
  return fail(error instanceof Error ? error.message : "Proxy generation failed.")
 }
}
