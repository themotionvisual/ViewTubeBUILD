# Task Index Operator Processes

**Production Date:** 2026-12-14  
**Last Edited:** 2026-12-14  
**Class:** SPECIFICATION / RUNBOOK  
**Status:** ACTIVE  
**Owner:** Task Authority + Documentation Governance  
**Skill:** `.claude/skills/viewtube-task-index-operator/SKILL.md`  
**Canonical HTML:** `docs/recovery/task-index/ViewTube-Task-Index.html`  
**Related:** `TASK_INDEX_OPERATING_GUIDE.md`, `TASK_INDEX_TASK_AUTHORITY_BIND.md`, `TASK_AUTHORITY.md`, `ACTIVE-WORK-CROSSWALK-2026-12-10.md`

These processes implement the operator skill. They do not create a second task database. Lifecycle changes remain READ / RECONCILE / PROPOSE until a receipt-backed Task Authority writer is certified.

---

## §A — Consolidate, add, and merge numbered / coded lists into the Index

### Purpose

Fold parallel work lists into one `vt-*` identity space without loss of unique content and without bulk ROADMAP pollution.

### Known parallel sources (non-exhaustive)

| Source family | Example paths / IDs |
|---------------|---------------------|
| Studio workbook | `docs/ui/studio-work/tasks.json` — STUDIO-* |
| Studio audit / regression / token | `tasks/studio-controls-*/todo.md` — T0–T7, phase labels |
| UI convergence | `tasks/ui-system-convergence/` — UIC-* |
| Vault | `tasks/viewtube-vault/` — RH-* |
| Toolbox workflows | `tasks/toolbox-workflow-convergence/` — WF-* |
| Finish Program | `tasks/viewtube-finish-program/` — A/B/C/D/P/S |
| One-Goal projection | `tasks/viewtube-one-goal-status.md` — VT-001… |
| Domain todos | `tasks/ai-platform-monetization/`, brain, convergence, etc. |
| Historical plans | `docs/plans/*TASKS*` |

Crosswalk baseline: `tasks/documentation-backlog-integration/ACTIVE-WORK-CROSSWALK-2026-12-10.md`.

### Step-by-step

1. **Freeze HEAD** — record default-branch commit SHA for the pass.
2. **Inventory** — for each open row: source path, local ID, title/text, claimed status, last evidence date.
3. **Search before create**
   - Task Index HTML / ROADMAP by keyword and nearby `vt-*`
   - Domain authority and Product Architecture capabilities
   - Existing crosswalk and sovereign module
4. **Classify one row at a time**

| Class | Action |
|-------|--------|
| REUSE | Map local ID → existing `vt-*`. Add note: `Alias: STUDIO-57 (2026-12-14)`. Do not allocate a new ID. |
| EXPAND | Same `vt-*`; add acceptance criteria, paths, or evidence notes only. |
| CANDIDATE | No matching identity; open Task Authority proposal for new `vt-*` with acceptance criteria and owner. Do not invent permanent IDs in the HTML. |
| DUPLICATE | Prefer survivor `vt-*`; move unique notes; record supersession in note/history proposal. |
| DONOR / HISTORY | Stale checklist; disposition in crosswalk; no ROADMAP row. |
| VERIFICATION_ONLY | Implementation present; open VERIFYING proposal rather than new feature task. |

5. **Merge rule** — merge only when **intended outcome and acceptance criteria** materially overlap. Survivor keeps `vt-*`. Loser ID remains an alias forever (never recycled).
6. **Add rule** — user-added HTML tasks (`user-*` ids) are local until promoted via Task Authority to `vt-*`.
7. **Write** — update crosswalk table; optional domain workbook note pointing at `vt-*`; no wholesale paste of todo.md into ROADMAP.
8. **Receipt** — list mapped / candidate / deferred counts and HEAD SHA in handoff.

### Explicit non-goals

- Not a second STUDIO permanent ID space
- Not auto-creating 80 page ideas as 80 tasks
- Not renumbering historical `vt-*`

---

## §B — One-time full status overview (align display to current code)

### Purpose

Produce **proposed** display states for a defined corpus so the Index matches **current default-branch evidence**, not donor `initialStatus` or conversation claims. Apply HTML status projections only after Task Authority acceptance (or an explicit Creator-approved overview receipt if policy is relaxed later).

### Preconditions

- Canonical HTML path resolved
- HEAD SHA recorded
- Operator skill + bind doc loaded
- Scope chosen: all modules, or priority modules (e.g. `sovereign-master-system` + Studio-related)

### Evidence ladder (per task)

| Rank | Evidence |
|------|----------|
| 1 | Current code paths + tests on HEAD |
| 2 | Runtime / screenshot / mobile receipts |
| 3 | Merged PR with task-specific verification |
| 4 | Domain receipt (e.g. studio-work receipt) |
| 5 | Docs claiming done without code — **insufficient alone** |

### Decision table

| Evidence summary | Proposed display |
|------------------|------------------|
| No implementation or plan execution on HEAD | **0 Not Started** |
| Active branch/PR/files for this outcome | **1 Started** |
| Implementation largely present; required gates open | **2 Nearly Finished** |
| Criteria + required verification evidence present; no mandatory blocker | **3 Finished** (proposal only until Authority accepts) |
| Blocks release or many dependents | **4 Urgent** (plus underlying lifecycle) |
| Scope/owner/acceptance unclear | **5 Needs Clarification** + NOTE with question |
| Explicitly postponed with unblock condition | **6 Deferred** + NOTE |
| Failing test, regression, or broken verify path | **7 Needs Debugging** + DEBUG LOG |

### Execution waves

1. **Wave 0 — parse** — unique IDs, modules, current projection counts.
2. **Wave 1 — high confidence Finished candidates** — only where acceptance + evidence are explicit; batch proposals.
3. **Wave 2 — VERIFYING / IN_PROGRESS** — code present or active work.
4. **Wave 3 — Clarification / Deferred / Debugging** — with note text.
5. **Wave 4 — residual Not Started** — no evidence; leave 0.
6. **Wave 5 — apply** — after receipts, one PR updating HTML status projections + notes; Save Changes discipline; no force-push.
7. **Wave 6 — overview receipt** — SHA, per-state counts, UNKNOWN list, open gates.

### Forbidden

- Marking Finished because a file or string exists
- Mass status rewrite in browser without Git review
- Using One-Goal or Finish Program checkboxes as Authority state

### Output artifact

`tasks/conversation-intake/<id>/task-index-status-overview-<SHA>.md` (or append to existing handoff) with tables: task id, proposed state, evidence refs, residual gaps.

---

## §C — Connect Index with system domains

### Model

```
Sovereign Master (front door)
  └── Task Index HTML          ← work identity (vt-*)
  └── Task Authority           ← lifecycle / evidence
  └── Domain authorities       ← product rules (siblings)
        ├── STUDIO_CONTROLS
        ├── AI_PLATFORM_AND_MONETIZATION
        ├── …
  └── Domain work projections  ← local aliases only (STUDIO-*, RH-*, …)
```

### Linking conventions

1. **Stable ID** — only `vt-*` in Crown `taskRefs`, Master micro lines, and cross-domain missions.
2. **Note line** — `Domain: STUDIO_CONTROLS` on the task when primary owner is clear.
3. **Tag** — short domain tag on the task for filterability.
4. **Alias** — `Alias: STUDIO-57` on the `vt-*` survivor; domain workbook may store `vtId` field when extended.
5. **Module** — prefer existing roadmap module; Sovereign macros stay in `sovereign-master-system`.
6. **Domain workbook rule** — e.g. studio-work `tasks.json` may keep local workflow state and receipts; it **must not** invent permanent IDs that compete with `vt-*`. Open rows crosswalk to Index.
7. **Registry** — domain authority documents remain in `docs/registry.json`; Index HTML remains registered as the shared workspace specification.

### Agent checklist when touching domain work

1. Open domain authority doc.
2. Find or map `vt-*` via Index + crosswalk.
3. Write domain receipt with `vt-*` reference.
4. Update task NOTE with paths/evidence; propose status via Authority if lifecycle changes.
5. Do not open a parallel domain task DB.

### Studio example

| Layer | Artifact |
|-------|----------|
| Domain authority | `docs/domains/STUDIO_CONTROLS.md` |
| Local projection | `docs/ui/studio-work/tasks.json` + receipts |
| Canonical work ID | `vt-*` in Task Index |
| Skill | `viewtube-studio-design` + this operator skill for Index |

---

## §D — Agent log → task note (quick reference)

| From session / handoff | Onto task |
|------------------------|-----------|
| Acceptance criteria | NOTE |
| Failing test + next step | DEBUG LOG |
| Implementing commit/PR | NOTE `Evidence: …` |
| Blocker + owner | NOTE |
| Alias discovery | NOTE `Alias: …` |
| Full narrative, identity email, secrets | **Never** on task |

---

## Maintenance

- Update this file when consolidation sources or domain list changes.
- Keep skill and Operating Guide in sync on status rules.
- Do not implement Task Index VNext storage here; that remains approval-gated (`VT-DECISION-TASK-INDEX-VNEXT-CUTOVER-2026-12`).
