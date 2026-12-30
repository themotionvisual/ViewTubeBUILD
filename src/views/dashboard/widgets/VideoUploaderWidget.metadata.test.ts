import { describe, expect, it } from "vitest"
import fs from "node:fs"
import path from "node:path"

const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), "utf8")

describe("Video Uploader metadata field generation", () => {
  it("requests only a description field instead of a complete SEO package", () => {
    const source = read("src/views/dashboard/widgets/VideoUploaderWidget.tsx")
    expect(source).toContain("generateVideoPublisherSeoField")
    expect(source).toContain('field: "description"')
    expect(source).toContain('operationType: "generate"')
    expect(source).toContain("generated.output.values[0]")
    expect(source).not.toContain("generateVideoPublisherSeoPackage")
  })

  it("routes governed tag suggestions through field scope and review eligibility", () => {
    const source = read("src/services/brain/creatorAssets.ts")
    const tagStart = source.indexOf("export const generateGovernedTagSuggestions")
    const tagEnd = source.indexOf("/** Create education", tagStart)
    const tagSection = source.slice(tagStart, tagEnd)
    expect(tagSection).toContain('scope: "field"')
    expect(tagSection).toContain('targetField: "tags"')
    expect(tagSection).toContain("assertMetadataGenerationSelectable(result.record)")
  })
})
