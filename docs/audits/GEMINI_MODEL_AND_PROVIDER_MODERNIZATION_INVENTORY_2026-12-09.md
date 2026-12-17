# Gemini Model and Provider Modernization Inventory

**Audit date:** 2026-12-09  
**Repository:** `ViewtubeConor/Viewtube`  
**Default branch audited:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Exact HEAD at audit start:** `b610b6048886e5a7887c85159cbcb9ea6a4ca773`  
**Purpose:** consolidate existing Gemini/model modernization work, branch history, implementation state, and current provider model candidates. This is an inventory and decision input, not a claim that all integrations are live-certified.

## Executive findings

1. The repository's canonical Gemini registry is materially behind the current provider catalogue. `src/services/geminiModelGovernance.ts` contains eight model records, all in the Gemini 3.0/3.1 families. It has no Gemini 3.8/4 general models, Nano Banana 2.1/3, Omni 1.2, current Live/TTS/transcription, or embedding records.
2. The application default remains `gemini-3.1-flash-lite`. The current registry's image default is `gemini-3.1-flash-image-preview`; its video/audio capability default is `gemini-3-flash-preview`.
3. `@google/genai` is declared as `^1.46.0` and the lockfile resolves `1.46.0`. Google's current Interactions API migration reference specifies `@google/genai >= 3.8.0`. This is a material SDK/API modernization gap.
4. The model registry and capability resolver are implemented, but Gemini remains the only production provider in the Brain gateway. `BrainModelGateway` is an injectable provider-neutral seam whose default provider dynamically imports `src/services/gemini.ts`; it is not evidence of a completed multi-provider runtime.
5. `src/services/gemini.ts` remains a large compatibility provider service with direct `models.generateContent`/streaming calls, legacy model compatibility candidates, browser key resolution, and legacy generation exports. The inventory's last cited scanner run #5518 reported 65 SDK invocation matches, 19 model-ID literals and 18 credential-alias references. These are static source counts, not 65 UI bypasses or proof of runtime reachability.
6. Registry pricing is explicitly marked `source: "legacy-app-estimate"` and `verified: false`. Do not use these figures as current provider costs or as an authoritative paid-credit rate card.
7. No real-key/live provider certification is evidenced in the inspected Gemini plans. Model availability must be checked against the exact Gemini Developer API / Vertex / Agent Platform surface and the user's project/key/region, not inferred from registry membership.
8. The repository contains a mature migration plan set (gateway, prompt quality, credential security/BYOK, Gemini governance, Brain context grounding, and broader AI platform monetization). These should be executed as one coordinated set of existing authorities, not replaced by another parallel plan.

## 1. Current implementation baseline

| Concern | Current source | Verified state / gap |
| --- | --- | --- |
| Model catalogue and routing | `src/services/geminiModelGovernance.ts` | One canonical Gemini registry/resolver exists, but its records are limited to 3.0/3.1 and do not reflect the December 2026 catalogue. |
| UI model options | `src/config/aiConfig.ts` | Correctly projects from the canonical registry; default is still `gemini-3.1-flash-lite`. Do not add a second catalogue here. |
| Compatibility routing | `src/services/brain/modelRouting.ts` | Compatibility facade over the registry; new routing policy belongs in the canonical registry/resolver. |
| Provider execution | `src/services/gemini.ts` | Still owns SDK construction, key resolution, generation, compatibility fallbacks and much of the direct invocation surface. Migrate incrementally; do not wholesale rewrite. |
| Brain reasoning boundary | `src/services/brain/runtime/BrainModelGateway.ts` | Provider interface and injectable factory exist. Default provider is still Gemini via dynamic imports from `gemini.ts`. |
| Brain orchestration | `src/services/brain/runtime/BrainRuntime.ts`, `BrainOrchestrator.ts` | Existing canonical orchestration/context owners should remain; do not create another Brain or runtime. |
| Credential validation | `src/context/GeminiKeyContext.tsx`, `src/services/keyVault.ts` | Model discovery and validation exist. BYOK remains browser localStorage; it is not encrypted server custody. No live API-key certification was found in the reviewed evidence. |
| Usage pricing | `src/services/billingEntitlement.ts` + registry | Registry-linked, but all listed prices are unverified legacy estimates. |
| Caller audit | `scripts/audit/ai-generation-callers.mjs` | Scanner and tests exist. Static scan must be combined with manual dynamic-import, DI, route and runtime reachability review. |
| SDK/API | `package.json`, `package-lock.json` | `@google/genai ^1.46.0`, lockfile `1.46.0`; below the current Interactions API migration guide's stated JS SDK minimum `3.8.0`. |

### Current registry records

| Current registry ID | Declared capability | Registry lifecycle |
| --- | --- | --- |
| `gemini-3.1-pro-preview` | text, thinking, analysis | preview |
| `gemini-3.1-flash-lite` | text, fast-text | preview |
| `gemini-3.1-flash-image-preview` | image, text | preview |
| `gemini-3-flash-preview` | text, video, audio | preview |
| `gemini-3.1-pro` | text, thinking, analysis | stable |
| `gemini-3.1-flash` | text, fast-text | stable |
| `gemini-3.0-pro` | text, thinking, analysis | legacy |
| `gemini-3.0-flash` | text, fast-text | legacy |

The registry also aliases older 1.5/2.5 IDs to 3.1 records. Those aliases need a deliberate lifecycle/migration review: an alias must not silently imply that an obsolete ID is still callable or that a new model is behaviorally/cost equivalent.

## 2. Current model candidates by ViewTube capability

These are **candidates for capability-specific evaluation**, not unconditional replacements. The app's actual provider surface is currently a Gemini Developer API key path; some Google model documentation describes Vertex AI / Gemini Enterprise Agent Platform. Every candidate must be checked against the exact API, SDK, project, region and account before enabling it.

| ViewTube capability | Current candidate(s) to evaluate | Fit and migration notes |
| --- | --- | --- |
| General creator chat, metadata, structured reasoning | `gemini-4-hydrogen`; compare `gemini-3.8-flash` for cost/latency and `gemini-4-neon` / `gemini-4-carbon` for higher-complexity work | Hydrogen is the speed/efficiency everyday model; 3.8 Flash is a strong Flash workhorse; Neon/Carbon offer higher reasoning/agentic performance. Keep JSON schema, grounding and tool-call parity in the evaluation. |
| Deep analysis, complex plans, multi-step decisions | `gemini-4-carbon` or `gemini-4-argon`; compare `gemini-4-neon` for lower latency | Route only tasks whose quality benefit justifies cost/latency. Do not make the most expensive model the global default. Verify exact availability for Developer API before registry admission. |
| High-volume lightweight text, classification, tagging, short descriptions | `gemini-3.5-flash-lite`; compare `gemini-4-hydrogen` for better quality | Keep a low-cost/low-latency tier. Use deterministic code for simple transformations; do not spend model tokens where no model is needed. |
| Image generation and editing (thumbnails, key art, assets) | `gemini-nano-banana-3` as newest candidate; `gemini-nano-banana-2.1` as currently documented workhorse; evaluate `gemini-3-pro-image` for highest-fidelity specialist needs | Must test text rendering, reference-image consistency, edit fidelity, aspect ratios, resolution, transparency, and cost. Nano Banana 3 is a new release; do not promote it to production default until the exact API surface and quality are verified. |
| Video generation/editing/extension | `gemini-omni-1.2-flash`; compare dedicated Veo endpoints if product quality/controls require them | Google's current guide directs Omni 1.2 through the Interactions API, not the old GenerateContent or GenerateVideos path. Its tasks include text/image/reference-to-video, edit, upscale and extend. Keep Video Director's specialist operation contract; do not route video through a text-only Brain gateway. |
| Live voice/video interaction | `gemini-3.8-live` | Dedicated low-latency bidirectional Live API. Requires a separate streaming/session contract, audio/video transport, interruption, reconnect and usage tests. |
| Text-to-speech | `gemini-3.8-flash-tts`; `gemini-3.8-flash-lite-tts` for cheaper/high-throughput speech | Keep TTS separate from general text generation; evaluate voice controls, single/multi-speaker output, audio formats, latency and cost. |
| Speech-to-text / transcription | `gemini-3.5-transcribe` | Dedicated transcription model candidate with language detection, diarization and word timestamps. Evaluate against current media analysis/transcription paths. |
| Embeddings / semantic retrieval | `gemini-embedding-2` | Add only where an existing retrieval/embedding owner needs it. Record dimensionality, task type, vector migration and re-embedding requirements before changing indexes. |

### Lifecycle / retirement implications

- Gemini 2.0 Flash and 2.0 Flash-Lite are discontinued in Google's Agent Platform documentation.
- General-use Gemini 2.5 models are shut down on the Agent Platform; Firebase's current model page says Gemini Developer API requests to general-use 2.5 Flash/Pro are automatically routed to newer models from 2026-12-01. Do not depend on that silent compatibility behavior as ViewTube's migration strategy.
- Gemini 3.6 Flash and 3.7 Flash have a 2027-01-28 retirement date in Google's model lifecycle table, with Gemini 4 Hydrogen listed as replacement.
- Gemini 3.1 Flash TTS Preview has been retired; the documented replacements are Gemini 3.8 Flash TTS or Flash-Lite TTS.
- Gemini 3.1 Flash Image preview IDs should be reviewed against current non-preview image IDs and Nano Banana candidates. Do not carry the `-preview` identifier forward without a current lifecycle check.

## 3. Required API and SDK modernization

Google's current Gemini API migration reference documents the Interactions API as the newer interaction surface:

- SDK method: `client.interactions.create()` instead of relying exclusively on `client.models.generate_content()`.
- Multi-turn continuity: `previous_interaction_id` rather than manually reconstructing history for supported workflows.
- Streaming: Interactions step/delta events.
- Structured output, function calling and search grounding use Interactions-specific request/response shapes.
- The current migration reference specifies `@google/genai >= 3.8.0` for JavaScript.

**Recommended sequence:** upgrade the SDK in a focused dependency change; add provider contract tests; migrate one representative text/JSON/streaming vertical slice; then migrate eligible callers in batches. Preserve GenerateContent or dedicated media endpoints where Google documents them as the correct surface (for example, image workflows); do not force every modality into one API.

## 4. Existing canonical plans, audits and architecture documents

### Direct Gemini/provider modernization authorities

1. `docs/architecture/GEMINI_PROVIDER_GOVERNANCE_AND_VERSION_POLICY.md` — registry, model lifecycle, SDK/API versioning, resolver, profiles, fallback, validation, pricing evidence and rollout policy.
2. `docs/architecture/GEMINI_MODEL_CALLSITE_INVENTORY.md` — callsite migration history, static scanner evidence, remaining production caller families and retirement gates.
3. `tasks/p1-canonical-system-integration/workstreams/gemini-governance/README.md` — canonical owner map and implementation references.
4. `tasks/p1-canonical-system-integration/workstreams/gemini-governance/plan.md` — active P1-02 governed caller migration plan.
5. `tasks/p1-canonical-system-integration/workstreams/gemini-governance/audit-checklist.md` and `agent-brief.md` — exact-head evidence, branch/PR classification, security and provenance checks.
6. `docs/audits/VIEWTUBE_SOURCE_CODE_AI_GENERATION_AUDIT_2026-10-29.md` — source-level generation architecture audit and remaining convergence/security gaps.

### Three linked plans from the merged gateway-convergence planning work

7. `docs/plans/VIEWTUBE_BRAIN_MODEL_GATEWAY_CONVERGENCE_PLAN_2026-10-29.md` — real provider boundary, typed request/response, error/cancellation/usage semantics, caller migration, media exceptions, provenance and legacy retirement.
8. `docs/plans/VIEWTUBE_AI_PROMPT_MIGRATION_AND_QUALITY_GOVERNANCE_PLAN_2026-10-29.md` — prompt inventory, stable identities/versions, golden fixtures, quality thresholds, incremental prompt-family migration and zero-caller retirement.
9. `docs/plans/VIEWTUBE_PROVIDER_CREDENTIAL_SECURITY_AND_BYOK_PLAN_2026-10-29.md` — browser BYOK vs authenticated server proxy vs hosted credentials; explicit security/product decision required before credential migration.

### Adjacent Brain, generation and platform authorities

10. `docs/brain/BRAIN_GEMINI_CONTEXT_GROUNDING_AUDIT_AND_FIX_PLAN.md` — key readiness, correct channel/project context, evidence grounding, capability selection, output validation and provenance.
11. `docs/brain/UNIFIED_AI_SYSTEM_CANONICAL_CONSOLIDATION_CONTRACT_2026-09-17.md` — canonical runtime, specialists as modules, UI requests capabilities rather than owning provider clients.
12. `docs/architecture/VIEWTUBE_PROJECT_GENERATION_PROMPTS_BRAIN_INTEGRATION_PLAN_2026-10-13.md` — BrainRuntime, CreatorContextResolver, GenerationWorkflow, GenerationRequest, ToolReceipt and ContentBuild integration.
13. `docs/architecture/VIEWTUBE_SYSTEM_CONVERGENCE_AND_CONSOLIDATION.md` — Wave 6 creator-facing AI migration and broader legacy caller convergence.
14. `docs/specifications/PROMPTS.md` and `docs/specifications/prompt-registry.json` — prompt authority and migration inventory.
15. `docs/domains/BRAIN.md` — Brain system ownership and remaining legacy direct-generation paths.
16. `docs/domains/AI_PLATFORM_AND_MONETIZATION.md` and `tasks/ai-platform-monetization/todo.md` — provider, model, account AI settings, generation, usage/credits, billing and release work.
17. `ideas/CONSOLIDATION_REPORT.md` — `IDEA-APP-031` Media Provider Gateway & Legacy Provider Migration and its dependencies on Flow/Veo, Nano Banana, multimodal remix and Lyria.
18. `.claude/skills/viewtube-ai-system-governor/references/prompt-and-model-governance.md` and `.claude/skills/viewtube-creator-asset-generation/SKILL.md` — implementation constraints for governed model/prompt usage and incremental legacy generator migration.

**Disposition:** keep these as linked authorities. Do not create a second model registry, prompt registry, Brain runtime, provider gateway, or competing migration task list.

## 5. Gemini-named branch inventory

GitHub branch search returned 29 Gemini-named branches; the search cursor was exhausted. These are the branch names discovered:

- `docs/gemini-governance-phase-0-1`
- `feat/gemini-canonical-registry-phase-1-2-3`
- `feat/gemini-governance-phases-0-3-reconciled-2026-10-28`
- `feat/gemini-key-validation-surface-20261030`
- `feat/gemini-live-certification-workflow-2026-10-30`
- `feat/gemini-phase-4-secure-fallback-observability`
- `feat/gemini-provider-execution-convergence-phase-4`
- `feat/p1-gemini-followup-callers-2026-10-30`
- `feat/p1-gemini-followup-current-base-2026-10-30`
- `feat/p1-gemini-governance-expanded-callers-2026-10-30`
- `feat/p1-gemini-governance-reconciliation-2026-10-29`
- `feat/p1-gemini-governance-tag-comment-final-2026-10-30`
- `feat/p1-gemini-governed-asset-callers-2026-10-30`
- `feat/p1-gemini-governed-callers-final-2026-10-30`
- `feat/p1-gemini-tag-comment-migration-2026-10-30`
- `feat/p1-gemini-tag-comment-verified-2026-10-30`
- `feat/p1-gemini-tag-governance-2026-10-30`
- `fix/brain-gemini-context-grounding-phases-0-1`
- `fix/brain-gemini-context-grounding-phases-2-5-rebased`
- `fix/brain-gemini-context-grounding-phases-2-5`
- `fix/gemini-key-save-both-modes-2026-10-28`
- `fix/gemini-key-setup-and-validation-2026-10-28`
- `fix/gemini-key-validation-fallback-2026-10-28`
- `fix/gemini-key-validation-fallback-current-2026-10-28`
- `fix/gemini-key-validation-model`
- `fix/gemini-model-discovery-validation`
- `fix/p1-gemini-idempotency-retry-2026-10-30`
- `fix/p1-gemini-output-event-idempotency-2026-10-30`
- `plan/brain-gemini-context-grounding-audit`

### Representative exact branch comparisons against audited HEAD

| Branch | Ahead / behind vs audited HEAD | Changed paths / disposition |
| --- | --- | --- |
| `feat/gemini-canonical-registry-phase-1-2-3` | 10 ahead / 2,413 behind; diverged | Contains earlier registry, selector and key-context changes. The current branch already has a different registry implementation. Treat as historical donor; do not merge wholesale. |
| `feat/gemini-governance-phases-0-3-reconciled-2026-10-28` | 0 ahead / 2,370 behind | No branch-only commits relative to current history; preserve as historical reference. |
| `feat/gemini-phase-4-secure-fallback-observability` | 0 ahead / 2,343 behind | No branch-only commits relative to current history; its bounded fallback/diagnostic work is represented in current history. |
| `feat/gemini-provider-execution-convergence-phase-4` | 0 ahead / 2,060 behind | No branch-only commits relative to current history; use current source, not this old head. |
| `feat/brain-model-gateway-provider-substitution` | 3 ahead / 2,115 behind; diverged | Gateway implementation and boundary-test delta remain a possible donor; inspect the exact three commits and rebase/test before any port. |
| `fix/brain-gemini-context-grounding-phases-2-5-rebased` | 3 ahead / 939 behind; diverged | Context-grounding plan and key-context test delta remain a possible donor; reconcile before porting. |
| `feat/p1-gemini-governed-callers-final-2026-10-30` | 0 ahead / 1,766 behind | No branch-only commits relative to current history. |
| `feat/p1-gemini-followup-current-base-2026-10-30` | 0 ahead / 1,828 behind | No branch-only commits relative to current history. |

Other provider/generation branch families also found:

- Provider: `audit/brain-public-provider-boundaries-2026-10-30`, `feat/brain-model-gateway-provider-substitution-current`, `feat/phase13-generation-provider-dispatch-current-base-2026-10-17`, `feat/phase13-generation-provider-dispatch-current-base-v2-2026-10-17`, `feat/phase13-generation-provider-dispatch-guard-2026-10-17`.
- Generation: `audit/ai-generation-priority-remediation-2026-10-29`, `brain/phase13-publication-generation-ancestry-2026-10-15`, `feat/brain-generation-stale-revision-guard-2026-10-16`, `feat/phase13-generation-stage-allowlist-2026-10-16`, `feat/script-architect-brainruntime-generation-20261014`, `plans/ai-generation-priority-work-2026-10-29`.

Branch-name discovery is complete for the Gemini query; the eight comparisons above are representative, not an exhaustive ancestry comparison of every adjacent provider/generation branch. Do not infer that every un-compared branch is merged or safe to merge.

## 6. Migration sequence recommended from the existing authorities

1. **Freeze current baseline:** exact-head caller scanner artifact, model-ID inventory across source/config/tests/deploy/docs, API/SDK inventory, credential-source inventory and current tests.
2. **Refresh model governance:** expand the existing registry to current candidates; record exact model ID, API surface, modality, lifecycle, context/output limits, supported tools/structured output/streaming, access restrictions, verification source/date, price source/effective date and fallback compatibility.
3. **Upgrade SDK/API safely:** test the `@google/genai` upgrade and Interactions API on a representative Brain text/JSON/streaming path; retain modality-specific APIs where appropriate.
4. **Complete provider boundary:** Gemini adapter owns Google SDK and error translation; BrainModelGateway owns creator text/reasoning; specialist media operations own image/video/audio; UI and feature modules never construct providers.
5. **Migrate caller families incrementally:** analytics/research, planning, metadata/SEO, tags, thumbnails, scripts/storyboards, comments/community, end-screen, transcription/speech and media analysis. Classify each family by its correct owner before migration.
6. **Complete prompt quality governance:** stable prompt IDs/versions, schemas, golden fixtures, quality dimensions, evaluation thresholds and migration receipts before changing production behavior.
7. **Resolve credential architecture:** explicit BYOK/browser-storage vs server-side BYOK proxy vs ViewTube-hosted credentials decision; remove client-bundled hosted secrets; test validation and revocation.
8. **Integrate operation and billing truth:** operation ID, prompt/model/provider provenance, actual served model, usage extraction, reserve/settle/release, cancellation and idempotency; no client-selected paid debit.
9. **Certify live capability matrix:** supported key/project/API/region, valid/invalid key, permissions, quota, unsupported model, outage, structured output, streaming, media and fallback behavior.
10. **Retire legacy only with evidence:** zero production reachability, parity tests, rollback path and donor-harvest receipt. Never delete `gemini.ts` wholesale.

## 7. Immediate open decisions / blockers

- Which exact Google surface is the production contract: Gemini Developer API (AI Studio key), Vertex AI / Gemini Enterprise Agent Platform, or a deliberately supported hybrid?
- Which model candidates are actually enabled for the supported API/key/project/region? Static catalogue pages are not runtime certification.
- Is Nano Banana 3 enabled for the app's intended API surface, or should Nano Banana 2.1 remain the production image default until a live probe?
- Does ViewTube adopt Interactions API for general creator reasoning first, while keeping image/video/audio specialist APIs where documented?
- What is the credential policy: browser BYOK, server-side BYOK proxy, hosted ViewTube provider credentials, or a scoped hybrid?
- What is the authoritative, effective-dated pricing/rate card for each served model and modality?
- Which existing operation/receipt/trace owner carries requested/served model, SDK/API version, prompt version, capability, usage, cancellation and idempotency end-to-end?

## 8. External provider references checked 2026-12-09

- Google Gemini API / AI Studio developer documentation: `https://aistudio.google.com/docs`
- Google Cloud Gemini model catalogue: `https://docs.cloud.google.com/gemini/platform/models/google-models`
- Google Cloud model lifecycle and retirement dates: `https://docs.cloud.google.com/gemini/platform/models/model-versions`
- Firebase AI Logic supported model matrix (distinguishes Gemini Developer API and Agent Platform availability): `https://firebase.google.com/docs/ai-logic/models`
- Google-owned Gemini API migration guide: `https://github.com/google-gemini/gemini-skills/blob/main/skills/gemini-api-dev/references/migration.md`
- Google-owned media generation guide: `https://github.com/google/skills/blob/main/skills/cloud/gemini-api/references/media_generation.md`

**Important evidence rule:** model names, capabilities and lifecycle dates change. Refresh official model documentation and run key-specific availability/generation probes before changing production defaults, billing rates or selectable UI options.

## 9. Implementation posture after task 11 (2026-12-09)

This section records what the code now enforces, so a later reader does not
mistake catalogue coverage for provider certification.

### Catalogue is separated from availability

`src/services/geminiModelGovernance.ts` now has two layers:

- `GEMINI_MODEL_REGISTRY` — the selectable production models. Every record
  carries `selectable` and `availability`. All eight existing records are
  `selectable: true, availability: "unverified"`, which preserves previous
  behaviour while stating plainly that registry membership does not prove a
  model works for the active key, project or region.
- `GEMINI_CANDIDATE_MODELS` — the 3.8/4 text families, `gemini-3.5-flash-lite`,
  the Nano Banana image family, `gemini-3-pro-image`, `gemini-omni-1.2-flash`,
  `gemini-3.8-live`, both 3.8 TTS models, `gemini-3.5-transcribe` and
  `gemini-embedding-2`. Every record is `selectable: false`,
  `lifecycle: "candidate"`, `availability: "unverified"` and carries no pricing.
  No rate exists for this account, so none is written down.

`resolveGeminiModel` diverts a requested candidate to the capability policy
rather than serving it. Genuinely unknown IDs still pass through untouched, so a
new provider model surfaces as a real provider error instead of being silently
rewritten to something else.

### SDK version is gated, not bumped

The Gemini SDK version, the Google API version, the provider model ID and the
model lifecycle are four separate version concepts. `assessGeminiSdkCompatibility`
answers only the first question: can the installed `@google/genai` speak the
surface a caller intends to use?

- `>= 1.46.0` → `generateContent` remains available.
- `< 3.8.0` → `interactions_api_blocked`; `generateContent` remains available.
- unparseable version → `unsupported` (fails closed).

The installed SDK stays at 1.46.0. Bumping it is a deliberate, separately
reviewed change because it moves every 1.x caller at once, not a side effect of
cataloguing new models.

### The audit

`node scripts/audit/gemini-sdk-compat.mjs` (also `npm run audit:gemini-sdk`)
fails when any of the following is true: the installed SDK is unresolvable, the
declared minimums cannot be parsed, a source file calls an Interactions-only
surface while the SDK is below the floor, no candidates are catalogued, a
candidate record declares `selectable: true`, the UI projection stops filtering
on selectability, or a candidate ID leaks into `src/config/aiConfig.ts`.
`node --test scripts/audit/gemini-sdk-compat.test.mjs` covers the same rules.

### What is still open

Engine work is not done by cataloguing. Promoting any candidate requires, in
order: exact API surface confirmation, a live availability probe for the
platform credentials, a quality/latency/cost evaluation against the current
served model, an effective-dated rate, and only then a `selectable: true`
record. `gemini-omni-1.2-flash` additionally requires the Interactions API and
therefore an SDK upgrade before it can be served at all. Live voice, TTS and
transcription each need a separate streaming/session contract rather than reuse
of the text gateway.
