import { describe, expect, it } from "vitest"
import { DEVELOPMENT_API_PATHS, getDevelopmentPathEntries } from "./developmentPathCatalog"

describe("development path directory", () => {
  it("includes registered visible, hidden, lab and dynamic page paths", () => {
    const entries = getDevelopmentPathEntries()
    const paths = new Set(entries.filter((entry) => entry.kind === "page").map((entry) => entry.path))
    expect(paths.has("/studio")).toBe(true)
    expect(paths.has("/capabilities")).toBe(true)
    expect(paths.has("/simple-analytics")).toBe(true)
    expect(paths.has("/capabilities/feature-discovery-registry")).toBe(true)
    expect(paths.has("/tools/:toolId")).toBe(true)
    expect(paths.has("/tools/creator-canvas-os")).toBe(true)
    expect(paths.has("/tools/creator-vault-os")).toBe(true)
    expect(paths.has("/render-bench/:benchId")).toBe(true)
  })
  it("provides concrete destinations for dynamic route patterns", () => {
    const entries = getDevelopmentPathEntries()
    for (const path of ["/tools/:toolId", "/reference-studio/:tabId", "/bench/:benchId", "/render-bench/:benchId"]) {
      const entry = entries.find((candidate) => candidate.path === path)
      expect(entry?.href).toBeTruthy()
      expect(entry?.href).not.toContain(":")
    }
  })
  it("lists API rewrites and local proxies separately from page routes", () => {
    const entries = getDevelopmentPathEntries()
    expect(entries.some((entry) => entry.path === "/api/auth/google/start" && entry.kind === "api")).toBe(true)
    expect(entries.some((entry) => entry.path === "/billing/*" && entry.kind === "api")).toBe(true)
    expect(DEVELOPMENT_API_PATHS.length).toBeGreaterThanOrEqual(10)
  })
})
