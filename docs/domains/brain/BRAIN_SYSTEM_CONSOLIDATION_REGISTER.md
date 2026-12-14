# Brain System Consolidation Register

**Status:** ACTIVE · inventory snapshot 2026-12-14  
**Parent:** [Brain domain authority](../BRAIN.md)  
**Controlling plan:** [Foundation & Onboarding Consolidation](./FOUNDATION_AND_ONBOARDING_CONSOLIDATION.md)

| System / path | Current role | Classification | Decision |
|---|---|---|---|
| `src/context/channelContextQuestions.ts` | Full profile questions and guided stages | Canonical | Keep as sole question owner |
| `src/context/ChannelContextProfile.ts` | Structured creator/channel profile | Canonical | Keep; explicit schema migration for extensions |
| `src/context/ChannelContextScoring.ts` | Required-field coverage | Canonical | Keep; completion only |
| `src/services/aiBrainContext.ts` | Profile load/save, channel scoping, legacy compatibility | Canonical + adapter | Keep; retire adapter after migration proof |
| `src/views/AIBrainCommandInterface.tsx` | Brain first-run wizard | Canonical UI | Use staged registry projection |
| `src/views/settings/ChannelContextSettingsSection.tsx` | Full profile editor | Canonical UI | Keep; full registry |
| `src/features/capabilities/channel-context-intake/ChannelContextIntakeApi.ts` | Scaffold fetch/write contract | Scaffold | Route/caller audit before retirement |
| `src/features/capabilities/channel-context-intake/ChannelContextIntakePage.tsx` | Registered capability page | Scaffold/registered | Keep pending route disposition |
| `src/features/capabilities/evidence-quality-validation/EvidenceQualityValidationApi.ts` | Scaffold quality API | Scaffold | Use `BrainEvidenceQuality` if capability retained |
| `src/context/ChannelContextGraphBuilder.ts` | Creator-provided context projection | Canonical projection | Keep distinct from evidence lineage |
| `src/services/brain/EvidenceRecord.ts` | Typed evidence contract | Canonical | Keep |
| `src/services/brain/EvidenceIntelligenceResolver.ts` | Evidence resolution | Canonical | Keep |
| `src/services/brain/BrainEvidenceQuality.ts` | Deterministic evidence quality | Canonical | Keep; no parallel quality owner |
| `src/services/brain/CreatorAnswerEvidence.ts` | Creator-answer evidence projection | Canonical | Keep; preserve USER_PROVIDED |
| `src/services/brain/BrainContextBroker.ts` | Task-aware context assembly | Canonical | Keep; no replacement broker |
| `src/services/brain/CreatorContextResolver.ts` | Read-only context facade | Canonical | Keep |
| `src/services/brain/BrainUserControls.ts` | Preferences and control state | Canonical | Keep; runtime authorization separate |
| `src/services/brain/StyleProfile.ts` | Creator-editable style | Canonical | Keep separate from general context |
| `src/services/brain/BrainOutcomeLedger.ts` | Outcome records | Canonical | Keep distinct from traces |
| `src/services/brain/BrainTrace.ts` | Execution traces | Canonical | Keep distinct from outcomes |
| `governance/convergence/capability-evidence-map.json` | Capability-to-evidence inventory | Generated/stale candidate | Regenerate and verify |

Unify interfaces where semantics match; do not collapse records whose meanings differ. Shared persistence plumbing may eventually be consolidated, but owner contracts for answers, evidence, controls, style, outcomes and traces remain distinct.


## Batch 3–4 implementation status

| Path/system | Current disposition | Remaining gate |
|---|---|---|
| Channel Context Intake page | Compatibility landing page; no scaffold API invocation | Verify canonical destination UX and route lifecycle |
| Channel Context Intake hook/API | Retained in quarantine | Confirm all callers/routes/flags before removal |
| Evidence Quality Validation API | Read-only adapter over canonical resolver and quality owner | Real channel data and scope verification |
| Evidence Quality Validation page | Uses canonical adapter; stub label removed | Browser/accessibility verification |
| ChannelContextGraphBuilder + BrainControlsPage | Read-only context map wired with expected-channel, creator-owner and exact-sourceRef guards | Browser-check channel switching/unscoped profiles; verify prompt/grade/snapshot parity |
| Evidence lineage | Remains a distinct canonical evidence graph | Prove prompt/grade/snapshot parity; do not merge graph semantics |
