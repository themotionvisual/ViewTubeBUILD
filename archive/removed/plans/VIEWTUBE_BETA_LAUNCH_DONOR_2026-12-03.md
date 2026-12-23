# ViewTube Beta Plan
*Static analysis of `fix/studio-controls-regression-recovery-2026-10-31` (uploaded ZIP). December 3, 2026.*

## How far to trust this report
I could read the whole codebase but could not run it. The sandbox has no network, so `npm install` was impossible, and the ZIP has no `.git` folder, so there is no commit history to inspect.

- **Verified by reading code or running dependency-free scripts:** structure, routes, size, env vars, auth and AI wiring, and the findings below.
- **UNVERIFIED:** whether `vite build`, `tsc -b`, `eslint` and `vitest` pass; anything at runtime; production state; git history.
- **Readiness percentages are my judgment from reading, not measurements.** Treat them as ordering, not truth.
The first task in the plan is to run the baseline and replace my estimates with real numbers.

---

## Executive summary
**ViewTube does not need more features to reach beta. It needs subtraction, verification and a working first-run path.** The code is large and mature: about 2,040 TS/TSX files and 683 test files. The repo's own September audit says the foundations are done and what remains are "completion seams." Only 147 `TODO` markers exist in runtime code. The beta risk is not missing code; it is that a new user would land in a sprawling surface that nobody has run end to end.

### Estimated readiness (judgment, static reading only)

Module | Est. beta-ready | Why

Dashboard | ~70% | `/` renders `DashboardRebuild` by default. A widget system, registry and error boundaries exist. Needs empty-state and first-run proof.

AI Brain + chat | ~65% | Deep engine and a route-level error boundary. Browser-side Gemini with BYO key works in principle; hosted-key cost model is unresolved.

Analytics | ~65% | `/analytics` is a local-sync engine with YouTube sync, CSV import and quota guard. The data-in path for a brand-new user is unverified.

Projects | ~60% | Builder, board and storyboard exist, with a server `/api/projects`. Where project data actually persists is unverified.

Studio Hub | ~70% functionally, ~40% as a first impression | 16 stacked modules, and the first one is the internal design reference library.

### Top 5 risks

1. **Build health is unknown, and typecheck definitely fails.** A stray duplicate `src/components/StudioHubConfirmedPrimitiveCatalog.tsx` has 23 unresolved imports. `tsconfig.app.json`includes all of `src`, so `tsc -b` will fail. Separately, `CLAUDE.md` records about 1,800 lint errors and says merges routinely bypass the failing `static-quality` gate.
2. **Google OAuth is an external clock.** Sign-in and YouTube sync depend on Google OAuth. If the consent screen is in testing mode it caps users at a small allowlist, and verification for YouTube scopes can take weeks. Check this today; the code cannot fix it.
3. **AI key and cost exposure.** Gemini is called from the browser (74 `getAiClient()` call sites). If a `VITE_GEMINI_API_KEY` or `VITE_GOOGLE_API_KEY` is set at build time, it ships in the public JS bundle. I found no server-side proxy for it or rate limiting.
4. **Surface sprawl.** Dev and internal routes are publicly mounted (`/crown`, `/audit`, `/component-grid-lab`, `/bench/:id`, `/render-bench/*`, `/legacy/*`, `/dashboard-legacy`, `/studio/internal-analytics`). Studio Hub opens with the design library and stacks 15 tools under it.
5. **State lives in the browser.** The Gemini key, onboarding state and the local analytics DB are browser storage. A new device or cleared cache loses it. The repo's own audit lists this as item 91.

### Recommended order of attack

1. Run the real baseline (install, build, typecheck, tests, smoke) and fix only what blocks `vite build`.
2. Start the Google OAuth verification/allowlist work in parallel; it is calendar time, not dev time.
3. Add a **beta mode** flag that hides everything outside the five modules. Do not delete code.
4. Make the first-run path work: sign in, connect YouTube, first sync, Dashboard shows data.
5. Decide the AI key model: BYO key for beta.
6. Fix empty states, then run the 8-click demo flow on desktop and a phone.
7. Ship to a separate beta deployment, not to `main`.

---

## 1. Inventory
**Stack.** Vite + React + TypeScript (strict), React Router, Radix UI, `@google/genai`, Remotion for the editor. Backend is a Node server (`server/billing-server.mjs`, run via `scripts/production-stack.mjs`) plus serverless handlers in `api/`(`auth`, `youtube`, `brain-intelligence`, `public-channel`, `video-director`, `vt-e1`, `release`). Persistence is Neon Postgres via `DATABASE_URL` (schemas in `server/account-schema.sql` and `server/brain-intelligence-schema.sql`). Billing is Stripe.

**Size (non-test code).**

Area | Files | Lines

`src/services` | 393 | ~95.5k

`src/components` | 292 | ~80.2k

`src/views` | 228 | ~78.9k

`src/features` | 264 | ~43.8k

`server` + `api` | 39 | ~7.7k
Several files are very large and are performance and maintenance risks: `GraphsPageCharts.tsx` (6.9k lines), `VtSyncToolboxDataTable.tsx` (6.4k), `TubeExplorerVisualModules.tsx` (6.3k), `ResearchLab.tsx` (6.0k), `PerformanceHub.tsx` (5.8k), `gemini.ts` (5.1k). None of these needs touching for beta.

**Routing.** `src/app/AppRoutes.tsx` mounts dozens of routes, many of them redirects. The five beta modules map to:

Module | Route | Entry

Dashboard | `/` | `views/Dashboard.tsx` → `views/dashboard/DashboardRebuild`(legacy behind `VITE_DASHBOARD_V9=false`)

AI Brain | `/ai-brain` | `views/AIBrainCommandInterface.tsx` wrapped in `BrainRouteErrorBoundary`

Analytics | `/analytics` (also `/local-analytics`, `/vt-sync-local`) | `features/vt-sync-local/shell/VtSyncLocalAnalyticsPage`

Projects | `/projects` | `views/ProjectCalendarPage.tsx` (Builder + Board + Storyboard)

Studio Hub | `/studio` | `views/StudioHub.tsx`
**Auth and billing.** Google OAuth through `api/auth.mjs` and `server/simple-auth*.mjs`; account state through `UnifiedAccountContext` (flag `VITE_UNIFIED_ACCOUNT_ENABLED`). There is **no route-level sign-in wall**. `EntitlementGate` exists but is not used by any component, so nothing is paywalled today. That is convenient for beta, but it also means no tier enforcement protects AI cost.

**Environment variables the beta needs (names only).**

- *Server:* `DATABASE_URL`, `DATABASE_SSL`, `ACCOUNT_PUBLIC_ORIGIN`, `ACCOUNT_TRUSTED_ORIGINS`, `ACCOUNT_TOKEN_ENCRYPTION_KEY`, `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `GOOGLE_OAUTH_REDIRECT_URI`.
- *Only if billing is on:* `STRIPE_*`.
- *Client:* `VITE_ACCOUNT_API_BASE`, `VITE_UNIFIED_ACCOUNT_ENABLED`, `VITE_GOOGLE_CLIENT_ID`.
- *Do NOT set for beta:* `VITE_GEMINI_API_KEY`, `VITE_GOOGLE_API_KEY`.
**Deployment.** `CLAUDE.md` says `main` auto-deploys to `viewtube.live` through the Vercel project `viewtubebuild`, that every pushed branch gets a preview, and that previews each create a Neon DB branch with a 10-branch free-plan cap; hitting the cap fails deploys with no build logs. `docs/Deployment.md` instead references Render and says production state is **UNVERIFIED**. The two documents disagree, so confirm where the beta will actually be hosted.

**Verification I could run.**

- `check-quarantine-integrity.mjs`: passed.
- `check-src-governance.mjs`: passed.
- `audit-quick-wins.mjs --check`: could not run (missing dependencies).
- `release-preflight.mjs`: could not run (needs `.git`).
- Static check of 4,393 relative imports in non-test `src` files: 25 unresolved. 23 are in the stray catalog file described above; its relative paths are written for `src/components/studio-hub/`. The other 2 are in `src/remotion-editor/`and look like false positives from my checker (a `.js` suffix on a `.ts` file, and a self-referencing `./engine`); UNVERIFIED.
**Hygiene findings.**

- **Duplicated catalog.** There are three divergent copies of `StudioHubConfirmedPrimitiveCatalog.tsx`: the repo root (133 KB), `src/components/` (192 KB, the stray one) and `src/components/studio-hub/` (205 KB, the real one imported by production code).
- **Root clutter.** The repo root holds 60 loose files, including 12 `.patch` files and root-level copies of `StudioControls.tsx`, `AIBrainCommandInterface.tsx` and several CSS and test files. It is UNVERIFIED whether those patches were applied to this branch.
- **TODO distribution.** 147 `TODO` occurrences, concentrated in `src/features/capabilities` (46 files). Only one runtime file in `views/dashboard` carries one, so the incompleteness is documented in the audit docs rather than scattered in code.

---

## 2. Per-module status and shortest path
Legend: **KEEP** as is, **FIX** minimal work, **MOCK** seeded or static data, **HIDE** behind "coming soon" or a flag, **CUT**remove from the beta.

### Dashboard

- **Status:** partial to working. `DashboardRebuild` plus a widget registry, renderer, error boundary and persisted layout (`views/dashboard/*`).
- **Beta path:**
- KEEP the V9 dashboard.
- FIX empty states for a user with no connected channel.
- HIDE `/dashboard-legacy` and the widget picker's experimental widgets.
- The repo's audit flags widget certification and persisted-layout migration as unfinished; DEFER both, but do not rename widgets during beta or saved layouts break.

### AI Brain and chat

- **Status:** partial to working. The UI is `AIBrainCommandInterface.tsx` (2.2k lines) over a deep engine in `src/services/brain` (evidence, outcome ledgers, learning governance, 108 test files). Persistence goes through `api/brain-intelligence.mjs` into Neon.
- **What it calls:** Gemini directly from the browser through `src/services/gemini.ts`. The key is the user's own (stored in the Key Vault) or a `VITE_` env key.
- **Beta path:**
- KEEP the chat and evidence flow.
- FIX the onboarding so a new user is walked through pasting a Gemini key (BYO key).
- HIDE `/brain-controls` unless it is already polished.
- CUT hosted-key mode for beta. A server proxy with per-user quotas is the right long-term answer, but it is an L-sized task and belongs on the full branch.
- Verify streaming and the error path with a bad or missing key.

### Analytics

- **Status:** partial, with the strongest foundations of the five. `features/vt-sync-local` has a local sync engine, a quota guard, a local DB repository, CSV and manual imports, and a data-visuals shell with an empty-state gate.
- **Beta path:**
- KEEP `/analytics` as the single analytics surface.
- HIDE the legacy duplicates: `/performance`, `/legacy/channelytics`, `/legacy/research-lab`, `/graphs`, `/legacy/data-vizualizations`, `/simple-analytics`.
- FIX the first-sync experience: progress, quota-exceeded messaging and a clear "no data yet" state.
- MOCK or offer CSV import as the fallback path if the YouTube API quota or OAuth verification is not ready.
- Verify the Brain evidence handoff (`BrainEvidenceHandoff.tsx`) from analytics into chat.

### Projects

- **Status:** partial. `ProjectCalendarPage` composes Project Builder, Project Board with calendar, and Storyboard Studio. The server exposes `/api/projects`.
- **Beta path:**
- KEEP Builder and Board.
- HIDE Storyboard Studio (it is collapsed by default already; remove it from beta).
- FIX one thing: confirm where projects persist (browser vs `/api/projects` vs Neon) and tell users honestly.
- The Brain-to-project link (`brainProjectContext`) is the integration that makes the beta feel like one product; test it.

### Studio Hub

- **Status:** working but overloaded. `StudioHub.tsx` is 128 lines stacking 16 modules.
- **Beta path:**
- CUT the design reference library from the beta. It is the first module on the page and is internal.
- Recommended KEEP (pending a runtime check of each): Video Manager, Publishing Cockpit and Video Publisher, Metadata Master, Thumbnail Studio, Script Architect, Hook Generator, Comment Responder.
- Recommended HIDE: Concept Scene Studio, Video Director, Media Analyzer, End-Screen Architect, Pre-Launch Priming, Actionable Tactics, Community Posts.
- Studio Hub icons use names like `!!!TEXT` and `!!!IDEA`; check they render before showing them.

---

## 3. Cross-cutting blockers

Blocker | Severity | Notes

Google OAuth verification / test-user cap | Critical, external | Check the consent-screen status today.

Typecheck fails (stray file) | High, trivial fix | Exclude or relocate the file on the beta branch.

Build / test / lint baseline unknown | High | The single largest schedule uncertainty.

Client-side AI key exposure | High | Make sure no `VITE_GEMINI*` or `VITE_GOOGLE_API_KEY` is set; after build, search the bundle for `AIza`.

No server-side AI cost control | Medium | Acceptable only with BYO key.

Browser-held state | Medium | Say so in a beta notice.

Dev routes publicly mounted | Medium | Fixed by beta mode.

Empty and loading states | Medium | Unverified for a brand-new account.

Mobile | Medium | The repo has mobile-audit CI workflows; use them.

Neon preview-branch cap | Operational | Use one fixed beta database branch.

Hosting docs disagree | Operational | Confirm Vercel vs Render.

---

## 4. The beta plan
Sizes: **S** under 2h, **M** half a day, **L** 1 to 2 days.

### Critical path

# | Task | Size | Depends on

1 | Clean `npm ci`, then `vite build`, `tsc -b`, `vitest`, `lint:runtime`; record every failure | M | none

2 | Fix only build blockers; exclude the stray catalog file from `tsconfig.app.json` rather than deleting it | S | 1

3 | Create the beta branch and a separate beta deployment with its own env and one Neon branch | M | 2

4 | Beta-mode flag: allowlist the five modules in nav and routes; redirect everything else to `/`; trim Studio Hub | M | 3

5 | First-run path: sign in, connect YouTube, first sync, Dashboard shows data; sign-out; clear error states | L | 3, OAuth status

6 | AI onboarding: BYO Gemini key walkthrough; missing, invalid and rate-limited key states in chat | M | 4

7 | Empty states for Dashboard, Analytics, Brain and Projects | M | 5

8 | Run the 8-click demo flow on desktop and a phone; fix what breaks | L | 5 to 7

9 | Deploy checklist: env audit, bundle scan for secrets, release smoke (`smoke:local`, `release:verify-live`) | S | 8

### Parallelizable

- **OAuth verification or test-user allowlist** (start immediately).
- **Demo-channel mode for brand-new users.** The repo has `publicHandleMode.fixtures.ts`, `accountSimulation.ts` and `AccountSimulator.tsx`. If complete enough, they give a populated dashboard before the user connects anything. UNVERIFIED how complete.
- **Beta banner and known-issues page** (S). Include a feedback link.
- **Turn on the existing diagnostics and bug-report tooling** (S to M).
- **Persistence honesty pass** (S): decide and label what is stored in the browser vs the account.

### Do NOT touch before beta

- Primitive library cleanup and the Studio Controls migration (including this regression branch's work).
- CSS animation polish and widget CSS ownership refactors.
- Paying down the ~1,800 lint errors.
- The `GraphsPageCharts`, `ResearchLab` and `PerformanceHub` giants.
- Editor, Vault and Video Director hardening.
- The repo's governance ceremony (Conversation OS, Crown missions, task intake and screenshot-verification rules) on the beta branch. That is your call, but it will slow a sprint, so suspend it explicitly there.
- Billing and Stripe: leave it off; nothing is gated today anyway.
- A hosted AI proxy and server-side quotas.

### Minimum viable demo flow (8 clicks)

1. Open the beta URL.
2. Sign in with Google.
3. Connect YouTube (`/account/connect`); wait for the first sync.
4. Land on the **Dashboard** with real or demo data. *(tasks 5, 7)*
5. Open **Analytics** and drill into one video. *(tasks 5, 7)*
6. Open **AI Brain**, paste a Gemini key if prompted, and ask why the last video underperformed. *(task 6)*
7. Create a **Project** from the answer and place it on the board. *(tasks 7, 8)*
8. Open **Studio Hub**, then Metadata Master or Script Architect, and save. *(task 4)*

### Effort

- **Realistic:** about 5 to 8 working days for one developer working with AI agents, if the baseline build is mostly green. Add 2 to 4 days if task 1 reveals real build or runtime breakage. Low confidence until task 1 is done.
- **Smaller-scope fallback (about 3 days):** Brain with BYO key; Analytics via CSV import only (no live YouTube sync); Dashboard on demo data; Projects Builder and Board only; Studio Hub reduced to Metadata Master, Script Architect and Video Publisher.

---

## 5. Branching strategy
I cannot recommend a base commit from history because the ZIP has none. Use this rule instead: **cut the beta branch from the newest commit where `vite build` succeeds and the 8-click flow loads**, found by running task 1 on the current branch first and bisecting back only if it fails.

**Keep the beta a thin layer of flags, not deletions.** Implement it as a `VITE_BETA_MODE` switch that filters the route table and navigation (`AppRoutes.tsx`, `pageRegistry.ts`) and trims `StudioHub.tsx`. If nothing is deleted and few files change, merging the full-development branch into beta later is cheap.

**Do not let the beta deploy from `main`.** `CLAUDE.md` makes `main` production with auto-deploy and forbids long-lived integration branches. A separate beta branch conflicts with that rule, so deploy it as its own Vercel project or alias on a fixed Neon branch. Document the exception.

**Moving fixes between branches.**

- Bug fixes made on beta get cherry-picked into the full branch with `git cherry-pick -x`.
- Full-branch work reaches beta only as named fix commits, never as a blanket merge.
- Tag the beta cut (`beta-0`) and each release, and keep a short list of cherry-picked commits so nothing is lost.
- Before cutting, follow the repo's loss-safety pattern (tag, snapshot branch, preserve uncommitted work).

---

## Next step
The fastest way to turn these estimates into facts is task 1. Run it in Claude Code on the repo with network access and send me the output (build errors, typecheck summary, test failures). I can then replace the percentages with real ones and tighten the schedule.

---

## 6. Clarifications
**What "beta mode" means.** One environment flag (`VITE_BETA_MODE`) that changes what users can reach, not what exists. The full code stays in the repo. The flag filters the route table, the navigation and the Studio Hub module list, and sends every other URL to `/`. Turning the flag off restores the full app, which is what keeps merges between the beta and full branches cheap.

**What "BYO key" means.** Each beta user pastes their own Gemini API key into the existing Key Vault screen. Their usage is billed to them, so you carry no AI cost and no key can leak from your build. The trade-off is onboarding friction, which ideas 7 and 8 below are designed to reduce.

**Why OAuth comes first.** Everything else in the plan is under your control. Google's approval for YouTube access is not, and it can take weeks. It is the only item that can delay the beta by calendar time rather than effort, so it starts on day one in parallel.

**Why hiding beats deleting.** Deleting unfinished modules would create conflicts with the full-development branch and risks breaking saved dashboard layouts. Hiding them behind the flag costs about the same effort and is fully reversible.

**What I looked at versus what I inferred.** Route list, file sizes, env var names, auth and AI wiring, the stray catalog file and the Studio Hub composition are read directly from the code. Completeness of the sample-channel mode, the public-handle resolver, CSV import and the onboarding checklist is inferred from file names and tests and is UNVERIFIED until run.

---

## 7. Twenty ideas to move the beta along
Sizes: **S** under 2h, **M** half a day, **L** 1 to 2 days. Ideas that depend on code I only inferred are marked UNVERIFIED.

# | Idea | What it does | Size | Reduces

1 | **Baseline failure ledger** | Run install, build, typecheck, tests and lint once; save the output as `BETA_BASELINE.md` with each failure tagged blocker, ignore or later. | M | Unknown build health

2 | **One beta allowlist file** | A single `betaRoutes.ts` that `AppRoutes.tsx`, the navigation, `GlobalQuickSwitcher`and the `/tools` index all read, so a hidden page cannot be reached through a side door. | M | Surface sprawl

3 | **Lazy-load the hidden Studio tools** | `StudioHub.tsx` imports most tools statically and only lazy-loads the design library and Video Director, so hidden tools would still ship in the page bundle. Convert them to `React.lazy` or import them only when the flag allows. | S | Load time

4 | **"Try a sample channel" button** | Reuse `accountSimulation.ts`, `AccountSimulator.tsx` and the public-handle fixtures to give brand-new users a populated dashboard, analytics view and Brain context in one click. UNVERIFIED. | M | Empty first run, OAuth delay

5 | **Handle-only onboarding** | `api/public-channel.mjs` resolves a public channel from its handle, so a user could see public analytics without granting Google access. Offer it as step one and make OAuth the upgrade. UNVERIFIED. | M | OAuth delay

6 | **CSV-first analytics path** | Promote the existing `manualImports.ts` flow with a short "export from YouTube Studio" guide as the official fallback if live sync is not ready. | S | OAuth and API quota

7 | **Rewire the onboarding checklist** | `onboardingState.ts` already tracks first-run steps. Change them to: connect or sample channel, first sync, add Gemini key, ask the Brain, create a project. Show it on the Dashboard. | M | First-run drop-off

8 | **Brain starter questions and test script** | Seed five suggested questions that match the demo flow. Use `services/brain/fixtures/creatorQuestionSuite.ts` as the acceptance script you run before each invite wave. | S | Weak first answers

9 | **Invite allowlist at sign-in** | Only emails on a list can create an account. This caps cost, support load and the number of Google test users in one move. | M | Cost, OAuth test-user cap

10 | **OAuth verification kit** | Prepare the privacy policy page, terms, scope justifications and a short screen-recorded demo that Google's review asks for. Start before anything else is finished. | M | OAuth delay

11 | **Secret and env guard** | After each build, scan the output for key patterns (for example `AIza`) and fail the deploy if any `VITE_GEMINI*` or `VITE_GOOGLE_API_KEY` is set. | S | Key exposure

12 | **Scripted 8-click smoke test** | One Playwright script that walks the demo flow, run in CI on every beta commit. The repo already has screenshot workflows (`phase5-built-ui-screenshots.yml`) to extend. | L | Regressions

13 | **Phone preview check** | Run the existing `phone-branch-preview.yml` and mobile audit workflows against the beta branch and fix only the five modules. | M | Mobile breakage

14 | **Uniform error boundaries** | The Brain route has `BrainRouteErrorBoundary`. Give Dashboard, Analytics, Projects and Studio Hub the same wrapper with a "copy bug report" button from the existing diagnostics. | M | Support load

15 | **Build stamp and feedback link** | Show the commit and build time (`config/buildInfo` exists) plus a feedback link in the footer, so every bug report names its version. | S | Support load

16 | **"Coming soon" teaser cards** | Replace hidden Studio Hub tools with short teaser cards (Video Director, Concept Scenes, Community Posts). Users see the roadmap and the beta feels bigger than it is. | S | Perceived emptiness

17 | **Download and restore my data** | Because the Gemini key, onboarding state and local analytics DB sit in the browser, add one export and import button (`tableExport.ts` is a start). | M | Browser-held state

18 | **Pinned beta database** | Use one fixed Neon branch for the beta, snapshot it before each invite wave, and keep previews off it to avoid the 10-branch cap failure. | S | Operational risk

19 | **Performance budget** | Read the `vite build` size report and run Lighthouse on `/` and `/analytics`. Set a budget and fix only what blows it, starting with any heavy library pulled into the main chunk. | M | Slow first load

20 | **Five parallel work lanes** | Split work by file ownership so agents do not collide: (a) auth and first run, (b) Brain and AI key, (c) analytics data, (d) Projects and Studio Hub trim, (e) release, CI and deploy. One PR per lane into the beta branch, plus a cherry-pick ledger of fixes to port back. | S | Merge conflicts

### Suggested order for the first three days

- **Day 1:** ideas 1, 10 and 18, then 2 and 11.
- **Day 2:** ideas 4 or 5 (pick whichever proves more complete), 6, 7 and 9.
- **Day 3:** ideas 8, 14, 15, 16 and 3, then start 12 and 13.
Ideas 17, 19 and 20 run alongside; 20 should be decided on day 1 so lanes do not overlap.

---

## 8. Plan: Gemini, AI usage, cost estimates, Stripe and refills for beta
*This section reverses two earlier recommendations: it brings billing into scope, and it builds the hosted-AI proxy that Section 4 deferred.*

### Bottom line
Most of the pieces exist: a credit meter, a cost estimator, a Postgres credit ledger with idempotency, Stripe checkout for subscriptions and top-ups, a customer portal and a signed webhook. **The money path is not safe to open to strangers yet.** Four problems must be fixed first: top-up credits are priced far too cheaply, the hosted Gemini key would sit in the browser, billing state lives in a flat file, and the webhook is untested and likely double-grants. I could not run any of this (no network, no Stripe, no Gemini), so every finding below comes from reading the code and is UNVERIFIED at runtime.

**Recommended phasing so you can still ship fast:**

1. **Phase 1 (days 1 to 3): bring-your-own Gemini key, free beta.** Already supported by the code (`keySource: custom` is unmetered). Zero cost exposure.
2. **Phase 2 (about days 4 to 10): hosted AI with credits in Stripe test mode**, for you and a few friendly users.
3. **Phase 3: live Stripe for an invite-only wave**, then open up.

### What exists (read directly from the code)

Piece | Where | State

Plans and credits | `src/services/billingEntitlement.ts` | basic (free), beta (own key), Creator $9.99 / 1,000 credits, Creator Plus $19.99 / 2,000, Creator Pro $39.99 / 4,000, Executive $69.99 unlimited. 1 credit = $0.01 of *metered*cost.

Cost estimator | `estimateMeterQuote` | tokens x per-model rate x markup (default 3x, `VITE_GEMINI_METER_MARKUP`); blocks a call when credits are short.

Gemini wrapper | `src/services/gemini.ts` | Pre-quote, call, then charge from `usageMetadata`. A user's own key is free; the env key is metered.

Server ledger | `server/account-store.mjs`, `POST /api/account/ai-credits/consume` | Postgres table `viewtube_ai_credit_ledger`, idempotency keys, balance = sum of entries.

Stripe | `server/billing-server.mjs` | Checkout (subscription and top-up modes), portal session, HMAC-verified webhook, event de-duplication table.

Refill UI | `src/views/settings/SettingsBillingPanel.tsx` | Three fixed top-up packs. Custom amounts fail on the server (no matching Stripe price).

### Findings, ranked
**F1. Top-up credits are about 16 times cheaper than subscription credits.** Plan credits are sold near face value ($9.99 buys 1,000 credits, about $10 of metered cost). Top-ups grant 8,000, 18,000 and 50,000 credits for $5, $10 and $25. The numbers are duplicated in the client (`TOPUP_DEFINITIONS`) and hard-coded in the webhook. At the default 3x markup:

Product | Price | Credits | Metered value | Gemini cost covered | Result before payment fees

Top-up | $5 | 8,000 | $80 | about $26.67 | about **-$21.67**

Top-up | $10 | 18,000 | $180 | $60.00 | about **-$50.00**

Top-up | $25 | 50,000 | $500 | about $166.67 | about **-$141.67**

Creator | $9.99 | 1,000 | $10 | about $3.33 | about +$6.66

Creator Plus | $19.99 | 2,000 | $20 | about $6.67 | about +$13.32

Creator Pro | $39.99 | 4,000 | $40 | about $13.33 | about +$26.66

Executive | $69.99 | unlimited | no cap | no cap | open-ended
Assumes the user spends every credit. Card fees (typically around 2.9% plus $0.30; confirm in your Stripe account) come on top. **Fix:** sell top-ups at face value (about 500, 1,000 and 2,500 credits for $5, $10 and $25), optionally with a bonus of 10% or less on the largest pack, and read the credit amount from one server catalog (or Stripe Price metadata) instead of three copies.

**F2. The hosted key would be public, and enforcement is in the browser.** The metered path uses `VITE_GEMINI_API_KEY`, which Vite compiles into the public bundle. The browser also calls Gemini first and reports usage afterwards, so anyone can skip the report. Credits only protect you if the key stays on the server.

**F3. Billing state is a flat file.** `billing-server.mjs` stores entitlements, referrals and the `/api/projects` data in `.billing/*.json`. On a host without a persistent disk (or on serverless) that data is lost or unwritable, so paid users could lose their plan and credits, and projects would vanish. The Postgres ledger exists, but the entitlement response still comes from the file.

**F4. The webhook probably double-grants and misses lifecycle events.**

- Both `checkout.session.completed` and `invoice.paid` run the same grant code, and they have different event IDs, so the first subscription payment likely grants the monthly credits twice (the file balance is capped; the ledger is not). UNVERIFIED until run in Stripe test mode.
- There is no handling for `customer.subscription.updated` (upgrades, downgrades), refunds or disputes.
- `customer.subscription.deleted` sets the balance to zero, which also wipes credits the user bought as top-ups, and the ledger is not zeroed, so the two stores diverge.
- Any unknown top-up SKU grants 50,000 credits (the final branch of the ternary), a trap if custom amounts are ever enabled.
- There are no server tests for `billing-server.mjs`; only the client meter has tests.
**F5. The cost table is explicitly unverified and, against Google's current pages, mostly too low.** Every rate in `geminiModelGovernance.ts` is tagged `legacy-app-estimate` and `verified: false`. I compared a few against Google's Gemini API pricing page and developer guide (retrieved December 3, 2026; prices change often):

Model | App's rate (in / out per 1M tokens) | Google list price found | Effect

`gemini-3.1-pro-preview` | $3.50 / $10.50 | $2 / $12 (up to 200K tokens; $4 / $18 above) | input over-charged, output about 12% under; long prompts not modelled

`gemini-3.1-flash-lite` | $0.10 / $0.30 | $0.25 / $1.50 (preview listing) | under by 2.5x and 5x

`gemini-3-flash-preview` | $0.40 / $1.20 | $0.50 / $3.00 | under by 1.25x and 2.5x

`gemini-3.1-flash-image-preview` | $1 / $5 | about $0.067 per 1K image (1,120 output tokens) | the code charges about $0.0056 raw per image, roughly **12x under cost**, and still about 4x under after the 3x markup
Also:

- **Thinking tokens are never counted.** The code reads `candidatesTokenCount` and never `thoughtsTokenCount`, while Google prices output as "response and reasoning". Pro and thinking calls are under-billed.
- **`gemini-3.1-flash` is the app's default model** (12 references in `gemini.ts`), but it did not appear in the pricing results I retrieved. Confirm the ID exists for your key.
- **No pricing for video, audio or speech generation** in the table, and newer Flash models and Gemini 4 now exist.
- **Prices are moving.** A Vertex AI page I found lists introductory Flash pricing that ends December 31, 2026. Check the page that applies to your account, and store rates with an effective date.
**F6. Auto-refill exists only in the browser.** The auto-recharge setting (disabled by default, threshold 2,500 credits, $10 pack, 24-hour cooldown) is in `billingEntitlement.ts`. I found no saved-card flow or off-session Stripe charge on the server, so it cannot actually charge anyone.

**F7. Entitlements are editable in the browser.** `vt_entitlement_v1` and `vt_credit_ledger_v1` live in localStorage. The legacy path trusts them; two owner email addresses are also hard-coded in the client bundle with free auto top-ups. With the unified account flag on, metering uses the server snapshot, but the UI gating and the local path remain forgeable.

**F8. Stripe configuration has prerequisites.** Checkout sets `automatic_tax[enabled]`, which needs Stripe Tax configured or checkout errors; it also allows promotion codes and applies a trial period from `STRIPE_TRIAL_HOURS`. `npm run billing:check-env` lists the 16 required variables.

### Decisions needed first (about 1 hour)

# | Decision | My suggestion

D1 | Hosted AI in wave 1, or bring-your-own key? | Bring-your-own for wave 1; hosted in test mode in parallel

D2 | Credit definition and top-up sizes | Keep 1 credit = $0.01 metered; face-value top-ups (F1)

D3 | Markup | Keep 3x until real usage data exists; then tune

D4 | Models allowed in the hosted beta | Flash-Lite and Flash for text only; gate Pro, image and video behind explicit per-use cost prompts

D5 | Executive ("unlimited") plan | Off for beta, or add a monthly raw-cost cap

D6 | Credit terms | Non-refundable, monthly credits roll over to the cap, purchased credits never expire during beta

### Work plan
Sizes: **S** under 2h, **M** half a day, **L** 1 to 2 days, **XL** 3 to 4 days.

# | Task | Size | Depends on

**Gemini and safety** |  |  | 

1 | **Server-side Gemini gateway** (`/api/ai/generate`, with streaming): check the session, estimate, reserve credits, call Gemini with a server-held key, settle with real usage, return the result. Swap it in inside `getAiClient()` so the 74 call sites do not change. The SDK should accept a custom base URL (check the installed version). | XL | D1, D4

2 | Delete the `VITE_GEMINI_*` and `VITE_GOOGLE_API_KEY` path from the client; hosted key only as server env `GEMINI_API_KEY`; keep the bring-your-own path | S | 1

3 | Replace the legacy rate table with verified rates in server config (`effectiveFrom`, `verifiedAt`); add thinking tokens, per-image, audio and video pricing; refuse unknown models | M | D4

4 | Hard limits: `maxOutputTokens` per request, per-user daily credit cap, per-IP rate limit, global daily spend circuit breaker; set a Google Cloud budget alert and use prepaid billing as a ceiling if your account offers it | M | 1

5 | Pre-run cost line on expensive actions (image, video, long text) from `estimateMeterQuote`; log estimated vs actual per call and report the drift nightly | M | 3

**Billing state** |  |  | 

6 | Make Postgres the single source of truth: move entitlements, referrals and `/api/projects` out of `.billing/*.json`; compute the entitlement from subscription plus ledger | L | none

7 | Fix top-up credits (F1): one server catalog; remove the 50,000 catch-all | S | D2

8 | Webhook corrections: grant monthly credits only on `invoice.paid`; handle subscription updates, refunds and disputes; cancel at period end; keep purchased and monthly credits in separate buckets; apply the rollover cap in the ledger | L | 6

9 | Stripe test-mode run-through with the Stripe CLI (`listen` and `trigger`): first subscription, renewal, upgrade, downgrade, cancel, failed payment, top-up, refund, duplicate and out-of-order delivery | L | 8

10 | Server tests for `billing-server.mjs` webhook and consume paths, using recorded event fixtures | M | 8

**Stripe account** |  |  | 

11 | Account setup: finish activation and business verification; create the 4 plans and 3 top-ups as Prices in test and live mode (put `credits` in Price metadata); configure Stripe Tax; configure the customer portal; register the webhook with only the events the code handles; set the statement descriptor and receipts | M | D2, D5

12 | ToS, refund and credit terms, privacy policy (shared with the Google OAuth verification kit) | M | D6

**Refill** |  |  | 

13 | Manual refill UX: low-balance banner at 20% and at zero, "Add credits" link, a post-checkout screen that waits for the webhook to land, and a usage history from the ledger | M | 6, 7

14 | **Auto-refill, defer past beta.** Needs a saved payment method (Checkout with off-session setup), a server-side charge when the balance drops below the threshold, handling of cards that need authentication, a monthly refill cap, receipts and an easy off switch. Hide the current browser-only toggle in beta. | L | 9

**Launch control** |  |  | 

15 | Flags: hosted AI and live Stripe only for allowlisted emails first, then widen | S | 9

16 | Daily reconciliation: Stripe charges vs ledger purchases, Google spend vs ledger raw cost, alert if cost exceeds a set share of revenue; alert on failed webhook rows (the events table stores `last_error`) | M | 9

17 | Support runbook: manual credit adjustment endpoint with audit entry, "credits missing" lookup by Stripe event ID | S | 6

### Effort and fallbacks

- **Phase 1 (bring-your-own key):** 1 to 2 days, mostly the key onboarding and deleting the env-key path.
- **Full hosted plan (tasks 1 to 13, 15 to 17):** about 8 to 12 working days for one developer with AI agents, plus Stripe account activation time that you do not control. Low confidence until the baseline build is known.
- **Smaller hosted version (about 5 to 6 days):** subscriptions only, no top-ups, no Executive, text models only (Flash-Lite and Flash), and manual credit grants for anyone who runs out.

### Where this changes earlier sections

- Section 4's "Do NOT touch before beta" list no longer includes billing, Stripe, or the hosted AI proxy if you choose Phase 2.
- Section 3's "Client-side AI key exposure" blocker is resolved by tasks 1 and 2, not by hiding the key.
- Section 8's tasks 6 and 3 also fix two earlier problems: where Projects data is persisted (flat file, F3) and the unverified cost estimates.