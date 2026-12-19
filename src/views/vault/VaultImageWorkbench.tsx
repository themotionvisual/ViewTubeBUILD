import React from "react"
import { Image as ImageIcon, RotateCcw } from "lucide-react"
import { StudioDoubleSplitSlider, StudioSideTextCounter, StudioSquareIconButton, StudioTextBox } from "../../studio-ui/primitives/StudioControls"
import { SubToolboxInnerActionButton } from "../../components/Toolbox"
import {
  SubToolboxSelect,
  SubToolboxStatePanel,
} from "../../components/subtoolbox/SubToolboxPrimitives"
import { createImportedVaultAsset } from "../../services/vaultAdapter"
import { createVaultOperation, transitionVaultOperation } from "../../services/vaultOperationLedger"
import { resolveVaultMediaOperationPlan } from "../../services/vaultMediaOperations"
import { computeVaultImagePalette } from "../../services/vaultImagePalette"
import {
  DEFAULT_VAULT_IMAGE_TRANSFORM,
  transformVaultImage,
  type VaultImageCrop,
  type VaultImageOutputFormat,
  type VaultImageTransform,
  type VaultImageTransformResult,
} from "../../services/vaultImageWorkbench"
import type { VaultAsset } from "../../types"

const MAX_INLINE_VAULT_DERIVATIVE_BYTES = 750 * 1024

const blobToDataUrl = (blob: Blob) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Could not read the derivative output."))
  reader.onerror = () => reject(new Error("Could not read the derivative output."))
  reader.readAsDataURL(blob)
})

const extensionFor = (mimeType: string) => mimeType === "image/jpeg" ? "jpg" : mimeType === "image/webp" ? "webp" : "png"

export interface VaultImageWorkbenchProps {
  asset: VaultAsset
  onDerivativeCreated?: () => void
  onOperationUpdated?: () => void
}

export const VaultImageWorkbench: React.FC<VaultImageWorkbenchProps> = ({ asset, onDerivativeCreated, onOperationUpdated }) => {
  const [transform, setTransform] = React.useState<VaultImageTransform>({ ...DEFAULT_VAULT_IMAGE_TRANSFORM })
  const [cropEnabled, setCropEnabled] = React.useState(false)
  const [crop, setCrop] = React.useState<VaultImageCrop>({ x: 0, y: 0, width: 1, height: 1 })
  const [sourceDimensions, setSourceDimensions] = React.useState({ width: 1, height: 1 })
  const [result, setResult] = React.useState<VaultImageTransformResult | null>(null)
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState("")
  const [message, setMessage] = React.useState("")
  const [savedDerivativeId, setSavedDerivativeId] = React.useState<string | null>(null)
  const [palette, setPalette] = React.useState<string[]>([])
  const [focalPoint, setFocalPoint] = React.useState({ x: 50, y: 50 })
  const [cropDragStart, setCropDragStart] = React.useState<{ x: number; y: number } | null>(null)

  React.useEffect(() => {
    let cancelled = false
    const loadDimensions = async () => {
      const sourceUrl = asset.url || asset.previewUrl
      if (!sourceUrl) {
        setError("This image has no readable source URL. Re-import the original image to edit it.")
        return
      }
      try {
        const response = await fetch(sourceUrl)
        if (!response.ok) throw new Error(`Image source returned HTTP ${response.status}.`)
        const blob = await response.blob()
        const bitmap = await createImageBitmap(blob)
        if (cancelled) {
          bitmap.close()
          return
        }
        const dimensions = { width: bitmap.width, height: bitmap.height }
        bitmap.close()
        setSourceDimensions(dimensions)
        setCrop({ x: 0, y: 0, ...dimensions })
        setTransform((current) => ({ ...current, crop: null }))
        setError("")
      } catch {
        if (!cancelled) setError("The source image cannot be read by this browser. Check its access/CORS permissions or import a local copy.")
      }
    }
    void loadDimensions()
    return () => {
      cancelled = true
    }
  }, [asset.id, asset.url, asset.previewUrl])

  React.useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  const invalidatePreview = () => {
    setResult(null)
    setSavedDerivativeId(null)
    setPreviewUrl((previous) => {
      if (previous) URL.revokeObjectURL(previous)
      return null
    })
  }

  const patchTransform = (patch: Partial<VaultImageTransform>) => {
    setTransform((current) => ({ ...current, ...patch }))
    invalidatePreview()
    setMessage("")
  }

  const apply = async () => {
    setBusy(true)
    setError("")
    setMessage("")
    try {
      const sourceUrl = asset.url || asset.previewUrl
      if (!sourceUrl) throw new Error("This image has no readable source URL.")
      const response = await fetch(sourceUrl)
      if (!response.ok) throw new Error(`Image source returned HTTP ${response.status}.`)
      const sourceBlob = await response.blob()
      const plan = resolveVaultMediaOperationPlan({
        operation: "image-transform",
        assets: [{
          id: asset.id,
          kind: asset.kind,
          byteSize: sourceBlob.size,
          protected: asset.metadata?.protected === true || (String(asset.metadata?.lifecycle || "").toUpperCase() === "GOLDEN" && asset.metadata?.protected !== false),
        }],
      })
      if (!plan.allowed) throw new Error(plan.reason || "Image transformation is not available for this asset.")
      const nextTransform = { ...transform, crop: cropEnabled ? crop : null }
      const transformed = await transformVaultImage(sourceBlob, nextTransform)
      setSavedDerivativeId(null)
      const nextUrl = URL.createObjectURL(transformed.blob)
      setPreviewUrl((previous) => {
        if (previous) URL.revokeObjectURL(previous)
        return nextUrl
      })
      setResult(transformed)
      setMessage("Preview generated from real image bytes. The source asset has not been changed.")
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The image transformation failed.")
    } finally {
      setBusy(false)
    }
  }

  const extractPalette = async () => {
    setBusy(true)
    setError("")
    try {
      const sourceUrl = asset.url || asset.previewUrl
      if (!sourceUrl) throw new Error("This image has no readable source URL.")
      const response = await fetch(sourceUrl)
      if (!response.ok) throw new Error("Image source returned HTTP " + response.status + ".")
      const blob = await response.blob()
      const file = new File([blob], asset.name, { type: blob.type || asset.mimeType || "image/png" })
      const colors = await computeVaultImagePalette(file, 5)
      if (!colors.length) throw new Error("Palette extraction returned no colors for this image.")
      setPalette(colors)
      setMessage("Palette extracted from the selected image pixels.")
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not extract the image palette.")
    } finally {
      setBusy(false)
    }
  }

  const reset = () => {
    setTransform({ ...DEFAULT_VAULT_IMAGE_TRANSFORM })
    setFocalPoint({ x: 50, y: 50 })
    setPalette([])
    setCropEnabled(false)
    setCrop({ x: 0, y: 0, ...sourceDimensions })
    setResult(null)
    setPreviewUrl((previous) => {
      if (previous) URL.revokeObjectURL(previous)
      return null
    })
    setError("")
    setMessage("Operation settings reset. The source asset remains unchanged.")
  }

  const download = () => {
    if (!result) return
    const url = URL.createObjectURL(result.blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = `${asset.name.replace(/\.[^.]+$/, "")}-derivative.${extensionFor(result.mimeType)}`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const saveToVault = async () => {
    if (!result) return
    const operationRecord = createVaultOperation({
      type: "image-transform",
      label: "Image derivative · " + asset.name,
      inputAssetIds: [asset.id],
      parameters: {
        crop: cropEnabled ? crop : null,
        rotation: transform.rotation,
        flipHorizontal: transform.flipHorizontal,
        flipVertical: transform.flipVertical,
        resizeWidth: transform.resizeWidth,
        resizeHeight: transform.resizeHeight,
        outputFormat: result.mimeType,
        quality: transform.quality,
        hue: transform.hue || 0,
      },
    })
    transitionVaultOperation(operationRecord.id, "queued")
    transitionVaultOperation(operationRecord.id, "processing")
    try {
      const dataUrl = await blobToDataUrl(result.blob)
      const outputName = `${asset.name.replace(/\.[^.]+$/, "")}-derivative.${extensionFor(result.mimeType)}`
      const created = createImportedVaultAsset({
        name: outputName,
        kind: "image",
        projectId: asset.projectId,
        projectName: asset.projectName,
        toolId: "creator-vault-os",
        url: dataUrl,
        previewUrl: dataUrl,
        mimeType: result.mimeType,
        tags: [...new Set([...(asset.tags || []), "derivative"])],
        metadata: {
          derivativeOfAssetId: asset.id,
          sourceAssetId: asset.id,
          derivativeOperation: "image-transform",
          operationId: operationRecord.id,
          operationReceipt: "Image derivative created from the original asset; source preserved.",
          transform: {
            crop: cropEnabled ? crop : null,
            rotation: transform.rotation,
            flipHorizontal: transform.flipHorizontal,
            flipVertical: transform.flipVertical,
            resizeWidth: transform.resizeWidth,
            resizeHeight: transform.resizeHeight,
            preserveAspectRatio: transform.preserveAspectRatio,
            outputFormat: result.mimeType,
            quality: transform.quality,
            brightness: transform.brightness || 0,
            contrast: transform.contrast || 0,
            saturation: transform.saturation || 0,
            hue: transform.hue || 0,
          },
          focalPoint,
          extractedPalette: palette,
          width: result.width,
          height: result.height,
          byteSize: result.byteSize,
          lifecycle: "CANDIDATE",
          sourceName: asset.name,
        },
      })
      if (!created.id) throw new Error("Vault did not return an asset identity.")
      transitionVaultOperation(operationRecord.id, "completed", {
        outputAssetIds: [created.id],
        receipt: "Derivative " + created.id + " registered; original " + asset.id + " preserved.",
      })
      setSavedDerivativeId(created.id)
      setMessage("Derivative registered in Vault with its source asset ID and transformation metadata.")
      onDerivativeCreated?.()
    } catch (caught) {
      transitionVaultOperation(operationRecord.id, "failed", {
        error: caught instanceof Error ? caught.message : "Could not register this derivative in Vault.",
      })
      onOperationUpdated?.()
      setError(caught instanceof Error ? caught.message : "Could not register this derivative in Vault.")
    }
  }

  if (asset.kind !== "image") {
    return <StudioTextBox size="standard" role="status" aria-live="polite">Select one image asset to use the Image Workbench.</StudioTextBox>
  }

  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-md border-2 border-current p-3" data-vault-image-workbench aria-label="Image Workbench">
      <header className="flex items-start gap-2">
        <ImageIcon aria-hidden="true" className="mt-0.5 shrink-0" />
        <div>
          <h3 className="text-sm font-black uppercase">Image Workbench</h3>
          <p className="text-xs font-bold opacity-65">Non-destructive crop, transform, resize, optimize, and derivative preview</p>
        </div>
      </header>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-black uppercase">Source: {asset.name}</span>
          <span className="text-xs font-bold opacity-65">{sourceDimensions.width} × {sourceDimensions.height}</span>
          <span className="text-xs font-bold opacity-65">{Math.ceil((asset.metadata?.byteSize as number || 0) / 1024)} KB source metadata</span>
        </div>

        <div className="flex min-w-0 flex-col gap-1" data-vault-image-hue-control>
          <label className="text-xs font-black uppercase" htmlFor="vault-image-hue">Hue</label>
          <StudioDoubleSplitSlider
            ariaLabel="Hue"
            value={transform.hue ?? 0}
            min={-100}
            max={100}
            step={1}
            onValueChange={(value) => patchTransform({ hue: value })}
          />
          <span className="text-[10px] font-bold uppercase opacity-60">−180° to +180°</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-black uppercase" htmlFor="vault-image-rotation">Rotate</label>
            <SubToolboxSelect id="vault-image-rotation" value={String(transform.rotation)} onChange={(event) => patchTransform({ rotation: Number(event.target.value) })}>
              <option value="0">0°</option><option value="90">90°</option><option value="180">180°</option><option value="270">270°</option>
            </SubToolboxSelect>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-black uppercase" htmlFor="vault-image-format">Output format</label>
            <SubToolboxSelect id="vault-image-format" value={transform.outputFormat} onChange={(event) => patchTransform({ outputFormat: event.target.value as VaultImageOutputFormat })}>
              <option value="image/png">PNG · lossless</option><option value="image/jpeg">JPEG · compressed</option><option value="image/webp">WebP · compact</option>
            </SubToolboxSelect>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-xs font-black uppercase">
            <input type="checkbox" checked={transform.flipHorizontal} onChange={(event) => patchTransform({ flipHorizontal: event.target.checked })} /> Flip horizontal
          </label>
          <label className="flex items-center gap-2 text-xs font-black uppercase">
            <input type="checkbox" checked={transform.flipVertical} onChange={(event) => patchTransform({ flipVertical: event.target.checked })} /> Flip vertical
          </label>
          <label className="flex items-center gap-2 text-xs font-black uppercase">
            <input type="checkbox" checked={transform.preserveAspectRatio} onChange={(event) => patchTransform({ preserveAspectRatio: event.target.checked })} /> Preserve aspect ratio
          </label>
          <label className="flex items-center gap-2 text-xs font-black uppercase">
            <input type="checkbox" checked={cropEnabled} onChange={(event) => { setCropEnabled(event.target.checked); invalidatePreview(); setMessage("") }} /> Enable pixel crop
          </label>
        </div>

        {cropEnabled ? (
          <>
          <div className="flex flex-col gap-1">
            <p className="text-xs font-black uppercase">Drag on the source image to set the crop area</p>
            <div
              className="relative w-full touch-none select-none overflow-hidden rounded border-2 border-current"
              style={{ aspectRatio: sourceDimensions.width + " / " + sourceDimensions.height }}
              onPointerDown={(event) => {
                const bounds = event.currentTarget.getBoundingClientRect()
                const x = Math.max(0, Math.min(sourceDimensions.width - 1, Math.round((event.clientX - bounds.left) / bounds.width * sourceDimensions.width)))
                const y = Math.max(0, Math.min(sourceDimensions.height - 1, Math.round((event.clientY - bounds.top) / bounds.height * sourceDimensions.height)))
                event.currentTarget.setPointerCapture(event.pointerId)
                setCropDragStart({ x, y })
                invalidatePreview()
                setCrop({ x, y, width: 1, height: 1 })
              }}
              onPointerMove={(event) => {
                if (!cropDragStart) return
                const bounds = event.currentTarget.getBoundingClientRect()
                const x = Math.max(0, Math.min(sourceDimensions.width, Math.round((event.clientX - bounds.left) / bounds.width * sourceDimensions.width)))
                const y = Math.max(0, Math.min(sourceDimensions.height, Math.round((event.clientY - bounds.top) / bounds.height * sourceDimensions.height)))
                invalidatePreview()
                setCrop({ x: Math.min(cropDragStart.x, x), y: Math.min(cropDragStart.y, y), width: Math.max(1, Math.abs(x - cropDragStart.x)), height: Math.max(1, Math.abs(y - cropDragStart.y)) })
              }}
              onPointerUp={() => setCropDragStart(null)}
              onPointerCancel={() => setCropDragStart(null)}
            >
              <img src={asset.previewUrl || asset.url || ""} alt="Source crop selection" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full object-fill" />
              <div className="pointer-events-none absolute border-2 border-dashed border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" style={{ left: (crop.x / sourceDimensions.width * 100) + "%", top: (crop.y / sourceDimensions.height * 100) + "%", width: (crop.width / sourceDimensions.width * 100) + "%", height: (crop.height / sourceDimensions.height * 100) + "%" }} />
            </div>
          </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(["x", "y", "width", "height"] as const).map((key) => (
              <label className="flex min-w-0 flex-col gap-1 text-xs font-black uppercase" key={key}>
                {key}
                <StudioSideTextCounter
                  ariaLabel={`Crop ${key}`}
                  value={crop[key]}
                  min={key === "width" || key === "height" ? 1 : 0}
                  max={key === "x" ? sourceDimensions.width - 1 : key === "y" ? sourceDimensions.height - 1 : 16384}
                  step={1}
                  inputMode="numeric"
                  onValueChange={(value) => { invalidatePreview(); setCrop((current) => ({ ...current, [key]: value.trim() === "" ? (key === "width" || key === "height" ? 1 : 0) : Number(value) })) }}
                />
              </label>
            ))}
          </div>
          </>
        ) : null}

        <div className="grid grid-cols-2 gap-2">
          <div className="flex min-w-0 flex-col gap-1 text-xs font-black uppercase">
            <label htmlFor="vault-image-resize-width">Resize width</label>
            <div className="flex min-w-0 items-stretch gap-1">
              <div className="min-w-0 flex-1">
                <StudioSideTextCounter id="vault-image-resize-width" ariaLabel="Resize width" value={transform.resizeWidth ?? ""} min={1} max={16384} step={1} inputMode="numeric" placeholder="Original" onValueChange={(value) => patchTransform({ resizeWidth: value.trim() ? Number(value) : null })} />
              </div>
              <StudioSquareIconButton label="Reset resize width to original" tooltip={`Original width: ${sourceDimensions.width}px`} icon={<RotateCcw aria-hidden="true" size={14} />} sizeVariant="compact" onClick={() => patchTransform({ resizeWidth: sourceDimensions.width })} />
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-1 text-xs font-black uppercase">
            <label htmlFor="vault-image-resize-height">Resize height</label>
            <div className="flex min-w-0 items-stretch gap-1">
              <div className="min-w-0 flex-1">
                <StudioSideTextCounter id="vault-image-resize-height" ariaLabel="Resize height" value={transform.resizeHeight ?? ""} min={1} max={16384} step={1} inputMode="numeric" placeholder="Original" onValueChange={(value) => patchTransform({ resizeHeight: value.trim() ? Number(value) : null })} />
              </div>
              <StudioSquareIconButton label="Reset resize height to original" tooltip={`Original height: ${sourceDimensions.height}px`} icon={<RotateCcw aria-hidden="true" size={14} />} sizeVariant="compact" onClick={() => patchTransform({ resizeHeight: sourceDimensions.height })} />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <label className="flex min-w-0 flex-col gap-1 text-xs font-black uppercase">
            Brightness (-100 to 100)
            <StudioSideTextCounter ariaLabel="Brightness" value={transform.brightness ?? 0} min={-100} max={100} step={1} inputMode="decimal" onValueChange={(value) => patchTransform({ brightness: value.trim() === "" ? 0 : Number(value) })} />
          </label>
          <label className="flex min-w-0 flex-col gap-1 text-xs font-black uppercase">
            Contrast (-100 to 100)
            <StudioSideTextCounter ariaLabel="Contrast" value={transform.contrast ?? 0} min={-100} max={100} step={1} inputMode="decimal" onValueChange={(value) => patchTransform({ contrast: value.trim() === "" ? 0 : Number(value) })} />
          </label>
          <label className="flex min-w-0 flex-col gap-1 text-xs font-black uppercase">
            Saturation (-100 to 100)
            <StudioSideTextCounter ariaLabel="Saturation" value={transform.saturation ?? 0} min={-100} max={100} step={1} inputMode="decimal" onValueChange={(value) => patchTransform({ saturation: value.trim() === "" ? 0 : Number(value) })} />
          </label>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <label className="flex min-w-0 flex-col gap-1 text-xs font-black uppercase">
            Focal point X (%)
            <StudioSideTextCounter ariaLabel="Focal point X" value={focalPoint.x} min={0} max={100} step={1} inputMode="decimal" onValueChange={(value) => { invalidatePreview(); setFocalPoint((current) => ({ ...current, x: Math.max(0, Math.min(100, value.trim() === "" ? 0 : Number(value))) })) }} />
          </label>
          <label className="flex min-w-0 flex-col gap-1 text-xs font-black uppercase">
            Focal point Y (%)
            <StudioSideTextCounter ariaLabel="Focal point Y" value={focalPoint.y} min={0} max={100} step={1} inputMode="decimal" onValueChange={(value) => { invalidatePreview(); setFocalPoint((current) => ({ ...current, y: Math.max(0, Math.min(100, value.trim() === "" ? 0 : Number(value))) })) }} />
          </label>
          <label className="flex min-w-0 flex-col gap-1 text-xs font-black uppercase">
            JPEG / WebP quality
            <StudioSideTextCounter ariaLabel="JPEG / WebP quality" value={transform.quality} min={0.1} max={1} step={0.05} inputMode="decimal" onValueChange={(value) => patchTransform({ quality: value.trim() === "" ? DEFAULT_VAULT_IMAGE_TRANSFORM.quality : Number(value) })} />
          </label>
          <div className="col-span-3 flex flex-wrap items-end gap-2">
            <SubToolboxInnerActionButton label="Thumbnail Preset" iconName="image" tone="orange" onClick={() => patchTransform({ resizeWidth: 1280, resizeHeight: 720, preserveAspectRatio: true })} disabled={busy} />
            <SubToolboxInnerActionButton label="Web Optimize" iconName="refresh" tone="green" onClick={() => patchTransform({ resizeWidth: 1920, resizeHeight: 1080, preserveAspectRatio: true, outputFormat: "image/webp", quality: 0.82 })} disabled={busy} />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <SubToolboxInnerActionButton label={busy ? "Processing…" : "Apply & Preview"} iconName="image" tone="cyan" onClick={() => void apply()} disabled={busy} />
          <SubToolboxInnerActionButton label="Extract Palette" iconName="palette" tone="purple" onClick={() => void extractPalette()} disabled={busy} />
          <SubToolboxInnerActionButton label="Reset" iconName="refresh" tone="yellow" onClick={reset} disabled={busy} />
        </div>
        {palette.length ? (
          <div className="flex flex-wrap items-center gap-2" aria-label="Extracted image palette">
            <span className="text-xs font-black uppercase">Palette</span>
            {palette.map((color) => (
              <div key={color} className="flex items-center gap-1 rounded border border-current p-1 text-xs font-black">
                <span aria-hidden="true" className="inline-block h-5 w-5 rounded-sm border border-black/20" style={{ backgroundColor: color }} />
                {color}
              </div>
            ))}
          </div>
        ) : null}

        {error ? <SubToolboxStatePanel level="l1" state="error" message={error} /> : null}
        {message ? <SubToolboxStatePanel level="l1" state="ready" message={message} /> : null}

        {result && previewUrl ? (
          <section className="flex min-w-0 flex-col gap-3 rounded-md border-2 border-current p-3" aria-label="Image transformation result">
            <div className="text-xs font-black uppercase">Result · {result.width} × {result.height} · {(result.byteSize / 1024).toFixed(1)} KB · {result.mimeType}</div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <figure className="min-w-0">
                <figcaption className="mb-1 text-xs font-black uppercase">Source</figcaption>
                <img src={asset.previewUrl || asset.url || ""} alt={`Source image: ${asset.name}`} className="max-h-72 w-full object-contain" />
              </figure>
              <figure className="min-w-0">
                <figcaption className="mb-1 text-xs font-black uppercase">Before / After</figcaption>
                <img src={previewUrl} alt={`Transformed preview of ${asset.name}`} className="max-h-72 w-full object-contain" />
              </figure>
            </div>
            <div className="flex flex-wrap gap-2">
              <SubToolboxInnerActionButton label="Download Output" iconName="download" tone="green" onClick={download} />
              {result.byteSize <= MAX_INLINE_VAULT_DERIVATIVE_BYTES ? (
                <SubToolboxInnerActionButton label={savedDerivativeId ? "Derivative Saved" : "Save Derivative to Vault"} iconName="database" tone="purple" onClick={() => void saveToVault()} disabled={Boolean(savedDerivativeId)} />
              ) : (
                <p className="text-xs font-bold">Output exceeds the safe inline Vault limit. Download it and import it through Import &amp; Tags to avoid exhausting local storage.</p>
              )}
            </div>
          </section>
        ) : null}
        <p className="text-xs font-bold opacity-60">The source is never overwritten. Larger outputs are downloaded instead of being embedded in browser storage. Smart crop suggestions are intentionally omitted until a real vision provider is configured.</p>
    </section>
  )
}

export default VaultImageWorkbench
