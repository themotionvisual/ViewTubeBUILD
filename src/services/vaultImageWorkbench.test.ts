import { describe, expect, it } from "vitest"
import {
  normalizeVaultImageTransform,
  resolveVaultImageOutputDimensions,
  type VaultImageTransform,
} from "./vaultImageWorkbench"

describe("Vault image workbench transform contracts", () => {
  it("keeps output dimensions positive and bounded when resizing", () => {
    expect(resolveVaultImageOutputDimensions(4000, 2000, {
      resizeWidth: 1000,
      resizeHeight: 1000,
      preserveAspectRatio: true,
    })).toEqual({ width: 1000, height: 500 })
  })

  it("uses explicit dimensions when aspect-ratio preservation is disabled", () => {
    expect(resolveVaultImageOutputDimensions(4000, 2000, {
      resizeWidth: 1000,
      resizeHeight: 800,
      preserveAspectRatio: false,
    })).toEqual({ width: 1000, height: 800 })
  })

  it("normalizes invalid crop coordinates and quarter-turn rotation", () => {
    const transform: VaultImageTransform = {
      crop: { x: -20, y: 10, width: 9999, height: 0 },
      rotation: 450,
      flipHorizontal: false,
      flipVertical: false,
      resizeWidth: null,
      resizeHeight: null,
      preserveAspectRatio: true,
      outputFormat: "image/png",
      quality: 0.8,
    }
    expect(normalizeVaultImageTransform(transform, 640, 480)).toMatchObject({
      crop: { x: 0, y: 10, width: 640, height: 1 },
      rotation: 90,
      outputFormat: "image/png",
      quality: 0.8,
    })
  })

  it("clamps quality and falls back from unsupported output formats", () => {
    expect(normalizeVaultImageTransform({
      crop: null,
      rotation: -90,
      flipHorizontal: false,
      flipVertical: false,
      resizeWidth: 0,
      resizeHeight: null,
      preserveAspectRatio: true,
      outputFormat: "image/gif" as VaultImageTransform["outputFormat"],
      quality: 5,
    }, 100, 80)).toMatchObject({
      rotation: 270,
      resizeWidth: null,
      outputFormat: "image/png",
      quality: 1,
    })
  })
})

import {
  applyVaultImageAdjustments,
  mapVaultImagePointFromView,
  mapVaultImagePointToView,
  mapVaultImageRectFromView,
  mapVaultImageRectToView,
  vaultImageViewSize,
} from "./vaultImageWorkbench"

describe("Vault image workbench live-preview contracts", () => {
  it("round-trips points and rects between source and view space for every orientation", () => {
    for (const rotation of [0, 90, 180, 270] as const) {
      for (const flipHorizontal of [false, true]) {
        for (const flipVertical of [false, true]) {
          const o = { rotation, flipHorizontal, flipVertical }
          const p = mapVaultImagePointFromView(mapVaultImagePointToView({ x: 120, y: 40 }, 400, 300, o), 400, 300, o)
          expect(p.x).toBeCloseTo(120)
          expect(p.y).toBeCloseTo(40)
          const r = mapVaultImageRectFromView(mapVaultImageRectToView({ x: 10, y: 20, width: 100, height: 50 }, 400, 300, o), 400, 300, o)
          expect([r.x, r.y, r.width, r.height].map(Math.round)).toEqual([10, 20, 100, 50])
        }
      }
    }
    expect(vaultImageViewSize(400, 300, 90)).toEqual({ width: 300, height: 400 })
  })

  it("applies bipolar adjustments and leaves identity untouched", () => {
    const base = () => new Uint8ClampedArray([100, 120, 140, 255])
    const identity = base()
    applyVaultImageAdjustments(identity, 1, 1, { brightness: 0, contrast: 0, saturation: 0, warmth: 0, tint: 0, sharpness: 0, noise: 0 }, 1)
    expect(Array.from(identity)).toEqual([100, 120, 140, 255])
    const bright = base()
    applyVaultImageAdjustments(bright, 1, 1, { brightness: 50, contrast: 0, saturation: 0, warmth: 0, tint: 0, sharpness: 0, noise: 0 }, 1)
    expect(bright[0]).toBeGreaterThan(100)
    const warm = base()
    applyVaultImageAdjustments(warm, 1, 1, { brightness: 0, contrast: 0, saturation: 0, warmth: 50, tint: 0, sharpness: 0, noise: 0 }, 1)
    expect(warm[0]).toBeGreaterThan(100)
    expect(warm[2]).toBeLessThan(140)
  })

  it("shifts pixel hue independently of the other color adjustments", () => {
    const original = new Uint8ClampedArray([210, 80, 45, 255])
    const shifted = new Uint8ClampedArray(original)
    applyVaultImageAdjustments(shifted, 1, 1, {
      brightness: 0, contrast: 0, saturation: 0, hue: 50,
      warmth: 0, tint: 0, sharpness: 0, noise: 0,
    }, 1)

    expect(Array.from(shifted.slice(0, 3))).not.toEqual(Array.from(original.slice(0, 3)))
    expect(shifted[3]).toBe(255)
  })
})
