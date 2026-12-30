# Gemini Model and Call-Site Inventory

**Status:** Reconciled source inventory; exact-commit v2 report generated; manual classification in progress  
**Audit date:** 2026-10-30  
**Baseline:** `master/consolidated-feature-integration` · **Implementation branch:** `feat/p1-gemini-governance-reconciliation-2026-10-29`

This file tracks duplicate Gemini policy sources before consolidation. Do not treat the list of hotspots as proof that no other provider call sites exist.

## Inventory

| Concern | File | Current behavior | Planned owner after consolidation |
| --- | --- | --- | --- |
| UI model options | `src/config/aiConfig.ts` | Compatibility projection of `GEMINI_MODEL_REGISTRY`; default remains `gemini-3.1-flash-lite`. | Canonical registry exports |
| Capability routing | `src/services/brain/modelRouting.ts` | Compatibility facade over `resolveGeminiModel`; modality-required substitutions are explicit and known-compatible user model choices are honored. | Canonical resolver; preserve substitution reporting |
| Client/provider calls | `src/services/gemini.ts` | Owns SDK construction, key resolution, request/metering boundary, registry-based canonicalization and active-model resolution; legacy compatibility map/fallback sequence remains. | Canonical provider facade; fallback map needs capability-aware retirement |
| Key validation | `src/context/GeminiKeyContext.tsx` | Dynamically imports the SDK, consumes `models.list()` and saves through the shared key vault. It does not require one guessed generation model to succeed; invalid-key errors are rejected while catalog/permission/transient failures are reported as saved-but-unverified. | Credential adapter; availability diagnostics remain separate from key persistence |
| Metering | `src/services/billingEntitlement.ts` | Reads model rates from the canonical registry and treats models without a registered rate as unknown instead of applying a blanket Flash rate. Existing rates are legacy estimates and explicitly unverified. | Registry-linked pricing metadata; verified pricing still requires provider pricing review |
| Provider architecture guard | `src/services/brain/__tests__/brainProviderArchitectureGuard.test.ts` | Explicit provider-owner/credential-validation allowlist only; Brain Core, CollabEngine and VideoCommentOperatorWidget no longer appear as direct-provider exceptions. UI guard expects zero direct provider calls. | Keep provider SDK construction in provider owner and credential validation only |
| Custom-key tests | `src/services/__tests__/geminiCustomKeyAccess.test.ts` | Tests custom-key access using a mocked SDK | Keep and extend as facade integration coverage |
| Brain core consumer | `src/services/brain/Core.ts` | **Migrated on the current reconciliation branch** to `defaultBrainModelGateway.generateJsonObject`; Gemini is dynamically loaded by the gateway adapter. | Keep Brain Core provider-neutral; protect with `CoreGateway.contract.test.ts` |
| Collaboration consumer | `src/services/CollabEngine.ts` | **Migrated on reconciliation branch** to `defaultBrainModelGateway.generateJsonObject`; Google Search grounding is passed through the gateway/provider adapter; invalid/empty peer results fail closed rather than returning mock creators. | Keep search grounding and schema validation covered by gateway tests |
| Comment operator consumer | `src/views/dashboard/widgets/VideoCommentOperatorWidget.tsx` | **Migrated on reconciliation branch** to `generatePinnedCommentDraft` in the governed `creatorAssets` / `AssetGenerator` path. The strategy records prompt/model receipt, trace, operation/workflow identity, grounding and review findings. | Preserve creator review before posting; no generation call in the widget |
| Video Publisher SEO package | `src/views/SeoGenerator.tsx`, `src/views/MetadataMaster.tsx`, `src/views/VideoPublisher.tsx` | `generateVideoPublisherSeoPackage` → dedicated `videoPublisherSeoStrategy` → AssetGenerator / Gemini runner. Preserves the complete `SeoResult` contract, package scope, Search grounding, prompt receipt and trace. The shared service boundary blocks failed and `needs_review` output before any caller can promote it. | Keep package schema compatibility and package receipt/traceability covered by PR1 tests |
| Publisher and Uploader field metadata | `src/views/VideoPublisher.tsx`, `src/views/dashboard/widgets/VideoUploaderWidget.tsx` | `generateVideoPublisherSeoField` → field-specific title/description/tags schema, prompt and rubric → AssetGenerator. Field scope and operation type are recorded; field actions do not generate a complete SEO package. | Preserve manual working values and test exact-field request scope |
| Governed tag suggestions | `src/views/VideoPublisher.tsx`, `src/views/dashboard/widgets/VideoUploaderWidget.tsx`, `src/views/VideoManager.tsx` | `generateGovernedTagSuggestions` → specialist tag strategy → AssetGenerator with field scope and the shared review-eligibility gate. | Keep suggestions diagnostic when review is required; never promote blocked output |
| SDK dependency | `package.json` + `package-lock.json` | Declared range `^1.46.0`; lockfile resolves exactly `1.46.0` | Dependency policy + lockfile evidence |

## Drift to resolve

1. Default model differs between the UI registry and runtime preference fallback.
2. Capability routing can override user preference while runtime alias/fallback logic can perform additional substitutions.
3. Legacy model IDs remain in compatibility candidates without a recorded lifecycle/verification date.
4. Validation's model selection is independent from runtime resolution.
5. Metering has its own model list and an implicit default rate for unknown models.
6. Browser key storage and frontend env fallback make the production credential boundary unclear.
7. The repository has an architecture guard; migrations must update its allowlist intentionally and keep the guard effective.

## Required exhaustive scan

Run on a clean checkout of the exact base commit before implementation. These are suggested commands; adjust glob exclusions to the repository's current tooling.

```sh
rg -n --hidden --glob '!node_modules/**' --glob '!dist/**' \
  'new GoogleGenAI|@google/genai|models\.generateContent(Stream)?|models\.embedContent|gemini-[0-9]' .
rg -n --hidden --glob '!node_modules/**' --glob '!dist/**' \
  'VITE_(GEMINI|GOOGLE)_API_KEY|vt_gemini_api_key|vt_ai_model|gemini_api_key|google_api_key|yt_api_key' .
rg -n --hidden --glob '!node_modules/**' --glob '!dist/**' \
  'GEMINI_MODEL_RATES|costMultiplier|estimateMeterQuote|applyMeterChargeEvent|getActiveModel|resolveModelForCapability' src server api scripts
```

For every hit, classify as:
- production runtime;
- tests/mocks;
- build/dev tooling;
- documentation/reference;
- quarantined/legacy;
- intentional direct-provider exception.

Record path, exported entry point, capability, key source, model source, settings source, retry/fallback behavior, metering path, and test coverage. Do not migrate quarantined/reference files as active runtime code without proving they are reachable.

## Phase 1 design decisions

- SDK package and API version are separate policies.
- Lockfile, not semver range text alone, determines the resolved SDK version in a reproducible build.
- Static registry metadata must not be mistaken for per-key availability.
- Capability routing and user preference should produce one explicit resolution with a visible substitution reason.
- Pricing must use the actual served model; unknown rates must be explicit rather than silently mapped to another model.
- Validation must use the same resolver and operation requirements as generation.
- Fallbacks must be bounded, capability-compatible, and forbidden for authentication/authorization/quota errors.
- Production secrets belong in server-managed secret storage. Browser BYOK must be an explicit product/security decision.
- Keep telemetry privacy-safe and avoid logging keys, raw provider payloads, or prompts by default.

## Evidence status

Verified by reading the current target-branch source and lockfile:
- the six source files listed in the inventory;
- the declared `@google/genai` package range in `package.json` and lockfile-resolved version `1.46.0`;
- the presence of a provider architecture guard and custom-key access tests.

Not yet verified:
- exhaustive target-SHA repository-wide call-site/model ID list;
- the API version actually used by all runtime entry points;
- live availability of listed model IDs;
- real-key generation success;
- local typecheck/test/build results;
- current production Render behavior.

Do not mark these items complete until they have supporting output.


## Reconciliation snapshot — 2026-10-28

The governance implementation branch is based on the current target branch, not the older feature branch ancestry. The prior feature branch diverged from the target (10 commits ahead / 25 behind at reconciliation), so only the relevant registry, UI projection, routing facade, metering changes, and tests were ported. The prior branch's credential-validation version was intentionally not copied because the target already contains the later shared-key-vault implementation.

### Runtime changes staged on the reconciliation branch

- `src/services/geminiModelGovernance.ts` owns the static model metadata, aliases, capability routing, failure classification, and typed generation-profile resolver.
- `src/config/aiConfig.ts` derives selector options from the registry instead of maintaining another model list.
- `src/services/brain/modelRouting.ts` is a compatibility facade over the shared resolver.
- `src/services/gemini.ts` uses the registry to canonicalize provider model IDs and routes `getActiveModel` through the resolver. Existing provider fallback candidates remain for compatibility and still require a separate, capability-aware cleanup.
- `src/services/billingEntitlement.ts` obtains rates from registry metadata and does not silently price an unregistered model as Flash. Registry pricing remains explicitly unverified.
- `src/components/ui/AIModelSelector.tsx` shows the model actually resolved for text capability and explains a substitution when one occurs.
- `src/services/__tests__/geminiModelGovernance.test.ts` covers alias normalization, preference/capability resolution, unknown models, failure fallback policy, generation-setting precedence, and invalid setting rejection.

### Phase status and evidence boundary

- **Phase 0 — inventory:** key active hotspots and known direct-call consumers are listed. A complete repository-wide inventory is **not yet proven**; GitHub indexed search has returned an older commit, so its results are discovery hints, not target-SHA evidence. A clean checkout/search at the exact PR base and classification of every hit are still required.
- **Phase 1 — policy:** SDK package, API version, model ID, lifecycle, capability, availability, pricing, and credential boundary are documented as separate concepts. The package lock currently resolves `@google/genai` to `1.46.0`; this is not proof of live API compatibility.
- **Phase 2 — registry/resolver:** UI catalog, Brain routing, and provider active-model selection now use the shared registry/resolver. The provider compatibility fallback map is still a separate legacy policy surface and must be removed only after capability-aware integration tests cover existing consumers.
- **Phase 3 — profiles/diagnostics:** typed generation settings resolve in platform → capability → user → task order and validate ranges/capability compatibility. The model selector exposes the resolved text model and substitution reason. Existing provider call sites still supply their own operation-specific `config` values; migrating every one to the profile API is not claimed complete until call-site inventory and regression coverage are run.

### Required final verification

Run on a clean checkout of the exact PR head/base:
```sh
npm ci
npx vitest run src/services/__tests__/geminiModelGovernance.test.ts src/context/GeminiKeyContext.test.ts src/services/__tests__/geminiCustomKeyAccess.test.ts
npx tsc --noEmit
npm run build
```
Also run the repository's provider architecture guard and full test suite. No test, typecheck, build, real-key probe, or production deployment result is claimed by this source-edit pass.


## Phase 4 provider boundary update — 2026-10-29

The shared `getAiClient()` wrapper is now the point where request capability, effective generation profile, provider fallback, and served-model attribution converge.

- Both `generateContent` and `generateContentStream` pass through the same bounded fallback executor.
- Capability inference recognizes explicit thinking config and image/video/audio MIME markers; text is the conservative default.
- The capability resolver runs before entitlement preflight so the preflight quote uses the selected capability-compatible model.
- The response's actual served model is tracked even when the SDK omits `modelVersion`, then used for post-response metering.
- Only generation-profile keys are extracted from task config; provider tools, response schema, system instruction, and other SDK options are preserved as task configuration.
- Fallback telemetry contains model IDs, operation, reason, attempt, and timestamp only. It does not include prompts, API keys, account identifiers, or raw provider errors.

Phase 4 does not claim every caller explicitly annotates capability. Requests with nonstandard media payload structures remain a migration target for an explicit capability parameter. The legacy candidate map is retained until live compatibility and modality-preserving candidate evidence is available.


## 2026-10-29 reconciliation update

- PR #1131, #1134, #1168, #1174, #1176 and #1178 are merged and form the preserved baseline.
- `src/services/brain/Core.ts` is migrated on `feat/p1-gemini-governance-reconciliation-2026-10-29` to the existing provider-neutral BrainModelGateway. This is one caller migration, not proof that all creator generation is governed.
- Remaining explicit direct-call migration targets include `src/services/CollabEngine.ts` and `src/views/dashboard/widgets/VideoCommentOperatorWidget.tsx`. The widget must migrate through its approved Creator Operations boundary rather than bypassing specialist operation policy.
- The exhaustive exact-head scan, operation/prompt provenance certification, live-key runtime matrix, and zero-caller proof remain open. No test, typecheck, build, or live-provider result is claimed by this source-edit pass.


## Reconciliation — 2026-10-30

### Caller migrations on the reconciliation branch

- `src/services/brain/Core.ts`: reflection moved to the existing provider-neutral BrainModelGateway.
- `src/services/CollabEngine.ts`: peer research moved to the BrainModelGateway; Google Search grounding is retained as a typed gateway input and forwarded by the Gemini adapter. Empty/invalid results fail rather than fabricating a mock creator.
- `src/views/dashboard/widgets/VideoCommentOperatorWidget.tsx`: direct SDK use removed. Pinned comment drafting now calls `generatePinnedCommentDraft`, which uses the existing `creatorAssets` / `AssetGenerator` specialist path, an explicit `comment_reply` strategy, channel/video context, prompt version, trace and model receipt. Posting remains a separate user-triggered action.

### Credential validation

`src/context/geminiKeyValidation.ts` now classifies invalid credentials, permission denial, rate limiting, provider outage and generic verification failure separately. The key context preserves the existing rule: only explicit credential rejection prevents saving; degraded model discovery does not block BYOK entry. Diagnostics contain sanitized classifications, never the key or raw error text.
- `src/context/GeminiKeyContext.runtime.test.tsx` exercises successful model discovery, explicit invalid-key rejection, and saved-but-unverified permission/rate-limit/provider-outage cases against a mocked SDK; this is application runtime coverage, not live Google API certification.

### Provenance propagation

- Governed AssetGenerator records include operation/workflow IDs, trace ID, prompt family/version, schema version, evidence refs, repair count and requested/served model.
- `recordToolReceipt` accepts and carries the prompt receipt into ContentBuild output event metadata.
- `operationRecordFromToolReceipt` retains the prompt receipt in its metadata projection.
- ConceptSceneStudio now passes the generated asset's prompt receipt into its ToolReceipt.
- VideoPublisher SEO now uses the governed `videoPublisherSeoStrategy`; its AssetGenerator prompt receipt and trace are passed into ToolReceipt and OperationRecord metadata. Other SEO entry points were subsequently migrated to this same specialist strategy.

### CI evidence

Run #5408 (before the latest nullable receipt typing correction) was not a Gemini certification run: the source-governance job stopped at the unrelated Studio split-text-input catalog assertion, and therefore did not produce the caller artifact. Repository-wide typecheck also reported multiple unrelated Brain/Studio/test typing failures plus one GenerationWorkflow nullable-idempotency error from this branch; the branch-specific error was corrected afterward. The focused-contracts job reported an unrelated `PublishTransaction.test.ts` undefined `getPublishTransaction` failure (309 passed, 1 failed). Brain quality loop and conversation handoff jobs passed; full suite was cancelled.

A separate `gemini-governance` job now runs the exact PR head independently of those unrelated jobs. It runs the expanded static audit (named/namespace export references, direct SDK construction and generation/streaming/embedding calls, literal dynamic Gemini imports, model-ID literals, credential aliases, provider allowlist and pricing/metering/fallback source files), focused key/gateway/creator-asset/provenance/architecture tests, and uploads the JSON inventory. The latest run has not yet completed; do not treat the artifact or tests as passed until the job reports success.


The release-gates workflow now runs `test:ai-generation-callers`, generates `audit:ai-generation-callers` from the checked-out commit, and uploads the JSON inventory as an artifact. This is an exact-commit static scan of exports from `src/services/gemini.ts`; it is not by itself proof of runtime reachability or a complete scan of every direct SDK invocation. Review the artifact and architecture guard together before declaring Phase 0 complete.

### Remaining evidence boundary

No real Gemini API key was used. No live provider availability, quota, unsupported-model, outage, or successful generation result is claimed. Legacy provider compatibility candidates remain until live capability parity and zero-caller proof are recorded.

## Exact-head automated caller inventory — run #5435

The generated `gemini-caller-inventory` artifact reports:

- 73 exported symbols in `src/services/gemini.ts`.
- 42 exports with production import-and-reference matches; these include non-generation helpers such as configuration, key checks and model selection, so this count is not 43 independent model operations.
- 30 exports with no static import reference; do not delete them without dynamic/re-export/reachability review.
- 66 direct SDK invocation sites, concentrated in `src/services/gemini.ts` plus the explicit SDK model-list validation in `GeminiKeyContext`.
- The run #5469 exact-head audit reports two literal dynamic Gemini imports, both expected gateway adapter imports in `BrainModelGateway`; the AskMeWidget and TitleRewriterWidget UI imports have been removed.
- 20 model-ID literals and 18 credential-alias references requiring classification.

Active production callers identified by the artifact include ActionableTactics, Channelytics, ResearchLab, Projects, VideoManager, MediaAnalyzer, AlgorithmArchitect, IntelligenceHub, DailyAdviceWidget, dashboard VideoManager/VideoUploader/AIJournal/CollabMatchmaker widgets, EndScreenTool, PreLaunchPriming, HookGenerator, creator-engagement comment response, script architect, project/studio storyboard flows, tag/thumbnail tools, VideoAutopsy and several provider-level Brain orchestration paths. The full per-export path/line list is retained in the workflow artifact rather than duplicated here.

The latest reviewed artifact is from run #5469 at commit `dc36b8961084b303ec8ce9e3c6ea16fd1db423bd`. It remains a static reachability lead, not runtime proof or zero-caller certification.

## Post-run #5442 caller migrations — 2026-10-30

Run #5442 at `7c56011318b04029008cbe98c3b16f29650106a9` passed the dedicated Gemini governance job (audit, inventory artifact, 15 focused files / 70 tests) and production build. The exact artifact at that SHA still reported four literal dynamic imports; subsequent code edits removed the two UI imports:

- `AskMeWidget` now calls `defaultBrainModelGateway.generateJsonObject` with an answer schema.
- `TitleRewriterWidget` now calls `defaultBrainModelGateway.generateJsonObject` with a title/score schema and validates the response.

The following `generateSeoData` callers from that inventory were also migrated after the audited SHA to `generateVideoPublisherSeoPackage` and `videoPublisherSeoStrategy`:

- `src/views/SeoGenerator.tsx`
- `src/views/MetadataMaster.tsx`
- `src/views/dashboard/widgets/VideoUploaderWidget.tsx`

Together with the earlier VideoPublisher migration, these remove the known active `generateSeoData` UI callers from the audited inventory. This is a source inspection result, not yet a fresh audit artifact.

Remaining production call-site families from the run #5442 inventory include analytics/research, project planning, tags, thumbnails, scripts, storyboards, comments, end-screen and social/community operations. Their presence is not proof that every one should use the same pathway: Brain reasoning should use BrainModelGateway; creator assets should use AssetGenerator specialist strategies; media modalities need their existing capability-specific provider path. Each family still needs explicit migration and regression coverage.

Phase 4 remains partial: standalone SeoGenerator and VideoUploader create governed AssetGenerator records and prompt receipts, but exact ContentBuild event/OperationRecord ingestion and retry/cost parity are not yet proven for those flows. No live Gemini key has been used. Do not remove the compatibility map or legacy exports until a fresh exact-head inventory, runtime caller proof and live capability parity support zero-bypass retirement.


## Exact-head audit refresh — run #5469

- 73 exports; 42 production-referenced exports; 30 with no static import reference; 66 direct SDK invocation sites; 2 literal dynamic imports; 19 model-ID literals; 18 credential-alias references.
- Both dynamic imports are the approved provider adapter in `BrainModelGateway`; no UI component dynamically imports `gemini.ts`.
- The 42 production-referenced exports include non-generation helpers. Remaining production caller families include analytics/research, planning, tags, thumbnails, scripts, storyboards, comments, end-screen, journal/community and media analysis.
- The audit and artifact upload passed on the exact head. The focused Gemini suite failed three retry-idempotency tests due to reusing the input event key for the output event; a separate `generation-output:v1:` event key namespace has been committed and awaits run #5470.
- Do not retire provider compatibility paths until all remaining callers are classified/migrated and live capability parity is proven.


## Tag-generation caller migration — 2026-10-30

The new follow-up branch `feat/p1-gemini-tag-governance-2026-10-30` moves the known production callers of legacy `generateTagSuggestions` and `analyzeExistingTags` to `generateGovernedTagSuggestions`:

- `src/views/VideoManager.tsx`: tag generation and analysis.
- `src/views/dashboard/widgets/TagGeneratorWidget.tsx`: governed tag generation; fabricated hard-coded fallback suggestions removed.
- `src/views/dashboard/widgets/VideoUploaderWidget.tsx`: governed tag generation.

The shared `tagSuggestionsStrategy` validates the structured output and labels market volume, competition and potential rank as estimates, not live YouTube measurements. A zero potential-rank value means unknown. The dedicated Gemini CI job includes its strategy contract test.

This is a source migration awaiting exact-head CI and a refreshed caller-inventory artifact. The older run #5442 inventory is not evidence for the new branch head. Standalone tag generation persists an AssetGenerator record and prompt receipt; ContentBuild/OperationRecord ingestion is not claimed when the caller supplies no canonical ContentBuild identity. Other active production caller families remain.


## Comment engagement caller migration — 2026-10-30

The creator comment responder no longer imports `generatePerfectReply` or `recommendVideoForComment` from the legacy Gemini module. It calls `draftCommentReply` and `recommendVideoForComment` in `src/services/brain/commentEngagement.ts`, both backed by the existing `BrainModelGateway.generateJsonObject` contract.

- Reply generation is a draft-only operation; posting still occurs through the existing explicit user action.
- Suggested video IDs are validated against the supplied creator-owned video list; unknown IDs cannot be emitted as recommendations.
- Gateway contract tests are included in the dedicated Gemini CI job.
- Exact-head verification is pending. The tag strategy test was corrected after run #5485 exposed an expectation mismatch (the test expected a failure for rank zero even though zero is intentionally the unknown sentinel). A fresh run must verify both migrations.


## Timestamp and comment/tag migration audit — 2026-10-30

The exact-head inventory at run #5496 / commit `69a09e5f1a0373fe94f3e027f49f02f363c122cb` reports:

- 73 exported symbols in `gemini.ts`.
- 37 production import-and-reference matches (not all are generation functions).
- 35 exports without a static import reference; dynamic/re-export reachability still requires review before removal.
- 66 direct SDK invocation sites concentrated in the provider owner and credential validation boundary.
- Two literal dynamic imports, the expected BrainModelGateway provider adapter imports.
- 19 model-ID literals and 18 credential-alias references.

The same exact-head scan no longer lists the legacy tag functions `generateTagSuggestions` / `analyzeExistingTags` or comment functions `generatePerfectReply` / `recommendVideoForComment` as production callers. Those surfaces now use the existing AssetGenerator specialist path or BrainModelGateway.

The next source slice moves `generateEducationalTimestampQuestions` callers in VideoUploaderWidget and VideoManagerWidget to `educationalTimestampStrategy` through Creator Assets. This slice is after run #5496 and needs a new exact-head artifact before counts are refreshed. Suggested timecodes are explicitly planning markers, not verified video timestamps.

Remaining active production caller families still include analytics/research, planning, thumbnails, scripts, storyboards, end-screen, media transcription, speech and other creator surfaces. Provider SDK calls remain in the provider owner and GeminiKeyContext validation boundary; the static count of 66 is not 66 UI bypasses.


## Exact-head inventory refresh — 2026-10-30

Run #5506 / commit `0c8dc4788dc91cb7309ee80babd0484d7eecd73d` generated and uploaded the exact-head JSON inventory. Counts at that head:

- 73 exported symbols in `gemini.ts`.
- 36 production-referenced exports.
- 36 exports without a static import reference; inspect dynamic/re-export reachability before removal.
- 66 direct SDK invocation sites, which remain concentrated in the provider owner and credential-validation boundary rather than representing 66 UI bypasses.
- Two literal dynamic Gemini imports, the expected provider adapter imports behind BrainModelGateway.
- 19 model-ID literals and 18 credential-alias references.

The following legacy production caller exports are no longer referenced by production UI after the current migration slice: `generateTagSuggestions`, `analyzeExistingTags`, `generatePerfectReply`, `recommendVideoForComment`, and `generateEducationalTimestampQuestions`. Their callers now use the governed AssetGenerator specialist strategies or BrainModelGateway.

Run #5506 passed the Gemini governance job, production build, local smoke, Brain quality loop and conversation-handoff contract. It still reported independent failures in repository typecheck, Studio confirmed-catalog audit and the focused PublishTransaction test. The missing test import was fixed after that exact-head run; do not treat the repair as verified until CI reruns.

This inventory is a snapshot, not zero-caller proof. Analytics, planning, thumbnail/image/video generation, script, storyboard, end-screen, media analysis/transcription, speech and other active production references still require owner/boundary classification and migration before compatibility retirement.


## Script Architect boundary update — 2026-10-30

`generateScript` remains a production-referenced export because Script Architect owns a domain-specific prompt and normalization contract. Its only production caller supplies the existing `runBrainJsonTask` callback through BrainRuntime. The optional direct `getAiClient().models.generateContent` fallback has now been removed; the callback is required and failures propagate through the governed path. A focused gateway-boundary test was added to the Gemini governance CI job.

The current exact-head inventory counts above predate this change. A new artifact is required to refresh the direct SDK invocation count and confirm the caller audit on the new head. Do not interpret the prior count as current after this commit.


## Latest exact-head inventory — 2026-10-30

Run #5518 at `51d8f3957ab804b9d085ce7fd15c8afdf11ab455` regenerated and uploaded the exact-commit inventory. It reports 73 exports, 36 production-referenced exports, 36 exports without static import references, 65 direct SDK invocation sites, two dynamic Gemini imports, 19 model-ID literals and 18 credential-alias references.

The production caller references for legacy tag generation/analysis, comment reply generation/recommendation and educational timestamp questions are absent. Script Architect still imports the `generateScript` prompt/normalization function, but its direct provider fallback has been removed; the function now requires the BrainRuntime task callback. The direct SDK invocation count decreased from 66 to 65.

The exact-head Gemini governance job and production build passed, as did local smoke, Brain quality loop and conversation handoff. Repository-wide typecheck and Studio source/catalog gates still fail on separate pre-existing issues; the full suite was still running at documentation time.

The remaining production references are not automatically provider bypasses: some are provider-owner exports, compatibility utilities, domain prompt builders, tests or functions still awaiting caller-owner classification. Keep the compatibility map until every active caller is classified, migrated or proven unreachable and live parity is certified.
