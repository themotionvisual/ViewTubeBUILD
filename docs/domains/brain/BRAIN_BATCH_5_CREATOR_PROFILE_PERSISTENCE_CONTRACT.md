# Brain Batch 5 — Canonical Creator Profile Durability and Sync Contract

**Date:** 2026-12-14  
**Status:** Active implementation/verification contract · B5.1–B5.5 merged · B5.6 verification and migration open  
**Merged implementation:** PR #147 (B5.3 API hardening + B5.5 Settings/onboarding integration); PR #150 (B5.4 client sync queue)  
**Parent:** Brain foundation Batches 1–4A  
**Canonical UI:** `ChannelContextSettingsSection` and the existing Brain onboarding flow  
**Current local owner:** `src/services/aiBrainContext.ts`  
**Existing authenticated server owner:** `api/brain-intelligence.mjs` + `server/brain-intelligence-store.mjs`

## 1. Audit finding

The canonical channel-context profile currently persists in browser localStorage through `saveChannelContextProfile` and `saveAiBrainContext`. The settings UI currently calls `loadAiBrainContext()` and `saveChannelContextProfile(nextProfile)` without an explicit active channel ID. The service supports channel-scoped keys, but this settings call path does not pass the active channel ID.

The existing authenticated `/api/brain-intelligence?channelId=...` endpoint already:
- Resolves the ViewTube session user from the HttpOnly session cookie.
- Requires the requested channel to equal the connected channel on the authenticated account.
- Uses the existing PostgreSQL-backed Brain intelligence store.
- Persists events, lifecycle observations and typed learning records.
- Returns no-store responses and rejects missing channel IDs.

The typed learning record contract is intentionally limited to `assetOutcome`, `brainOutcome`, `evaluation` and `learningCandidate`. A creator profile is a different aggregate with different update semantics. Do not smuggle it into learning records or broaden the learning-record type union.

## 2. Canonical ownership decision

Keep one creator profile aggregate per authenticated ViewTube user and connected channel. Extend the existing Brain intelligence persistence owner; do not create another database, auth mechanism, API family or profile authority.

Recommended durable table:

```sql
viewtube_brain_channel_profiles (
  viewtube_user_id TEXT NOT NULL REFERENCES viewtube_users(id) ON DELETE CASCADE,
  channel_id TEXT NOT NULL,
  profile_version INTEGER NOT NULL,
  revision BIGINT NOT NULL,
  profile JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (viewtube_user_id, channel_id)
)
```

This is a dedicated aggregate table inside the existing Brain intelligence store, not a new subsystem. Keep learning records and event/observation tables unchanged.

## 3. Profile envelope

The API accepts only a versioned envelope:

- `schemaVersion`: integer, initially 1.
- `profileVersion`: the canonical ChannelContextProfile schema version.
- `channelId`: must equal the query channel ID.
- `expectedRevision`: the revision last read by the client; 0 means no profile has yet been read.
- `profile`: normalized canonical ChannelContextProfile only.
- `updatedAt`: server-owned on write; client timestamp is advisory and must not decide conflict resolution.

The server derives `viewtube_user_id` from the authenticated session. It must never accept a user ID from the request body.

GET returns `creatorProfile: null | { channelId, schemaVersion, profileVersion, revision, profile, updatedAt }`.

PUT returns the saved aggregate and new revision. If `expectedRevision` does not match the durable revision, return HTTP 409 with a stable `PROFILE_REVISION_CONFLICT` code and the latest server aggregate. Never silently use last-write-wins for two different edits.

## 4. Validation and isolation

Before write:
1. Reuse the endpoint's existing authenticated user and connected-channel check.
2. Require exact body `channelId === query.channelId`.
3. Validate supported schema/profile versions.
4. Normalize against the canonical ChannelContextProfile contract; reject unknown top-level fields rather than persisting arbitrary objects.
5. Enforce payload-size limits well below the endpoint's global 4 MB limit for a single profile.
6. Preserve optional/empty answers and existing creator data; do not infer facts or convert unanswered fields into assertions.
7. Use a transaction and row lock (or atomic conditional upsert) so revision comparison and increment are one operation.
8. Keep the in-memory fallback behavior clearly marked as non-durable; it must not return a production-style durable acknowledgement.

No channel label, handle, or display name may substitute for the stable connected channel ID in server storage keys.

## 5. Client synchronization contract

Keep existing localStorage keys and values as recoverable cache/migration sources. Do not delete or rename them in Batch 5.

Introduce a small profile-sync adapter alongside `aiBrainContext.ts`:
- Read the profile for the explicit active channel ID.
- If no server profile exists, offer the channel's local profile as a migration candidate.
- If a server profile exists and the local profile differs, preserve both and require an explicit choice. Client timestamps are advisory only and must not decide which profile overwrites the other.
- Queue local edits with channel ID, base revision, schema version, and a stable mutation ID.
- Send credentials with the existing session cookie.
- Remove a queued mutation only after the server acknowledges that exact mutation and revision.
- On 401, preserve pending data and show an unauthenticated/pending state.
- On 403, stop retries for that channel and surface a channel-ownership mismatch.
- On 409, preserve both versions and require explicit conflict resolution; never auto-merge arrays or overwrite creator corrections.
- On network failure, preserve the local profile and retry later.
- On channel switch, abort or disregard responses whose channel ID no longer matches the active channel.

The local profile remains immediately usable offline. The UI must distinguish **Saved on this device**, **Synced to ViewTube**, **Pending sync**, **Sign in required**, and **Conflict needs review**. Do not label local-only writes as server-saved.

## 6. Settings and onboarding integration

Before enabling remote sync, repair the current channel-scope gap:
- Resolve the active connected channel ID from the canonical account/channel context provider.
- Pass that ID to both `loadAiBrainContext(channelId, ...)` and `saveChannelContextProfile(profile, channelId)`.
- Ensure the first-run wizard and settings editor call the same canonical service with the same active channel scope.
- Keep one canonical questionnaire registry and preserve the current full profile fields.
- Do not allow a global unscoped profile to be uploaded to whichever channel happens to be active. Legacy migration requires an exact verified channel association.

## 7. Migration

Migration is additive and idempotent:
1. Create the new table through the existing store initialization/schema migration owner.
2. Deploy GET support before enabling client PUT.
3. On a channel's first authenticated visit, load server profile.
4. If absent, inspect only the exact channel-scoped local key.
5. If the local record has a valid supported version and verified channel scope, submit it with expected revision 0.
6. If server profile exists, server remains authoritative; keep the local copy as cache and reconcile by revision.
7. Retain old global and legacy local keys until an independently reviewed cleanup proves zero readers and safe migration.
8. Record migration outcome without storing raw sensitive content in diagnostic logs.

## 8. Required tests

### Store
- user/channel isolation;
- one profile row per user/channel;
- first insert revision 1;
- matching expected revision increments exactly once;
- stale expected revision returns a conflict without mutation;
- concurrent first inserts and concurrent updates serialize safely;
- invalid schema version, channel mismatch, malformed profile and oversize profile are rejected;
- no-DATABASE_URL fallback is explicitly non-durable.

### API
- 401 without a session;
- 400 without channel ID;
- 403 for a channel not connected to the authenticated account;
- GET returns only the authenticated user's requested channel profile;
- PUT cannot spoof user ID or channel ID;
- 409 conflict response includes latest aggregate but no unrelated channel data;
- GET/PUT retain existing events, observations and learning-record behavior.

### Client and UI
- channel ID is passed from settings and onboarding;
- local edit remains available offline;
- exact acknowledgement clears only the matching queued mutation;
- 401/403/409/network errors preserve local data and show correct state;
- stale response after channel switch cannot update the newly active profile;
- server hydration wins over stale local cache;
- legacy migration only occurs for an exact verified channel;
- creator corrections and empty answers are preserved.

## 9. Rollout gates

Do not merge the implementation until:
- focused store/API/client tests pass;
- typecheck, runtime lint, full test suite and production build pass;
- real PostgreSQL test proves persistence across a fresh process;
- authenticated GET/PUT round trip is verified with a real connected account;
- two channels cannot read or overwrite one another;
- browser tests cover channel switching, offline edits, retries and conflict UI;
- existing Brain learning persistence tests remain green.

## 10. Explicit non-goals

- No new Brain database or generic document store.
- No second creator profile registry or onboarding questionnaire.
- No destructive localStorage cleanup.
- No conversion of creator statements into verified analytics.
- No automatic conflict resolution that overwrites creator edits.
- No claim of multi-channel account support until the current account authorization contract supports selecting and verifying multiple connected channels.
- No change to learning-record types or their identity/provenance rules.

## 11. Implementation order

**B5.1** Fix active-channel scope in settings and onboarding; add tests.  
**B5.2** Add the profile aggregate table and store-level revision contract.  
**B5.3** Extend the existing authenticated endpoint with creatorProfile GET/PUT.  
**B5.4** Add client sync queue, acknowledgement, hydration and conflict states.  
**B5.5** Integrate settings and onboarding UI without creating a second profile editor.  
**B5.6** Add migration, PostgreSQL, channel-isolation and browser verification.  
**B5.7** Update Brain acceptance register, capability evidence map and cleanup plan only after the implementation is verified.

**Current completion (2026-12-16):** B5.1 active-channel Settings scope was merged in PR #135. B5.2 profile aggregate table/store and optimistic revision contract were merged in PR #136. Initial profile GET/PUT support was also merged in PR #136. This branch hardens B5.3 with explicit schema-version envelopes, strict write-envelope validation, a canonical `creatorProfile` response while retaining the legacy `profile` alias, and latest-profile data on revision conflicts. B5.3 remains pending CI and integration verification. B5.4 client synchronization has not started.


## Reconciliation note — 2026-12-15

This contract is carried forward from PR #134 as a design/acceptance artifact only. Its architectural decisions remain useful: creator profile is a dedicated aggregate in the existing Brain intelligence store; authorization derives the user from the session; channel scope is explicit; optimistic revisions and HTTP 409 conflicts prevent silent overwrites; localStorage remains a recoverable cache; learning-record types remain unchanged. Before implementation, re-check every endpoint, store, settings caller, account/channel provider and migration path against the then-current default branch. Do not assume the audit observations above remain current. No runtime persistence implementation is included by this document.


## Verified implementation boundary — 2026-12-16

The current source was re-read after PR #136 merged. The server store already owns the dedicated profile aggregate and revision checks; the authenticated endpoint already has profile GET/PUT branches. The remaining B5.3 gap addressed in the current branch is the public API envelope contract and conflict payload, not the creation of a second endpoint or store.

The current client still writes the canonical profile to channel-scoped localStorage through `aiBrainContext.ts`. It does not yet hydrate from or synchronize to the server profile aggregate. That is the next B5.4 work. Do not describe profile persistence as multi-device synchronized until B5.4–B5.6 are implemented and verified.


## 12. Batch 5.4 client synchronization implementation — 2026-12-16

The stacked client implementation adds `src/services/brain/creatorProfileSync.ts` and focused tests. It deliberately does not create a second profile authority:

- Queue key: `vt_brain_creator_profile_sync_queue_v1`, with each pending record indexed by stable channel ID.
- Each record stores a stable mutation ID, channel ID, schema/profile version, expected server revision, canonical profile and queued timestamp.
- Repeated local edits coalesce into the latest profile while retaining the original expected revision until a server response establishes a newer revision.
- GET hydration returns server and local-pending versions separately. It never replaces a pending creator correction.
- PUT includes the authenticated session credentials and the exact mutation ID. The API contract now validates the ID and echoes it in success/conflict responses; the client removes only the matching queued mutation.
- Offline, 401 and 403 outcomes retain the queue. A 409 preserves both profiles and requires explicit `keep-local` or `use-server` resolution.
- If a successful write's response was lost, a subsequent 409 can be treated as acknowledged only when the server revision advanced and the returned profile exactly matches the queued profile.
- If another edit is queued while a write is in flight, the newer edit remains queued and is rebased to the acknowledged server revision.

**Not yet complete:** the service is not yet wired into Settings/onboarding UI; active-channel lifecycle/stale-response protection, real browser offline tests, PostgreSQL integration and full CI verification remain open. Do not describe this as end-user multi-device synchronization until those gates pass.


## 13. Batch 5.5 Settings and onboarding integration — 2026-12-16

Settings now consumes the sync adapter as part of the canonical profile editor:

- The active connected channel ID is passed to local load/save and remote GET/PUT. No handle-only or public ingestion channel is treated as an authenticated connected channel.
- Server hydration compares canonical profile content. If local and server profiles differ, Settings preserves both versions and requires an explicit keep-local/use-server choice. Device timestamps do not decide authority.
- Local edits remain immediate. They are queued per channel and synchronized against the latest known server revision; if the initial read is unavailable, they are retained in the queue at revision 0 for later conflict-safe reconciliation.
- Status text distinguishes device-local, checking, queued/pending, synced, offline, sign-in-required, channel-unavailable and conflict states. Conflict resolution is explicit; the UI does not silently merge arrays or discard creator corrections.
- The Settings effect ignores late responses after channel switching. A retry action rechecks the server and resumes queued sync.

The guided first-run wizard debounces profile edits and sends them through the same sync client only when `authState.channelId` (the stable connected channel ID) is available. The wizard's local profile behavior remains intact for anonymous/handle-only contexts.

**Remaining acceptance:** focused tests and CI; browser checks for active-channel switching, offline recovery and conflict resolution; PostgreSQL-backed cross-account/channel isolation; and a migration review proving no unscoped legacy profile is uploaded to the wrong channel. The wizard currently reports conflict state and directs the user to Settings for explicit resolution; dedicated conflict controls inside the wizard are not yet implemented.


## Merged implementation status correction — 2026-12-16

The implementation status above is superseded where it refers to unmerged branches or says B5.3–B5.5 remain in review:

- **PR #147 merged** at `4df3830423226cacfb104689d225a300420baab7`. It includes the versioned API contract hardening (B5.3).
- **PR #150 merged** at `bf2a592ed73b24a2ecd8e321f21a4690a72b915b`. It includes the channel-keyed client queue, mutation acknowledgement and conflict handling (B5.4).
- **PR #152 merged** at `9036f4050b6105508463fc3e86a3f7146ad45d29`. It is the rebased B5.5 Settings/onboarding integration. PR #151 was closed unmerged and superseded by #152.
- The merged implementation still requires the B5.6 release gates: verified-channel migration, PostgreSQL restart durability, authenticated API round trip, channel isolation and browser/offline/conflict verification.

### Observed CI failures on the merged line

The PR #147 merge-commit release-gate run (49733452818) passed the production build and Brain quality-loop job, but failed typecheck with two Settings integration diagnostics: the debounce timer ref used a Node/browser-incompatible timer type, and the deferred hydration response resolver used an incompatible parameter type. PR #154 merged the timer-ref and resolver typing correction, but its release-gate run still reported TS2345 at the deferred response fixture call. PR #156 contains the remaining explicit `as Response` fixture correction and awaits CI. The same run's aggregate focused-contract chain stopped at a Studio control contract before executing `npm run test:focused`; therefore the Brain focused suite is not yet certified by that run. Studio primitive-registry and full-suite failures also remain open and must be triaged separately.

Do not mark a test, migration, browser flow or database durability gate complete from merged source alone. Keep all localStorage and legacy profile data until exact channel association, idempotence and rollback are proven.


### Follow-up correction — PR stack and verification status

GitHub confirms the actual B5.5 implementation is PR #152 (merged), not PR #147. PR #151 was closed unmerged after the branch was rebased. PR #154 is merged, but the workflow run on its head still failed typecheck at the final deferred-response fixture call; PR #156 proposes the final type assertion. No green post-#156 workflow is available yet.


## Batch 5.6 verification update — 2026-12-16

### Corrected merged lineage

- PR #147: B5.3 API contract hardening; merged at `4df3830423226cacfb104689d225a300420baab7`.
- PR #150: B5.4 client synchronization service; merged at `bf2a592ed73b24a2ecd8e321f21a4690a72b915b`.
- PR #152: B5.5 Settings/onboarding integration; merged at `9036f4050b6105508463fc3e86a3f7146ad45d29`.
- PR #154: timer/ref typing follow-up; merged at `1d2a49e0c0dddbc219bdcb1104f802036c550582`.
- PR #156: final deferred-response fixture type correction; merged at `e86982360fc55a67f907f3c0ecb8e127e5e51ae5`.

### Latest observed CI

The release-gate run associated with PR #156's merge commit is `49738631346`. Production build and Brain quality-loop jobs passed. The overall workflow failed because:
- Focused contracts stopped at the Studio split-button perimeter/field-surface contract, so subsequent Brain focused tests were skipped.
- Runtime lint failed.
- Full suite failed.
- Source governance failed at the Studio primitive registry (StudioBarToggleTooltip representation).
- The public page resolver run on the B5.5 merge commit also failed.

These are observed gate results, not proof that all failures are unrelated baseline failures. Typecheck passed in the latest recorded static-quality job on the PR #156 merge-commit workflow. Do not state that the Brain-focused suite passed: the aggregate job skipped it.

### First B5.6 code slice

Branch `feat/brain-profile-b5-6-store-contract-tests-2026-12-16` adds explicit store-level tests for:
- creator profile isolation by authenticated user and channel;
- revision compare-and-swap and conflict metadata;
- rejection of incomplete, extra-section and oversized profiles;
- explicit assertion that memory fallback is non-durable.

These tests exercise the in-memory fallback only. They are not PostgreSQL durability, process-restart, API authorization or browser integration proof. The existing `test:production-stack` script already includes `server/brain-intelligence-store.test.mjs`, so no duplicate runner was introduced.

### Remaining B5.6 gates

1. Run `node --test server/brain-intelligence-store.test.mjs` and `npm run test:production-stack` on the PR head.
2. Add an isolated `DATABASE_URL`-gated PostgreSQL suite proving restart durability, first-write concurrency, revision conflict and two-user/two-channel isolation.
3. Exercise authenticated API 401/403/GET/PUT/409 and mutation acknowledgement against a real test database.
4. Add browser/offline/channel-switch/conflict tests.
5. Design idempotent local migration only for exact stable connected-channel keys; preserve source records and rollback. Never upload an unscoped/global legacy profile.
6. Keep B5.7 governance and capability-map updates blocked until the above runtime evidence exists.
