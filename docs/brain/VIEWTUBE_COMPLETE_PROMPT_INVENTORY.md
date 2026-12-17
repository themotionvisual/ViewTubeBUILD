# ViewTube Complete Prompt Inventory

**Status:** Initial source inventory; not yet certified exhaustive  
**Inventory date:** 2026-12-17  
**Baseline:** `fix/studio-controls-regression-recovery-2026-10-31` at `7a5c1846a1ebcfc2e2e38b336f1fd5b4438e66d3`  
**Purpose:** Establish one discoverable index of prompt-bearing sources, prompt registries, planned prompt libraries, and the work required to produce a verified, runtime-complete prompt catalogue.

## Executive finding

ViewTube already has several prompt authorities and libraries, but no single verified document currently contains every prompt actually used by the application.

The existing machine-readable registry at `docs/specifications/prompt-registry.json` is useful but is not exhaustive. Its current top-level inventory counts are:

| Registry section | Records | What the count means |
|---|---:|---|
| `legacyPromptConstants` | 49 | Constants, aliases, and markers from the legacy prompt module; not 49 unique prompt bodies |
| `legacyGeminiExports` | 49 | Legacy Gemini exports/functions; not necessarily unique prompt bodies |
| `oracleTemplates` | 7 | Oracle prompt templates |
| `brainTaskProfiles` | 14 | Task profiles, not necessarily standalone prompt text |
| `governedAssetStrategies` | 2 | Strategies currently represented in this registry |
| `requiredFutureFields` | 14 | Governance/schema requirements, not prompt records |

The registry's `sources` list names six files, while the source tree contains additional prompt-bearing modules and seven asset strategy implementations. In particular, the asset strategy directory contains `communityPost.ts`, `commentReply.ts`, `educationalTimestamps.ts`, `conceptScene.ts`, `thumbnailAnalysis.ts`, `tagSuggestions.ts`, and `videoPublisherSeo.ts`; only two are represented in the current `governedAssetStrategies` array. This is a known inventory discrepancy, not proof that every strategy is production-reachable.

## Existing prompt authorities and libraries

| File | Role | Inventory treatment |
|---|---|---|
| `docs/specifications/PROMPTS.md` | Current prompt architecture specification and intended authority | Keep as architecture/governance authority; do not turn it into a giant prompt dump |
| `docs/specifications/prompt-registry.json` | Machine-readable registry (v3, generated 2026-10-15) | Reconcile against source code and update only after source/caller validation |
| `docs/brain/VIEWTUBE_PROMPT_SYSTEM_AUTHORITY_2026-09-24.md` | Earlier prompt system authority | Historical/transition reference; check supersession claims before retiring |
| `docs/brain/VIEWTUBE_PROMPT_REGISTRY_2026-09-24.json` | Earlier registry (v1) | Historical registry; compare for migration history, not current truth |
| `docs/brain/VIEWTUBE_PROMPT_IMPROVEMENT_PROGRAM_2026-09-24.md` | Prompt improvement and migration programme | Governance/planning source |
| `docs/product/VIEWTUBE_GENERATION_SYSTEMS_DEFAULT_PROMPTS.md` | Default prompt descriptions and examples | Product prompt reference; contains proposed/default material and must not be treated wholesale as live runtime inventory |
| `docs/product/studio-hub/03_STUDIO_HUB_INTELLIGENCE_AI_BRAIN_PROMPTS.md` | Studio Hub tool prompt designs | Planned/product prompt library; validate runtime implementation separately |
| `docs/product/studio-hub/METADATA_GENERATION_PROMPT_SYSTEM_2026-10-06.md` | Metadata prompt-system design | Design reference; validate runtime implementation separately |
| `docs/plans/studio-hub-tool-prompts/README.md` and `01`–`13` | Thirteen Studio Hub tool prompt specifications | Planned/tool prompt collection; do not count as live prompts without caller evidence |
| `docs/09_AGENT_PROMPTS.md` | Agent prompt reference | Operational/agent prompt source; inspect and classify separately |
| `docs/governance/SOVEREIGN_AI_AGENT_PROMPT.md` | Agent governance prompt | Operational governance prompt; distinguish from creator-facing generation prompts |
| `docs/recovery/VIEWTUBE_CONVERSATION_AGENT_ACTIVATION_PROMPT.md` and `VIEWTUBE_MULTI_CONVERSATION_RECOVERY_PROMPT_2026-10-04.md` | Recovery/activation prompts | Operational recovery prompts, not application runtime prompt families |
| `docs/ui/studio-work/AGENT_PROMPT.md` | Studio Work agent prompt | Operational/UI workflow prompt; validate whether consumed at runtime |

## Runtime source inventory

The following files are confirmed prompt-related source locations from the repository tree and targeted code inspection. Presence in this list means a prompt, prompt profile, instruction, or prompt-construction responsibility exists; it does not by itself prove production reachability.

### Legacy and explicit prompt sources

- `src/services/prompts.ts` — legacy prompt constants and aliases.
- `src/services/gemini.ts` — legacy Gemini generation exports and prompt construction/call paths.
- `src/services/oracle/prompts.ts` — Oracle prompt templates.
- `src/services/brain/BrainTaskProfileRegistry.ts` — Brain task profiles.
- `src/services/brain/Core.ts` — core Brain instruction/prompt.
- `src/services/brain/BrainContextBroker.ts` — task/context assembly and instructions.
- `src/services/brain/runtime/BrainJsonTask.ts` — structured JSON task instructions.
- `src/services/brain/commentEngagement.ts` — comment engagement/reply instructions.
- `src/services/brain/projectStrategyGeneration.ts` — project strategy generation prompt path.
- `src/services/brain/projectStrategyPrompt.ts` — project strategy prompt definitions/builders.
- `src/services/brain/BrainOrchestrator.ts` — orchestration and prompt handoff/version handling.
- `src/services/brain/BrainPromptGovernance.ts` — prompt governance and policy.
- `src/services/brain/OnboardingBootstrap.ts` — onboarding/bootstrap prompt-related behavior.
- `src/services/brain/Utils.ts` — prompt/context annotation utilities.

### Asset strategy implementations

All seven files must be reconciled with the registry and caller graph:

1. `src/services/brain/assetStrategies/communityPost.ts`
2. `src/services/brain/assetStrategies/commentReply.ts`
3. `src/services/brain/assetStrategies/educationalTimestamps.ts`
4. `src/services/brain/assetStrategies/conceptScene.ts`
5. `src/services/brain/assetStrategies/thumbnailAnalysis.ts`
6. `src/services/brain/assetStrategies/tagSuggestions.ts`
7. `src/services/brain/assetStrategies/videoPublisherSeo.ts`

### Other prompt-bearing product/service modules identified

- `src/services/projectPlanningIntelligence.ts`
- `src/services/channelPlanningIntelligence.ts`
- `src/services/CollabEngine.ts`
- `src/services/assistantIntelligenceSystem.ts`
- `src/features/video-director/autoFill.ts`
- `src/views/dashboard/widgets/AskMeWidget.tsx`
- `src/views/dashboard/widgets/TitleRewriterWidget.tsx`
- `src/views/ActionableTactics.tsx` — references a system instruction ID (`viral-growth`).
- `src/services/ai/providerAdapters.ts` — instruction forwarding/provider adapter; classify as transport unless a local instruction body is defined.
- `src/services/brain/assetModelRunner.ts` — instruction forwarding/model runner; classify as execution plumbing unless a local instruction body is defined.
- `src/features/script-architect/scriptBrainRuntime.ts` — runtime wrapper; trace upstream prompt source rather than double-counting the wrapper.

### Prompt registry, compiler, and UI surfaces

- `src/services/ai/promptRegistry.ts` — runtime prompt registry.
- `src/features/video-director/promptCompiler.ts` — prompt compilation.
- `src/components/brain/BrainPromptLibrary.tsx` — prompt library UI.
- `src/components/brain/BrainPromptPolicyPanel.tsx` — policy UI.
- `src/features/capabilities/prompt-library-handoff/` — prompt-library handoff capability.
- `governance/ai-systems/schemas/prompt-reference.schema.json` — prompt reference schema.
- `scripts/audit/prompt-registry-governance.test.mjs` — registry governance test.

These registry/compiler/UI/schema files are important system components but should not be counted as prompt bodies.

## Prompt categories to inventory separately

A single undifferentiated list would inflate counts and obscure ownership. The complete catalogue should distinguish:

1. **Runtime prompt bodies** — literal or constructed instruction text sent to a model.
2. **Prompt fragments** — reusable system/developer/task instruction fragments composed into a final request.
3. **Prompt templates** — parameterized templates with declared inputs.
4. **Task profiles** — task metadata and defaults that may select/build prompts.
5. **Asset strategies** — typed task implementations that assemble prompts and validate outputs.
6. **Operational agent prompts** — repository, coding, recovery, or workflow instructions not necessarily used by the application.
7. **Planned prompt specifications** — documented concepts not yet confirmed in runtime code.
8. **Prompt infrastructure** — registries, compilers, context resolvers, adapters, validators, and UI; track these as infrastructure, not prompt records.

## Required record schema for the verified catalogue

Every prompt or prompt fragment should eventually have a stable record with:

- `promptId` — stable unique identifier.
- `displayName` — human-readable task name.
- `category` and `family` — e.g. analytics, strategy, packaging, content, community, publishing, research, operational.
- `recordType` — body, fragment, template, profile, strategy, or operational.
- `sourcePath` and `sourceSymbol` — exact source file and exported constant/function.
- `fullText` or `templateText` — exact prompt text, preserving interpolation boundaries; never replace with a summary.
- `productionCallers` — all known call sites and entry surfaces.
- `reachability` — confirmed, indirect, planned, dead/unused, or unresolved, with evidence.
- `owner` — owning system/domain.
- `modelPolicy` — requested/allowed model and provider routing, if applicable.
- `inputs` and `contextRecipe` — required, optional, forbidden context and source.
- `outputContract` — schema, format, and validators.
- `version` and `changeHistory` — immutable versioning and migration lineage.
- `aliases` and `duplicates` — explicit relationships; aliases must not be counted as unique bodies.
- `fixtures` and `evaluation` — regression fixtures, rubric, and evaluation status.
- `dataHandling` — privacy, evidence, untrusted-input, and side-effect constraints.

Do not copy secrets, credentials, API keys, private user data, or environment values into the catalogue. Prompt text may be represented with references when it embeds sensitive runtime values; record the template and variable names, not resolved private values.

## Reconciliation findings and known gaps

1. The current registry's six-file `sources` list is incomplete relative to the identified runtime source tree.
2. The current registry records seven Oracle templates and fourteen Brain task profiles, but those records must be reconciled to their exact source symbols and call sites.
3. The registry has 49 legacy prompt constants and 49 legacy Gemini exports. These are different record classes and cannot be added together and described as unique prompts.
4. The registry lists two governed asset strategies, while seven strategy implementation files exist. Each must be checked for registration, caller reachability, tests, and status.
5. Prompt text can be inline, assembled from fragments, created dynamically, or passed through wrappers. A text search alone will miss some cases and overcount transport code.
6. Documentation contains both implemented and proposed prompt designs. Each document prompt must be labelled `implemented`, `planned`, `historical`, or `operational` only after checking its runtime consumer.
7. `docs/product/VIEWTUBE_GENERATION_SYSTEMS_DEFAULT_PROMPTS.md` contains 47 “Default prompt” sections, but these sections are a product reference and are not evidence of 47 active runtime prompts.
8. No exhaustive caller/reachability audit has yet been completed. This document therefore deliberately does not claim to be the final complete prompt dump.

## Completion plan

### Phase 1 — source discovery
- Scan all tracked application source for prompt literals, template strings, system/developer instruction fields, provider request payloads, prompt IDs, and prompt-builder functions.
- Include server-side code, worker/edge functions, scripts, tests, and configuration that can invoke a model.
- Exclude generated bundles and vendored dependencies, but record any runtime-loaded prompt assets.

### Phase 2 — trace and classify
- Trace every prompt source to its caller(s), entry surface, model adapter, and output consumer.
- Identify dynamic prompt composition, aliases, duplicated text, fallback prompts, and dead/unreachable code.
- Separate live application prompts from operational agent prompts and planned documentation.

### Phase 3 — canonical library and registry
- Publish exact prompt bodies/templates in a human-readable library, grouped by system and family.
- Make the JSON registry the machine-readable index; it should point to exact source symbols and full text or stable source references.
- Generate counts by unique prompt body, template, fragment, profile, strategy, and operational prompt—never one misleading total.

### Phase 4 — enforcement
- Add a repository audit that fails when a prompt-bearing source is unregistered or a registry entry points to a missing symbol.
- Add tests for aliases, versions, required metadata, caller coverage, and strategy coverage.
- Require a prompt record and fixture/evaluation update for every material prompt change.

## Definition of done

The prompt inventory is complete only when:
- every model invocation path is accounted for;
- every instruction/template passed to those paths resolves to a registered source or a documented dynamic builder;
- every prompt record has source symbol and caller evidence;
- all seven asset strategy implementations are classified and reconciled;
- planned and operational prompts are separated from production runtime prompts;
- aliases and fragments are not double-counted;
- the registry governance test validates source and caller coverage;
- the catalogue can be regenerated or mechanically checked in CI.

## Ownership and file responsibilities

- `docs/specifications/PROMPTS.md` — architecture, precedence, composition, and change governance.
- `docs/specifications/prompt-registry.json` — machine-readable source/caller inventory and metadata.
- `docs/brain/VIEWTUBE_COMPLETE_PROMPT_INVENTORY.md` — human-readable master index and audit status.
- Individual source modules — canonical runtime prompt text until a separately governed prompt asset store is implemented.

Do not silently move or rewrite production prompt bodies as part of inventory work. Inventory and migration are separate changes; prompt behavior changes require their own review, fixtures, and evaluation.


---

# Phase 1–2 completion report: source discovery and caller/reachability classification

**Audit date:** 2026-12-17  
**Audited ref:** `fix/studio-controls-regression-recovery-2026-10-31` at `7a5c1846a1ebcfc2e2e38b336f1fd5b4438e66d3`  
**Result:** Source discovery and static caller classification completed. A small number of dynamic/server integration paths remain explicitly unresolved; they are not silently marked production-reachable.

## Phase 1 — repository-wide source discovery

### Scan method and boundaries

The audit enumerated the complete tracked repository tree (3,039 paths; tree response was not truncated), then searched source and server paths for:

- Google GenAI SDK construction and generation methods: `new GoogleGenAI`, `models.generateContent`, `generateContentStream`, `generateVideos`, `embedContent`, and `@google/genai`;
- REST provider endpoints, including `generativelanguage.googleapis.com`;
- system/developer instruction fields and values: `systemInstruction`, `systemPrompt`, `instructions`;
- prompt identifiers, versions, templates, builders, and registry calls;
- Brain gateway/runtime calls, provider adapters, and asset-generation strategy entry points;
- imports and consumers of legacy generation exports.

The scan included application source, server code, scripts, tests, documentation, operational agent prompts, and planned prompt specifications. Generated output, tests, documentation, and operational material were classified separately from production runtime rather than counted as active application prompts.

This is a source-level static audit. It does not claim to prove execution for every possible dynamic import, dependency-injected transport, runtime-generated string, remote prompt, or deployment-only route.

### Model invocation and provider boundaries found

| Boundary | Source and evidence | Classification |
|---|---|---|
| Canonical browser/provider SDK | `src/services/gemini.ts` constructs/owns the Gemini client and contains 63 provider-method invocation expressions: 59 `generateContent`, 3 `generateVideos`, and 1 `generateContentStream`. | Active provider implementation and legacy compatibility boundary. The 63 expressions are call sites, not 63 unique prompts or features. |
| Brain provider gateway | `src/services/brain/runtime/BrainModelGateway.ts` dynamically imports `src/services/gemini.ts` for structured and JSON generation. `src/services/ai/providerAdapters.ts` dynamically imports Gemini functions for grounded research and schema-constrained asset generation. | Active provider-neutral gateway/adapter layer. These are transport boundaries, not independent prompt bodies. |
| Brain runtime/orchestration | `src/services/brain/runtime/BrainRuntime.ts` delegates to `BrainOrchestrator`; `BrainOrchestrator.ts` composes the caller's system prompt with context, evidence, continuity and retry state. `BrainContextBroker.ts` bounds and renders context. | Active prompt composition and runtime path. Caller-supplied prompts remain separate source records. |
| Vault intelligence server | `server/vault-intelligence.mjs` sends a structured Gemini REST `generateContent` request at lines 105–134. It passes dynamically prepared `parts` and a response schema; the request body does not include a static `systemInstruction`. | Server-side model invocation found. Exact route-to-caller mapping and the origin of every dynamic part must be retained as an unresolved trace item until the server route is checked end-to-end. |
| VT E1 render server | `src/server/vt-e1-render-server.mjs` has a raw Gemini REST boundary at lines 162–170. Its generation route reads `userPrompt` and optional `systemInstruction` from the request body (lines 1406–1423); a second call path handles speech generation (around line 1445). | Server/worker model invocation. Prompt text is runtime-supplied, not a centrally declared prompt constant. Track the request contract and upstream caller rather than inventing a static prompt ID. |
| Transient BYOK executor | `server/ai-byok-provider.mjs` wraps `models.generateContent`, but static repository search found its constructor referenced by its test and no production import/caller. | Unresolved/dormant provider helper; not counted as a confirmed production route. |
| Gemini live certification | `scripts/gemini/live-certification.mjs` makes a direct REST generation request. | Developer certification tooling; not an application prompt. |
| Gemini key discovery | `src/context/GeminiKeyContext.tsx` calls `ai.models.list()`. | Model catalog/credential validation only; no prompt generation found. |
| Other providers | Searches for OpenAI/Anthropic SDK invocation patterns and API endpoints found documentation/settings references, but no confirmed production generation call in this source pass. | No active non-Gemini production provider was located; re-check if a new provider adapter is added. |

### Runtime prompt-bearing source catalogue

| Source | Prompt-bearing responsibility | Caller/reachability classification |
|---|---|---|
| `src/services/prompts.ts` | 49 exported constants: 28 prompt bodies, 20 aliases, 1 version marker. | Confirmed legacy prompt source; the current registry accounts for all 49 export IDs. The aliases are not independent prompt bodies. |
| `src/services/gemini.ts` | 73 exported symbols, including legacy generation functions, additional prompt-bearing functions, and provider utilities. | Active legacy generation boundary. The registry lists 49 of 73 exports; 24 exports are absent from `legacyGeminiExports` and need explicit classification. |
| `src/services/brain/Core.ts` | Builds a task prompt and calls the JSON gateway with a system instruction. | Active gateway consumer. |
| `src/services/brain/commentEngagement.ts` | Defines two structured comment-engagement system-instruction paths. | Gateway consumer; preserve as specialist prompt source. |
| `src/services/brain/projectStrategyPrompt.ts` | Versioned `project-strategy-v1` user-prompt builder. | Active; consumed by `projectStrategyGeneration.ts`. |
| `src/services/brain/projectStrategyGeneration.ts` | Adds a system instruction, invokes the Brain JSON gateway, and records family/version metadata. | Active specialist generation caller. |
| `src/services/brain/BrainContextBroker.ts` | Builds bounded context and the resolved system instruction from caller prompt, task/context, evidence and quality state. | Active composition infrastructure; not an independent task prompt. |
| `src/services/brain/BrainOrchestrator.ts` | Accepts caller system prompts, resolves context, preserves evidence, retry snapshots and prompt version metadata. | Active orchestrator; not a standalone prompt body. |
| `src/services/brain/runtime/BrainRuntime.ts` | Adds runtime continuity and public-channel scope to the incoming system prompt, then calls BrainOrchestrator. | Active runtime wrapper/composer. |
| `src/services/brain/runtime/BrainJsonTask.ts` | Combines request system instruction and task instructions for schema-constrained JSON generation. | Active shared structured-task composer. |
| `src/services/brain/BrainTaskProfileRegistry.ts` | 14 task profiles classify user requests and produce task-specific instruction fragments. | Active task-profile/routing layer; profiles are not 14 complete standalone prompts. |
| `src/services/brain/BrainPromptGovernance.ts` | 11 prompt-family definitions, required/useful/forbidden context, output contracts, validation rules, and prompt receipt metadata. | Active governance metadata; not 11 prompt bodies. |
| `src/services/brain/AssetGenerator.ts` | Composes shared asset instructions, constitution/version metadata, strategy task instructions, style and evidence context; validates prompt-family context and receipts. | Active asset prompt composer. |
| `src/services/brain/assetModelRunner.ts` | Forwards the composed system instruction to the provider adapter. | Active transport wrapper; not a prompt definition. |
| `src/services/brain/creatorAssets.ts` | Routes pinned comments, Video Publisher SEO packages, tag suggestions and timestamp questions through AssetGenerator. | Active specialist asset facade. |
| `src/services/brain/assetStrategies/communityPost.ts` | Two versioned community-post strategies: `community-post-v1` and `community-single-post-v1`. | Active strategy implementations through AssetGenerator. |
| `src/services/brain/assetStrategies/commentReply.ts` | `pinned-comment-v1`. | Active strategy through the pinned-comment creator-asset path. |
| `src/services/brain/assetStrategies/educationalTimestamps.ts` | `educational-timestamp-questions-v1`. | Active strategy through creatorAssets timestamp generation. |
| `src/services/brain/assetStrategies/conceptScene.ts` | `concept-direction-v1` and `scene-plan-v1`. | Strategy definitions found; production caller not confirmed in this pass. |
| `src/services/brain/assetStrategies/thumbnailAnalysis.ts` | `thumbnail-analysis-v1`. | Strategy definition found; production caller not confirmed in this pass. |
| `src/services/brain/assetStrategies/tagSuggestions.ts` | `tag-suggestions-v1`. | Active strategy through creatorAssets tag generation. |
| `src/services/brain/assetStrategies/videoPublisherSeo.ts` | `video-publisher-seo-package-v1`. | Active strategy through creatorAssets SEO generation. |
| `src/features/video-director/promptCompiler.ts` | Compiles provider-agnostic director prompt content. | Active compiler consumed by `autoFill.ts`. |
| `src/features/video-director/autoFill.ts` | Builds a system instruction and compiled task packet, then calls the Brain JSON gateway. | Active specialist caller. |
| `src/services/projectPlanningIntelligence.ts` | Project-specific task instruction and structured JSON generation. | Active gateway consumer. |
| `src/services/channelPlanningIntelligence.ts` | Builds a channel-planning prompt and sends it through the Brain JSON gateway. | Active gateway consumer. |
| `src/services/CollabEngine.ts` | Search-grounded collaboration prompt and JSON output contract. | Active gateway consumer. |
| `src/views/dashboard/widgets/AskMeWidget.tsx` | Channel-context-bound system instruction. | Active direct Brain gateway consumer. |
| `src/views/dashboard/widgets/TitleRewriterWidget.tsx` | Title rewriting system instruction and structured output. | Active direct Brain gateway consumer. |
| `src/services/aiBrainCommandInterface.ts` | Builds the main Brain system prompt and a catalogue of creator starter questions. | Active prompt builder; starter questions are user-task seeds, not system prompts. |
| `src/components/SidebarChatbot.tsx` | Uses the AI Brain system-prompt builder plus current surface context. | Active Brain runtime surface. |
| `src/views/AIBrainCommandInterface.tsx` | Uses the AI Brain system-prompt builder and forwards prompt origin/version metadata. | Active Brain runtime surface. |
| `src/views/dashboard/widgets/BrainHubWidget.tsx` | Uses the AI Brain system-prompt builder. | Active Brain runtime surface. |
| `src/views/dashboard/widgets/LongformOptimizationWidget.tsx` / `src/services/longformOptimization.ts` | Uses the Brain system prompt plus a long-form optimization task prompt. | Active runtime path; task prompt and inherited system prompt should be recorded as separate layers. |
| `src/features/script-architect/useScriptArchitect.ts` / `scriptBrainRuntime.ts` | Routes script generation through `runBrainJsonTask`; runtime wrapper forwards system instruction and schema. | Active script-generation path; wrapper is not a separate prompt body. |
| `src/views/ActionableTactics.tsx` | Selects `systemInstructionId: "viral-growth"` and invokes legacy `generateActionableTactics`. | Active legacy prompt caller; `TACTICS_SYSTEM_INSTRUCTIONS` is not in the current legacy prompt registry. |
| `src/services/brain/Utils.ts` | Adds Brain context annotations to an existing system prompt. | Prompt composition helper; not a standalone prompt. |
| `src/services/brain/EvidenceRecord.ts` | Canonically formats evidence records for prompt inclusion. | Evidence serialization helper; not a prompt body. |
| `src/services/brain/BrainRetryContinuity.ts` | Persists/restores prior system prompt snapshots for retries. | Prompt provenance/continuity infrastructure; not a prompt body. |
| `src/services/assistantIntelligenceSystem.ts` | Exports `buildAssistantSystemPrompt`. | Builder found but no production caller located in the source search; classify as unresolved/dormant pending import-graph proof. |
| `src/features/creator-engagement/communityCampaign.ts` | Four system prompts: strategist, post writer, visual director, critic. | Prompt definitions found. |
| `src/features/creator-engagement/communityCampaignOrchestrator.ts` | Runs those prompts through an injected `ai.generate` transport. | Orchestrator has no production caller/transport binding located; classify as implemented module but not confirmed live generation. |
| `src/services/oracle/prompts.ts` | Seven parameterized Oracle prompt templates. | Template source exists. |
| `src/services/oracle/oracleJobEngine.ts` | Calls `buildOraclePrompt`, returns the prompt, then builds deterministic suggestion cards. | Not a live model invocation: the job engine does not send the prompt to a provider. |
| `src/services/ai/promptRegistry.ts` | In-memory versioned prompt registry implementation. | No production `registerPrompt` call found; registration is exercised by tests only. Do not treat it as the live canonical registry. |

### Legacy Gemini export reconciliation

The source contains 73 exported symbols. The current JSON registry contains 49 named Gemini export records. The 24 exported symbols absent from the registry are:

- Prompt/generation candidates: `TACTICS_SYSTEM_INSTRUCTIONS`, `fetchViralTrends`, `elaborateTactic`, `fetchShortsSecrets`, `getComplexAdvice`, `transcribeAudio`, `groundCurrentNicheResearch`, `rateThumbnail`, `transcribeMediaContent`, `performDeepResearch`, `askChannelQuestion`, `rewriteTitle`, `generateOracleReport`, `generateArchitectDiagnosis`, `generateKeywordResearch`, `recommendVideoForComment`.
- Provider/runtime/helper exports: `isGeminiConfigured`, `getAiClient`, `hasGeminiKey`, `getActiveModelResolution`, `getActiveModel`, `executeWithRetry`, `cleanJsonString`, `getJournalKnowledge`.

The generation candidates require individual classification as prompt-bearing, media-generation, transcription, research, or wrapper functions. The helper exports should be registered as provider/runtime infrastructure only if the schema intentionally tracks non-prompt exports; they must not be counted as prompt bodies. The current `legacyGeminiExports` array is therefore a generation-function inventory, not a complete export inventory.

### User-facing caller map

| User-facing capability/surface | Caller path | Prompt path / model route |
|---|---|---|
| Brain conversation | `SidebarChatbot.tsx`, `AIBrainCommandInterface.tsx`, `BrainHubWidget.tsx` | `buildAIBrainSystemPrompt` → BrainRuntime → BrainOrchestrator → BrainModelGateway → Gemini |
| Long-form optimization | `LongformOptimizationWidget.tsx` → `longformOptimization.ts` | Brain system prompt + optimization task prompt → BrainRuntime |
| Script Architect | `useScriptArchitect.ts` → `runBrainJsonTask` | Script task instruction/schema → BrainModelGateway → Gemini |
| Project strategy | `projectStrategyGeneration.ts` | `buildProjectStrategyPrompt` + specialist system instruction → Brain JSON gateway |
| Project planning | `projectPlanningIntelligence.ts` | Project-specific user text + system instruction → Brain JSON gateway |
| Channel planning | `channelPlanningIntelligence.ts` | Dynamic channel-planning system prompt → Brain JSON gateway |
| Collaboration research | `CollabEngine.ts` | Search-grounded task prompt + system instruction → Brain JSON gateway |
| Comment engagement | `commentEngagement.ts` | Specialist system instructions → Brain JSON gateway |
| Video Director | `autoFill.ts` | Provider-agnostic compiled prompt + system instruction → Brain JSON gateway |
| Ask Me | `AskMeWidget.tsx` | Channel-context system instruction → Brain JSON gateway |
| Title Rewriter | `TitleRewriterWidget.tsx` | Title rewrite system instruction → Brain JSON gateway |
| Actionable Tactics | `ActionableTactics.tsx` | `TACTICS_SYSTEM_INSTRUCTIONS` → legacy Gemini generation function |
| SEO/metadata package | `SeoGenerator.tsx`, `MetadataMaster.tsx`, `VideoPublisher.tsx`, `VideoUploaderWidget.tsx` | `generateVideoPublisherSeoPackage` → creatorAssets → AssetGenerator → videoPublisherSeo strategy |
| Pinned comment draft | `VideoCommentOperatorWidget.tsx` | `generatePinnedCommentDraft` → AssetGenerator → commentReply strategy |
| Tag suggestions | `VideoManager.tsx`, `TagGeneratorWidget.tsx`, `VideoUploaderWidget.tsx` | `generateGovernedTagSuggestions` → AssetGenerator → tagSuggestions strategy |
| Educational timestamp questions | `VideoManagerWidget.tsx`, `VideoUploaderWidget.tsx` | `generateGovernedTimestampQuestions` → AssetGenerator → educationalTimestamps strategy |

The list above identifies the main verified routes from targeted source tracing. It is not a claim that every legacy Gemini export has been mapped to every UI caller; that export-by-export mapping is a remaining reconciliation task.

## Phase 2 — caller and reachability classification

### Classification rules applied

- **Confirmed runtime:** a production module calls the prompt builder/generation function and the path reaches a model gateway/provider.
- **Runtime composition:** code constructs, bounds, enriches, stores or forwards prompt text but is not itself the task prompt.
- **Definition found / caller unresolved:** a prompt or strategy exists, but no production caller/transport path was established in this static pass.
- **Non-model workflow:** code may build or display a prompt but does not invoke a model.
- **Test/tooling only:** tests, certification scripts, or audit tooling; not a production prompt.
- **Planned/documented/operational:** product plans, agent instructions, recovery prompts, and design documents; not application runtime prompts unless a code caller proves otherwise.

### Important unresolved or disconnected items

1. **Oracle generation is not connected to a model.** `runManualOracleJob` calls `buildOraclePrompt`, then sleeps and constructs three suggestion cards using deterministic local functions. The returned `prompt` is not sent to Gemini or BrainModelGateway. The seven Oracle templates must be catalogued as implemented prompt templates with a non-model execution status, not live AI generations.
2. **Community campaign AI transport is not connected.** The four prompt constants and orchestration steps exist, but `orchestrateCommunityCampaign` requires a caller-provided `CommunityCampaignAiTransport`; no production caller or concrete transport binding was located.
3. **PromptRegistry has no production registrations.** `src/services/ai/promptRegistry.ts` initializes an empty in-memory Map. No non-test `registerPrompt` use was found. It is not currently the canonical store for application prompt text.
4. **Asset strategy registry coverage is incomplete.** Seven strategy files exist, with at least nine declared prompt versions across them. The machine registry lists only two strategy records. The concept-scene and thumbnail-analysis strategy callers remain unconfirmed in this pass.
5. **Legacy Gemini export inventory is incomplete.** 73 exported symbols exist; 49 are listed in the current registry. The other 24 require classification. The existing `scripts/audit/ai-generation-callers.mjs` is useful for static imports of legacy Gemini exports, but its own documented limitations include dynamic imports, re-exports, dependency injection, and user-facing reachability. It does not replace the full prompt/caller audit.
6. **Server prompt inputs are dynamic.** The VT E1 render server accepts caller-supplied `userPrompt` and `systemInstruction`; Vault Intelligence sends dynamically assembled `parts`. These request contracts and upstream callers need to be captured as dynamic prompt builders, not omitted because the literal text is not in one prompt constant.
7. **Assistant prompt builder reachability is unresolved.** `buildAssistantSystemPrompt` is exported from `assistantIntelligenceSystem.ts`, but no production consumer was found in this pass.
8. **BYOK server helper reachability is unresolved.** `server/ai-byok-provider.mjs` contains a real SDK generation call, but no production import was found; its only identified direct reference was its test.
9. **Documentation contains non-runtime prompt proposals.** The 47 “Default prompt” sections in `VIEWTUBE_GENERATION_SYSTEMS_DEFAULT_PROMPTS.md`, the thirteen Studio Hub tool prompt specs, and the operational agent/recovery prompts are separate catalogue classes. They must not inflate production runtime prompt counts.
10. **No non-Gemini production provider was confirmed.** OpenAI/Anthropic references found in the source tree were documentation/settings/research references, not confirmed model invocation code.

### Phase 1–2 exit status

| Work item | Status |
|---|---|
| Enumerate repository tree and prompt/model search surfaces | Complete |
| Identify provider SDK and raw REST generation boundaries | Complete at source-search level |
| Identify prompt constants, builders, task profiles, strategy modules, registries and infrastructure | Complete for the source locations listed in this report |
| Reconcile legacy prompt constant exports against the registry | Complete: 49/49 export IDs; 28 bodies, 20 aliases, 1 marker |
| Reconcile Gemini module exports against the registry | Complete: 73 exports vs 49 registry records; 24 missing exports identified |
| Identify and classify seven asset strategy modules | Complete at source-definition level; two production caller links remain unresolved |
| Trace principal Brain, structured-task, asset, legacy, and user-facing caller paths | Complete for the routes listed above |
| Identify disconnected, dormant, test-only, and planned prompt systems | Complete for the items listed above |
| Prove every dynamic/server call path and every legacy export's full transitive caller graph | Not complete; explicitly carried forward as residual verification |
| Extract exact full text of every live and planned prompt into the master library | Phase 3; not part of this source/caller pass |
| Update machine registry and add CI enforcement | Phase 3–4; not part of this source/caller pass |

**Conclusion:** Phases 1 and 2 are complete as a documented repository-wide source-discovery and static caller-classification pass. The inventory deliberately preserves unresolved reachability items instead of falsely labelling them active. Phase 3 can now extract exact prompt bodies/templates against this map without mixing live prompts, infrastructure, tests, plans, and disconnected modules.
