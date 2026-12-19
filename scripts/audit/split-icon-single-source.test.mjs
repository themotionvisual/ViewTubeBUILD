/**
 * Guard: split icon sections, square icon group sections and the text caret
 * each have exactly one controlling stylesheet.
 *
 *   src/styles/studio-split-icon-section.css  — every left / right / double
 *     split icon section (size, centring, stroke) and every
 *     StudioSquareIconButtonGroup section (row layout, 1:1 sections, radii).
 *   src/styles/studio-text-caret.css          — the wide primary block caret
 *     for every input, textarea, counter and contenteditable surface.
 *
 * Any other stylesheet that sets geometry on those targets, or declares
 * caret-color / caret-shape, fails this test.
 */
import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"

const root = path.resolve(import.meta.dirname, "../..")
const src = path.join(root, "src")
const SPLIT = "src/styles/studio-split-icon-section.css"
const CARET = "src/styles/studio-text-caret.css"
const IGNORE = new Set([SPLIT, CARET, "src/components/brain/brain-hub-redesign/brain-hub-shell.css"])

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  const p = path.join(dir, e.name)
  if (e.isDirectory()) return e.name === "node_modules" ? [] : walk(p)
  return [p]
})
const rel = (p) => path.relative(root, p).split(path.sep).join("/")
const cssFiles = walk(src).filter((p) => p.endsWith(".css")).map(rel).filter((p) => !IGNORE.has(p))
const read = (p) => fs.readFileSync(path.join(root, p), "utf8")

const BOX = ["display", "place-items", "align-items", "justify-content", "align-self", "justify-self", "width", "min-width", "max-width",
  "height", "min-height", "max-height", "padding", "line-height", "aspect-ratio", "flex", "flex-basis"]
const ICON = [...BOX, "margin", "stroke-width", "transform", "translate", "scale", "vertical-align"]
const GROUP = [...BOX, "margin", "flex-direction", "flex-wrap", "gap", "border", "border-right", "border-left", "border-radius",
  "border-top-left-radius", "border-top-right-radius", "border-bottom-left-radius", "border-bottom-right-radius", "grid-template-columns", "grid-auto-flow"]

const RAIL = /(\[data-vt-studio-split-rail\]|\.vt-studio-dropdown-split-rail|\.vt-studio-(split-left|split-right|double-split)-badge__rail|\.vt-studio-split-left-dropdown__rail|\.vt-studio-split-rail(?![-\w])|\[data-vt-split-icon(-section)?\])/
const TXTICON = /(\.vt-studio-side-text-input__icon(-button)?\b|\[data-vt-studio-split-text-rail-icon\]|\[data-vt-studio-side-text-counter-icon\])/
const NONICON = /(counter(?!-icon)|value-toggle|stepper|slider|__value|split-field|split-label)/

const stripNot = (s) => s.replace(/:not\((?:[^()]|\([^()]*\))*\)/g, "")
const lastCompound = (sel) => {
  let depth = 0; let cur = ""; const parts = []
  for (const ch of sel) {
    if ("([".includes(ch)) depth++
    if (")]".includes(ch)) depth--
    if (depth === 0 && " >+~".includes(ch)) { if (cur.trim()) parts.push(cur.trim()); cur = "" } else cur += ch
  }
  if (cur.trim()) parts.push(cur.trim())
  return parts.at(-1) || ""
}
const splitList = (s) => { const out = []; let depth = 0; let cur = ""
  for (const ch of s) { if ("([".includes(ch)) depth++; if (")]".includes(ch)) depth--; if (ch === "," && depth === 0) { out.push(cur); cur = "" } else cur += ch }
  out.push(cur); return out.map((x) => x.trim()).filter(Boolean) }

const classify = (raw) => {
  if (raw.includes("vt-complete-catalog")) return null // frozen hard-coded reference baseline
  const sel = stripNot(raw); const subj = lastCompound(sel)
  if (sel.includes("square-icon-button-group")) return /svg/.test(subj) ? "icon" : "group"
  if (/(^|[\s(,:])svg\b/.test(subj) && (RAIL.test(sel) || TXTICON.test(sel))) return "icon"
  if (TXTICON.test(subj) && !/svg/.test(subj)) return "box"
  if (RAIL.test(subj) && !NONICON.test(sel)) return "box"
  return null
}

/** Flat list of { selector, body } for every style rule (nested at-rules included). */
const rules = (css) => {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, "")
  const out = []; const re = /([^{}]+)\{([^{}]*)\}/g; let m
  while ((m = re.exec(text))) {
    const selector = m[1].trim()
    if (selector.startsWith("@") || /^(from|to|\d+%)/.test(selector)) continue
    out.push({ selector, body: m[2] })
  }
  return out
}
const props = (body) => body.split(";").map((d) => d.split(":")[0].trim().toLowerCase()).filter(Boolean)

test("split icon sections and icon-group sections take geometry only from studio-split-icon-section.css", () => {
  const offenders = []
  for (const file of cssFiles) {
    for (const { selector, body } of rules(read(file))) {
      const declared = props(body)
      for (const sel of splitList(selector)) {
        const kind = classify(sel)
        if (!kind) continue
        const banned = kind === "box" ? BOX : kind === "icon" ? ICON : GROUP
        const hits = declared.filter((p) => banned.includes(p))
        const registeredSwitchRail = sel.includes(".vt-studio-split-switch-row") &&
          sel.includes("[data-vt-studio-split-rail]") &&
          hits.length > 0 && hits.every(property => ["width", "flex", "flex-basis"].includes(property))
        if (hits.length && !registeredSwitchRail) offenders.push(`${file}: ${sel.slice(0, 120)} -> ${hits.join(", ")}`)
      }
    }
  }
  assert.deepEqual(offenders, [], `Move these declarations into ${SPLIT}:\n${offenders.join("\n")}`)
})

test("square icon group geometry has one palette-colored owner", () => {
  const entry = read("src/styles/studio-control-entry.css")
  const imports = [...entry.matchAll(/@import\s+"([^"]+)"/g)].map((m) => m[1])
  assert.ok(!imports.includes("./studio-square-icon-group-dividers.css"),
    "the separate divider sheet must not compete with the canonical split-icon owner")
  assert.equal(fs.existsSync(path.join(root, "src/styles/studio-square-icon-group-dividers.css")), false,
    "the duplicate square-icon group stylesheet must be retired")

  const groupRules = rules(read(SPLIT)).filter(({ selector }) => selector.includes("square-icon-button-group"))
  const borderDeclarations = groupRules.flatMap(({ body }) => body.split(";"))
    .map((declaration) => declaration.trim())
    .filter((declaration) => /^border(?:-(?:left|right|top|bottom))?\\s*:/i.test(declaration))
  assert.ok(borderDeclarations.some((declaration) => /^border\\s*:[^;]*#000(?:000)?\\b/i.test(declaration)),
    "the square icon group must have one black outer perimeter")
  assert.ok(borderDeclarations.some((declaration) => /^border-(?:left|right)\\s*:[^;]*#000(?:000)?\\b/i.test(declaration)),
    "the square icon group must use black internal dividers")
  assert.ok(borderDeclarations.every((declaration) => /#000(?:000)?\\b/i.test(declaration) || /:\\s*0(?:px)?\\s*$/i.test(declaration)),
    "square icon group borders must not fall back to the orange/secondary pair")
})

test("caret-color and caret-shape are declared only in studio-text-caret.css", () => {
  const offenders = []
  for (const file of cssFiles) {
    const text = read(file).replace(/\/\*[\s\S]*?\*\//g, "")
    if (/(^|[;{\s])caret-(color|shape)\s*:/m.test(text)) offenders.push(file)
  }
  const tsx = walk(src).filter((p) => /\.(tsx|ts)$/.test(p) && !/\.test\./.test(p))
  for (const p of tsx) if (/caretColor\s*:/.test(fs.readFileSync(p, "utf8"))) offenders.push(rel(p))
  assert.deepEqual(offenders, [])
  const caret = read(CARET)
  assert.match(caret, /caret-shape:\s*block/)
  assert.match(caret, /caret-color:\s*var\(--vt-text-caret-color\)/)
  assert.match(caret, /--vt-text-caret-color:\s*var\(--vt-field-primary/)
})

test("single sources are imported last by the studio entry and globally by index.css", () => {
  const entry = read("src/styles/studio-control-entry.css")
  const imports = [...entry.matchAll(/@import\s+"([^"]+)"/g)].map((m) => m[1])
  // The geometry owners are ordered relative to each other, not literally last:
  // split perimeters and the data-visual module sheet were appended after the
  // caret layer, so pin the order instead of the tail positions.
  const at = (name) => imports.indexOf(name)
  assert.ok(at("./studio-control-requested-refinements-2026-12-09.css") >= 0, "requested refinements must remain registered")
  assert.ok(at("./studio-control-requested-refinements-2026-12-09.css") < at("./studio-split-icon-section.css"), "canonical geometry follows correction layers")
  assert.ok(at("./studio-split-icon-section.css") >= 0, "split icon sheet must be imported by the control entry")
  assert.ok(at("./studio-split-icon-section.css") < at("./studio-split-button-geometry.css"), "split perimeters follow the icon sheet")
  assert.ok(at("./studio-split-button-geometry.css") < at("./studio-text-caret.css"), "the caret remains the final field layer")
  assert.match(read("src/index.css"), /@import\s+"\.\/styles\/studio-text-caret\.css"/)
  assert.ok(!fs.existsSync(path.join(src, "styles/studio-control-corrections-10-31-1.css")), "duplicate corrections sheet must stay deleted")
})

test("split families render rails through StudioSplitIconSection and the icon group has no inline geometry", () => {
  const controls = read("src/studio-ui/primitives/StudioControls.tsx")
  assert.match(controls, /export const StudioSplitIconSection/)
  for (const family of ["StudioSplitShell", "StudioDoubleSplitButton", "StudioSplitRightButton"]) {
    const start = controls.indexOf(`export const ${family}`)
    const body = controls.slice(start, controls.indexOf("\nexport ", start + 10))
    assert.match(body, /<StudioSplitIconSection/, `${family} must use StudioSplitIconSection`)
    assert.doesNotMatch(body, /<span[^>]*data-vt-studio-split-rail/, `${family} must not hand-write rail spans`)
  }
  assert.match(read("src/studio-ui/primitives/StudioResourceSplitButton.tsx"), /<StudioSplitIconSection/)
  const g = controls.indexOf("export const StudioSquareIconButtonGroup")
  const group = controls.slice(g, controls.indexOf("StudioSquareIconButtonGroup.displayName", g))
  assert.doesNotMatch(group, /style=\{\{|style:\s*\{/, "StudioSquareIconButtonGroup must not set inline geometry")
  assert.match(group, /data-vt-icon-section/)
})
