---
name: viewtube-task-index-operator
description: Operate the ViewTube Task Index HTML workspace for humans and agents — open the canonical file, use the eight status display rules, write durable notes from session logs, prepare status proposals, consolidate parallel task lists into vt-* IDs, run the one-time status overview, and link tasks to domain authorities. Use whenever work involves the Task Index HTML, task notes, status reconciliation, STUDIO-/RH-/WF-/UIC- aliases, or domain↔Index routing.
---

# ViewTube Task Index Operator

**Canonical HTML:** `docs/recovery/task-index/ViewTube-Task-Index.html`  
**Operating guide:** `docs/governance/TASK_INDEX_OPERATING_GUIDE.md`  
**Status bind:** `docs/governance/TASK_INDEX_TASK_AUTHORITY_BIND.md`  
**Lifecycle authority:** `docs/governance/TASK_AUTHORITY.md` (mutations only via `viewtube-task-authority`)  
**Process detail:** `docs/governance/TASK_INDEX_OPERATOR_PROCESSES.md`  
**Agent front door:** `docs/governance/SOVEREIGN_AI_AGENT_PROMPT.md`

This skill teaches **how to operate the HTML workspace**. It does **not** authorize lifecycle mutations. Canonical identity and status changes go through **viewtube-task-authority** after evidence is ready.

Until a receipt-backed Task Authority writer is certified: **READ / RECONCILE / PROPOSE** for lifecycle and HTML status fields. Non-lifecycle content (text polish, notes, tags, code badges, embedded skill) may be edited under Operating Guide concurrency rules, then **Save Changes** and commit the complete HTML.

---

## 1. Session open (required)

1. Fetch latest default-branch `docs/recovery/task-index/ViewTube-Task-Index.html`.
2. Read embedded **Edit AI Skill** (Shared Manager Skill) and hidden `AI_BACKEND_REFERENCE` before broad search.
3. Do not treat browser localStorage as newer than Git.
4. Locate work by stable `vt-*` ID; inspect notes, badges, debug log, related code/tests.
5. Confirm domain owner if the task is domain-scoped (see §6).

---

## 2. Eight display statuses (definitions agents must use)

These are **UI display states**, not Task Authority lifecycle values. Mapping lives in the bind doc.

| Code | Label | When to show | Authority mapping (projection) | Agent rules |
|------|--------|--------------|--------------------------------|-------------||
| **0** | **Not Started** | No meaningful implementation or accepted plan execution has begun | IDEA / CANDIDATE / ACCEPTED / PLANNED / READY | Default for recovered `initialStatus` unless evidence says otherwise. Do not invent progress. |
| **1** | **Started** | Active work is underway; acceptance not yet verifiable as complete | IN_PROGRESS | Requires observable work (branch/PR/files/tests in progress). Conversation alone is not enough. |
| **2** | **Nearly Finished** | Implementation largely present; verification or residual acceptance gaps remain | VERIFYING | Code may exist; required gates (tests, runtime, screenshots, mobile) still open. |
| **3** | **Finished** | Acceptance criteria met with evidence; no mandatory blocker | DONE (only after Task Authority acceptance) | **Never** set from discussion, merge, or build alone. Requires criteria + verification evidence + receipt. |
| **4** | **Urgent** | Priority elevated; work still has a lifecycle elsewhere | Same lifecycle; priority P0 (optional AT_RISK health) | Does not replace Started/Nearly Finished/Finished. Use when delay blocks others or release. |
| **5** | **Needs Clarification** | Outcome, owner, acceptance, or scope is ambiguous | Keep lifecycle; health NEEDS_CLARIFICATION | Stop implementation; record the exact question in a NOTE; do not guess product intent. |
| **6** | **Deferred** | Explicitly postponed; not abandoned identity | DEFERRED | Note why deferred and what unblocks it. Do not delete the task. |
| **7** | **Needs Debugging** | Failure, regression, or broken verification path while work continues | Keep IN_PROGRESS or VERIFYING; health NEEDS_DEBUGGING | Prefer DEBUG LOG note: tested → result → likely cause → next step. |

**Also not statuses:** Quick Win (tag), code/note/tag badges, hidden/removed tasks, donor `initialStatus`.

**Agents never cycle the HTML status box to claim DONE.** They draft a Task Authority proposal; after acceptance/receipt, the HTML projection may be updated.

---

## 3. Notes from agent logs (what to keep on the task)

Promote only **durable, task-local** facts from session logs into task notes/badges. Leave narrative in Conversation Handoff / journal.

### Promote into task NOTE or DEBUG LOG

- Exact acceptance criteria or definition of done for this `vt-*`
- Paths, symbols, tests, commands that prove progress or failure
- PR/commit SHAs that implement or verify this task
- Blockers with owner and unblock condition
- Tested X → observed Y → next Z (DEBUG LOG format for state 7)
- Alias crosswalk: `STUDIO-57 → vt-####` once confirmed

### Do not put on the task

- Full conversation transcripts
- Credentials, emails, tokens
- Speculative status claims (probably done)
- Duplicate of Master journal or handoff narrative
- Other tasks work mixed into this ID

### Format (keep short)

```
[YYYY-MM-DD] <one-line fact or tested→result→next>
Evidence: <path | test | PR# | commit>
```

Use **DEBUG LOG** badge when status is or should be Needs Debugging. Use **CODE** badge for pasteable snippets that must travel with the task. Use **TAG** for domain/module labels (`STUDIO`, `BRAIN`, `VAULT`, etc.).

After material note edits: **Save Changes** → commit complete HTML on a branch → PR. Record commit SHA in handoff `agentSession`.

---

## 4. Consolidate / add / merge numbered lists into the Index

**Goal:** one `vt-*` identity per real unfinished unit. Parallel lists (STUDIO-*, RH-*, WF-*, UIC-*, A/B/C/D/P/S, One-Goal VT-###, Finish Program, domain todos) are **aliases or projections**, not second ledgers.

### Process (every list item)

1. **Inventory** source (path, local ID, text, claimed status).
2. **Search** Task Index by text and known `vt-*`; search Product Architecture / domain authority.
3. **Classify:**
   - **REUSE** — map local ID → existing `vt-*` (record alias in note/crosswalk)
   - **EXPAND** — same identity; enrich acceptance/notes only
   - **CANDIDATE** — truly new work → Task Authority proposal for new `vt-*` (never invent permanent IDs here)
   - **DONOR / HISTORY** — stale checklist; archive disposition, no new task
   - **DUPLICATE** — mark supersession; preserve unique notes on survivor
4. **Write crosswalk** row (see `tasks/documentation-backlog-integration/ACTIVE-WORK-CROSSWALK-2026-12-10.md` pattern).
5. **Do not** bulk-import checklists into ROADMAP. **Do not** renumber existing `vt-*`.
6. **Merge** only when outcome and acceptance criteria materially overlap; survivor keeps ID; loser becomes alias note.

Detail checklist: `docs/governance/TASK_INDEX_OPERATOR_PROCESSES.md` §A.

---

## 5. One-time full status overview (code-aligned)

**Purpose:** set display proposals so Index matches **current default-branch code and evidence**, not donor defaults or chat claims.

### Process

1. Freeze scope: default branch HEAD SHA; list modules or priority `vt-*` set.
2. For each task: read text + acceptance; search code/tests/docs/PRs for evidence.
3. Assign **proposed** display state using §2 rules.
4. Batch **Task Authority proposals** (not silent HTML mass-edit):
   - Finished only with criteria + verification evidence
   - Nearly Finished when implementation exists but gates open
   - Started when active work evidenced
   - Needs Debugging / Clarification / Deferred with note text
   - Leave Not Started when no evidence
5. After accepted receipts: update HTML status projections in one PR; Save Changes; commit.
6. Record overview receipt (SHA, counts by proposed state, residual UNKNOWN).

**Forbidden:** one-shot script that marks Finished from file exists.

Detail: `docs/governance/TASK_INDEX_OPERATOR_PROCESSES.md` §B.

---

## 6. Connect Index ↔ system domains

| Mechanism | How |
|-----------|-----|
| **Module** | Task lives under a roadmap module (e.g. `sovereign-master-system`) |
| **Domain authority** | `docs/domains/<DOMAIN>.md` owns product rules; task notes link `Domain: STUDIO_CONTROLS` |
| **Tags** | `STUDIO`, `BRAIN`, `VAULT`, `AI-PLATFORM`, etc. on the task |
| **Alias note** | `Alias: STUDIO-57` on the surviving `vt-*` |
| **Domain workbook** | e.g. `docs/ui/studio-work/tasks.json` remains a **local projection**; every open row must crosswalk to `vt-*` |
| **Crown / Mission** | `taskRefs` point at `vt-*` only |
| **Registry** | Domain docs in `docs/registry.json`; Index path registered |

**Rule:** domains stay independent siblings under Sovereign. Index holds **work identity**; domain holds **product authority**. No domain-private permanent task ID space.

Detail: `docs/governance/TASK_INDEX_OPERATOR_PROCESSES.md` §C.

---

## 7. Save, commit, handoff

1. Non-lifecycle edits → Save Changes → branch/PR to canonical path.
2. Lifecycle → proposal → `viewtube-task-authority` → receipt → then HTML status projection.
3. Update Conversation Handoff / `agentSession` with paths, SHAs, task IDs, next action.
4. Never force-push; never overwrite newer Git HTML with stale browser export.

---

## 8. Do not

- Create a second task database or domain ledger of permanent IDs
- Infer Finished from chat, PR merge, or build alone
- Renumber or reuse `vt-*`
- Treat localStorage or an old tab as canonical
- Mass-edit statuses without Task Authority receipts
- Copy entire todo.md files into the ROADMAP

---

## 9. Related skills

- `viewtube-task-authority` — only canonical mutation skill
- `viewtube-task-artifact-bridge` — read-only task↔artifact dossiers
- `viewtube-conversation-handoff` — session packages (not a task ledger)
- `viewtube-crown` — missions; status via task-authority
- `viewtube-document-system` — exact work → Task Index routing
