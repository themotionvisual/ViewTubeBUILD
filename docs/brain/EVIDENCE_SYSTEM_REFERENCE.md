# Evidence System Reference

**Class:** REFERENCE
**Status:** ACTIVE — describes code shipped on `feature/evidence-system-completion` at commit `9390589`
**Production Date:** 2026-12-23
**Last Edited:** 2026-12-23
**Concern:** how recorded state and external research become evidence the Brain can assess, question and act on
**Owner:** Brain / Evidence
**Parent authorities:** docs/domains/BRAIN.md; docs/brain/EVIDENCE_SOURCES_REGISTRY.md; tasks/system-convergence/EVIDENCE-RECORD-DERIVED-SIGNAL-CONTRACT.md
**Verification:** `npm run verify:evidence` (8 suites, 76 tests) plus `node scripts/audit/evidence-registry-governance.mjs`

This document explains the evidence system as built: what it collects, how each stage transforms or refuses data, where the stages are called, and what is deliberately still missing. It is a description of current behaviour, not a plan. The owner-by-owner inventory lives in the Evidence Sources Registry; this document explains the machinery that consumes it.

## 1. The model in one view

```
owner's own data (ledger, transactions, assets, plans, citations)
  -> producer: projection into EvidenceRecord, never a copy of the store
  -> intake: one read per source per turn, with an explicit read status
  -> render: a bounded prompt section plus the exact records that survived it
  -> assess: per-owner dossiers, cross-links, one verdict, plain-language meaning
  -> gate: task profiles that cannot be answered without a source answer from the gap
  -> questions: the specific questions that would close the gap
  -> bridge: a proposal either cites usable records or is refused with a reason
```

Two rules shape everything below. Evidence is a projection, never a second store, so a record can always be traced back to the owner's data. And missing is never zero: an unread source, an empty source and a source reporting "unknown" are three different facts and the system keeps them apart.

## 2. A turn, stage by stage

The Brain runs these stages in order for every turn. Each stage can only narrow what the next one sees, never widen it.

1. **Intake** (`resolveBrainEvidenceIntake`, `BrainEvidenceIntake.ts`) reads every recorded-state source once and returns a frozen packet of producer inputs plus a read status per source. Called from `BrainOrchestrator.ts` around line 587 with the turn's channel, project, content build and Brain controls.
2. **Rendering** (`resolveProducerEvidenceSection`, `BrainProducerEvidence.ts`) applies the Brain controls, runs each producer, filters records to the requested channel, and fits the survivors into a character budget, returning text, the records actually rendered, and omission codes.
3. **Assessment** (`assessBrainEvidence`, `BrainEvidenceAssessment.ts`) judges the whole packet: dossiers per owner, cross-links between records, a verdict and meaning statements.
4. **Readiness** (`evaluateTaskEvidenceReadiness`, `BrainTaskEvidenceRequirements.ts`) checks the selected task profile's required owners. A blocked result short-circuits the model call entirely.
5. **Questions** (`planBrainEvidenceQuestions`, `BrainEvidenceQuestions.ts`) turns the readiness result into concrete questions the creator can act on.
6. **Receipt** (`recordEvidence` on the turn's question trace) records which evidence ids were returned, which owners are missing, and the full record list, so the turn can be audited later.

The orchestrator keeps one array, `assessedEvidenceRecords`, that feeds the trace, the assessment and the readiness gate together, so all three describe exactly the records the model was shown rather than three independent reconstructions.

## 3. The record contract

`EvidenceRecord` in `src/services/brain/EvidenceRecord.ts` is the only shape that crosses stage boundaries. The fields that matter most:

| Field | Meaning |
|---|---|
| `id` | Stable identity. Producers derive it from the owner's own identity so the same fact keeps the same id. |
| `owner` | One of the eleven declared owners. A producer may only emit its own owner. |
| `sourceRef`, `sourceSnapshotId` | Where the fact came from, and which snapshot of it. |
| `channelId`, `projectId`, `contentBuildId`, `videoId`, `assetId` | Scope. Scope mismatch fails closed. |
| `metric`, `value`, `unit`, `aggregation`, `window` | The measured or recorded quantity and its frame. |
| `observedAt`, `updatedAt`, `freshness` | When it was true, and whether the system still believes it (`fresh`, `stale`, `unknown`). |
| `epistemicState` | How the fact is known: `KNOWN`, `OBSERVED`, `CALCULATED`, `USER_PROVIDED`, `INFERRED`, `HYPOTHESIS`, `ESTIMATE`, `STALE`, `MISSING`, `CONFLICTING`. |
| `confidence`, `coverage`, `availability` | How much weight the record can carry. |
| `missingness`, `limitations` | Why the record is incomplete, in words the model can read. |
| `provenance` | `evidenceIds` this record rests on, plus `sourceRoute` and `sourceVersion`. |

Three invariants are enforced rather than documented. A `MISSING` record may not carry a value, because missing is not zero. A producer may not emit a record outside its own required scope. And a record from another channel is dropped, not silently relabelled.

`formatEvidenceRecordForPrompt` renders one record into the single line the model sees. That same function is what receipt checks compare against, so there is no second rendering path that could disagree.

## 4. Sources and their status

Eleven owners are declared. Eight are live, meaning a producer exists, a producer test passes, the per-turn intake supplies it, and the registry documents it. Three are deferred with reasons recorded in `EvidenceProducerRegistry.ts`.

| Owner | Status | What is projected | Gate and scope |
|---|---|---|---|
| `analytics-canon` | live | VT-SYNC canonical analytics | Analytics control; channel scope |
| `creator-confirmed` | live | Creator's own channel-context answers as `USER_PROVIDED` | Channel scope |
| `project` | live | Project plan fields only (title, topic, format, planned date, audience) | Projects control; channel scope |
| `research` | live | One record per external citation | No scope by design; channel-less |
| `outcomes` | live | Recorded workflow outcomes, newest 20, summaries not copied | `enabled && personalization`, plus a project |
| `publishing` | live | Publish transactions and ContentBuild metadata-change history | Publisher control, verified build-to-channel binding |
| `vault` | live | Vault asset metadata (name, kind, last updated) | Vault control; project scope, channel inherited from it |
| `comments` | deferred | Would project collected comment packets | Blocked on privacy, redaction and capture-to-delete verification |
| `transcript` | deferred | Would project time-ranged transcript records | Storage owner not yet traced; same privacy gate |
| `experiment` | deferred | Nothing to project | No experiment store exists; the event types are declared but never emitted |
| `youtube-read` | live | Imported channel identity/profile fields, catalog inventory counts, query-relevant/recent video metadata (including full descriptions and content/policy flags), and playlist metadata | Read from channel-scoped canonical sync IndexedDB stores; gated by the Brain analytics control; Analytics API metrics remain in analytics-canon. Prompt selection remains bounded and query-ranked |

Coverage is code, not prose. `EVIDENCE_OWNER_COVERAGE` holds one entry per owner with a status and a reason, and the governance audit fails when a live owner lacks a producer file, a test file, or a matching registry row.

## 5. Intake: one read, honest status

`resolveBrainEvidenceIntake` returns `{ inputs, sources, contentBuildId, projectId }`. Each entry in `sources` carries an owner, a status, a record count, an optional reason and an optional label.

| Status | Meaning |
|---|---|
| `available` | The source was read and returned items. |
| `empty` | The source was read successfully and had nothing. This is evidence of absence. |
| `not_scoped` | The question does not apply this turn, for example no active project or a disabled control. |
| `unavailable` | A precondition failed, for example the content build belongs to another channel. |
| `failed` | The read threw. The reason is preserved. |

The distinction between `empty` and `not_scoped` is the whole point of the module: a creator who has never published should not be described the same way as a creator whose publish history could not be read. A failed read supplies nothing and is never converted into an empty success. Publishing reports two labelled rows, `publish_transactions` and `metadata_history`, because it has two independent sources.

The returned inputs object is frozen. Both context builds in a turn therefore observe the same snapshot, so nothing later in the same turn can add or change a source.

## 6. Rendering and the budget

`resolveProducerEvidenceSection` is the only path from producer inputs to prompt text. It returns `{ text, records, omittedSections }`.

- Controls are applied before collection, so a disabled control removes an owner's records rather than hiding a label.
- Records are filtered to the requested channel; any record that fails the filter adds `producer_evidence_channel_mismatch`.
- The budget defaults to `MAX_PRODUCER_EVIDENCE_CHARACTERS` (3000). Oversized records are skipped whole rather than clipped, because a half-rendered provenance line is worse than an absent one.
- When records exist but none fit, `producer_evidence_does_not_fit` is reported.
- A missing channel yields `producer_evidence_unscoped` and no text.
- Each gated owner that was suppressed contributes `producer_evidence_<owner>_disabled`.

The `records` array contains exactly the records whose rendered line appears in `text`. That equality is what makes a receipt trustworthy, and the integration test asserts it through `getEvidenceRecordsActuallyRendered` rather than a private substring check.

## 7. Assessment: one verdict over the whole packet

`assessBrainEvidence({ records, requiredOwners, expectedChannelId })` returns an `EvidenceAssessment` with per-owner dossiers, cross-links, a verdict, a value line and meaning statements.

**Dossiers.** Each owner present gets usability `usable`, `thin`, `stale`, `conflicting` or `missing`, computed from its records. A source needs at least two usable records (`MIN_USABLE_RECORDS_PER_SOURCE`) before it can carry a claim alone; below that it is thin.

**Cross-links.** Every `provenance.evidenceIds` reference is classified `resolved`, `dangling` or `self`. Dangling references are counted, not hidden, because a record citing something absent from the packet is a weaker record than one whose support is visible.

**Verdict precedence**, in order:

1. `contradictory` — any conflicting dossier or any required owner in conflict.
2. `insufficient` — a required owner has no non-missing evidence, or every dossier is missing.
3. `partial` — any stale or thin source, a degraded required owner, or an unresolved reference.
4. `complete` — none of the above.

Contradiction outranks insufficiency deliberately. Telling a creator to add more data when their real problem is that two sources disagree would be misleading.

**Meaning** is plain language the model can use directly, for example "Missing sources: publishing; claims that depend on them cannot be supported." Only categories that actually apply produce a statement.

## 8. The readiness gate

`TASK_EVIDENCE_REQUIREMENTS` declares which owners a task profile cannot be answered without:

| Task profile | Required owners |
|---|---|
| `analytics` | `analytics-canon` |
| `best_video_autopsy` | `analytics-canon` |
| `seo` | `analytics-canon` |
| `publishing` | `publishing` |

Every other profile stays unconstrained on purpose. A creator with nothing connected must still get strategy, drafting and planning help; widening this table widens what the Brain refuses to answer, so it is a product decision rather than tuning.

`evaluateTaskEvidenceReadiness` returns `blocked`, `degraded`, `ready` or `unconstrained`. Only `blocked` changes behaviour: the orchestrator replaces the model answer with `describeEvidenceGap(readiness)`, sets `fallbackReason = "insufficient_evidence"`, and skips the model call. Degraded evidence still answers, with the weakness visible in the assessment.

## 9. Questions

`planBrainEvidenceQuestions({ channelId, readiness, answeredIntakeFields })` returns `{ channelId, questions, blockedOwners, degradedOwners }`. Each question names its owner, one of three kinds, a rationale, a next step and a priority.

| Kind | Meaning |
|---|---|
| `creator_answer` | Answerable in text; carries the `AiBrainCreatorProfile` field the answer is stored in. At most three of these (`MAX_CREATOR_ANSWER_QUESTIONS`). |
| `connect_source` | Needs a connection or a sync, not an answer. |
| `record_outcome` | Needs the creator to record a workflow outcome. |

`OWNER_QUESTION_KIND` and `OWNER_NEXT_STEP_TEXT` are exhaustive records over all eleven owners, so adding an owner forces a decision about how its gap is closable instead of defaulting to a question nobody can answer.

`captureBrainEvidenceAnswer` stores an answer through the existing channel-context path and returns the resulting `USER_PROVIDED` record, so an answer becomes evidence in the same shape as everything else. Fields the creator has already answered do not generate a question again.

## 10. Research as an owner

Grounded research arrives as prose plus citations. `buildResearchEvidenceRecords` turns each citation into exactly one record:

- id `research:<url>`, `sourceRef` the url, `sourceSnapshotId` the citation id
- `owner: "research"`, `epistemicState: "KNOWN"`, `confidence: 0.6`
- `channelId: null` with `missingness: ["no_channel_scope"]`, because attributing an external fact to a channel would be the misattribution the contract forbids
- `observedAt` from a parseable access time, else null
- `freshness: "fresh"` only when the access time is within 30 days of the newest citation in the batch, otherwise `"unknown"`
- `provenance.evidenceIds` naming the citation, `sourceRoute` naming the citation source
- `limitations` always stating "External source; not measured channel performance." and, for wikipedia, "Community-edited source; verify before relying on specifics."

Uncited research text produces no record: text without a source is not evidence. Research records are assessed and recorded but are not added to the prompt evidence array, because they reach the model through their own research section; including them twice would double-count them in the prompt.

## 11. The action bridge

`proposeEvidenceAction({ proposal, records, assessment })` connects evidence to action without executing anything. It returns either a ready packet or a refusal naming the blocker.

Refusal order, each step unreorderable:

| Step | Check | Refusal reason |
|---|---|---|
| 1 | Required owners recomputed from the records: any conflicting | `contradictory_evidence` |
| 1 | Required owners recomputed from the records: any missing | `insufficient_evidence` |
| 2 | Assessment verdict contradictory and a conflicting record present | `contradictory_evidence` |
| 3 | A cited id absent from the records, or no cited ids at all | `unsupported_claim` |
| 4 | A cited record is `MISSING`, `STALE` or `CONFLICTING` | `insufficient_evidence`, or `contradictory_evidence` for a conflict |
| 5 | Otherwise | ready |

Two properties are worth stating plainly. Step 1 recomputes the required-owner check from the records rather than trusting the caller's assessment, so a stale assessment cannot bypass the gate. And step 4 refuses a cited-but-unusable record instead of dropping it, so a proposal is never quietly weakened.

A ready result calls `createSuperToolActionPacket` with the deduplicated cited ids as `evidence`, `missingInputs: []` and `approvalState: "pending"`. The bridge cannot produce `approved` or `not-required`, cannot catch a packet-creation error and call it success, and writes no storage of its own.

The bridge is tested but not yet wired into the answer flow, because deciding where a creator reviews a pending packet is a surface decision, not an evidence decision.

## 12. Integration points

| Location | What happens |
|---|---|
| `BrainOrchestrator.ts` ~587 | Intake resolved once per turn; frozen inputs shared by both context builds |
| `BrainContextBroker.ts` | Producer section rendered into the prompt within budget; rendered records captured for the receipt |
| `BrainOrchestrator.ts` ~815 | Research records built from the turn's citations |
| `BrainOrchestrator.ts` ~817 | Assessment over analytics, creator answers, producer records and research |
| `BrainOrchestrator.ts` ~824 | Readiness gate for the selected task profile |
| `BrainOrchestrator.ts` ~831 | Question plan from that same readiness result, no second storage read |
| `BrainOrchestrator.ts` ~876 | Blocked gap replaces the model answer; `fallbackReason` becomes `insufficient_evidence` |

The turn detail now carries `evidenceSourceReads`, `evidenceAssessment`, `evidenceQuestionPlan` and `researchEvidenceRecords`, so a stored turn can be explained after the fact without re-running any reads.

## 13. Governance and verification

`node scripts/audit/evidence-registry-governance.mjs` enforces the coverage table. It requires one owner per line in the exact declared shape, requires `producerFile` and `testFile` to exist for live and adapter-ready owners, and requires a matching row in `docs/brain/EVIDENCE_SOURCES_REGISTRY.md`. Current result: eleven owners, seven live, none adapter-ready, four deferred, no issues, no warnings.

`npm run verify:evidence` is the merge gate for evidence changes. It runs the eight evidence suites (76 tests) and then the governance audit. It intentionally leaves out the repo-wide typecheck, which fails today on files unrelated to this work (`src/studio-ui` test files and `src/views/CreatorVaultOS.tsx`); typechecking of changed files is verified separately. That omission is a deliberate, documented trade-off rather than an oversight.

The rule going forward: an owner may be live only when a shipped producer, a passing producer test, per-turn intake wiring and a matching registry row all exist. Anything less is adapter-ready and must say so.

## 14. Known limits

- Comments and transcripts still need a verified capture-to-delete path and dedicated evidence producers. Experiments still need a real experiment record store. Direct YouTube channel/video/playlist metadata now has a producer over canonical sync stores; analytics metrics remain owned by analytics-canon.
- Publishing and outcome records describe browser-local state. They are not server-authoritative and not reconciled against YouTube.
- Metadata-change records carry field names but not before/after values, by design.
- Vault assets carry no channel id, so their channel association is inherited from the project.
- Experiment evidence has no store to project from; the A/B thumbnail widget's scores are simulated and are not evidence.
- The action bridge has no surface yet, so no creator can currently review a pending evidence-backed packet.
- Research records are channel-less and therefore cannot support any claim about channel performance, only about the external world.

## 15. Adding a producer

To move a deferred owner to live:

1. Write the producer in `src/services/brain/`, projecting only the owner's own data and declaring its `requiredScope`.
2. Prove it with a producer test covering scope failure, missing-is-not-zero and any ambiguous-source case.
3. Add the input to `EvidenceProducerInputs` and call it from `collectProducerEvidence`.
4. Read it in `resolveBrainEvidenceIntake`, with an honest read status and its control gate.
5. Change its status and reason in `EVIDENCE_OWNER_COVERAGE`, keeping one entry per line.
6. Update its row and the current-decisions paragraph in `docs/brain/EVIDENCE_SOURCES_REGISTRY.md`.
7. Run `npm run verify:evidence`. The governance audit will catch a missing test, a missing registry row or a stale status before review does.

## 16. File map

| File | Role |
|---|---|
| `src/services/brain/EvidenceRecord.ts` | Record contract, epistemic states, prompt rendering, receipt filter |
| `src/services/brain/EvidenceProducer.ts` | Producer interface and fail-closed runner |
| `src/services/brain/EvidenceProducerRegistry.ts` | Coverage decisions, collection, required-owner checks |
| `src/services/brain/BrainEvidenceIntake.ts` | One read per source per turn, with statuses |
| `src/services/brain/BrainProducerEvidence.ts` | Control gating, collection, budget, omission codes |
| `src/services/brain/BrainEvidenceAssessment.ts` | Dossiers, cross-links, verdict, meaning |
| `src/services/brain/BrainTaskEvidenceRequirements.ts` | Which owners each task profile requires |
| `src/services/brain/PromptEvidenceReadiness.ts` | Readiness evaluation and gap sentences |
| `src/services/brain/BrainEvidenceQuestions.ts` | Question planning and answer capture |
| `src/services/brain/ResearchEvidence.ts` | Citation to record projection |
| `src/services/brain/BrainEvidenceActionBridge.ts` | Evidence-backed proposal or refusal |
| `src/services/brain/__tests__/EvidencePipelineIntegration.test.ts` | End-to-end proof of render, receipt and budget honesty |
