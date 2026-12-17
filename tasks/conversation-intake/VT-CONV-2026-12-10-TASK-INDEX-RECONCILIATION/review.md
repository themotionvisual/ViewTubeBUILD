# Task Index reconciliation — 2026-12-10

**Target:** `ViewtubeConor/Viewtube` · default branch `fix/studio-controls-regression-recovery-2026-10-31`  
**Canonical Task Index:** `docs/recovery/task-index/ViewTube-Task-Index.html`  
**Mode:** evidence-backed reconciliation; Task Authority proposals only for lifecycle/identity changes.

## What changed in the HTML

Non-lifecycle task details were expanded in place for existing IDs. No IDs were allocated, no tasks were deleted, and no lifecycle/status fields were changed.

- Vault: `vt-1684`, `vt-1687`, `vt-2674`, `vt-2804`, `vt-2807`, `vt-2808`.
- Studio/component system: `vt-2656`, `vt-2665`, `vt-2666`, `vt-2692`.
- AI Platform: `vt-1527`, `vt-1725`, `vt-1726`, `vt-1727`.
- Sovereign additions A–D: `vt-2743`, `vt-2941`, `vt-2943`, `vt-2947`, `vt-2948`, `vt-2952`, `vt-2953`, `vt-2970`, `vt-2971`, `vt-2972`, `vt-2419`, `vt-2425`, `vt-1488`.

## Existing IDs reused for the Sovereign proposal

- **A — Document directory:** `vt-2952`, `vt-2971`.
- **B — Harvest/quarantine:** `vt-2743`, `vt-2972`.
- **C — Conflict/reconciliation:** `vt-2941`, `vt-2943`, `vt-2947`, `vt-2948`, `vt-2953`.
- **D — Steward checks:** `vt-1488`, `vt-2419`, `vt-2425`, `vt-2970`.

The following are deliberately not promoted to new permanent IDs: the 21-task historical count difference (accepted per PROVENANCE), VNext cutover (separate creator decision required), email scrub/retain (D3 creator decision), and PR #1290 reconciliation (UNVERIFIED).

## Task Authority proposals

The `proposals/` folder contains six proposed lifecycle updates for existing tasks and one new candidate task for the unified AI Control Center. These are not accepted Task Authority mutations and do not change canonical lifecycle or status. The current HTML `initialStatus` values remain baseline display defaults.

## Evidence and remaining gates

- PR #34 — Workspace Notes export merged; CI and browser download verification pending.
- PR #36 — billing checkout kill switches merged; focused/full tests, typecheck, build and HTTP-level checkout proof pending.
- PR #19 — Development workbench and Site Path Directory merged; runtime/build verification pending.
- PRs #18 and #20–33 — Studio Controls design and catalog changes merged in slices; complete responsive visual verification remains outstanding.
- PR #35 — AI Platform Control Center contract merged; UI implementation remains open.

## Safety

No second task database, status ledger or parallel backlog is introduced. The Vault and AI Platform workstream plans remain the detailed implementation owners. Task Authority remains the only lifecycle/identity mutation authority.


## Active task-list integration refresh — 2026-12-10

- Inspected code baseline before the integration commits: `ab21f8260a18034fb8bb09db51d7d94df9153f27` (PR #37 merge commit).
- Added `tasks/documentation-backlog-integration/ACTIVE-WORK-CROSSWALK-2026-12-10.md` to inventory active task lists, map local aliases to existing VT identities, identify stale donor checklists and record unresolved aliases without creating a second ledger.
- Expanded 26 existing AI Platform/Gemini Task Index descriptions, including model/tier policy, usage/credits, BYOK, Stripe, environment gates, prompt/model governance and donor alignment.
- The rendered Task Index contains 1,584 unique IDs across 36 modules (1,577 base ROADMAP tasks plus seven unique code-audit additions); no IDs or status fields were allocated or changed by this work.
- Linked Finish Program, AI Platform and Vault task projections to the crosswalk. The older Finish Program evidence snapshot is explicitly marked provisional until refreshed against the current head; the Vault 2026-12-09 plan remains the controlling product plan over older Lane A–G checklist order.
- VT-2711 is present as one of seven unique code-audit additions in the `product-ux` module and covers the narrow Gemini API-key Save/Enter behavior. It is an existing identity, not a newly allocated ID.
- The six earlier lifecycle proposals and the AI Control Center candidate remain pending Task Authority acceptance. No canonical lifecycle mutation occurred.


## Task Index duplicate-ID correction — 2026-12-10

The HTML previously merged `SOURCE_TASK_ADDITIONS` and `CODE_AUDIT_TASK_ADDITIONS` using module-local duplicate checks. A RED reproduction found 1,633 rendered rows, 1,584 unique IDs and 49 duplicate rows. The merge now uses a global ID set. GREEN validation confirms 1,584 rendered rows, 1,584 unique IDs, zero duplicates, and all seven unique code-audit additions (`vt-2706`–`vt-2712`) remain included. No lifecycle or `initialStatus` values changed.
