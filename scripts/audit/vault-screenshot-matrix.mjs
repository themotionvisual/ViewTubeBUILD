#!/usr/bin/env node
/**
 * Vault screenshot + layout-metric matrix (RH-UX135 / RH-UX137 / RH-UX146).
 *
 * Usage:
 *   npx vite --port 5182 &               # any running dev/preview server
 *   node scripts/audit/vault-screenshot-matrix.mjs http://127.0.0.1:5182 ./vault-shots/fix
 *
 * Seeds a deterministic local Vault inventory (localStorage only, no network),
 * captures desktop / mobile portrait / mobile landscape screenshots with and
 * without a selected asset, and writes metrics.json with the layout facts the
 * Vault UX checkpoints depend on (page overflow, first-viewport library
 * placement, Inspector placement, search width, undersized touch targets).
 */
import fs from "node:fs"
import path from "node:path"
import { chromium } from "playwright"

const baseUrl = process.argv[2] || "http://127.0.0.1:5182"
const outDir = path.resolve(process.argv[3] || "vault-shots")
fs.mkdirSync(outDir, { recursive: true })

const svg = (fill, w, h, label) => "data:image/svg+xml;utf8," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="${fill}"/><text x="50%" y="50%" font-size="${Math.round(h / 6)}" text-anchor="middle" fill="#111" font-family="sans-serif">${label}</text></svg>`,
)
const now = Date.UTC(2026, 10, 20, 12, 0, 0)
const asset = (i, extra) => ({
  id: `vault_seed_${i}`,
  createdAt: now - i * 3_600_000,
  updatedAt: now - i * 3_600_000,
  source: "local",
  projectId: null,
  projectName: i % 3 === 0 ? "Episode 12" : null,
  toolId: "creator-vault-os",
  generationId: null,
  driveFileId: null,
  folderId: null,
  tags: i % 2 ? ["thumbnail", "hero"] : ["b-roll"],
  metadata: { lifecycle: i === 1 ? "GOLDEN" : "DRAFT", byteSize: 120_000 + i * 1000 },
  ...extra,
})
const SEED = [
  asset(1, { name: "Hero Thumbnail Final", kind: "image", mimeType: "image/svg+xml", url: svg("#FFD84D", 1280, 720, "HERO"), previewUrl: svg("#FFD84D", 1280, 720, "HERO"), metadata: { lifecycle: "GOLDEN", protected: true, width: 1280, height: 720, byteSize: 182_000 } }),
  asset(2, { name: "Portrait Short Cover", kind: "image", mimeType: "image/svg+xml", url: svg("#7AD7FF", 720, 1280, "SHORT"), previewUrl: svg("#7AD7FF", 720, 1280, "SHORT"), metadata: { width: 720, height: 1280 } }),
  asset(3, { name: "Interview A-Roll", kind: "video", mimeType: "video/mp4", url: null, previewUrl: svg("#FF7AC8", 1280, 720, "VIDEO"), metadata: { durationSeconds: 92.4, width: 1920, height: 1080 } }),
  asset(4, { name: "Intro Music Bed", kind: "audio", mimeType: "audio/mpeg", url: null, previewUrl: null, metadata: { durationSeconds: 31 } }),
  asset(5, { name: "Episode 12 Script", kind: "document", mimeType: "text/markdown", url: null, previewUrl: null, metadata: { textContent: "# Cold open\nThe hook lands in the first five seconds, then we cut to the reveal." } }),
  asset(6, { name: "Square Logo Mark", kind: "image", mimeType: "image/svg+xml", url: svg("#C0F240", 800, 800, "LOGO"), previewUrl: svg("#C0F240", 800, 800, "LOGO"), metadata: { width: 800, height: 800 } }),
  asset(7, { name: "B-Roll City Night With A Very Long File Name For Wrapping Checks", kind: "video", mimeType: "video/webm", url: null, previewUrl: svg("#9B8CFF", 1280, 720, "B-ROLL"), metadata: { durationSeconds: 14 } }),
  asset(8, { name: "Lower Third Template", kind: "image", mimeType: "image/svg+xml", url: svg("#FFB36B", 1920, 360, "L3"), previewUrl: svg("#FFB36B", 1920, 360, "L3"), metadata: { width: 1920, height: 360 } }),
]

const VIEWPORTS = [
  { id: "desktop", width: 1440, height: 900, isMobile: false },
  { id: "portrait", width: 390, height: 844, isMobile: true },
  { id: "landscape", width: 844, height: 390, isMobile: true },
]

const collectMetrics = (page) => page.evaluate(() => {
  const rect = (el) => {
    if (!el) return null
    const r = el.getBoundingClientRect()
    return { x: Math.round(r.x), y: Math.round(r.y + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) }
  }
  const library = document.querySelector('[data-vault-first-viewport="library"]')
  const inspector = document.querySelector('[data-vault-workbench-module="inspector"]')
  const search = document.querySelector('input[aria-label="Search Vault assets"]')
  const grid = document.querySelector("[data-vault-layout-grid]")
  const firstCard = library?.querySelector("article, [data-vault-asset-module], [data-vt-vault-asset]")
  const small = [...document.querySelectorAll("main button, main input, main select, main [role=tab]")]
    .filter((el) => {
      const r = el.getBoundingClientRect()
      const style = getComputedStyle(el)
      return r.width > 0 && r.height > 0 && style.visibility !== "hidden" && r.height < 24
    })
    .slice(0, 40)
    .map((el) => ({ label: el.getAttribute("aria-label") || el.textContent?.trim().slice(0, 40) || el.tagName, h: Math.round(el.getBoundingClientRect().height) }))
  return {
    viewport: { w: window.innerWidth, h: window.innerHeight },
    pageOverflowX: document.documentElement.scrollWidth - window.innerWidth,
    gridChildren: grid ? grid.children.length : null,
    gridTemplateColumns: grid ? getComputedStyle(grid).gridTemplateColumns : null,
    library: rect(library),
    libraryTopWithinFirstViewport: library ? library.getBoundingClientRect().top + window.scrollY < window.innerHeight : null,
    firstCard: rect(firstCard),
    inspector: rect(inspector),
    search: rect(search),
    searchRow: rect(document.querySelector("[data-vault-search-row]")),
    deepLinkNoticeVisible: Boolean(document.querySelector("[data-vt-vault-deep-link-status]")),
    undersizedControls: small,
  }
})

// The app shell scrolls an inner container, so Playwright fullPage captures
// only the viewport. Grow the viewport to the content height for a tall
// capture, then restore it so later metrics use the real viewport.
const tallShot = async (page, vp, file) => {
  const contentHeight = await page.evaluate(() => {
    const main = document.querySelector("main")
    let node = main?.parentElement
    let height = document.documentElement.scrollHeight
    while (node) {
      if (node.scrollHeight > node.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(node).overflowY)) height = Math.max(height, node.scrollHeight + 200)
      node = node.parentElement
    }
    return height
  })
  await page.setViewportSize({ width: vp.width, height: Math.min(Math.max(contentHeight, vp.height), 7000) })
  await page.waitForTimeout(400)
  await page.screenshot({ path: file })
  await page.setViewportSize({ width: vp.width, height: vp.height })
  await page.waitForTimeout(300)
}

const browser = await chromium.launch(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {})
const summary = {}
try {
  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: vp.isMobile, deviceScaleFactor: 1 })
    await context.addInitScript((seed) => {
      if (!sessionStorage.getItem("vault-matrix-seeded")) {
        localStorage.clear()
        localStorage.setItem("vt_creator_vault_assets_v1", JSON.stringify(seed))
        sessionStorage.setItem("vault-matrix-seeded", "1")
      }
    }, SEED)
    const page = await context.newPage()
    const errors = []
    page.on("pageerror", (error) => errors.push(String(error.message || error)))
    await page.goto(`${baseUrl}/vault`, { waitUntil: "networkidle", timeout: 90_000 })
    await page.waitForSelector('[data-vault-first-viewport="library"]', { timeout: 60_000 })
    await page.waitForTimeout(800)
    await page.screenshot({ path: path.join(outDir, `${vp.id}-idle-viewport.png`) })
    await tallShot(page, vp, path.join(outDir, `${vp.id}-idle-full.png`))
    const idle = await collectMetrics(page)

    const checkbox = page.locator('[data-vault-first-viewport="library"] input[type="checkbox"]').first()
    let selected = null
    if (await checkbox.count()) {
      await checkbox.check({ force: true })
      await page.waitForTimeout(500)
      await page.screenshot({ path: path.join(outDir, `${vp.id}-selected-viewport.png`) })
      await tallShot(page, vp, path.join(outDir, `${vp.id}-selected-full.png`))
      selected = await collectMetrics(page)
    }

    await page.goto(`${baseUrl}/vault?assetId=vault_missing_asset`, { waitUntil: "networkidle" })
    await page.waitForSelector('[data-vault-first-viewport="library"], [data-vt-vault-deep-link-status]', { timeout: 30000 }).catch(() => null)
    await page.waitForTimeout(600)
    const deepLinkNoticeVisible = await page.locator("[data-vt-vault-deep-link-status]").count() > 0
    await page.screenshot({ path: path.join(outDir, `${vp.id}-deeplink-missing.png`) })

    summary[vp.id] = { idle, selected, deepLinkMissingNoticeVisible: deepLinkNoticeVisible, pageErrors: errors.slice(0, 10) }
    await context.close()
  }
} finally {
  await browser.close()
}
fs.writeFileSync(path.join(outDir, "metrics.json"), JSON.stringify(summary, null, 2))
console.log(JSON.stringify(summary, null, 2))
