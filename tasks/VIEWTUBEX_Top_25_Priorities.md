# VIEWTUBEX — Top 25 Priorities

**Repository:** `viewtube-dev/viewtube`
**Branches I reviewed:**
- `master/consolidated-feature-integration` at `6405ba0d4` (2026-11-16), called **MASTER** below
- `fix/studio-controls-regression-recovery-2026-10-31` at `ac3237e1c` (2026-11-17), called **FIX** below

**Method:** I cloned both branches and ran `npm ci`, `tsc -b`, `vite build`, `eslint src server api` and the full `vitest run` suite on each. I also pulled the GitHub check-run results for both head commits and read the server, API, auth, billing, AI, persistence and deployment code by hand. Every item below points to the file or command output it came from.

---

## Baseline health (measured on 2026-11-24)

| Check | MASTER | FIX |
|---|---|---|
| Commits not in the other branch | 122 | 686 |
| `tsc -b` (typecheck) | **46 errors** | **83 errors** |
| `vite build` | Passes | Passes |
| ESLint (src, server, api) | 2,414 errors, 162 warnings | 2,448 errors, 163 warnings |
| Vitest test files | 87 failed / 584 passed | 90 failed / 584 passed |
| Vitest tests | 298 failed / 3,372 passed | 330 failed / 3,425 passed |
| GitHub CI on head commit | source-governance, focused-contracts, full-suite, static-quality and conversation-handoff **failed** | 7 of 10 jobs **failed** (adds calendar-contracts and gemini-governance) |
| PR #208 (MASTER → `main`) | Open, mergeable_state **"dirty"** (has conflicts) | n/a |
| Repository-wide | 1,371 remote branches, 27 open PRs, `main` is 8,256 commits behind MASTER | |

The build passes, but neither branch has a green typecheck, test run or CI pipeline. You can't ship from either branch as it stands.

---

## P0: Blockers and critical security issues (items 1–10)

### 1. Merge the two diverged branches into one source of truth
- **Type:** Integration / release blocker
- **Evidence:** The two branches share merge-base `9fda11d2b` (2026-10-31). Since then MASTER has 122 commits and FIX has 686, across 204 files (+14.5k / −12k lines).
  - Only MASTER has #1276: account entitlements, Gemini credit **reservations and settlement**, `server/account-credit-reservations.test.mjs`, and 72 reservation references in `server/account-store.mjs`.
  - Only FIX has the Calendar work (#1245–#1249, #1278, #1280, #1287), Multiaccordian (#1275), Grok (#1285) and the studio-controls repair series (#1264–#1283).
- **Why it matters:** Each branch is missing important work from the other. FIX's billing and credit code is older than MASTER's. MASTER is missing the newest UI and Calendar work.
- **Done when:** One integration branch holds both sets of changes and passes CI. Resolve the PR #208 conflicts before anything goes to `main`.

### 2. Get CI green: typecheck, tests and lint
- **Type:** Build / quality gate
- **Evidence:** See the baseline table. Most of the typecheck errors are in:
  - `src/components/StudioHubConfirmedPrimitiveCatalog.tsx` (53 errors on FIX, including a missing `./confirmedCatalogTaxonomy` module)
  - `src/services/brain/BrainOrchestrator.ts`
  - `src/app/capabilitiesRoutes.tsx`
  - `src/components/brain/BrainComposerDock.tsx` (required `action` prop missing)
  - `src/services/calendar/projectCalendarEvents.ts`
  - Several test files: missing `@testing-library/react`, undefined `root`/`host`, and imports of non-exported members from `AIBrainCommandInterface`
- **Done when:** `npm run typecheck`, `npm test` and `npm run lint:runtime` all pass in `.github/workflows/release-gates.yml`.

### 3. Close the remote-code-execution and SSRF risk in `/api/youtube/acquire`
- **Type:** Critical security bug
- **Evidence:** `server/billing-server.mjs` sends `POST /api/youtube/acquire` to `handleYouTubeAcquireRoute` with **no authentication check**. `server/youtube-acquisition.mjs` then:
  - takes any user-supplied `videoUrl` without checking the host
  - passes it straight to `spawn("yt-dlp", [..., url])`, so a value starting with `--` can be read as a yt-dlp option (for example `--exec`)
  - returns `Access-Control-Allow-Origin: *`
- **Why it matters:** Anyone on the internet can make the server run downloads. They may be able to inject command-line options. Downloading YouTube media is also a YouTube Terms of Service problem.
- **Done when:** The route requires authentication and rate limiting, accepts only a validated 11-character video ID, puts `--` before the URL, uses a strict CORS policy, and is disabled in production unless legal review approves it.

### 4. Move Gemini calls to the server and stop exposing API keys in the browser
- **Type:** Security / backend to connect
- **Evidence:** `src/services/gemini.ts` (5,116 lines) creates `new GoogleGenAI({ apiKey })` **in the browser**. The key comes from `import.meta.env.VITE_GEMINI_API_KEY` / `VITE_GOOGLE_API_KEY`, which Vite builds into the public JavaScript bundle. Users' own keys are kept in `localStorage` (`src/services/keyVault.ts`, `src/context/GeminiKeyContext.tsx`), and so are ElevenLabs and Auphonic keys. `keyVault.ts` also hardcodes a Google OAuth client ID as the default.
- **Why it matters:** If you deploy a platform Gemini key this way, anyone can copy it from the bundle and run up your bill. A key in `localStorage` can be stolen by any cross-site scripting bug.
- **Done when:** All model calls go through a server-side gateway (`/api/ai/generate`) that holds the key. User keys are encrypted at rest on the server. No `VITE_*` key is ever set in production.

### 5. Make AI credit metering server-authoritative
- **Type:** Billing integrity
- **Evidence:**
  - **FIX:** `gemini.ts` runs the Gemini call first and only afterwards calls `consumeUnifiedAiCredits`. The **browser chooses the number of credits** it sends to `/api/account/ai-credits/consume`, and `server/account-auth.mjs` accepts any positive integer. When unified accounts are off, metering falls back to the local `applyMeterChargeEvent` (browser storage).
  - **Both branches:** `isUnifiedAccountServerEnabled()` silently switches to the cached local snapshot when it gets a 404.
  - **MASTER:** reserve and settle exist, but the browser still makes the paid call and sets the amounts.
- **Why it matters:** Anyone can get free AI usage by editing requests in the browser developer tools.
- **Done when:** The server calculates and debits credits around the model call (this depends on item 4). In production, missing metering blocks the call instead of skipping the charge.

### 6. Move billing, entitlements and projects off JSON files and finish the Stripe integration
- **Type:** Backend persistence / billing
- **Evidence:**
  - `server/billing-server.mjs` writes entitlements, referrals and **projects** to `.billing/entitlements.json`, `referrals.json` and `projects.json`, not Postgres.
  - The Stripe webhook check (`verifyStripeSignature`) has **no timestamp tolerance**, so a captured event could be replayed.
  - Top-up credits fall back to **50,000** for any SKU that isn't `topup_5` or `topup_10`.
  - `vercel.json` has no functions for `/billing/*`, `/api/projects` or `/api/vault/*`, so on a Vercel-only deployment those calls go to the SPA fallback or 404.
- **Done when:** Entitlements, ledger, referrals and projects live in Postgres with migrations. The webhook enforces a ±5-minute tolerance and an explicit SKU→credits map. The billing and API server is a deployed service with health checks.

### 7. Combine the three authentication systems into one
- **Type:** Security / architecture
- **Evidence:** The app has three overlapping auth paths:
  - **Browser implicit OAuth:** `src/services/auth/authSession.ts` saves Google `access_token` values from the URL hash into `localStorage`. `src/main.tsx` handles that hash.
  - **Simple auth:** `api/auth.mjs` and `server/simple-auth*.mjs`, behind eight `vercel.json` rewrites.
  - **Account auth:** `api/account/*` and `server/account-auth.mjs`, which uses encrypted refresh tokens and per-scope checks.

  YouTube upload (`src/services/youtube/youtubeUploadService.ts`) still uses the **browser token** to call `googleapis.com/upload` directly, even though the server already has a scope-checked upload proxy.
- **Done when:** Only the server-side account auth with encrypted tokens remains (`src/services/auth-canon`). The implicit flow is removed. Uploads and Google calls go through the server proxy.

### 8. Fix the production deployment and environment setup
- **Type:** DevOps / backend to connect
- **Evidence:**
  - `docs/recovery/Publisher-Render-API-Startup-Blocker-2026-10-16.md`: the Render service runs `npm run preview` instead of `npm run start:production`, so `/api/release` and `/api/auth-session` return **502**. The doc's status is still BLOCKED.
  - `.env.billing.example` defaults to `VITE_UNIFIED_ACCOUNT_ENABLED=false`.
  - Required server variables include `DATABASE_URL`, `ACCOUNT_TOKEN_ENCRYPTION_KEY`, `GOOGLE_OAUTH_*`, `STRIPE_*`, `VT_E1_RENDER_*` and `VAULT_MEDIA_STORAGE_DIR`. No checked-in validator fails the boot when one is missing (only `billing:check-env` exists).
- **Done when:** You have one documented topology (web on Vercel; API on Render or Cloud Run; render worker; Postgres; object storage), a start-up check that fails on missing required variables, and a passing `release:verify-live`.

### 9. Store production data durably instead of in the browser
- **Type:** Backend persistence
- **Evidence:**
  - **265 files under `src/` use `localStorage`.** That includes the canonical `ContentBuildRepository`, `PublishTransaction`, `ApprovedPublishSnapshot`, Vault versions and `aiBrainContext`.
  - When `DATABASE_URL` is missing, `server/account-store.mjs` drops to a `"development-file"` mode, and `server/video-director-job-store.mjs` drops to `.video-director/job-store.json`.
  - `localSyncEngine.ts` reports "durable storage failed" as a partial-success state instead of an error.
- **Why it matters:** Projects, publish records and AI context are lost when the user clears the browser or switches device, and they can't be shared across accounts or devices.
- **Done when:** Projects, ContentBuilds, publish transactions, Vault metadata and creator context are server-backed. In production, missing database configuration stops the server from starting instead of falling back to files.

### 10. Fix the React hook-order crash bugs
- **Type:** Runtime bug
- **Evidence:** ESLint `react-hooks/rules-of-hooks` errors, meaning hooks are called conditionally:
  - `src/components/Toolbox.tsx:250` (`useMemo`)
  - `src/components/TubeExplorerVisualModules.tsx:1447` (`React.useState`)
  - `src/features/editor/mobile/components/EffectsLibrariesPanel.tsx:45` (`useState`)

  Related logic bugs: `no-constant-binary-expression` in `src/views/dashboard/widgets/AudienceMatrixWidget.tsx` (lines 41, 55, 70, 84) and `TrafficSourcesWidget.tsx:40`, where the `??` fallback can never run.
- **Why it matters:** Calling hooks conditionally throws "Rendered more hooks than during the previous render" and crashes the screen.
- **Done when:** All five files lint cleanly and have render tests covering both code paths.

---

## P1: Core product flows to finish (items 11–20)

### 11. Fix the type errors in BrainOrchestrator and its retry logic
- **Evidence:** `src/services/brain/BrainOrchestrator.ts`, lines 758–768: `originalModelInputSnapshot` may be `undefined`, and `EvidenceRecord[] | undefined` is assigned where an array is required. Related type failures are in `BrainRetryContinuity.test.ts` and `OpportunityEvidenceAdapter.test.ts`.
- **Why it matters:** This is the AI Brain's main execution path. A retry without a snapshot will throw at runtime.

### 12. Complete the YouTube publishing lifecycle end to end
- **Evidence:** Uploads run from the browser (`youtubeUploadService.ts`). Separate server-side upload and scope logic sits in `server/account-auth.mjs` and `server/simple-youtube.mjs`. `PublishTransaction` and `ApprovedPublishSnapshot` are stored in browser storage (item 9). PR #1206 added handling for ambiguous publish outcomes.
- **Done when:** A server-side resumable upload with retry and resume works. Publish transactions are stored on the server and linked to the exact package version. The flow handles scheduled privacy, made-for-kids "unset", and the AI-disclosure mapping (backlog items 05–11 in `docs/architecture/VIEWTUBE_CONSOLIDATED_25_ITEM_IMPLEMENTATION_BACKLOG_2026-10-11.md`).

### 13. Fix the Vault regressions (17 failing test files)
- **Evidence:** Every `src/views/CreatorVaultOS.*.test.ts` fails on both branches: assetOperations, sendTo, brandKit, metadataFilters, selection-toolbar, previewRepair, studioControlsMigration and others. Example: the test expects `'Send To'` in `CreatorVaultOS.tsx` (4,002 lines) and doesn't find it. `vaultAssetOperationsWorkspace`, `vaultVideoWorkbench` and (on FIX) `vaultVersions` also fail.
- **Done when:** The Vault UI behaviours (Send To, brand kits, filters, selection toolbar) exist again or the tests are updated deliberately, and Vault binaries are stored in object storage rather than on local disk (`VAULT_MEDIA_STORAGE_DIR`).

### 14. Fix Publisher metadata and the ContentBuild round-trip
- **Evidence:** All four tests in `src/services/publisherMetadataProjectPersistence.test.ts` fail: saving title, description and tags; local drafts; thumbnail and asset references; "save as option" without replacing the selection. `publisherMetadataPackageOptions.test.ts`, `ContentBuildRepository.test.ts` and `generationStore.test.ts` fail too.
- **Why it matters:** This is the core edit → save → reopen → publish flow.

### 15. Repair AI Brain evidence and creator-context grounding
- **Evidence:** These tests fail on both branches: `CreatorAnswerEvidenceEligibility.test.ts`, `CreatorAnswerEvidence.scope.test.ts`, `aiBrainContext.test.ts`, `aiBrainCommandInterface.test.ts`, `assistantIntelligenceSystem.test.ts`, `longformThumbnailAnalysis.test.ts` and `AIBrainCommandInterface.test.tsx` (which imports members that are no longer exported). `aiBrainContext.ts:419` writes straight to `localStorage`.
- **Done when:** Brain answers cite the evidence pack they were actually given, and creator context is stored on the server and scoped per channel.

### 16. Move VT-SYNC analytics ingestion to the server
- **Evidence:** `src/features/vt-sync-local/adapters/localSyncEngine.ts` runs in the browser and writes to browser storage. Server pieces exist (`server/simple-analytics.mjs`, `youtube-analytics-matrix.mjs`, `simple-reporting.mjs`) but aren't the canonical ingestion path. `VtSyncDataVisualsEmptyState.test.tsx` fails on FIX.
- **Done when:** A scheduled server job pulls the YouTube Data and Analytics APIs into Postgres, with quota tracking, freshness stamps and backfill. The dashboard reads that canonical store.

### 17. Deploy the render worker and finish video export
- **Evidence:** You have `docker/vt-e1-render-worker.Dockerfile`, `render-worker.env.example`, `src/server/vt-e1-render-server.mjs` and the `api/vt-e1/render` proxy. The worker needs `VT_E1_RENDER_SERVICE_URL`, a matching `VT_E1_RENDER_SHARED_SECRET`, durable `VT_E1_RENDER_DATA_DIR` and ffmpeg. I found no deployed URL.
- **Done when:** The worker is deployed with persistent storage, and render → export → download → hand-off to Vault works on staging.

### 18. Combine the three video editors into one
- **Evidence:** `src/features/editor/VT_E1.jsx` is **17,238 lines** in one untyped JSX file, which also ships as `public/editors/VT_E1.html`. There is also a separate `src/remotion-editor/` package with its own lockfile, plus `EditorV1Page` with a "dual frontend". `EditorV1Page.dualFrontend.test.tsx` fails, and `EditorV1Page` is an 868 kB chunk.
- **Done when:** One editor with a typed timeline model, split into modules, renders through the deterministic Remotion/worker path.

### 19. Finish the Calendar feature (it exists only on FIX)
- **Evidence:** PRs #1245–#1249, #1278, #1280 and #1287 were merged only into FIX. The **calendar-contracts** CI job fails, and `src/services/calendar/projectCalendarEvents.ts:60` has a date-template type error. The beta readiness doc (MASTER, section 2) says these PRs "require selective migration review".
- **Done when:** Calendar is merged into the integration branch with its contracts passing and its events tied to project and publish schedules.

### 20. Wire up or hide the 25 stub "capability" pages
- **Evidence:** `src/app/capabilitiesRoutes.tsx` registers `/capabilities/*` routes for 26 entries in `src/features/capabilities/registry.ts`: Veo video generation, AI video editor, caption management, subscriber API dispatch and others. Their `*Api.ts` files are "typed API stubs" that throw, with `TODO(endpoint)` notes. The pages show a "Load (stub API)" button. `capabilitiesRoutes.tsx:45` also has a type error.
- **Done when:** Each capability is connected to a real backend or stays hidden behind its feature flag in production. Fix the lazy-loader type error.

---

## P2: Stabilization, compliance and maintainability (items 21–25)

### 21. Consolidate the Studio Controls CSS (the reason this regression branch exists)
- **Evidence:**
  - 124 CSS files containing **3,169 `!important`** declarations.
  - Stacked patch layers: `studio-control-corrections-10-31.css`, `studio-control-corrections-10-31-1.css`, `studio-control-recovery-overrides.css`, `studio-control-distill-overrides.css`.
  - `studio-control-system.css` (6,921 lines) and `toolboxWidgetSystem.css` (7,801 lines).
  - 17–18 failing test files under `src/studio-ui/primitives` and 8–10 under `components/studio-hub`.
- **Done when:** One generated token layer (`studio-control-vars.generated.css`) drives the controls, the correction and override files are folded in and deleted, and `!important` is used only where it's really needed.

### 22. Remove duplicate and stray files from the repository root and `public/`
- **Evidence:**
  - At the repo root: 12 `.patch` files (`0001-…` to `0012-…`); copies of `StudioControls.tsx`, `StudioHubConfirmedPrimitiveCatalog.tsx` and `AIBrainCommandInterface.tsx` that **differ** from their `src/` versions; `Recovery`, `Recovery.md`, `Recovery.yaml`, `ChangeTree` and `Prompt DesignGemini.pdf`.
  - `StudioHubConfirmedPrimitiveCatalog.tsx` exists in both `src/components/` and `src/components/studio-hub/`.
  - `src/components/GraphsPageCharts.txt` (6,152 lines) is a copy of the `.tsx` file.
  - `public/` serves development prototypes such as `components-batch2.tsx` and `content-build-manifestations-*.html` to anyone.
- **Done when:** Each component has one canonical copy, and the root and `public/` contain only deployable assets.

### 23. Rewrite the brittle tests and set up the test environment
- **Evidence:** About **195–216 of the failures are `expected '<source file>' to contain '…'` assertions**, which grep source text instead of testing behaviour. Another 22–23 fail with `localStorage/window is not defined` because `vite.config.ts` sets no jsdom environment. `@testing-library/react` is imported but not installed.
- **Done when:** Tests run under jsdom where needed, `@testing-library/react` is installed, and source-string checks are replaced with render and behaviour tests, so refactors don't break hundreds of tests.

### 24. Add security headers and monitoring, and clear the lint backlog
- **Evidence:**
  - `vercel.json` sets only cache headers. There is no Content-Security-Policy, `X-Frame-Options`, HSTS or `Referrer-Policy`.
  - I found no error monitoring or analytics SDK (Sentry, PostHog or similar) in `package.json`.
  - Lint shows 1,331 `no-explicit-any`, 617 unused variables and 156 `exhaustive-deps` problems. The `exhaustive-deps` ones can cause stale-state bugs.
  - `billing-server.mjs` logs every incoming request with `console.log`.
- **Done when:** A CSP and standard security headers are set, front-end and back-end error monitoring is in place, logs are structured, and a lint ratchet in CI stops new errors.

### 25. Prepare for Google OAuth verification and clean up the repository
- **Evidence:**
  - The app requests sensitive or restricted scopes: `youtube.upload`, `youtube.force-ssl`, `yt-analytics(-monetary).readonly`, `youtubepartner` and `webmasters.readonly` (`server/account-auth.mjs`, lines 304–361).
  - `public/privacy.html` and `terms.html` exist, but the beta readiness doc marks initiatives #2 (OAuth scopes), #39 (privacy and data lifecycle) and #40 (legal and compliance) as **NOT ASSESSED**.
  - The repository has 1,371 remote branches and 27 open PRs, and `main` is 8,256 commits behind.
- **Done when:** Requested scopes are cut to the beta minimum, the Google verification and security-assessment package is submitted, account and data deletion and export work, stale branches are archived, and `main` is fast-forwarded after item 1.

---

## Suggested execution order

1. **Week 1, stop the bleeding:** item 3 (RCE), item 4 (keys), item 1 (branch merge), item 2 (CI green), item 10 (crash bugs).
2. **Week 2, backend foundation:** items 6, 7, 8 and 9: Postgres, one auth system, deployment, durable storage.
3. **Week 3, money and core flows:** item 5 (server metering), then items 12, 14, 13 and 15.
4. **Week 4+, product completion:** items 16–20, then the P2 stabilization items 21–25.

## Notes and limits
- I ran everything locally on Node with the lockfile dependencies. CI results come from the GitHub check-runs API for each head commit.
- I did not run live OAuth, Stripe, YouTube, Gemini or render-worker calls, because that needs credentials and deployed services. Those items are based on reading the code and config.
- The repository already has its own planning docs: `docs/references/VIEWTUBE_BETA_LAUNCH_READINESS_MASTER_RESOURCE.md` (40 initiatives, all "NOT ASSESSED") and `docs/architecture/VIEWTUBE_CONSOLIDATED_25_ITEM_IMPLEMENTATION_BACKLOG_2026-10-11.md`. This list is an independent, evidence-based ranking you can use to fill in their status.
