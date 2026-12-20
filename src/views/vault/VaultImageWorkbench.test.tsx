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
  it("renders the image editing workbench for the selected image asset", () => {
    const html = renderToStaticMarkup(<VaultImageWorkbench asset={selectedImage} />)

    expect(html).toContain('data-vault-image-workbench')
    expect(html).toContain('aria-label="Image Workbench"')
    expect(html).toContain("selected-image.png")
    expect(html).toContain("Apply &amp; Preview")
    expect(html).toContain("Extract Palette")
    expect(html).toContain("Hue")
    expect(html).toContain('aria-label="Hue"')
  })
})
