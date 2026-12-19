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
