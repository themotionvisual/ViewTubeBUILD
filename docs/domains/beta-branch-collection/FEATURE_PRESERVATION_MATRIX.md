# Beta Branch Feature-Preservation Matrix — Initial Commit Inventory

**Production Date:** 2026-12-09  
**Last Edited:** 2026-12-09 (revalidated against default-branch head `5dadc3ea068969b86bc8885eaea79b1e1d8a6c1f`)  
**Class:** AUDIT / SOURCE INVENTORY  
**Status:** PARTIAL — commit and changed-path inventory captured; patch-by-patch review and acceptance remain open  
**Owner:** Beta Branch Collection  
**Source branch:** `docs/beta-launch-readiness-master-resource-2026-11-16`  
**Source head:** `9447dcec06900940f2721c18f13c8c810868440d`  
**Comparison base:** merge base `9fda11d2bf49f25158fa9bdb6652f7690d7dca51`  
**Current integration target:** `fix/studio-controls-regression-recovery-2026-10-31` at `00570fcb5689ba9323de5d8ee8055fbb1753e170`

## Executive result

GitHub's compare endpoint returned **121 commits ahead** of the merge base, **10 merge commits**, and **111 non-merge commits**. At the comparison snapshot against default-branch head `5dadc3ea068969b86bc8885eaea79b1e1d8a6c1f`, the branch was 121 commits ahead / 887 behind and is therefore divergent, not a candidate for wholesale merge.

This inventory captures every commit returned by the compare endpoint and all 50 changed-file records returned by that endpoint. The automated group labels below are derived from commit subjects; they are triage buckets, not final owner approvals or feature dispositions. The API compare file list is complete only to the extent returned by GitHub's endpoint for this request; the 50 records returned here are retained verbatim below.

**No Beta runtime code has been imported.** The only selectively preserved item is the 40-initiative Beta Launch Readiness reference, which remains `NEEDS_REVIEW`.

## Feature families and owning-domain routing

| Feature family | Evidence in branch history / changed paths | Owning authority | Disposition now |
|---|---|---|---|
| Account authentication and account persistence | `server/account-auth.mjs`, `server/account-store.mjs`, account tests, `src/services/account/accountCoordinator.ts` | Simple Auth / Account domain | Preserve as donor; inspect migrations, session invariants, identity binding, persistence modes, and tests before selective port. |
| Subscription plans, billing and AI credit reservations | Shared plan billing contract, `server/billing-server.mjs`, `src/services/billingEntitlement.ts`, `src/services/subscriptionPlans.ts`, reservation lifecycle and credit tests | Billing / Account domain | High-priority unique feature family; do not port until billing owner validates plan source, Stripe behavior, credit ledger idempotency and DB/file-store parity. |
| Provider usage telemetry / BYOK accounting | `viewtube_ai_provider_usage` persistence, provider usage API, usage metadata through account coordinator and Gemini generation | Billing / Account + Brain provider boundary | Preserve separately from credit deduction; verify BYOK is recorded without ViewTube credit debit and usage idempotency is user-scoped. |
| Brain learning evidence and promotion lineage | Brain learning candidates, canonical trace resolution, evidence coverage, channel scope and promotion tests | Brain domain | Preserve as distinct capability; compare with current Brain authority and existing trace/evidence lineage before deciding whether already integrated. |
| Studio Controls catalog and interaction work | Five-tier value-toggle specimen families, Studio panel accordion, tooltip/collapse CSS, catalog tests and style updates | Studio Controls domain | Route to Studio Controls; inspect against current canonical primitives/tokens and the current CI failures. |
| Beta launch / knowledge / research / partnership documents | 40-initiative Beta resource, master knowledge base, audit handoffs, competitive proposals, partner intelligence and pitch pack | Integrated Application / Product Architecture / relevant research owners | Preserve as references; promote only approved current decisions into canonical plans and registries. |

## Commit inventory by triage family

### MERGE / IMPORTED PR ANCESTRY (10 commits)

- `50e1a68c81e9` — 2026-11-01 — Merge pull request #1240 from viewtube-dev/fix/studio-controls-regression-recovery-2026-10-31
- `a279e52e63e8` — 2026-11-01 — Merge pull request #1242 from viewtube-dev/fix/studio-controls-regression-recovery-2026-10-31
- `351d2c10114a` — 2026-11-11 — Merge pull request #1253 from viewtube-dev/docs/ai-brain-knowledge-evidence-consolidation-2026-11-11
- `767a223bb383` — 2026-11-12 — Merge pull request #1256 from viewtube-dev/feat/brain-learning-canonical-evidence-resolution-phase-2c-2026-11-11
- `b43c5b689c89` — 2026-11-14 — Merge pull request #1263 from viewtube-dev/docs/priority-partner-pitch-pack-2026-11-14
- `4cdad5f12f5d` — 2026-11-14 — Merge pull request #1266 from viewtube-dev/fix/studio-patch-a0ae9794-direct-integration
- `52c6e90f416a` — 2026-11-15 — Merge pull request #1265 from viewtube-dev/docs/audit-planning-ideas-conversation-handoff-2026-11-14
- `ef84a422ecc7` — 2026-11-15 — Merge pull request #1273 from viewtube-dev/docs/75-product-competitive-integration-proposals-2026-11-14
- `ee4f527e2c76` — 2026-11-15 — Merge pull request #1276 from viewtube-dev/feat/account-entitlement-usage-foundation-2026-11-15
- `8e68004691ab` — 2026-11-15 — Merge pull request #1282 from viewtube-dev/studio/confirmed-value-toggle-five-tier-modules-2026-11-15

### BRAIN / AI-EVIDENCE (25 commits)

- `c826fa429c6c` — 2026-11-11 — docs(brain): record current phase 0 and 1 evidence reconciliation
- `e09b4b661965` — 2026-11-11 — docs(brain): refresh plan.md against 2026-11-11 target
- `685c175a01ff` — 2026-11-11 — docs(brain): refresh EVIDENCE-INTELLIGENCE-AUDIT.md against 2026-11-11 target
- `74707e5d699f` — 2026-11-11 — docs(brain): refresh CREATOR-CONTEXT-REACHABILITY.md against 2026-11-11 target
- `b3a0cc15c6c5` — 2026-11-11 — docs(brain): register current phase 0 and 1 reconciliation audit
- `5a794b413456` — 2026-11-11 — docs(brain): start channel knowledge and prompt provenance phases
- `85596052416a` — 2026-11-11 — docs(brain): record phase 2 and 3 execution start
- `dd7d0000b2a6` — 2026-11-11 — docs(brain): record phase 0 and 1 CI baseline
- `f6f7ab82129e` — 2026-11-11 — docs(brain): register phase 2 and 3 execution audit
- `cb5d73c47032` — 2026-11-11 — Require evidence coverage for every decisive learning sample
- `87968200173f` — 2026-11-11 — Test incomplete evidence blocks candidate readiness
- `2a41ad603621` — 2026-11-11 — Fail closed on invalid evidence lineage or channel scope during promotion
- `2cc91c28533e` — 2026-11-11 — Resolve learning evidence through canonical Brain trace records
- `775745727931` — 2026-11-11 — Add canonical Brain trace fixtures for learning evidence resolution
- `dd693a407915` — 2026-11-11 — Mock canonical Brain trace lookup in promotion tests
- `74e83655119d` — 2026-11-11 — Cover missing and cross-channel canonical learning evidence
- `f89d9f74df83` — 2026-11-11 — Assert resolved evidence provenance is retained on promotion
- `c6c292bc2f75` — 2026-11-11 — Document Phase 2C canonical learning evidence resolution
- `9b408d7df788` — 2026-11-11 — Cover trace membership and returned-evidence requirements
- `e64a96282806` — 2026-11-11 — Assert Gemini key persistence through the shared vault wrapper
- `8a8015ee541f` — 2026-11-11 — Test conflicting canonical evidence snapshots fail closed
- `296459ad51f5` — 2026-11-11 — Narrow evidence resolution diagnostics in promotion tests
- `dc927b13962a` — 2026-11-11 — Use optional-safe diagnostics assertions in evidence tests
- `a12059eed1b2` — 2026-11-11 — Narrow optional evidence-resolution result in test
- `fd276400bf22` — 2026-11-14 — docs: record audit planning conversation evidence and gaps

### DOCUMENTATION / GOVERNANCE (15 commits)

- `8a81f2dd25b4` — 2026-11-11 — Test promotion rejects incomplete lineage and foreign channel candidates
- `e87c64b5405d` — 2026-11-11 — Reset canonical trace fixtures between promotion tests
- `03c1efee408a` — 2026-11-14 — docs: refresh consolidation phase status
- `3ac74feab902` — 2026-11-14 — docs: add exhaustive audit planning conversation handoff
- `de1a03af5f4a` — 2026-11-14 — docs: register audit planning handoff and audit record
- `0d3441d201a0` — 2026-11-14 — docs: index audit planning handoff and audit record
- `e853f214ae56` — 2026-11-15 — Remove final duplicate plan definition reference
- `8ed920e85510` — 2026-11-15 — Import shared plan metadata in account auth
- `cf4029afa76a` — 2026-11-15 — Align file-store release idempotency with PostgreSQL
- `72dc20e7f6a8` — 2026-11-16 — docs: add beta launch readiness master resource
- `4ac8832f56af` — 2026-11-16 — docs: register beta launch readiness reference
- `258976a46529` — 2026-11-16 — docs: link beta readiness reference from integrated program
- `d38df8381d02` — 2026-11-16 — docs: link beta readiness reference in registry
- `bfcf51ec6fb0` — 2026-11-16 — docs: verify beta readiness PR references
- `9447dcec0690` — 2026-11-16 — docs: complete beta reference metadata and PR audit log

### STUDIO CONTROLS (30 commits)

- `861273f4fca1` — 2026-11-14 — docs: consolidate ViewTube knowledge and research authorities
- `965c57b831b5` — 2026-11-14 — docs: record knowledge consolidation audit receipts
- `a0bc3f74224c` — 2026-11-14 — fix(studio): apply collapse-divider parity and bubble tooltip patch
- `47d05eda0b32` — 2026-11-14 — fix(studio): apply collapse-divider parity and bubble tooltip patch
- `9680ad8add0b` — 2026-11-14 — fix(studio): apply collapse-divider parity and bubble tooltip patch
- `0751239b7c03` — 2026-11-14 — fix(studio): apply collapse-divider parity and bubble tooltip patch
- `eed8ea0a6a83` — 2026-11-14 — fix(studio): apply panel accordion rail and tooltip styling
- `e68c867baf61` — 2026-11-15 — Normalize legacy and BYOK plan ids against shared plan catalog
- `f8dda98455ec` — 2026-11-15 — test(studio): require five full-row value toggle specimens
- `15e6265491ae` — 2026-11-15 — feat(studio): rebuild confirmed value toggle modules as five full rows
- `b923208d9d94` — 2026-11-15 — test(studio): audit five-row toggle module structure
- `0c5b3b1d0bc8` — 2026-11-15 — refactor(studio): remove legacy toggle matrix and duplicate module mount
- `2b2aa7fea8ad` — 2026-11-15 — test(studio): assert canonical toggle module titles and boundaries
- `77edcda1674a` — 2026-11-15 — test(studio): correct toggle module audit expressions
- `332031341219` — 2026-11-15 — test(studio): fix toggle layout audit regular expressions
- `0ff0bc517fad` — 2026-11-15 — refactor(studio): give toggle modules dedicated row layout hooks
- `e69bb2a0fed3` — 2026-11-15 — style(studio): make confirmed toggle modules five full-width rows
- `220f6864121d` — 2026-11-15 — style(studio): remove grid layout from toggle specimen rows
- `898b4745ed0b` — 2026-11-15 — test(studio): remove toggles from legacy top grid expectations
- `010e123f4664` — 2026-11-15 — test(studio): verify row-only catalog layout ownership
- `c7fb3c096739` — 2026-11-15 — test(studio): restore layout audit and verify five-row toggle modules
- `72fbd43b395e` — 2026-11-15 — refactor(studio): remove duplicate side-toggle quick specimen
- `270bedf6904e` — 2026-11-15 — refactor(studio): remove duplicate double-side quick specimen
- `8fb4bc637ef3` — 2026-11-15 — test(studio): correct value-toggle layout audit matchers
- `200cc9c06b79` — 2026-11-15 — fix(studio): restore valid three-by-three overview grid
- `7347cb3d582d` — 2026-11-15 — test(studio): keep overview grid contract separate from toggle modules
- `f6630138ff8a` — 2026-11-15 — test(studio): keep overview grid contract separate from toggle modules
- `2dba28b5a5f9` — 2026-11-15 — test(studio): align overview grid coverage with actual grid cells
- `f5a4a9bad534` — 2026-11-15 — test(studio): include value-toggle stylesheet in catalog CSS fixtures
- `c7d5e24f551b` — 2026-11-15 — test(studio): account for nested side toggles inside double-side specimens

### PRODUCT RESEARCH / PARTNERSHIPS (6 commits)

- `be4025ef3605` — 2026-11-14 — docs: add master partner intelligence and pitch planning playbook
- `1f5f513624a5` — 2026-11-14 — docs: add priority partner pitch pack
- `340975e469ed` — 2026-11-14 — docs: link priority partner pitch pack in knowledge base
- `a9b85121d1de` — 2026-11-14 — docs: add priority partner pitch pack to docs index
- `23d8a88e5779` — 2026-11-14 — docs: register priority partner pitch pack
- `db8239127c06` — 2026-11-15 — docs: add 75-proposal product and integration research resource

### ACCOUNT / BILLING / AI-CREDITS (35 commits)

- `b3b2281accc1` — 2026-11-15 — Centralize billing allowances in subscription plan matrix
- `c4fee4ecbbda` — 2026-11-15 — Use shared subscription plan billing metadata
- `7ca161a25115` — 2026-11-15 — Test shared six-plan billing allowance matrix
- `f9e4e4b6171b` — 2026-11-15 — Add shared six-plan billing metadata
- `bcbd6e7fea13` — 2026-11-15 — Type shared subscription plan billing metadata
- `f8dd942d5df1` — 2026-11-15 — Read client plan billing metadata from shared contract
- `aa9ad0d2e785` — 2026-11-15 — Use shared plan metadata for Stripe billing and credits
- `50b910d3e6dd` — 2026-11-15 — Derive public account plans from shared billing metadata
- `c01a97b2af50` — 2026-11-15 — Import shared plan billing contract in billing server
- `ab61f611478f` — 2026-11-15 — Test public plans against shared billing contract
- `7e3a8dd87049` — 2026-11-15 — Add failing tests for AI credit reservation lifecycle
- `7fff69040d48` — 2026-11-15 — Implement idempotent AI credit reserve settle and release lifecycle
- `9eb3cb8f5ca0` — 2026-11-15 — Expand AI credit reservation lifecycle regression coverage
- `ea780a5e8636` — 2026-11-15 — Run AI credit reservation tests in account test suite
- `e9398b10622e` — 2026-11-15 — Remove account credit reservations during file-store deletion
- `7a016e3210d2` — 2026-11-15 — Expose authenticated AI credit reservation lifecycle endpoints
- `37f98374b114` — 2026-11-15 — Expose unified client API for credit reservations and settlement
- `f5c0b264a9a5` — 2026-11-15 — Reserve AI credits before Gemini generation and settle actual usage
- `5cb98a44e75b` — 2026-11-15 — Test concurrent reservation safety and idempotency conflicts
- `c1f6a18e55c6` — 2026-11-15 — Scope settlement ledger idempotency keys to each reservation
- `82715d40a102` — 2026-11-15 — Assert BYOK generation bypasses ViewTube credit reservations
- `08118aceb73d` — 2026-11-15 — Project billing definitions through the shared plan getter
- `d5df8f62bb93` — 2026-11-15 — Run AI credit reservation tests before unrelated release contracts
- `3bfe91df1b39` — 2026-11-15 — Persist actual provider usage and cost on credit settlement
- `3655cc3bc60d` — 2026-11-15 — Pass provider usage metadata into server credit settlement
- `e1c844368beb` — 2026-11-15 — Send settlement usage metadata through account coordinator
- `d1d73d139df3` — 2026-11-15 — Persist actual Gemini token and cost metadata on settlement
- `ceaa6b36d119` — 2026-11-15 — Verify actual provider usage metadata is persisted
- `65cc03c18cb7` — 2026-11-15 — Keep file and PostgreSQL settlement idempotency scopes aligned
- `4c0c830d8988` — 2026-11-15 — Add tests for idempotent BYOK provider usage telemetry
- `5abed38e045b` — 2026-11-15 — Add separate idempotent provider usage telemetry storage
- `84f9f47f8c54` — 2026-11-15 — Expose authenticated provider usage telemetry endpoint
- `32f73ea41a14` — 2026-11-15 — Add client API for provider usage telemetry without credit deductions
- `13b2e4e0b9ba` — 2026-11-15 — Record BYOK provider usage without charging ViewTube credits
- `810b1fcd53ae` — 2026-11-15 — Verify BYOK usage telemetry is recorded without credit debits

## Changed-path inventory returned by compare

| Path | Status | Diff |
|---|---|---|
| `.github/workflows/release-gates.yml` | modified | +1/-0 |
| `docs/README.md` | modified | +11/-0 |
| `docs/VIEWTUBE_MASTER_KNOWLEDGE_BASE.md` | added | +154/-0 |
| `docs/audits/AUDIT_PLANNING_IDEAS_CONVERSATION_AUDIT_2026-11-14.md` | added | +94/-0 |
| `docs/audits/VIEWTUBE_SOURCE_RECONCILIATION_LEDGER_2026-11-13.md` | added | +365/-0 |
| `docs/brain/BRAIN_GEMINI_CONTEXT_GROUNDING_AUDIT_AND_FIX_PLAN.md` | modified | +15/-0 |
| `docs/handoffs/AUDIT_PLANNING_IDEAS_MASTER_HANDOFF_2026-11-14.md` | added | +237/-0 |
| `docs/partnerships/VIEWTUBE_MASTER_PARTNER_INTELLIGENCE_AND_PITCH_PLANNING.md` | added | +866/-0 |
| `docs/partnerships/VIEWTUBE_PRIORITY_PARTNER_PITCH_PACK_2026-11.md` | added | +594/-0 |
| `docs/programs/INTEGRATED_APPLICATION.md` | modified | +4/-2 |
| `docs/references/VIEWTUBE_BETA_LAUNCH_READINESS_MASTER_RESOURCE.md` | added | +3253/-0 |
| `docs/registry.json` | modified | +210/-5 |
| `docs/research/VIEWTUBE_75_PRODUCT_COMPETITIVE_AND_INTEGRATION_PROPOSALS.md` | added | +635/-0 |
| `docs/research/VIEWTUBE_PRODUCT_STRATEGY_COMPETITIVE_PARTNERSHIP_AND_TECHNICAL_DOSSIER.md` | added | +497/-0 |
| `docs/ui/STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md` | modified | +23/-9 |
| `docs/ui/STUDIO_HUB_COMPONENT_LIBRARY_SOURCE_OF_TRUTH.md` | modified | +33/-0 |
| `docs/ui/STUDIO_VALUES_TOKENS_STYLES_SETTINGS_HIERARCHY.md` | modified | +7/-7 |
| `package.json` | modified | +3/-2 |
| `scripts/audit/confirmed-library-layout.test.mjs` | modified | +29/-2 |
| `server/account-auth.mjs` | modified | +74/-8 |
| `server/account-auth.test.mjs` | modified | +13/-4 |
| `server/account-credit-reservations.test.mjs` | added | +225/-0 |
| `server/account-store.mjs` | modified | +296/-1 |
| `server/billing-server.mjs` | modified | +15/-14 |
| `shared/subscriptionPlanBilling.d.mts` | added | +13/-0 |
| `shared/subscriptionPlanBilling.mjs` | added | +31/-0 |
| `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.test.tsx` | modified | +44/-34 |
| `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx` | modified | +99/-91 |
| `src/components/studio-hub/studio-hub-primitive-catalogs.css` | modified | +17/-0 |
| `src/context/GeminiKeyContext.test.ts` | modified | +1/-1 |
| `src/services/__tests__/billingEntitlement.test.ts` | modified | +18/-0 |
| `src/services/__tests__/geminiCustomKeyAccess.test.ts` | modified | +21/-0 |
| `src/services/account/accountCoordinator.ts` | modified | +93/-0 |
| `src/services/billingEntitlement.ts` | modified | +9/-26 |
| `src/services/brain/AlgorithmLearningCandidates.test.ts` | modified | +28/-0 |
| `src/services/brain/AlgorithmLearningCandidates.ts` | modified | +8/-1 |
| `src/services/brain/AlgorithmLearningProfilePromotion.ts` | modified | +88/-2 |
| `src/services/brain/__tests__/AlgorithmLearningProfilePromotion.test.ts` | modified | +177/-1 |
| `src/services/gemini.ts` | modified | +125/-13 |
| `src/services/subscriptionPlans.ts` | modified | +13/-2 |
| `src/studio-ui/primitives/StudioPanelAccordion.tsx` | added | +85/-0 |
| `src/styles/studio-control-value-toggles.css` | modified | +61/-2 |
| `src/styles/studio-panel-accordion.css` | added | +128/-0 |
| `studio-control-system.css` | modified | +17/-0 |
| `tasks/p1-canonical-system-integration/plan.md` | modified | +19/-0 |
| `tasks/p1-canonical-system-integration/workstreams/studio-controls/README.md` | modified | +29/-0 |
| `tasks/system-convergence/AI-BRAIN-PHASE-0-1-RECONCILIATION-2026-11-11.md` | added | +271/-0 |
| `tasks/system-convergence/AI-BRAIN-PHASE-2-3-EXECUTION-2026-11-11.md` | added | +133/-0 |
| `tasks/system-convergence/CREATOR-CONTEXT-REACHABILITY.md` | modified | +16/-0 |
| `tasks/system-convergence/EVIDENCE-INTELLIGENCE-AUDIT.md` | modified | +15/-0 |

## Representative implementation evidence inspected

- [AI credit reserve/settle/release lifecycle](https://github.com/ViewtubeConor/Viewtube/commit/7fff69040d48998420edd6f01fe083233f339f54): adds idempotent reservation state, PostgreSQL table, file-store parity, and reserve/settle/release behavior.
- [Provider usage telemetry storage](https://github.com/ViewtubeConor/Viewtube/commit/5abed38e045bb76a61f8dac84cbd13f3b77b52fc): adds separate idempotent provider-usage records with provider/model/key-source/token/cost/source metadata.
- [Five-tier Studio value-toggle catalog](https://github.com/ViewtubeConor/Viewtube/commit/15e6265491ae379883e943eaa5010d6530997f1c): adds five-size production-backed specimens for Arrow, Side, Double Side and Bar Toggle families.
- [Studio collapse-divider and tooltip styling](https://github.com/ViewtubeConor/Viewtube/commit/a0bc3f74224cb122bdff44365e4965244add7cf3): adds collapse/expanded divider parity and square disclosure rail sizing.
- [Shared subscription-plan billing matrix](https://github.com/ViewtubeConor/Viewtube/commit/b3b2281accc1275d9e1e8a32dc97dd53c61cf71c): centralizes price, monthly credits, rollover caps and billing tier in the shared plan contract.

These representative diffs prove that the Beta branch contains meaningful implementation contributions beyond its launch-readiness document. They do not prove that the contributions remain unique or are ready to port.

## Required next review

1. Compare each feature family's source files against the current recovery branch and current owning-domain authority.
2. Inspect all changed-file patches and related PRs; determine which commit groups are already present through merge ancestry, which are present in the recovery base, and which are unique to this Beta branch.
3. Review schema/migration compatibility, PostgreSQL and file-store behavior, idempotency, authentication ownership, billing-plan consistency, and provider usage semantics before any account/billing port.
4. Route Studio changes through the Studio Controls authority; do not create a Studio+Beta integration subsystem.
5. Route Brain changes through the Brain authority; only record concrete interface dependencies.
6. Assign each feature one of the domain's required dispositions: `INTEGRATED`, `READY_FOR_SELECTIVE_INTEGRATION`, `REWORK`, `SUPERSEDED`, `HISTORICAL`, `ABANDONED_WITH_RECOVERABLE_WORK`, `BLOCKED`, or `OWNER_DECISION`.
7. No branch deletion, reset, force-push, wholesale merge or production integration without explicit authorization.

## Evidence and limitations

- Compare response: `ahead=121`, `behind=0`, `status=ahead`, `total_commits=121`.
- Merge base: `9fda11d2bf49f25158fa9bdb6652f7690d7dca51`; source head: `9447dcec06900940f2721c18f13c8c810868440d`.
- This report is a first-pass commit and path inventory. It is not a complete patch review, a passing-test claim, a final feature disposition, or authorization to merge.


## Current-base feature-gap comparison — 2026-12-09

Compared source head `9447dcec06900940f2721c18f13c8c810868440d` with recovery-base `00570fcb5689ba9323de5d8ee8055fbb1753e170`. These are concrete differences, not just commit-message inferences:

| Feature | Beta source evidence | Current base evidence | Initial disposition / owner |
|---|---|---|---|
| Shared subscription plan billing contract | Adds `shared/subscriptionPlanBilling.mjs` and declaration file; six-plan price/credit/rollover/billing-tier matrix. Key commit `b3b2281accc1`. | Both shared-contract files are absent; plan values are still embedded separately in account auth, billing server and client plan service. | **HIGH-PRIORITY SELECTIVE DONOR** — Account/Billing owner; centralize only after validating current six-plan prices, Stripe environment mapping, credit allowances and public plan API. |
| Idempotent credit reservation lifecycle | `server/account-store.mjs` adds reservation/usage persistence; authenticated reserve/settle/release endpoints; client `reserveUnifiedAiCredits` API. Key commits `7fff69040d48`, `7a016e3210d2`, `37f98374b114`, `f5c0b264a9a5`. | Current account coordinator exposes `consumeUnifiedAiCredits`, not the reservation/settlement lifecycle; reservation test file is absent. | **UNIQUE HIGH-PRIORITY DONOR** — Account/Billing owner; review transaction semantics, idempotency, concurrency, database/file-store parity, deletion and refunds before port. |
| BYOK provider-usage telemetry | Separate idempotent usage events with provider/model/key-source/token/cost/source metadata; authenticated API and client recorder. Key commits `5abed38e045b`, `84f9f47f8c54`, `32f73ea41a14`, `13b2e4e0b9ba`. | Current account store/auth paths lack the separate `aiUsageEvents`/recording contract. | **UNIQUE HIGH-PRIORITY DONOR** — Account/Billing + provider boundary; keep BYOK telemetry separate from ViewTube credit debit. |
| Brain learning evidence coverage | Every decisive learning sample must have evidence IDs; invalid lineage/channel scope fails closed during promotion. Key commits `cb5d73c47032`, `2a41ad603621`, with trace-resolution tests `2cc91c28533e`, `74e83655119d`. | Current `AlgorithmLearningCandidates.ts` gates on sample count and positive rate but does not require evidence on every decisive row. Existing promotion safeguards remain authoritative and must not be weakened. | **UNIQUE ADDITIVE DONOR** — Brain owner; add candidate-readiness evidence coverage only after comparing canonical trace and promotion contracts. |

Representative current/source blob comparisons:

- `server/account-auth.mjs`: Beta `d1272663c7da`, current `d439ac6b53c5` (Beta imports reserve/settle/release and provider usage; current has consume-only API).
- `server/account-store.mjs`: Beta `445fa29b3959`, current `a3ac36282290` (Beta adds `aiReservations` and `aiUsageEvents` persistence).
- `server/billing-server.mjs`: Beta `8f6bdb57a563`, current `152dbd64a9be` (Beta imports shared billing contract).
- `src/services/account/accountCoordinator.ts`: Beta `32f1c24b446e`, current `e7e8854e478d` (Beta exposes reserve/settle/release; current exposes consume).
- `src/services/brain/AlgorithmLearningCandidates.ts`: Beta `3ca0d717f956`, current `6bedf088852c` (Beta adds evidence completeness gate).
- `shared/subscriptionPlanBilling.mjs` and `server/account-credit-reservations.test.mjs` exist on Beta source and are absent from current base.

**Cross-domain boundary:** the concrete Brain→Account/Billing dependency is credit reservation and provider usage at the generation boundary. Keep the credit ledger and usage persistence owned by Account/Billing; keep evidence completeness, canonical traces and promotion owned by Brain. This does not justify a new pairwise integration system.

No runtime code from these feature families has been imported. These are owner-review candidates, not merge approvals.
