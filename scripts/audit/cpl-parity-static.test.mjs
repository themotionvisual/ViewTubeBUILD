// Static (no browser) CPL checks. Run: node --test scripts/audit/cpl-parity-static.test.mjs
import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

const barrel = readFileSync("src/studio-ui/index.ts", "utf8")
const taxonomy = readFileSync("src/components/studio-hub/confirmedCatalogTaxonomy.ts", "utf8")

const valueExports = () => {
  const names = new Set()
  const noTypes = barrel.replace(/export\s+type\s*\{[^}]*\}\s*from\s*"[^"]*"\s*;?/g, "")
  for (const m of noTypes.matchAll(/export\s*\{([^}]*)\}\s*from/g)) {
    for (const part of m[1].split(",")) {
      const t = part.trim(); if (!t) continue
      const alias = t.split(/\s+as\s+/); names.add((alias[1] ?? alias[0]).trim())
    }
  }
  return names
}

const arrayBlock = (name) => {
  const start = taxonomy.indexOf(name); const end = taxonomy.indexOf("] as const", start)
  return [...taxonomy.slice(start, end).matchAll(/"([A-Za-z0-9_]+)"/g)].map((m) => m[1])
}

const KNOWN_STALE_NON_SPECIMEN = new Set(["STUDIO_CONTROL_GLOBAL_RULE_EXCEPTIONS", "useStudioInteractionFocus"]) // remove in Phase 6 (D7)

test("every required catalog export is exported by the barrel", () => {
  const exported = valueExports()
  const required = arrayBlock("CONFIRMED_CATALOG_REQUIRED_EXPORTS")
  assert.ok(required.length > 50)
  assert.deepEqual(required.filter((n) => !exported.has(n)), [])
})

test("non-specimen register has no unknown stale entries", () => {
  const exported = valueExports()
  const block = taxonomy.slice(taxonomy.indexOf("CONFIRMED_CATALOG_NON_SPECIMEN_EXPORTS"))
  const keys = [...block.matchAll(/^\s{2}([A-Za-z0-9_]+):\s*"/gm)].map((m) => m[1])
  const stale = keys.filter((k) => !exported.has(k) && !KNOWN_STALE_NON_SPECIMEN.has(k))
  assert.deepEqual(stale, [])
})

test("unsorted never silently falls back to Compositions", () => {
  assert.match(taxonomy, /return "unsorted"/)
})

test("browser probe waits for the lazy-loaded confirmed track", () => {
  const probe = readFileSync("scripts/audit/cpl-parity-probe.mjs", "utf8")
  assert.match(probe, /waitForSelector.*data-vt-library-track.*data-vt-confirmed-representatives/)
  assert.match(probe, /data-vt-library-track=['"]confirmed/)
})

test("browser probe measures the primitive control, not only its specimen wrapper", () => {
  const probe = readFileSync("scripts/audit/cpl-parity-probe.mjs", "utf8")
  assert.match(probe, /data-vt-studio-control/)
  assert.match(probe, /Number\.parseFloat\(getComputedStyle\(target\)\.height\)/)
  assert.match(probe, /LAYOUT_PROPS/)
})

test("browser probe refuses to call wrapper fallbacks confirmed parity matches", () => {
  const probe = readFileSync("scripts/audit/cpl-parity-probe.mjs", "utf8")
  assert.match(probe, /UNVERIFIED_TARGET/)
  assert.match(probe, /semanticSignature/)
  assert.match(probe, /MISMATCHED_TARGET/)
})

test("specimen pairing uses measured control height as its tier, not authored size attributes", () => {
  const probe = readFileSync("scripts/audit/cpl-parity-probe.mjs", "utf8")
  assert.match(probe, /Number\.parseFloat\(getComputedStyle\(target\)\.height\)/)
  assert.match(probe, /measuredTier/)
  assert.match(probe, /data-vt-library-component.*measuredTier/)
  assert.doesNotMatch(probe, /target\.getAttribute\([\"']data-size[\"']\).*\|\|/)
})

test("browser probe uses component-specific targets and semantic variants", () => {
  const probe = readFileSync("scripts/audit/cpl-parity-probe.mjs", "utf8")
  assert.match(probe, /StudioArrowToggle:.*vt-studio-value-toggle__face/)
  assert.match(probe, /StudioSlider:.*input\[type=/)
  assert.match(probe, /eventKind: specimen\.getAttribute\("data-event-kind"\)/)
  assert.match(probe, /name === "StudioSlider" \? props\.filter/)
})


test("browser probe expands collapsed specimen groups before measuring tiers", () => {
  const probe = readFileSync("scripts/audit/cpl-parity-probe.mjs", "utf8")
  assert.match(probe, /querySelectorAll\(["']details["']\).*details\.open = true/)
})


test("browser probe maps all known visual and interactive specimen roots", () => {
  const probe = readFileSync("scripts/audit/cpl-parity-probe.mjs", "utf8")
  for (const selector of [
    "vt-studio-split-rail", "vt-studio-closeable-badge", "vt-studio-spectrum-tag",
    "vt-studio-spectrum-icon", "vt-studio-icon-badge", "vt-studio-led-badge-tab",
    "vt-studio-brain-status", "vt-studio-brain-status-badge", "vt-studio-component-grid",
    "vt-studio-component-grid__cell",
    "vt-studio-calendar-event-chip", "vt-studio-calendar-multi-day-bar",
    "vt-studio-calendar-thumbnail-event-chip", "vt-studio-calendar-media-rail",
    "vt-studio-video-catalog-standin",
  ]) assert.ok(probe.includes(selector), `missing semantic target ${selector}`)
})

test("browser probe separates composition-context differences from primitive style drift", () => {
  const probe = readFileSync("scripts/audit/cpl-parity-probe.mjs", "utf8")
  assert.match(probe, /presentationContext/)
  assert.match(probe, /CONTEXT_MISMATCH/)
  for (const field of ["size:", "spectrum:", "shape:", "tone:", "appearance:", "status:", "active:"]) {
    assert.ok(probe.includes(field), `missing semantic variant field ${field}`)
  }
})
