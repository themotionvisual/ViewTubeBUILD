# P1-02 Gemini Provider, Key and Generation Governance

**Production Date:** 2026-10-29  
**Last Edited:** 2026-10-30  
**Class:** PROGRAM  
**Status:** ACTIVE — GOVERNED CALLER MIGRATION IN PROGRESS  
**Concern:** gemini provider, key and generation governance  
**Owner:** BrainModelGateway + provider layer + Creator Operations  
**Registry ID:** DOC-PLAN-P1-GEMINIGOVERNANCE  
**Last Audited Main SHA:** 61cfb726db9b32de53b9c89a5a339db696782a11  
**Capabilities:** CAP-BRAIN-EXPERIENCE, CAP-CREATOR-OPERATIONS
**Status:** IMPLEMENTATION IN PROGRESS | **Owner:** BrainModelGateway + provider layer + Creator Operations
**Capabilities:** CAP-BRAIN-EXPERIENCE, CAP-CREATOR-OPERATIONS

## Ownership
BrainRuntime orchestrates reasoning. BrainModelGateway owns model execution. Existing provider registry/adapter owns provider/model metadata and supported operations. GeminiKeyContext/key vault owns key entry, secure storage and validation. Creator Operations / GenerationRecord / ToolReceipt owns generation operation identity, status, retry and provenance. Prompt specification/registry owns prompt identity/version.

## Phases
0. Inventory SDK imports, generateContent calls, model IDs, validation, key storage, generation callers and allowlists; reconcile PR #1109/#1168/#1169/#1174.
1. Normalize Gemini provider/model capabilities and structured availability; no silent downgrade.
2. Separate key validation from generation; distinguish invalid key, unsupported model, permission, quota, network and provider outage; support logged-in/out key entry where supported.
3. Move creator reasoning/generation callers behind existing gateway/approved operation boundaries, shrinking direct-SDK allowlists one caller at a time.
4. Preserve operationId, provider/model/version, prompt/version, provenance, status, timestamps, retry/idempotency, usage/cost where available, error and result/asset reference.
5. Runtime certify key add/validate, reasoning and generation success/failure in applicable account states.
6. Remove direct provider paths only after zero-caller proof.

## Acceptance
No creator-facing model call bypasses gateway or governed specialist operation; credential validation is not generation; no secrets in logs/diagnostics; provider/model mismatch is actionable; no hidden fallback; operation and prompt/provider/model provenance survive retries and asset ingestion. Test provider/gateway, architecture guard, GeminiKeyContext, key vault, operation/receipt/idempotency and prompt governance. Runtime includes valid/invalid key, unsupported model, outage and successful generation.


## Implementation reconciliation — 2026-10-29

The plan is no longer discovery-only. The following merged work is part of the current integration baseline and must be preserved:

- **PR #1131 (merged):** canonical model registry, alias/capability resolver, generation profiles, model selector projection, and registry-linked metering.
- **PR #1134 (merged):** bounded capability-preserving fallback and privacy-safe fallback telemetry.
- **PR #1168 (merged):** streaming authorization, entitlement preflight, and usage metering parity; its caller-audit commands remain required evidence.
- **PR #1174 (merged):** provider-neutral `BrainModelGateway` contract and injectable provider factory. Production caller migration was explicitly out of scope for that PR.
- **PR #1176 (merged):** shared `getAiClient()` generation-profile/fallback boundary, modality-aware resolution, and served-model attribution.
- **PR #1178 (merged):** canonical P1 workstream ownership and integration governance.

### Current phase status

| Phase | Status | Verified implementation / remaining gate |
| --- | --- | --- |
| 0 — exhaustive inventory | **AUTOMATED EXACT-HEAD INVENTORY GENERATED; CLASSIFICATION PARTIAL** | Run #5518 generated and uploaded the exact-commit v2 inventory. It reports 73 exports, 36 production-referenced exports, 36 exports with no static import reference, 65 direct SDK invocation sites, two literal dynamic Gemini imports, 19 model-ID literals and 18 credential-alias references. The two dynamic imports are the expected BrainModelGateway provider-adapter imports. The removed tag/comment/timestamp legacy exports no longer appear as production callers; Script Architect remains as a production prompt/normalizer export but now requires the BrainRuntime callback and has no direct provider fallback. Manual classification of all remaining exports and no-static-reference symbols is still incomplete. |
| 1 — provider/model governance | **IMPLEMENTED — LIVE UNVERIFIED** | Canonical registry, aliases, capability resolver, generation profiles, served-model tracking and bounded fallback are preserved from merged work. Live availability by key/project/API version, lifecycle review of compatibility candidates and verified pricing remain open. |
| 2 — key validation | **IMPLEMENTED — RUNTIME PENDING** | Model-list validation remains separate from generation. Failure classification now distinguishes rejected credentials, permission denial, rate limiting, provider outage and generic verification failure. Invalid credentials are rejected; degraded discovery saves the key with an actionable message. Classifier and provider-mocked runtime tests are authored for valid, invalid, permission-denied, rate-limited and unavailable responses; real-key checks remain pending. |
| 3 — gateway/operation migration | **IN PROGRESS — TAG, COMMENT, TIMESTAMP AND SCRIPT BOUNDARIES MIGRATED; MANY CALLERS REMAIN** | Brain reflection and CollabEngine use BrainModelGateway; pinned-comment drafting, VideoPublisher SEO, tag generation/analysis and educational timestamp questions use the existing Creator Assets / AssetGenerator boundary; creator comment reply drafting and video recommendations use BrainModelGateway; Script Architect now requires its BrainRuntime task callback and has no direct Gemini fallback. MetadataMaster's generated-asset reference was corrected. Exact-head CI #5518 passed the dedicated Gemini job and production build. Analytics/research, planning, thumbnails/images/video, storyboards, end-screen, media transcription, speech and other active caller families remain. Do not call this phase complete until every production caller is classified and migrated to its approved boundary. |
| 4 — operation provenance | **PARTIAL — RECEIPT PROPAGATION AND RETRY DEDUPLICATION IMPLEMENTED; END-TO-END PARITY OPEN** | Governed asset records capture trace, prompt family/version, schema version, requested/served model, evidence and repair count. ToolReceipt carries prompt receipts into ContentBuild output events and OperationRecord metadata; ConceptSceneStudio and VideoPublisher supply them. Receipt completion deduplicates repeated completions by scoped idempotency key. Standalone tag and timestamp flows persist AssetGenerator records and prompt receipts but do not invent ContentBuild/OperationRecord identity where no canonical build is supplied. Downstream ingestion, generation-record identity and retry/usage/cost parity across all remaining caller families remain open. |
| 5 — runtime certification | **NOT CERTIFIED** | CI is being used for static/unit/build verification. No live Gemini key was available or used for this work. Valid/invalid-key, unsupported-model, permission, quota, outage, reasoning and generation success/failure matrix remains an external runtime gate. |
| 6 — remove direct paths | **BLOCKED — DO NOT RETIRE YET** | The UI direct-provider guard is now zero-tolerance. Keep `gemini.ts` as the provider owner and `GeminiKeyContext` as credential validation. Do not remove compatibility candidates or remaining legacy paths until exact-head inventory, approved-boundary migration, runtime parity and zero-caller evidence are all complete. |

### CI findings and scope boundaries

The first observed release-gates run (#5408, before the latest receipt typing fix) exposed existing repository-wide blockers before the Gemini caller audit could run:

- `audit:confirmed-catalog` fails the Studio split text input shell/rails assertion. This is outside P1-02 and is not changed by this branch.
- Repository-wide `typecheck` reports unrelated existing BrainRetryContinuity / OpportunityEvidenceAdapter test types, Studio export/token/accordion types, AIBrainCommandInterface test exports, and a missing `@testing-library/react` type/module. It also caught one nullable idempotency typing issue introduced here; that specific issue was corrected in the subsequent branch commit.
- `test:focused` reports an unrelated `PublishTransaction.test.ts` failure (`getPublishTransaction is not defined`; 309 passed, 1 failed).
- `brain-quality-loop` and `conversation-handoff-contract` passed in that run. Local smoke completed successfully before the run was cancelled by a newer PR synchronization. Full-suite status was cancelled, not passed.

To avoid the Studio gate masking Gemini evidence, a dedicated `gemini-governance` CI job now checks out the exact PR head, runs the caller audit and focused Gemini/key/provenance/architecture tests, and uploads the inventory artifact. Its latest exact-head result is still pending; no pass is claimed yet.

### Current branch implementation slice

Branch: `feat/p1-gemini-governance-reconciliation-2026-10-29`

- Added a regression contract requiring Brain reflection to use `defaultBrainModelGateway.generateJsonObject`.
- Migrated `reflectAndCompress` in `src/services/brain/Core.ts` to the existing gateway. Gemini remains dynamically loaded by the gateway adapter; Brain Core no longer dynamically imports the provider service or invokes `models.generateContent`.
- Removed `src/services/brain/Core.ts` from the direct-provider architecture guard allowlist.
- Focused tests have been authored but have **not** been executed in this editing environment. CI must verify the exact branch head before this slice is considered complete.

### Next required work

1. Download and inspect the exact-head `gemini-caller-inventory` artifact; classify every referenced export and every direct SDK call as provider owner, credential validation, governed adapter, active legacy caller, test, or unreachable code.
2. Migrate any additional active creator-facing legacy callers through the existing Brain gateway or the appropriate Creator Operations / AssetGenerator specialist boundary. Do not route specialist creator assets through generic Brain JSON calls.
3. Migrate the legacy Video Publisher SEO-generation flow to governed title/description/tag strategies and pass its prompt receipt through ToolReceipt; preserve existing ContentBuild scope and stage guards.
4. Complete Phase 4 parity for retry attempts, idempotency, generation records, output assets, ContentBuild events and downstream ingestion; never fabricate missing model/prompt metadata.
5. Run the controlled live-provider matrix with an authorized test key and supported models; record provider/API version, model requested/served, operation ID, status, usage where returned and sanitized error class.
6. Retire the compatibility fallback map and direct provider paths only after exact zero-caller proof, capability parity and live certification.

## Follow-on implementation — 2026-10-30

- Corrected the collaboration-provider rejection test to use an explicit rejected-promise implementation. The previous `mockRejectedValue` setup threw while configuring the mock under the current Vitest runner, before the rejection assertion could execute.
- Changed the exact-head Gemini inventory artifact upload to run under `if: always()`, so a focused-test failure no longer discards the audit evidence.
- Added idempotent ToolReceipt completion: a repeated output event with the same ContentBuild, tool and idempotency key returns the original canonical receipt instead of appending a duplicate output event. Added a retry regression test.
- Run #5434 is queued for the updated exact head. Do not mark these changes verified until its focused Gemini job and artifact are inspected.
- Phase 3 remains open: Video Publisher still calls the legacy `generateSeoData` path. Phase 4 remains open until the SEO migration and downstream asset-ingestion parity are verified. Phase 5 remains a live-key gate and cannot be certified from mocked tests.

- Run #5435 produced the first reviewable v2 exact-head inventory artifact. Manual classification of its summary found 43 production-referenced exports (not all are generators), 29 exports with no static import reference, 66 provider invocation sites concentrated in `gemini.ts` and the key-validation boundary, and four literal dynamic imports. The dynamic UI consumers `AskMeWidget` and `TitleRewriterWidget` remain migration targets. The artifact predates the VideoPublisher migration and must be regenerated against the current head.
- Fixed the `listContentBuildEvents` import to come from `ContentBuildRepository`, not `ToolContext`. Run #5435 had failed three GenerationWorkflow tests with `listContentBuildEvents is not a function`; the focused Gemini job then passed on run #5437 at commit `03c02f39f2e1c280da4bc79de96e9b15768c3ace`.
- Migrated `VideoPublisher` SEO generation from `generateSeoData` to a dedicated `videoPublisherSeoStrategy` through `generateVideoPublisherSeoPackage` and the existing `AssetGenerator` / `geminiAssetModelRunner`. The strategy retains the full legacy SEO result shape, validates candidate uniqueness and required metadata, and passes the generated prompt receipt and trace into ToolReceipt.
- Added specialist-level provider tool forwarding through AssetGenerator, the asset runner and `generateSchemaJsonObject`; VideoPublisher SEO explicitly retains Google Search grounding via `googleSearch`.
- Added strategy contract tests and provider-tool forwarding tests, and included them in the Gemini governance CI command. These newest changes were committed after run #5437 and have not yet received exact-head CI evidence.
- Run #5437: dedicated Gemini governance passed, production build passed, local smoke passed, Brain quality loop passed, and conversation handoff contract passed. Focused-contracts still fails at the unrelated `PublishTransaction.test.ts` missing `getPublishTransaction`; source governance fails at the unrelated confirmed Studio catalog assertion; repository typecheck remains red on unrelated Brain/Studio/test errors. Full-suite status was still in progress at the last observation.
- Phase 5 remains an external live-key gate: no authorized live Gemini credential was available in this work session. Phase 6 remains blocked because other production callers and compatibility paths remain. Do not claim all phases complete or retire compatibility paths.

## Follow-up PR and latest verification — 2026-10-30

- PR #1179 merged at `03c02f39f2e1c280da4bc79de96e9b15768d6cc`. Changes committed to its feature branch after that merge are isolated in draft PR #1182 against the updated `master/consolidated-feature-integration` target.
- PR #1182 contains the VideoPublisher SEO migration, full-output specialist strategy, Google Search tool forwarding, public-handle BYOK identity fallback, retry event-reader correction, tests and refreshed governance documentation.
- Run #5439 at commit `64d0908869c4b46205916b484584b2fdf3cbc776` built successfully, but the Gemini governance job failed one new strategy test because the expected findings omitted the intentional `title_candidate_count` rubric finding. The test expectation was corrected in commit `f8407e1433ce731d04b3308216d00e2edb97e99d`.
- Run #5441 was triggered for that corrected head; it was still pending with no jobs returned at the last poll. The latest public-handle identity adjustment in commit `d067530510d58efce16450dde0690cccbab6cb2f` is after run #5439 and is not covered by that run; exact-head CI must be checked again after the corrected run.
- Run #5439 also showed production build success, Brain quality loop success and conversation-handoff success. Source governance failed at the unrelated Studio confirmed-catalog audit. Repository-wide typecheck still reports existing Brain/Studio/test typing failures; no Gemini-specific type error was present in the emitted error list. Focused/full-suite and smoke jobs were not all complete at the time of review.
- PR #1182 remains draft and unmerged. No live Gemini key was used. Phases 3, 4, 5 and 6 remain partial/blocked as described above; no compatibility path has been retired.

## Additional caller-migration pass — 2026-10-30

- Migrated `SeoGenerator`, `MetadataMaster`, and `VideoUploaderWidget` off `generateSeoData` onto the existing `generateVideoPublisherSeoPackage` specialist strategy. `MetadataMaster` reuses one operation ID for its prompt receipt and metadata provenance record; the Video Uploader now requires the connected channel identity instead of generating under an invented identity.
- Migrated `AskMeWidget` and `TitleRewriterWidget` away from literal dynamic imports of `gemini.ts` and onto the existing `defaultBrainModelGateway.generateJsonObject` contract. Ask Me now requires a non-empty structured answer; Title Rewriter validates the returned title/score objects and describes scores as subjective packaging estimates, not measured CTR.
- The exact-head run #5442 at `7c56011318b04029008cbe98c3b16f29650106a9` passed the dedicated Gemini governance job: caller audit, inventory generation/upload, and all 15 focused test files (70 tests). Production build, local smoke, Brain quality loop, and conversation handoff also passed. Repository-wide typecheck, Studio confirmed-catalog, `test:focused` (unrelated missing `getPublishTransaction`), and full suite remain failed.
- The #5442 inventory still showed `generateSeoData` references in SeoGenerator, MetadataMaster, and VideoUploaderWidget and dynamic imports in AskMeWidget / TitleRewriterWidget; those five UI call sites have since been migrated in commits after that audited SHA. The inventory must be regenerated at the current branch head before updating counts or claiming zero legacy references.
- Phase 3 is still in progress: tag suggestion and existing-tag analysis are now moved from `generateTagSuggestions` / `analyzeExistingTags` into the governed `tagSuggestionsStrategy` on the new follow-up branch. Remaining active exports still include analytics, planning, thumbnails, scripts, comments, storyboards, end-screen and other creator operations. The two migrated UI callers now use BrainModelGateway; specialist asset calls use AssetGenerator. No blanket compatibility wrapper is being introduced to disguise unmigrated callers.
- Phase 4 is partial: Video Publisher and Metadata Master carry prompt receipts into ContentBuild/metadata provenance where a canonical build exists; standalone SeoGenerator and VideoUploader have AssetGenerator prompt receipts but do not yet have a verified ContentBuild ingestion/OperationRecord projection. Retry, usage/cost, GenerationRecord and downstream ingestion parity across all caller families remains open.
- The latest code commits after run #5442 have not yet received exact-head CI. Do not claim their typecheck/build/tests passed until a new run verifies them.
- Phase 5 remains blocked on an authorized live Gemini test credential and controlled provider scenarios. Do not ask the user to paste a secret into chat; use the approved key vault or CI secret path.
- Phase 6 remains blocked: retain the provider compatibility map and legacy paths until every active production caller is migrated, a fresh exact-head inventory plus runtime tracing proves zero bypasses, and live capability parity is certified.

## Follow-on reconciliation — 2026-10-30 (post-merge)

- PR #1179 was merged at `ff631ca86263448fe32c5cab3c5900c6c726ccfb`. Its final implementation includes the governed Video Publisher SEO package migration; the older inventory artifact was generated before that migration and must not be used to claim that Video Publisher remains legacy.
- Reviewed run #5435's exact-head inventory. It reports 73 exports / 43 production-referenced exports / 29 with no static import reference / 66 direct SDK call matches / 4 literal dynamic imports / 20 model ID literals / 18 credential alias references. The 66 SDK invocation matches are 65 calls inside `src/services/gemini.ts` plus one SDK constructor in GeminiKeyContext key validation. This is consistent with a provider-owner boundary plus credential-validation boundary, not 66 UI-level direct callers.
- Dynamic Gemini imports: BrainModelGateway's two adapter imports are the canonical provider boundary; AskMeWidget and TitleRewriterWidget remain application-level dynamic imports and need migration or a documented approved boundary.
- The 43 production-referenced exports span multiple modalities and concerns. They must be triaged individually: structured reasoning/JSON, specialist content assets, image/video generation, speech, transcript/media analysis, model status and key-state checks. Do not funnel image/video/speech through the JSON gateway or delete exports just because 29 currently have no static import reference.
- Run #5435's Gemini governance job failed because the branch imported `listContentBuildEvents` from ToolContext, where it is private. The correction imports it from `ContentBuildRepository` and performs idempotency lookup before revision/lifecycle checks, so a retry after the first output event advances the build revision returns the original receipt.
- The merged PR's other failures remain separate: Studio catalog/source-governance assertions, repository-wide Brain/Studio/test type errors, focused PublishTransaction test missing `getPublishTransaction`, and the full suite. Local smoke, Brain quality loop and conversation handoff contract passed in #5435.
- Phase 5 cannot be certified without an authorized live Gemini credential. No credential was available in this session; do not claim live key, quota, permission, unsupported-model, outage or generation certification.
- Phase 6 remains blocked until all active production callers are migrated/classified, a fresh exact-head audit proves zero bypasses, and live capability parity is demonstrated.

## Additional caller-migration pass — 2026-10-30

- Migrated `SeoGenerator`, `MetadataMaster`, and `VideoUploaderWidget` off `generateSeoData` onto the existing `generateVideoPublisherSeoPackage` specialist strategy. `MetadataMaster` reuses one operation ID for its prompt receipt and metadata provenance record; the Video Uploader now requires the connected channel identity instead of generating under an invented identity.
- Migrated `AskMeWidget` and `TitleRewriterWidget` away from literal dynamic imports of `gemini.ts` and onto the existing `defaultBrainModelGateway.generateJsonObject` contract. Ask Me now requires a non-empty structured answer; Title Rewriter validates the returned title/score objects and describes scores as subjective packaging estimates, not measured CTR.
- The exact-head run #5442 at `7c56011318b04029008cbe98c3b16f29650106a9` passed the dedicated Gemini governance job: caller audit, inventory generation/upload, and all 15 focused test files (70 tests). Production build, local smoke, Brain quality loop, and conversation handoff also passed. Repository-wide typecheck, Studio confirmed-catalog, `test:focused` (unrelated missing `getPublishTransaction`), and full suite remain failed.
- The #5442 inventory still showed `generateSeoData` references in SeoGenerator, MetadataMaster, and VideoUploaderWidget and dynamic imports in AskMeWidget / TitleRewriterWidget; those five UI call sites have since been migrated in commits after that audited SHA. The inventory must be regenerated at the current branch head before updating counts or claiming zero legacy references.
- Phase 3 is still in progress: many active exports remain in `gemini.ts`, including analytics, planning, tags, thumbnails, scripts, comments, storyboards and other creator operations. The two migrated UI callers now use BrainModelGateway; specialist asset calls use AssetGenerator. No blanket compatibility wrapper is being introduced to disguise unmigrated callers.
- Phase 4 is partial: Video Publisher and Metadata Master carry prompt receipts into ContentBuild/metadata provenance where a canonical build exists; standalone SeoGenerator and VideoUploader have AssetGenerator prompt receipts but do not yet have a verified ContentBuild ingestion/OperationRecord projection. Retry, usage/cost, GenerationRecord and downstream ingestion parity across all caller families remains open.
- The latest code commits after run #5442 have not yet received exact-head CI. Do not claim their typecheck/build/tests passed until a new run verifies them.
- Phase 5 remains blocked on an authorized live Gemini test credential and controlled provider scenarios. Do not ask the user to paste a secret into chat; use the approved key vault or CI secret path.
- Phase 6 remains blocked: retain the provider compatibility map and legacy paths until every active production caller is migrated, a fresh exact-head inventory plus runtime tracing proves zero bypasses, and live capability parity is certified.

## Exact-head inventory refresh — run #5469

- Exact-head v2 audit at `dc36b8961084b303ec8ce9e3c6ea16fd1db423bd`: 73 exports, 42 production-referenced exports, 30 with no static import reference, 66 direct SDK invocation sites, 2 literal dynamic Gemini imports, 19 model-ID literals and 18 credential-alias references.
- The only two dynamic imports are the approved provider-adapter imports inside `BrainModelGateway`; AskMeWidget and TitleRewriterWidget no longer import `gemini.ts` dynamically.
- The 42 production references include helpers, not 42 independent model operations. Active remaining groups include analytics/research, project planning, tags, thumbnails, scripts, storyboards, comments, end-screen, journal/community and media analysis.
- Run #5469 caller audit and inventory upload passed; production build and conversation-handoff passed. The Gemini focused suite failed three GenerationWorkflow tests because output event idempotency reused the input event key. The correction namespaces output keys separately while retaining the request key in metadata.
- Run #5470 is queued for the correction; do not claim the corrected focused suite passed until exact-head results are inspected.
- Phase 0 remains partial until every export and direct SDK hit is classified as provider owner, credential validation, governed adapter, active legacy caller, test or unreachable code.


## Additional governed tag migration — 2026-10-30

- Added `tagSuggestionsStrategy` with a typed ranked-tag schema, evidence-aware prompt, duplicate/empty/range validation, and explicit wording that search-volume, competition and potential-rank values are estimates rather than live YouTube measurements. Zero rank represents unknown rather than fabricated precision.
- Added `generateGovernedTagSuggestions` as the shared Creator Assets entry point, persisting the standard AssetGenerator record and prompt receipt. It fails closed on failed or blocking-review results.
- Migrated `VideoManager` tag generation and analysis, `TagGeneratorWidget`, and `VideoUploaderWidget` tag generation away from legacy `generateTagSuggestions` / `analyzeExistingTags` calls.
- Removed TagGeneratorWidget's hard-coded fallback creator/tag metrics. Provider failure now leaves suggestions empty rather than presenting invented data as a successful result.
- Added the strategy contract test and included it in the dedicated Gemini governance CI command.
- Branch: `feat/p1-gemini-tag-governance-2026-10-30`. Exact-head CI is pending; no test/build pass is claimed for this slice yet.
- Phase 4 remains partial for these standalone tag tools: AssetGenerator stores the generation record and prompt receipt, but this migration does not fabricate a ContentBuild identity or claim a ToolReceipt/OperationRecord ingestion when no canonical build is supplied.


## Comment engagement migration — 2026-10-30

- Added `src/services/brain/commentEngagement.ts` for structured reply drafting and video recommendation through the existing `BrainModelGateway.generateJsonObject` operation.
- Migrated `src/features/creator-engagement/useCommentResponderController.ts` away from direct `generatePerfectReply` and `recommendVideoForComment` imports in `gemini.ts`.
- Reply drafts are returned for creator review only; posting remains a separate explicit action.
- Video recommendations are accepted only when the returned ID exists in the supplied creator-owned video list. Invalid/unknown IDs resolve to no recommendation.
- Added gateway contract tests and included them in the dedicated Gemini governance CI command.
- Exact-head CI for this comment migration is pending. The earlier run #5485 predates this change and found one failing tag-strategy test expectation; the test was corrected to exercise negative-rank rejection. Do not claim this new head passed until the next run completes.
- Phase 3 remains open: this adds another approved Brain gateway migration but does not retire remaining legacy analytics, planning, thumbnail, script, storyboard, end-screen or provider-specific media paths.


## Additional caller/provenance reconciliation — 2026-10-30

- Exact-head run #5496 at `69a09e5f1a0373fe94f3e027f49f02f363c122cb` passed the dedicated Gemini governance job: static caller audit, inventory generation/upload, and all focused Gemini/key/gateway/asset/provenance tests. Production build, local smoke, Brain quality loop and conversation-handoff contract also passed.
- The same run exposed an existing `MetadataMaster.tsx` reference typo: `generated.output` was read before the `generated` package variable was declared. Corrected to `generatedAsset.output` on the current successor branch. Exact-head typecheck must verify this correction.
- The same run's repository-wide typecheck still reports unrelated Brain/Studio and test typing issues, including Studio component catalog props/exports, BrainRetryContinuity and OpportunityEvidenceAdapter test fixtures, missing testing-library types, and `PublishTransaction.test.ts` referencing undefined `getPublishTransaction`. The confirmed Studio catalog audit also fails independently. The focused-contracts job reports the same PublishTransaction failure.
- Added `educationalTimestampStrategy` and `generateGovernedTimestampQuestions` through AssetGenerator. VideoUploaderWidget and VideoManagerWidget now use the specialist path instead of direct `generateEducationalTimestampQuestions` calls. The strategy labels times as suggested planning markers, not verified video timestamps, and validates exactly five structured questions.
- The timestamp strategy and caller migration are wired into the Gemini governance test job. Exact-head CI for this timestamp slice and MetadataMaster correction is pending.
- Phase 3 remains open: the refreshed inventory at #5496 reported 37 production-referenced exports, 35 exports without static import references, 66 direct SDK invocation sites, two literal dynamic imports (the expected gateway adapter imports), 19 model-ID literals and 18 credential-alias references. The remaining active caller families include analytics/research, planning, thumbnails, scripts, storyboard, end-screen, media transcription, speech and educational timestamp migration now addressed in source but awaiting a new inventory.
- Phase 4 remains partial: the specialist records preserve prompt receipts, traces and model attribution; standalone tag/timestamp tools do not invent ContentBuild or OperationRecord identities. Full ingestion/retry/usage/cost parity across all caller families remains open.
- Phase 5 still requires an authorized live Gemini test key and controlled provider scenarios. Phase 6 remains blocked until all active production callers are migrated, exact zero-bypass evidence exists, and live capability parity is certified.


## Exact-head caller and verification update — 2026-10-30

Run #5506 at commit `0c8dc4788dc91cb7309ee80babd0484d7eecd73d` produced and uploaded the refreshed exact-head inventory artifact. The audit now reports 73 exported symbols, 36 production-referenced exports, 36 exports without static import references, 66 direct SDK invocation sites, two dynamic Gemini imports (the gateway's provider adapter), 19 model-ID literals and 18 credential-alias references. The migrated legacy tag functions, comment-reply functions and educational timestamp function no longer appear as active production references.

On that exact head:
- Gemini governance job passed, including caller audit, inventory generation/upload, and all focused key/gateway/asset strategy/provenance tests (including tag, comment and educational timestamp strategies).
- Production build passed.
- Local smoke passed.
- Brain quality loop passed.
- Conversation handoff contract passed.
- Source governance failed on the existing Studio confirmed-catalog split text input assertion.
- Focused-contracts failed on `PublishTransaction.test.ts` because the test referenced `getPublishTransaction` without importing it.
- Repository typecheck failed on unrelated existing Brain/Studio/test issues. The prior MetadataMaster `generated.output` error is absent after the `generatedAsset.output` correction.
- The missing `getPublishTransaction` test import was added after run #5506 in commit `1da29fb10b1bc5bfb3228bc1baf959d57ab5f665`; this test-only repair still needs a fresh CI run to verify.

Phase 0 now has a reviewed exact-head artifact for the current migration slice, but classification of all 36 remaining production-referenced exports and 36 no-static-reference exports is not complete. Phase 3 remains open; analytics, planning, thumbnails, scripts, storyboards, end-screen, media transcription, speech and other active caller families remain. Phase 4 remains partial; AssetGenerator receipts exist for the migrated standalone flows, but full ContentBuild/OperationRecord ingestion parity is not claimed. Phase 5 still requires authorized live-key certification; Phase 6 remains blocked until zero active bypasses and live capability parity are proven.


## Script Architect provider-boundary closure — 2026-10-30

- The only production caller of `generateScript` is Script Architect, and it already supplies a `runBrainJsonTask` callback backed by BrainRuntime.
- Removed the optional direct Gemini SDK fallback from `generateScript`; the governed task callback is now required and its failures propagate without falling back to a provider-specific direct call.
- Added `scriptGenerationGateway.test.ts` to verify the supplied task receives the prompt/schema, output is normalized, and a BrainRuntime failure is not retried through a direct provider path.
- Added the test to the dedicated Gemini governance CI job.
- This reduces the remaining direct-generation compatibility surface while preserving Script Architect's domain prompt and normalization logic. It does not claim that all other direct SDK calls are UI bypasses; provider ownership and credential validation remain valid SDK boundaries.
- Exact-head CI for this script-boundary change is pending. The previous run #5506 passed Gemini governance and production build but did not include this follow-up.


## Latest expanded caller verification — 2026-10-30

Run #5518 at code head `51d8f3957ab804b9d085ce7fd15c8afdf11ab455`:

- **Gemini governance: PASS.** Exact-head caller audit, JSON inventory generation/upload, and focused Gemini/key/gateway/AssetGenerator/operation tests all passed, including tag, educational timestamp, comment engagement and Script Architect gateway-boundary tests.
- **Production build: PASS.**
- **Local smoke: PASS.**
- **Brain quality loop: PASS.**
- **Conversation handoff contract: PASS.**
- **Source governance: FAIL**, still at the existing Studio confirmed-catalog audit assertion.
- **Focused contracts: FAIL**, now proceeds past the previously missing PublishTransaction test import but fails numerous Studio component/catalog assertions. The PublishTransaction missing import is corrected.
- **Static quality: FAIL** on repository-wide pre-existing Brain/Studio/test typing issues. No new errors from the tag/timestamp/comment/Script Architect changes are reported. The MetadataMaster generated-asset reference error is gone.
- **Full suite: still running** at the time of this plan update; no result is claimed.

The exact-head inventory remains at 73 exports, 36 production-referenced exports, 36 exports without static import references, 65 direct SDK invocation sites, two dynamic Gemini imports, 19 model-ID literals and 18 credential-alias references. The reduction from 66 to 65 direct SDK invocations reflects removal of Script Architect's optional direct provider fallback. `generateScript` remains a production-referenced domain prompt/normalizer but now requires the existing BrainRuntime task callback.

**Phase disposition:** Phase 0 has an exact-head machine inventory and a partial manual classification, not a complete zero-caller review. Phases 1–2 retain their implemented static/mocked foundations but are not live-certified. Phase 3 has five additional caller functions migrated (tag generate/analyze, comment reply, comment video recommendation, educational timestamp questions) plus Script Architect's direct fallback removed; many other production caller families remain. Phase 4 has receipt/provenance support for governed asset flows but not universal ingestion/idempotency/usage parity. Phase 5 cannot be certified without authorized live Gemini credentials. Phase 6 remains blocked until every remaining active production caller is governed and live capability parity is proven.


## Landed prior art — do not duplicate (2026-10-30)
- PR #1109 merged the current validation model correction and creator-safe provider error mapping in `src/context/GeminiKeyContext.tsx`, with `GeminiKeyContext.test.ts`.
- PR #1168 merged streaming authorization/metering parity remediation plus static caller inventory and fixture tests: `scripts/audit/ai-generation-callers.mjs`, `scripts/audit/ai-generation-callers.test.mjs`; commands `audit:ai-generation-callers` and `test:ai-generation-callers`.
- PR #1174 merged provider substitution seam: `BrainModelProvider`, `createBrainModelGateway`, default Gemini adapter and `BrainModelGatewayBoundary.test.ts`. Only Gemini is proven as default production provider; interface-level substitutability is not evidence of another provider implementation.
- PR #1169 merged and already contains the focused plans: `docs/plans/VIEWTUBE_BRAIN_MODEL_GATEWAY_CONVERGENCE_PLAN_2026-10-29.md`, `VIEWTUBE_AI_PROMPT_MIGRATION_AND_QUALITY_GOVERNANCE_PLAN_2026-10-29.md`, and `VIEWTUBE_PROVIDER_CREDENTIAL_SECURITY_AND_BYOK_PLAN_2026-10-29.md`. Treat these as detailed execution references, not parallel authorities.
- Credential security gate: current Gemini key vault path uses browser localStorage aliases. Read the BYOK security plan and obtain an explicit threat-model/product decision before storage migration. Do not log keys or represent localStorage as encrypted.

## Credential and generation-provenance continuation — 2026-12-23

### Browser-local credential connection

- **PR #310 merged** at `44d3d534ce1d8de6106f2ab23c81c045787aadac`.
- `keyVault.ts` remains the single browser-local Gemini credential owner. `getAiClient()` resolves `getVaultKey("gemini")` before legacy aliases or build-time environment fallbacks.
- Settings and the mounted `GeminiKeyContext` subscribe to `GEMINI_KEY_UPDATED_EVENT` and cross-tab `storage` changes. Save and clear therefore refresh the Settings field and Brain credential status without sending key material in the event.
- Brain generation remains `BrainRuntime → BrainModelGateway → Gemini provider adapter`. Governed creator-asset generation remains `AssetGenerator → assetModelRunner → providerAdapters → gemini.ts`. Legacy analytics and creator-generation helpers remain inside the same provider owner and resolve the same vault at request time.
- Browser-local storage remains device/browser scoped. No server-side credential migration is part of this work.

### Generation receipt correction

- **PR #312 — open; exact-head CI pending.** Config-only image/audio requests are now classified from `imageConfig`, `responseModalities: ["AUDIO"]`, and `speechConfig`, rather than relying only on MIME markers in content.
- Successful browser-local BYOK unary generation and fully completed BYOK streams now produce the same bounded, in-memory generation receipt as hosted calls. Receipts carry the actual modality and served model. Failed or cancelled streams do not receive a completion receipt.
- Credit reservation uses the inferred request capability instead of hard-coded text.
- These receipts remain a short-lived diagnostic ring (maximum 50 entries), **not durable evidence or an OperationRecord**. Durable operation identity, prompt/evidence lineage, ToolReceipt, ContentBuild ingestion and learning remain owned by their existing systems. Do not describe this as end-to-end evidence parity.

### Remaining integration gates

- Phase 3 remains **IN PROGRESS**: analytics/research, planning, thumbnail/image/video, storyboard, end-screen, media transcription, speech and other active caller families still require exact-head reachability classification and migration to the approved Brain gateway or specialist Creator Operations boundary. Do not route specialist asset generation through generic Brain JSON calls.
- Phase 4 remains **PARTIAL**: receipt propagation, retry/idempotency, GenerationRecord identity and downstream ContentBuild/OperationRecord ingestion are not uniform across all caller families.
- Phase 5 remains **NOT CERTIFIED**: no live-key validation or live provider generation matrix was executed by this work.
- Phase 6 remains **BLOCKED**: do not retire compatibility/provider paths until exhaustive zero-caller proof, capability parity and live certification are recorded.

### Exact-head verification notes

- PR #310's Gemini governance, production build, local smoke, Brain quality loop, conversation handoff and calendar checks passed. Static quality, source governance and focused contracts failed; the full suite was still running at the last check. The PR was merged by GitHub despite those failures, so merge status must not be treated as all-gates-green evidence.
- PR #312's exact-head checks must be read from the current PR head before merge; earlier failures included one stale served-model assertion and existing typecheck/Studio Controls contract failures. Do not infer green status from an earlier commit.


### Runtime reliability follow-up — 2026-12-23

- The shared `RequestQueue` no longer automatically retries HTTP 429, quota, or rate-limit errors. This prevents the previous Gemini queue policy (up to four retries) from multiplying requests after the provider has throttled the project. Bounded retries remain for transient 5xx responses.
- YouTube video inventory requests are coalesced while one inventory request is in flight, preventing concurrent Studio surfaces from duplicating the same cold-load request.
- YouTube video-detail pages and per-video playlist-membership lookups now use bounded concurrency (three detail batches; five membership lookups) instead of serial loops.
- Regression coverage was added for terminal 429 handling, bounded transient retry, concurrent inventory coalescing, and the bounded async worker helper.
- A heartbeat warning reporting a 2.39-second main-thread gap does not identify the blocking function. Do not claim that stall is fixed without a Safari/WebKit performance trace or equivalent task attribution.
- Model discovery was successful in the supplied log. The log's ten-fetch milestone is total browser fetch volume, not evidence of ten model-list requests; do not claim duplicate model discovery without per-request attribution.
