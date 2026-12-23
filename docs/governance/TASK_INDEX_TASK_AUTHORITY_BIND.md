# Task Index ↔ Task Authority Bind

**Production Date:** 2026-09-26  
**Last Edited:** 2026-12-09  
**Class:** SPECIFICATION  
**Status:** ACTIVE / SHARED HTML WORKSPACE  
**Concern:** Task Index display-state mapping and canonical Task Authority mutation boundary  
**Owner:** Task Authority  
**Registry ID:** DOC-GOV-TASK-INDEX-AUTHORITY-BIND  
**Last Audited Main SHA:** NOT AUDITED — this update is branch-only  
**Related Authorities:** `docs/governance/TASK_AUTHORITY.md`; `docs/governance/TASK_INDEX_OPERATING_GUIDE.md`; `docs/governance/CONVERSATION_OS.md`; `docs/governance/VERIFICATION.md`

## 1. Roles

| Layer | Role |
|---|---|
| **Task Authority** | Sole governed interface for canonical task identity and lifecycle mutation; validates proposals, owners, transitions, acceptance, evidence and history |
| **Task Index HTML** | Shared, source-controlled task workspace and human/agent/developer control surface; `vt-*` IDs; eight display states; notes/badges/debug presentation |
| **Crown** | Mission/work-order coordination; read-only with respect to canonical task status |
| **Sovereign Master** | Program front door, journal and major→micro mirror; read-only projection of task status |
| **Conversation Handoffs** | Resumability and work provenance; not a task ledger |

## 2. Identity

- Permanent IDs use `vt-<number>`; once referenced, an ID is never reused.
- Imported historical IDs and program labels remain aliases/provenance; they do not replace canonical VT identity.
- Sovereign module export currently contains `vt-2940` through `vt-2974`.
- Do not allocate, renumber, merge or supersede canonical task identities outside Task Authority.
- Search Task Index donors, Product Architecture capabilities, Domain Authority, active Mission/PR and current code before proposing a candidate.

## 3. Status mapping (UI ↔ Authority)

Task Index uses eight human-facing display states. Task Authority owns lifecycle plus separate health flags and priority; these are different axes.

| Task Index UI display | Task Authority lifecycle | Health / priority |
|---|---|---|
| Not Started (0) | IDEA / CANDIDATE / ACCEPTED / PLANNED / READY | — |
| Started (1) | IN_PROGRESS | — |
| Nearly Finished (2) | VERIFYING | — |
| Finished (3) | DONE only after acceptance and evidence | — |
| Urgent (4) | Keep lifecycle | Priority P0; optional AT_RISK |
| Needs Clarification (5) | Keep lifecycle | NEEDS_CLARIFICATION |
| Deferred (6) | DEFERRED | — |
| Needs Debugging (7) | Keep IN_PROGRESS or VERIFYING | NEEDS_DEBUGGING |

Rules:
- UI labels are projections, not canonical lifecycle values.
- BLOCKED / NEEDS_DEBUGGING / NEEDS_CLARIFICATION are health flags, not lifecycle replacements.
- Quick Win is a tag/boolean, not a lifecycle state.
- Donor `initialStatus` values and prior UI badges do not establish current canonical status.
- Task Authority's DONE criteria and evidence assessments govern completion.

## 4. Shared HTML workspace and controlled mutation

The canonical operational file is `docs/recovery/task-index/ViewTube-Task-Index.html`. It is the shared, source-controlled task workspace used by human maintainers, developers and AI agents.

1. Human contributors may edit non-lifecycle task content, notes, tags, code/resource badges and the embedded skill in the HTML UI. Lifecycle/status changes are READ / RECONCILE / PROPOSE until Task Authority accepts a mutation proposal and records its history/evidence receipt. Only then update the corresponding HTML status projection. Use **Save Changes** to export a self-contained snapshot, then commit that complete file to the canonical path.
2. AI agents and developers may update non-lifecycle content in the same canonical HTML directly in Git, provided they follow this Task Authority contract, preserve stable IDs, record rationale/evidence, validate the file and commit the complete result. Do not change lifecycle/status fields without an accepted Task Authority proposal and receipt.
3. The Task Index file in Git is the shared version. Browser localStorage is only a per-browser working copy and must never be treated as synchronized or newer than the latest repository version.
4. Before editing, fetch the latest default-branch file. For parallel work, use separate branches/PRs or serialize commits; reconcile overlapping edits by stable task ID and preserve unique notes, code, resources and evidence.
5. Task Authority remains the sole governed interface for task identity, lifecycle, acceptance, evidence and DONE. The HTML UI display state is a human-readable projection of those rules, not the mechanism that authorizes them.
6. Agents may update the HTML task workspace when authorized; they must not silently invent task IDs, renumber/reuse IDs, overwrite another contributor's newer work, or change lifecycle/status fields without a Task Authority receipt. Finished/DONE additionally requires acceptance criteria and supporting verification evidence.
7. Crown and the Sovereign Master remain read-only mirrors of canonical task status. Conversation handoffs and work logs are provenance, not competing task ledgers.
8. Automation may validate and prepare reviewable changes; destructive edits, task deletion, mass status rewrites and consequential governance changes require explicit review.

This establishes one shared task workspace for human and non-human contributors while retaining Task Authority as the governing lifecycle/evidence contract. Git commit history is the shared change record; the HTML's embedded session/debug logs provide task-level context.

## 5. Mutation proposal protocol

Proposals should include:
- `proposalId`;
- `taskId` or candidate identity;
- requested field changes;
- reason and observable acceptance criteria;
- evidence/receipt refs and evidence assessment;
- source conversation / mission / PR;
- confidence;
- whether creator review is required.

Task Authority validates the proposal and appends canonical history when accepted. A conversation handoff or PR is not itself a task mutation.

## 6. Acceptance / DONE

DONE requires:
- acceptance criteria satisfied;
- required task-specific verification gates passed;
- supporting evidence;
- no mandatory unresolved blocker;
- intact canonical owner and identity relationships.

Code existence, a passing build, a merged PR, or discussion alone is insufficient.

## 7. Operating rule

Continue from the established 1,577-task, 36-module HTML workspace. Do not hold implementation work for the unresolved historical 1,598 count. Keep the file, its embedded manager skill, and its Git history current. Verify the HTML's interactive behavior when practical; distinguish source/syntax validation from browser runtime verification.

Crown remains read-only on canonical task status.
