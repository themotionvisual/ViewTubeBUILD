import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"

const root = path.resolve(import.meta.dirname, "../..")
const css = fs.readFileSync(path.join(root, "src/styles/studio-chevron-button.css"), "utf8")

test("vertically divided side-counter chevrons size to their own half-height cells", () => {
  const rule = css.match(/html body\s+\.vt-studio-side-counter__actions\s*>\s*button\s*\{([^}]*)\}/s)
  assert.ok(rule, "the shared chevron source must define a dedicated stacked-action sizing rule")
  assert.match(rule[1], /--vt-studio-stepper-icon-size:\s*calc\(var\(--vt-studio-control-height,\s*44px\)\s*\*\s*\.41\)/,
    "each up/down glyph must use the restored half-cell size")
})

test("stacked side-counter chevrons inherit the canonical shared stroke", () => {
  const rule = css.match(/html body\\s+\\.vt-studio-side-counter__actions\\s*>\\s*button\\s*\\{([^}]*)\\}/s)
  assert.ok(rule)
  assert.doesNotMatch(rule[1], /--vt-studio-stepper-icon-stroke/,
    "stacked chevrons must not introduce a second stroke override")
})

test("horizontal and full-height chevrons retain their existing 82-percent sizing", () => {
  assert.match(css, /--vt-studio-stepper-icon-size:\s*calc\(var\(--vt-studio-control-height,\s*44px\)\s*\*\s*\.82\)/,
    "the shared full-height glyph size must remain unchanged")
})
