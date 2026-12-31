# Phase 0 — Production and Review Baseline

**Class:** EVIDENCE / AUDIT REPORT  
**Status:** PARTIAL — repository and source facts inspected; Google Console and external reviewer evidence still required  
**Audit date:** 2026-12-23  
**Repository:** https://github.com/ViewtubeConor/Viewtube  
**Default branch:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Default-branch HEAD inspected:** `08170d714d0b2422107973e90c569669696abff7`  
**Audit branch:** `feat/google-cloud-api-compliance-domain`  
**Related PR:** https://github.com/ViewtubeConor/Viewtube/pull/308

## 1. Verified repository baseline

- GitHub reports the repository default branch as `fix/studio-controls-regression-recovery-2026-10-31` in the preceding domain setup record; the inspected tip is `08170d7`, the merge commit for PR #306.
- PR #308 is open, draft, unmerged, and currently reported mergeable. Its base is the default branch and its verified head is `2729946ea2d6ebddbc77574be02945ef81e9543b` (rechecked 2026-12-23).
- PR #308 has no issue comments and no submitted review records at audit time. Therefore, no prior Google verification feedback was found in this PR.
- A repository-wide GitHub code search for Google OAuth verification/rejection reviewer feedback returned no matching source documents. This does not establish that no email or Verification Center feedback exists externally.

## 2. Production facts — user-reported, not independently verified

- Production URL: https://viewtube.live
- Google sign-in/authorization: reported working.
- Branding: reported verified and shown to users.
- Data-access verification: reported not approved.
- Previous rejection reason, reviewer message, submission date, submitted scope snapshot, and prior demo URL: **UNKNOWN — external evidence not present in repository search or PR #308 comments/reviews**.
- The scope classification discrepancy supplied by the user remains unresolved: `yt-analytics.readonly` was listed in both the non-sensitive and sensitive groups.
- Production Gemini 403 and slow YouTube video request are recorded as cross-domain operational observations. The Gemini issue remains owned by AI Platform & Monetization.

## 3. Source-confirmed authorization paths

### A. Account server OAuth

File: [server/account-auth.mjs](https://github.com/ViewtubeConor/Viewtube/blob/08170d714d0b2422107973e90c569669696abff7/server/account-auth.mjs)

- Exports `GOOGLE_SCOPES` containing `openid`, `profile`, `email`, `youtube.readonly`, `youtube.force-ssl`, `youtube.upload`, `yt-analytics.readonly`, and `yt-analytics-monetary.readonly`.
- Adds `youtubepartner` when `YOUTUBE_CONTENT_OWNER_DISCOVERY_ENABLED === "true"`.
- Builds authorization URL at `POST /api/account/auth/start`; callback is `GET /api/account/auth/callback`.
- Uses `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, and `GOOGLE_OAUTH_REDIRECT_URI` (default callback path `/api/account/auth/callback`).
- Callback persists the actual returned `token.scope` list and invokes channel discovery; partner content-owner discovery is conditional on the partner scope and feature flag.

### B. Simple-auth OAuth

File: [server/simple-auth.mjs](https://github.com/ViewtubeConor/Viewtube/blob/08170d714d0b2422107973e90c569669696abff7/server/simple-auth.mjs)

- Exports a separate `CORE_SCOPES` list: `openid`, `profile`, `email`, `youtube.readonly`, `youtube.force-ssl`, `yt-analytics.readonly`, and `yt-analytics-monetary.readonly`.
- It does **not** include `youtube.upload` or conditional `youtubepartner`.
- Builds a separate authorization URL using the same `GOOGLE_OAUTH_CLIENT_ID` / `GOOGLE_OAUTH_CLIENT_SECRET` environment variable names, but its production callback is `/api/auth-callback`.
- The actual project/client assignment and active route selection must be verified in deployment configuration. Shared environment-variable names do not prove which flow is active or whether the clients are identical.

### C. Legacy browser OAuth

File: [src/services/auth/authSession.ts](https://github.com/ViewtubeConor/Viewtube/blob/08170d714d0b2422107973e90c569669696abff7/src/services/auth/authSession.ts)

- Retains a legacy implicit OAuth transport path and a browser authorization scope list that includes YouTube read, force-SSL, upload, Analytics read, and monetary Analytics.
- Contains localStorage credential read/write and cleanup code; comments describe legacy implicit flow as an opt-in, non-production escape hatch, but source still contains the path.
- The same file contains cleanup of old localStorage credential keys on the account-server transport, so the existence of legacy code does not by itself prove that production currently uses it.
- Runtime transport selection and deployed bundle behavior remain to be tested.

## 4. Privacy-policy discrepancy — confirmed source issue

File: [public/privacy.html](https://github.com/ViewtubeConor/Viewtube/blob/08170d714d0b2422107973e90c569669696abff7/public/privacy.html)

The public policy currently makes conflicting architectural statements:
- Section 1.B says OAuth access tokens are stored in browser localStorage.
- Sections 1.C and 5 describe server-side Authorization Code + PKCE and encrypted persisted server credentials.
- Section 5 says short-lived browser-side OAuth access tokens are stored in localStorage.
- Section 7 repeats localStorage token retention and cached analytics behavior.

The current repository contains server-side OAuth flows and an auth-session module that removes legacy credential keys when the account-server transport is active. The policy must be reconciled against the actual production-selected flow and all surviving feature paths. Do not simply delete the browser-storage disclosure until the legacy path and all consumers are proven inactive/removed.

## 5. API and capability evidence found

- `src/services/youtube/apiCapabilityRegistry.ts` maps channel/video/playlist reads to `youtube.readonly`, comment writes and upload/thumbnail actions to `youtube.force-ssl` / `youtube.upload`, Analytics reports to `yt-analytics.readonly`, monetary metrics to both Analytics scopes, and bulk Reporting jobs to content-owner context.
- `api/youtube/_route.mjs` implements typed routes for Analytics query, Reporting jobs/reports, videos, playlists, and comments.
- `server/account-auth.mjs` also retains older account-scoped routes for comments, captions, playlist mutations, video edits, thumbnails, and resumable video uploads.
- The generic `/api/account/google-proxy` route remains in `server/account-auth.mjs`; `src/services/youtube/googleReadTransport.ts` and VT Sync local adapter still reference it. A separate architecture plan describes its retirement only after parity tests. This is an unresolved legacy transport path, not proof that all API calls use the typed routes.

## 6. Phase 0 unknowns / blockers

1. Previous Google Verification Center reviewer feedback and rejection reason.
2. Exact Google Cloud project ID and current OAuth app audience/publishing status.
3. Every OAuth client ID in the project and which deployed route/host uses each (record IDs only; never secrets).
4. Actual production deployed commit SHA and Vercel/hosting environment variable selection.
5. Current live Data Access scope list and Google classification for each exact URI.
6. Current redirect URIs, JavaScript origins, authorized domains, API enablement, quota, billing and key restrictions.
7. Whether the legacy browser OAuth path is reachable in the production build.
8. Whether the separate simple-auth and account-auth routes share one OAuth client or represent different clients.
9. Live feature reachability and staging test account availability.

## 7. Next evidence required

Obtain the original Google rejection email and/or Verification Center finding text, plus screenshots/exports of the live Google Auth Platform Branding, Audience, Data Access, Clients and Verification pages. Redact secrets and personal data; OAuth client IDs and project ID may be recorded as identifiers. Do not change settings during evidence collection.

**Phase 0 exit status: NOT MET.** External Google project/client/reviewer facts remain unknown.


## 8. Additional Phase 1 finding — route-level scope enforcement is inconsistent

Further inspection of the typed YouTube API services found:

- `server/simple-youtube.mjs` authenticates a ViewTube session through `requireUser`, then calls `googleJson` for YouTube Data API operations. The inspected handlers do not explicitly verify the required OAuth scope before issuing the upstream request.
- `server/simple-google-client.mjs` loads/refreshes the encrypted Google credential and sends the upstream request, but does not enforce a per-operation scope policy.
- `server/simple-analytics.mjs` explicitly checks `yt-analytics-monetary.readonly` when a monetary metric is requested, but does not explicitly check `yt-analytics.readonly` at the route boundary.
- `server/simple-reporting.mjs` authenticates the ViewTube user session but does not explicitly check the Analytics or partner/content-owner scope or account context before listing/creating/deleting jobs and downloading reports.
- The older `server/account-auth.mjs` handlers do use `requireGoogleScope` for many operations, including comments, captions, playlist mutations, video update, thumbnails and uploads.
- `src/services/youtube/apiCapabilityRegistry.ts` declares required scopes and account contexts, but the inspected typed route handlers do not import or call its validation functions. Treat the registry as capability metadata until runtime wiring is proven.

This is a confirmed **authorization-policy enforcement inconsistency** in source. Google may reject upstream calls when a grant is missing, but that is not equivalent to ViewTube enforcing least-privilege and feature authorization before making the request. Add focused tests and reconcile the route policy before using the registry as proof of scope enforcement.

Source files:
- [server/simple-youtube.mjs](https://github.com/ViewtubeConor/Viewtube/blob/08170d714d0b2422107973e90c569669696abff7/server/simple-youtube.mjs)
- [server/simple-analytics.mjs](https://github.com/ViewtubeConor/Viewtube/blob/08170d714d0b2422107973e90c569669696abff7/server/simple-analytics.mjs)
- [server/simple-reporting.mjs](https://github.com/ViewtubeConor/Viewtube/blob/08170d714d0b2422107973e90c569669696abff7/server/simple-reporting.mjs)
- [server/simple-google-client.mjs](https://github.com/ViewtubeConor/Viewtube/blob/08170d714d0b2422107973e90c569669696abff7/server/simple-google-client.mjs)
- [src/services/youtube/apiCapabilityRegistry.ts](https://github.com/ViewtubeConor/Viewtube/blob/08170d714d0b2422107973e90c569669696abff7/src/services/youtube/apiCapabilityRegistry.ts)


## 9. External Google reviewer evidence recovered (2026-12-23)

The user supplied multiple Google Third-Party Data Safety Team notices. The full finding-by-finding analysis is recorded in [GOOGLE_REVIEW_FINDING_DISPOSITION.md](./GOOGLE_REVIEW_FINDING_DISPOSITION.md).

Confirmed historical project identifiers:
- Project number: `365513395077`
- Project ID: `gen-lang-client-0764666713`

Google's substantive blockers:
1. Privacy policy did not specify data-protection mechanisms for sensitive data.
2. Active app OAuth scopes and Cloud Console Data Access scopes did not strictly match.
3. Updated demo video must show every OAuth flow, complete consent screen with language set to English, and real app functionality for each retained scope.

Google supplied two different historical scope snapshots. Snapshot A reported four code scopes (including `yt-analytics.readonly`) versus eight Console scopes. Snapshot B reported three code scopes (no `yt-analytics.readonly`) versus six Console scopes. The scope set therefore changed across review cycles or authorization paths; these must be treated as separate historical observations, not a current inventory.

A later notice says the old request was closed after 90 days without an update and must be resubmitted in Cloud Console. The prior ticket is closed; it is not awaiting an email reply.

**Phase 0 reviewer-feedback recovery: COMPLETE.** The external findings are now known. Phase 0 overall remains partial until the live Cloud project/client/configuration and production deployment facts are verified.


## 10. Additional auth topology audit — 2026-12-23

**Default branch rechecked:** `fix/studio-controls-regression-recovery-2026-10-31` at `08170d714d0b2422107973e90c569669696abff7`.  
**PR #308 rechecked:** open, draft, unmerged, currently mergeable; head `2729946ea2d6ebddbc77574be02945ef81e9543b`.

### Canonical flat flow and second active flow

The architecture document `docs/architecture/SIMPLE_AUTH_V1.md` declares Simple Auth as the canonical browser-facing auth owner. Source confirms:
- `src/auth/AuthProvider.tsx` calls `fetchSimpleSession()`, which reads `/api/auth-session`.
- `src/auth/session.ts` starts login through `/api/auth-start`.
- `vercel.json` rewrites the flat routes to `api/auth.mjs`, which invokes `routeSimpleAuth`.
- `server/simple-auth.mjs` requests `CORE_SCOPES` and uses the `/api/auth-callback` production callback.

However, a second account-intent flow is still used:
- `src/context/GlobalDataContext.tsx` calls `beginAccountIntent(resolveAccountIntent(...))`.
- `src/services/auth/authSession.ts` also calls `beginAccountIntent('connect_channel')` when the selected auth transport is `server`.
- `src/services/account/accountCoordinator.ts` starts `POST /api/account/auth/start`.
- `server/account-auth.mjs` handles that endpoint and requests `GOOGLE_SCOPES`, a different list that includes `youtube.upload` and conditionally `youtubepartner`.

The account server also retains `/api/account/google-proxy`, still referenced by `googleReadTransport.ts` and VT Sync. Its retirement is not safe until those callers are migrated and tested.

### Confirmed deployment-topology route divergence

The same compatibility paths have different dispatch behavior:

| Public path | Vercel deployment | Monolithic `server/billing-server.mjs` |
|---|---|---|
| `/api/auth/google/start` | Rewrite to `api/auth.mjs` → Simple Auth | Intercepted by `handleAccountRoute` alias → Account Auth |
| `/api/auth/session` | Rewrite to `api/auth.mjs` → Simple Auth session | Intercepted by `handleAccountRoute` alias → Account snapshot |
| `/api/auth/logout` | Rewrite to `api/auth.mjs` → Simple Auth logout | Intercepted by `handleAccountRoute` alias → Account sign-out |

This is confirmed by the Vercel rewrites, `api/auth.mjs`, `server/simple-auth-route.mjs`, the alias map in `server/account-auth.mjs`, and monolithic dispatch order (account route before simple-auth route). Therefore, the statement in `SIMPLE_AUTH_V1.md` that these aliases resolve to the same Simple Auth operations is not true across deployment topologies.

The flat routes are the explicit Simple Auth contract. The compatibility aliases must not be assumed safe or canonical until their callers, deployment behavior and migration requirements are reconciled. No route has been removed in this audit.

### Scope and policy implications

- There are two server-side consent builders using the same environment variable names for the OAuth client ID/secret but requesting different scopes and using different callback paths.
- Sharing environment-variable names does not prove both deployments use the same client ID or the same runtime environment values.
- The current frontend uses Simple Auth session state in one path and unified account intent/snapshot behavior in another. Canonicalizing the consent flow therefore requires a caller migration and compatibility plan, not merely merging two arrays.
- Existing route-level scope enforcement remains inconsistent as recorded in Section 8. The registry remains metadata, not proof of enforcement.
- Legacy implicit-grant code is restricted by the auth transport policy in production builds, but all direct browser Google API callers and deployment environment selection still need exhaustive verification.

### Required implementation sequence

1. Add regression tests proving the current route ownership and dispatch order for both Vercel and monolithic server routing.
2. Inventory and migrate production callers so Simple Auth is the only browser session/login owner, unless a documented distinct account-intent operation is proven necessary.
3. Keep account-only lifecycle operations under `/api/account/*`; remove overlapping public aliases only after caller search and compatibility tests.
4. Decide the minimum scope set from endpoint/method/feature evidence. Do not merge `CORE_SCOPES` and `GOOGLE_SCOPES` until optional upload and partner capability behavior is explicitly designed.
5. Wire the capability/scope policy into each typed route and legacy route, with failing tests first.
6. Reconcile privacy disclosures only after deployed runtime selection and every remaining browser-storage consumer are verified.

**Status:** source topology finding confirmed; no runtime behavior changed. No OAuth client, scope, production deployment, Cloud Console setting or privacy policy was modified.


## 11. Post-merge current-head reconciliation — 2026-12-23

**Repository default branch:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Exact source head inspected:** `c06ba8a3a484a56b17422ceec65bbcd9a5d9e3c7`  
**Merged compliance documentation:** PR [#308](https://github.com/ViewtubeConor/Viewtube/pull/308), merge commit `5809219a1db7a81d40ad1c0e3da9b437d937febb`.  
**Merged route ownership fix:** PR [#309](https://github.com/ViewtubeConor/Viewtube/pull/309), merge commit `83dcac0ffd36009e05c89f7cbb27f4c2778a461a`.

This section supersedes the earlier statements in Section 10 that PR #308 was open and that the public compatibility aliases were still intercepted by Account Auth. Both PRs are now merged.

### Route ownership after PR #309

The Account Auth alias map no longer claims:
- `/api/auth/google/start`
- `/api/auth/session`
- `/api/auth/logout`

Simple Auth owns these compatibility aliases in the monolithic server, matching the existing Vercel rewrites. The distinct `POST /api/account/auth/start` account-intent flow remains owned by Account Auth. The two OAuth builders and scope arrays remain separate; PR #309 did not consolidate them or change scope requests.

### Current source evidence for scope enforcement

The earlier Section 8 finding that the typed API path had no application-side scope enforcement is stale and must not be repeated as a current finding. On the inspected head:

- `server/simple-google-client.mjs` refuses to obtain a Google access token unless a non-empty scope requirement is supplied, checks the stored granted scopes with `assertGoogleScopes`, and applies the check before both cached-token use and refresh.
- `googleJson` derives a requirement from the destination URL and HTTP method through `resolveGoogleScopeRequirement` before sending the upstream request.
- `server/google-scope-policy.mjs` maps YouTube Data API read/write/upload operations, thumbnail upload alternatives, YouTube Analytics reports, and YouTube Reporting API routes; unknown Google API destinations fail closed.
- `server/simple-youtube.mjs` uses the shared guard for its direct-fetch playlist removal and thumbnail upload paths by passing explicit requirements to `getServerGoogleAccessToken`.
- `server/simple-analytics.mjs` additionally checks both Analytics read and monetary Analytics scopes when requested metrics are monetary. The shared Google client independently checks the Analytics read scope before the API call.
- `server/simple-reporting.mjs` uses `googleJson` for Reporting API calls and passes an explicit Analytics-read requirement for direct report downloads and job deletion.
- Older `/api/account/youtube/*` handlers use `requireGoogleScope` before direct Google fetches. The generic account Google proxy validates its destination and checks a resolved scope requirement before forwarding.
- `server/google-scope-policy.test.mjs` contains unit tests for read, write, upload, thumbnail alternatives, Analytics, Reporting, missing-scope rejection and unknown-route fail-closed behavior.

**Remaining scope-policy review:** this is meaningful enforcement evidence, but it is not yet a complete scope-to-method certification. The generic policy classifies YouTube Data API calls by HTTP verb (GET → `youtube.readonly`; non-GET → `youtube.force-ssl`) except the explicit video-upload and thumbnail-upload paths. The capability registry in `src/services/youtube/apiCapabilityRegistry.ts` remains a separate metadata registry and is not directly consumed by every route. The older Account Auth routes retain their own explicit guards. Exhaustively reconcile every direct fetch, API method, route and actual feature before treating this as a final scope matrix.

### Current privacy-policy/source evidence

- Server OAuth credential records store encrypted token ciphertext; the server auth implementations use AES-256-GCM helpers and require `ACCOUNT_TOKEN_ENCRYPTION_KEY` in production.
- Server OAuth uses Authorization Code + PKCE, state/nonce validation, and HttpOnly session cookies with Secure in production and SameSite=Lax.
- The browser legacy implicit-grant code still exists, but `authSession.ts` describes it as an opt-in non-production escape hatch. When server transport is active, legacy credential keys are purged. The exact production environment/transport selection is still not independently verified.
- `public/privacy.html` still describes browser localStorage access-token storage and cached analytics. This may describe the legacy opt-in path, but it must be reconciled with the exact production transport and any active browser-side API consumers before the policy is rewritten. Do not remove those statements or claim the legacy path is unreachable without deployment evidence.

### CI evidence for PR #309

The release-gates run for PR #309 head `33cde3f189ef12ae41e23258526489e98d19c1f2` (run 51439191569) completed with overall **failure**. The production build and local-smoke jobs passed. The source-governance, focused-contracts, full-suite and static-quality jobs failed on unrelated existing Studio Controls, Brain/Vault contract and TypeScript issues. Importantly, the `npm run account:test` step was skipped because an earlier focused-contract step failed; therefore the new alias regression test was not executed by that run. Do not claim PR #309's new test passed. A targeted account-test run and green release gates remain required.

### Current exit status

- PR #308 and PR #309 are merged.
- Public compatibility alias ownership is now unified for Simple Auth.
- Source-level scope enforcement exists across the inspected typed and account route families, with the above reconciliation gaps remaining.
- The production OAuth client ID, actual deployed commit, live Cloud Console Data Access list/classifications, redirect/origin configuration, active production transport, and token-granted scope set remain unverified.
- Privacy policy remains unreconciled against confirmed production runtime.
- No production configuration, OAuth scope request, Google Cloud setting, privacy policy, deployment, demo recording or verification submission was changed by this audit.

**Phase 0 remains PARTIAL. Phase 1 remains PARTIAL.**


### Privacy-policy correction prepared — 2026-12-23

The draft policy in this branch now corrects two source-confirmed inaccuracies:

- Production builds cannot select the browser implicit-grant transport: `resolveAuthTransport` permits it only when explicitly opted into and `production === false`. Production Google OAuth tokens are therefore server-held, not browser-localStorage tokens.
- Analytics results are cached in browser `localStorage`; the auth logout/disconnect path does not clear `yt_analytics_cache`. The policy now says that disconnect/logout does not delete this cache and discloses that the cache is not separately encrypted by ViewTube.

The policy also explains the server-side AES-256-GCM token ciphertext and production encryption-key requirement, plus existing session and request protections. These statements are grounded in the current source. This is a proposed policy file change only: it has not been published or deployed, and must be checked against the actual production build, environment and public URL before submission.
