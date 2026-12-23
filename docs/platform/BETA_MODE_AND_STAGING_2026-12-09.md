# Beta Mode, Route Policy, and Isolated Staging

Status: implemented in code and covered by tests.
Date: 2026-12-09
Task: macro task 15 — "Create the beta mode: allowlist, route policy, and isolated staging".

## Why this exists

The repository already had a lifecycle vocabulary (`production`, `beta`, `lab`,
`hidden`, `legacy`, `unclassified`) in `src/app/pageRegistry.ts`, but nothing
consumed it. Every route in `PAGE_REGISTRY` was equally reachable, and every
navigation surface decided visibility independently. That produces a specific
failure mode: an in-progress surface ships to production because a nav contract
mentioned it, or because someone with the URL found it.

Beta mode fixes that with four separate decisions that are easy to audit:

| Decision | Where | Question |
| --- | --- | --- |
| Switch | `VITE_BETA_MODE` | Is beta on for this build at all? |
| Isolation | `VITE_DEPLOY_ENV` | Is this build even allowed to run beta? |
| Audience | `VITE_BETA_ALLOWLIST` | Who is inside the beta session? |
| Surface | `lifecycle: "beta"` + `VITE_BETA_ROUTE_ALLOWLIST` | Which routes are beta? |

All four live in `src/config/betaMode.ts`. Nothing else in the app decides
beta membership.

## Fail-closed rules

These are enforced by `src/config/betaMode.test.ts`:

1. Beta is off unless `VITE_BETA_MODE === "true"` exactly.
2. Beta is refused whenever `VITE_DEPLOY_ENV` is `production`. The only isolated
   values are `staging`, `preview`, and `development`; an unrecognized value
   degrades to `production`, i.e. off.
3. An empty or whitespace-only allowlist admits nobody. A trailing comma after
   the last entry cannot become a wildcard.
4. Subjects match case-insensitively, and a missing subject is never a match.
5. The allowlist key is the YouTube channel id (`betaSubjectFromAccount`), which
   is server-verified. A display name or a typed email is not proof of identity.

## Route policy

`classifyRouteVisibility` maps a registry entry to one of three states:

- `visible` — `lifecycle: "production"`. Offered to everyone.
- `beta_gated` — `lifecycle: "beta"`, or a path listed in
  `VITE_BETA_ROUTE_ALLOWLIST`. Offered only inside an active beta session.
- `hidden` — `lab`, `legacy`, `hidden`, `unclassified`, or any internal prefix.
  Never offered in a menu.

Three consumers apply the policy:

- `pagesForNavigation(surface, context)` in `src/app/pageRegistry.ts`, used by
  the top nav and drawer.
- `quickSwitcherPages(context)` in `src/services/recentDestinationHistory.ts`.
- `BetaRouteGate` in `src/app/AppRoutes.tsx`, which wraps the whole route table.
  This is what makes `VITE_BETA_ROUTE_ALLOWLIST` a real gate rather than a
  navigation hint: a promoted path is refused by direct URL too.

`PAGE_REGISTRY` itself is never filtered. That matters for two reasons: the
`AppRoutes.tsx` lockstep governance test keeps working, and deep links to lab or
hidden routes keep resolving. Hiding is a navigation decision, not an
authorization one — the exception is beta routes, which are genuinely gated by
`<BetaRouteGuard>` (`src/app/BetaRouteGuard.tsx`) and would otherwise be
reachable by anyone who guessed the URL.

### Internal prefixes

`/internal`, `/render-bench`, and `/crown` are hidden regardless of lifecycle
tag. A prefix match is required, so `/internals` is a different route and is not
caught accidentally.

## Isolated staging

The isolation rule is a build property, not a runtime toggle, so a stray flag
cannot promote production. To stand up staging:

1. Deploy a separate project (or a Vercel preview scope) with
   `VITE_DEPLOY_ENV=staging` and `VITE_BETA_MODE=true`.
2. Populate `VITE_BETA_ALLOWLIST` with the channel ids of the test accounts.
3. Leave the production deployment with `VITE_BETA_MODE` unset or `false`. Even
   if it were set, `VITE_DEPLOY_ENV` defaults to `production` and beta stays off.
4. Keep the account and billing backends separate. `VITE_DEPLOY_ENV` is a
   client hint for the beta policy; it is not an authorization boundary for data
   access, so staging must not point at the production account store or the
   production Stripe keys.

`VITE_BETA_*` values are compiled into the client bundle. The allowlist is
therefore visible to anyone who downloads the JS. That is acceptable because it
is only a channel-id list and the guard is a UI gate — but it means a beta route
must not assume the guard protects data. Server endpoints behind beta features
still need their own authorization.

## What is not done yet

- No route is currently marked `lifecycle: "beta"`. The policy is wired and
  tested, but the first beta page still has to be tagged and wrapped in
  `<BetaRouteGuard>`; the governance test in
  `src/app/__tests__/betaRouteGovernance.test.ts` fails if a tagged route is not
  wrapped.
- No staging deployment exists in this repository's config yet. The Vercel setup
  targets one production project and `render-worker.env.example` documents a
  single worker; isolating staging is a deployment action, not a code change.
- The account store still has a single on-disk directory
  (`ACCOUNT_STORE_DIR`), so staging isolation depends on configuring a different
  directory per deployment rather than on any code-level separation.
