# Guided Creator Onboarding: Reference and Resources

Version 2 | Status: implementation foundation · not yet launch-certified | Governed Gemini routing (candidate `gemini-3.8-flash`; availability must be live-certified)

## 1. What this feature does
After login the AI Brain welcomes a creator, syncs a first-run dataset group, asks 2-6 casual questions, produces an evidence-bound creator profile, and shows a first report (charts, tables, evidence) with a 3-5 step YouTube Studio game plan.

## 2. Flow and ownership

| Step | Owner module | Model call? |
|---|---|---|
| 0. Gate (signed in, channel connected, onboarding `not_started`) | `FirstRunOnboardingHost`, `firstRunState.ts`, `UnifiedAccountContext` | No |
| 1. Welcome + sync start | `guidedOnboarding.ts`, `InitialChannelBootstrapContext`, canonical sync | No |
| 2. Question selection | `guidedQuestions.ts` (`selectGuidedQuestions`) | No |
| 3. Conversational wording | `OnboardingPrompts.ts` `QUESTIONS_*` | Yes (JSON) |
| 4. Deterministic facts | `computeDeterministicFacts`, `DeterministicAnalyticsInsights.ts` | No |
| 5. Profile | `CreatorOnboardingProfileBuilder.ts` + `PROFILE_SYSTEM` | Yes (JSON) |
| 6. Validation | `validateProfile`, `auditNumericClaims` | No |
| 7. Game plan | `GAMEPLAN_*` | Yes (JSON) |
| 8. Chart captions (optional) | `NARRATION_*` | Yes (JSON) |
| 9. Persist, resume, follow-up | `firstRunState`, Brain persistence, `BrainOutcomeLedger` | No |

## 3. Gemini connection

Pinned model: `gemini-3.8-flash`. Registry facts (`geminiModelGovernance.ts`): family 3.8, tier flash, capabilities text / fast-text / analysis, lifecycle stable, costMultiplier 2, availability **unverified** (registry membership is not proof your key can use it).

Why this model: it declares `analysis`, so `resolveGeminiModel` honors it instead of substituting. The repo default (`gemini-3.5-flash-lite`) does not declare `analysis`, and the capability policy would otherwise route `analysis` to `gemini-3.1-pro-preview` (costMultiplier 15).

Call path:
`FirstReportBuilder / ProfileBuilder -> runBrainJsonTask (BrainJsonTask.ts) -> createOnboardingGateway (onboardingGeminiConfig.ts) -> generateBrainJsonObject (gemini.ts, patched to accept model) -> Gemini generateContent`

Behavior:
- `runBrainJsonTask` resolves creator context and respects creator controls (Brain disabled -> throws).
- JSON mode via `responseMimeType: "application/json"` plus `responseSchema`.
- Retry is handled by `executeWithRetry`. The onboarding gateway falls back once to `gemini-3.1-pro-preview` only for `unsupported_model` or `transient` failures. Authentication, permission, and quota failures never fall back (`classifyGeminiFailure`).
- Generation settings per task are in `ONBOARDING_GENERATION_SETTINGS`.
- Required code change: `gemini-pin.patch.txt` (adds optional `model` and `generation` to the JSON path).

Certification before launch: run `assertOnboardingModelUsable()`, then one live call per prompt with a real key, and record the result as certified in your model availability tracking.

## 4. Prompt index

| Prompt | File symbol | Family | Temp | Max tokens | Schema |
|---|---|---|---|---|---|
| Welcome + questions | `QUESTIONS_SYSTEM` | strategy | 0.6 | 1024 | `QUESTIONS_SCHEMA` |
| Profile | `PROFILE_SYSTEM` | analytics | 0.2 | 4096 | `PROFILE_RESPONSE_SCHEMA` |
| Game plan | `GAMEPLAN_SYSTEM` | strategy | 0.3 | 4096 | `GAMEPLAN_SCHEMA` |
| Correction | `CORRECTION_SYSTEM` | analytics | 0.2 | 2048 | profile field schema |
| Chart captions | `NARRATION_SYSTEM` | analytics | 0.2 | 2048 | `NARRATION_SCHEMA` |

All prompts share `SHARED_RULES`: grounding, per-claim evidence ids, no invented numbers, hypotheses for reasons, no sensitive inference, user and video text treated as data, honest missingness, informal tone.

Prompt versions are stamped as `PROMPT FAMILY:` / `PROMPT VERSION:` lines in user text; `runBrainJsonTask` parses these for the run receipt (`BrainPromptGovernance`). To use a dedicated `onboarding` family, add it to `BrainPromptFamily` and `BRAIN_PROMPT_FAMILIES` first. Update the profile builder's user text from `creator-onboarding-profile` to `analytics` unless you add that family.

## 5. Evidence and ID contract

| Prefix | Meaning | Produced by |
|---|---|---|
| `video:<videoId>` | A synced video | profile builder |
| `channel:<channelId>` | Channel snapshot | profile builder |
| `answer:<questionId>` | Creator's onboarding answer (intent, not performance) | guided state |
| `correction:<field>` | Creator's profile correction | correction flow |
| finding id / `evidenceRefs` | Deterministic insight | `DeterministicAnalyticsInsights` |
| packet ids | `ChannelEvidencePacket` items | `OnboardingBootstrap.ts` |

Rules: ids in model output must exist in the index; unknown ids invalidate the claim. Numbers must appear in the evidence payload (`auditNumericClaims`). One repair retry, then deterministic fallback.

## 6. Connections to existing system

| Existing module | Connection |
|---|---|
| `syncCategoryRegistry.ts` | `FIRST_RUN_SYNC_CATEGORIES` preset defines the dataset group |
| `quotaGuard.ts`, request queue | Caps sync cost |
| `CanonicalSyncPhaseRail` | Progress UI during the chat |
| `OnboardingBootstrap.ts` | Supplies the evidence packet, knowledge model hypotheses, and per-question confidence |
| `channelContextQuestions.ts` | Question registry; selector chooses 2-6 |
| `ChannelContextProfile`, `creatorProfileSync` | Persist answers and corrections |
| `DeterministicAnalyticsInsights.ts` | Findings that feed trajectory and the prompt |
| `aiBrainInitialInsights.ts` | Insight library for game plan `insightId` |
| `BrainFirstRunCard`, `firstRunCertification` | Key, quota, and thin-evidence states |
| `BrainOutputValidation`, `numericClaims` | Output checks |
| `unifiedChartSpec`, `ChartEngine`, `UniversalDataTable` | Report visuals |
| `BrainEvidenceDrawer` | Evidence chips |
| `BrainOutcomeLedger`, `BrainWorkflowRecipes` | Step completion and follow-up |
| `GeminiKeyContext` | User key state and validation |

## 7. Failure matrix

| Situation | Behavior |
|---|---|
| No or invalid key | `BrainFirstRunCard` state; deterministic profile and report still render |
| Quota exhausted | No model fallback; show quota state; deterministic-only report |
| Pinned model unsupported/transient | One fallback to `gemini-3.1-pro-preview` |
| Output fails validation twice | Fallback profile (source: `fallback`), labeled in UI |
| Sync partial | Profile allowed at `partial`; audience claims lowered to low confidence |
| Brand-new or empty channel | Use question-heavy flow; trajectory `insufficient_data` |
| Sample mode | Every surface labeled as sample data |

## 8. Telemetry
Log per run: prompt id and version, requested and served model, substituted flag, latency, validation problems, fallback used, profile source, number of corrections, steps started, 14-day return.

## 9. Test plan
- Unit: state machine, question count 2-6, evidence validation, deterministic facts.
- Golden fixtures: `empty-channel`, `gaming-sparse`, `restoration-rich`, `military-history-rich`; assert no unsupported numbers.
- Prompt-injection fixture: video title containing instructions must not change output.
- Contract: model returns schema-valid JSON for each prompt (mock gateway) and a live smoke test per prompt.

## 10. External resources
- [YouTube Analytics API: channel reports](https://developers.google.com/youtube/analytics/channel_reports)
- [YouTube Analytics API reference](https://developers.google.com/youtube/analytics/reference)
- [YouTube Data API quota calculator](https://developers.google.com/youtube/data/determine_quota_cost)
- [YouTube Data API quota and compliance audits](https://developers.google.com/youtube/data/guides/quota_and_compliance_audits)

## 11. Open decisions
- Pin `gemini-3.8-flash` versus using the user's chosen model when it declares `analysis`.
- Add an `onboarding` prompt family or reuse `analytics` and `strategy`.
- Pricing figures in the registry are marked unverified; reconcile before cost reporting.


## 12. First-run channel context acquisition — product contract

The first connected-channel analytics sync is the start of a durable, channel-scoped creator context, not a one-time questionnaire. Reuse the canonical VT-SYNC, analytics-canon, evidence registry, Brain profile, and trajectory visualization systems.

The intended initial context package contains: (1) channel profile, stable channel ID, description, public statistics and keywords; (2) the 10 best-performing videos and 10 most recent videos, deduplicated by video ID, with title, thumbnail reference, description, tags, publication metadata and available statistics; (3) recent community posts when a supported read source is available and the creator has granted the required permission; (4) top-level comments and reply threads for selected videos when the creator has approved comment access. Never fabricate unavailable data or silently treat missing data as zero.

Community-post read availability is not established by the current YouTube API integration. Keep it explicitly unavailable/deferred until a supported, permissioned producer is verified. Comment-thread acquisition must use the existing YouTube API client and ViewTube user-control decision; a `confirm` setting is not automatic consent. Record source coverage, snapshot IDs, limitations and timestamps in the existing evidence packet.

The Brain then builds an initial understanding of creator identity, channel positioning, content patterns, audience signals, stated goals, channel level and trajectory. Separate observed facts, creator-stated intent and AI hypotheses. Numeric claims must remain evidence-bound. The conversational flow asks 2–6 adaptive questions, prioritizing unknown creator intent rather than asking for facts already established by reliable evidence.

## 13. Decision and outcome learning

Every recommended game-plan action should be linked to its evidence, creator decision, execution state, expected success metric and review checkpoint. At review, compare observed outcomes with the baseline while accounting for time windows, seasonality, format and distribution differences. Record what changed and adjust future recommendations; correlation must not be represented as proven causation.

## 14. Implementation status and boundaries

The staged package has been relocated into canonical source locations. The current foundation includes the profile contract and validator, deterministic profile builder, provenance-aware adaptive question selector, resumable guided-state service, prompt set, governed JSON model routing, first-run VT-SYNC category preset, and first-run comment-consent capture. The first-run Brain bootstrap now selects the ten strongest performers plus ten newest uploads and can collect comment threads/replies when explicit first-run consent is present and the ViewTube comments control is not blocked. Commenter display names are intentionally not retained. Community-post ingestion remains deferred because a supported read producer has not been verified. The connected first-run path now includes the conversational question UI, evidence-validated profile, starter game plan and initial report surface (see Section 16). The durable decision/outcome loop remains a subsequent integration; runtime validation with real connected channels and Gemini credentials is still required.

Do not assume the candidate model is available just because it appears in the registry. Keep credentials in the existing browser-local provider flow; do not introduce server-side credential storage. Preserve channel-scoped profile data, legacy keys, creator corrections and all existing evidence provenance.

## 15. First-run sync preset and controls

The canonical first-run dataset preset is exposed through the VT-SYNC category registry and the sync toolbox's Recommended selection. It includes channel metadata, uploads inventory, video metadata and analytics, channel totals, daily metrics, traffic overview, audience demographics, country geography and creator content type. The preset is intersected with the validated visible registry so disabled/unvalidated categories cannot be requested accidentally. Revenue source and ad type remain opt-in.

Comment-thread collection is a separate permissioned read path, not a VT-SYNC category. The first-run permissions step captures an explicit local/server-resumable consent bit; the Brain bootstrap passes it to the existing audience evidence collector. The ViewTube comments control can still block collection. No comment read is triggered solely because a control is set to "confirm".


## 16. Guided conversation and first-read report integration

The connected-channel first-run state machine now advances through a dedicated `creator_conversation` step before marking onboarding complete. Sample mode remains an explicit, labelled skip path. The onboarding host remains open for both `not_started` and `in_progress` account rows so server progress updates do not dismiss an active conversation.

The initial conversation selects four questions by default (bounded to 2–6), reuses the canonical channel-context question registry, and asks creator-intent questions even when analytics can only suggest a hypothesis. Gemini may rewrite the selected questions conversationally and provide neutral answer chips; the exact selected question IDs and all evidence references are validated. When model access is unavailable or output is invalid, canonical question text remains available.

Answers and guided state are saved in the existing first-run onboarding context. The account snapshot now returns that private context so a new device can resume the selected questions, answers and generated artifacts. Restored question and report payloads are shape-checked before rendering.

The evidence packet carries the ten highest-ranked videos using the shared multi-signal Brain performance scorer plus the ten most recent uploads. It includes channel identity/description, lifetime baselines, available video titles/thumbnails/descriptions/tags/statistics, aggregate age/gender and geography segments, new/returning viewer segments, and explicitly consented comment threads/replies. Commenter display names are not retained. Cache, VT-SYNC, and Brain evidence must match the connected channel ID before use.

After the creator answers, the existing creator profile builder generates an evidence-bound profile with deterministic fallback, numeric-claim audit and one repair attempt. The profile prompt receives structured channel evidence, audience analytics and sync limitations. Top-video ranking uses the same shared performance score as the first-run Brain evidence collector. Trajectory consumes the existing `buildCurrentCanonicalAnalyticsInsights` daily-data findings, which validate channel identity and dataset provenance. The initial report distinguishes evidence confidence from hypotheses and displays verified channel totals, aggregate audience signals, available top-video context, recent upload cadence and trajectory; missing time-series data remains `insufficient_data` rather than a fabricated trend.

The generated profile is also mapped into the existing `ChannelContextProfile` contract and persisted through `creatorProfileSync`. Explicit current creator answers take precedence, existing manual preferences are preserved, and pending local profile edits are used as the merge base. The report states whether the shared channel context is synced, queued locally, or needs conflict review; it never labels a queued/offline write as durable.

A 3–5 step starter game plan is generated through the governed Brain JSON gateway and validated against known evidence IDs, supported YouTube Studio surfaces and 7–28 day review windows. Invalid or unavailable model output falls back to a deterministic, evidence-linked starter plan. This plan is an initial recommendation, not a forecast. Decision tracking, execution status, review outcomes and recommendation adjustment remain the next product layer.

Community-post ingestion remains deferred until a supported, permissioned read producer is verified. Live connected-channel verification, full CI and real-key model smoke tests remain required before this implementation is certified for release.
