#!/usr/bin/env node
/**
 * Projects calendar screenshot + layout-metric matrix.
 *
 * Usage:
 *   npx vite --port 5183 &
 *   node scripts/audit/projects-calendar-matrix.mjs http://127.0.0.1:5183 ./calendar-shots/run
 *
 * Seeds deterministic Projects (localStorage only), opens /projects → Project
 * Board → Calendar at desktop / mobile portrait / mobile landscape, and writes
 * metrics.json: page overflow, calendar grid geometry, clipped markers, the
 * selected-day panel position, and undersized controls.
 */
import fs from "node:fs"
import path from "node:path"
import { chromium } from "playwright"

const baseUrl = process.argv[2] || "http://127.0.0.1:5183"
const outDir = path.resolve(process.argv[3] || "calendar-shots")
fs.mkdirSync(outDir, { recursive: true })

const today = new Date()
const key = (offset) => {
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}
const project = (i, extra) => ({ id: `cal_seed_${i}`, name: `Project ${i}`, status: "active", tasks: [], updatedAt: 1, ...extra })
const PROJECTS = [
  project(1, { name: "Episode 12", videoTitle: "I Tried Every Budget Camera", publishDate: key(0), tasks: [{ id: "t1", text: "Record voiceover", completed: false, dueDate: key(0) }, { id: "t2", text: "Thumbnail final pass", completed: true, dueDate: key(-1) }] }),
  project(2, { name: "Shorts batch", videoTitle: "Three Lighting Mistakes in 30 Seconds", publishDate: key(0), plan: { format: "short" } }),
  project(3, { name: "Long title", videoTitle: "The Extremely Long Working Title That Should Never Break The Calendar Grid Layout", publishDate: key(0) }),
  project(4, { name: "Collab", videoTitle: "Collab With Studio North", publishDate: key(3), tasks: [{ id: "t3", text: "Send brief to collaborator", completed: false, dueDate: key(2) }] }),
  project(5, { name: "Review", videoTitle: "Gear Review: Mic Shootout", publishDate: key(9) }),
  project(6, { name: "Idea backlog", videoTitle: "Unscheduled Idea", publishDate: "" }),
  project(7, { name: "Legacy date", videoTitle: "Legacy Display Date", publishDate: key(-6) }),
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
  const root = document.querySelector(".vt-project-planner-calendar")
  const days = [...document.querySelectorAll(".vt-project-planner-calendar__day")]
  const clipped = [...document.querySelectorAll(".vt-project-planner-calendar *")]
    .filter((el) => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX === "visible" && el.clientWidth > 0)
    .slice(0, 15).map((el) => `${el.className}`.slice(0, 80))
  const small = [...(root?.querySelectorAll("button, input, select, [role=tab]") || [])]
    .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 24 })
    .slice(0, 30).map((el) => ({ label: el.getAttribute("aria-label") || el.textContent?.trim().slice(0, 30), h: Math.round(el.getBoundingClientRect().height) }))
  return {
    viewport: { w: window.innerWidth, h: window.innerHeight },
    pageOverflowX: document.documentElement.scrollWidth - window.innerWidth,
    calendar: rect(root),
    toolbar: rect(document.querySelector(".vt-project-planner-calendar__toolbar")),
    grid: rect(document.querySelector(".vt-project-planner-calendar__days")),
    detail: rect(document.querySelector(".vt-project-planner-calendar__detail")),
    dayCount: days.length,
    dayWidths: [...new Set(days.map((d) => Math.round(d.getBoundingClientRect().width)))].slice(0, 6),
    dayHeights: [...new Set(days.map((d) => Math.round(d.getBoundingClientRect().height)))].slice(0, 6),
    overflowingDescendants: clipped,
    undersizedControls: small,
  }
})

const browser = await chromium.launch(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {})
const summary = {}
try {
  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: vp.isMobile, deviceScaleFactor: 1 })
    await context.addInitScript((projects) => {
      if (!sessionStorage.getItem("cal-matrix-seeded")) {
        localStorage.clear()
        localStorage.setItem("vt_workspace_brain", JSON.stringify({ projects, activeProjectId: projects[0].id }))
        sessionStorage.setItem("cal-matrix-seeded", "1")
      }
    }, PROJECTS)
    const page = await context.newPage()
    const errors = []
    page.on("pageerror", (error) => errors.push(String(error.message || error)))
    await page.goto(`${baseUrl}/projects`, { waitUntil: "networkidle", timeout: 90_000 })
    const toggle = page.locator('[aria-label="Choose Project Board view"]').getByText("Calendar", { exact: false }).first()
    await toggle.waitFor({ timeout: 60_000 })
    await toggle.click()
    await page.waitForSelector(".vt-project-planner-calendar", { timeout: 30_000 })
    await page.locator("#project-board").scrollIntoViewIfNeeded()
    await page.waitForTimeout(700)
    await page.screenshot({ path: path.join(outDir, `${vp.id}-viewport.png`) })
    const metrics = await collectMetrics(page)
    // The app shell scrolls an inner container; grow the viewport to capture the whole calendar.
    const contentHeight = await page.evaluate(() => {
      let height = document.documentElement.scrollHeight
      let node = document.querySelector(".vt-project-planner-calendar")?.parentElement
      while (node) {
        if (node.scrollHeight > node.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(node).overflowY)) height = Math.max(height, node.scrollHeight + 200)
        node = node.parentElement
      }
      return height
    })
    await page.setViewportSize({ width: vp.width, height: Math.min(Math.max(contentHeight, vp.height), 9000) })
    await page.waitForTimeout(500)
    const box = await page.evaluate(() => { const r = document.querySelector(".vt-project-planner-calendar").getBoundingClientRect(); return { x: Math.max(0, r.x), y: Math.max(0, r.y), width: r.width, height: r.height } })
    await page.screenshot({ path: path.join(outDir, `${vp.id}-calendar.png`), clip: box })
    await page.setViewportSize({ width: vp.width, height: vp.height })
    summary[vp.id] = { metrics, pageErrors: errors.slice(0, 10) }
    await context.close()
  }
} finally {
  await browser.close()
}
fs.writeFileSync(path.join(outDir, "metrics.json"), JSON.stringify(summary, null, 2))
console.log(JSON.stringify(summary, null, 1))
