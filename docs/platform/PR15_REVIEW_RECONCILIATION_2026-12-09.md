# PR #15 — Review Reconciliation

Date: 2026-12-09
Branch: `agent/macro-11-7-10-13-15-2026-12-09`
PR: [#15](https://github.com/ViewtubeConor/Viewtube/pull/15)

A review of PR #15 raised five blocking concerns and a CI assessment. This file
records, for each claim, whether it held against the code, what evidence decided
it, and what the correction pass changed. It exists so the next reviewer does not
have to re-derive any of it.

## 1. Credit accounting — confirmed, corrected

Claim: the quote is signed, but the server signs client-supplied token counts and
`gemini.ts` charges after generation rather than reserving first.

Evidence: `src/services/gemini.ts` called `consumeUnifiedAiCredits()` inside the
post-generation metering block, which quoted and immediately consumed. The
reserve/settle/release routes existed but nothing used them.

Correction (commit `6876d5be3`):

- `src/services/account/aiCreditReservation.ts` adds
  `beginAiCreditReservation()`: quote with headroom, reserve, return settle and
  release handles. Settlement clamps reported usage to the reserved tokens.
- `gemini.ts` reserves before both the unary and streaming calls, releases on a
  failed request or an empty stream, settles otherwise.
- `server/account-store.mjs` refuses settlement above the reservation in both
  the Postgres and file backends.
- `server/ai-credit-reservation.test.mjs` proves hold, refund, ceiling refusal,
  single release and insufficient-balance refusal.

What remains true and is not fixed: the token counts still originate in the
browser's view of the provider response. The ceiling bounds loss; it does not
attest usage. Attestation requires server-side provider execution, which this
repository does not have. Any document claiming "server-authoritative usage
metering" for ViewTube today would be wrong.

## 2. Stripe accounting — confirmed, corrected

Claim A: `checkout.session.completed` and `invoice.paid` can both grant a month,
and event-level idempotency cannot see it because each has its own event id.

Evidence: both types entered the same granting branch in
`server/billing-server.mjs`, and the ledger key was `event.id`.

Claim B: cancellation zeroed `creditBalance`, destroying purchased credits.

Evidence: `customer.subscription.deleted` set `creditBalance: 0`.

Correction (commit `a18c5d48d`):

- `resolveGrantPeriodKey()` scopes a grant to the top-up checkout, or to the
  subscription billing period (`subscription:<id>:<period_start>`).
- `isDuplicateGrant()` compares against the account's `lastGrantPeriodKey`; a
  duplicate refreshes plan state without touching the balance or the ledger.
- Cancellation withdraws `monthlyCreditGrant` and `rolloverCap` and leaves the
  wallet intact, recording `subscriptionGrantRevokedAtIso`.
- `mode` is now read from the session object, where Stripe actually puts it,
  not only from metadata.

Still open, unchanged: `customer.subscription.updated`, refunds, and live
Stripe certification.

## 3. Authentication — partially confirmed, corrected

Claim: refusing to expose `vt_auth.accessToken` is not the same as removing the
stored credential.

Evidence: `getAccessToken()` returns `null` outside the legacy transport, but
`vt_auth`, `vt_session`, `yt_access_token` and `yt_oauth_code` were left in
localStorage.

Correction: `authSession.ts` exports `purgeLegacyCredentials()` and runs it on
load when the active transport is the account server. Tests cover purge and the
already-clean case.

Still open, by design and documented: two direct browser-upload files
(`services/googleService.ts`, `services/youtube/youtubeDataFetcher.ts`) remain
allowlisted, and `server/simple-auth.mjs` with its `vercel.json` rewrites still
backs `/api/youtube/*`. Both are follow-up work, not silently accepted.

## 4. Beta routing — confirmed, corrected

Claim: a path promoted through `VITE_BETA_ROUTE_ALLOWLIST` disappears from
navigation but stays reachable by direct URL, because only `lifecycle: "beta"`
routes were wrapped in `BetaRouteGuard`.

Evidence: `isNavigable()` gated the allowlist for menus; nothing gated the route
table.

Correction: `src/app/BetaRouteGate.tsx` wraps the whole route table in
`AppRoutes.tsx` and applies `isRouteVisible()` to every request, so allowlist and
lifecycle are the same promise enforced in one place. The governance test
asserts the gate wraps `<Routes>` and that it reads `config.routeAllowlist`.

Still open: no page is tagged `lifecycle: "beta"`, and no staging deployment
exists in repo config. The policy is wired; the deployment is a separate action.

## 5. Gemini metadata — confirmed, corrected

Claim: `gemini-3.5-flash-lite` and `gemini-3.5-transcribe` were filed under family
`3.8`.

Evidence: both candidate records carried `family: "3.8"`.

Correction: `"3.5"` added to `GeminiModelFamily`, both records corrected, and a
test now derives the expected family from the model id so the field cannot drift
into a grouping convenience again.

Also corrected in the same pass: `npm run test:gemini-sdk` is now a step in the
`gemini-governance` release gate. Adding a script was not the same as gating CI.

## 6. CI assessment — partly wrong

The review reported the production build and local smoke test as failing. They
pass: `production-build` and `local-smoke` are green on
`da6e3bb7ec5d89ae5fd428d03e4833bf1fa635bd`.

Six checks do fail, and all six are baseline failures, not regressions:

| Check | Failure | Baseline evidence |
| --- | --- | --- |
| `focused-contracts` | Studio counter/dropdown CSS contract | Studio files untouched by this branch |
| `source-governance` | Studio confirmed-catalog audits | same |
| `gemini-governance` | `GeminiKeyContext.test.ts` provider-message mapping | fails identically at the base commit |
| `public-page-resolver` | typecheck: missing `studio-ui` modules | 85 errors at base |
| `static-quality` | typecheck + runtime lint | 85 errors at base |
| `full-suite` | inherits the above | same |

Reproducible comparison: `npx tsc -b` reports 85 errors on this branch and 85 on
`fix/studio-controls-regression-recovery-2026-10-31`, verified by running it in a
clean worktree at that commit. `src/context/GeminiKeyContext.test.ts` fails at
the base commit with the same assertion.

This does not make the PR green, and it should not be merged on the claim that
"everything else is baseline" without the numbers above.

## Summary of merge posture

| Workstream | Review verdict | Post-correction state |
| --- | --- | --- |
| Gemini governance | keep, refine | metadata fixed, audit gated in CI |
| Authentication | keep, finish | legacy credentials purged; two upload exceptions remain |
| Credit accounting | rework integration | reservation lifecycle wired; usage attestation still client-supplied |
| Stripe lifecycle | keep, fix accounting | period dedupe and wallet preservation done; refunds/updates open |
| Beta mode | keep, finish routing | router-level gate enforces allowlist; no beta page or staging deploy yet |
| Release gates | resolve failures | proven baseline, still red |

The honest reading is that four of five workstreams are now complete against
their original acceptance criteria plus the review's corrections, and the fifth
(credits) is complete as a ceiling but incomplete as attestation.
