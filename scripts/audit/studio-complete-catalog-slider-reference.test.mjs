import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

const source = readFileSync(new URL("../../src/components/studio-hub/StudioHubCompletePrimitiveCatalog.tsx", import.meta.url), "utf8")

test("complete primitive catalog uses the canonical StudioSlider API for double-split specimens", () => {
  assert.equal(source.includes("<StudioDoubleSplitSlider "), false, "catalog must not render the stale compatibility identifier")
  assert.equal(source.includes('<StudioSlider layout="double"'), true, "double-split specimens must use StudioSlider with layout=double")
  const controlsImport = source.split("\n").find(line => line.includes('from "../../studio-ui/primitives/StudioControls"')) ?? ""
  assert.equal(controlsImport.includes("StudioSlider"), true, "canonical StudioSlider must be imported")
})
