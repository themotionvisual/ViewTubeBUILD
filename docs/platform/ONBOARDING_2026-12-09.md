# Onboarding, account creation, and channel connection (task 16)

Status: implemented 2026-12-09. Owner: `src/services/onboarding/firstRunState.ts`,
`src/components/onboarding/`.

## The path

| Step | What happens | Skippable |
| --- | --- | --- |
| `welcome` | One screen: what this is, how long it takes, that progress is kept | no |
| `sign_in` | Google sign-in. Creates the ViewTube account; no channel access requested yet | yes ("Skip for now") |
| `permissions` | Every scope explained before it is requested | no (must be read) |
| `channel` | Connect YouTube, or explicitly choose sample data | yes (sample data) |
| `complete` | Terminal, reports the mode it ended in | — |

## Resumability

`resumeFirstRunState(local, server)` merges two records and keeps the furthest
progress:

- the server onboarding row (`status`, `nextStep`, `context`) is authoritative
  once signed in, so progress follows the account to another device;
- a local draft in `localStorage` (`vt_first_run_draft_v1`) survives a reload
  before sign-in.

A stale server row cannot drag a device backwards, and a stale local draft
cannot overwrite server progress. `status: "complete"` or `"skipped"` ends the
flow outright, so an existing account signing in on a new device does not see
onboarding again.

Every step change writes both copies. If the server write fails, the flow says
so ("It is kept on this device") rather than pretending the save succeeded.

## Sample mode is labelled

Choosing sample data sets `mode: "sample"`, stamps `sampleModeChosenAt`, and
persists status `skipped` — not `complete`, so nothing downstream can report a
sample-data account as fully onboarded. The completion screen says the charts
are labelled Sample, and `serverOnboardingPayload` carries the mode in
`context` for the app to read.

## Permission explanations

`CHANNEL_PERMISSION_EXPLANATIONS` covers four scopes and, for each, states what
is granted, what it is used for, and what stops working if it is declined. Only
`youtube_read` is required. `youtube_analytics_read`, `youtube_monetary_read`
and `youtube_upload` are optional, and the declining text for analytics says the
dashboards will show missing data rather than zeros.

This is the in-app explanation. It is not a substitute for Google OAuth
verification, which is tracked separately: the privacy policy and the
verification submission still have to name these scopes for production, and
until then the test-user allowlist is what keeps the flow usable.

## Sign-out

Sign-out already existed on both layouts: `AdaptiveNavigationShell` renders the
account menu for desktop and the mobile sheet, and `ApplicationAccountMenu` calls
`account.signOut()`. No new control was added; the onboarding overlay does not
intercept it.

## What is tested

`src/services/onboarding/__tests__/firstRunState.test.ts` (17 tests) covers the
step machine, the sample-mode record, connection clearing an earlier sample
choice, resume in both directions, a completed account not re-running, junk
input from storage, the server payload for each outcome, and the shape of the
permission copy.

`FirstRunOnboardingHost` opens only for a signed-in account whose server status
is `not_started`, and "Remind me later" stores a session dismissal so the flow
cannot trap someone mid-exploration.

## Known gaps

- The flow is not yet rendered inside a mobile-specific layout test; it is one
  responsive overlay, verified by build and unit tests only.
- OAuth verification status is unchanged by this work; the test-user allowlist
  remains required for production.
