import { describe, expect, it } from "vitest"
import { EMPTY_ASSET_EVIDENCE } from "../AssetGenerator"
import { createPublisherMetadataFieldStrategy } from "./publisherMetadataField"

describe("publisher metadata field strategy", () => {
  it("builds a field-scoped prompt for the exact target and operation", () => {
    const strategy = createPublisherMetadataFieldStrategy("description")
    const prompt = strategy.buildTaskInstruction({
      channelId: "channel-1",
      assetType: "description",
      scope: "field",
      operationType: "refine",
      targetField: "description",
      instruction: "Make the description clearer",
      inputs: { currentValue: "Existing manual description", concept: "A video about naval history" },
    }, EMPTY_ASSET_EVIDENCE)

    expect(prompt).toContain("ONLY the description field")
    expect(prompt).toContain("refine")
    expect(prompt).toContain("Existing manual description")
    expect(prompt).not.toContain("Generate a complete YouTube publishing package")
  })

  it("requires multiple distinct field candidates", () => {
    const strategy = createPublisherMetadataFieldStrategy("title")
    expect(strategy.rubric?.({ values: ["One", "Two", "Three"] }, {
      channelId: "channel-1",
      assetType: "title",
      instruction: "Generate titles",
    })).toEqual([])
    expect(strategy.rubric?.({ values: ["Same", "Same"] }, {
      channelId: "channel-1",
      assetType: "title",
      instruction: "Generate titles",
    })).toEqual(expect.arrayContaining([
      expect.objectContaining({ rule: "field_candidate_count", severity: "blocking" }),
      expect.objectContaining({ rule: "field_candidate_uniqueness", severity: "blocking" }),
    ]))
  })
})
