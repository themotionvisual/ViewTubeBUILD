/**
 * Guard: Studio text tracking is zero.
 *
 * The Studio control system sets no tracking anywhere. Every `letter-spacing`
 * declaration in `src/styles/studio-*.css` must resolve to `0`, `normal`,
 * `inherit`, or the canonical `--vt-studio-control-letter-spacing` token —
 * which is itself pinned at 0 in `studio-control-system.css`.
 *
 * TypeScript tokens in `src/studio-ui/tokens.ts` must agree: every
 * `letterSpacing` value is 0 so generated stylesheets inherit the same policy.
 */
import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"

const root = path.resolve(import.meta.dirname, "../..")
const stylesDir = path.join(root, "src", "styles")

const studioSheets = fs
  .readdirSync(stylesDir)
  .filter((name) => name.startsWith("studio-") && name.endsWith(".css"))
  .map((name) => path.join(stylesDir, name))

const ALLOWED = new Set(["0", "normal", "inherit", "initial", "unset"])

/** Every custom property declared by a Studio stylesheet, for one-hop resolution. */
const tokenValues = new Map()
for (const sheet of studioSheets) {
  const css = fs.readFileSync(sheet, "utf8")
  for (const match of css.matchAll(/(--[\w-]+)\s*:\s*([^;}]+)/g)) tokenValues.set(match[1], match[2].trim())
}

/** Resolve a declared value to a literal, following `var()` one hop at a time. */
const resolveTracking = (value, depth = 0) => {
  const bare = value.replace(/\s*!important\s*$/i, "").trim()
  if (depth > 4) return bare
  const varMatch = bare.match(/^var\(\s*(--[\w-]+)\s*(?:,\s*([^)]+))?\)$/)
  if (!varMatch) return bare
  const [, name, fallback] = varMatch
  const declared = tokenValues.get(name)
  if (declared === undefined) return fallback ? resolveTracking(fallback, depth + 1) : bare
  return resolveTracking(declared, depth + 1)
}

test("no Studio stylesheet declares non-zero letter-spacing", () => {
  const offenders = []
  for (const sheet of studioSheets) {
    if (path.basename(sheet) === "studio-control-vars.generated.css") continue
    const css = fs.readFileSync(sheet, "utf8")
    const re = /letter-spacing\s*:\s*([^;}]+)/gi
    let match
    while ((match = re.exec(css))) {
      const value = match[1].trim()
      const resolved = resolveTracking(value)
      if (!ALLOWED.has(resolved)) offenders.push(`${path.basename(sheet)}: letter-spacing: ${value} → ${resolved}`)
    }
  }
  assert.deepEqual(offenders, [], `Studio text tracking must stay 0:\n${offenders.join("\n")}`)
})

test("the canonical tracking token is zero", () => {
  const system = fs.readFileSync(path.join(stylesDir, "studio-control-system.css"), "utf8")
  const token = system.match(/--vt-studio-control-letter-spacing\s*:\s*([^;}]+)/)
  assert.ok(token, "studio-control-system.css must declare --vt-studio-control-letter-spacing")
  assert.equal(token[1].trim(), "0")
})

test("Studio type tokens carry zero tracking", () => {
  const tokens = fs.readFileSync(path.join(root, "src", "studio-ui", "tokens.ts"), "utf8")
  const values = [...tokens.matchAll(/letterSpacing\s*:\s*([^,\n}]+)/g)].map((match) => match[1].trim())
  assert.ok(values.length > 0, "tokens.ts must declare letterSpacing")
  assert.deepEqual([...new Set(values)], ["0"])
})
