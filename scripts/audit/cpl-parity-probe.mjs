// Phase 0 probe: compares canonical primitive controls in Representatives with family modules.
// Usage: node scripts/audit/cpl-parity-probe.mjs <url> [outFile]
// Requires Playwright and the running app. The Development route is lazy-loaded.
// Specimen identity: component name + measured rendered control-height tier.
import { writeFileSync } from "node:fs"

const url = process.argv[2]
const out = process.argv[3] ?? "cpl-parity-matrix.json"
if (!url) { console.error("usage: cpl-parity-probe.mjs <url> [outFile]"); process.exit(2) }

// Style parity excludes width/height because those are affected by the containing layout.
// Keep them in the report as geometry observations, not as style-divergence gates.
const PROPS = ["borderTopWidth", "borderTopColor", "borderTopLeftRadius", "backgroundColor", "color", "fontSize", "fontWeight", "letterSpacing", "boxShadow", "outlineWidth", "outlineColor", "transitionDuration", "paddingLeft", "paddingRight"]
const LAYOUT_PROPS = ["height", "width"]

const { chromium } = await import("playwright")
const browser = await chromium.launch()
const results = []
let failure = null
for (const viewport of [{ width: 1280, height: 900 }, { width: 390, height: 844 }]) {
  const page = await browser.newPage({ viewport })
  try {
    await page.goto(url, { waitUntil: "networkidle" })
    // AppRoutes lazy-loads DevelopmentPage; networkidle can occur while its fallback is still rendered.
    await page.waitForSelector('[data-vt-library-track="confirmed"] [data-vt-confirmed-representatives="true"]', { timeout: 60000 })
    // Expand specimen groups before measuring; closed details report zero-height controls.
    await page.evaluate(() => document.querySelectorAll("details").forEach((details) => { details.open = true }))
    const report = await page.evaluate(({ props = [], layoutProps = [] } = {}) => {
      if (!Array.isArray(props) || !Array.isArray(layoutProps)) return { error: `invalid style property configuration: props=${typeof props}, layoutProps=${typeof layoutProps}` }
      const track = document.querySelector('[data-vt-library-track="confirmed"]')
      if (!track) return { error: "confirmed library track not found" }
      const reps = track.querySelector('[data-vt-confirmed-representatives="true"]')
      if (!reps) return { error: "no Representatives container found inside confirmed track" }
      const innermost = [...track.querySelectorAll("[data-vt-library-component]")].filter((el) => {
        const name = el.getAttribute("data-vt-library-component")
        return !el.querySelector(`[data-vt-library-component="${name}"]`)
      })
      // Composite controls need a stable visual target; measuring their shell can
      // report inherited typography instead of the control users actually see.
      const TARGET_SELECTORS = {
        StudioSplitIconSection: "[data-vt-studio-split-rail]",
        StudioCloseableBadge: ".vt-studio-closeable-badge",
        StudioSpectrumTag: ".vt-studio-spectrum-tag",
        StudioSpectrumIcon: ".vt-studio-spectrum-icon",
        StudioMetricIcon: ".vt-studio-spectrum-icon",
        StudioIconBadge: ".vt-studio-icon-badge",
        StudioLedBadgeTab: ".vt-studio-led-badge-tab",
        StudioBrainStatusIndicator: ".vt-studio-brain-status",
        StudioBrainStatusBadge: ".vt-studio-brain-status-badge",
        StudioComponentGrid: ".vt-studio-component-grid",
        StudioComponentGridCell: ".vt-studio-component-grid__cell",
        StudioComponentGridRow: ".vt-studio-component-grid__cell",
        StudioCalendarEventChip: ".vt-studio-calendar-event-chip",
        StudioCalendarMultiDayBar: ".vt-studio-calendar-multi-day-bar",
        StudioCalendarThumbnailEventChip: ".vt-studio-calendar-thumbnail-event-chip",
        StudioCalendarMediaRail: ".vt-studio-calendar-media-rail",
        StudioVideoStandIn: ".vt-studio-video-catalog-standin",
        StudioArrowToggle: ".vt-studio-value-toggle__face",
        StudioCounter: ".vt-studio-side-counter__value, .vt-studio-counter__value, .vt-studio-double-side-counter__value",
        StudioSlider: 'input[type="range"]',
        StudioCalendarEventChip: ".vt-studio-calendar-event-chip",
      }
      const targetFor = (el, name) => {
        const selector = TARGET_SELECTORS[name]
        const semantic = selector && (el.matches(selector) ? el : el.querySelector(selector))
        if (semantic) return { element: semantic, kind: "semantic-selector" }
        const marked = el.matches('[data-vt-studio-control="true"]')
          ? el
          : el.querySelector('[data-vt-studio-control="true"]')
        if (marked) return { element: marked, kind: "control-marker" }
        return { element: el, kind: "wrapper-fallback" }
      }
      const semanticSignature = (target, specimen, includePresentationContext = true) => {
        const signature = {
        tag: target.tagName,
        type: target.getAttribute("type") ?? "",
        role: target.getAttribute("role") ?? "",
        variant: [...target.classList].filter((name) => /^(is-checkbox|is-radio|is-rect|is-round|is-mini|is-standard|is-compact)$/.test(name)).sort(),
        controlFamily: target.getAttribute("data-vt-studio-control-family") ?? "",
        fieldKind: target.getAttribute("data-vt-field-kind") ?? "",
        controlVariant: target.getAttribute("data-variant") ?? "",
        semanticTag: target.getAttribute("data-tag") ?? "",
        size: target.getAttribute("data-size") ?? specimen.getAttribute("data-size") ?? "",
        spectrum: target.getAttribute("data-spectrum") ?? "",
        shape: target.getAttribute("data-shape") ?? "",
        tone: target.getAttribute("data-tone") ?? "",
        appearance: target.getAttribute("data-appearance") ?? "",
        status: target.getAttribute("data-status") ?? "",
        active: target.getAttribute("data-active") ?? "",
        eventKind: specimen.getAttribute("data-event-kind") ?? "",
        eventStatus: specimen.getAttribute("data-event-status") ?? "",
        calendarSize: specimen.getAttribute("data-calendar-size") ?? "",
        selected: specimen.getAttribute("data-selected") ?? "",
        }
        if (includePresentationContext) {
          // Composition-only modifiers alter the outer control's appearance and must
          // not be mistaken for primitive drift when the other specimen is standalone.
          signature.presentationContext = target.classList.contains("vt-studio-publishing-card__upload") ? "publishing-card" : "standalone"
        }
        return JSON.stringify(signature)
      }
      // Authored size attributes are inconsistent across the two specimen surfaces.
      // The rendered control height is the common observable tier contract.
      const measuredTier = (target) => {
        const height = Number.parseFloat(getComputedStyle(target).height)
        return Number.isFinite(height) && height > 0 ? `${Math.round(height * 10) / 10}px` : "unmeasurable"
      }
      const key = (el, target) => `${el.getAttribute("data-vt-library-component")}|${measuredTier(target)}`
      const pick = (el, names) => {
        const cs = getComputedStyle(el)
        return Object.fromEntries(names.map((name) => [name, cs[name]]))
      }
      const inReps = new Map()
      const inModules = new Map()
      let controlTargets = 0
      let wrapperFallbacks = 0
      let duplicateKeys = 0
      const addSpecimen = (bucket, specimen) => {
        const name = specimen.getAttribute("data-vt-library-component")
        const resolved = targetFor(specimen, name)
        const target = resolved.element
        const hasControl = resolved.kind !== "wrapper-fallback"
        if (hasControl) controlTargets += 1
        else wrapperFallbacks += 1
        const specimenKey = key(specimen, target)
        const signature = semanticSignature(target, specimen)
        const baseSignature = semanticSignature(target, specimen, false)
        // A native range input has no rendered text. Its inherited font metrics are
        // not part of the slider's visual contract and must not create false diffs.
        const comparedProps = name === "StudioSlider" ? props.filter((prop) => !["fontSize", "fontWeight", "letterSpacing"].includes(prop)) : props
        const entries = bucket.get(specimenKey) ?? []
        if (entries.some((entry) => entry.signature === signature)) { duplicateKeys += 1; return }
        entries.push({
          signature,
          baseSignature,
          verified: hasControl,
          measuredTier: measuredTier(target),
          comparedProps,
          style: pick(target, comparedProps),
          layout: pick(target, layoutProps),
          target: { tag: target.tagName, kind: resolved.kind, signature, measuredTier: measuredTier(target), className: typeof target.className === "string" ? target.className : "" },
        })
        bucket.set(specimenKey, entries)
      }
      for (const specimen of innermost) addSpecimen(reps.contains(specimen) ? inReps : inModules, specimen)
      if (!inReps.size) return { error: "zero Representatives specimens matched data-vt-library-component" }
      if (!inModules.size) return { error: "zero module specimens matched data-vt-library-component inside confirmed track" }
      const rows = []
      const matchedModules = new Set()
      for (const [specimenKey, representatives] of inReps) {
        const modules = inModules.get(specimenKey) ?? []
        for (const representative of representatives) {
          if (!representative.verified) {
            rows.push({ key: specimenKey, status: "UNVERIFIED_TARGET", target: representative.target })
            continue
          }
          if (!modules.length) { rows.push({ key: specimenKey, status: "MISSING_IN_MODULES", target: representative.target }); continue }
          const module = modules.find((candidate) => candidate.verified && candidate.signature === representative.signature)
          if (!module) {
            const contextOnlyMatch = modules.find((candidate) => candidate.verified && candidate.baseSignature === representative.baseSignature)
            if (contextOnlyMatch) {
              matchedModules.add(contextOnlyMatch)
              rows.push({ key: specimenKey, status: "CONTEXT_MISMATCH", reason: "same semantic control, different composition presentation context", target: representative.target, moduleTarget: contextOnlyMatch.target })
              continue
            }
            const verifiedModules = modules.filter((candidate) => candidate.verified)
            rows.push({ key: specimenKey, status: verifiedModules.length ? "MISMATCHED_TARGET" : "UNVERIFIED_TARGET", target: representative.target, moduleTargets: modules.map((candidate) => candidate.target) })
            continue
          }
          matchedModules.add(module)
          const changed = representative.comparedProps.filter((prop) => representative.style[prop] !== module.style[prop]).map((prop) => ({ prop, representative: representative.style[prop], module: module.style[prop] }))
          const layoutChanged = layoutProps.filter((prop) => representative.layout[prop] !== module.layout[prop]).map((prop) => ({ prop, representative: representative.layout[prop], module: module.layout[prop] }))
          rows.push({ key: specimenKey, status: changed.length ? "DIVERGENT" : "MATCH", changed, layoutChanged, targets: { representative: representative.target, module: module.target } })
        }
      }
      for (const [specimenKey, modules] of inModules) {
        for (const module of modules) {
          if (!matchedModules.has(module)) rows.push({ key: specimenKey, status: module.verified ? "MISSING_IN_REPRESENTATIVES" : "UNVERIFIED_TARGET", target: module.target })
        }
      }
      if (!rows.some((row) => row.status === "MATCH" || row.status === "DIVERGENT")) return { error: "no verified key shared by Representatives and confirmed family modules" }
      return { rows, counts: { representatives: [...inReps.values()].reduce((sum, entries) => sum + entries.length, 0), modules: [...inModules.values()].reduce((sum, entries) => sum + entries.length, 0), controlTargets, wrapperFallbacks, duplicateKeys } }
    }, { props: PROPS, layoutProps: LAYOUT_PROPS })
    if (report.error) { failure = `${viewport.width}px: ${report.error}`; break }
    results.push({ viewport, ...report })
  } catch (error) {
    failure = `${viewport.width}px: ${error instanceof Error ? error.message : String(error)}`
    break
  } finally {
    await page.close()
  }
}
await browser.close()
if (failure) { console.error(`PROBE FAILED: ${failure}. No matrix written.`); process.exit(1) }
writeFileSync(out, JSON.stringify(results, null, 2))
for (const result of results) {
  const counts = result.rows.reduce((acc, row) => ({ ...acc, [row.status]: (acc[row.status] ?? 0) + 1 }), {})
  console.log(`${result.viewport.width}px reps=${result.counts.representatives} modules=${result.counts.modules}`, JSON.stringify(counts), `controlTargets=${result.counts.controlTargets} wrapperFallbacks=${result.counts.wrapperFallbacks} duplicateKeys=${result.counts.duplicateKeys}`)
}
console.log(`wrote ${out}`)
