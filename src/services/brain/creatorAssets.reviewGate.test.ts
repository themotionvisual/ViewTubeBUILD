import { describe, expect, it } from "vitest"
import { assertMetadataGenerationSelectable } from "./creatorAssets"

describe("assertMetadataGenerationSelectable", () => {
  it("allows outputs that passed blocking review gates", () => {
    expect(() => assertMetadataGenerationSelectable({ status: "delivered", rubricFindings: [] })).not.toThrow()
    expect(() => assertMetadataGenerationSelectable({ status: "delivered_with_warnings", rubricFindings: [{ rule: "minor", detail: "Non-blocking warning", severity: "warning" }] })).not.toThrow()
  })

  it("blocks needs_review output and exposes diagnostic reasons", () => {
    expect(() => assertMetadataGenerationSelectable({ status: "needs_review", rubricFindings: [{ rule: "claim", detail: "Unsupported claim", severity: "blocking" }] }))
      .toThrow(/cannot be selected or handed off.*Unsupported claim/)
  })

  it("blocks failed output from selection and handoff", () => {
    expect(() => assertMetadataGenerationSelectable({ status: "failed", rubricFindings: [] }))
      .toThrow(/failed and cannot be selected or handed off/)
  })
})
