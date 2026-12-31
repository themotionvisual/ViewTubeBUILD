# Evidence Sources Registry

**Class:** REFERENCE (projection; not a new authority)
**Status:** DRAFT - static source read, not runtime-verified. Producer coverage per owner is code-enforced (section 2a).
**Created:** 2026-12-16
**Corrected:** 2026-12-16 (see tasks/ai-brain-evidence-completion/phase-0-receipt.md); 2026-12-18 (producer coverage; EV-05, EV-06, EV-07, EV-08 adapters); 2026-12-19 (metadata-change evidence under publishing; EV-09 deferral reason); 2026-12-24 (EV-11 imported YouTube catalog producer and expanded field coverage)
**Code state described:** default branch fix/studio-controls-regression-recovery-2026-10-31 at 4a28b31, plus the producer adapters added in PR #211. main (1d3a979) is older and differs; see the receipt.
**Parent authorities:** docs/domains/BRAIN.md; docs/brain/EVIDENCE_UNIFICATION_PLAN.md; tasks/system-convergence/EVIDENCE-RECORD-DERIVED-SIGNAL-CONTRACT.md; docs/domains/brain/EVIDENCE_AND_CONTEXT.md
**Plan:** tasks/ai-brain-evidence-completion/plan.md

This registry lists every source of evidence or evidence-like data the code and docs identify, who owns it, how it works, and how it reaches the Brain. It does not create a store. An EvidenceRecord is a projection over the owner's data.

**Reading note:** entries were built from file listings, the contract files, selected source files and existing audit docs. Rows marked Live or Resolved were confirmed in source. Others rely on audit docs and need a code check. No producer adapter below has been run in a test environment by the author; CI results on PR #211 are the only verification.

## 1. The contract in one view

```
Owner system (source of truth)
   -> projection into EvidenceRecord (owner, scope, window, freshness, epistemic state, provenance)
   -> DerivedSignal (deterministic comparison / anomaly / opportunity; keeps evidenceIds)
   -> Specialist intelligence (Statistics, Audience, Channel, Opportunity, Algorithm)
   -> BrainRuntime (task-specific reasoning)
```

- Epistemic states (src/services/brain/EvidenceRecord.ts): KNOWN, OBSERVED, CALCULATED, USER_PROVIDED, INFERRED, HYPOTHESIS, ESTIMATE, STALE, MISSING, CONFLICTING.
- Declared owners: analytics-canon, youtube-read, comments, transcript, vault, project, publishing, outcomes, experiment, research, creator-confirmed.
- Missing is never zero. Stale outranks a current-looking label. Scope mismatch fails closed.
- Comparisons go through compareEvidenceRecords, which returns exact / normalized / directional / invalid. Models do not decide comparability.

## 2. Live producers of EvidenceRecords

| ID | Source | Owner value | Code anchors | How it works | Status |
|---|---|---|---|---|---|
| EV-01 | VT-SYNC analytics (34 active datasets) | analytics-canon | src/services/analytics-canon/ (vtSyncAdapter.ts, intelligenceEvidence.ts, currentEvidence.ts, metricComparability.ts); src/services/brain/EvidenceRecord.ts (projectCanonicalEvidenceRecords); EvidenceIntelligenceResolver.ts | VT Sync Local snapshot (in-memory + IndexedDB) is reshaped by a pure adapter. Every active VT_SYNC_VISIBLE_TABLE_DEFINITIONS entry appears once in the manifest. Each dataset metric becomes a record: available -> OBSERVED, confidence 1; partial -> 0.6; stale -> STALE, 0.35; failed/unavailable -> MISSING, 0. Missing metrics get explicit :missing records. observedAt is null on purpose (capture time is not observation time). Five preset windows. | Live (default branch). On main the older five-state version is present. |
| EV-02 | Creator answers (30-question channel-context registry plus legacy fields) | creator-confirmed | src/services/brain/CreatorAnswerEvidence.ts (buildCreatorAnswerEvidenceRecords); src/context/channelContextQuestions.ts; src/services/aiBrainContext.ts | One record per answered field. Id creator-answer:{channelId}:{field}; sourceRef ai-brain-context:{field}; state USER_PROVIDED; limitation that the answer is not independently verified; scoped to a channel. Tests assert one record per question. | Live (default branch). Confirmed in source and tests. |

| EV-11 | Imported YouTube channel/video/playlist metadata | youtube-read | src/services/brain/YouTubeReadEvidence.ts; src/services/brain/BrainEvidenceIntake.ts; src/services/canonicalSync/storage.ts | Reads canonical channel, channel-filtered video inventory and playlist records from IndexedDB. Projects channel metadata plus imported video/playlist inventory counts, up to 12 query-relevant/recent video records, full descriptions and available content/policy flags, and playlist metadata with exact IDs, freshness and provenance. Analytics API metrics remain EV-01; prompt evidence remains bounded by the Brain evidence budget. | Live (default branch candidate; CI pending). |

## 2a. Producer coverage (code-enforced)

Every EvidenceOwner has a coverage decision in src/services/brain/EvidenceProducerRegistry.ts (`EVIDENCE_OWNER_COVERAGE`): live, adapter-ready, or deferred with a reason. `scripts/audit/evidence-registry-governance.mjs` fails when an owner has no decision, a registry id repeats, a live or adapter-ready owner lacks a producer file or test, or a row below does not name its owner. The Evidence Registry Governance workflow runs it.

Current decisions: analytics-canon (EV-01), creator-confirmed (EV-02), project (EV-06), research (EV-10), outcomes (EV-08), publishing (EV-07), vault (EV-05) and youtube-read (EV-11) are live; no owner is adapter-ready; comments (EV-03), transcript (EV-04) and experiment (EV-09) remain deferred. Live now means a shipped producer, a passing producer test, per-turn intake wiring and a row below all exist. Adapter-ready is retained as a vocabulary value for owners with a producer but no production wiring, and currently has no members. When a producer ships, change its status in that table and update its row here in the same PR.

## 3. Deferred owners without a live producer

Superseded scope note: this section was written when every row below lacked a live producer. EV-05, EV-07, EV-08 and EV-10 are now live and their rows are kept as lineage; the heading is retained as written rather than renumbered. The rows that are still deferred are EV-03, EV-04 and EV-09.

| ID | Owner value | Natural source | Existing anchors | What a producer must do |
|---|---|---|---|---|
| EV-03 | comments | Audience comments and activity | AudienceEvidenceCollector.ts, BrainCommunicationIngestion.ts, commentEngagement.ts | Project collected packets into records; keep the acquisition packet. Respect Brain controls and redaction. Deferred until the capture-to-delete path is verified. |
| EV-04 | transcript | Video transcripts | transcript storage/acquisition owners (not yet traced) | Project time-ranged records with video scope. Same privacy gate as comments. |
| EV-05 | vault | Asset metadata, usage, lineage | BrainVaultAdapter.ts, Asset Engine, src/services/asset-engine/, src/services/brain/VaultEvidence.ts | Live in the normal Brain path through the per-turn evidence intake (superseded: this cell previously read "Adapter-ready"). VaultEvidence.ts projects the output of searchVaultForBrain as OBSERVED metadata records (name clamped to 120 characters, kind, last-updated time). It requires channel and project scope and an explicit vaultAccessAllowed flag from the Vault Brain control. Vault assets carry a project id but no channel id, so only assets from the requested project are included and the channel association is inherited from the project. Tags, generation ids and file contents are not copied. Usage and lineage facts are not yet projected. |
| EV-06 | project | Project and ContentBuild state | BrainProjectContext.ts, resolveActiveBrainProject.ts, ContentBuild event stream, src/services/brain/ProjectEvidence.ts | Live in the normal Brain path. The orchestrator resolves the project producer input once from the active channel-scoped CreatorContext and shares it across both context builds; only records that survive final context rendering are included in the turn receipt. The producer projects plan fields only (title, topic, format, planned publish date, target audience) as USER_PROVIDED. Stage, decisions and requirements still need records with projectId and contentBuildId. |
| EV-07 | publishing | Approved publish snapshot and transaction; ContentBuild metadata history | PublishTransaction.ts, ApprovedPublishSnapshot.ts, BrainPublicationOutcomeBridge.ts, src/services/brain/PublishingEvidence.ts, src/services/brain/MetadataChangeEvidence.ts | Live in the normal Brain path through the per-turn evidence intake, behind a verified ContentBuild-to-channel binding (superseded: this cell previously read "Adapter-ready, two producers"). PublishingEvidence.ts projects local publish transactions into status, YouTube video id, approved snapshot hash and scheduled-time records. The caller resolves the channel from the ContentBuild because a transaction carries none. An ambiguous provider write is reported as MISSING with no value. Status is OBSERVED with an observation time only after the verify-remote-state step completed. MetadataChangeEvidence.ts projects ContentBuild metadata-history entries as OBSERVED records naming the operation and changed field names; before and after values are not copied, and a channel or ContentBuild id mismatch fails closed. Both sources live in browser storage, so records say they are not server-authoritative or verified against YouTube; server receipts and remote reconciliation are not covered. |
| EV-08 | outcomes | Outcome ledger and evaluations | BrainOutcomeLedger.ts, AlgorithmEvaluationEngine.ts, BrainRecommendationDecisionLedger.ts, src/services/brain/OutcomeEvidence.ts | Live in the normal Brain path through the per-turn evidence intake for BrainOutcomeLedger only (superseded: this cell previously read "Adapter-ready for BrainOutcomeLedger only"). OutcomeEvidence.ts projects recorded workflow outcomes (accepted, rejected, corrected, completed, abandoned) as USER_PROVIDED records, channel-scoped, newest 20, without copying summaries. Records state they are not measured audience performance and that the ledger is browser-local and capped at 500. Evaluation results and checkpoints through AlgorithmEvaluationEngine are not yet projected. |
| EV-09 | experiment | Title, thumbnail and format experiments | contracts.ts (experiment.started and experiment.completed event types), experimentId identity fields, AlgorithmWorkflowOutcomeBridge.ts | Deferred: no experiment record store exists. The two experiment event types are declared on ContentBuild but nothing emits them. experimentId is only an identity link carried on action packets, publish transactions and outcome records. The A/B Thumbnail widget scores variants with simulated random numbers and is not evidence. AlgorithmWorkflowOutcomeBridge records workflow completion, not experiment results. Needed first: an owner that records hypothesis, exposure and a measured result. |
| EV-10 | research | Public research and niche knowledge | NicheKnowledge.ts, PUBLIC_PAGE_RESOLVER_COMPLETION.md, src/services/brain/ResearchEvidence.ts | Live in the normal Brain path. ResearchEvidence.ts projects each citation returned with a grounded research answer into exactly one record: channel-less, KNOWN, the citation URL as sourceRef, the citation id declared in provenance.evidenceIds, and confidence 0.6. Every record states "External source; not measured channel performance." and wikipedia citations add "Community-edited source; verify before relying on specifics." Freshness is fresh only when the citation access time is within 30 days of the newest citation in the batch, otherwise unknown; an unparseable access time yields no observedAt. Uncited research text produces no record. These records support audit and assessment only and never support channel performance claims, which is why they are assessed and recorded but kept out of the prompt evidence array. |

## 4. Evidence-like sources that are not EvidenceRecords

| ID | Source | Anchors | How it works | Relationship to evidence |
|---|---|---|---|---|
| EV-20 | Dataset readiness report | BrainEvidenceQuality.ts (buildBrainEvidenceQuality, buildBrainEvidenceRecordQuality) | Grades coverage, freshness, scope, missingness. Dataset-level report works on the canonical bundle. Record-level grade works on the exact prompt records. | Quality metadata over evidence. Dataset operational status stays separate from epistemic state. |
| EV-21 | Statistics, Audience, Channel, Opportunity, Algorithm specialists | StatisticsIntelligence.ts, AudienceIntelligence.ts, ChannelIntelligence.ts, OpportunityIntelligence.ts, Algorithm*.ts | Deterministic interpretation over canonical evidence. | Derived, never source evidence. |
| EV-22 | DerivedSignal producers | AnomalySignalBridge.ts, OpportunityEvidenceAdapter.ts, DeterministicAnalyticsInsights.ts, CurrentCanonicalAnalyticsInsights.ts, historicalMetadataIntelligence.ts | Emit or translate trend, anomaly, opportunity, cohort signals. Each must keep evidenceIds. historicalMetadataIntelligence compares 7 days before and 7 days after one explicit metadata version, keeps missing days missing, labels the result descriptive association only with no causal conclusion, lists confounders, and saves it as an analysis.completed event on the ContentBuild. Its sample-coverage grade uses the minimum observed days across all six metrics, so one sparse metric lowers it. | Derived layer. A comparison is not an experiment and is not stored as an EvidenceRecord. |
| EV-23 | Channel Knowledge | ChannelProfileAdapter.ts, ChannelKnowledgeProjection.ts, BrainMemoryClaims.ts | Typed claims with class, lifecycle, confidence, evidence references, contradiction metadata. Review does not equal promotion. | Knowledge may cite evidence but is not evidence. |
| EV-24 | Style profile | StyleProfile.ts, styleMetrics.ts | Creator-editable descriptor, up to 5 exemplars, stylometric features. Stored in localStorage (per audit). | Creator context. Needs provenance and drift tracking. |
| EV-25 | Legacy creator profile | aiBrainContext.ts (10 fields) | Compatibility adapter alongside the 30-question registry. | Retire only after caller and saved-data migration is proven. |
| EV-26 | Learning candidates and governance | AlgorithmLearningCandidates.ts, AlgorithmLearningGovernance.ts, AlgorithmLearningProfilePromotion.ts, BrainLearningPersistence.ts | Candidates from outcomes go through review before promotion. | Outputs of evidence, not inputs. |
| EV-27 | Evidence lineage | src/services/asset-engine/EvidenceLineageDiagnostics.ts; ContentBuild event stream; Algorithm Intelligence event ledger | Read-only ancestry reconstruction. Reports missing parents, duplicates, cycles, unresolved refs. | Diagnostic projection. Bounded to those two ledgers. |
| EV-28 | Runtime provenance | BrainRuntimeSnapshot.ts, BrainTrace.ts, BrainAttributionChain.ts | Snapshot is ContentBuild/generation provenance. Trace sink is browser-local and marked interim (per audit). | Not the chat-turn record. |
| EV-29 | Per-turn evidence metadata | aiBrainConversationStore.ts; AIBrainConversationTurn.metadata (evidenceRecords, promptEvidenceRecordIds, evidenceRecordQuality) | Completed turns persist the exact graded prompt records. isEvidenceRecord guards restore. | The per-turn record of what the model saw. |
| EV-30 | Prompt integrity | PromptEvidenceIntegrity.ts; getEvidenceRecordsActuallyRendered; selectEvidenceRecordsForPrompt | Bounds records (default 5 records, 3800 characters) and confirms which records actually reached the prompt. | Guarantees prompt, grade and record match. |
| EV-31 | Answer evidence linking | src/features/capabilities/evidence-connected-brain/evidenceLink.ts, CreatorAnswerEvidence.ts, numericClaims.ts | Ties answer references to supplied evidence IDs. Number matching is token-based (per audit). | Needs unit, scale and timeframe awareness. |
| EV-32 | Channel context graph | src/context/ChannelContextGraphBuilder.ts | Deterministic projection of channel, competitor and topic nodes. Attaches evidence ids only from creator-confirmed records whose channelId and sourceRef match exactly, and only when an expected channel id is supplied. | Context map with evidence links; not a lineage graph. |
| EV-33 | Prompt evidence requirements | src/services/brain/PromptEvidenceReadiness.ts | Declares which evidence owners a registered prompt id requires, reports ready, degraded or blocked readiness, and builds per-turn prompt provenance. Metadata only; stores no prompt text or evidence. No production prompt is registered with a requirement yet. | Governance over evidence use, not evidence. |

## 5. Consumers and surfaces

| ID | Surface | Anchor | Status |
|---|---|---|---|
| UI-01 | Evidence preflight | src/components/IntelligenceHub/EvidencePreflightPanel.tsx | Exists |
| UI-02 | Evidence panel | src/features/capabilities/shared/EvidencePanel.tsx | Exists |
| UI-03 | Evidence quality validation | src/features/capabilities/evidence-quality-validation/EvidenceQualityValidationApi.ts | Read-only adapter over resolveEvidenceIntelligence (confirmed) |
| UI-04 | Evidence Explorer / Health | docs/brain/ui-coverage/01-evidence-explorer.md | Proposed |
| UI-05 | Communication evidence review | docs/brain/ui-coverage/04-communication-evidence-review.md | Spec; capture-to-delete path to verify |
| UI-06 | Universal Evidence Lineage | docs/brain/ui-coverage/07-universal-evidence-lineage.md | Proposed |
| UI-07 | Evidence Conflict Explorer | docs/brain/ui-coverage/08-evidence-conflict-explorer.md | Proposed |
| UI-08 | Brain controls (with channel-context map) | src/views/BrainControlsPage.tsx, BrainUserControls.ts | Local-storage backed (per audit); no per-turn access receipts |

## 6. Known gaps

1. Eight live owners (analytics-canon, creator-confirmed, project, research, outcomes, publishing, vault, youtube-read) and no adapter-ready owner; three declared owners remain deferred (comments, transcript, experiment, each with a recorded reason in EvidenceProducerRegistry.ts). Superseded: this item previously read "Two live producers and four adapter-ready (project, outcomes, publishing, vault); five declared owners have none".
2. channel-context-intake capability API was reported as a scaffold (not rechecked).
3. Creator context, controls, style profiles, the outcome ledger (500 record cap) and the trace sink depend on localStorage (per audit, not rechecked). Publish transactions and snapshots are also browser-stored. server/brain-settings-store.mjs adds a revision-checked server store for controls, style profile and working context; it is not routed or used yet.
4. governance/convergence/capability-evidence-map.json was last edited 2026-10-15 (per audit).
5. Observation time is unknown for analytics records (observedAt null). Outcome, publishing and metadata-change records set observedAt only from a recorded timestamp.
6. Evidence lineage covers only ContentBuild events and the Algorithm Intelligence ledger.
7. main is behind the default branch; the evidence code above is not on main (see receipt).
8. The per-turn evidence intake reads the outcome ledger, publish transactions, ContentBuild metadata history, Vault assets, and the imported YouTube channel/video/playlist catalog. The orchestrator awaits this single channel-scoped intake and passes the frozen packet through resolveProducerEvidenceSection. Comments, transcripts and experiments still have no live producer. Superseded: this item previously read "None of the adapter-ready producers, nor collectProducerEvidence, are called from BrainContextBroker or BrainOrchestrator yet."
9. Vault assets carry no channel id; the vault producer relies on the project to scope them. Metadata history entries also carry no channel id; the caller resolves it from the ContentBuild.
10. experiment.started and experiment.completed are declared ContentBuild event types that nothing emits, so there is no experiment evidence to project.

Resolved since the 2026-12-13 audit: evidence-quality-validation is no longer a scaffold; the context graph attaches evidence ids.

## 7. Maintenance rule

When a producer ships, add or update its row here in the same PR, keep the owner value from EvidenceOwner, update its status in EVIDENCE_OWNER_COVERAGE, and add a producer test. Do not add rows for model output, creator goals, prompts or recommendations; those are not evidence.
