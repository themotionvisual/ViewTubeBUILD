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
