import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"

const root = path.resolve(import.meta.dirname, "../..")
const read = file => fs.readFileSync(path.join(root, file), "utf8")
const compositionFiles = [
  "StudioSplitSwitchRow", "StudioSettingsPanel", "StudioMeterRow", "StudioAssetModule",
  "StudioStoryboardReel", "StudioAdjustmentSliders", "StudioSubToolboxMaker",
]

test("all seven Vault compositions and the provisional progress primitive exist and are exported", () => {
  const barrel = read("src/studio-ui/index.ts")
  for (const name of compositionFiles) {
    assert.ok(fs.existsSync(path.join(root, "src/studio-ui/compositions", name + ".tsx")), name + " source exists")
    assert.match(barrel, new RegExp('export \\{ ' + name + ' \\} from "\\./compositions/' + name + '"'))
  }
  assert.ok(fs.existsSync(path.join(root, "src/studio-ui/primitives/StudioProgressBar.tsx")))
  assert.match(barrel, /export \\{ StudioProgressBar \} from "\\.\/primitives\/StudioProgressBar"/)
})

test("the CPL classifies the new compositions and renders each design family", () => {
  const taxonomy = read("src/components/studio-hub/confirmedCatalogTaxonomy.ts")
  const catalog = read("src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx")
  for (const name of compositionFiles) {
    assert.ok(taxonomy.includes(name), name + " is registered in the catalog taxonomy")
    assert.ok(catalog.includes('data-vt-library-component="' + name + '"'), name + " has a rendered specimen")
  }
  for (const layout of ["media", "square", "tall", "half"]) assert.ok(catalog.includes('layout="' + layout + '"'), "asset layout " + layout + " is represented")
  assert.match(catalog, /data-vt-library-component="StudioProgressBar" data-vt-library-status="provisional"/)
})

test("the three named CSS exceptions are registered and the switch rail audit exception is selector-scoped", () => {
  const tokens = read("src/studio-ui/tokens.ts")
  const css = read("src/styles/studio-vault-compositions.css")
  const audit = read("scripts/audit/split-icon-single-source.test.mjs")
  for (const name of ["progressLabel", "progressValue", "moduleTitleCount"]) {
    assert.match(tokens, new RegExp(name + ":"))
  }
  assert.match(tokens, /splitSwitchRail:[\\s\\S]*?widthRatio: 1\\.72/)
  assert.match(css, /data-vt-studio-split-rail/)
  assert.match(audit, /registeredSwitchRail/)
  assert.match(audit, /\\["width", "flex", "flex-basis"\\]/)
})

test("new composition styles are loaded through the canonical Studio entry", () => {
  assert.match(read("src/styles/studio-control-entry.css"), /@import "\\.\/studio-vault-compositions\\.css"/)
})
