# Evidence Source Index Registry and Top-Ten Completion Plan

**Class:** REFERENCE (projection; not a new authority)
**Status:** DRAFT - ratings and completion percentages are estimates from a static document read; not runtime-verified
**Created:** 2026-12-16
**Updated:** 2026-12-17 (EV-06 producer status; PR #177 and #180; Wave 0 status and CI results)
**Extends:** docs/brain/EVIDENCE_SOURCES_REGISTRY.md; tasks/ai-brain-evidence-completion/plan.md
**Rule:** Producers project; they never store. Missing is never zero. Scope mismatch fails closed. Model output is never evidence.

## 1. Scales

- Value (V): 1-10, proportionate to the other sources.
- Brain (B): 0-10 availability/integration with the Brain prompt path.
- Done %: estimated completion of the source end to end.
- Reliability (R): 1-10 trust in the natural source.
- Page: UI location; TBD means not traced.

## 2. Registry

| ID | Source | Class | Page | Code | V | B | % | R | Natural source | Owner | Scope | Privacy | Cadence | Plan and notes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| EV-01 | VT-SYNC analytics (34 datasets) | Live producer | Intelligence Hub > Evidence preflight | src/services/analytics-canon/*; brain/EvidenceRecord.ts; EvidenceIntelligenceResolver.ts | 10 | 9 | 85 | 8 | VT Sync Local snapshot | analytics-canon | Channel | Low | Per sync | Add observedAt from source timestamps; test partial/stale/failed; port to main |
| EV-02 | Creator answers (30 questions) | Live producer | Settings / onboarding | brain/CreatorAnswerEvidence.ts; context/channelContextQuestions.ts | 8 | 9 | 85 | 6 | Creator input | creator-confirmed | Channel | Medium | On edit | Fill graph evidenceIds; migrate and retire legacy adapter; wrapped by creatorConfirmedEvidenceProducer in PR #180 |
| EV-03 | Audience comments | Declared, no producer | TBD | AudienceEvidenceCollector.ts; BrainCommunicationIngestion.ts | 8 | 3 | 25 | 7 | YouTube comments | comments | Video/channel | High | Daily | Privacy gate first; project packets; redaction |
| EV-04 | Transcripts | Declared, no producer | TBD | not traced | 7 | 1 | 10 | 8 | Captions | transcript | Video | Medium | On upload | Trace storage owner; time-ranged records |
| EV-05 | Vault asset metadata | Declared, no producer | Vault | BrainVaultAdapter.ts; asset-engine/ | 6 | 3 | 30 | 8 | Uploaded assets | vault | Project/asset | Medium | On change | Project facts with provenance |
| EV-06 | Project and ContentBuild plan fields | Producer written, not wired (PR #173) | Projects | src/services/brain/ProjectEvidence.ts (buildProjectEvidenceRecords); __tests__/ProjectEvidence.test.ts; BrainProjectContext.ts | 8 | 2 | 40 | 8 | Project records | project | Project | Low | On change | Covers title, topic, format, planned publish date, target audience as USER_PROVIDED (plan state, not measured). Fails closed on channel mismatch. Not yet called from the turn (step 1.2b): wire where creator-answer records merge into the pack. PR #173 states tests were written but not run. Does not cover stage, decisions or requirements. |
| EV-07 | Publish snapshot | Declared, no producer | Publishing | PublishTransaction; BrainPublicationOutcomeBridge.ts | 7 | 3 | 25 | 9 | Publish transaction | publishing | Video | Low | On publish | Record exact published metadata |
| EV-08 | Outcome ledger | Declared, no producer | Algorithm/Outcomes | BrainOutcomeLedger.ts; AlgorithmEvaluationEngine.ts | 9 | 4 | 35 | 7 | Measured results | outcomes | Video/project | Low | Per checkpoint | Checkpoint+window records; lift 500 cap |
| EV-09 | Experiments | Declared, no producer | TBD | AlgorithmWorkflowOutcomeBridge.ts | 7 | 2 | 15 | 6 | Creator A/B tests | experiment | Video | Low | Per test | HYPOTHESIS until measured; limitations |
| EV-10 | Public research | Declared, no producer | Resource Library | NicheKnowledge.ts | 5 | 3 | 25 | 5 | Public web | research | Global | Low | Weekly | Source URL and retrieval date |
| EV-11 | Direct YouTube reads | Declared, no producer | TBD | not traced | 6 | 2 | 10 | 9 | YouTube APIs | youtube-read | Channel/video | Low | On demand | Fold into analytics-canon or keep separate |
| EV-20 | Readiness and record quality | Derived | Evidence preflight | BrainEvidenceQuality.ts | 8 | 9 | 85 | 8 | Computed | brain | Channel | Low | Per turn | Mixed-owner grading tests |
| EV-21 | Specialist intelligences | Derived | Intelligence Hub | StatisticsIntelligence.ts; AudienceIntelligence.ts; ChannelIntelligence.ts; OpportunityIntelligence.ts; Algorithm*.ts | 9 | 7 | 65 | 7 | Analysis of EV-01 | brain | Channel | Low | Per request | Keep evidenceIds. PR #177 (channel intelligence canonical adapter) is open and not yet reviewed against this registry. |
| EV-22 | DerivedSignal producers | Derived | Intelligence Hub | AnomalySignalBridge.ts; OpportunityEvidenceAdapter.ts | 8 | 6 | 60 | 7 | Computed | brain | Channel | Low | Per sync | Enforce evidenceIds retention |
| EV-23 | Channel Knowledge | Derived | Planned page | ChannelProfileAdapter.ts; BrainMemoryClaims.ts | 8 | 5 | 45 | 6 | Reviewed claims | brain | Channel | Medium | On review | Editable page; review != promotion |
| EV-24 | Style profile | Context | Style settings | StyleProfile.ts; styleMetrics.ts | 5 | 4 | 45 | 5 | Exemplars | creator-confirmed | Channel | Medium | On edit | Provenance, drift; leave localStorage |
| EV-25 | Legacy creator profile | Legacy | Settings | aiBrainContext.ts | 2 | 5 | 70 | 4 | Creator input | creator-confirmed | Channel | Medium | Static | Retire after migration proof |
| EV-26 | Learning candidates | Derived | Algorithm learning | AlgorithmLearning*.ts; BrainLearningPersistence.ts | 7 | 5 | 55 | 6 | Outcomes | brain | Channel | Low | Per outcome | Close loop in Phase 4 |
| EV-27 | Evidence lineage | Diagnostic | Proposed UI-06 | asset-engine/EvidenceLineageDiagnostics.ts | 6 | 4 | 40 | 8 | Event ledgers | brain | Project | Low | On read | Extend beyond two ledgers |
| EV-28 | Runtime provenance | Diagnostic | Trace viewer (planned) | BrainRuntimeSnapshot.ts; BrainTrace.ts | 6 | 5 | 45 | 6 | Runtime | brain | Turn | Low | Per turn | Replace interim local sink |
| EV-29 | Per-turn evidence metadata | Live infrastructure | Brain chat drawer | aiBrainConversationStore.ts | 8 | 9 | 85 | 9 | Chat turns | brain | Turn | Medium | Per turn | Equivalence test drafted in PR #180 |
| EV-30 | Prompt evidence integrity | Live infrastructure | Backend | PromptEvidenceIntegrity.ts | 9 | 9 | 85 | 9 | Computed | brain | Turn | Low | Per turn | Confirm clipping drives grading; test drafted in PR #180 |
| EV-31 | Answer-evidence linking | Live infrastructure | Brain answers | evidence-connected-brain/evidenceLink.ts; numericClaims.ts | 8 | 7 | 60 | 5 | Computed | brain | Turn | Low | Per turn | Unit, scale, timeframe awareness |
| EV-32 | Channel context graph | Live infrastructure | Brain Controls map | context/ChannelContextGraphBuilder.ts | 6 | 6 | 65 | 7 | Creator context | creator-confirmed | Channel | Low | On change | Fill evidenceIds from EV-02 |

## 3. Planned, possible and potential sources

None has code yet. Each needs: scope the source, define an EvidenceProducer, add scope/freshness/missing tests, then add a registry row.

| ID | Source | Class | Page | V | R | Natural source | Scope | Privacy | Cadence |
|---|---|---|---|---|---|---|---|---|---|
| PL-01 | Audience retention curves | Planned | Analytics > Retention | 8 | 7 | YouTube Analytics | Video | Low | Per video |
| PL-02 | Traffic-source breakdown | Planned | Analytics | 7 | 8 | YouTube Analytics | Channel/video | Low | Daily |
| PL-03 | Thumbnail/title CTR and impressions | Planned | Analytics; Packaging | 8 | 8 | YouTube Analytics | Video | Low | Daily |
| PL-04 | Revenue and monetization | Possible | Analytics | 6 | 8 | YouTube Analytics (monetary) | Channel | High | Daily |
| PL-05 | Competitor public data | Possible | Opportunity radar | 7 | 6 | Public YouTube | Competitor | Low | Weekly |
| PL-06 | Search and keyword trends | Possible | Research | 6 | 5 | Search trends | Niche | Low | Weekly |
| PL-07 | Comment sentiment and themes | Possible | Audience Pulse | 7 | 5 | Derived from EV-03 | Video | High | Daily |
| PL-08 | Pinned evidence on projects | Planned | Projects | 7 | 9 | Creator pins | Project | Low | On pin |
| PL-09 | Rejected-directions memory | Possible | Projects | 5 | 8 | Creator decisions | Project | Low | On decision |
| PL-10 | Style DNA from top videos | Possible | Style | 5 | 6 | Confirmed exemplars | Channel | Medium | On confirm |
| PL-11 | Post-publish learning results | Planned | Outcomes | 8 | 7 | EV-07 + EV-08 | Video | Low | Per checkpoint |
| PL-12 | Brain feedback buttons | Possible | Brain chat | 5 | 6 | Creator feedback | Turn | Low | Per turn |
| PL-13 | Publishing calendar and cadence | Potential | Calendar | 5 | 9 | Calendar module | Channel | Low | On change |
| PL-14 | Sponsorship and partner pipeline | Potential | Partnerships | 4 | 7 | Partnership registers | Channel | Medium | On change |
| PL-15 | Cross-platform social metrics | Potential | Analytics (future) | 5 | 7 | Other platform APIs | Channel | Medium | Daily |
| PL-16 | Audience demographics | Potential | Analytics | 6 | 8 | YouTube Analytics | Channel | Medium | Weekly |
| PL-17 | Community posts and Shorts | Potential | Analytics | 4 | 7 | YouTube API | Channel | Low | Daily |
| PL-18 | Provider/model run telemetry | Potential | Gemini governance | 3 | 9 | Gateway logs | Turn | Low | Per call |

## 4. Top ten for completion

EV-01, EV-08, EV-02, EV-06, EV-03, PL-03, PL-01, EV-07, EV-04, EV-09. PL-01 and PL-03 may already arrive through VT-SYNC datasets; if so they extend EV-01 as metrics, not new producers.

## 5. Implementation plan

### Wave 0 - Foundation

1. Decide the promotion path to main (main is behind the default branch and lacks the evidence code).
2. Add one test proving prompt-rendered, graded and persisted records are the same set (EV-29, EV-30, EV-20).
3. Add a thin EvidenceProducer contract next to EvidenceRecord.ts (owner, project(input) -> EvidenceRecord[], scope rules).
4. Settle the privacy gate: Brain controls and redaction before comments and transcripts.
5. Regenerate governance/convergence/capability-evidence-map.json (last edited 2026-10-15).

### Wave 1 - Harden live sources (EV-01, EV-02)

- EV-01: source timestamps for observedAt; tests for partial, stale and failed mappings; check whether retention and CTR already exist in the datasets.
- EV-02: fill ChannelContextGraphBuilder evidenceIds; prove legacy field migration; retire EV-25.

### Wave 2 - First new producers (EV-06, EV-08, EV-07)

- EV-06: the producer exists (PR #173) but is not wired into the turn. Wire it (step 1.2b), run its tests, and extend it to stage, decisions and requirements. Update the registry row when wired.
- EV-08: checkpoint and window records; move off the 500-record localStorage cap using existing project storage.
- EV-07: record exact published metadata and YouTube identity.
- Reject cross-owner numeric comparisons unless metric context matches.
- Tests per producer: scope, freshness, missing-not-zero, isEvidenceRecord guard, prompt rendering.

### Wave 3 - Privacy-gated and measurement sources

- EV-03: project collected packets with redaction; verify capture-to-delete.
- EV-04: trace the storage owner; time-ranged video-scoped records.
- EV-09: HYPOTHESIS until measured; exposure, sample size, limitations.
- PL-01, PL-03: decide with EV-11 whether they belong in analytics-canon.

### Wave 4 - Brain and system availability

- Make each new owner selectable in selectEvidenceRecordsForPrompt; define a mixed-owner rule inside the 5-record, 3800-character budget.
- Build the Evidence Explorer (UI-04) and project evidence pins from plan steps 1.3 and 1.4.
- Make numeric claim matching unit, scale and timeframe aware (step 1.5).
- Update each shipped producer's row in the same PR; record receipts.

### Risks

Scope leakage (fail-closed tests); localStorage limits (no new large stores); privacy (comments and transcripts deferred); shared-file conflicts (narrow commits, independent reverts).

### Success criteria

At least three declared owners produce records beyond EV-01 and EV-02; prompt, grade and record equivalence is test-proven; creators can inspect a turn's evidence and pin records to a project.

## 6. Wave 0 status (2026-12-17)

| Item | Status |
|---|---|
| 0.1 Promotion path to main | Open - needs owner decision |
| 0.2 Equivalence test | Drafted in draft PR #180 (EvidenceRecord.prompt-equivalence.test.ts, 4 cases); not yet passing in CI |
| 0.3 EvidenceProducer contract | Drafted in draft PR #180 (EvidenceProducer.ts, EvidenceProducer.test.ts, 8 cases); not yet passing in CI |
| 0.4 Privacy gate | Open - needs owner decision; comments and transcripts remain blocked |
| 0.5 Regenerate capability-evidence-map.json | Open - needs the generator run locally |
| Registry and plan documented | Done - this file |

### CI on draft PR #180 (first run, 2026-12-17)

Passed (6 of 10): local-smoke, brain-quality-loop, gemini-governance, production-build, calendar-contracts, conversation-handoff-contract.

Failed (4 of 10): static-quality, focused-contracts, source-governance, full-suite.

The failure causes have not been read yet, so it is unknown whether they come from the new files or already exist on the default branch. Compare against a CI run on the default branch before changing the code.

### Related open PRs

- PR #177: channel intelligence canonical adapter (open, no review recorded).
- PR #180: EvidenceProducer contract and equivalence tests (draft).
