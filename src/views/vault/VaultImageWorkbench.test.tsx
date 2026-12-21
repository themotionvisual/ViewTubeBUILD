import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { VaultImageWorkbench } from "./VaultImageWorkbench"
import type { VaultAsset } from "../../types"

const selectedImage: VaultAsset = {
  id: "vault-image-workbench-regression",
  name: "selected-image.png",
  kind: "image",
  source: "imported",
  createdAt: 1,
  updatedAt: 1,
  url: "data:image/png;base64,iVBORw0KGgo=",
  previewUrl: "data:image/png;base64,iVBORw0KGgo=",
  mimeType: "image/png",
  tags: [],
  metadata: { byteSize: 1024 },
}

describe("VaultImageWorkbench rendering", () => {
  it("places the thumbnail first and the preview mode toggle directly below it", () => {
    const html = renderToStaticMarkup(<VaultImageWorkbench asset={selectedImage} />)
    const toggleRow = html.indexOf("data-vault-image-preview-toggle-row")
    const toggle = html.indexOf("data-vault-image-preview-toggle")
    const preview = html.indexOf("data-vault-image-preview")
    const canvas = html.indexOf("data-vault-image-stage")
    const adjustments = html.indexOf("data-vault-image-adjustments")

    expect(toggleRow).toBeGreaterThan(-1)
    expect(toggle).toBeGreaterThan(toggleRow)
    expect(preview).toBeGreaterThan(toggleRow)
    expect(canvas).toBeGreaterThan(preview)
    expect(adjustments).toBeGreaterThan(canvas)
    expect(html).toContain("SHOW:")
    expect(html).toContain("ORIGINAL")
    expect(html).toContain("EDITS")
    expect(html).not.toContain('title="selected-image.png"')
    expect(html).not.toContain("<h3")
    expect(html).not.toContain("Source 640")
    expect(html).not.toContain("Output 28")
    expect(html).not.toContain("No edits yet")
  })

  it("uses one compact split-left dropdown for all eight live adjustment settings", () => {
    const html = renderToStaticMarkup(<VaultImageWorkbench asset={selectedImage} />)

    expect(html).toContain('data-vault-image-adjustment-selector')
    expect(html).toContain('data-vt-studio-dropdown-variant="split-left"')
    expect(html).toContain('data-vault-image-adjustment-active="brightness"')
    for (const label of ["BRIGHTNESS", "CONTRAST", "SATURATION", "HUE", "WARMTH", "TINT", "SHARPNESS", "NOISE"]) {
      expect(html).toContain(label)
    }
    expect(html).toContain('data-vault-image-adjustment-slider')
    expect(html).toContain('data-vt-studio-slider-input="true"')
    expect(html).toContain('data-vt-library-component="StudioSliderInput"')
    expect(html).toContain('aria-label="Brightness value"')
    expect(html).toContain('aria-label="Reset Brightness"')
    expect(html).toContain('aria-label="Increase Brightness"')
    expect(html).toContain('aria-label="Decrease Brightness"')
    expect(html).not.toContain('data-vault-image-adjustment-number')
    expect(html).not.toContain('data-vault-image-adjustment-grid')
  })

  it("uses a double-side toggle for rotation and format", () => {
    const html = renderToStaticMarkup(<VaultImageWorkbench asset={selectedImage} />)
    expect(html).toContain('data-vault-image-rotate-format-toggle')
    expect(html).toContain('aria-label="Rotate"')
    expect(html).toContain('aria-label="Output format"')
    expect(html).not.toContain('data-vault-image-rotate-format-row')
  })

  it("uses one aspect-locked percentage resize control", () => {
    const html = renderToStaticMarkup(<VaultImageWorkbench asset={selectedImage} />)
    expect(html).toContain('data-vault-image-resize-percent')
    expect(html).toContain('aria-label="Resize percentage"')
    expect(html).toContain('data-vt-studio-slider="double-split"')
    expect(html).not.toContain('aria-label="Resize width"')
    expect(html).not.toContain('aria-label="Resize height"')
  })

  it("keeps crop, transforms, presets, palette and derivative output actions", () => {
    const html = renderToStaticMarkup(<VaultImageWorkbench asset={selectedImage} />)
    for (const label of ["Flip horizontal", "Flip vertical", "Enable pixel crop", "Focal point", "JPEG / WebP quality", "Thumbnail Preset", "Web Optimize", "Render Output", "Extract Palette", "Reset"]) {
      expect(html).toContain(label)
    }
    expect(html).toContain("Render Output")
  })
})
