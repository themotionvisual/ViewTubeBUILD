# ADR: Browser-held BYOK with transient server-side Gemini execution

**Date:** 2026-12-10  
**Status:** Selected direction; implementation and security certification incomplete  
**Scope:** Initial permissioned Gemini BYOK path only  
**Authority:** Owner-directed decision in the ViewTube AI Platform implementation thread

## Decision

Use a hybrid credential boundary:

1. The user's Gemini key remains browser-held; ViewTube does not create a server-side per-user secret vault in this phase.
2. A key is sent only in the HTTPS request body to an authenticated ViewTube API route for an explicitly requested BYOK operation.
3. The server uses the key for that single provider request and does not persist, cache, queue, trace, or log it.
4. BYOK is available only to signed-in accounts with the owner-granted `byok` special permission. The server checks the permission against the verified Google login email on every request. Client flags, plan names, UI state, and locally stored permission claims do not grant access.
5. BYOK calls do not debit ViewTube credits. They still produce sanitized usage/provenance telemetry. Hosted fallback requires explicit user consent.
6. Revocation must take effect on the next request. The user can clear the browser-held key; ViewTube must not silently upload, migrate, or delete existing local credentials.

## Why this choice

- Avoids introducing a high-value server-side credential database before managed encryption, key rotation, operational access, backup/deletion, and incident-response controls are available.
- Allows the server to enforce account permission, normalize provider usage, apply request limits, and record a trusted operation receipt.
- Keeps credential custody and usage accounting separate.
- Matches the existing special-permission policy: BYOK is not a plan entitlement and is not available to every account.

## Threat model and controls

- Browser localStorage is not encrypted by ViewTube and is readable by same-origin JavaScript. XSS, compromised dependencies, malicious extensions, and shared-device access remain risks.
- Never place keys in URLs, headers that may be captured by proxies, logs, analytics, diagnostics, error payloads, prompts, persisted operation records, or support exports.
- Use HTTPS only; reject cross-origin requests; require an authenticated ViewTube session and active owner grant; enforce payload limits, timeouts, per-account rate limits, and provider/model allowlists.
- Redact request bodies at ingress and provider errors at egress. Do not log raw request objects.
- Do not use a shared ViewTube provider key as a substitute for a user's BYOK key.
- A JavaScript string cannot be reliably zeroed; “transient” means no application persistence or intentional retention, not guaranteed memory erasure.
- Session-only browser storage may be evaluated separately. It reduces persistence on shared devices but does not protect against active same-origin script execution.

## Implementation sequence

1. [x] Add a provider adapter that accepts a request-scoped key and has no persistence/logging path.
2. [x] Add a permission-guard contract that requires a verified account email and active owner grant; ignore client-supplied flags.
3. [ ] Back the permission guard with the canonical server-side grant/revocation store and owner-only administration workflow.
4. [ ] Add authenticated API route with HTTPS/origin enforcement, body redaction, rate limiting, timeout and request validation.
5. [ ] Connect the route to the Brain model gateway and provider usage receipt; no credit debit for BYOK.
6. [ ] Gate the key UI on server-confirmed permission; accounts without permission see an access-request card.
7. [ ] Migrate validation to the server; never silently upload existing browser keys.
8. [ ] Clear/ignore legacy key aliases according to an explicit user-visible migration; test key deletion and revocation.
9. [ ] Run sentinel tests proving the key is absent from logs, traces, telemetry, persistence, responses, and built assets.
10. [ ] Complete security review and staged certification before release.

## Explicitly not selected

- No server-side encrypted per-user key vault in this phase.
- No ViewTube-managed shared provider key for BYOK traffic.
- No BYOK entitlement based on subscription tier.
- No automatic migration of locally stored keys.
- No hosted-credit fallback without explicit user consent.

## Release gates

This ADR does not authorize production enablement. The BYOK route remains unavailable until the grant store, authenticated route, permission UI, rate limits, secret redaction, migration behavior, tests, and security review are complete. Hosted generation remains separately blocked by unverified provider rates.
