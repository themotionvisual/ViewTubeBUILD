import React from "react"
import { useLocation } from "react-router-dom"
import { resolvePageEntry } from "./pageRegistry"
import { isRouteVisible } from "../config/betaMode"
import { useBetaMode } from "../config/useBetaMode"
import { BetaUnavailable } from "./BetaRouteGuard"

/**
 * Route-level beta gate (task 15 follow-up).
 *
 * The first pass only guarded routes tagged `lifecycle: "beta"`, which meant a
 * path promoted through `VITE_BETA_ROUTE_ALLOWLIST` disappeared from navigation
 * for non-beta viewers while staying reachable by direct URL. The allowlist and
 * the lifecycle tag are the same promise, so both are enforced here, once, for
 * every request that reaches the router.
 *
 * Unknown paths are allowed through: the catch-all route already redirects them,
 * and inventing a beta screen for a typo would be worse than a redirect.
 */
export const BetaRouteGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation()
  const { betaActive, config } = useBetaMode()

  const entry = resolvePageEntry(location.pathname)
  if (!entry) return <>{children}</>

  const visible = isRouteVisible(entry, {
    betaActive,
    routeAllowlist: config.routeAllowlist,
  })
  if (visible) return <>{children}</>

  return <BetaUnavailable path={location.pathname} />
}

export default BetaRouteGate
