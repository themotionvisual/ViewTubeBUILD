# AI Brain Evidence and Channel Knowledge Completion Plan

**Status:** DRAFT - plan only; no code changed by this document
**Created:** 2026-12-16
**Scope:** Phase 0 (reconcile and baseline) and Phase 1 (evidence foundation), plus the 21 selected ideas scheduled into later phases
**Companion:** docs/brain/EVIDENCE_SOURCES_REGISTRY.md
**Related review:** docs/brain/BRAIN_EVIDENCE_PIPELINE_REVIEW_AND_COMPLETION_PLAN_2026-12-19.md — source-backed review and agent implementation brief for completing the producer-to-orchestrator path and exact turn evidence receipt. This is guidance, not a parallel task ledger.

## Existing Work Checked (required by CONVERGENCE.md)

- docs/brain/EVIDENCE_UNIFICATION_PLAN.md - prompt/grade/record unification; code in EvidenceRecord.ts already contains selectEvidenceRecordsForPrompt and getEvidenceRecordsActuallyRendered. Treat as VERIFY, not rebuild.
- tasks/system-convergence/EVIDENCE-RECORD-DERIVED-SIGNAL-CONTRACT.md - contract; owner list is in code.
- docs/domains/brain/EVIDENCE_AND_CONTEXT.md - audit with gaps listed in the registry.
- tasks/ai-brain-quality/ (plan.md, todo.md, CAPABILITY-MAP.md, PHASES-0-2-EVIDENCE-CONTEXT-COMPLETION.md) - earlier Brain quality waves.
- docs/programs/INTEGRATED_APPLICATION.md - Brain / AI convergence and Evidence / Intelligence completion fronts.
- docs/architecture/PRODUCT_ARCHITECTURE.md - IDEA-* registry (IDEA-DASH-006, IDEA-PROJ-003/005/007, IDEA-AN-002/010, IDEA-SET-001/002, IDEA-GUIDE-003/008).

Classification: existing capability extension and consolidation. No new backend owner, store or ledger. Task identity is assigned by Task Authority, not this file.

## Selected ideas

| # | Idea | Phase |
|---|---|---|
| 1 | Evidence trace explorer | 1 |
| 2 | Extend EvidenceRecord producers beyond analytics-canon | 1 |
| 6 | Evidence pinning for projects, scripts, decisions | 1 |
| 9 | Editable Channel Knowledge page | 2 |
| 12 | Why-does-the-Brain-think-this link to knowledge entry | 2 |
| 13 | Style DNA from top videos, creator-confirmed | 2 |
| 14 | Rejected-directions memory per project | 2 |
| 15 | Knowledge export/import with per-entry privacy and AI-use permissions | 2 |
| 16 | Persistent working-context bar with lock | 2 |
| 21 | AI Brain Briefing (IDEA-DASH-006) | 4 |
| 22 | Feedback buttons feeding evaluation, never memory directly | 4 |
| 23 | Brain trace viewer | 1 (shares data with 1), UI in 2 |
| 24 | Performance decomposition (IDEA-AN-002) | 3 |
| 25 | Analytics-to-Brain learning pipeline (IDEA-AN-010) | 4 |
| 31 | Project Memory (IDEA-PROJ-005) | 3 |
| 32 | Project Intelligence Panel (IDEA-PROJ-007) | 3 |
| 33 | Dependency and blocker graph (IDEA-PROJ-004) | 3 |
| 34 | Post-publish learning loop (IDEA-PROJ-010) | 4 |
| 35 | Campaign and series grouping (IDEA-PROJ-008) | 3 |
| 48 | Ask ViewTube Guide and What-can-I-do navigator | 5 |
| 49 | Onboarding bootstrap with profile completeness | 2 |

## Phase 0 - Reconcile and baseline

Goal: know exactly what is done, partial or missing before changing code. Output is documents and a recorded baseline. No production code changes.

### 0.1 Safety refs (per CLAUDE.md loss-safety pattern)

- Tag main: pre-evidence-completion-2026-12-16.
- Branch pointer: snapshot/pre-evidence-completion-HEAD-2026-12-16.
- Preserve any uncommitted work as refs/snapshots/local-edits-2026-12-16.

### 0.2 Baselines

Record in the PR body: npm run lint:runtime error count (about 1,800 known), typecheck result, and results of the focused tests: BrainEvidenceContract, EvidenceRecord.prompt-rendering, PromptEvidenceIntegrity, BrainContextBroker.evidence, BrainContextResolution, CreatorAnswerEvidence.scope, EvidenceIntelligenceResolver, EvidenceLineageDiagnostics, evidenceLink.

### 0.3 Reconciliation register

Verify each row against current code and mark CONFIRMED, PARTIAL or MISSING with file and line evidence.

| Item | Expectation from docs/code read | Check |
|---|---|---|
| Prompt = graded = recorded evidence | Implemented seam; turn metadata carries evidenceRecords, promptEvidenceRecordIds, evidenceRecordQuality | Run equivalence test; add one if absent |
| Ten-state vocabulary | Present in EvidenceRecord.ts | Confirm schema JSON matches |
| Missing metrics recorded | projectCanonicalEvidenceRecords emits :missing records | Confirm test coverage |
| Observation vs capture time (F1) | observedAt null by design | Decide whether source timestamps exist in VT-SYNC |
| Producers beyond analytics-canon (F4) | None found | Confirm by repo-wide search |
| Evidence scaffold APIs | scaffold:// calls | Reachability check; unify or remove |
| Context graph evidenceIds | Empty | Confirm |
| Persistence of context, controls, style, ledger, trace | localStorage | Confirm each key and cap |
| capability-evidence-map.json | Stale (2026-10-15) | Regenerate |
| Unreachable Brain modules | Dec 3 report: 9 without importers, 35 files import gemini.ts directly | Re-run reachability |

### 0.4 Deliverables

1. Completed register (this file, updated, plus a one-line status per row).
2. Registry rows in docs/brain/EVIDENCE_SOURCES_REGISTRY.md checked against code; status column corrected.
3. Candidate tasks submitted to Task Authority with CAP IDs (CAP-BRAIN-EXPERIENCE, CAP-CREATOR-CONTEXT, CAP-EVIDENCE-INTELLIGENCE, CAP-OUTCOME-LEARNING).
4. A conversation intake record under tasks/conversation-intake/ if this work continues across threads.

### 0.5 Exit criteria

- Every register row has a verified status and evidence.
- Baseline numbers recorded.
- Phase 1 scope adjusted for anything already done.

## Phase 1 - Evidence foundation

Goal: one trustworthy evidence path, more than one producer, and a way for creators to see and keep evidence. Each step is a small PR into main from a feature branch.

### 1.1 Verify unification (small PR, mostly tests)

- Add or confirm one test asserting that for a turn, prompt-rendered records, graded records and persisted turn metadata are the same set.
- Confirm getEvidenceRecordsActuallyRendered drives what is graded when clipping happens.
- Resolve the open questions in EVIDENCE_UNIFICATION_PLAN section 10 and mark them resolved there.
- Acceptance: test green; golden suite unchanged or deliberately re-baselined.

### 1.2 Producer interface and first new producers (idea 2)

- Add a thin EvidenceProducer contract (owner, project(input) -> EvidenceRecord[], scope rules) next to EvidenceRecord.ts. It projects; it never stores.
- Producer A, creator-confirmed: project channel-context answers as USER_PROVIDED records; use their IDs to fill ChannelContextGraphBuilder evidenceIds.
- Producer B, project: project BrainProjectContext stage, decisions and requirements with projectId and contentBuildId.
- Producer C, outcomes: project BrainOutcomeLedger entries with checkpoint and window.
- Defer comments, transcript, vault, publishing, experiment, research to a later pass after privacy controls are checked.
- Rules: fail closed on channel/project scope mismatch; missing is MISSING; model output is never evidence.
- Tests per producer: scope, freshness, missing-not-zero, isEvidenceRecord guard, prompt rendering.
- Acceptance: BrainEvidenceQuality grades mixed-owner arrays; comparability guard rejects cross-owner numeric comparisons unless metric context matches; registry rows EV-02, EV-06, EV-08 updated.

### 1.3 Evidence trace explorer (ideas 1 and 23, data layer)

- Read-only view model over completed-turn metadata: records used, omitted sections, quality grade, model identity, trace id.
- Follow docs/brain/ui-coverage/01-evidence-explorer.md; reuse EvidencePanel and the existing drawer. No new store.
- Show missing and stale records explicitly. Link each answer reference to its record using evidenceLink.
- Acceptance: for a real turn, a creator can open the explorer from the answer and see exactly the records the model saw. Visual inspection at desktop and phone widths; screenshots analyzed, not just captured.

### 1.4 Evidence pinning (idea 6)

- A pin is a reference (record id, sourceSnapshotId, owner, pinnedAt, note) attached to a Project or ContentBuild. It does not copy values as truth.
- Show the pinned record's current freshness; warn when the source snapshot has moved on.
- Reuse project-scoped storage; confirm the owner in Projects/ContentBuild authority before coding.
- Acceptance: pin, reload, see the pin with freshness; delete the pin; a deleted source record shows as unresolved, not removed.

### 1.5 Strengthen claim linking

- Make numeric claim matching in evidenceLink.ts aware of unit, scale (K/M, percent) and timeframe.
- Add false positive and false negative cases.
- Acceptance: new cases green; existing evidenceLink tests unchanged.

### 1.6 Governance close-out

- Update docs/brain/EVIDENCE_SOURCES_REGISTRY.md for each shipped producer.
- Regenerate governance/convergence/capability-evidence-map.json.
- Update docs/brain/AI_BRAIN_MASTER_RESOURCE.md with a short status note.
- Record receipts per docs/governance/VERIFICATION.md.

### Phase 1 exit criteria

- At least three declared owners produce records in production code.
- Prompt, grade and record equivalence is test-proven.
- Creators can inspect a turn's evidence and pin records to a project.
- No new parallel store, ledger or Brain.

## Verification

- Run focused Brain and evidence tests, typecheck and production build; compare lint to the baseline, not to zero.
- Run the app: ask the Brain a project question, open the explorer, pin a record, reload.
- Inspect screenshots on desktop and mobile; confirm each acceptance check by hand.

## Rollback

Each PR reverts independently. Producers are additive projections; pins are references. No migration or backfill.

## Risks

- Scope leakage across channels or projects: mitigated by fail-closed scope checks and tests.
- localStorage limits for pins and ledgers: do not add large new local stores; prefer existing project storage.
- Privacy: comments and transcripts stay deferred until Brain controls and redaction are confirmed.
- Large shared files: keep commits narrow.

## Later phases (scheduled, not specified here)

- Phase 2 Channel knowledge and context: ideas 9, 12, 13, 14, 15, 16, 23 (UI), 49.
- Phase 3 Workflow continuity: ideas 24, 31, 32, 33, 35.
- Phase 4 Learning closure: ideas 21, 22, 25, 34.
- Phase 5 Certification and guide: idea 48.
