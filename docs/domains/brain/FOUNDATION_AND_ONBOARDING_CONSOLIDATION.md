# Brain Foundation & Onboarding Consolidation

**Class:** DOMAIN_IMPLEMENTATION_PLAN  
**Parent authority:** [ViewTube Brain](../BRAIN.md)  
**Status:** ACTIVE PLAN · Batch 1 and Batch 2 source work staged for verification  
**Created:** 2026-12-14

> This document records the repository-grounded plan and implementation decisions. It is subordinate to `docs/domains/BRAIN.md`; it does not create a second Brain runtime, creator profile store, evidence ledger, analytics owner or task registry.

## 1. Executive direction

Adopt one canonical owner for each kind of information, one authoritative workflow for each capability, and compatibility adapters only where temporarily necessary.

The Brain already has meaningful foundations. The immediate problem is uneven end-to-end completion and durability: overlapping intake generations, capability scaffolds, local-only stores, context projections without evidence links, and stale governance inventories.

Do not begin by deleting major Brain services, replacing the context broker, adding a new database or creating another knowledge graph. First reconcile current owners, preserve saved data, connect existing entry points and prove the user journey.

## 2. Repository facts

- `src/context/channelContextQuestions.ts` owns the canonical 30-question registry.
- `src/context/ChannelContextProfile.ts` owns the structured profile shape.
- `src/views/settings/ChannelContextSettingsSection.tsx` reads the canonical registry and saves through `saveChannelContextProfile`.
- `src/views/AIBrainCommandInterface.tsx` contains the first-run wizard and uses the same channel profile.
- `src/services/aiBrainContext.ts` retains a legacy 10-field `AiBrainCreatorProfile`, aliases, localStorage keys and compatibility synchronization. The envelope is version 2 and includes `channelContext`.
- The guided first-run flow is defined as a 20-question projection: eight opening questions and twelve progressive questions. The full registry remains available to settings and evidence projection.
- `src/features/capabilities/channel-context-intake/ChannelContextIntakeApi.ts` uses `scaffold://channel-context-intake`; its save method throws. Its route is registered, so it cannot be called unused without a route/caller audit.
- `EvidenceQualityValidationApi.ts` is also a scaffold; deterministic quality logic already exists in `BrainEvidenceQuality`.
- `ChannelContextGraphBuilder` is a creator-context projection with empty evidence IDs, not an evidence-lineage graph.
- `BrainUserControls`, `StyleProfile`, `BrainOutcomeLedger` and `BrainTrace` have distinct meanings and should not be collapsed.
- Creator context, controls, style profiles, outcome ledger and the interim trace sink have local-storage durability limitations.
- `governance/convergence/capability-evidence-map.json` requires regeneration against verified current source.

## 3. Five rules

1. One canonical owner per data concept; no parallel registries, profile stores, evidence ledgers or runtimes.
2. Preserve provenance: creator-provided answers, measured evidence, derived interpretations and preferences remain distinct.
3. Preserve account/channel/project scope; never assign an unscoped profile to a channel by guess.
4. Preference is not permission; onboarding answers never grant capability access.
5. Prove reachability and migration before quarantine or deletion.

## 4. Batch 1 — quick wins

1. Reconcile the registry count and distinguish full profile questions from guided onboarding.
2. Keep one canonical question registry and stable IDs.
3. Document the 8-question opening stage and 12-question progressive stage.
4. Inventory profile fields, legacy aliases, storage keys and migration constraints.
5. Inventory onboarding entry points, route registrations and consumers.
6. Classify Channel Context Intake as a registered scaffold, not an unused file.
7. Classify Evidence Quality Validation as a scaffold over an existing canonical quality owner.
8. Document creator-answer epistemic status and evidence boundaries.
9. Inventory field use across settings, wizard, context resolution and evidence projection.
10. Mark the capability/evidence map for regeneration and verification.
11. Establish status conventions: verified, implemented-unverified, scaffold, proposed, retired.
12. Create ownership and quarantine registers.
13. Keep creator-context projection distinct from evidence lineage.
14. Keep outcome records distinct from execution traces.
15. Record local-only persistence limitations without inventing a replacement store.

## 5. Batch 2 — unified onboarding

### 5.1 Canonical registry

The complete `CHANNEL_CONTEXT_QUESTIONS` remains the single source for question identity, category, field path, requiredness and evidence weight. The guided first-run experience is a filtered view over it, not another schema.

**Opening (8):** channel name, one-sentence description, primary niche, ideal viewer, primary goal, content types, brand voice, biggest current weakness/blocker.

**Progressive (12):** sub-niches, competitor/reference channels, 12-month success definition, goal priority order, offers, viewer call-to-action, audience segments, publishing frequency, recurring series name, recurring series description, priority themes, blocked themes.

The complete profile remains available in settings. Advanced questions are not discarded from saved profiles.

### 5.2 Answer semantics

Keep five information classes separate: creator-provided fact/claim, creator preference, creator goal, observed evidence, and derived interpretation.

Creator answers remain `USER_PROVIDED`; they are not automatically promoted to verified evidence. The context graph remains a context-only projection until it carries real evidence IDs. Completion measures required-answer coverage only.

### 5.3 Legacy compatibility

The legacy 10-field profile remains an adapter while callers and saved records are migrated. Preserve storage keys and channel-scoped migration rules. Do not delete global legacy data after a scoped copy. Do not fan ambiguous fields such as `audienceNiche` or `whatNext` into multiple canonical fields without semantic verification.

| Legacy field | Canonical destination |
|---|---|
| `channelDescription` | `identity.description` |
| `mainTopicFocus` | `identity.niche` |
| `audienceDescription` | `audience.idealViewer` |
| `successDefinition` | `goals.successDefinition` |
| `mainYoutubeGoal` | `goals.primaryGoal` |
| `recurringSeriesName` | `content.recurringSeriesName` |
| `recurringSeriesDescription` | `content.recurringSeriesDescription` |
| `biggestWeakness` | `content.biggestWeakness` |
| `mostSuccessfulVideo` | `content.mostSuccessfulVideo` |
| `signupReason` | `intelligence.signupReason` |

### 5.4 Proposed answer envelope

This is a future contract proposal, not an existing type:

```ts
interface CreatorContextAnswer {
  questionId: string;
  value: unknown;
  channelId: string;
  source: "creator_onboarding" | "creator_settings" | "creator_correction";
  epistemicStatus: "user_provided" | "observed" | "derived";
  confidence?: number;
  createdAt: string;
  updatedAt: string;
  validFrom?: string;
  validUntil?: string;
  supersedesAnswerId?: string;
}
```

Do not use this proposal to justify a second persistence store.

## 6. Ownership decisions

| System | Decision |
|---|---|
| Questions | Keep `channelContextQuestions.ts` as sole registry |
| Profile | Keep `ChannelContextProfile.ts` |
| Scoring | Keep `ChannelContextScoring.ts`; completion only |
| Persistence | Keep `aiBrainContext.ts`; legacy adapter remains temporary |
| Settings | Keep full profile editor |
| First-run wizard | Keep in Brain UI; use staged projection |
| Intake API/page | Registered scaffold; route audit before retirement |
| Evidence quality API | Scaffold; canonical quality owner is `BrainEvidenceQuality` |
| Context graph | Keep as context projection, not evidence lineage |
| Evidence records/resolver | Keep canonical evidence owners |
| Context broker/resolver | Keep bounded responsibilities |
| User controls | Keep; runtime authorization remains separate |
| Style profile | Keep separate from general creator context |
| Outcome ledger | Keep distinct from traces |
| Brain trace | Keep distinct from outcome records |
| Capability evidence map | Regenerate and verify |

## 7. Roadmap

- **Batch 1:** inventory, ownership, documentation, quick wins, migration and quarantine gates.
- **Batch 2:** canonical registry, 8+12 staged first-run flow, full settings profile, legacy compatibility, channel isolation and evidence tests.
- **Batch 3:** route/import reachability audit and scaffold retirement or real adapters.
- **Batch 4:** evidence quality, numeric units/timeframes, effective-access receipts and end-to-end lineage tests.
- **Batch 5:** durable authenticated persistence, sync, versioning, export/deletion and multi-device verification.

## 8. Quarantine protocol

Identify path, owner, callers/imports/routes/tests and data dependencies; classify; prove replacement; migrate; quarantine with recovery instructions; verify imports/routes/tests/migrations/typecheck/build; remove only after acceptance and approval. Quarantine is temporary, not a permanent parallel source tree.

## 9. Acceptance gates

- One canonical question registry.
- Eight opening and twelve progressive guided questions.
- Full profile remains in settings.
- Existing answers and legacy data survive migration.
- Channel scope protections remain intact.
- Creator answers remain user-provided.
- Preferences do not grant permissions.
- No old definition removed while it has consumers.
- Scaffold routes not deleted before reachability checks.
- Context graph and evidence lineage remain distinct.
- Capability map and docs agree with source.
- Focused tests, typecheck and build pass before merge.

## 10. Verification boundary

Source inspection and architecture decisions are repository-grounded. Source edits are not test certification. Run focused tests, relevant suite, typecheck and build in CI or a checked-out environment before merge. No live YouTube OAuth/API, multi-device durability or production runtime certification is claimed.

## 11. Related documents

- [Unified Creator Onboarding](./UNIFIED_CREATOR_ONBOARDING_SPEC.md)
- [Migration Map](./ONBOARDING_MIGRATION_MAP.md)
- [System Consolidation Register](./BRAIN_SYSTEM_CONSOLIDATION_REGISTER.md)
- [Quarantine Register](./BRAIN_QUARANTINE_REGISTER.md)
- [Acceptance Checklist](./BRAIN_FOUNDATION_ACCEPTANCE.md)
- [Evidence & Context Audit](./EVIDENCE_AND_CONTEXT.md)
