export type VaultImageOutputFormat = "image/png" | "image/jpeg" | "image/webp"

export interface VaultImageCrop {
  x: number
  y: number
  width: number
  height: number
}

export interface VaultImageTransform {
  crop: VaultImageCrop | null
  rotation: number
  flipHorizontal: boolean
  flipVertical: boolean
  resizeWidth: number | null
  resizeHeight: number | null
  preserveAspectRatio: boolean
  outputFormat: VaultImageOutputFormat
  quality: number
  brightness?: number
  contrast?: number
  saturation?: number
  /** Hue shift (-100 → -180°, +100 → +180°). */
  hue?: number
  /** Cool (-100) to warm (+100) colour temperature. */
  warmth?: number
  /** Green (-100) to magenta (+100) tint. */
  tint?: number
  /** Soften (-100) to sharpen (+100). */
  sharpness?: number
  /** Reduce noise (-100) to add film grain (+100). */
  noise?: number
}

export const VAULT_IMAGE_ADJUSTMENT_KEYS = ["brightness", "contrast", "saturation", "hue", "warmth", "tint", "sharpness", "noise"] as const
export type VaultImageAdjustmentKey = typeof VAULT_IMAGE_ADJUSTMENT_KEYS[number]
export type VaultImageAdjustments = Record<VaultImageAdjustmentKey, number>

export interface VaultImageDimensions {
  width: number
  height: number
}

export interface VaultImageTransformResult {
  blob: Blob
  width: number
  height: number
  mimeType: VaultImageOutputFormat
  byteSize: number
}

const SUPPORTED_OUTPUT_FORMATS: VaultImageOutputFormat[] = ["image/png", "image/jpeg", "image/webp"]
const MAX_DIMENSION = 16384

const positiveInteger = (value: number, fallback: number, maximum = MAX_DIMENSION): number => {
  if (!Number.isFinite(value) || value <= 0) return fallback
  return Math.max(1, Math.min(maximum, Math.round(value)))
}

const normalizeRotation = (rotation: number): number => {
  const normalized = ((Math.round((Number.isFinite(rotation) ? rotation : 0) / 90) * 90) % 360 + 360) % 360
  return normalized
}

export const resolveVaultImageOutputDimensions = (
  sourceWidth: number,
  sourceHeight: number,
  options: Pick<VaultImageTransform, "resizeWidth" | "resizeHeight" | "preserveAspectRatio">,
): VaultImageDimensions => {
  const width = positiveInteger(sourceWidth, 1)
  const height = positiveInteger(sourceHeight, 1)
  const requestedWidth = options.resizeWidth == null ? null : positiveInteger(options.resizeWidth, width)
  const requestedHeight = options.resizeHeight == null ? null : positiveInteger(options.resizeHeight, height)

  if (requestedWidth == null && requestedHeight == null) return { width, height }
  if (!options.preserveAspectRatio) {
    return {
      width: requestedWidth ?? width,
      height: requestedHeight ?? height,
    }
  }

  const ratio = width / height
  if (requestedWidth != null && requestedHeight != null) {
    const scale = Math.min(requestedWidth / width, requestedHeight / height)
    return {
      width: positiveInteger(width * scale, 1),
      height: positiveInteger(height * scale, 1),
    }
  }
  if (requestedWidth != null) {
    return { width: requestedWidth, height: positiveInteger(requestedWidth / ratio, 1) }
  }
  return { width: positiveInteger((requestedHeight as number) * ratio, 1), height: requestedHeight as number }
}

/** Clamps a crop rectangle to the source bounds; always at least 1 x 1 pixel. */
export const normalizeVaultImageCrop = (
  crop: VaultImageCrop,
  sourceWidth: number,
  sourceHeight: number,
): VaultImageCrop => {
  const width = positiveInteger(sourceWidth, 1)
  const height = positiveInteger(sourceHeight, 1)
  const x = Math.max(0, Math.min(width - 1, Math.round(Number.isFinite(crop.x) ? crop.x : 0)))
  const y = Math.max(0, Math.min(height - 1, Math.round(Number.isFinite(crop.y) ? crop.y : 0)))
  return {
    x,
    y,
    width: Math.max(1, Math.min(width - x, Math.round(Number.isFinite(crop.width) ? crop.width : width))),
    height: Math.max(1, Math.min(height - y, Math.round(Number.isFinite(crop.height) ? crop.height : height))),
  }
}

const clampAdjustment = (value: number | undefined): number =>
  Math.max(-100, Math.min(100, Number.isFinite(value) ? value as number : 0))

export const vaultImageAdjustmentsOf = (transform: Partial<Pick<VaultImageTransform, VaultImageAdjustmentKey>>): VaultImageAdjustments => ({
  brightness: clampAdjustment(transform.brightness),
  contrast: clampAdjustment(transform.contrast),
  saturation: clampAdjustment(transform.saturation),
  hue: clampAdjustment(transform.hue),
  warmth: clampAdjustment(transform.warmth),
  tint: clampAdjustment(transform.tint),
  sharpness: clampAdjustment(transform.sharpness),
  noise: clampAdjustment(transform.noise),
})

export const hasVaultImageAdjustments = (transform: Partial<Pick<VaultImageTransform, VaultImageAdjustmentKey>>): boolean =>
  VAULT_IMAGE_ADJUSTMENT_KEYS.some((key) => vaultImageAdjustmentsOf(transform)[key] !== 0)

export const normalizeVaultImageTransform = (
  transform: VaultImageTransform,
  sourceWidth: number,
  sourceHeight: number,
): VaultImageTransform => {
  const width = positiveInteger(sourceWidth, 1)
  const height = positiveInteger(sourceHeight, 1)
  const crop = transform.crop ? normalizeVaultImageCrop(transform.crop, width, height) : null

  const outputFormat = SUPPORTED_OUTPUT_FORMATS.includes(transform.outputFormat)
    ? transform.outputFormat
    : "image/png"

  return {
    crop,
    rotation: normalizeRotation(transform.rotation),
    flipHorizontal: Boolean(transform.flipHorizontal),
    flipVertical: Boolean(transform.flipVertical),
    resizeWidth: transform.resizeWidth == null || !Number.isFinite(transform.resizeWidth) || transform.resizeWidth <= 0
      ? null
      : positiveInteger(transform.resizeWidth, width),
    resizeHeight: transform.resizeHeight == null || !Number.isFinite(transform.resizeHeight) || transform.resizeHeight <= 0
      ? null
      : positiveInteger(transform.resizeHeight, height),
    preserveAspectRatio: transform.preserveAspectRatio !== false,
    outputFormat,
    quality: Math.max(0.1, Math.min(1, Number.isFinite(transform.quality) ? transform.quality : 0.92)),
    ...vaultImageAdjustmentsOf(transform),
  }
}

const canvasToBlob = (canvas: HTMLCanvasElement, mimeType: VaultImageOutputFormat, quality: number) =>
  new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error("The browser could not encode this image format."))
    }, mimeType, quality)
  })

const createCanvas = (width: number, height: number): { canvas: HTMLCanvasElement; context: CanvasRenderingContext2D } => {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext("2d")
  if (!context) throw new Error("Canvas rendering is unavailable in this browser.")
  return { canvas, context }
}

/** Performs an actual browser Canvas transformation and returns encoded image bytes. */
export const transformVaultImage = async (
  source: Blob,
  requestedTransform: VaultImageTransform,
): Promise<VaultImageTransformResult> => {
  if (typeof document === "undefined") throw new Error("Image editing requires a browser environment.")
  if (!source.type.startsWith("image/")) throw new Error("Select a supported image asset before editing.")

  let bitmap: ImageBitmap | null = null
  try {
    bitmap = await createImageBitmap(source)
    const transform = normalizeVaultImageTransform(requestedTransform, bitmap.width, bitmap.height)
    const crop = transform.crop || { x: 0, y: 0, width: bitmap.width, height: bitmap.height }
    const cropped = createCanvas(crop.width, crop.height)
    cropped.context.drawImage(bitmap, crop.x, crop.y, crop.width, crop.height, 0, 0, crop.width, crop.height)
    if (hasVaultImageAdjustments(transform)) {
      const image = cropped.context.getImageData(0, 0, crop.width, crop.height)
      applyVaultImageAdjustments(image.data, crop.width, crop.height, vaultImageAdjustmentsOf(transform), vaultImageDetailRadius(bitmap.width, bitmap.height))
      cropped.context.putImageData(image, 0, 0)
    }

    const swapsAxes = transform.rotation === 90 || transform.rotation === 270
    const rotatedWidth = swapsAxes ? crop.height : crop.width
    const rotatedHeight = swapsAxes ? crop.width : crop.height
    const rotated = createCanvas(rotatedWidth, rotatedHeight)
    rotated.context.translate(rotatedWidth / 2, rotatedHeight / 2)
    rotated.context.rotate((transform.rotation * Math.PI) / 180)
    rotated.context.scale(transform.flipHorizontal ? -1 : 1, transform.flipVertical ? -1 : 1)
    rotated.context.drawImage(cropped.canvas, -crop.width / 2, -crop.height / 2)

    const dimensions = resolveVaultImageOutputDimensions(rotatedWidth, rotatedHeight, {
      resizeWidth: transform.resizeWidth,
      resizeHeight: transform.resizeHeight,
      preserveAspectRatio: transform.preserveAspectRatio,
    })
    const output = createCanvas(dimensions.width, dimensions.height)
    if (transform.outputFormat === "image/jpeg") {
      output.context.fillStyle = "#ffffff"
      output.context.fillRect(0, 0, dimensions.width, dimensions.height)
    }
    output.context.drawImage(rotated.canvas, 0, 0, dimensions.width, dimensions.height)
    const blob = await canvasToBlob(output.canvas, transform.outputFormat, transform.quality)
    return {
      blob,
      width: dimensions.width,
      height: dimensions.height,
      mimeType: transform.outputFormat,
      byteSize: blob.size,
    }
  } catch (error) {
    if (error instanceof Error) throw error
    throw new Error("The image could not be decoded or transformed.")
  } finally {
    bitmap?.close()
  }
}

export const DEFAULT_VAULT_IMAGE_TRANSFORM: VaultImageTransform = {
  crop: null,
  rotation: 0,
  flipHorizontal: false,
  flipVertical: false,
  resizeWidth: null,
  resizeHeight: null,
  preserveAspectRatio: true,
  outputFormat: "image/png",
  quality: 0.92,
  brightness: 0,
  contrast: 0,
  saturation: 0,
  hue: 0,
  warmth: 0,
  tint: 0,
  sharpness: 0,
  noise: 0,
}

export const vaultImageDetailRadius = (sourceWidth: number, sourceHeight: number): number =>
  Math.max(1, Math.min(8, Math.round(Math.max(sourceWidth, sourceHeight) / 1600)))

const clamp255 = (value: number): number => value < 0 ? 0 : value > 255 ? 255 : value

const boxBlurRgb = (source: Uint8ClampedArray, width: number, height: number, radius: number): Uint8ClampedArray => {
  const size = radius * 2 + 1
  const temp = new Uint8ClampedArray(source.length)
  const output = new Uint8ClampedArray(source.length)
  for (let y = 0; y < height; y += 1) {
    const row = y * width * 4
    for (let channel = 0; channel < 3; channel += 1) {
      let sum = 0
      for (let k = -radius; k <= radius; k += 1) sum += source[row + Math.min(width - 1, Math.max(0, k)) * 4 + channel]
      for (let x = 0; x < width; x += 1) {
        temp[row + x * 4 + channel] = sum / size
        sum += source[row + Math.min(width - 1, x + radius + 1) * 4 + channel] - source[row + Math.max(0, x - radius) * 4 + channel]
      }
    }
  }
  const stride = width * 4
  for (let x = 0; x < width; x += 1) {
    for (let channel = 0; channel < 3; channel += 1) {
      const column = x * 4 + channel
      let sum = 0
      for (let k = -radius; k <= radius; k += 1) sum += temp[Math.min(height - 1, Math.max(0, k)) * stride + column]
      for (let y = 0; y < height; y += 1) {
        output[y * stride + column] = sum / size
        sum += temp[Math.min(height - 1, y + radius + 1) * stride + column] - temp[Math.max(0, y - radius) * stride + column]
      }
    }
  }
  for (let index = 3; index < source.length; index += 4) output[index] = source[index]
  return output
}

const grainHash = (x: number, y: number): number => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295
}

/**
 * Applies the vault image adjustments to RGBA pixel data in place.
 * Order: brightness, contrast, saturation, hue, warmth, tint, denoise, sharpness, grain.
 * Brightness, contrast and saturation use the same formulas as the CSS filter functions.
 * Hue uses a CSS hue-rotate–equivalent matrix (-100 → -180°, +100 → +180°).
 */
export const applyVaultImageAdjustments = (
  data: Uint8ClampedArray,
  width: number,
  height: number,
  adjustments: Partial<VaultImageAdjustments>,
  radius = 1,
): void => {
  const adj = vaultImageAdjustmentsOf(adjustments)
  const blurRadius = Math.max(1, Math.round(radius))
  const brightness = 1 + adj.brightness / 100
  const contrast = 1 + adj.contrast / 100
  const saturation = 1 + adj.saturation / 100
  const hueRad = (adj.hue / 100) * Math.PI
  const cosH = Math.cos(hueRad)
  const sinH = Math.sin(hueRad)
  const warm = adj.warmth * 0.4
  const tint = adj.tint * 0.3
  const hasColor = adj.brightness !== 0 || adj.contrast !== 0 || adj.saturation !== 0 || adj.hue !== 0 || adj.warmth !== 0 || adj.tint !== 0

  if (hasColor) {
    const lr = 0.2126
    const lg = 0.7152
    const lb = 0.0722
    const m00 = lr + (1 - lr) * saturation; const m01 = lg - lg * saturation; const m02 = lb - lb * saturation
    const m10 = lr - lr * saturation; const m11 = lg + (1 - lg) * saturation; const m12 = lb - lb * saturation
    const m20 = lr - lr * saturation; const m21 = lg - lg * saturation; const m22 = lb + (1 - lb) * saturation
    const h00 = lr + cosH * (1 - lr) + sinH * (-lr)
    const h01 = lg + cosH * (-lg) + sinH * (-lg)
    const h02 = lb + cosH * (-lb) + sinH * (1 - lb)
    const h10 = lr + cosH * (-lr) + sinH * 0.143
    const h11 = lg + cosH * (1 - lg) + sinH * 0.140
    const h12 = lb + cosH * (-lb) + sinH * (-0.283)
    const h20 = lr + cosH * (-lr) + sinH * (-(1 - lr))
    const h21 = lg + cosH * (-lg) + sinH * lg
    const h22 = lb + cosH * (1 - lb) + sinH * lb
    for (let index = 0; index < data.length; index += 4) {
      let r = clamp255(data[index] * brightness)
      let g = clamp255(data[index + 1] * brightness)
      let b = clamp255(data[index + 2] * brightness)
      r = clamp255((r - 127.5) * contrast + 127.5)
      g = clamp255((g - 127.5) * contrast + 127.5)
      b = clamp255((b - 127.5) * contrast + 127.5)
      let sr = clamp255(m00 * r + m01 * g + m02 * b)
      let sg = clamp255(m10 * r + m11 * g + m12 * b)
      let sb = clamp255(m20 * r + m21 * g + m22 * b)
      if (adj.hue !== 0) {
        const hr = clamp255(h00 * sr + h01 * sg + h02 * sb)
        const hg = clamp255(h10 * sr + h11 * sg + h12 * sb)
        const hb = clamp255(h20 * sr + h21 * sg + h22 * sb)
        sr = hr; sg = hg; sb = hb
      }
      data[index] = sr + warm + tint * 0.35
      data[index + 1] = sg - tint
      data[index + 2] = sb - warm + tint * 0.35
    }
  }

  if (adj.noise < 0) {
    const amount = -adj.noise / 100
    const blurred = boxBlurRgb(data, width, height, blurRadius)
    for (let index = 0; index < data.length; index += 4) {
      const dr = blurred[index] - data[index]
      const dg = blurred[index + 1] - data[index + 1]
      const db = blurred[index + 2] - data[index + 2]
      const difference = Math.max(Math.abs(dr), Math.abs(dg), Math.abs(db))
      const weight = amount * Math.max(0, 1 - difference / 48)
      data[index] += dr * weight
      data[index + 1] += dg * weight
      data[index + 2] += db * weight
    }
  }

  if (adj.sharpness !== 0) {
    const blurred = boxBlurRgb(data, width, height, blurRadius)
    if (adj.sharpness > 0) {
      const amount = (adj.sharpness / 100) * 1.5
      for (let index = 0; index < data.length; index += 4) {
        data[index] += (data[index] - blurred[index]) * amount
        data[index + 1] += (data[index + 1] - blurred[index + 1]) * amount
        data[index + 2] += (data[index + 2] - blurred[index + 2]) * amount
      }
    } else {
      const mix = -adj.sharpness / 100
      for (let index = 0; index < data.length; index += 4) {
        data[index] += (blurred[index] - data[index]) * mix
        data[index + 1] += (blurred[index + 1] - data[index + 1]) * mix
        data[index + 2] += (blurred[index + 2] - data[index + 2]) * mix
      }
    }
  }

  if (adj.noise > 0) {
    const strength = (adj.noise / 100) * 48
    for (let y = 0; y < height; y += 1) {
      const cellY = Math.floor(y / blurRadius)
      for (let x = 0; x < width; x += 1) {
        const grain = (grainHash(Math.floor(x / blurRadius), cellY) - 0.5) * 2 * strength
        const index = (y * width + x) * 4
        data[index] += grain
        data[index + 1] += grain
        data[index + 2] += grain
      }
    }
  }
}

export interface VaultImagePoint { x: number; y: number }

type VaultImageOrientation = Pick<VaultImageTransform, "rotation" | "flipHorizontal" | "flipVertical">

export const vaultImageViewSize = (sourceWidth: number, sourceHeight: number, rotation: number): VaultImageDimensions => {
  const turn = normalizeRotation(rotation)
  return turn === 90 || turn === 270
    ? { width: sourceHeight, height: sourceWidth }
    : { width: sourceWidth, height: sourceHeight }
}

export const mapVaultImagePointToView = (
  point: VaultImagePoint,
  sourceWidth: number,
  sourceHeight: number,
  orientation: VaultImageOrientation,
): VaultImagePoint => {
  const fx = orientation.flipHorizontal ? sourceWidth - point.x : point.x
  const fy = orientation.flipVertical ? sourceHeight - point.y : point.y
  switch (normalizeRotation(orientation.rotation)) {
    case 90: return { x: sourceHeight - fy, y: fx }
    case 180: return { x: sourceWidth - fx, y: sourceHeight - fy }
    case 270: return { x: fy, y: sourceWidth - fx }
    default: return { x: fx, y: fy }
  }
}

export const mapVaultImagePointFromView = (
  point: VaultImagePoint,
  sourceWidth: number,
  sourceHeight: number,
  orientation: VaultImageOrientation,
): VaultImagePoint => {
  let fx: number
  let fy: number
  switch (normalizeRotation(orientation.rotation)) {
    case 90: fx = point.y; fy = sourceHeight - point.x; break
    case 180: fx = sourceWidth - point.x; fy = sourceHeight - point.y; break
    case 270: fx = sourceWidth - point.y; fy = point.x; break
    default: fx = point.x; fy = point.y
  }
  return {
    x: orientation.flipHorizontal ? sourceWidth - fx : fx,
    y: orientation.flipVertical ? sourceHeight - fy : fy,
  }
}

const rectFromCorners = (a: VaultImagePoint, b: VaultImagePoint): VaultImageCrop => ({
  x: Math.min(a.x, b.x),
  y: Math.min(a.y, b.y),
  width: Math.abs(a.x - b.x),
  height: Math.abs(a.y - b.y),
})

export const mapVaultImageRectToView = (
  rect: VaultImageCrop,
  sourceWidth: number,
  sourceHeight: number,
  orientation: VaultImageOrientation,
): VaultImageCrop => rectFromCorners(
  mapVaultImagePointToView({ x: rect.x, y: rect.y }, sourceWidth, sourceHeight, orientation),
  mapVaultImagePointToView({ x: rect.x + rect.width, y: rect.y + rect.height }, sourceWidth, sourceHeight, orientation),
)

export const mapVaultImageRectFromView = (
  rect: VaultImageCrop,
  sourceWidth: number,
  sourceHeight: number,
  orientation: VaultImageOrientation,
): VaultImageCrop => rectFromCorners(
  mapVaultImagePointFromView({ x: rect.x, y: rect.y }, sourceWidth, sourceHeight, orientation),
  mapVaultImagePointFromView({ x: rect.x + rect.width, y: rect.y + rect.height }, sourceWidth, sourceHeight, orientation),
)

export interface VaultImagePreviewProxy {
  canvas: HTMLCanvasElement
  sourceWidth: number
  sourceHeight: number
}

export interface VaultImagePreviewOptions {
  original?: boolean
  applyResize?: boolean
}

export const createVaultImagePreviewProxy = async (source: Blob): Promise<VaultImagePreviewProxy> => {
  const bitmap = await createImageBitmap(source)
  try {
    const maxEdge = 1280
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height))
    const width = Math.max(1, Math.round(bitmap.width * scale))
    const height = Math.max(1, Math.round(bitmap.height * scale))
    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext("2d")
    if (!context) throw new Error("Canvas rendering is unavailable in this browser.")
    context.drawImage(bitmap, 0, 0, width, height)
    return { canvas, sourceWidth: bitmap.width, sourceHeight: bitmap.height }
  } finally {
    bitmap.close()
  }
}

export const renderVaultImagePreview = (
  target: HTMLCanvasElement,
  proxy: VaultImagePreviewProxy,
  requested: VaultImageTransform,
  options: VaultImagePreviewOptions = {},
): VaultImageDimensions => {
  const { sourceWidth, sourceHeight } = proxy
  const targetContext = target.getContext("2d")
  if (!targetContext) throw new Error("Canvas rendering is unavailable in this browser.")
  if (options.original) {
    target.width = proxy.canvas.width
    target.height = proxy.canvas.height
    targetContext.drawImage(proxy.canvas, 0, 0)
    return { width: sourceWidth, height: sourceHeight }
  }

  const transform = normalizeVaultImageTransform({ ...requested, crop: null }, sourceWidth, sourceHeight)
  const scale = proxy.canvas.width / sourceWidth
  const adjusted = createCanvas(proxy.canvas.width, proxy.canvas.height)
  adjusted.context.drawImage(proxy.canvas, 0, 0)
  if (hasVaultImageAdjustments(transform)) {
    const image = adjusted.context.getImageData(0, 0, adjusted.canvas.width, adjusted.canvas.height)
    const radius = Math.max(1, Math.round(vaultImageDetailRadius(sourceWidth, sourceHeight) * scale))
    applyVaultImageAdjustments(image.data, adjusted.canvas.width, adjusted.canvas.height, vaultImageAdjustmentsOf(transform), radius)
    adjusted.context.putImageData(image, 0, 0)
  }

  const view = vaultImageViewSize(adjusted.canvas.width, adjusted.canvas.height, transform.rotation)
  const rotated = createCanvas(view.width, view.height)
  rotated.context.translate(view.width / 2, view.height / 2)
  rotated.context.rotate((transform.rotation * Math.PI) / 180)
  rotated.context.scale(transform.flipHorizontal ? -1 : 1, transform.flipVertical ? -1 : 1)
  rotated.context.drawImage(adjusted.canvas, -adjusted.canvas.width / 2, -adjusted.canvas.height / 2)

  const targetWidth = view.width
  let targetHeight = view.height
  if (options.applyResize) {
    const viewInSource = vaultImageViewSize(sourceWidth, sourceHeight, transform.rotation)
    const output = resolveVaultImageOutputDimensions(viewInSource.width, viewInSource.height, transform)
    targetHeight = Math.max(1, Math.round(view.width * (output.height / output.width)))
  }
  target.width = targetWidth
  target.height = targetHeight
  targetContext.drawImage(rotated.canvas, 0, 0, targetWidth, targetHeight)
  return vaultImageViewSize(sourceWidth, sourceHeight, transform.rotation)
}
