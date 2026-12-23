import React from "react"
import { Link } from "react-router-dom"
import { useBetaMode } from "../config/useBetaMode"

/**
 * Wraps a `lifecycle: "beta"` route. Beta pages are the only routes that are
 * genuinely gated (see `src/config/betaMode.ts`): a viewer without an active
 * beta session gets a short explanation and a way back, not a 404 and not a
 * half-loaded page.
 */
export const BetaUnavailable: React.FC<{ path: string; reason?: string }> = ({ path, reason }) => {
  const { decision } = useBetaMode()
  const effectiveReason = reason ?? decision.reason
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="text-xl font-semibold text-slate-100">This page is in beta</h1>
      <p className="text-sm text-slate-400">
        Beta surfaces are limited to an allowlist while they are being finished.
        {effectiveReason === "environment_not_isolated"
          ? " Beta mode is disabled in production builds."
          : " Ask to be added if you are expecting access."}
      </p>
      <code className="rounded bg-slate-800 px-2 py-1 text-xs text-slate-400">{path}</code>
      <Link className="text-sm text-sky-400 underline" to="/">
        Back to the dashboard
      </Link>
    </div>
  )
}

/**
 * Per-route guard for `lifecycle: "beta"` pages. The router-level
 * `BetaRouteGate` enforces the same policy for every path; this wrapper keeps
 * the intent visible at the point where a beta page is mounted.
 */
export const BetaRouteGuard: React.FC<{ path: string; children: React.ReactNode }> = ({
  path,
  children,
}) => {
  const { betaActive } = useBetaMode()
  if (betaActive) return <>{children}</>
  return <BetaUnavailable path={path} />
}

export default BetaRouteGuard
