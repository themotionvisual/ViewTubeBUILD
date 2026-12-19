# Phase C plan and status (2026-12-18)

**Status:** STARTED. One server foundation added (not routed); wiring and UI are not done. Written from source reads of the default branch; nothing here has been run locally.
**Related:** tasks/ai-brain-evidence-completion/plan.md; tasks/ai-brain-evidence-completion/phase-a-b-receipt.md; PR #211.

## What already exists on the server

`server/brain-intelligence-store.mjs` already persists, per authenticated user and channel: Brain events, lifecycle observations, learning records (with identity-conflict checks and advisory locks) and the channel profile (`viewtube_brain_channel_profiles`, revision compare-and-swap, `durable: false` in memory mode). Phase C does not rebuild these.

## What is still browser-local

Brain controls, style profiles, the working-context lock, the outcome ledger (500 record cap) and the trace sink (per the Dec 13 audit; not rechecked).

## Added in this PR (C1 foundation)

- `server/brain-settings-store.mjs`: one revision-checked record per user, channel and kind (`brain-controls`, `style-profile`, `working-context`). Save and delete take an expected revision and return a typed 409 on conflict. Delete keeps a tombstone so revisions stay monotonic. Memory mode reports `durable: false`. Payloads must be JSON objects under 256 KB.
- `server/brain-settings-store.test.mjs` and `.github/workflows/brain-settings-store.yml` (memory mode, runs after `npm ci --ignore-scripts`).
- It is not routed and no client uses it yet. PostgreSQL behavior is untested.

## C1: remaining durability steps

1. Add authenticated routes beside the existing channel-profile route, deriving user and channel from the session, never from the request body.
2. Add a client sync adapter that mirrors the profile sync client: local storage stays as cache and outbox; a queued write clears only when the response says `durable: true`; a 409 reloads the latest value.
3. Migrate existing local controls and style profiles with a dry run, an idempotent upload and a receipt. Keep the local copy until the server copy is verified.
4. PostgreSQL tests: restart durability, cross-user and cross-channel isolation, concurrent first writes, tombstone behavior.
5. Move the outcome ledger and trace sink to the existing learning-records and events tables; drop the 500 cap on the server side only.
6. Export and deletion paths for every record kind.

## A1 and B1 wiring (needs a local checkout with tests)

BrainOrchestrator is too large to edit safely remotely. Local steps:

1. In `runBrainTurn`, build the evidence array from `collectProducerEvidence({ analyticsBundle, creatorContext: savedAiBrainContext, project: input.project }, { channelId, projectId })` instead of calling `buildCreatorAnswerEvidenceRecords` directly. Keep the existing analytics evidence path, and keep one array for prompt, grade and turn snapshot.
2. Register required owners with `registerPromptEvidenceRequirement` for each production prompt, then call `evaluatePromptEvidenceReadiness` before generating. On `blocked`, return `describeEvidenceGap` instead of a model answer.
3. After rendering, call `buildPromptTurnProvenance` with `getEvidenceRecordsActuallyRendered` and store the result in turn metadata beside `promptEvidenceRecordIds`.
4. Update the equivalence test to cover the prompt version.
5. Fill `ChannelContextGraphBuilder` evidence ids from the same records.

## C2: creator-facing UI

Channel Knowledge page in BrainControlsPage using `buildKnowledgeReviewEntries`, `buildKnowledgeActionRequest` and `buildEvidenceLabels`; evidence trace explorer; evidence pinning; working-context bar; effective-access receipts per turn. Verify at desktop and phone widths.

## C3: learning loop

Feed outcomes (EV-08) into evaluation and learning-candidate governance; feedback buttons that feed evaluation, never memory directly; AI Brain Briefing after the first four producers are live.

## Not verified

No local test, typecheck or PostgreSQL run exists for any Phase A, B or C file.
