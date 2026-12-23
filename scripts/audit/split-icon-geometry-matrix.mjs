#!/usr/bin/env node
/**
 * Split icon section + square icon group + text caret geometry matrix.
 *
 * Usage:
 *   npx vite --port 5191 &
 *   node scripts/audit/split-icon-geometry-matrix.mjs http://127.0.0.1:5191 ./split-icon-shots/run
 *
 * Opens /studio (all three component-library tracks expanded) plus several
 * production pages at desktop and mobile widths and writes metrics.json:
 *   - every split icon section: section size, icon box size vs the
 *     --vt-split-icon-size token, icon-box and drawn-glyph centre offsets;
 *   - every StudioSquareIconButtonGroup: row/column direction, section sizes,
 *     per-corner radii;
 *   - every editable text field: caret colour vs the field primary colour and
 *     caret-shape.
 * A summary of violations is printed; exit code 1 when any are found.
 */
import fs from "node:fs"
import path from "node:path"
import { chromium } from "playwright"

const baseUrl = process.argv[2] || "http://127.0.0.1:5191"
const outDir = path.resolve(process.argv[3] || "split-icon-shots")
fs.mkdirSync(outDir, { recursive: true })

const PAGES = ["/studio", "/ai-brain", "/brain-controls", "/video-publisher", "/script-architect", "/projects", "/vault"]
const VIEWPORTS = [
  { id: "desktop", width: 1440, height: 900 },
  { id: "mobile", width: 390, height: 844 },
]

const collect = () => {
  const round = (n) => Math.round(n * 10) / 10
  const familyOf = (el) => {
    const host = el.closest("[data-vt-library-component],[data-vt-studio-play-pause],.vt-studio-dropdown,button[data-vt-studio-button],[data-vt-studio-split-shell]")
    if (!host) return "unknown"
    if (host.matches("[data-vt-studio-play-pause]")) return "StudioPlayPauseButton"
    if (host.matches(".vt-studio-dropdown")) return "StudioDropdown"
    const name = host.getAttribute("data-vt-library-component")
    if (name) return name + (host.getAttribute("data-split") ? ":" + host.getAttribute("data-split") : "")
    return String(host.className || "").split(" ").find(c => c.startsWith("vt-studio")) || host.tagName.toLowerCase()
  }
  const visible = (r) => r.width > 0 && r.height > 0
  const sections = []
  document.querySelectorAll("[data-vt-studio-split-rail], .vt-studio-dropdown-split-rail").forEach((rail) => {
    if (rail.closest(".vt-complete-catalog")) return // frozen hard-coded baseline
    const r = rail.getBoundingClientRect()
    if (!visible(r)) return
    const svg = rail.querySelector(":scope > svg, :scope > [data-vt-split-icon] > svg")
    const host = rail.closest("[data-size]")
    const row = {
      family: familyOf(rail),
      track: rail.closest("[data-vt-library-track]")?.getAttribute("data-vt-library-track") || "page",
      size: host?.getAttribute("data-size") || "none",
      side: rail.getAttribute("data-rail") || "?",
      section: `${round(r.width)}x${round(r.height)}`,
      iconRail: Boolean(svg),
    }
    if (svg) {
      const s = svg.getBoundingClientRect()
      const svgStyle = getComputedStyle(svg)
      const token = parseFloat(svgStyle.getPropertyValue("--vt-split-icon-size")) || null
      const isChevron = /lucide-chevron-(left|right|up|down)/.test(svg.getAttribute("class") || "")
      const scale = (parseFloat(svgStyle.getPropertyValue("--vt-split-icon-scale")) || 1) *
        (isChevron ? (parseFloat(svgStyle.getPropertyValue("--vt-split-icon-optical-chevron")) || 1) : 1)
      let glyphDy = null
      try {
        const bb = svg.getBBox(); const vb = svg.viewBox.baseVal
        const k = s.height / (vb && vb.height ? vb.height : 24)
        glyphDy = round((s.top + (bb.y - (vb ? vb.y : 0)) * k + (bb.height * k) / 2) - (r.top + r.height / 2))
      } catch { /* non-rendered */ }
      Object.assign(row, {
        icon: round(s.height), iconToken: token ? round(token * scale) : null,
        boxDy: round((s.top + s.height / 2) - (r.top + r.height / 2)),
        boxDx: round((s.left + s.width / 2) - (r.left + r.width / 2)),
        glyphDy, glyph: (svg.getAttribute("class") || "custom").replace("lucide ", "").split(" ")[0],
      })
    }
    sections.push(row)
  })
  const groups = [...document.querySelectorAll(".vt-studio-square-icon-button-group")].map((g) => {
    const gr = g.getBoundingClientRect()
    const kids = [...g.children].map((c) => {
      const q = c.getBoundingClientRect(); const cs = getComputedStyle(c)
      return { x: round(q.left - gr.left), y: round(q.top - gr.top), w: round(q.width), h: round(q.height),
        icon: round(c.querySelector("svg")?.getBoundingClientRect().height || 0),
        iconToken: round(parseFloat(cs.getPropertyValue("--vt-split-icon-size")) || 0),
        radius: [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius].join(" ") }
    })
    const horizontal = kids.every((k, i) => i === 0 || (Math.abs(k.y - kids[0].y) < 1 && k.x > kids[i - 1].x))
    return { size: g.getAttribute("data-size"), group: `${round(gr.width)}x${round(gr.height)}`, horizontal, kids }
  }).filter(g => g.kids.length)
  const fields = [...document.querySelectorAll("input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]):not([type=button]):not([type=submit]):not([type=reset]):not([type=image]):not([type=hidden]), textarea, [contenteditable]:not([contenteditable=false])")]
    .filter(el => visible(el.getBoundingClientRect()))
    .map((el) => {
      const cs = getComputedStyle(el)
      const probe = document.createElement("span"); probe.style.color = cs.getPropertyValue("--vt-text-caret-color").trim() || "transparent"
      el.parentElement?.appendChild(probe); const expectedRgb = getComputedStyle(probe).color; probe.remove()
      return { tag: el.tagName.toLowerCase(), cls: String(el.className || "").split(" ").slice(0, 2).join("."), caret: cs.caretColor, shape: cs.getPropertyValue("caret-shape") || "n/a", expected: expectedRgb }
    })
  return { sections, groups, fields }
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined })
const report = {}
for (const vp of VIEWPORTS) {
  const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } })
  for (const route of PAGES) {
    await page.goto(baseUrl + route, { waitUntil: "networkidle", timeout: 90_000 }).catch(() => {})
    await page.waitForTimeout(1500)
    if (route === "/studio") {
      for (let i = 0; i < 20; i++) { if (await page.locator("[data-vt-library-track]").count()) break; await page.mouse.wheel(0, 3000); await page.waitForTimeout(800) }
      for (const id of ["toolbox-ui-library-hardcoded", "toolbox-ui-library-primitive", "toolbox-ui-library-confirmed"]) {
        const h = page.locator(`#${id} button[aria-expanded]`).first()
        if (await h.count() && (await h.getAttribute("aria-expanded")) === "false") await h.click()
      }
      await page.waitForSelector("[data-vt-studio-play-pause]", { timeout: 60_000 }).catch(() => {})
      await page.waitForTimeout(2500)
      const g = page.locator("#toolbox-ui-library-confirmed .vt-studio-square-icon-button-group").first()
      if (await g.count()) { await g.scrollIntoViewIfNeeded(); await g.screenshot({ path: path.join(outDir, `${vp.id}-icon-group.png`) }).catch(() => {}) }
    } else {
      for (let i = 0; i < 5; i++) { await page.mouse.wheel(0, 2500); await page.waitForTimeout(200) }
    }
    report[`${vp.id}${route}`] = await page.evaluate(collect)
  }
  await page.close()
}
await browser.close()
fs.writeFileSync(path.join(outDir, "metrics.json"), JSON.stringify(report, null, 1))

let violations = 0
const tally = {}
for (const [key, { sections, groups, fields }] of Object.entries(report)) {
  for (const s of sections) {
    if (!s.iconRail) continue
    const bad = (s.iconToken && Math.abs(s.icon - s.iconToken) > 0.6) || Math.abs(s.boxDy) > 0.6 || (s.glyphDy !== null && Math.abs(s.glyphDy) > 1.5)
    const k = `${bad ? "FAIL" : "ok  "} ${s.family} ${s.size} ${s.side} section=${s.section} icon=${s.icon}/${s.iconToken} boxDy=${s.boxDy}`
    tally[k] = (tally[k] || 0) + 1
    if (bad) violations++
  }
  for (const g of groups) {
    const inner = g.kids.slice(1, -1).some(k => k.radius.split(" ").some(v => parseFloat(v) > 0))
    const square = g.kids.every(k => Math.abs(k.h - g.kids[0].h) < 0.6)
    const iconsOk = g.kids.every(k => !k.iconToken || Math.abs(k.icon - k.iconToken) < 0.6)
    const bad = !g.horizontal || inner || !square || !iconsOk
    if (bad) { violations++; console.log(`FAIL group ${key} ${g.size} horizontal=${g.horizontal} innerRadius=${inner} square=${square} icons=${iconsOk} ${g.group} ${JSON.stringify(g.kids.map(k => [k.w, k.h, k.icon, k.iconToken]))}`) }
  }
  for (const f of fields) {
    const bad = f.shape !== "block" || f.caret !== f.expected
    if (bad) { violations++; tally[`FAIL caret ${key} ${f.tag}.${f.cls} ${f.caret} shape=${f.shape}`] = 1 }
  }
}
Object.entries(tally).sort().forEach(([k, v]) => console.log(v, k))
console.log(`violations: ${violations}`)
process.exitCode = violations ? 1 : 0
