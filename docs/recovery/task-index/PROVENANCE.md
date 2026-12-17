# Task Index provenance — established operational workspace

**Last Edited:** 2026-12-10

## Canonical artifact

- **Path:** `docs/recovery/task-index/ViewTube-Task-Index.html`
- **Baseline:** recovered VT15 `ViewTube-Task-Index(5).html`
- **Established base corpus:** 1,577 unique task IDs across 36 modules. The current rendered workspace contains 1,584 unique tasks after seven distinct code-audit additions (`vt-2706`–`vt-2712`) are included.
- **Composition:** 1,542 VT15 tasks (`vt-0193`–`vt-2939`) plus 35 Sovereign Master tasks (`vt-2940`–`vt-2974`).
- **Embedded operating skill:** `ViewTube Task Index — Shared Manager Skill`, accessible through the HTML's **Edit AI Skill** control.
- **Shared persistence:** Git version history. Browser localStorage is per-device working state, not shared synchronization.
- **Writer status:** Task Authority receipt-backed lifecycle writer not certified; do not mutate lifecycle/status through the HTML controls.

## Operational model

The HTML is the shared task workspace and human-facing UI. Human maintainers edit non-lifecycle content through the browser controls and Save Changes; AI agents and developers update the same file through Git. Every shared update lands at the canonical path. Task Authority remains the sole governed interface for stable IDs, lifecycle, acceptance, evidence and DONE. Until a receipt-backed Task Authority writer is certified, lifecycle/status changes are READ / RECONCILE / PROPOSE only; the HTML status controls are a projection surface, not an authority decision.

The historical 1,598-task count is not a blocker for this operational baseline. The base ROADMAP remains 1,577 tasks; the seven code-audit additions bring the rendered Task Index to 1,584 unique tasks. The embedded 44 source additions and five duplicate code-audit additions reuse IDs already present in other modules and must not create duplicate rows.

## Validation record

- Base ROADMAP parsed: 36 modules / 1,577 tasks.
- Embedded additions: 44 source rows and 12 code-audit rows; 49 rows reuse IDs already present elsewhere.
- Global merge result: 1,584 rendered tasks / 1,584 unique IDs; seven unique code-audit tasks (`vt-2706`–`vt-2712`) remain included.
- Regression check: prior per-module-only merge produced 1,633 rows / 1,584 unique IDs (49 duplicate IDs); global ID set now produces 1,584 / 1,584.
- Sovereign module: 35 records, `vt-2940`–`vt-2974`.
- Embedded manager skill present and editable in the UI.
- HTML inline JavaScript syntax checked with Node.
- Browser runtime rendering was attempted in headless Chromium but did not complete in the available execution window; do not treat visual/runtime behavior as certified from this check alone.

## Source preservation

The original VT15 donor is preserved in the ChatGPT Library. The canonical repository copy is the maintained operational artifact. Historical donors remain recovery material, not competing active workspaces.


## 2026-12-10 rendered-list integrity correction

The Task Index runtime previously deduplicated source additions only within each module. This allowed the same VT ID to appear in a second module. The merge now uses one global ID set across all modules and both embedded addition sources. Existing base entries win; only IDs absent from the entire base corpus are added. No task ID or `initialStatus` value was changed by this correction.


## 2026-12-12 Studio Controls audit cross-links

The comprehensive Studio Controls audit is tracked in PR #81 and linked into the existing task corpus by adding evidence/context notes to these existing task records:

- `vt-2657` — component taxonomy.
- `vt-2662`–`vt-2666` — buttons, toggles, tooltips, badges/tags, and input/form styling.
- `vt-2680` — Reference Studio primitive integration.
- `vt-2708` — Studio Hub mobile fit.
- `vt-2720` — type-contract baseline.
- `vt-2847` — form-control brutalist kit.
- `vt-2855` — Reference Studio visual sync.

Only task detail/evidence text was updated. No task IDs, task titles, module membership, `initialStatus`, or lifecycle fields were changed. No duplicate task rows or new IDs were created. These cross-links do not imply task completion; the audit and implementation work remains open until its acceptance and verification evidence is recorded under Task Authority.
