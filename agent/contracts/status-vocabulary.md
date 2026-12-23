# ViewTube Status and Evidence Vocabulary

**Purpose:** concise cross-authority reference. The governing documents below remain authoritative if terminology differs.

## 1. Task lifecycle — Task Authority

`docs/governance/TASK_AUTHORITY.md` is the sole governed authority for canonical task identity and lifecycle mutation.

Lifecycle states:

`IDEA` → `CANDIDATE` → `ACCEPTED` → `PLANNED` → `READY` → `IN_PROGRESS` → `VERIFYING` → `DONE`

Side/terminal states:
- `DEFERRED`
- `REJECTED`
- `SUPERSEDED`

A conversation, agent, Crown mission, CI job, PR or Task Index UI does not independently commit canonical task lifecycle state. Agents submit evidence-backed proposals through Task Authority; canonical mutations receive history.

## 2. Task health flags — separate from lifecycle

Zero or more flags may coexist with a lifecycle state:

- `BLOCKED`
- `NEEDS_DEBUGGING`
- `NEEDS_CLARIFICATION`
- `AT_RISK`
- `STALE`

These are not lifecycle states. In particular, BLOCKED, NEEDS_DEBUGGING and NEEDS_CLARIFICATION must not replace the underlying lifecycle value.

## 3. Priority and Quick Win

- Priority: `P0` · `P1` · `P2` · `P3` · `P4`.
- Quick Win is a separate boolean/tag, not a lifecycle state.
- An Urgent Task Index UI badge maps to priority `P0` and may also carry `AT_RISK`; it does not replace the lifecycle state.

## 4. Task Index UI statuses — projection only

The Task Index retains eight human-facing display states. Their mapping is governed by `docs/governance/TASK_INDEX_TASK_AUTHORITY_BIND.md`.

| UI status | Authority mapping |
|---|---|
| Not Started (0) | Lifecycle IDEA / CANDIDATE / ACCEPTED / PLANNED / READY |
| Started (1) | Lifecycle IN_PROGRESS |
| Nearly Finished (2) | Lifecycle VERIFYING |
| Finished (3) | Lifecycle DONE, only after acceptance and evidence gates |
| Urgent (4) | Keep lifecycle; priority P0 and optional AT_RISK |
| Needs Clarification (5) | Keep lifecycle; add NEEDS_CLARIFICATION |
| Deferred (6) | Lifecycle DEFERRED |
| Needs Debugging (7) | Keep IN_PROGRESS or VERIFYING; add NEEDS_DEBUGGING |

Task Index UI values are a projection/cache and must not be treated as a separate canonical lifecycle authority.

## 5. Maturity axes — Task Authority

Use the nine independent axes:
- architecture
- backend
- frontend
- integration
- tests
- runtime
- responsive
- documentation
- release

Each axis is one of `NONE`, `PLANNED`, `PARTIAL`, `IMPLEMENTED`, `VERIFIED`, `NOT_APPLICABLE`. Do not collapse them into an authoritative completion percentage.

## 6. Mission outcome — Crown

Crown records the outcome of a mission separately from task lifecycle. A mission may be reported complete only when its acceptance criteria have corresponding receipts. Mission outcome never writes Task Index status.

## 7. Evidence assessment — Task Authority / Verification

Evidence assessments:
- `PROVEN`
- `SUPPORTED`
- `CLAIMED`
- `UNKNOWN`
- `CONTRADICTED`

Evidence proves only the claim it actually observes. A commit proves code/history presence; a build proves buildability; neither alone proves user-visible runtime behavior or DONE.

## 8. Response tiers — historical Herald material

Herald's `T0` / `T1` / `T2` response-depth vocabulary is historical donor material, not a required Conversation OS response format. Use it only where a specific surviving workflow explicitly requires it. Do not force Herald's twelve-block ceremony into normal user-facing responses.

## Governing references

- `docs/governance/TASK_AUTHORITY.md`
- `docs/governance/TASK_INDEX_TASK_AUTHORITY_BIND.md`
- `docs/governance/CONVERSATION_OS.md`
- `docs/governance/CROWN.md`
- `docs/governance/VERIFICATION.md`
