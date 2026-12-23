**Production Date:** 2026-12-04
**Last Edited:** 2026-12-09
**Class:** PLAN
**Status:** NEEDS_REVIEW
**Concern:** invite-beta launch, security, release gates and creator first-run
**Owner:** Integrated Application Program + Release
**Registry ID:** DOC-PLAN-BETA-LAUNCH
**Last Audited Main SHA:** c7d0d44c5ac71653f27d1e827acad3ef5843ce89
**Supersedes:** no dated beta plan currently in the active repository
**Related Authorities:** docs/governance/VERIFICATION.md; docs/governance/TASK_AUTHORITY.md; governance/release-2026-08-22/RELEASE_RUNBOOK.md; docs/Account.md

# ViewTube Beta Launch Plan

## Executive decision

ViewTube should launch an **invite-only operational beta**, not a public feature-complete release. The beta is the first user-ready version of the ViewTube application: a new creator can understand the product, create/access an account, connect or sample a channel, use the main creator workspace, inspect analytics, use AI assistance, organize projects and assets, create and prepare content, manage publishing workflows, understand account/settings, and recover from ordinary errors on desktop and mobile. This is an application-completion release, not a Studio Controls release or an internal developer-system milestone.

The beta must remain a thin allowlisted mode over current code. It must not delete full-app surfaces or require a merge into production main. The beta branch and any staging environment must have separate environment values and a fixed Postgres/Neon target.

## Current evidence and limits

The surviving launch evidence is mixed by time and evidence type:

| Evidence | Assessment | Use |
|---|---|---|
| [Top 25 priorities](/workspaces/Viewtube/tasks/VIEWTUBEX_Top_25_Priorities.md) | Historical measured audit, 2026-11-24 | Security, branch, CI and persistence priorities |
| [Controlled release runbook](/workspaces/Viewtube/governance/release-2026-08-22/RELEASE_RUNBOOK.md) | Active repository workflow | Branch, preview, merge, deployment and rollback rules |
| [Account target](/workspaces/Viewtube/docs/Account.md) | Canonical target; implementation not certified | Identity, OAuth, scopes and creator/channel boundaries |
| [Beta readiness donor](/workspaces/Viewtube/archive/removed/plans/VIEWTUBE_BETA_LAUNCH_DONOR_2026-12-03.md) | Preserved donor | Historical package, scope and idea inventory |
| Current branch `fix/studio-controls-regression-recovery-2026-10-31` at `c7d0d44c5ac71653f27d1e827acad3ef5843ce89` | Current source baseline | Repository truth is not a substitute for build/runtime verification |

No readiness percentage is accepted until a baseline is reproduced on the exact candidate SHA. Static code review and historical test counts do not prove a beta workflow.

## Existing Work Checked

This plan is an existing-work reconciliation, not a new launch authority:

- Cross-system release mechanics: `governance/release-2026-08-22/RELEASE_RUNBOOK.md`
- Cross-system sequencing: `docs/programs/INTEGRATED_APPLICATION.md`
- Account and YouTube boundaries: `docs/Account.md`
- Critical blocker ranking: `tasks/VIEWTUBEX_Top_25_Priorities.md`
- Analytics: `docs/analytics/VIEWTUBE_ANALYTICS_VT_SYNC_MASTER_RESOURCE.md`
- Projects: `docs/architecture/VIEWTUBE_PROJECTS_CONTENTBUILD_WORKFLOW_MASTER_RESOURCE.md`
- Brain: `docs/domains/BRAIN.md`
- Verification: `docs/governance/VERIFICATION.md`
- 40-initiative beta readiness reference: `docs/references/VIEWTUBE_BETA_LAUNCH_READINESS_MASTER_RESOURCE.md` (supporting source; not a release status ledger).
- Missing referenced beta-master/backlog names are recorded as historical references, not active authorities; no matching files exist at current main.

The preserved 40-initiative Beta Launch Readiness resource is supporting `REFERENCE / NEEDS_REVIEW` material; it does not replace this launch plan, the Task Index, or release authority. Other missing beta-master/backlog names remain historical references and must not be recreated without prior-art review.

Convergence decision: **MERGE** the donor material into this active plan and **EXTEND** the existing release runbook, account target and Top 25 blocker list. Do not create a second beta status ledger or private task register.

## Beta contract

### Included for wave 1

1. Google sign-in and the smallest useful YouTube authorization scope set.
2. A sample-channel or public-handle fallback until live OAuth approval is complete.
3. The coherent creator-facing application: Dashboard, Analytics, AI Brain, Projects, asset/content workflows, metadata and publishing surfaces, account/settings, help/onboarding and the other user-facing capabilities selected by the first-release product inventory. Studio Controls internals are not a beta workstream.
4. Bring-your-own Gemini key for launch wave 1. Hosted platform keys remain disabled.
5. CSV/manual analytics import while live YouTube synchronization is not ready.
6. Explicit beta banner, build identity, feedback channel, persistence notice and known issues.
7. Desktop and phone smoke verification for the one accepted demo journey.

### Hidden, not deleted

Hide or redirect all internal, diagnostic, legacy and unapproved routes. Keep full implementation code in place behind an environment feature allowlist.

Recommended first-release user surfaces (the exact visible navigation must be reconciled against the current page registry and actual runtime, not invented from this table):

| User-facing area | First-release requirement |
|---|---|
| Welcome / onboarding | Explain what ViewTube does, guide first-run setup, show progress and let users resume. |
| Account / identity | Sign-up or sign-in, session recovery, connected-channel status, account settings and safe sign-out. |
| Dashboard | Useful landing page with real data or explicit demo state, actionable next steps and honest loading/empty/error states. |
| Channel / YouTube connection | Clear connect, reconnect, permissions, disconnect and sample/public-channel fallback paths. |
| Analytics | One canonical analytics experience with sync freshness, supported metrics, imports and understandable missing-data states. |
| AI Brain | Creator-facing assistance grounded in available account, channel, analytics and project context; BYO-key setup and actionable failures. |
| Projects / planning | Create, edit, resume and persist creator work with clear ownership and status. |
| Assets / Vault / content creation | Find, organize and reuse assets; create or assemble content through the certified first-release creation path. |
| Metadata / publishing / video management | Prepare metadata, review publishing state, save drafts and use only verified publishing actions with clear authorization. |
| Help / feedback / privacy | Explain core workflows, known limitations, data handling and a usable feedback path. |

Studio Controls is an implementation detail owned by its own domain. Beta acceptance evaluates whether the user-facing workflows are usable; it does not require a separate Studio Controls program or a Studio-specific release.

Internal diagnostics, design catalogs, developer tools, legacy routes and unfinished capabilities may remain hidden until individually accepted. Do not hide a creator-facing capability merely because it belongs to a complex subsystem; decide based on whether the first-release user journey is complete, safe and understandable. Preserve deferred implementation rather than deleting it.

## Critical launch gates

No beta invite goes out until all P0 gates have verifiable evidence:

1. **Candidate baseline:** `npm ci`, `vite build`, `tsc -b`, focused tests, `lint:runtime` and `release:preflight` are run on the exact candidate SHA.
2. **Security:** unauthenticated acquisition/upload routes are closed or disabled; no public API key or browser authority bypasses server policy.
3. **Auth:** one server-account/session path owns OAuth and YouTube linkage; implicit browser-token authorization is not part of the beta path.
4. **Data:** production and staging do not silently fall back to browser or JSON-file state for account, entitlement, project or publish data.
5. **AI:** platform Gemini keys are server-held and never exposed in Vite bundles; the BYO-key path has no hosted cost exposure.
6. **Billing:** disabled if Stripe is not test/live certifiable. Do not expose fragile entitlements or top-up grants in wave 1.
7. **Deployment:** canonical hosting, callback URLs, database, API and environment requirements are documented and verified.
8. **User journey:** the demo flow passes on desktop and phone without hidden-route workarounds.
9. **Support:** feedback capture, build stamping, known-issues disclosure and rollback ownership are present.

## Wave plan

### Wave 0: stabilize and isolate

- Reconcile the divergent branches and establish one integration candidate.
- Run the baseline and publish a failure ledger against the exact SHA.
- Fix build blockers and environment-only failures first.
- Remove or disable RCE/SSRF and unauthenticated acquisition paths.
- Create the beta allowlist/feature mode and separate staging env.
- Submit the OAuth verification package or establish a test-user allowlist.

### Wave 1: free invite beta

- BYO Gemini key.
- Free beta accounts with no live Stripe checkout.
- Sample/public-channel fallback if live sync is not yet certified.
- CSV fallback for analytics.
- Dashboard, Analytics, Brain, Projects, and trimmed Studio Hub only.
- Use a fixed database/Neon branch and capped invite cohort.

### Wave 2: hosted AI and test-mode billing

Only after wave 1 runtime is stable:

- Server-side Gemini gateway and reserve/settle credits.
- Server-authoritative entitlements and ledger.
- Explicit model allowlist and verified rates effective dated.
- Stripe test mode and lifecycle/webhook fixtures.
- Hosted AI and Stripe are allowlisted by account, not exposed to every beta user.

### Wave 3: paid invite expansion

- Live Stripe after account activation, tax, terms, webhook and reconciliation tests pass.
- Monthly and purchased credits remain separately represented.
- Add reconciliation for Stripe purchases, provider spend and the AI ledger.
- Expand invite and model quotas using observed cost, error and support signals.

## Minimum demo journey

1. Open the beta URL.
2. Sign in.
3. Connect YouTube or choose sample/public channel mode.
4. Complete first sync/import.
5. View populated Dashboard or an honest empty state.
6. Open Analytics and inspect one supported video.
7. Ask the Brain a grounded starter question.
8. Create or update a Project from the answer.
9. Open one approved Studio Hub tool and save a result.
10. Sign out and reload, confirming persistence/recovery expectations.

This journey replaces the old "eight clicks" list as a verified acceptance contract. It may contain fewer or more UI actions, but all state transitions are mandatory.

## Billing and AI policy

Wave 1:

- Bring-your-own Gemini key.
- Hosted key variables are absent from client builds.
- No live Stripe requirement.

Wave 2+:

- Use a server gateway for every hosted call.
- Pre-quote, reserve, call, settle and reconcile actual usage.
- Count thinking/reasoning tokens where the provider charges them.
- Refuse unknown models and unsupported metered media.
- Apply hard per-user, per-IP and global spend limits.
- Keep 1 credit/value policy in a server catalog until an accepted pricing decision replaces it.
- Do not use browser-stored entitlements as authoritative state.

## Release deployment

The beta deployment must not silently redefine production topology. The canonical release process remains governed by the repository release authority. The application-completion work is the primary beta program; hosting, branches, CI and deployment mechanics are enabling constraints, not the product scope. The current repository default branch name contains a Studio Controls recovery label, but this does not change beta ownership or priorities. Do not turn the beta program into a Studio Controls branch program.

For a beta staging release:

- use a separate environment/project or custom preview environment;
- pin environment variables and database branch;
- prohibit preview deployments from silently sharing production secrets or databases;
- tag the candidate `beta-0+...`;
- record preview commit SHA, deployment URL, database identity and release manifest;
- verify `/api/release`, auth callback, account state and SPA routes;
- preserve rollback by deployment restore and a hotfix PR, not a force-push to main.

## Verification receipt requirements

The beta cannot be called READY until the candidate branch has evidence for:

- build and focused test gates;
- route allowlist/redirect behavior;
- desktop and phone screenshots of every state in the demo journey;
- loading, empty, error, disconnected, quota and invalid-key states;
- OAuth callback and YouTube scope behavior in the actual environment;
- persistence across reload and account/device boundaries;
- key bundle scan with no Gemini/Google platform key pattern;
- Stripe test lifecycle if billing is enabled;
- deployment, rollback and support-runbook exercise.

Evidence must distinguish `CLAIMED`, `SUPPORTED` and `PROVEN`. A passing build proves buildability only.

## Candidate task routing

Exact work identities remain governed by Task Authority. Candidate work is grouped here for continuity only:

| Lane | Candidate work |
|---|---|
| Release/security | baseline, RCE/SSRF, auth consolidation, deployment and environment |
| Data/account | Postgres durability, OAuth, channel boundary, entitlement truth |
| AI | BYO-key onboarding, hosted gateway, metering, model/rate configuration |
| First user-ready application | onboarding, account, channel connection, Dashboard, Analytics, Brain, Projects, assets/content creation, metadata/publishing, help, responsive behavior and end-to-end workflow completion |
| Verification | smoke tests, mobile/desktop screenshots, feedback and rollback |
| Billing | disabled by default; Stripe tests and reconciliation only in wave 2+ |

## External references

- Google OAuth consent: https://developers.google.com/workspace/guides/configure-oauth-consent
- YouTube Data API overview and quota: https://developers.google.com/youtube/data/getting-started
- Gemini API pricing and model terms: https://ai.google.dev/gemini-api/docs/pricing
- Stripe webhook endpoints: https://docs.stripe.com/webhooks
- Vercel preview/custom staging environments: https://vercel.com/docs/deployments/environments

Official provider pages are authoritative for their terms and pricing at the time of verification. Copy model names, quotas and prices into server configuration only after the exact account/project environment is checked.

## Source lineage

Primary donor: the 495-line "ViewTube Beta Plan" pasted 2026-12-04 and dated 2026-12-03 in the original text.

Preserved source: `archive/removed/plans/VIEWTUBE_BETA_LAUNCH_DONOR_2026-12-03.md`

Consolidation manifest: `docs/plans/CONSOL-BETA-LAUNCH.json`

Merge record: the donor's static estimates, 20 ideas, 8-click journey and billing work plan are retained as candidate/decision material. Their readiness and provider-price claims are downgraded to `NEEDS_REVIEW` until the exact candidate SHA and live account evidence replace them.

## Quick-win execution sequence

This section extends the existing Beta Launch Plan; it is not a second task ledger. Its work is application-first: finish the user-facing product and its end-to-end creator journeys, not the internal UI-control system. The labels below are temporary planning references only. Task Authority must resolve each accepted item to an existing canonical VT task ID or create a governed candidate before lifecycle/status mutation. Do not write canonical task state from this table.

### Quick-win qualification

A beta quick win should be independently deliverable in roughly one focused work session, have a narrow change surface, avoid schema/data migrations and external approval dependencies, and have objective verification. Security, account isolation, deployment topology and persistence requirements remain mandatory P0 release gates, but are not relabeled as quick wins merely because they are important.

### First execution batch

| Planning ref | Work | Priority | Size | Acceptance evidence |
|---|---|---:|---:|---|
| BQ-01 | Verify and surface the existing release/build identity in a compact beta-visible location; reuse the current release metadata contract rather than inventing a second version source. | P1 | S | UI shows deployed version/commit from the authoritative release response; a test covers missing/unavailable metadata. |
| BQ-02 | Add or confirm an environment-gated beta notice that links to known issues and feedback; never show it on production unless explicitly configured. | P1 | S | Preview/beta shows notice; production default remains unchanged; route/component test covers both modes. |
| BQ-03 | Wire one feedback entry point to the existing supported feedback destination or existing feedback capability. | P1 | S | Link/action works in beta, has a clear label, and does not expose private diagnostics or credentials. |
| BQ-04 | Publish a concise known-issues/limitations view using the existing documentation/page conventions. | P1 | S | Beta users can reach it; statements are evidence-backed and distinguish known defects from unsupported features. |
| BQ-05 | Add direct-route smoke coverage for the approved wave-1 surfaces and their refresh behavior, reusing the current Playwright smoke harness. | P0 | S | Dashboard, Analytics, Brain, Projects and Studio Hub load directly and on refresh in the beta preview. |
| BQ-06 | Verify honest loading, empty, disconnected, permission and error states for the first-run journey; fix only isolated defects. | P0 | M | Each required state has a reproducible test or authenticated runtime receipt. |
| BQ-07 | Verify the existing sample/public-channel and CSV fallback entry points; correct copy or wiring only where a focused regression is demonstrated. | P0 | M | A new beta user can reach the supported fallback without live OAuth or sync approval. |
| BQ-08 | Verify BYO Gemini key onboarding and invalid/missing-key states; keep hosted platform keys out of the wave-1 path. | P0 | M | Key remains user-supplied, validation errors are actionable, and no platform key is present in the client bundle. |
| BQ-09 | Verify Project create/save/reload behavior against the declared persistence contract. | P0 | M | Project ownership and persistence behavior are demonstrated across reload; browser-only state is disclosed if still present. |
| BQ-10 | Verify the first-release content workflow can create or update a content item, associate the right Project/assets, save a draft and recover it after reload. | P0 | M | A creator completes the supported content workflow with persistence evidence on desktop and mobile. |

### Mandatory release blockers (not quick wins)

These remain P0 gates and must be resolved before invites, regardless of estimated effort:

1. Confirm the actual beta hosting topology, preview project, custom domain/callback URLs and API routing. The repository's canonical production notes identify Vercel project `viewtubebuild` as owner of `viewtube.live`; beta must be a separate preview/staging target. Do not infer a Render production deployment from historical recovery notes.
2. Confirm beta environment variables and secret separation; no preview may inherit production credentials unintentionally.
3. Confirm a fixed non-production Postgres/Neon target and prove no production data writes.
4. Close or disable unauthenticated acquisition/upload paths and verify authorization/tenant boundaries.
5. Keep live Stripe checkout, paid entitlements and hosted AI billing disabled for wave 1 unless separately certified.
6. Verify the exact candidate SHA with install, typecheck, focused tests, build, smoke and release preflight; classify inherited baseline failures separately from regressions.
7. Exercise rollback and preserve deployment/SHA/evidence details.

### Execution order and stop conditions

1. Start with the user journey and existing app/page registry: identify what a first-time creator can actually do, what is incomplete, and which canonical surfaces already exist.
2. Complete first-run onboarding, account/channel setup and the Dashboard landing experience before polishing secondary workflows.
3. Verify Analytics, Brain, Projects and asset/content continuity as one connected creator workflow.
4. Verify metadata, draft/publishing and video-management workflows using only currently supported, authorized actions.
5. Add direct-route, refresh and responsive smoke coverage to the existing harness; run it against the exact beta candidate.
6. Finish feedback, known-issues, build identity, recovery and accessibility checks; only then certify the end-to-end journey.
5. Stop and route to the owning domain when a task requires a schema migration, broad architecture change, external provider approval, destructive feature removal or a consequential product decision.

### Current CI evidence to use as the starting baseline

The latest inspected release-gates run for commit `779e9d477841433eac1f3656faae4cbdc88b2b73` is [run 48258008127](https://github.com/ViewtubeConor/Viewtube/actions/runs/48258008127). Production build, local smoke, Brain quality loop, calendar contracts and conversation-handoff contracts passed. Source governance, focused Studio regression contracts, Gemini governance, full suite and static typecheck failed. The failure ledger must be refreshed on the exact candidate before assigning current status; historical failures must not be attributed to later changes without comparison.

### Working rules

- Keep the beta program centered on first-release application usability and creator workflows. Studio Controls remains a separate implementation domain and is not a beta program dependency except where a specific user-facing defect blocks a workflow.
- Preserve all deferred code and routes; use allowlisting/hiding rather than deletion.
- Do not weaken or skip failing tests to make CI green.
- Do not mark a work item DONE from a commit or build alone. Apply Task Authority and Verification evidence rules.
- The execution sequence is a prioritization aid, not an authorization to invite users or deploy to production.

## Vercel account inspection — 2026-12-09

Read-only account inspection found a deployment/repository mismatch that blocks a beta preview:

- The Vercel team currently lists `viewtubebuild` linked to `themotionvisual/ViewTubeBUILD` and `viewtubevercel` linked to `themotionvisual/viewtubevercel`.
- No Vercel project is linked to `ViewtubeConor/viewtube`; requesting a preview for the default branch returned `notLinked` and no deployment.
- The `viewtubebuild` project reports Vite, `live: false`, SSO protection enabled for non-custom domains, and the domains `viewtubebuild-cbrewsterart-1584s-projects.vercel.app` and `viewtubebuild-git-main-cbrewsterart-1584s-projects.vercel.app`. The returned domain list did not include `viewtube.live`.
- Its latest listed production deployment was `ERROR` for main commit `df4e13fcc6c706f88cc8cd340707d6cba1beace2`. The newest listed `READY` rollback candidate was older, commit `36c16918283e1239d460f95e07478f6547412430`.
- These observations conflict with older repository notes that describe `viewtubebuild` as the live-domain owner. Treat the current account response as a point-in-time observation; verify actual custom-domain ownership and live routing before changing DNS, aliases or production settings.

**Decision / stop condition:** Do not create, relink, or alter a Vercel project as an implicit side effect of beta code work. The next deployment step requires an explicit choice to create a separate beta project for `ViewtubeConor/viewtube` or to designate another existing non-production project. Do not connect the working repository to the production project merely to obtain a preview.



## First user-ready application acceptance — governing scope correction (2026-12-09)

The first beta is the first coherent, useful version of ViewTube that can be handed to real creators. It is not a demo of internal architecture, a Studio Controls showcase, or a partial Brain/Projects integration exercise.

### Product completion priorities

1. **Understand and enter:** landing/welcome, product explanation, account creation/sign-in, first-run onboarding, clear setup progress and resumable onboarding.
2. **Connect and orient:** channel connect/reconnect/sample mode, permission explanations, Dashboard, channel identity and account settings.
3. **Understand performance:** analytics availability, sync/import status, metric freshness, supported video-level views and transparent gaps.
4. **Get useful assistance:** AI Brain setup, creator context, grounded answers, safe errors, usage/permission messaging and clear BYO-key instructions.
5. **Plan and organize:** Projects, creator goals, content planning, durable save/resume and clear Project-to-content relationships.
6. **Create and manage content:** asset discovery/selection, content creation or editing path, metadata generation/review, draft saving and video management.
7. **Publish safely:** clearly distinguish draft, ready, scheduled and published states; require explicit authorization for external publishing; provide actionable failures and recovery.
8. **Return and recover:** reload persistence, session expiry/reconnect, empty/loading/error states, mobile usability, help, privacy and feedback.

### First-release completion test

A first-time invited creator must be able to:

- understand the purpose of ViewTube and the first steps without developer assistance;
- create/access an account and safely recover or end a session;
- connect a YouTube channel or intentionally enter a clearly labelled sample mode;
- reach a useful Dashboard without dead ends;
- inspect available analytics and understand freshness, missing data and import/sync state;
- use Brain with relevant, permission-scoped context and understandable key/setup errors;
- create and reopen a Project;
- create or organize a content item and associate the correct Project and assets;
- prepare/review metadata and save a draft;
- use a publishing action only where the live integration is verified and authorization is explicit;
- navigate the app on a phone and desktop;
- reload, return later and understand what has or has not persisted;
- find help, known limitations and a feedback path.

The user journey must not depend on internal routes, manual database edits, localStorage manipulation, developer-only toggles, or an operator completing hidden steps.

### Application-first quick-win work packages

These are prioritization references only. Resolve each surviving item to the canonical Task Index / Task Authority before changing task lifecycle state.

| Ref | Work package | Acceptance |
|---|---|---|
| APP-01 | First-run welcome and onboarding audit | A new user sees a clear value proposition, setup steps, progress and resume behavior. |
| APP-02 | Account and channel connection audit | Sign-in, session state, connect/reconnect, sample mode and sign-out are coherent and tested. |
| APP-03 | Main navigation and page reachability audit | Every first-release navigation item opens the correct page; no dead links, blank routes or internal-only destinations appear to users. |
| APP-04 | Dashboard first-session completion | Dashboard explains what to do next and has useful loading, empty, disconnected and error states. |
| APP-05 | Analytics first-use completion | User can see available data, freshness, sync/import status and limitations without misleading zeros or stale claims. |
| APP-06 | Brain onboarding and first answer | User can configure BYO key, ask a starter question and understand missing/invalid key, quota and evidence limitations. |
| APP-07 | Project create/save/resume | Project can be created, edited, reopened and tied to the active creator/channel context. |
| APP-08 | Content and asset golden path | User can create a content item, select/reuse assets and preserve Project/content identity. |
| APP-09 | Metadata and draft workflow | User can generate/edit/review metadata and save/reopen a draft without accidental external publishing. |
| APP-10 | Publishing/video management readiness | Publish eligibility, confirmation, progress, success/failure, retry and remote-state truth are clear; unverified actions remain disabled. |
| APP-11 | Account/settings/privacy/help | User can understand account/channel state, privacy/data controls, known limitations and support/feedback. |
| APP-12 | Responsive and accessibility pass | Core journeys work on phone and desktop with keyboard/focus, readable states and no blocking overflow. |
| APP-13 | Persistence and recovery pass | Saved Projects/content/settings survive the supported reload/session boundary; failure and recovery are explicit. |
| APP-14 | End-to-end first-user acceptance | One new test account completes the entire accepted creator journey without developer intervention. |

### What is deliberately out of scope

- A standalone Studio Controls completion campaign.
- A combined Beta × Studio Controls subsystem or cross-domain integration framework.
- New governance dashboards, internal control rooms or parallel task registries.
- New feature expansion before the existing first-release journeys are complete.
- Paid billing or hosted AI credits as a prerequisite for the first free beta cohort.
- Exposing every route or unfinished capability simply because it exists in the repository.

### Prioritization rule

When choosing the next task, prefer the smallest change that removes a real obstacle from a first-time creator's end-to-end journey. A visually small UI polish task is not automatically a quick win if the user still cannot sign in, connect a channel, understand analytics, save work or complete a content workflow. A deeper defect that blocks one of those core journeys takes precedence over internal subsystem cleanup.
