import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import {
  CANONICAL_EPISTEMIC_STATES,
  EVIDENCE_SOURCE_REGISTRY,
  getEvidenceSource,
  validateEvidenceSourceRegistry,
} from "./EvidenceSourceRegistry"

const repoRoot = process.cwd()

const anchorExists = (anchor: string): boolean => {
  try {
    readFileSync(new URL(`file://${repoRoot}/${anchor}`))
    return true
  } catch {
    return false
  }
}

describe("evidence source registry invariants", () => {
  it("is internally valid (unique ids, consumers, lineage, canonical states)", () => {
    const validation = validateEvidenceSourceRegistry()
    if (!validation.ok) throw new Error(validation.errors.join("\n"))
    expect(validation.sourceCount).toBeGreaterThanOrEqual(15)
  })

  it("every declared anchor file exists in the repository", () => {
    const missing = EVIDENCE_SOURCE_REGISTRY.flatMap(source =>
      source.anchors.filter(anchor => !anchorExists(anchor)).map(anchor => `${source.id}: ${anchor}`),
    )
    expect(missing).toEqual([])
  })

  it("keeps the ten-state epistemic vocabulary closed", () => {
    expect(CANONICAL_EPISTEMIC_STATES).toHaveLength(10)
  })

  it("resolves sources by id", () => {
    expect(getEvidenceSource("EV-01")?.owner).toBe("analytics-canon")
    expect(getEvidenceSource("NOPE")).toBeNull()
  })

  it("registers our derived modules as derived, never as source evidence", () => {
    for (const id of ["DV-01", "DV-02"]) {
      const source = getEvidenceSource(id)
      expect(source?.kind).toBe("derived-producer")
      expect(source?.derivedFrom).toContain("EV-01")
    }
  })
})
