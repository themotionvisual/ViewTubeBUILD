# Guided Creator Onboarding: Reference and Resources

Version 1 | Status: draft | Model: `gemini-3.8-flash` (pinned)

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
