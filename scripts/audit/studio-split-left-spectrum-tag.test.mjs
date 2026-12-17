import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"

const root = path.resolve(import.meta.dirname, "../..")
const read = file => fs.readFileSync(path.join(root, file), "utf8")

test("split-left spectrum tag owns its geometry and reuses the spectrum colour resolver", () => {
  const tsx = read("src/studio-ui/primitives/StudioSplitLeftSpectrumTag.tsx")
  const css = read("src/styles/studio-split-left-spectrum-tag.css")
  assert.match(tsx, /getAlphabeticalSpectrumColor/)
  assert.match(tsx, /--vt-spectrum-tag-color/)
  assert.doesNotMatch(tsx, /"vt-studio-spectrum-tag"/, "must not borrow the shared tag class")
  assert.match(css, /--vt-sl-tag-h:\s*16px/)
  assert.match(css, /is-20px[\s\S]*--vt-sl-tag-h:\s*20px/)
  assert.match(css, /color-mix\(in srgb, var\(--vt-spectrum-tag-text\) 50%, var\(--vt-spectrum-tag-fill\)\)/)
  assert.match(css, /letter-spacing:\s*0/)
})

test("video catalog rows use the split-left tags with icon + value only", () => {
  const tsx = read("src/studio-ui/primitives/StudioVideoCatalogDropdown.tsx")
  assert.match(tsx, /StudioSplitLeftSpectrumTag/)
  assert.match(tsx, /<Eye /)
  assert.match(tsx, /<Clock /)
  assert.match(tsx, /<Calendar /)
  assert.doesNotMatch(tsx, /\} VIEWS`/, "the word views must not appear in the tag text")
})
