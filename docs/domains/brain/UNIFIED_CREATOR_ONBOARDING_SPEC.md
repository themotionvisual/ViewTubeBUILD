# Unified Creator Onboarding Specification

**Status:** IMPLEMENTED IN SOURCE · verification pending  
**Parent:** [Brain domain authority](../BRAIN.md)  
**Question owner:** `src/context/channelContextQuestions.ts`

## Canonical ownership

`CHANNEL_CONTEXT_QUESTIONS` is the only question-definition registry. It owns stable IDs, category, wording, requiredness, field path and evidence weight. The guided onboarding collection is a filtered view of that registry, not a second schema. Settings continues to expose the complete profile.

## Opening stage — 8 questions

1. Channel name — `identity.name`
2. Channel description — `identity.description`
3. Primary niche — `identity.niche`
4. Ideal viewer — `audience.idealViewer`
5. Primary channel goal — `goals.primaryGoal`
6. Content types — `content.types`
7. Brand voice — `brand.voice`
8. Biggest weakness/blocker — `content.biggestWeakness`

## Progressive stage — 12 questions

9. Secondary topics — `identity.subNiches`
10. Competitors/reference channels — `identity.competitors`
11. Twelve-month success definition — `goals.successDefinition`
12. Priority ranking — `goals.priorityRanking`
13. Products/services/offers — `goals.offers`
14. Viewer call to action — `goals.primaryCTA`
15. Audience segments — `audience.segments`
16. Publishing frequency — `content.frequency`
17. Recurring series name — `content.recurringSeriesName`
18. Recurring series format/payoff — `content.recurringSeriesDescription`
19. Priority themes — `content.priorityThemes`
20. Themes to avoid — `content.blockedThemes`

## Full profile

The remaining canonical questions stay available in settings: viewer problem, experience level, transformation, best formats, most successful video, style influences, creativity scale, source preferences, capability preferences and signup reason. Existing saved values are retained.

## Provenance and permissions

- Creator-entered answers remain `USER_PROVIDED`, not independently verified.
- Measured analytics and imported/public evidence remain with their own evidence owners.
- Source and capability preferences do not authorize access.
- Runtime Brain User Controls and capability authorization remain authoritative.
- Do not infer sensitive personal data.
- Keep answers channel-scoped; do not silently assign global legacy data to a different channel.
- Skipping a question must not erase an existing answer.
- Unchanged stale legacy aliases must not overwrite newer canonical fields.

## Persistence and migration

Use the existing `loadAiBrainContext`, `saveAiBrainContext` and `saveChannelContextProfile` functions. Existing localStorage keys remain compatibility storage and are not durable server persistence.

The legacy 10-field profile and `AI_BRAIN_INTAKE_QUESTIONS` remain compatibility adapters, not the canonical user-facing questionnaire. Retire them only after imports, callers, saved records and migration coverage are accounted for.

## Completion semantics

Required-field completion measures answer coverage only. It is not confidence, evidence quality, channel health or readiness.
