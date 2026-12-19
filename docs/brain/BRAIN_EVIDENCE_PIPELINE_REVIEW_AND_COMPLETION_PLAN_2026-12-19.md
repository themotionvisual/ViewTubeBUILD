# Brain Evidence Pipeline — Architecture Review and Completion Plan

**Class:** DOMAIN_REVIEW_AND_IMPLEMENTATION_GUIDANCE  
**Domain:** ViewTube Brain → Evidence & Context  
**Status:** REVIEW / RECOMMENDATIONS — not an implementation-completion receipt  
**Created:** 2026-12-19  
**Repository:** `ViewtubeConor/Viewtube`  
**Audited default-branch commit:** `7d8e2ab7af748842d0dad8023731b1b53d52919d`  
**Audited producer implementation:** PR #211 head `d938ea23aec39c55edbea8330b11c13b9ba10968`  
**Related merged work:** PRs #169, #171, #173, #180 and #219  
**Primary open implementation:** [PR #211 — Evidence producer registry](https://github.com/ViewtubeConor/Viewtube/pull/211)  
**Related merged registry work:** [PR #219 — Evidence system unification](https://github.com/ViewtubeConor/Viewtube/pull/219)  
**Parent authority:** [ViewTube Brain domain](../domains/BRAIN.md)  
**Subdomain authority:** [AI Brain Evidence & Context](../domains/brain/EVIDENCE_AND_CONTEXT.md)  
**Implementation programme:** [AI Brain Evidence and Channel Knowledge Completion Plan](../../tasks/ai-brain-evidence-completion/plan.md)

> This document preserves the architecture review and recommendations made on 2026-12-19. It is an evidence-backed review of the inspected code and GitHub state, not a claim that the proposed changes have been implemented or that the CI state remains current. Recheck the current default branch, PR heads and workflow runs before acting on any dated status below.

---

## 1. Executive assessment

The Brain evidence architecture is moving in the right direction, but the implementation inspected for this review is not yet a complete end-to-end evidence system.

The most important remaining gap is the connection between producer evidence and the normal Brain generation path. Producer adapters and broker support exist, but the orchestrator does not yet supply the producer inputs to its two context-building calls. Even after that connection is made, the turn receipt must preserve the exact producer records that survived final prompt rendering and were actually visible to the model.

The recommended near-term objective is:

**Complete one verified Brain turn that can prove exactly which analytics, creator-answer, project, publishing, outcome, metadata-history and Vault records were supplied to the model, and can reproduce those same records on a saved-evidence retry.**

Do not expand the feature surface until this vertical slice is reliable.

### What is strong

- A shared typed EvidenceRecord contract and canonical epistemic vocabulary.
- A clear separation between evidence owners and Brain projections.
- Existing prompt/grade/turn-record equivalence work for analytics evidence.
- Producer adapters for additional evidence owners.
- Explicit project, channel and ContentBuild scope.
- Distinctions between measured outcomes, creator workflow decisions, derived signals and model interpretation.
- Registry and CI governance work.
- Retry and turn-snapshot foundations.

### What remains weak or incomplete

- Producer evidence is not connected to the normal orchestrator path in the reviewed PR #211 snapshot.
- The two broker calls do not receive a shared producer-input snapshot.
- Producer records are not included in the complete persisted model-input receipt.
- The broker does not expose a complete final list of producer records after the global context budget is applied.
- The merged source registry and the PR #211 runtime producer registry need one explicit ownership relationship.
- Conflict, duplicate, unavailable-source and permission semantics need stronger fail-closed behavior.
- The parity guard introduced by PR #219 was documented as classification-only and still required a runtime consumer in the reviewed state.
- The PR #211 branch was substantially behind the default branch at the comparison snapshot.
- CI still had failures in the reviewed PR run.

This is an existing-capability extension and consolidation. It should not create a second Brain, evidence store, outcome ledger, analytics truth store, project system or task ledger.

---

## 2. Work already completed and its architectural contribution

The following PRs were inspected as part of the repository history and current evidence work:

| PR | Reviewed status | Contribution |
|---|---|---|
| [#169](https://github.com/ViewtubeConor/Viewtube/pull/169) | Merged | Channel context, evidence and knowledge integration foundation |
| [#171](https://github.com/ViewtubeConor/Viewtube/pull/171) | Merged | Evidence source registry and early completion plan |
| [#173](https://github.com/ViewtubeConor/Viewtube/pull/173) | Merged | Project evidence producer foundation |
| [#180](https://github.com/ViewtubeConor/Viewtube/pull/180) | Merged | EvidenceProducer contract and equivalence-test foundation |
| [#219](https://github.com/ViewtubeConor/Viewtube/pull/219) | Merged | Machine-readable source registry, generated registry documentation, registry governance and parity classification |
| [#211](https://github.com/ViewtubeConor/Viewtube/pull/211) | Open / draft at review snapshot | Outcome, publishing, metadata-change and Vault adapters; producer rendering and readiness; knowledge review actions; settings-store foundation |

The progression is sound: evidence should be typed, scoped, traceable and projected from canonical owners. The next step is not another parallel architecture; it is to complete the existing runtime path and preserve its evidence receipt.

---

## 3. Critical runtime gap: producer adapters are not wired into the orchestrator

### Finding

In the reviewed PR #211 implementation:

- `BrainProducerEvidence.ts` contains the producer collection/rendering mechanism.
- `EvidenceProducerRegistry.ts` describes producer coverage and dispatch.
- `BrainContextBroker.ts` accepts producer evidence and a producer project ID.
- `BrainOrchestrator.ts` has the active channel, project, ContentBuild, resolved creator context and creator-answer evidence needed to scope the producers.
- The orchestrator builds the Brain context twice.
- Neither of the two `buildBrainContextPack()` calls supplies the producer inputs.

This means the producer and broker layers are prepared, but the ordinary Brain generation path does not yet consume the new producers.

### Required design

Add one small producer-input resolver at the orchestrator boundary.

It should:

1. Resolve the active channel, project and ContentBuild once.
2. Resolve the effective channel-specific Brain controls once.
3. Read producer sources through their canonical owner APIs.
4. Validate the ContentBuild belongs to the active channel before using build-scoped records.
5. Preserve source-read status (available, empty, disabled, unavailable or failed).
6. Build one immutable producer-input snapshot.
7. Pass that exact snapshot to both `buildBrainContextPack()` calls.
8. Avoid re-reading the same source between the initial and later context builds.

The two broker calls may differ in supplementary context, such as niche knowledge or research, but the producer inputs for the same turn should remain identical unless the turn explicitly starts a fresh evidence collection.

### Proposed flow

```text
BrainOrchestrator
  ├─ active channel / project / ContentBuild
  ├─ effective channel-specific controls
  └─ resolveProducerInputs()  [once per turn]
       ├─ Project producer
       ├─ Outcomes producer
       ├─ Publishing producer
       ├─ Metadata history producer
       └─ Vault producer
             ↓
       immutable producer-input snapshot
             ↓
       buildBrainContextPack(initial, same inputs)
             ↓
       buildBrainContextPack(later, same inputs)
             ↓
       final rendered prompt evidence
             ↓
       model request + complete turn receipt
```

---

## 4. Canonical source APIs and scoping

The source investigation found existing APIs. The agent should use these instead of creating duplicate stores or exposing private storage internals.

| Source | Existing API | Required scope / caution |
|---|---|---|
| Outcomes | `listBrainOutcomes(channelId)` | Channel-scoped; browser-local ledger has a bounded record history |
| Publishing | `listPublishTransactions(contentBuildId)` | Verify the ContentBuild's channel before reading; approved-snapshot integrity failures must not become an empty list |
| Metadata history | `listContentBuildMetadataHistory(contentBuildId)` | Restrict to the verified active ContentBuild and channel |
| ContentBuild | `getContentBuild(contentBuildId)` | Use to verify build/channel ownership before projecting build-scoped evidence |
| Vault | `searchVaultForBrain(input)` | Current path reads controls without an explicit channel ID; fix channel-specific permission resolution |
| Project | `creatorContext.project` | Already typed as `AlgorithmProjectContext`; no separate shape conversion should be necessary |

### Project type compatibility

The creator-context envelope's project is already typed as `AlgorithmProjectContext`. The active project can be passed to the project producer after verifying its project and channel identity. Do not add a parallel project adapter merely to reshape a compatible type.

### Publishing identity

Publish transactions are keyed by ContentBuild rather than independently proving the active channel. Resolve the ContentBuild and verify its `channelId` matches the active Brain channel before using transactions or metadata history.

A missing or invalid approved publish snapshot is a source-integrity failure. It is not equivalent to a successful query returning zero transactions.

### Outcomes

Workflow outcomes are useful evidence of creator decisions and operational results. They are not automatically measured YouTube performance.

Keep the distinction between:
- creator accepted / rejected / corrected a recommendation;
- an operation completed or was abandoned;
- a video was published;
- measured audience performance was observed;
- an evaluation concluded that a result was comparable or insufficient.

Do not turn a creator's selection or rejection into a claim about CTR, retention, views or causal performance.

### Vault and channel-specific controls

The reviewed Vault search path calls `readBrainUserControls()` without a channel ID, which can fall back to the stored active-control channel. The broker resolves channel-specific controls from creator context.

These decisions can disagree in a multi-channel session.

The producer resolver must obtain the effective controls for the requested channel and use the same decision for both:
- whether the Vault source may be searched;
- whether Vault records may be rendered into the Brain prompt.

Do not search first under an ambiguous default channel and attempt to repair the permission decision later.

### Permission semantics

Explicitly reconcile the outcome producer's use of personalization and learning controls. The reviewed producer path checks enabled/personalization, while the controls also include `learnFromInteractions`. The intended permission contract must be documented and tested. Do not bypass a creator's learning preference through a neighboring permission.

---

## 5. Turn receipt: save IDs and full rendered producer records

### Finding

The orchestrator contains the important invariant:

> Single evidence array for prompt, grade, and turn snapshot — do not re-derive.

In the reviewed implementation, that invariant covers the analytics/creator-answer evidence array. It does not yet cover producer evidence rendered through the broker.

The reviewed snapshot paths preserve analytics evidence and creator-answer evidence, but do not preserve the full producer evidence that the model may receive.

This creates two records of what the model saw:
1. the existing graded analytics/creator-answer evidence saved with the turn;
2. producer evidence rendered by the broker but not saved as part of the complete turn receipt.

That breaks replayability and weakens debugging, citation validation and trust.

### Decision: store both IDs and complete rendered records

The turn receipt should store:
- producer record IDs for lookup and lineage;
- complete immutable rendered producer records for replay and audit;
- scope and capture metadata;
- omission/conflict/unavailable-source information;
- a producer fingerprint;
- the continuity mode used by the turn/retry.

IDs alone are insufficient because the source record may change, be deleted, be compacted or become unavailable. The saved turn must still preserve what the model received at that time.

Do not put ungraded producer records into the analytics grade array. Keep analytics quality grading and producer evidence integrity as separate but related dimensions.

### Suggested snapshot shape

This is a design illustration, not a requirement to duplicate an existing type if a suitable canonical DTO already exists:

```ts
interface PromptEvidenceSnapshot {
  promptId: string;
  promptVersion: number;
  capturedAt: string;

  analyticsRecords: EvidenceRecord[];
  analyticsRecordIds: string[];

  producerRecords: EvidenceRecord[];
  producerRecordIds: string[];

  omittedRecordIds: string[];
  unavailableSources: Array<{
    owner: string;
    status: string;
    reasonCode?: string;
  }>;

  analyticsFingerprint?: string;
  producerFingerprint?: string;

  channelId: string;
  projectId?: string | null;
  contentBuildId?: string | null;

  continuityMode: "initial" | "saved" | "fresh";
}
```

Use the existing turn metadata contract where possible. The important requirement is a single canonical snapshot, not this exact spelling.

### All snapshot consumers must agree

The exact final rendered producer evidence should flow through:
- `BrainModelInputSnapshot`;
- original model-input snapshot;
- retry model-input snapshot;
- completed turn metadata;
- fallback turn metadata;
- question/turn trace evidence;
- response evidence and citation validation;
- evidence explorer / “Based on” UI.

Do not independently rebuild these records at each persistence point.

### Saved-evidence retries

A retry in saved mode must reuse the exact saved producer records. It must not silently re-query current source stores and replace the evidence while claiming to retry the original turn.

A fresh-evidence retry may re-collect, but it must:
- identify itself as fresh;
- create a new evidence snapshot;
- preserve the original snapshot;
- make the difference visible in trace metadata.

---

## 6. Broker must return the evidence that survived the final global budget

The producer section resolver can select records within its own character limit. However, the overall Brain context builder applies a broader context budget.

A producer record that survives the local producer-section selection may still be removed or clipped when the final system instruction is assembled.

Therefore the broker must expose the exact producer records that survive the final system-instruction rendering and global budget.

Do not treat the pre-budget producer selection as proof that a record reached the model.

Use the existing rendered-evidence selection / `getEvidenceRecordsActuallyRendered()` mechanism as the starting point, but ensure it accounts for the final combined context and not only the producer subsection.

### Required invariant

**The producer records actually present in the final model input must equal the producer records recorded in the turn receipt and the records used for evidence provenance.**

If a record is omitted by the final context budget, it must be listed as omitted, not recorded as model-visible.

---

## 7. Reconcile the two evidence registries

PR #219 introduced the machine-readable evidence source registry and generated governance. PR #211 adds a runtime producer registry and owner-coverage declarations.

These can be separate layers, but they must not independently own the same source facts.

### Recommended division of responsibility

**Authoritative source registry** — the merged registry from PR #219 should own:
- evidence owner identity;
- registry/source IDs;
- source description;
- declared producer status;
- canonical source anchors;
- epistemic boundaries;
- consumer declarations.

**Runtime producer registry** — `EvidenceProducerRegistry.ts` should own:
- typed producer dispatch;
- runtime producer implementation mapping;
- prompt requirement evaluation;
- runtime-specific producer metadata.

The runtime registry must validate against the authoritative source registry. CI should fail when:
- a runtime producer is missing from the authoritative registry;
- a registry row claims a producer is live but no implementation/caller exists;
- a producer exists without a declared owner/source row;
- producer coverage status disagrees with the source registry.

Do not let a prose document, generated registry and runtime coverage table become competing authorities.

### Status vocabulary

The source registry's `live` / `declared` status and runtime registry's `live` / `adapter-ready` / `deferred` status describe different levels of completion.

Make this distinction explicit:
- owner/source exists;
- adapter exists;
- producer is registered;
- producer is called in production;
- producer is rendered in the model input;
- producer is persisted in the turn receipt;
- producer is verified by tests.

A producer is not “live” merely because an adapter file exists.

---

## 8. Evidence integrity issues requiring correction

### 8.1 Conflicting evidence must not satisfy required owners

The reviewed `checkRequiredEvidenceOwners()` behavior excludes `MISSING` records from the usable set but does not exclude `CONFLICTING` records. The coverage summary similarly does not treat `CONFLICTING` as unusable in the same way as missing/stale records.

That is unsafe for a system whose purpose is to prevent unsupported answers.

Required-owner readiness must be prompt-policy-aware. A conflicting record must not silently satisfy a requirement. It should block or degrade readiness according to the prompt's declared policy.

### 8.2 Duplicate IDs must not hide contradictory records

The reviewed `mergeEvidenceRecords()` behavior uses first-record-wins for duplicate IDs.

Required behavior:
- identical ID and identical record content: deduplicate deterministically;
- identical ID but different value, scope, source or provenance: surface a conflict or fail closed.

Do not silently select whichever producer happens to run first.

### 8.3 Distinguish empty, disabled, unavailable and failed

An empty outcome ledger, a disabled Vault permission, a localStorage read failure, a corrupt publishing snapshot and a scope mismatch are not the same state.

Represent source-read results explicitly, using existing project conventions if available. An illustrative type:

```ts
type EvidenceSourceRead<T> =
  | { status: "available"; records: T[] }
  | { status: "empty" }
  | { status: "disabled" }
  | { status: "unavailable"; reasonCode: string }
  | { status: "failed"; reasonCode: string };
```

This lets the Brain explain whether no records exist, access is disabled, a source is unavailable, a read failed or records were excluded by scope.

Do not convert failures to empty arrays.

### 8.4 Evidence readiness must be prompt-specific

A prompt requiring a measured result should not treat a hypothesis, estimate or inferred record as equivalent to an observation.

Each prompt requirement should declare acceptable epistemic states and how to handle:
- stale evidence;
- missing evidence;
- conflicting evidence;
- inferred/estimated/hypothesis evidence;
- unavailable source;
- scope mismatch.

The readiness helper is a mechanism. It is not complete production policy until actual prompts register their requirements.

### 8.5 Outcome and Vault permissions must be explicit

Verify every producer's control requirements. Do not infer that permission to personalize means permission to use every interaction outcome for durable learning. Keep the source-read and prompt-render decisions consistent.

---

## 9. CI and verification findings at the review snapshot

The inspected PR #211 workflow run was:

[PR #211 release-gates run — workflow run 50456669959](https://github.com/ViewtubeConor/Viewtube/actions/runs/50456669959)

The reviewed run showed successful checks for:
- calendar contracts;
- conversation handoff contract;
- Gemini governance;
- local smoke;
- Brain quality loop;
- production build;
- separate evidence registry governance;
- separate Brain settings-store workflow.

The same reviewed run showed failures in:
- focused contracts;
- full suite;
- static quality/typecheck;
- source governance.

These are dated observations. Re-run against the current PR head and compare failures to the current default branch before classifying them as regressions.

### New producer-code defects observed

1. `src/services/brain/MetadataChangeEvidence.ts` — TypeScript TS7006 implicit-any parameter.
2. `src/services/brain/__tests__/BrainProducerEvidence.test.ts` — assertion expects lowercase `not audience performance`, while rendered policy text uses uppercase `NOT AUDIENCE PERFORMANCE`.

### Brain test and rendering failures observed

3. `src/services/__tests__/aiBrainCommandInterface.test.ts` — `window.dispatchEvent is not a function`, reached through `generationStore.ts`. The test replaces `window` with a partial object that does not implement the event API.

4. `src/views/__tests__/AIBrainCommandInterface.test.tsx` — tests fail because the render helper does not provide `InitialChannelBootstrapProvider`, producing `useInitialChannelBootstrap must be used within InitialChannelBootstrapProvider`.

5. The same view test file includes `document is not defined` when mounting React/creating DOM elements in an environment without a DOM. Configure the appropriate DOM test environment and avoid replacing the real `window` with a partial stub.

6. `src/components/brain/BrainTurnEvidenceRibbon.test.tsx` — evidence-rendering contract mismatches around unavailable prompt evidence identity and unavailable record-level provenance. The component and tests should agree on explicit states for verified, mismatched and unavailable evidence identity, unavailable record-level provenance and genuinely empty evidence selection.

### Other repository blockers observed

7. `src/studio-ui/compositions/StudioSplitLeftBadgeSwitch.test.tsx` — missing exports for `StudioSingleLineBadgeSwitch`, `StudioSplitLeftTwoLineBadgeSwitch` and `StudioTwoLineBadgeSwitch`.

8. `src/studio-ui/primitives/StudioControls.test.tsx` — focused contracts reported 38 failures in the reviewed run.

9. Source governance reported that `StudioBarToggleTooltip` did not resolve through its nested specimen module.

These Studio Controls failures are not obviously caused by the new Brain producer modules, but they still block the current PR's full release gate. Compare them against the updated default branch before labelling them baseline failures.

### Provider errors and browser globals

The full-suite logs included `GOOGLE_UPSTREAM_UNAVAILABLE` cases with HTTP 400/500 responses in existing Google-read/fallback test paths. Do not interpret those log strings alone as proof of a live provider outage. Diagnose the failed assertion and stack trace.

The `indexedDB is not defined` warnings in Brain persistence tests should also be cleaned up or isolated behind the correct test environment, even where the Brain quality-loop gate passes.

### Settings-store limitation

The separate Brain settings-store workflow passed its memory-mode revision-check tests. That does not prove PostgreSQL durability, route integration, client synchronization or cross-channel isolation. Keep the settings-store work separate from the evidence-wiring vertical slice.

---

## 10. Branch and PR integration risks

At the inspected comparison snapshot, PR #211 head `d938ea23aec39c55edbea8330b11c13b9ba10968` was compared with default-branch commit `7d8e2ab7af748842d0dad8023731b1b53d52919d`.

The comparison reported:
- 10 commits ahead;
- 58 commits behind;
- diverged history.

This is too much divergence to merge without reconciliation.

Recommended integration process:
1. Preserve the current PR head and any unique commits.
2. Update the working branch from the latest default branch using the repository's normal PR workflow.
3. Reconcile PR #219 registry work with PR #211 producer coverage.
4. Re-run all focused and full CI checks.
5. Separate genuine PR regressions from current-base failures using the same commands and environment.
6. Do not merge while required release gates fail.
7. Close/archive old branches only after their unique work and PR references are reconciled.

PR #211's description should also be corrected if it still claims that no existing file is edited; the reviewed change modifies `BrainContextBroker.ts` and evidence registry documentation in addition to adding files.

---

## 11. Recommended implementation phases

### Phase 1 — Reconcile and stabilize

- Update PR #211 against current default.
- Reconcile the two registries.
- Fix the producer TypeScript error and producer test contract.
- Re-run source governance, focused contracts, typecheck, production build and full suite.
- Establish a verified current-base baseline.
- Identify the runtime consumer required for the PR #219 parity verdict.

**Exit:** branch is current, registry ownership is unambiguous, new code is type-safe, and failures are classified with reproducible logs.

### Phase 2 — Complete one producer pipeline

- Implement one producer-input resolver.
- Read outcomes, publishing, metadata history and Vault through canonical owner APIs.
- Reuse the compatible project context.
- Validate channel/project/ContentBuild scope.
- Resolve permissions once per turn.
- Pass the same immutable inputs to both broker calls.
- Return the exact final rendered producer records from the broker.

**Exit:** normal Brain generation uses producer evidence, with scope and permissions proven by tests.

### Phase 3 — Complete turn receipt and retry continuity

- Persist producer IDs and full rendered records.
- Extend original and retry model-input snapshots.
- Record final budget omissions and source failures.
- Reuse exact evidence on saved-evidence retries.
- Identify fresh-evidence retries explicitly.
- Include the same snapshot in trace and citation validation.

**Exit:** a completed turn can reconstruct the exact evidence visible to the model.

### Phase 4 — Strengthen evidence correctness

- Conflicting evidence cannot satisfy required owners.
- Contradictory duplicate IDs surface conflicts.
- Empty, disabled, unavailable and failed sources remain distinct.
- Prompt-specific epistemic acceptance rules are registered.
- Cross-channel and project isolation tests cover every producer.
- Permission behavior is verified.

**Exit:** missing, conflicting or unauthorized evidence cannot silently become successful readiness.

### Phase 5 — Complete durable settings storage separately

- Add authenticated route integration.
- Add PostgreSQL integration tests.
- Add client synchronization and revision-conflict handling.
- Verify user/channel isolation.
- Migrate local settings only with an explicit data-preserving plan.

**Exit:** persistence is proven independently from the producer runtime.

### Phase 6 — Creator-facing evidence and knowledge experience

- Channel Knowledge review page.
- Evidence trace explorer.
- Claim-to-evidence mappings.
- Evidence availability and source-state disclosures.
- Creator approval/edit/retire workflows.

**Exit:** the creator can inspect the exact evidence and limitations behind a Brain answer without implying unsupported certainty.

---

## 12. Required agent instructions

The following is the implementation brief for the next coding-agent pass.

### Objective

Complete the existing Brain evidence architecture without creating parallel stores, registries or evidence systems.

The immediate goal is to make project, outcomes, publishing, metadata-change and Vault evidence reach the model through the normal Brain generation path, and ensure the exact evidence rendered into the model input is saved, traceable and recoverable on retry.

### Mandatory repository context

Before editing:

1. Inspect the latest default branch and PRs #169, #171, #173, #180, #211 and #219.
2. Reconcile PR #211 with the merged evidence registry from PR #219.
3. Do not assume the PR #211 branch is current.
4. Preserve the existing EvidenceProducer contract and analytics prompt/grade parity behavior.
5. Do not introduce new owner stores where canonical owner APIs already exist.

### Confirmed source APIs

- Outcomes: `listBrainOutcomes(channelId)`
- Publishing: `listPublishTransactions(contentBuildId)`
- Metadata history: `listContentBuildMetadataHistory(contentBuildId)`
- ContentBuild lookup: `getContentBuild(contentBuildId)`
- Vault: `searchVaultForBrain(input)`
- Project: `creatorContext.project`, already typed as `AlgorithmProjectContext`

Resolve and verify ContentBuild/channel identity before using build-scoped records.

### Orchestrator integration

1. Resolve producer inputs once per turn.
2. Use the active channel, project and ContentBuild as scope.
3. Read through canonical owner APIs.
4. Keep source-read failures distinct from empty results and disabled permissions.
5. Pass the same immutable producer-input object to both `buildBrainContextPack()` calls.
6. Do not independently re-read producers between the initial and later context builds.

### Broker integration

The broker must expose the exact producer records that survive final system-instruction rendering and the global context budget.

Do not treat records selected before the global context budget as model-visible.

Keep the existing analytics evidence grade and fingerprint separate from producer evidence. Do not break the analytics parity contract.

### Turn receipt and retries

Persist both producer record IDs and complete rendered producer records.

Extend:
- `BrainModelInputSnapshot`;
- original model-input snapshot;
- retry model-input snapshot;
- completed turn metadata;
- fallback turn metadata;
- question/turn trace evidence;
- response evidence citation validation.

A saved-evidence retry must reuse the exact saved producer records. A fresh-evidence retry must create a new snapshot and identify itself as fresh.

Avoid duplicating the same full records across unrelated metadata fields. Use one canonical snapshot and derive IDs/fingerprints from it.

### Evidence integrity corrections

1. Conflicting records must not satisfy required evidence owners.
2. Duplicate IDs with different record contents must not silently use first-record-wins.
3. Distinguish empty, disabled, unavailable and failed sources.
4. Add prompt-specific acceptable epistemic-state rules.
5. Register actual production prompts and their required evidence owners.
6. Verify that final rendered evidence, provenance and saved turn receipt are identical.

### Permission requirements

Verify project, publishing, Vault, personalization and learning-from-interactions controls consistently. Do not let a producer read under one channel's controls while the broker renders under another channel's controls.

### Scope restrictions

- Do not build the Channel Knowledge UI in this pass.
- Do not create a new outcome ledger or publishing store.
- Do not treat workflow outcomes as measured audience performance.
- Do not treat metadata changes as experiments.
- Do not copy Vault file contents into Brain evidence.
- Keep the server settings-store implementation separate from this evidence-wiring work.

### Required tests

- Both broker calls receive the same producer-input snapshot.
- Project and ContentBuild channel mismatches fail closed.
- Vault access uses correct channel-specific controls.
- Outcomes are filtered to the active channel.
- Publishing transactions with invalid approved snapshots are reported as source failures, not empty results.
- Metadata history is scoped to the verified ContentBuild and channel.
- Producer records omitted by the final context budget are not recorded as model-visible.
- Saved-evidence retries reproduce the exact original producer evidence.
- Fresh-evidence retries use a new snapshot and identify the continuity mode.
- Conflicting evidence cannot satisfy a required owner.
- Identical duplicate IDs deduplicate; conflicting duplicate IDs are surfaced.
- Empty, disabled and unavailable sources remain distinguishable.

### Completion criteria

The work is complete only when:

1. Producer evidence reaches the normal Brain model-generation path.
2. Exact final rendered evidence is captured in the turn receipt.
3. Saved-evidence retries reproduce the same evidence.
4. Channel and project scope are enforced.
5. Evidence conflicts and source failures cannot silently become successful readiness.
6. Focused tests, typecheck, production build and relevant release gates pass, with any known baseline failures explicitly compared against updated default.
7. The authoritative registry, generated documentation and runtime producer coverage agree.

---

## 13. Final recommendation

Keep investing in this architecture. The strongest decisions are the use of typed evidence, canonical owner boundaries, explicit scope, epistemic distinctions, and the separation between creator workflow outcomes and measured audience performance.

Pause feature expansion until one end-to-end Brain turn proves the complete evidence lifecycle.

The architecture should be judged by whether it can answer, for every consequential response:

- What evidence was available?
- What evidence was selected?
- What evidence was excluded, stale, conflicting or unavailable?
- What exact records reached the model?
- Which prompt and model version used them?
- What exact records were persisted with the turn?
- Can a saved-evidence retry reproduce them?
- Can every displayed citation resolve to the same evidence identity?

If the system can answer those questions reliably, the Brain will have moved from possessing evidence infrastructure to operating as a verifiable evidence-driven system.

---

## 14. Change and verification protocol

This document is an architecture review and implementation guide. It does not create task IDs, mark PR work complete, or certify runtime behavior.

When implementation changes:
1. Update the authoritative source registry and regenerate its derived documentation.
2. Update this review only when material findings or recommendations change; do not use it as a task ledger.
3. Update `docs/domains/brain/EVIDENCE_AND_CONTEXT.md` when the durable subdomain architecture or verified implementation state changes.
4. Update `docs/domains/BRAIN.md` only when domain-level ownership or invariants change.
5. Route exact work status through Task Authority / Task Index and the existing AI Brain evidence completion plan.
6. Record test/build/runtime receipts under the repository's verification authority.
7. Preserve the dated audit snapshot; do not rewrite historical CI results as current status.

*End of review.*
