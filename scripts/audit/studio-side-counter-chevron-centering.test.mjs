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

// 2026-12-16 notebook: stacked chevrons must match the rendered weight of the left/right
// bar-toggle chevrons (2.5 stroke in an .82 box), so the stroke scales by .82 / .41.
test("stacked side-counter chevrons match the rendered weight of the full-height chevrons", () => {
  const rule = css.match(/html body\s+\.vt-studio-side-counter__actions\s*>\s*button\s*\{([^}]*)\}/s)
  assert.ok(rule)
  assert.match(rule[1], /--vt-studio-stepper-icon-stroke:\s*calc\(2\.5\s*\*\s*\.82\s*\/\s*\.41\)/,
    "stacked chevron stroke must be the full-height stroke scaled by the glyph size ratio")
})

test("horizontal and full-height chevrons retain their existing 82-percent sizing", () => {
  assert.match(css, /--vt-studio-stepper-icon-size:\s*calc\(var\(--vt-studio-control-height,\s*44px\)\s*\*\s*\.82\)/,
    "the shared full-height glyph size must remain unchanged")
})

test("dropdown and disclosure chevrons use the full-height chevron size and stroke with a press pop", () => {
  const motion = fs.readFileSync(path.join(root, "src/styles/studio-chevron-motion.css"), "utf8")
  assert.match(motion, /--vt-chevron-glyph-ratio:\s*\.82/)
  assert.match(motion, /--vt-chevron-stroke:\s*2\.5/)
  assert.match(motion, /@keyframes vt-studio-chevron-pop/)
  assert.doesNotMatch(motion, /--vt-split-icon-stroke/, "dropdown chevrons must not use the old split icon stroke")
})
