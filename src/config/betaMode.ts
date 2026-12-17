/// <reference types="vite/client" />

import type { PageRegistryEntry } from "../app/pageRegistry"

/**
 * Task 15 — beta mode.
 *
 * The goal is a beta that cannot be reached by accident and cannot leak a
 * half-finished surface into a production navigation menu. Three things are
 * therefore separate:
 *
 *   1. the switch        — is beta mode on at all (`VITE_BETA_MODE`)?
 *   2. the audience      — who may see it (an explicit allowlist, never "everyone"
 *                          by default)?
 *   3. the surface       — which routes are beta (`lifecycle: "beta"` in the page
 *                          registry, plus an explicit extras list)?
 *
 * Isolation is a fourth, and it is the one that usually fails quietly: beta mode
 * is refused unless the deployment identifies itself as a non-production
 * environment. A production build with a stray beta flag stays production.
 */

export type DeployEnvironment = "production" | "staging" | "preview" | "development"

export interface BetaModeConfig {
  /** The request: is beta enabled for this build at all. */
  enabled: boolean
  /** Where this build is running. Beta is refused in production. */
  environment: DeployEnvironment
  /** Normalized subjects (emails or user ids) allowed into beta. */
  allowlist: readonly string[]
  /** Extra route paths treated as beta beyond `lifecycle: "beta"`. */
  routeAllowlist: readonly string[]
}

export interface BetaAccessDecision {
  active: boolean
  reason:
    | "enabled"
    | "disabled"
    | "environment_not_isolated"
    | "unknown_subject"
    | "allowlist_missing"
    | "not_allowlisted"
}

const normalizeSubject = (value: string): string => String(value ?? "").trim().toLowerCase()

const normalizeRoute = (value: string): string => {
  const trimmed = String(value ?? "").trim()
  if (!trimmed) return ""
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`
}

const unique = <T,>(values: T[]): T[] => Array.from(new Set(values))

/**
 * An empty entry is dropped rather than treated as "matches everything". A
 * trailing comma must not turn into a wildcard.
 */
export const parseAllowlist = (raw: string | null | undefined): string[] =>
  unique(
    String(raw ?? "")
      .split(/[,\s]+/)
      .map(normalizeSubject)
      .filter((value) => value.length > 0),
  )

export const parseRouteAllowlist = (raw: string | null | undefined): string[] =>
  unique(
    String(raw ?? "")
      .split(",")
      .map(normalizeRoute)
      .filter((value) => value.length > 0),
  )

const readEnvironment = (value: string | undefined): DeployEnvironment => {
  const normalized = String(value ?? "").trim().toLowerCase()
  if (normalized === "staging" || normalized === "preview" || normalized === "development") return normalized
  return "production"
}

/**
 * Only staging, preview and local development are isolated enough to run beta
 * traffic. A production deployment is never beta, whatever the flag says.
 */
export const isIsolatedEnvironment = (environment: DeployEnvironment): boolean =>
  environment !== "production"

export const readBetaModeConfig = (): BetaModeConfig => {
  const environment = readEnvironment(import.meta.env.VITE_DEPLOY_ENV)
  return {
    enabled: import.meta.env.VITE_BETA_MODE === "true",
    environment,
    allowlist: parseAllowlist(import.meta.env.VITE_BETA_ALLOWLIST),
    routeAllowlist: parseRouteAllowlist(import.meta.env.VITE_BETA_ROUTE_ALLOWLIST),
  }
}

/**
 * Beta is active only when it was asked for, the deployment is isolated, and the
 * subject is named. There is no "empty allowlist means everyone" branch.
 */
export const resolveBetaAccess = (config: BetaModeConfig, subject: string | null | undefined): BetaAccessDecision => {
  if (!config.enabled) return { active: false, reason: "disabled" }
  if (!isIsolatedEnvironment(config.environment)) return { active: false, reason: "environment_not_isolated" }
  if (config.allowlist.length === 0) return { active: false, reason: "allowlist_missing" }
  const normalized = normalizeSubject(String(subject ?? ""))
  if (!normalized) return { active: false, reason: "unknown_subject" }
  // Normalize on read as well as on parse: a config assembled by hand (tests,
  // preview overrides) must not silently fail because of casing.
  const allowlist = config.allowlist.map(normalizeSubject)
  if (!allowlist.includes(normalized)) return { active: false, reason: "not_allowlisted" }
  return { active: true, reason: "enabled" }
}

/** Prefixes that are never a navigation destination, beta or not. */
export const INTERNAL_ROUTE_PREFIXES = Object.freeze(["/internal", "/render-bench", "/crown"])

export const isInternalRoute = (path: string): boolean =>
  INTERNAL_ROUTE_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))

export type RouteVisibility = "visible" | "beta_gated" | "hidden"

/**
 * Classifies a registry entry for navigation purposes.
 *
 * `visible`      - ship it in nav for everyone
 * `beta_gated`   - only for an active beta session
 * `hidden`       - routable but never in a menu (lab, legacy, internal)
 */
export const classifyRouteVisibility = (
  entry: Pick<PageRegistryEntry, "path" | "lifecycle">,
  options: { routeAllowlist?: readonly string[] } = {},
): RouteVisibility => {
  if (isInternalRoute(entry.path)) return "hidden"
  if (entry.lifecycle === "beta") return "beta_gated"
  if ((options.routeAllowlist ?? []).includes(entry.path)) return "beta_gated"
  if (entry.lifecycle === "production") return "visible"
  return "hidden"
}

/**
 * Whether a route may be rendered for this viewer.
 *
 * Hidden pages stay reachable by direct URL: hiding is a navigation decision,
 * not an authorization one, and pretending otherwise would break deep links and
 * the render benches that depend on them. Beta pages are the exception — they
 * are genuinely gated, because they are unreleased product surface.
 */
export const isRouteVisible = (
  entry: Pick<PageRegistryEntry, "path" | "lifecycle">,
  options: { betaActive: boolean; routeAllowlist?: readonly string[] },
): boolean => {
  const visibility = classifyRouteVisibility(entry, options)
  if (visibility === "hidden") return true
  if (visibility === "beta_gated") return options.betaActive
  return true
}

/** Navigation entries only: hidden routes are excluded, beta routes are gated. */
export const isNavigable = (
  entry: Pick<PageRegistryEntry, "path" | "lifecycle">,
  options: { betaActive: boolean; routeAllowlist?: readonly string[] },
): boolean => {
  const visibility = classifyRouteVisibility(entry, options)
  if (visibility === "visible") return true
  if (visibility === "beta_gated") return options.betaActive
  return false
}
