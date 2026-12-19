import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"

const root = path.resolve(import.meta.dirname, "../..")
const read = file => fs.readFileSync(path.join(root, file), "utf8")
const compositions = ["StudioSplitSwitchRow", "StudioSettingsPanel", "StudioMeterRow", "StudioAssetModule", "StudioStoryboardReel", "StudioAdjustmentSliders", "StudioSubToolboxMaker"]

test("seven Vault compositions and provisional progress primitive exist and are publicly exported", () => {
  const barrel = read("src/studio-ui/index.ts")
  for (const name of compositions) {
    assert.ok(fs.existsSync(path.join(root, "src/studio-ui/compositions", name + ".tsx")), name + " source exists")
    assert.ok(barrel.includes('export { ' + name + ' } from "./compositions/' + name + '"'), name + " is exported")
  }
  assert.ok(fs.existsSync(path.join(root, "src/studio-ui/primitives/StudioProgressBar.tsx")))
  assert.ok(barrel.includes('export { StudioProgressBar } from "./primitives/StudioProgressBar"'))
})

test("the active Development CPL renders every Vault composition and all four asset layouts", () => {
  const reconstruction = read("src/views/development/StudioControlsReconstructionLibrary.tsx")
  const specimens = read("src/views/development/StudioControlsCplSpecimens.tsx")
  const vaultSpecimens = read("src/views/development/StudioCplVaultCompositionsSpecimen.tsx")
  for (const name of compositions) {
    assert.ok(reconstruction.includes(name), name + " is registered in the active CPL")
    assert.ok(specimens.includes(name) || vaultSpecimens.includes(name), name + " has a live specimen")
  }
  for (const layout of ["media", "square", "tall", "half"]) assert.ok(vaultSpecimens.includes('"' + layout + '"'), layout + " asset layout is represented")
  assert.ok(reconstruction.includes("Progress & Health"))
  assert.ok(reconstruction.includes("Vault Compositions"))
})

test("three width exceptions and the scoped 1.72:1 switch rail exception are registered", () => {
  const tokens = read("src/studio-ui/tokens.ts")
  const css = read("src/styles/studio-vault-compositions.css")
  const audit = read("scripts/audit/split-icon-single-source.test.mjs")
  const controls = read("src/studio-ui/primitives/StudioControls.tsx")
  for (const name of ["progressLabel", "progressValue", "moduleTitleCount"]) assert.ok(tokens.includes(name + ":"))
  assert.ok(tokens.includes("splitSwitchRail:") && tokens.includes("widthRatio: 1.72"))
  for (const name of ["splitSwitchRail", "progressCells", "moduleTitleCount"]) assert.ok(controls.includes(name + ":"), name + " appears in the global defaults exception registry")
  assert.ok(css.includes(".vt-studio-split-switch-row [data-vt-studio-split-rail]"))
  assert.ok(audit.includes("registeredSwitchRail") && audit.includes('["width", "flex", "flex-basis"]'))
})

test("composition stylesheet is imported by the canonical Studio control entry", () => {
  assert.ok(read("src/styles/studio-control-entry.css").includes('@import "./studio-vault-compositions.css"'))
})


test("split switch, progress bar and meter row use tier-height split-shell geometry", () => {
  const css = read("src/styles/studio-vault-compositions.css")
  for (const selector of [".vt-studio-split-switch-row", ".vt-studio-progress-bar", ".vt-studio-meter-row"]) {
    assert.ok(css.includes(selector + " {"), selector + " has an explicit outer control shell")
  }
  assert.match(css, /\.vt-studio-split-switch-row[\s\S]*?height: var\(--vt-studio-control-height/)
  assert.match(css, /\.vt-studio-split-switch-row__switch[\s\S]*?height: 100%/)
  assert.match(css, /\.vt-studio-split-switch-row__thumb[\s\S]*?flex: 0 0 46%/)
  assert.match(css, /\.vt-studio-progress-bar[\s\S]*?border: var\(--vt-studio-control-stroke/)
  assert.match(css, /\.vt-studio-meter-row[\s\S]*?border: var\(--vt-studio-control-stroke/)
  assert.match(css, /\.vt-studio-progress-bar__lead[\s\S]*?flex: 0 0 var\(--vt-studio-control-height/)
  assert.match(css, /\.vt-studio-meter-row__led[\s\S]*?flex: 0 0 var\(--vt-studio-control-height/)
})


test("split switch row embeds the canonical rectangular StudioSwitch without a nested button or custom switch drawing", () => {
  const component = read("src/studio-ui/compositions/StudioSplitSwitchRow.tsx")
  const css = read("src/styles/studio-vault-compositions.css")
  assert.match(component, /import \{ StudioSplitShell, StudioSwitch \} from "\.\.\/primitives\/StudioControls"/)
  assert.match(component, /<StudioSwitch[\s\S]*?shape="rect"[\s\S]*?skin="solid"/)
  assert.match(component, /className="vt-studio-split-switch-row__primitive"/)
  assert.doesNotMatch(component, /vt-studio-split-switch-row__thumb/)
  assert.match(css, /\.vt-studio-split-switch-row \[data-vt-studio-split-rail\][\s\S]*?padding: 0 !important/)
  assert.match(css, /\.vt-studio-split-switch-row \.vt-studio-split-switch-row__primitive[\s\S]*?width: 100%[\s\S]*?height: 100%/)
})


test("the active Development CPL registers Script Assembly and the complete Vault composition set", () => {
  const reconstruction = read("src/views/development/StudioControlsReconstructionLibrary.tsx")
  const specimens = read("src/views/development/StudioControlsCplSpecimens.tsx")
  const scriptSpecimen = read("src/components/studio-hub/StudioScriptAssemblyModuleCatalogSpecimen.tsx")
  for (const subsection of ["Progress & Health", "Script Assembly & Timeline", "Vault Compositions"]) {
    assert.ok(reconstruction.includes(subsection), subsection + " subsection is mounted in the active CPL")
  }
  for (const name of ["StudioScriptAssemblyModule", "StudioProgressBar", "StudioMeterRow", "StudioSplitSwitchRow", "StudioSettingsPanel", "StudioAssetModule", "StudioStoryboardReel", "StudioAdjustmentSliders", "StudioSubToolboxMaker"]) {
    assert.ok(reconstruction.includes(name), name + " is registered in the active CPL")
  }
  for (const name of ["StudioSettingsPanel", "StudioAssetModule", "StudioStoryboardReel", "StudioAdjustmentSliders", "StudioSubToolboxMaker", "StudioScriptAssemblyModule"]) {
    assert.ok(specimens.includes(name) || scriptSpecimen.includes(name), name + " has a production-backed live specimen")
  }
})
