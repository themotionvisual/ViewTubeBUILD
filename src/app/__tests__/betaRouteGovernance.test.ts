// Task 15 — beta surface governance.
//
// Two rules keep beta mode from leaking:
//
//   1. Every route whose registry entry says `lifecycle: "beta"` must be
//      wrapped in <BetaRouteGuard> in AppRoutes.tsx. A beta page that is not
//      guarded is reachable by anyone who guesses the URL.
//   2. Nothing in the beta policy may fall back to "everyone" — the allowlist
//      checks are covered in src/config/betaMode.test.ts, this file guards the
//      wiring.

import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { PAGE_REGISTRY } from "../pageRegistry"

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8")
const appRoutesSource = read("src/app/AppRoutes.tsx")

const BETA_PATHS = PAGE_REGISTRY.filter((entry) => entry.lifecycle === "beta").map((entry) => entry.path)

describe("beta route governance", () => {
  it("wraps every lifecycle:beta route in BetaRouteGuard", () => {
    const unguarded = BETA_PATHS.filter((path) => {
      const route = new RegExp(`path="${path.replace(/[/:]/g, (m) => `\\${m}`)}"[\\s\\S]{0,400}?/>`)
      const match = appRoutesSource.match(route)
      if (!match) return true
      return !match[0].includes("BetaRouteGuard")
    })
    expect(
      unguarded,
      "A page marked lifecycle:\"beta\" must be rendered as <BetaRouteGuard path=\"…\"><Page/></BetaRouteGuard> in AppRoutes.tsx.",
    ).toEqual([])
  })

  it("enforces the same policy at the router for allowlisted paths", () => {
    // The gate must wrap the route table, otherwise VITE_BETA_ROUTE_ALLOWLIST
    // only hides navigation while direct URLs still render.
    expect(appRoutesSource).toContain("<BetaRouteGate>")
    const gateIndex = appRoutesSource.indexOf("<BetaRouteGate>")
    const routesIndex = appRoutesSource.indexOf("<Routes>")
    const closeIndex = appRoutesSource.indexOf("</BetaRouteGate>")
    expect(routesIndex).toBeGreaterThan(gateIndex)
    expect(closeIndex).toBeGreaterThan(routesIndex)
    const gate = read("src/app/BetaRouteGate.tsx")
    expect(gate).toContain("isRouteVisible(entry")
    expect(gate).toContain("routeAllowlist: config.routeAllowlist")
  })

  it("keeps the guard and the policy importable without a registry cycle", () => {
    // pageRegistry imports the policy; the policy only imports registry types.
    const policy = read("src/config/betaMode.ts")
    expect(policy).toContain("import type { PageRegistryEntry }")
    expect(policy).not.toMatch(/^import \{ PAGE_REGISTRY/m)
  })

  it("documents the beta environment contract in the shipped env template", () => {
    const envExample = read(".env.example")
    for (const key of ["VITE_BETA_MODE", "VITE_DEPLOY_ENV", "VITE_BETA_ALLOWLIST"]) {
      expect(envExample, `${key} missing from .env.example`).toContain(key)
    }
  })
})
