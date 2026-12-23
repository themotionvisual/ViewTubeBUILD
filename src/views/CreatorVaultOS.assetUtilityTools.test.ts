import fs from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"

const source = fs.readFileSync(path.resolve(process.cwd(), "src/views/CreatorVaultOS.tsx"), "utf8")

describe("CreatorVaultOS Asset Operations utility tools", () => {
 it("includes fast selected-asset navigation and inspection utilities", () => {
  for (const label of [
   "Open Quick Look",
   "Open Filmstrip",
   "Open Lineage",
   "Copy Asset ID",
  ]) expect(source).toContain(label)
  /* Pair comparison is the selection toolbar's "Compare" action, gated to exactly two assets. */
  expect(source).toContain('label="Compare"')
  expect(source).toContain("disabled={selectedAssetIds.length !== 2}")
 })
})
