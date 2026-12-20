import React from "react"
import { RotateCcw } from "lucide-react"
import {
  StudioCheckbox,
  StudioDoubleSideTextCounter,
  StudioNumberInput,
  StudioSegmentedButton,
  StudioSlider,
  StudioSideTextCounter,
  StudioDoubleSideToggle,
  StudioSquareIconButton,
  StudioTextBox,
  StudioWordToggle,
} from "../../studio-ui"
import { SubToolboxInnerActionButton } from "../../components/Toolbox"
import { SubToolboxStatePanel } from "../../components/subtoolbox/SubToolboxPrimitives"
import { createImportedVaultAsset } from "../../services/vaultAdapter"
import { createVaultOperation, transitionVaultOperation } from "../../services/vaultOperationLedger"
import { resolveVaultMediaOperationPlan } from "../../services/vaultMediaOperations"
import { computeVaultImagePalette } from "../../services/vaultImagePalette"
import {
  DEFAULT_VAULT_IMAGE_TRANSFORM,
  VAULT_IMAGE_ADJUSTMENT_KEYS,
  createVaultImagePreviewProxy,
  mapVaultImageRectFromView,
  mapVaultImageRectToView,
  normalizeVaultImageCrop,
  renderVaultImagePreview,
  resolveVaultImageOutputDimensions,
  transformVaultImage,
  vaultImageAdjustmentsOf,
  vaultImageViewSize,
  type VaultImageAdjustmentKey,
  type VaultImageCrop,
  type VaultImageOutputFormat,
  type VaultImagePreviewProxy,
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

const ADJUSTMENT_CONTROLS: ReadonlyArray<{ key: VaultImageAdjustmentKey; label: string; hint: string }> = [
  { key: "brightness", label: "Brightness", hint: "dark ↔ light" },
  { key: "contrast", label: "Contrast", hint: "flat ↔ punchy" },
  { key: "saturation", label: "Saturation", hint: "grey ↔ vivid" },
  { key: "hue", label: "Hue", hint: "−180° ↔ +180°" },
  { key: "warmth", label: "Warmth / Temp", hint: "cool ↔ warm" },
  { key: "tint", label: "Tint", hint: "green ↔ magenta" },
  { key: "sharpness", label: "Sharpness", hint: "soft ↔ sharp" },
  { key: "noise", label: "Noise", hint: "reduce ↔ add grain" },
]

const ROTATION_OPTIONS = ["0°", "90°", "180°", "270°"] as const

const FORMAT_OPTIONS: Array<{ value: VaultImageOutputFormat; label: string }> = [
  { value: "image/png", label: "PNG" },
  { value: "image/jpeg", label: "JPEG" },
  { value: "image/webp", label: "WEBP" },
]

const parseCount = (value: string): number | null => {
  if (value.trim() === "") return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

const FieldLabel: React.FC<{ children: React.ReactNode; hint?: string; htmlFor?: string }> = ({ children, hint, htmlFor }) => (
  <div className="flex items-baseline justify-between gap-2">
    <label htmlFor={htmlFor} className="text-xs font-black uppercase">{children}</label>
    {hint ? <span className="truncate text-[10px] font-bold uppercase opacity-55">{hint}</span> : null}
  </div>
)

const CheckRow: React.FC<{ checked: boolean; label: string; onChange: (checked: boolean) => void }> = ({ checked, label, onChange }) => (
  <label className="flex min-w-0 items-center gap-2 text-xs font-black uppercase">
    <StudioCheckbox sizeVariant="compact" checked={checked} aria-label={label} onClick={() => onChange(!checked)} />
    <span className="min-w-0 truncate">{label}</span>
  </label>
)

export const VaultImageWorkbench: React.FC<VaultImageWorkbenchProps> = ({ asset, onDerivativeCreated, onOperationUpdated }) => {
  const [transform, setTransform] = React.useState<VaultImageTransform>({ ...DEFAULT_VAULT_IMAGE_TRANSFORM })
  const [cropEnabled, setCropEnabled] = React.useState(false)
  const [crop, setCrop] = React.useState<VaultImageCrop>({ x: 0, y: 0, width: 1, height: 1 })
  const [sourceDimensions, setSourceDimensions] = React.useState({ width: 1, height: 1 })
  const [result, setResult] = React.useState<VaultImageTransformResult | null>(null)
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState("")
  const [message, setMessage] = React.useState("")
  const [savedDerivativeId, setSavedDerivativeId] = React.useState<string | null>(null)
  const [palette, setPalette] = React.useState<string[]>([])
  const [focalPoint, setFocalPoint] = React.useState({ x: 50, y: 50 })
  const [showOriginal, setShowOriginal] = React.useState(false)
  const [selectedAdjustment, setSelectedAdjustment] = React.useState<VaultImageAdjustmentKey>("brightness")
  const [proxyVersion, setProxyVersion] = React.useState(0)
  const [previewStatus, setPreviewStatus] = React.useState<"loading" | "ready" | "failed">("loading")
  const [viewSize, setViewSize] = React.useState({ width: 1, height: 1 })
  const [canvasSize, setCanvasSize] = React.useState({ width: 1, height: 1 })
  const proxyRef = React.useRef<VaultImagePreviewProxy | null>(null)
  const previewCanvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const stageRef = React.useRef<HTMLDivElement | null>(null)
  const dragRef = React.useRef<
    | { mode: "draw"; origin: { x: number; y: number } }
    | { mode: "move"; offset: { x: number; y: number }; size: { width: number; height: number } }
    | null
  >(null)

  React.useEffect(() => {
    let cancelled = false
    proxyRef.current = null
    setPreviewStatus("loading")
    const load = async () => {
      const sourceUrl = asset.url || asset.previewUrl
      if (!sourceUrl) {
        setError("This image has no readable source URL. Re-import the original image to edit it.")
        setPreviewStatus("failed")
        return
      }
      try {
        const response = await fetch(sourceUrl)
        if (!response.ok) throw new Error(`Image source returned HTTP ${response.status}.`)
        const proxy = await createVaultImagePreviewProxy(await response.blob())
        if (cancelled) return
        proxyRef.current = proxy
        const dimensions = { width: proxy.sourceWidth, height: proxy.sourceHeight }
        setSourceDimensions(dimensions)
        setViewSize(dimensions)
        setCrop({ x: 0, y: 0, ...dimensions })
        setTransform((current) => ({ ...current, crop: null }))
        setError("")
        setPreviewStatus("ready")
        setProxyVersion((value) => value + 1)
      } catch {
        if (cancelled) return
        setError("The source image cannot be read by this browser. Check its access/CORS permissions or import a local copy.")
        setPreviewStatus("failed")
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [asset.id, asset.url, asset.previewUrl])

  // Live preview: re-render whenever an edit, the crop mode or Show Original changes.
  React.useEffect(() => {
    const proxy = proxyRef.current
    const canvas = previewCanvasRef.current
    if (!proxy || !canvas || previewStatus !== "ready") return
    const frame = window.requestAnimationFrame(() => {
      try {
        const view = renderVaultImagePreview(canvas, proxy, transform, { original: showOriginal, applyResize: !cropEnabled })
        setViewSize((current) => current.width === view.width && current.height === view.height ? current : view)
        const drawn = { width: canvas.width, height: canvas.height }
        setCanvasSize((current) => current.width === drawn.width && current.height === drawn.height ? current : drawn)
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "The live preview could not be drawn.")
      }
    })
    return () => window.cancelAnimationFrame(frame)
  }, [proxyVersion, previewStatus, transform, cropEnabled, showOriginal])

  const invalidateResult = () => {
    setResult(null)
    setSavedDerivativeId(null)
  }

  const patchTransform = (patch: Partial<VaultImageTransform>) => {
    setTransform((current) => ({ ...current, ...patch }))
    invalidateResult()
    setMessage("")
  }

  const updateCrop = (next: VaultImageCrop) => {
    setCrop(normalizeVaultImageCrop(next, sourceDimensions.width, sourceDimensions.height))
    invalidateResult()
    setMessage("")
  }

  const orientation = {
    rotation: transform.rotation,
    flipHorizontal: transform.flipHorizontal,
    flipVertical: transform.flipVertical,
  }
  const cropOnView = mapVaultImageRectToView(crop, sourceDimensions.width, sourceDimensions.height, orientation)
  const basis = cropEnabled ? crop : sourceDimensions
  const turned = vaultImageViewSize(basis.width, basis.height, transform.rotation)
  const outputDimensions = resolveVaultImageOutputDimensions(turned.width, turned.height, transform)
  const resizePercent = transform.resizeWidth !== null
    ? Math.round((transform.resizeWidth / Math.max(1, turned.width)) * 100)
    : transform.resizeHeight !== null
      ? Math.round((transform.resizeHeight / Math.max(1, turned.height)) * 100)
      : 100
  const cropIsPartial = crop.x > 0 || crop.y > 0 || crop.width < sourceDimensions.width || crop.height < sourceDimensions.height

  const pointerToView = (event: React.PointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    return {
      x: Math.max(0, Math.min(viewSize.width, (event.clientX - bounds.left) / Math.max(1, bounds.width) * viewSize.width)),
      y: Math.max(0, Math.min(viewSize.height, (event.clientY - bounds.top) / Math.max(1, bounds.height) * viewSize.height)),
    }
  }

  const commitViewRect = (rect: VaultImageCrop) => {
    updateCrop(mapVaultImageRectFromView(rect, sourceDimensions.width, sourceDimensions.height, orientation))
  }

  const onStagePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!cropEnabled || showOriginal || previewStatus !== "ready") return
    const point = pointerToView(event)
    const inside = cropIsPartial
      && point.x >= cropOnView.x && point.x <= cropOnView.x + cropOnView.width
      && point.y >= cropOnView.y && point.y <= cropOnView.y + cropOnView.height
    event.currentTarget.setPointerCapture(event.pointerId)
    if (inside) {
      dragRef.current = { mode: "move", offset: { x: point.x - cropOnView.x, y: point.y - cropOnView.y }, size: { width: cropOnView.width, height: cropOnView.height } }
    } else {
      dragRef.current = { mode: "draw", origin: point }
      commitViewRect({ x: point.x, y: point.y, width: 1, height: 1 })
    }
  }

  const onStagePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag) return
    const point = pointerToView(event)
    if (drag.mode === "draw") {
      commitViewRect({
        x: Math.min(drag.origin.x, point.x),
        y: Math.min(drag.origin.y, point.y),
        width: Math.max(1, Math.abs(point.x - drag.origin.x)),
        height: Math.max(1, Math.abs(point.y - drag.origin.y)),
      })
    } else {
      commitViewRect({
        x: Math.max(0, Math.min(viewSize.width - drag.size.width, point.x - drag.offset.x)),
        y: Math.max(0, Math.min(viewSize.height - drag.size.height, point.y - drag.offset.y)),
        width: drag.size.width,
        height: drag.size.height,
      })
    }
  }

  const endStageDrag = () => { dragRef.current = null }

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
      const transformed = await transformVaultImage(sourceBlob, { ...transform, crop: cropEnabled ? crop : null })
      setSavedDerivativeId(null)
      setResult(transformed)
      setMessage("Output rendered from real image bytes. The source asset has not been changed.")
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
    setShowOriginal(false)
    setCrop({ x: 0, y: 0, ...sourceDimensions })
    setResult(null)
    setSavedDerivativeId(null)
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
    const adjustments = vaultImageAdjustmentsOf(transform)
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
        ...adjustments,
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
            ...adjustments,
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

  const adjustments = vaultImageAdjustmentsOf(transform)
  const activeAdjustment = ADJUSTMENT_CONTROLS.find((control) => control.key === selectedAdjustment) ?? ADJUSTMENT_CONTROLS[0]
  const activeAdjustmentValue = adjustments[selectedAdjustment]
  const updateActiveAdjustment = (value: number) => patchTransform({ [selectedAdjustment]: Math.max(-100, Math.min(100, value)) })
  const stageAspect = canvasSize.width / Math.max(1, canvasSize.height)
  const editedCount = VAULT_IMAGE_ADJUSTMENT_KEYS.filter((key) => adjustments[key] !== 0).length
  const cropPercent = (value: number, total: number) => `${(value / Math.max(1, total)) * 100}%`

  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-md border-2 border-current p-3" data-vault-image-workbench aria-label="Image Workbench">
      <div data-vault-image-preview className="sticky top-0 z-10 flex min-w-0 flex-col gap-2 rounded-md border-2 border-current bg-white p-2">
        <div
          className="flex w-full justify-center rounded border-2 border-current"
          style={{ backgroundImage: "conic-gradient(#d8d8d8 25%, #f4f4f4 0 50%, #d8d8d8 0 75%, #f4f4f4 0)", backgroundSize: "16px 16px" }}
        >
          {previewStatus === "failed" ? (
            asset.previewUrl || asset.url
              ? <img src={asset.previewUrl || asset.url || ""} alt={`Source image: ${asset.name}`} className="max-h-[42vh] w-full object-contain" />
              : <div className="p-6 text-xs font-black uppercase">No preview available</div>
          ) : (
            <div
              ref={stageRef}
              data-vault-image-stage
              data-crop-active={cropEnabled && !showOriginal ? "true" : undefined}
              className={`relative overflow-hidden touch-none select-none ${cropEnabled && !showOriginal ? "cursor-crosshair" : ""}`}
              style={{ overflow: "hidden", width: `min(100%, ${(42 * stageAspect).toFixed(3)}vh)`, aspectRatio: `${canvasSize.width} / ${canvasSize.height}` }}
              onPointerDown={onStagePointerDown}
              onPointerMove={onStagePointerMove}
              onPointerUp={endStageDrag}
              onPointerCancel={endStageDrag}
            >
              <canvas
                ref={previewCanvasRef}
                role="img"
                aria-label={showOriginal ? `Original image: ${asset.name}` : `Live edited preview of ${asset.name}`}
                className="pointer-events-none absolute inset-0 block h-full w-full"
              />
              {cropEnabled && !showOriginal ? (
                <div
                  data-vault-image-crop-overlay
                  className="pointer-events-none absolute border-2 border-dashed border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]"
                  style={{
                    left: cropPercent(cropOnView.x, viewSize.width),
                    top: cropPercent(cropOnView.y, viewSize.height),
                    width: cropPercent(cropOnView.width, viewSize.width),
                    height: cropPercent(cropOnView.height, viewSize.height),
                  }}
                />
              ) : null}
              {previewStatus === "loading" ? <div className="absolute inset-0 grid place-items-center bg-white/70 text-xs font-black uppercase">Loading preview…</div> : null}
            </div>
          )}
        </div>
        <StudioWordToggle
          size="28"
          aria-label="Preview mode"
          data-vault-image-preview-toggle
          words={["SHOW EDITS", "SHOW ORIGINAL"]}
          value={showOriginal}
          onValueChange={setShowOriginal}
        />
      </div>

      <div className="flex min-w-0 flex-col gap-2" data-vault-image-adjustments>
        <StudioSegmentedButton
          sizeVariant="compact"
          ariaLabel="Image adjustment setting"
          data-vault-image-adjustment-selector
          value={selectedAdjustment}
          onValueChange={(value) => setSelectedAdjustment(value as VaultImageAdjustmentKey)}
          options={ADJUSTMENT_CONTROLS.map(({ key, label }) => ({ value: key, label: label.replace(" / Temp", "").toUpperCase() }))}
        />
        <div className="grid min-w-0 grid-cols-[minmax(0,4fr)_minmax(64px,1fr)] items-stretch gap-2" data-vault-image-adjustment-row>
          <StudioSlider
            size="standard"
            layout="double"
            leftControls="reset"
            rightControls="counter"
            resetValue={0}
            ariaLabel={`${activeAdjustment.label} value`}
            data-vault-image-adjustment-slider
            value={activeAdjustmentValue}
            min={-100}
            max={100}
            step={1}
            onValueChange={updateActiveAdjustment}
          />
          <StudioNumberInput
            sizeVariant="standard"
            data-vault-image-adjustment-number
            aria-label={activeAdjustment.label}
            value={String(activeAdjustmentValue)}
            min={-100}
            max={100}
            step={1}
            inputMode="numeric"
            onChange={(event) => {
              const next = Number(event.currentTarget.value)
              if (event.currentTarget.value.trim() !== "" && Number.isFinite(next)) updateActiveAdjustment(next)
            }}
            className="min-w-0 w-full"
          />
        </div>
        <span className="text-[10px] font-bold uppercase opacity-55" data-vault-image-adjustment-active={selectedAdjustment}>{activeAdjustment.hint}</span>
      </div>

      <div className="flex min-w-0 flex-col gap-1" data-vault-image-rotate-format-toggle>
        <StudioDoubleSideToggle
          size="standard"
          left={{
            ariaLabel: "Rotate",
            options: ROTATION_OPTIONS,
            value: `${transform.rotation}°`,
            onValueChange: (value) => patchTransform({ rotation: parseInt(value, 10) || 0 }),
          }}
          right={{
            ariaLabel: "Output format",
            options: ["PNG", "JPEG", "WEBP"],
            value: transform.outputFormat === "image/jpeg" ? "JPEG" : transform.outputFormat === "image/webp" ? "WEBP" : "PNG",
            onValueChange: (value) => patchTransform({ outputFormat: value === "JPEG" ? "image/jpeg" : value === "WEBP" ? "image/webp" : "image/png" }),
          }}
        />
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <CheckRow checked={transform.flipHorizontal} label="Flip horizontal" onChange={(checked) => patchTransform({ flipHorizontal: checked })} />
        <CheckRow checked={transform.flipVertical} label="Flip vertical" onChange={(checked) => patchTransform({ flipVertical: checked })} />
        <CheckRow checked={transform.preserveAspectRatio} label="Preserve aspect ratio" onChange={(checked) => patchTransform({ preserveAspectRatio: checked })} />
        <CheckRow checked={cropEnabled} label="Enable pixel crop" onChange={(checked) => { setCropEnabled(checked); invalidateResult(); setMessage("") }} />
      </div>

      {cropEnabled ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" data-vault-image-crop-controls>
          <div className="flex min-w-0 flex-col gap-1">
            <FieldLabel hint="px">Crop position · X / Y</FieldLabel>
            <StudioDoubleSideTextCounter
              ariaLabel="Crop position"
              left={{ ariaLabel: "Crop X", value: crop.x, min: 0, max: sourceDimensions.width - 1, step: 1, inputMode: "numeric", onValueChange: (value) => updateCrop({ ...crop, x: parseCount(value) ?? 0 }) }}
              right={{ ariaLabel: "Crop Y", value: crop.y, min: 0, max: sourceDimensions.height - 1, step: 1, inputMode: "numeric", onValueChange: (value) => updateCrop({ ...crop, y: parseCount(value) ?? 0 }) }}
            />
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <FieldLabel hint="px">Crop size · Width / Height</FieldLabel>
            <StudioDoubleSideTextCounter
              ariaLabel="Crop size"
              left={{ ariaLabel: "Crop width", value: crop.width, min: 1, max: Math.max(1, sourceDimensions.width - crop.x), step: 1, inputMode: "numeric", onValueChange: (value) => updateCrop({ ...crop, width: parseCount(value) ?? 1 }) }}
              right={{ ariaLabel: "Crop height", value: crop.height, min: 1, max: Math.max(1, sourceDimensions.height - crop.y), step: 1, inputMode: "numeric", onValueChange: (value) => updateCrop({ ...crop, height: parseCount(value) ?? 1 }) }}
            />
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-col gap-1" data-vault-image-resize-percent>
        <FieldLabel hint="% · aspect ratio locked">Resize</FieldLabel>
        <div className="grid min-w-0 grid-cols-[minmax(0,4fr)_minmax(64px,1fr)] items-stretch gap-2">
          <StudioSlider
            size="standard"
            layout="double"
            leftControls="reset"
            rightControls="counter"
            resetValue={100}
            ariaLabel="Resize percentage"
            value={Math.max(1, Math.min(800, resizePercent))}
            min={1}
            max={800}
            step={1}
            onValueChange={(value) => patchTransform({
              preserveAspectRatio: true,
              resizeWidth: Math.max(1, Math.round(turned.width * value / 100)),
              resizeHeight: Math.max(1, Math.round(turned.height * value / 100)),
            })}
          />
          <StudioNumberInput
            sizeVariant="standard"
            aria-label="Resize percentage"
            value={String(resizePercent)}
            min={1}
            max={800}
            step={1}
            inputMode="numeric"
            onChange={(event) => {
              const next = Number(event.currentTarget.value)
              if (event.currentTarget.value.trim() !== "" && Number.isFinite(next)) patchTransform({
                preserveAspectRatio: true,
                resizeWidth: Math.max(1, Math.round(turned.width * Math.max(1, Math.min(800, next)) / 100)),
                resizeHeight: Math.max(1, Math.round(turned.height * Math.max(1, Math.min(800, next)) / 100)),
              })
            }}
            className="min-w-0 w-full"
          />
          <StudioSquareIconButton label="Reset resize to original size" tooltip={`Original: ${turned.width} × ${turned.height}px`} icon={<RotateCcw aria-hidden="true" size={14} />} onClick={() => patchTransform({ resizeWidth: null, resizeHeight: null, preserveAspectRatio: true })} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-1">
          <FieldLabel hint="%">Focal point · X / Y</FieldLabel>
          <StudioDoubleSideTextCounter
            ariaLabel="Focal point"
            left={{ ariaLabel: "Focal point X", value: focalPoint.x, min: 0, max: 100, step: 1, inputMode: "numeric", onValueChange: (value) => { invalidateResult(); setFocalPoint((current) => ({ ...current, x: Math.max(0, Math.min(100, parseCount(value) ?? 0)) })) } }}
            right={{ ariaLabel: "Focal point Y", value: focalPoint.y, min: 0, max: 100, step: 1, inputMode: "numeric", onValueChange: (value) => { invalidateResult(); setFocalPoint((current) => ({ ...current, y: Math.max(0, Math.min(100, parseCount(value) ?? 0)) })) } }}
          />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <FieldLabel hint="0.1 – 1">JPEG / WebP quality</FieldLabel>
          <StudioSideTextCounter ariaLabel="JPEG / WebP quality" value={transform.quality} min={0.1} max={1} step={0.05} inputMode="decimal" onValueChange={(value) => patchTransform({ quality: parseCount(value) ?? DEFAULT_VAULT_IMAGE_TRANSFORM.quality })} />
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-2">
        <SubToolboxInnerActionButton label="Thumbnail Preset" iconName="image" tone="orange" onClick={() => patchTransform({ resizeWidth: 1280, resizeHeight: 720, preserveAspectRatio: true })} disabled={busy} />
        <SubToolboxInnerActionButton label="Web Optimize" iconName="refresh" tone="green" onClick={() => patchTransform({ resizeWidth: 1920, resizeHeight: 1080, preserveAspectRatio: true, outputFormat: "image/webp", quality: 0.82 })} disabled={busy} />
      </div>
      <div className="flex flex-wrap gap-2">
        <SubToolboxInnerActionButton label={busy ? "Processing…" : "Render Output"} iconName="image" tone="cyan" onClick={() => void apply()} disabled={busy || previewStatus === "failed"} />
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

      {result ? (
        <section className="flex min-w-0 flex-col gap-3 rounded-md border-2 border-current p-3" aria-label="Image transformation result">
          <div className="text-xs font-black uppercase">Output · {result.width} × {result.height} · {(result.byteSize / 1024).toFixed(1)} KB · {result.mimeType}</div>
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
      <p className="text-xs font-bold opacity-60">The source is never overwritten. The preview is a screen-size copy; Render Output applies the same edits at full resolution. Larger outputs are downloaded instead of being embedded in browser storage. Smart crop suggestions are intentionally omitted until a real vision provider is configured.</p>
    </section>
  )
}

export default VaultImageWorkbench
