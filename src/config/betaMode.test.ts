import { describe, expect, it } from "vitest"
import {
  INTERNAL_ROUTE_PREFIXES,
  classifyRouteVisibility,
  isInternalRoute,
  isIsolatedEnvironment,
  isNavigable,
  isRouteVisible,
  parseAllowlist,
  parseRouteAllowlist,
  resolveBetaAccess,
  type BetaModeConfig,
  type DeployEnvironment,
} from "./betaMode"

const config = (overrides: Partial<BetaModeConfig> = {}): BetaModeConfig => ({
  enabled: true,
  environment: "staging" as DeployEnvironment,
  allowlist: ["conor@example.com"],
  routeAllowlist: [],
  ...overrides,
})

describe("beta access", () => {
  it("requires the switch, an isolated environment and a named subject", () => {
    expect(resolveBetaAccess(config(), "conor@example.com")).toEqual({ active: true, reason: "enabled" })
    expect(resolveBetaAccess(config({ enabled: false }), "conor@example.com").reason).toBe("disabled")
    expect(resolveBetaAccess(config({ environment: "production" }), "conor@example.com").reason)
      .toBe("environment_not_isolated")
    expect(resolveBetaAccess(config({ allowlist: [] }), "conor@example.com").reason).toBe("allowlist_missing")
    expect(resolveBetaAccess(config(), null).reason).toBe("unknown_subject")
    expect(resolveBetaAccess(config(), "someone@else.com").reason).toBe("not_allowlisted")
  })

  it("treats production as the only non-isolated environment", () => {
    expect(isIsolatedEnvironment("production")).toBe(false)
    expect(isIsolatedEnvironment("staging")).toBe(true)
    expect(isIsolatedEnvironment("preview")).toBe(true)
    expect(isIsolatedEnvironment("development")).toBe(true)
  })

  it("matches subjects case-insensitively and normalizes the allowlist", () => {
    expect(resolveBetaAccess(config({ allowlist: ["  Conor@Example.COM "] }), "conor@example.com").active).toBe(true)
    expect(resolveBetaAccess(config({ allowlist: ["vt-user-1"] }), "VT-USER-1").active).toBe(true)
  })
})

describe("allowlist parsing", () => {
  it("never turns an empty or malformed list into a wildcard", () => {
    expect(parseAllowlist("")).toEqual([])
    expect(parseAllowlist(null)).toEqual([])
    expect(parseAllowlist(" , ,, ")).toEqual([])
    expect(parseAllowlist("a@x.com,, b@x.com ,a@x.com")).toEqual(["a@x.com", "b@x.com"])
  })

  it("normalizes route entries to a leading slash", () => {
    expect(parseRouteAllowlist("beta-labs,/internal/x,,  ")).toEqual(["/beta-labs", "/internal/x"])
  })
})

describe("route policy", () => {
  it("keeps internal prefixes out of navigation regardless of lifecycle", () => {
    for (const prefix of INTERNAL_ROUTE_PREFIXES) {
      expect(isInternalRoute(prefix)).toBe(true)
      expect(isInternalRoute(`${prefix}/deeper`)).toBe(true)
      expect(classifyRouteVisibility({ path: prefix, lifecycle: "production" })).toBe("hidden")
      expect(isNavigable({ path: prefix, lifecycle: "production" }, { betaActive: true })).toBe(false)
    }
    expect(isInternalRoute("/internals")).toBe(false)
  })

  it("gates beta pages behind an active beta session", () => {
    const entry = { path: "/studio/beta-x", lifecycle: "beta" as const }
    expect(classifyRouteVisibility(entry)).toBe("beta_gated")
    expect(isRouteVisible(entry, { betaActive: false })).toBe(false)
    expect(isRouteVisible(entry, { betaActive: true })).toBe(true)
    expect(isNavigable(entry, { betaActive: false })).toBe(false)
    expect(isNavigable(entry, { betaActive: true })).toBe(true)
  })

  it("treats extra allowlisted routes as beta surface", () => {
    const entry = { path: "/vault/next", lifecycle: "production" as const }
    expect(classifyRouteVisibility(entry, { routeAllowlist: ["/vault/next"] })).toBe("beta_gated")
    expect(isRouteVisible(entry, { betaActive: false, routeAllowlist: ["/vault/next"] })).toBe(false)
  })

  it("ships production pages to everyone", () => {
    const entry = { path: "/studio", lifecycle: "production" as const }
    expect(classifyRouteVisibility(entry)).toBe("visible")
    expect(isNavigable(entry, { betaActive: false })).toBe(true)
  })

  it("keeps lab, legacy and unclassified pages out of menus but reachable", () => {
    for (const lifecycle of ["lab", "legacy", "hidden", "unclassified"] as const) {
      const entry = { path: `/x-${lifecycle}`, lifecycle }
      expect(classifyRouteVisibility(entry)).toBe("hidden")
      expect(isNavigable(entry, { betaActive: false })).toBe(false)
      expect(isRouteVisible(entry, { betaActive: false })).toBe(true)
    }
  })
})
