# Channel Context System

**Status:** Initial implementation and prompt-assembly integration are committed on `feat/channel-context-system-ui`; automated build/test verification remains pending.

## Ownership

- Questions and field paths: `src/context/channelContextQuestions.ts`.
- Profile shape: `src/context/ChannelContextProfile.ts`.
- Required-field completion: `src/context/ChannelContextScoring.ts`.
- Deterministic creator-answer graph projection: `src/context/ChannelContextGraphBuilder.ts`.
- Persistence: existing `vt_ai_brain_context_v1` storage and `loadAiBrainContext` / `saveAiBrainContext` in `src/services/aiBrainContext.ts`. The new `channelContext` field is backward-compatible and defaults to an empty profile for older records.
- UI: `src/views/settings/ChannelContextSettingsSection.tsx`, mounted in the existing AI Settings panel and built with exported Studio controls.

## Onboarding progression\n\n\`src/context/channelContextQuestions.ts\` is the sole question-definition owner. \`CHANNEL_CONTEXT_QUESTIONS\` powers profile settings, required-field scoring and creator-answer evidence. \`CHANNEL_CONTEXT_ONBOARDING_QUESTIONS\` is a filtered view split into \`CHANNEL_CONTEXT_OPENING_QUESTIONS\` (8) and \`CHANNEL_CONTEXT_PROGRESSIVE_QUESTIONS\` (12). The Brain first-run wizard asks the opening questions before offering the progressive stage; settings continues to expose the complete profile. Stable question IDs and \`contextField\` paths are migration contracts.\n\nThe legacy 10-field profile and \`AI_BRAIN_INTAKE_QUESTIONS\` in \`src/services/aiBrainContext.ts\` remain compatibility adapters for saved records and older callers. They are not a second user-facing question registry. Do not remove them until saved-profile migration and consumer reachability checks pass.\n\n## Data and evidence boundaries

Answers are creator-provided context, not observed evidence. The graph builder labels nodes from creator answers and currently emits empty `evidenceIds`; it does not claim external verification or manufacture evidence receipts. Competitor and topic identifiers are normalized for deduplication. Required completion is based on the question registry and reports actual field paths.

The canonical context question registry contains 30 questions across identity, goals, audience, content, brand, and intelligence. The guided first-run path is a 20-question projection over that same registry: eight opening essentials followed by twelve progressive questions. The remaining ten questions stay available in the full settings editor and are not a second intake schema. Array answers are entered as comma-separated values; creativity is constrained to 1–10. The current completion score measures required-answer coverage only; it is not a confidence, readiness, or channel-performance score.

## Phase 2 — Brain prompt integration

The AI Brain chat and retry prompt paths now pass the saved channel profile into `buildAIBrainSystemPrompt`. The prompt formatter emits only non-empty fields, labels them as creator-provided and unverified, includes creator-stated blocked themes, and explicitly says that source/capability preferences do not override runtime authorization. Focused formatter tests cover empty profiles, useful context, and omission of blank claims.

The account simulation default profile also includes the new empty `channelContext` shape. The prompt integration reads the canonical existing profile at each turn, so saved settings edits can affect the next request without introducing a parallel prompt store.

## Brain prompt integration

The existing `BrainOrchestrator` now loads the saved channel context and supplies it to both context-pack builds, including the rebuild after public research. `BrainContextBroker` emits a bounded `CREATOR-PROVIDED CHANNEL CONTEXT` section only when creator personalization is enabled and the normalized saved channel name matches the active channel label. Mismatches fail closed and are reported in omitted sections. The prompt explicitly marks these answers `USER_PROVIDED` and says they are not verified public evidence, measured facts, or technical permission grants.

The context is counted against the existing memory/context budget. Existing Brain User Controls and capability registry remain the authorities for technical access; the creator's selected capability preferences are not treated as permission escalation.

## Canonical runtime integration

- `src/services/brain/BrainOrchestrator.ts` reads `loadAiBrainContext().channelContext` and passes it to `buildBrainContextPack` on the initial and retry paths.
- `src/services/brain/BrainContextBroker.ts` injects the profile only when personalization is enabled and the saved channel name matches the active channel label. It marks the section `USER_PROVIDED`, does not present it as verified public evidence, and records mismatch/disabled omission reasons.
- The existing `src/services/brain/BrainCapabilityRegistry.ts` already owns the static capability definitions, including `channel-profile`. Creator-requested capability preferences remain personalization guidance and do not grant runtime authorization. No duplicate bootstrap or capability registry is introduced.
- The supplied draft's `src/core/context/types`, `src/core/capabilities/publicCapabilities`, and `src/core/bootstrap/registerDefaultCapabilities.ts` paths are not the canonical owners in this target branch.

## Phase 2 validation

Focused tests now cover graph projection, case-insensitive node/edge deduplication, safe fallback labels, required field paths, creativity range validation, and the existing broker's channel-name mismatch and personalization gates. CI/build/browser verification is still required before merge.
