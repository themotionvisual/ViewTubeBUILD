# Onboarding Migration Map

**Status:** ACTIVE · compatibility retained  
**Parent:** [Brain domain authority](../BRAIN.md)  
**Canonical question owner:** `src/context/channelContextQuestions.ts`  
**Canonical profile owner:** `src/context/ChannelContextProfile.ts`  
**Persistence owner:** `src/services/aiBrainContext.ts`

## Existing storage contract

- Profile: `vt_ai_brain_context_v1`
- Completion: `vt_ai_brain_context_completed_v1`
- Dismissal: `vt_ai_brain_context_dismissed_v1`
- Channel-scoped keys append `:channel:${encodeURIComponent(channelId.trim().toLocaleLowerCase())}`.
- Profile envelope version remains 2.

Do not rename keys or bump schema version without a tested migration. Keep legacy source records recoverable.

## Legacy field map

| Legacy field | Canonical destination | Rule |
|---|---|---|
| `channelDescription` | `identity.description` | Direct semantic match |
| `mainTopicFocus` | `identity.niche` | Direct semantic match |
| `audienceDescription` | `audience.idealViewer` | Direct semantic match |
| `successDefinition` | `goals.successDefinition` | Direct semantic match |
| `mainYoutubeGoal` | `goals.primaryGoal` | Direct semantic match |
| `recurringSeriesName` | `content.recurringSeriesName` | Direct semantic match |
| `recurringSeriesDescription` | `content.recurringSeriesDescription` | Direct semantic match |
| `biggestWeakness` | `content.biggestWeakness` | Direct semantic match |
| `mostSuccessfulVideo` | `content.mostSuccessfulVideo` | Direct semantic match |
| `signupReason` | `intelligence.signupReason` | Direct semantic match |
| `audienceNiche` | ambiguous historical alias | Preserve; do not fan out |
| `whatNext` | ambiguous historical alias | Preserve; do not fan out |

## Migration sequence

1. Read and preserve the existing envelope.
2. Normalize into the existing version-2 profile.
3. Apply only semantically confirmed legacy mappings.
4. For unscoped legacy migration, require an exact normalized channel-label match.
5. Write a scoped copy without deleting the source record.
6. Preserve completion/dismissal state only for the matching channel.
7. Emit the existing creator-context-updated event.
8. Verify read-after-write and evidence projection.
9. Retire adapters only after every caller and saved format has a tested path.

## Safety cases

- Missing channel ID must not cause another channel's profile to load.
- A global profile with a different channel label must not migrate to the active channel.
- Empty guided input must not erase an existing answer unless the user explicitly clears it.
- An unchanged legacy alias must not overwrite a newer canonical field.
- Fields outside the guided flow must survive save/load unchanged.
