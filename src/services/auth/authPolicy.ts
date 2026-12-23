/// <reference types="vite/client" />

/**
 * Task 7 — one auth transport decision, in one place.
 *
 * Before this module the browser had three overlapping session sources:
 *
 *   1. the unified account server (`beginAccountIntent`, server-held refresh
 *      tokens, per-scope checks) — the canonical path;
 *   2. the OAuth 2.0 implicit grant, which collected a Google `access_token`
 *      from the URL hash and wrote it to localStorage, where any injected
 *      script could read it and where it could not be revoked server-side;
 *   3. a legacy code redirect that parked `?code=` in `yt_oauth_code` plus a
 *      `vt_session` blob migrated forward on first read.
 *
 * The policy below answers a single question — which transport may run — and it
 * answers it in one place so a caller cannot quietly reintroduce a second
 * source of truth. Paths 2 and 3 are removed from the default build. The
 * escape hatch exists only for a local unbuilt environment, never for a
 * production bundle, and it is opt-in.
 */

export type AuthTransport = "server" | "legacy_implicit" | "none"

export interface AuthRuntimeEnvironment {
  /** Is the unified account server configured for this build? */
  unifiedServerEnabled: boolean
  /** `VITE_ALLOW_LEGACY_IMPLICIT_AUTH === "true"` */
  allowLegacyImplicit: boolean
  /** `import.meta.env.PROD` — a production bundle never gets the escape hatch. */
  production: boolean
}

/**
 * `server` always wins. The legacy implicit grant is reachable only when it has
 * been asked for explicitly and the build is not a production build. Everything
 * else resolves to `none`, which callers must treat as "cannot authenticate"
 * rather than "authenticate some other way".
 */
export const resolveAuthTransport = (environment: AuthRuntimeEnvironment): AuthTransport => {
  if (environment.unifiedServerEnabled) return "server"
  if (environment.allowLegacyImplicit && !environment.production) return "legacy_implicit"
  return "none"
}

export const readAuthRuntimeEnvironment = (): AuthRuntimeEnvironment => ({
  unifiedServerEnabled: false, // replaced by the caller, which owns that flag
  allowLegacyImplicit: import.meta.env.VITE_ALLOW_LEGACY_IMPLICIT_AUTH === "true",
  production: import.meta.env.PROD === true,
})

export class AuthTransportError extends Error {
  readonly code: string
  constructor(code: string, message: string) {
    super(message)
    this.name = "AuthTransportError"
    this.code = code
  }
}

export const AUTH_SERVER_REQUIRED = "AUTH_SERVER_REQUIRED"

/**
 * Parses an implicit-grant token out of a URL fragment without touching
 * storage. Kept separate from the decision to persist so the decision is
 * inspectable and the parse stays pure.
 */
export interface ImplicitGrantFragment {
  accessToken: string | null
  expiresIn: number
  error: string | null
}

export const parseImplicitGrantFragment = (hash: string): ImplicitGrantFragment | null => {
  if (!hash || !hash.includes("access_token")) {
    if (hash && hash.includes("error=")) {
      const errorParams = new URLSearchParams(hash.replace(/^#/, ""))
      return { accessToken: null, expiresIn: 0, error: errorParams.get("error") }
    }
    return null
  }
  const params = new URLSearchParams(hash.replace(/^#/, ""))
  const accessToken = params.get("access_token")
  if (!accessToken) return null
  const expiresIn = Number(params.get("expires_in") || 3600)
  return {
    accessToken,
    expiresIn: Number.isFinite(expiresIn) && expiresIn > 0 ? expiresIn : 3600,
    error: params.get("error"),
  }
}

/** A fragment token may only be persisted when the legacy transport is active. */
export const shouldPersistImplicitGrant = (transport: AuthTransport): boolean =>
  transport === "legacy_implicit"

// --- Credential state ---------------------------------------------------------
//
// A revoked or expired Google grant is not a logout. The account still exists;
// the channel link is what broke. Collapsing that into "logged out" makes users
// re-enter everything to fix a reconnect, so the failure is classified.

export type AuthCredentialState = "connected" | "reconnect_required" | "disconnected"

export type AuthFailureDisposition = "reconnect_required" | "retryable" | "fatal"

const RECONNECT_CODES = new Set([
  "invalid_grant",
  "invalid_token",
  "token_revoked",
  "unauthorized_client",
  "ACCOUNT_RECONNECT_REQUIRED",
  "RECONNECT_REQUIRED",
  "GOOGLE_RECONNECT_REQUIRED",
])

const RETRYABLE_STATUSES = new Set([408, 425, 429, 500, 502, 503, 504])

/**
 * Fails toward "reconnect_required" for anything that proves the stored
 * credential is the problem, and toward "retryable" for transport trouble.
 */
export const classifyAuthFailure = (input: {
  status?: number | null
  code?: string | null
  reconnectRequired?: boolean | null
}): AuthFailureDisposition => {
  if (input.reconnectRequired === true) return "reconnect_required"
  const code = String(input.code ?? "").trim()
  if (code && RECONNECT_CODES.has(code)) return "reconnect_required"
  const status = Number(input.status)
  if (status === 401 || status === 403) return "reconnect_required"
  if (RETRYABLE_STATUSES.has(status)) return "retryable"
  return "fatal"
}

export const describeCredentialState = (disposition: AuthFailureDisposition): AuthCredentialState =>
  disposition === "reconnect_required" ? "reconnect_required" : "disconnected"
