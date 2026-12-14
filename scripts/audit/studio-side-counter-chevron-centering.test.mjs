import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"

const root = path.resolve(import.meta.dirname, "../..")
const css = fs.readFileSync(path.join(root, "src/styles/studio-chevron-button.css"), "utf8")

test("vertically divided side-counter chevrons use the enlarged 30-percent scale", () => {
  const rule = css.match(/html body\s+\.vt-studio-side-counter__actions\s*>\s*button\s*\{([^}]*)\}/s)
  assert.ok(rule, "the shared chevron source must define a dedicated stacked-action sizing rule")
  assert.match(rule[1], /--vt-studio-stepper-icon-size:\s*calc\(var\(--vt-studio-control-height,\s*44px\)\s*\*\s*\.53\)/,
    "each up/down glyph must be 30% larger than the original .41 half-cell size")
})

test("stacked side-counter chevrons retain the same 2.5 stroke as StudioCounter and word-counter chevrons", () => {
  const rule = css.match(/html body\s+\.vt-studio-side-counter__actions\s*>\s*button\s*\{([^}]*)\}/s)
  assert.ok(rule)
  assert.match(rule[1], /--vt-studio-stepper-icon-stroke:\s*2\.5/)
})

test("horizontal and full-height chevrons retain their existing 82-percent sizing", () => {
  assert.match(css, /--vt-studio-stepper-icon-size:\s*calc\(var\(--vt-studio-control-height,\s*44px\)\s*\*\s*\.82\)/,
    "the shared full-height glyph size must remain unchanged")
})
