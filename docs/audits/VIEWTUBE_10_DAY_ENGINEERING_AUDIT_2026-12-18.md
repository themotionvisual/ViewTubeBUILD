# ViewTube 10-Day Engineering Audit

**Production Date:** 2026-12-18  
**Last Edited:** 2026-12-18  
**Class:** AUDIT  
**Status:** NEEDS_REVIEW  
**Concern:** ten-day-engineering-audit  
**Owner:** Documentation Governance  
**Registry ID:** DOC-AUDIT-TEN-DAY-ENGINEERING  
**Last Audited Main SHA:** null  
**Supersedes:** none  
**Related Authorities:** docs/domains/BRAIN.md; docs/domains/STUDIO_CONTROLS.md; docs/architecture/PRODUCT_ARCHITECTURE.md; docs/governance/VERIFICATION.md  
**Audit date:** 2026-12-18  
**Repository:** [viewtubeconor/viewtube](https://github.com/viewtubeconor/viewtube)  
**Window:** 2026-12-09 through 2026-12-18  
**Head inspected:** `5004a602e` on `fix/studio-controls-regression-recovery-2026-10-31`  
**Scope:** commits, merged and open pull requests, source wiring, domain plans, governance documents, Studio Controls work, Brain/evidence/projects/channel-context code, and CI evidence  
**Method:** repository clone, GitHub PR/API review, source import tracing, document review, and GitHub Actions log inspection. No application runtime, browser session, PostgreSQL instance, or local test run was available in this environment.

---

## Executive verdict

ViewTube has unusually strong architecture, contracts, and written intent. The weak point is not design ambition. It is completion discipline: too much work stops at an additive module, a plan, or a default-branch merge that is not production, and too little is proven end to end.

The single most important finding is a release-integrity problem. The repository default branch is `fix/studio-controls-regression-recovery-2026-10-31`, not `main`. Production is documented as deploying `main`, and `main` was last updated on 2026-12-14. At inspection time the default branch was **10,582 commits ahead of `main`**, while `main` had **81 commits not present on the default branch**. The two branches have diverged across **2,162 files**. Almost everything described in this report is therefore merged to the default branch, not proven live in production ([repository](https://github.com/viewtubeconor/viewtube), [PR #171](https://github.com/viewtubeconor/viewtube/pull/171)).

The second major finding is that the Brain and evidence programme is architecturally mature but mostly disconnected. The evidence registry identifies eleven evidence owners; only two have live producers, analytics-canon and creator-confirmed answers. A project evidence producer was added, but it has no production importer. Several Phase 2 channel-knowledge modules are pure logic with tests and no UI or storage wiring. The new evidence producer registry and prompt readiness work are still in an open additive PR ([PR #171](https://github.com/viewtubeconor/viewtube/pull/171), [PR #173](https://github.com/viewtubeconor/viewtube/pull/173), [PR #178](https://github.com/viewtubeconor/viewtube/pull/178), [PR #211](https://github.com/viewtubeconor/viewtube/pull/211)).

The third major finding is that project durability is still a foundation, not a delivered feature. `durableProjectStore.ts` exists and has tests, but nothing in production imports it, no server transport is wired, current project surfaces have not cut over, and its identity is still derived from a mutable title slug. Renaming a project can create a different identity. The Top Three Creator Capabilities plan already names this as an unresolved Priority 2 blocker ([PR #25](https://github.com/viewtubeconor/viewtube/pull/25), [PR #186](https://github.com/viewtubeconor/viewtube/pull/186)).

The fourth major finding is that CI is not a trustworthy green gate. In the 80 most recent workflow runs I sampled since 2026-12-09, 48 failed, 15 were cancelled, 14 succeeded, and 3 had no conclusion yet. The latest default-branch release-gate run still failed, including large Studio test suites and a stale generated document artifact. A red baseline is being carried forward while new work continues to merge. Some failures are documented as pre-existing, but the branch still cannot certify the work it contains ([CI run](https://github.com/viewtubeconor/viewtube/actions/runs/50440255443)).

### Engineering judgment

These grades are source-and-CI judgments, not runtime benchmarks.

| Area | Grade | Reason |
|---|---:|---|
| Architecture and contracts | B+ | Strong ownership boundaries, typed evidence, explicit fail-closed rules, good written governance. |
| Evidence completion | C- | Two live producers of eleven; new producers and trace/pinning work are not wired. |
| Projects durability | D+ | Store abstraction exists, but no transport, no cutover, mutable identity. |
| Channel context | B- | Real server persistence and client sync landed, but database, browser, migration, and multi-device proof remain incomplete. |
| Documentation and domain governance | C | High-quality documents, but heavy sprawl and a failing generated-doc gate. |
| Studio Controls | C- | Mature system with serious cascade debt, repeated reverts, and failing control suites. |
| Release and production integrity | D | Default branch is not production, branches diverged heavily, and release gates are red. |
| Overall execution | C | Strong foundations and honest gap notes, but too little end-to-end completion and verification. |

---

## What changed in the window

The window contains **214 PRs created since 2026-12-09**: 155 merged, 56 closed, and 3 still open. Approximately 116 are Studio-control or Studio-UI work by title, and about 49 touch Brain, evidence, channel, project, vault, or prompt work. The default branch contains **1,582 commits** in the same period ([repository PRs](https://github.com/viewtubeconor/viewtube/pulls?q=is%3Apr+created%3A%3E%3D2026-12-09), [repository commits](https://github.com/viewtubeconor/viewtube/commits/fix/studio-controls-regression-recovery-2026-10-31)).

| Area | Key changes | What it actually does | Status |
|---|---|---|---|
| Release topology | Default branch remains a fix branch; production `main` diverges | Recent work is not production and some `main` work is absent from default | Critical |
| Brain profile persistence | Server profile aggregate, revision concurrency, client sync queue, Settings/onboarding integration | Saves a connected channel's creator profile to the Brain server, with conflict states and local fallback | Partial, unverified durability |
| Evidence foundation | Producer contract, project evidence producer, evidence equivalence tests | Projects owner data into typed evidence records and proves prompt/grade/persist equivalence | Additive, mostly unwired |
| Channel knowledge logic | Review, rejected directions, export/import, working-context lock, completeness, Style DNA, trace summary | Pure logic for future Channel Knowledge surfaces | Logic only, no product surface |
| Channel context | Canonical adapter, scoped graph evidence, production graph consumer | Connects channel intelligence to analytics-canon and attaches creator-answer evidence to context nodes | Partial, creator-answer only |
| Projects | Durable project store and tests | Scoped idempotent project records with browser-only disclosure | Not wired to production |
| Studio UI | Segmented controls, snap accordion/mobile nav, badge switch, checklists, upload previews, resource checklists | Adds and refines many Studio primitives and responsive behaviours | High churn, red tests |
| User guide | Split-workspace guide rebuild, guide/help planning | Rebuilds the guide page around a split workspace and compacts the page | Guide landed on default; contextual help still incomplete |
| AI platform | Generation boundary, rate catalog, credits, spend guard, BYOK | Adds governed generation receipts, pricing, reservations, spend limits, provider permissions | Partial platform hardening |
| Analytics and Vault | Canonical `/graphs` consumer, Vault import/health reconciliation, publish quota guardrails | Uses canonical analytics for one surface and improves Vault packaging/readiness work | Additive, partial adoption |

---

## Brain and evidence deep dive

### What is genuinely strong

The Brain domain has a real evidence vocabulary rather than a generic "AI memory" layer. `EvidenceRecord` carries owner, source, channel/project/content scope, freshness, epistemic state, confidence, coverage, missingness, limitations, and provenance. Scope mismatches fail closed. Missing values are not zeroed. Prompt selection, grading, and persistence have an equivalence test. The channel-context graph refuses to fabricate evidence IDs and only attaches creator-confirmed records with exact source references. These are strong foundations ([PR #171](https://github.com/viewtubeconor/viewtube/pull/171), [PR #180](https://github.com/viewtubeconor/viewtube/pull/180), [PR #129](https://github.com/viewtubeconor/viewtube/pull/129), [PR #131](https://github.com/viewtubeconor/viewtube/pull/131)).

The channel intelligence adapter is also a positive example of completion. It is registered from `ChannelIntelligenceEngineApi.ts`, reads canonical analytics-canon evidence, preserves missing values as missing, avoids lifetime-for-window substitution, and lowers evidence quality on channel mismatch ([PR #177](https://github.com/viewtubeconor/viewtube/pull/177)).

### What is not connected

The evidence registry records two live producers: analytics-canon and creator-confirmed answers. Nine declared owners have no confirmed producer: comments, transcript, vault, project, publishing, outcomes, experiment, research, and direct YouTube reads ([PR #171](https://github.com/viewtubeconor/viewtube/pull/171)).

The project producer is the clearest example of a good module that does not reach the product. `ProjectEvidence.ts` projects active project plan fields into evidence records and fails closed on missing project or channel scope. But repository-wide import tracing shows it is referenced only by itself and its test, not by `BrainOrchestrator`, `BrainContextBroker`, or any Brain UI ([PR #173](https://github.com/viewtubeconor/viewtube/pull/173)).

The same pattern repeats across the Phase 2 work. `ChannelKnowledgeReview`, `RejectedDirections`, `ChannelKnowledgeExport`, `BrainWorkingContext`, `ProfileCompleteness`, `StyleDnaView`, and `BrainTraceView` exist as pure modules with tests, but not as wired product experiences. They are useful foundations, not delivered features ([PR #178](https://github.com/viewtubeconor/viewtube/pull/178)).

The open evidence PR #211 adds a producer registry, prompt readiness, knowledge review actions, and label mapping, but its own body says no tests, typecheck, lint, or build have been run and nothing is wired into the orchestrator or UI. It should not be counted as capability completion ([PR #211](https://github.com/viewtubeconor/viewtube/pull/211)).

### Plan alignment

The Evidence and Channel Knowledge Completion Plan set clear Phase 1 exit criteria: at least three declared owners producing records in production, prompt/grade/record equivalence proven, and creator-visible evidence inspection plus project pinning. At the inspected head, only two owners are live, the project producer is unwired, and the trace explorer and pinning are not built. Phase 1 is therefore incomplete, not "mostly done" ([PR #171](https://github.com/viewtubeconor/viewtube/pull/171), [PR #173](https://github.com/viewtubeconor/viewtube/pull/173), [PR #180](https://github.com/viewtubeconor/viewtube/pull/180)).

Phase 2 has a logic layer but no product layer. The Channel Knowledge page, confirm/edit/retire handlers, export/import UI, working-context bar, completeness display, Style DNA view, and trace viewer are all still missing according to the merged PR body ([PR #178](https://github.com/viewtubeconor/viewtube/pull/178)).

One alignment concern is privacy semantics. The completion plan selected per-entry knowledge export and AI-use permissions. The merged export module now states that what the Brain may use is governed channel-wide by `BrainUserControls`, not per entry. That may be a deliberate simplification, but it is a product and privacy change from the selected idea and should be explicitly accepted or reversed, not left implicit ([PR #178](https://github.com/viewtubeconor/viewtube/pull/178)).

### Brain risks and bugs to watch

1. **Evidence producers can look complete while being invisible.** A file, test, and registry row can exist without a production caller. Import tracing must be part of the definition of done.
2. **Prompt readiness can become another unused gate.** If readiness is computed but not enforced in the orchestrator, it cannot prevent an answer grounded on missing evidence.
3. **Claim linking remains token-based.** The audit already flags unit, scale, and timeframe weakness in numeric claim matching. That can create false support or false rejection.
4. **Context graph is not a knowledge graph yet.** It is a creator-answer context map with evidence links; analytics, research, and other owners are not joined into it.
5. **Local-only stores remain a cross-device risk.** Controls, style profiles, outcome ledger, and trace sink were already documented as local or interim. Channel profile persistence only fixes one part.
6. **Brain first-run citation enforcement is not complete.** The certification helper exists, but the earlier work explicitly says the answer-citation check is not enforced inside the answer pipeline ([PR #25](https://github.com/viewtubeconor/viewtube/pull/25)).

---

## Projects deep dive

Project durability is the weakest of the priority domains. The repository has a well-designed `durableProjectStore` abstraction: creator and channel scope, idempotent saves, retry identity, browser-only disclosure, and tests. But it is not imported by any production surface. The exported singleton is only defined in its own file, and no Project Builder or Project Board uses it ([PR #25](https://github.com/viewtubeconor/viewtube/pull/25)).

The identity choice is also unsafe for a durable system. Identity is `creator::channel::slug(title)`. The Top Three plan explicitly warns that a rename must not create a new canonical project and that stable Project IDs and ContentBuild IDs must become authoritative. At the inspected head that migration has not happened. This is a real data-model bug waiting for the first rename ([PR #186](https://github.com/viewtubeconor/viewtube/pull/186)).

The durable store also has no production transport. Its own documentation and the Top Three plan both say there is no Project route or table and no Project-surface cutover. Browser-only mode is honest, but it is not cross-device durability ([PR #25](https://github.com/viewtubeconor/viewtube/pull/25), [PR #186](https://github.com/viewtubeconor/viewtube/pull/186)).

Project evidence is similarly stranded. The producer can project project plan facts, but it is not called by the Brain. That means the Brain still cannot ground a project answer on the active project's declared plan through the new evidence path ([PR #173](https://github.com/viewtubeconor/viewtube/pull/173)).

There is some useful adjacent work: the Vault reconciliation keeps Asset Health filters, moves packaging readiness into Project Build Command, preserves Workspace Notes export paths, and reconciles import/tagging/sorting. That improves project packaging hygiene, but it does not deliver durable project identity or cross-device project records ([PR #174](https://github.com/viewtubeconor/viewtube/pull/174)).

### Projects risks and bugs to watch

1. Rename creates a new identity under the slug scheme.
2. Two projects with the same title on one channel collapse into one record by design, which may be wrong for episodic content unless titles are unique.
3. Browser-only records can be silently lost on storage clear, with only a disclosure sentence.
4. A server transport added later could conflict with existing local project IDs unless migration aliases are designed first.
5. Project evidence may describe plans as evidence without making clear it is not measured performance. The producer does add a limitation, but the UI must surface it.
6. Project surfaces can diverge further while the durable store is unwired, making later cutover more expensive.

---

## Channel context deep dive

Channel context is the strongest end-to-end Brain feature in the window. The implementation now has a server-side channel profile aggregate keyed by authenticated user and connected channel, monotonic revisions, optimistic concurrency with an advisory lock, explicit non-durable memory fallback, a client sync queue with mutation IDs, conflict states, and Settings/onboarding integration. That is substantially more complete than the evidence and project work ([PR #136](https://github.com/viewtubeconor/viewtube/pull/136), [PR #150](https://github.com/viewtubeconor/viewtube/pull/150), [PR #152](https://github.com/viewtubeconor/viewtube/pull/152)).

The canonical question model remains 30 questions across identity, goals, audience, content, brand, and intelligence, with a 20-question guided first-run projection of eight opening and twelve progressive questions. The legacy ten-field profile remains as a compatibility adapter. That is a sensible migration posture, but it is still two intake generations in the codebase ([PR #169](https://github.com/viewtubeconor/viewtube/pull/169), [PR #129](https://github.com/viewtubeconor/viewtube/pull/129)).

The context graph is partially evidence-connected. It attaches evidence only from creator-confirmed answers with exact channel and source-reference matches, and it fails closed without an expected channel. That is safe. It is not yet a full evidence graph, because analytics, public research, competitors, and other owners are not joined into the graph. Calling it a knowledge graph would overstate it; the code and docs currently call it a context map, which is more honest ([PR #131](https://github.com/viewtubeconor/viewtube/pull/131)).

### Channel context risks and bugs to watch

1. PostgreSQL durability, authenticated GET/PUT, restart durability, and browser conflict behaviour remain unproven by the PR bodies. The code is plausible, but not certified.
2. The profile table is created inside `brain-intelligence-store.mjs`, while `server/brain-intelligence-schema.sql` contains only the three older Brain tables. That schema drift can break migration tooling or fresh-environment setup that trusts the SQL file ([PR #136](https://github.com/viewtubeconor/viewtube/pull/136)).
3. The client sync path is complex: hydration, queueing, debounce, conflict, offline, sign-in, and channel switch. It needs browser tests across those states, not just unit tests.
4. Handle-only or public contexts remain local by design, so "connected channel" and "signed-in account" boundaries must be explained clearly in the UI.
5. Legacy ten-field profile retirement is still blocked on saved-data and caller migration proof.
6. Graph evidence only covers creator answers, so a creator may see a context map that looks evidence-backed while most channel facts remain unlinked.
7. The channel intelligence adapter is wired, but its coverage is narrow and should not be mistaken for full channel intelligence.

---

## Documentation and domain-governance deep dive

Documentation volume is enormous. The repository contains **873 files under `docs`** and **170 under `tasks`**. The canonical registry has **136 entries**, including 14 domain authorities, 21 audits, 6 active plans, 6 plans, and 32 references. In the ten-day window, **255 distinct files under `docs` changed**. This is not a documentation shortage; it is a completion and truth-maintenance problem ([repository docs](https://github.com/viewtubeconor/viewtube/tree/fix/studio-controls-regression-recovery-2026-10-31/docs), [registry](https://github.com/viewtubeconor/viewtube/blob/fix/studio-controls-regression-recovery-2026-10-31/docs/registry.json)).

The documents are often candid. The evidence audit states that it is a source audit, not runtime verification. The Brain acceptance document lists unchecked runtime gates. The Studio audit names the cascade debt directly. That honesty is valuable. The problem is that plans and audits are being produced faster than the corresponding product completion, so the documentation set increasingly describes intent and partial work rather than verified capability ([PR #169](https://github.com/viewtubeconor/viewtube/pull/169), [PR #96](https://github.com/viewtubeconor/viewtube/pull/96)).

The document system itself is failing CI. The latest release-gate run failed because the generated resource directory is stale and must be regenerated. That is a concrete governance defect: canonical document changes are landing without the generated projection being updated ([CI run](https://github.com/viewtubeconor/viewtube/actions/runs/50440255443)).

The user guide plan is a good example of mixed alignment. The guide page was rebuilt around a split workspace. The PR reported 19 guide/help tests passing and a successful production build. That is real progress. But the plan's central contextual-help objective is still incomplete: `AppShell.tsx` still imports `CircleHelp` and `contextHelpForRoute` without rendering or calling them, so the shell-level help affordance remains dead code. The plan also recorded that only 45 of 190 Toolbox/SubToolbox sections had help text. The guide page is better; the help system is not finished ([PR #192](https://github.com/viewtubeconor/viewtube/pull/192), [PR #190](https://github.com/viewtubeconor/viewtube/pull/190)).

The prompt inventory is another partial win. A complete static inventory and governance audit now exist, and the prompt registry governance workflow passed. But the inventory explicitly says it is not runtime-certified exhaustive and does not prove reachability. It is a source inventory, not a guarantee that the prompt a creator actually receives is registered and governed ([PR #183](https://github.com/viewtubeconor/viewtube/pull/183)).

### Documentation risks

1. A stale generated directory already blocks release gates.
2. Plans can be marked active while their implementation is mostly absent.
3. Multiple documents describe the same Brain/evidence area with different snapshots and statuses.
4. Registry coverage and actual document count are far apart; not every file must be registered, but discoverability and authority need a clearer line.
5. Source audits can be mistaken for runtime certification by readers who do not notice the status banner.
6. Prompt inventory can create false confidence until runtime prompt IDs are persisted and audited.

---

## Studio Controls and UI deep dive

Studio work dominates the window: roughly 116 of 214 PRs by title. It also shows the most churn. In the final hours before inspection, late 2026-12-18 into 2026-12-19 UTC, the segmented-control area was reverted, re-added, re-packed, resized, and re-catalogued across a rapid sequence of PRs, including #207, #208, #212, #213, #214, and #215. That is not normal refinement; it is oscillation under an unstable contract ([PR #207](https://github.com/viewtubeconor/viewtube/pull/207), [PR #208](https://github.com/viewtubeconor/viewtube/pull/208), [PR #214](https://github.com/viewtubeconor/viewtube/pull/214), [PR #215](https://github.com/viewtubeconor/viewtube/pull/215)).

The system audit measured serious structural debt: 1,420 `!important` declarations across `src/styles`, 675 in the catalog stylesheet, 300 in the core control stylesheet, 111 duplicate selector blocks in one file, 27 ordered CSS imports, a 3,605-line `StudioControls.tsx`, and a 2,497-line catalog file. At inspection time the repository had 1,457 `!important` declarations across 43 style files, so the debt has not decreased ([PR #96](https://github.com/viewtubeconor/viewtube/pull/96), [repository styles](https://github.com/viewtubeconor/viewtube/tree/fix/studio-controls-regression-recovery-2026-10-31/src/styles)).

Recent Studio deliverables are real. The snap accordion and mobile snap navigation add a new navigation primitive with engine tests and a feature flag. StudioCheckboxCard adds resource checklist rows. Adaptive read-only resource checklists add grouped completion modules. Upload frame thumbnails add multi-image preview rotation and cleanup. Segmented controls add text and icon variants with a documented family contract ([PR #191](https://github.com/viewtubeconor/viewtube/pull/191), [PR #188](https://github.com/viewtubeconor/viewtube/pull/188), [PR #199](https://github.com/viewtubeconor/viewtube/pull/199), [PR #179](https://github.com/viewtubeconor/viewtube/pull/179)).

The verification story is weaker. The segmented family document itself says test, build, and browser certification are pending. Several Studio PRs say tests, build, or screenshots were not run. A resource checklist syntax error was introduced and repaired in the same day. The latest release gate still shows 38 failures in `StudioControls.test.tsx`, 14 in `studio-control-contract.test.ts`, 44 in `StudioHubConfirmedPrimitiveCatalog.test.tsx`, and 40 in `SubToolboxDesignGovernance.test.ts`. Some of this is documented as pre-existing baseline debt, but a red branch cannot certify new control work ([PR #206](https://github.com/viewtubeconor/viewtube/pull/206), [CI run](https://github.com/viewtubeconor/viewtube/actions/runs/50440255443)).

### Studio risks

1. CSS cascade debt makes every new correction a potential global regression.
2. Large catalog and primitive files increase merge conflicts and partially applied changes.
3. Revert-and-redo sequences waste review effort and obscure the canonical design.
4. Red control suites mean visual or contract regressions can merge unnoticed.
5. Multiple catalog tracks and specimen sources can drift from production primitives.
6. Verification by screenshot capture without analysis remains a stated risk in governance.

---

## Plan alignment scorecard

| Plan or contract | What the plan expected | What the source shows | Alignment |
|---|---|---|---|
| AI Brain Evidence and Channel Knowledge Completion Plan | Three or more production evidence owners, trace explorer, pinning, knowledge UI | Two live owners, project producer unwired, explorer/pinning/UI absent | Partial, early Phase 1 |
| Brain Batch 5 creator profile persistence | Server durability, sync, conflict UX, migration, PostgreSQL proof | Server aggregate and sync queue landed; database/browser/migration gates open | Partial |
| Top Three Creator Capabilities | Stable Project/ContentBuild identity, durable projects, universal workflows | Durable store unwired, slug identity, no server route, workflow durability not started | Not aligned |
| User Guide and contextual help plan | Guide content truth, working `?` help, Studio primitive redesign | Guide split workspace landed on default; shell help still dead; help coverage remains low | Partial |
| Studio segmented controls family | Implemented variants with tests and visual certification | Source variants exist; test/build/browser certification pending; churn and red suites | Partial |
| Prompt inventory and governance | Complete runtime-relevant prompt inventory | Static inventory and registry audit exist; runtime reachability not certified | Partial |
| AI platform hardening | Governed generation, verified rates, spend controls, BYOK | Foundations added; rates not invoice-verified, media receipts incomplete, spend windows per process | Partial |

---

## Ranked bugs and problems

### P0 — release integrity

1. **Default branch is not production.** Production `main` has 81 commits not on default, while default is 10,582 commits ahead. Recent work is not live, and some production work is absent from default. Fix branch topology before adding more features ([PR #171](https://github.com/viewtubeconor/viewtube/pull/171), [repository](https://github.com/viewtubeconor/viewtube)).
2. **Release gates are red and work continues to merge.** The latest default-branch run failed release gates, including large Studio suites and the stale document artifact. A red gate cannot certify merges ([CI run](https://github.com/viewtubeconor/viewtube/actions/runs/50440255443)).
3. **Many PRs explicitly say verification was not run.** This appears in Brain, Studio, evidence, and platform PRs. CI-first verification is sometimes honest, but merging before verification normalizes unproven code ([PR #173](https://github.com/viewtubeconor/viewtube/pull/173), [PR #178](https://github.com/viewtubeconor/viewtube/pull/178), [PR #211](https://github.com/viewtubeconor/viewtube/pull/211)).

### P1 — priority-domain completion

4. **Evidence producers are disconnected.** Project evidence has no production importer; nine of eleven evidence owners have no producer ([PR #171](https://github.com/viewtubeconor/viewtube/pull/171), [PR #173](https://github.com/viewtubeconor/viewtube/pull/173)).
5. **Project durability is not delivered.** No transport, no server route, no production cutover, and mutable title-slug identity ([PR #25](https://github.com/viewtubeconor/viewtube/pull/25), [PR #186](https://github.com/viewtubeconor/viewtube/pull/186)).
6. **Channel knowledge is logic-only.** Review, export/import, rejected directions, working context, completeness, Style DNA, and trace viewer have no product surface ([PR #178](https://github.com/viewtubeconor/viewtube/pull/178)).
7. **Per-entry knowledge privacy was dropped without an explicit decision.** Export is now channel-wide rather than per entry ([PR #178](https://github.com/viewtubeconor/viewtube/pull/178)).
8. **Context graph is only creator-answer evidence.** It is not a full evidence-linked knowledge graph ([PR #131](https://github.com/viewtubeconor/viewtube/pull/131)).
9. **Contextual help remains dead code.** `CircleHelp` and `contextHelpForRoute` are imported in the shell but not rendered or called ([PR #190](https://github.com/viewtubeconor/viewtube/pull/190)).
10. **Brain profile schema drift.** The channel profile table is created in store code but absent from the Brain schema SQL file ([PR #136](https://github.com/viewtubeconor/viewtube/pull/136)).

### P2 — quality and truth maintenance

11. **Studio CSS and catalog debt is worsening.** `!important` count is still above the audit baseline, and recent churn touched the most fragile control families ([PR #96](https://github.com/viewtubeconor/viewtube/pull/96)).
12. **Studio tests are red.** Specific suites show dozens of failures, so visual and contract regressions are not gated ([CI run](https://github.com/viewtubeconor/viewtube/actions/runs/50440255443)).
13. **Generated document artifact is stale.** The document-system test fails until the resource directory is regenerated ([CI run](https://github.com/viewtubeconor/viewtube/actions/runs/50440255443)).
14. **Prompt inventory is not runtime proof.** Static coverage exists, but served prompt IDs and reachability are not audited end to end ([PR #183](https://github.com/viewtubeconor/viewtube/pull/183)).
15. **AI billing and generation receipts remain partial.** Rates are not invoice-verified, media modalities do not emit receipts, and spend windows are per process ([PR #25](https://github.com/viewtubeconor/viewtube/pull/25)).
16. **Publisher quota guardrails are advisory and unwired.** The calendar has date-only publish values, so rolling notification warnings cannot be computed safely yet ([PR #139](https://github.com/viewtubeconor/viewtube/pull/139)).

---

## Essential next steps

1. **Stop feature merges until branch topology and release gates are fixed.** Reconcile default and `main`, decide which branch is canonical, and make production deployment truthful. Every other improvement is less valuable if the work never reaches production or the production branch is missing default-branch fixes.
2. **Restore a green or explicitly quarantined CI baseline.** Separate known pre-existing failures from new failures, assign owners, and block merges on the suites that cover the area being changed. Do not treat "pre-existing red" as permission to merge more red.
3. **Wire one evidence producer end to end before adding more producers.** Use project evidence as the pilot: orchestrator, context broker, prompt rendering, grading, turn persistence, trace, and a creator-visible evidence receipt. Prove scope isolation and missing evidence behavior.
4. **Finish project durability rather than adding project surfaces.** Introduce stable Project IDs, migration aliases for slugs, a server route/table with concurrency, and one production cutover behind a flag with browser-only disclosure.
5. **Complete channel profile persistence proof.** Run PostgreSQL-backed authenticated GET/PUT, restart durability, offline retry, channel switch, and conflict tests. Put the profile table in the canonical schema file.
6. **Ship the Channel Knowledge page or explicitly defer it.** The logic already exists; the product does not. Prioritize review actions, evidence explanation, export/import, and per-entry privacy if that requirement still stands.
7. **Fix the contextual-help contract.** Either render the shell help affordance and build the `?` panel, or remove the dead imports and mark the plan deferred. Dead code is worse than an honest gap.
8. **Stabilize Studio Controls before adding primitives.** Freeze new control families for a short hardening window, reduce `!important` and duplicate selectors, split the monoliths, and certify the segmented/snap/checklist families visually.
9. **Make documentation status machine-truthful.** Regenerate the resource directory, add implementation receipts to plans, and distinguish planned, implemented, default-merged, verified, and production-live in one view.
10. **Measure the Brain, not just its modules.** Add evidence coverage, answer faithfulness, refusal quality, claim accuracy, and outcome-linked learning metrics. Otherwise more logic modules will increase surface area without proving creator value.

---

## Important notes and context

- **Merged is not shipped.** Throughout this report, "merged" means merged to the repository default branch. It does not mean production. The production branch is `main` per the repository guidance, and `main` is materially behind and divergent.
- **Source audit is not runtime certification.** Many documents and PRs say this explicitly. I did not run the application, browser flows, PostgreSQL, or the full test suite. CI logs and source imports were the verification available.
- **The team is honest about gaps.** The Brain acceptance document, evidence registry, Studio audit, and many PR bodies clearly list what is not done. That is a strength. The risk is that honest gap notes coexist with merges and status language that can still be read as completion.
- **The codebase has real architectural assets.** Typed evidence, fail-closed scope, canonical analytics adapters, server-side channel profiles, token governance, and documented ownership are worth preserving. The recommendation is not a rewrite; it is completion and consolidation.
- **PR duplication and churn are material.** The window contains duplicate or superseded PRs, closed alternatives, a 2,049-file closed PR ([PR #162](https://github.com/viewtubeconor/viewtube/pull/162)), and repeated reverts. This increases review risk and makes the canonical state harder to identify.
- **Docs are now a product risk, not just a cost.** With 873 docs files and 255 changed in ten days, stale or contradictory authority can mislead both humans and agents. Documentation truth needs the same completion discipline as code.

---

## 50 best ideas

### Evidence and AI Brain

1. Wire `ProjectEvidence` into the Brain orchestrator and context broker behind a flag, with an active-project scope test.
2. Add an evidence coverage dashboard for all eleven owners with live, missing, stale, and blocking states.
3. Attach a per-answer evidence receipt covering prompt IDs, graded IDs, persisted IDs, omissions, and served model.
4. Ship the Evidence Trace Explorer over completed-turn metadata, with missing and stale rows linked to source.
5. Add evidence pinning to projects, scripts, and decisions with freshness and unresolved-source warnings.
6. Strengthen numeric claim linking for units, scale, percent, and timeframe, with false-positive and false-negative tests.
7. Add temporal validity, observed time, and supersession semantics to evidence records and show "as of" in the UI.
8. Build a cross-owner evidence conflict detector and creator resolution workflow.
9. Wire an outcomes evidence producer with checkpoint windows and comparability guards.
10. Wire a publishing evidence producer from the approved snapshot and publish transaction.
11. Wire a Vault evidence producer for asset metadata, usage, and lineage.
12. Ship the Channel Knowledge review page with confirm, edit, and retire requests plus an audit trail.
13. Restore per-entry export and AI-use permissions, or explicitly revise the privacy plan and document the trade-off.
14. Add a "Why does the Brain think this?" path from an answer to its knowledge entry and supporting evidence.
15. Add rejected-directions memory per project and surface it in strategy prompts.
16. Add a persistent working-context bar with lock and drift alerts.
17. Add profile completeness with a next-best-question recommendation rather than only a percentage.
18. Build a Style DNA review surface with provenance, extraction version, drift, and creator confirmation.
19. Add a prompt evidence readiness gate that blocks or degrades prompts with missing required evidence owners.
20. Persist prompt registry IDs in turn metadata and audit runtime prompt reachability.
21. Enforce answer-citation certification inside the Brain answer pipeline, not only as a helper.
22. Build a golden evaluation set for faithfulness, refusal, claim accuracy, and goal accuracy, and gate releases on it.

### Projects

23. Replace title-slug project identity with a stable Project ID and rename-safe migration aliases.
24. Add a server project table and API with channel scope, optimistic concurrency, and idempotent retry.
25. Cut over one Project surface to the durable store behind a feature flag with honest browser-only disclosure.
26. Add cross-device resume and field-level conflict resolution for project records.
27. Ship Project Memory for decisions, constraints, rejected ideas, open questions, and evidence links.
28. Ship a Project Intelligence panel for risks, blockers, next actions, and evidence coverage.
29. Add a dependency and blocker graph across project tasks, assets, approvals, and publish steps.
30. Add a post-publish learning loop tied to the same Project and ContentBuild identity.
31. Add campaign and series grouping with inherited context and reusable project templates.
32. Add a project health score covering completeness, blockers, evidence, and schedule risk.

### Channel context

33. Migrate the legacy ten-field creator profile into the canonical 30-question model and retire the adapter after caller and saved-data proof.
34. Add a channel-switch isolation test across profile sync, context graph, Brain controls, and Brain prompts.
35. Attach analytics, public research, competitor, and topic evidence to the context graph with typed edges.
36. Add channel-context change history with observed time, valid time, and sources.
37. Replace completion percentage with confidence, freshness, coverage, and missing-evidence states.
38. Add field-level profile conflict merging instead of whole-profile keep-local or use-server choices.
39. Add competitor and topic provenance with unresolved and low-confidence states visible.
40. Add channel-context export, delete, and privacy controls with receipts.
41. Expand the channel intelligence adapter to more datasets and missing-state coverage.
42. Add cross-device onboarding resume with server profile hydration, offline queue, and conflict proof.

### Documentation and governance

43. Build a documentation truth dashboard showing planned, implemented, default-merged, verified, and production-live status per domain.
44. Generate the document registry from frontmatter and fail CI on unregistered canonical documents.
45. Require implementation receipts before a plan can move from proposed to complete.
46. Consolidate overlapping Brain evidence and context documents into one authority with links to supporting audits.

### Studio and release

47. Freeze new Studio primitives for a hardening window and reduce `!important`, duplicate selectors, and CSS import fragility.
48. Split `StudioControls.tsx` and the confirmed catalog along stable family boundaries.
49. Add a visual regression matrix for every primitive, size tier, state, desktop width, and phone width.
50. Reconcile the default branch with `main`, cut a release branch, and stop developing on a long-lived fix branch.


---

## Source index

- [Repository](https://github.com/viewtubeconor/viewtube)
- [Pull requests created since 2026-12-09](https://github.com/viewtubeconor/viewtube/pulls?q=is%3Apr+created%3A%3E%3D2026-12-09)
- [Default-branch commits](https://github.com/viewtubeconor/viewtube/commits/fix/studio-controls-regression-recovery-2026-10-31)
- [Release-gate run inspected](https://github.com/viewtubeconor/viewtube/actions/runs/50440255443)
- [PR #24: generation boundary, spend controls, onboarding, canonical analytics](https://github.com/viewtubeconor/viewtube/pull/24)
- [PR #25: Brain first-run certification and durable projects](https://github.com/viewtubeconor/viewtube/pull/25)
- [PR #96: Studio Controls comprehensive audit](https://github.com/viewtubeconor/viewtube/pull/96)
- [PR #129: Brain foundation evidence/context reconciliation](https://github.com/viewtubeconor/viewtube/pull/129)
- [PR #131: channel-scoped context graph evidence](https://github.com/viewtubeconor/viewtube/pull/131)
- [PR #136: channel-scoped creator profile persistence](https://github.com/viewtubeconor/viewtube/pull/136)
- [PR #139: publish notification and YouTube quota guardrails](https://github.com/viewtubeconor/viewtube/pull/139)
- [PR #150: creator profile sync queue](https://github.com/viewtubeconor/viewtube/pull/150)
- [PR #152: Settings and onboarding profile sync](https://github.com/viewtubeconor/viewtube/pull/152)
- [PR #163: creator profile store verification](https://github.com/viewtubeconor/viewtube/pull/163)
- [PR #169: channel context, evidence, knowledge integration](https://github.com/viewtubeconor/viewtube/pull/169)
- [PR #171: evidence registry and completion plan](https://github.com/viewtubeconor/viewtube/pull/171)
- [PR #173: project evidence producer](https://github.com/viewtubeconor/viewtube/pull/173)
- [PR #174: Vault service foundation and import reconciliation](https://github.com/viewtubeconor/viewtube/pull/174)
- [PR #177: channel intelligence canonical adapter](https://github.com/viewtubeconor/viewtube/pull/177)
- [PR #178: Phase 2 channel knowledge logic](https://github.com/viewtubeconor/viewtube/pull/178)
- [PR #179: Studio upload frame thumbnails](https://github.com/viewtubeconor/viewtube/pull/179)
- [PR #180: EvidenceProducer contract and equivalence tests](https://github.com/viewtubeconor/viewtube/pull/180)
- [PR #183: complete prompt inventory](https://github.com/viewtubeconor/viewtube/pull/183)
- [PR #186: top three creator capabilities plan](https://github.com/viewtubeconor/viewtube/pull/186)
- [PR #188: StudioCheckboxCard](https://github.com/viewtubeconor/viewtube/pull/188)
- [PR #190: user guide and contextual help plan](https://github.com/viewtubeconor/viewtube/pull/190)
- [PR #191: snap accordion and mobile navigation](https://github.com/viewtubeconor/viewtube/pull/191)
- [PR #192: user guide split workspace](https://github.com/viewtubeconor/viewtube/pull/192)
- [PR #199: adaptive resource checklists](https://github.com/viewtubeconor/viewtube/pull/199)
- [PR #206: resource checklist syntax repair](https://github.com/viewtubeconor/viewtube/pull/206)
- [PR #207: segmented controls revert](https://github.com/viewtubeconor/viewtube/pull/207)
- [PR #208: segmented auto-fit](https://github.com/viewtubeconor/viewtube/pull/208)
- [PR #211: evidence producer registry open PR](https://github.com/viewtubeconor/viewtube/pull/211)
- [PR #214: segmented row packing](https://github.com/viewtubeconor/viewtube/pull/214)
- [PR #215: segmented narrow-column density](https://github.com/viewtubeconor/viewtube/pull/215)
