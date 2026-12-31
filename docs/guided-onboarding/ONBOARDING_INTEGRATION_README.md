# Guided Creator Onboarding: Flat Upload Package

All files in this package sit in ONE folder with no subfolders, so you can upload them together to the the canonical source locations on the actual default branch. Nothing here is organized into the repo's structure yet. A coding agent (prompt in Section 4) moves each file to its real location.

This README is named `ONBOARDING_INTEGRATION_README.md` so it does not overwrite the repository's own `README.md`.

## 1. File map (flat name -> final destination)

| File uploaded at repo root | Final destination |
|---|---|
| `CreatorOnboardingProfile.ts` | `src/services/brain/CreatorOnboardingProfile.ts` |
| `CreatorOnboardingProfileBuilder.test.ts` | `src/services/brain/__tests__/CreatorOnboardingProfileBuilder.test.ts` |
| `CreatorOnboardingProfileBuilder.ts` | `src/services/brain/CreatorOnboardingProfileBuilder.ts` |
| `ONBOARDING_REFERENCE.md` | `docs/guided-onboarding/ONBOARDING_REFERENCE.md` |
| `OnboardingPrompts.ts` | `src/services/brain/onboarding/OnboardingPrompts.ts` |
| `firstRunSyncPreset.ts` | `src/features/vt-sync-local/upstream/firstRunSyncPreset.ts` |
| `gemini-pin.patch.txt` | `docs/guided-onboarding/gemini-pin.patch.txt` |
| `guidedOnboarding.test.ts` | `src/services/onboarding/__tests__/guidedOnboarding.test.ts` |
| `guidedOnboarding.ts` | `src/services/onboarding/guidedOnboarding.ts` |
| `guidedQuestions.ts` | `src/context/guidedQuestions.ts` |
| `onboardingGeminiConfig.ts` | `src/services/brain/onboarding/onboardingGeminiConfig.ts` |
| `ONBOARDING_INTEGRATION_README.md` | `docs/guided-onboarding/ONBOARDING_INTEGRATION_README.md` |

No destination replaces an existing file. If one already exists, stop and report it; do not overwrite. Create missing folders (`src/services/brain/onboarding/`, `docs/guided-onboarding/`, and `src/services/onboarding/__tests__/` if absent).

## 2. Edits required in existing files

All additive. `gemini-pin.patch.txt` has the sketch.

1. `src/services/gemini.ts`, `generateBrainJsonObject` (about line 4987): add optional `model?: string` and `generation?: { temperature?: number; maxOutputTokens?: number }` to the input. Compute `modelId = input.model ? resolveGeminiModel({ preference: input.model, capability }).served : getActiveModel(capability)` with `capability = input.capability || "thinking"`. Use `modelId` in `generateContent`, and spread `input.generation` into `config`.
2. `src/services/brain/runtime/BrainModelGateway.ts`: add the same two optional fields to `BrainJsonGenerationInput`.
3. `src/services/brain/runtime/BrainJsonTask.ts`: add them to `BrainJsonTaskRequest` and forward them in the `gateway.generateJsonObject({...})` call.

Existing tests must still pass; the new fields are optional.

## 3. Verify before finishing

- Every id in `FIRST_RUN_SYNC_CATEGORIES` exists in `syncCategoryRegistry.ts` (all ten did at packaging time).
- Every question id in `guidedQuestions.ts` exists in `channelContextQuestions.ts` (all did). `ChannelContextQuestion` has `title`, not `text`; map `title` to `canonicalText` for the question prompt.
- `gemini-3.8-flash` is in `GEMINI_MODEL_REGISTRY` with `analysis` and `selectable: true` (`assertOnboardingModelUsable()` checks). Its availability is `unverified`; certify with one live call per prompt.
- Prompt families `analytics` and `strategy` exist in `BRAIN_PROMPT_FAMILIES`.
- Evidence id formats (`video:`, `channel:`, `answer:`, `correction:`) match what `OnboardingBootstrap.ts` emits; if not, adapt `buildEvidenceIndex`, never weaken validation.
- Staged tests use Vitest syntax; match the repo's runner.
- Run the repo's scripts for type-check, the new tests, the full suite, and lint.

Not built yet: the chat UI, sync progress wiring, `FirstReport.tsx`, the game-plan caller for `GAMEPLAN_SYSTEM`, and the feature flag. Inspect `src/flags/featureFlags.ts` first: flags there are capability flags that must stay 1:1 with `src/features/capabilities/registry.ts`.

## 4. Agent prompt

Copy everything in the block below into a coding agent that has write access to this repository.

```
You are a coding agent with write access to this repository. Work on a new branch off `fix/studio-controls-regression-recovery-2026-10-31` named `feature/guided-creator-onboarding-foundation-2026-12-30`. Do not push to main directly and do not force-push.

GOAL
Integrate the staged files that were uploaded flat (no subfolders) at the repository root into the real source tree, apply three small edits to existing files, make the type-check and tests pass, and then make sure no staged files remain at the repo root.

RULES
- Read `ONBOARDING_INTEGRATION_README.md` first (repo root). It contains the file map, the required edits, and the verification list. Follow it.
- Never overwrite an existing file. If a destination already exists, stop and report the conflict instead.
- Do not modify files outside the table in the README except the three existing files named in Section 2 (`src/services/gemini.ts`, `src/services/brain/runtime/BrainModelGateway.ts`, `src/services/brain/runtime/BrainJsonTask.ts`) and, only if needed to fix an import path, the staged files themselves.
- Keep edits to existing files minimal and additive (optional fields only). Existing behavior must not change.
- Do not weaken validation (evidence-id checks, numeric-claim audit, hypothesis rules) to make tests pass. Fix inputs or adapters instead.
- Do not invent APIs. Before using any symbol, confirm it exists by searching the repo.
- Do not run destructive commands (no `git reset --hard`, no deleting unrelated files).

STEPS
1. Inspect the repo root, `package.json` scripts, the test runner, and the existing folders named in the README file map. Report anything that differs from the README.
2. Create the new folders if missing: `src/services/brain/onboarding/`, `src/services/onboarding/__tests__/` (check first; it may exist), `src/services/brain/__tests__/` (exists), `docs/guided-onboarding/`.
3. Move each flat file from the repo root to its destination per the README table (the file names are unique; use `git mv`). Do not touch any other root file.
4. Apply the three edits from README Section 2 to the existing files. Search for `generateBrainJsonObject`, `BrainJsonGenerationInput`, and `BrainJsonTaskRequest` to locate them. Preserve formatting and existing style.
5. Run the verification checks in README Section 3. Fix mismatches (ids, import paths, field names such as `title` versus `canonicalText`) in the NEW files only.
6. Run type-check, the new tests, the full test suite, and lint. Fix failures caused by this change. If a failure is pre-existing, show evidence (run it on a clean checkout of main) and leave it alone.
7. Confirm no staged files remain at the repo root, including `ONBOARDING_INTEGRATION_README.md` (move it to `docs/guided-onboarding/`),.
8. Commit in small logical commits (new modules, gemini pin edits, docs, cleanup). Open a pull request against main with a description that lists files added, files edited, verification output, and any open items.

REPORT BACK
- Final file tree of everything added or changed.
- The exact diff of the three edited existing files.
- Output of type-check, tests, and lint.
- Any deviations from the README and why.
- A list of what remains unbuilt (UI, report view, game-plan generator, feature flag), as described at the end of README Section 3.
```

## 5. Model and prompts at a glance

- Pinned model: `gemini-3.8-flash` (fallback `gemini-3.1-pro-preview` for unsupported-model or transient errors only).
- Registry marks the model availability as `unverified`: certify with one live call per prompt before launch.
- Prompts: welcome and questions, profile, game plan, correction, chart captions (all in `OnboardingPrompts.ts`).
- Full details: `docs/guided-onboarding/ONBOARDING_REFERENCE.md`.


## 6. Integration record

The staging files are relocated to canonical source locations on the actual default branch. This package is an implementation foundation, not proof of a complete production flow. The first connected sync must reuse canonical VT-SYNC and Brain evidence systems. Community-post ingestion remains blocked on a verified supported producer; comment-thread ingestion must honor the existing explicit user-control confirmation. Do not promote inferred audience or creator traits to facts. Keep model availability marked unverified until a real key has passed a live smoke test for each prompt.
