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
  it("renders the live preview above all adjustment controls", () => {
    const html = renderToStaticMarkup(<VaultImageWorkbench asset={selectedImage} />)

    expect(html).toContain('data-vault-image-workbench')
    expect(html).toContain('aria-label="Image Workbench"')
    expect(html).toContain('data-vault-image-preview')
    expect(html).toContain('data-vault-image-preview-toggle')
    expect(html).toContain("SHOW EDITS")
    expect(html).toContain("SHOW ORIGINAL")
    expect(html.indexOf("data-vault-image-preview")).toBeLessThan(html.indexOf("data-vault-image-adjustments"))
    expect(html).not.toContain("Non-destructive live edits")
    expect(html).not.toContain("lucide-image")
  })

  it("renders all eight live adjustment sliders including hue", () => {
    const html = renderToStaticMarkup(<VaultImageWorkbench asset={selectedImage} />)

    for (const label of ["Brightness", "Contrast", "Saturation", "Hue", "Warmth / Temp", "Tint", "Sharpness", "Noise"]) {
      expect(html).toContain(label)
    }
    expect(html).toContain('data-vault-image-adjustments')
  })

  it("keeps crop, transform, presets, palette and derivative output actions", () => {
    const html = renderToStaticMarkup(<VaultImageWorkbench asset={selectedImage} />)

    for (const label of ["Rotate", "Output format", "Flip horizontal", "Flip vertical", "Enable pixel crop", "Resize", "Focal point", "JPEG / WebP quality", "Thumbnail Preset", "Web Optimize", "Render Output", "Extract Palette", "Reset"]) {
      expect(html).toContain(label)
    }
    expect(html).toContain("Save Derivative to Vault")
    expect(html).toContain("Download Output")
  })
})
