# ViewTube Sovereign Master System

## Master Operating Document, Work Register, Logs, Indexes, and Agent Instructions

**Document ID:** `DOC-PROGRAM-SOVEREIGN-SYSTEM-MASTER`  
**Status:** `FOUNDATION / SHARED TASK INDEX RECOVERY BASELINE ESTABLISHED · MANAGEMENT SKILL EMBEDDED`  
**Last Edited:** 2026-12-09  
**Repository:** `ViewtubeConor/Viewtube`  
**Branch:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Canonical path:** `docs/governance/VIEWTUBE_SOVEREIGN_MASTER_SYSTEM_MASTER_DOCUMENT.md`  
**Program log identity:** record `UNKNOWN` unless the user explicitly authorizes an identifier in the current conversation.  
**Historical log note:** prior entries are preserved as historical evidence; their identifiers are not defaults for new entries.  
**AI agent prompt:** `docs/governance/SOVEREIGN_AI_AGENT_PROMPT.md`  
**Task Index:** `docs/recovery/task-index/ViewTube-Task-Index.html` (shared human/agent workspace; see §4)  
**Sovereign tasks export:** `docs/recovery/task-index/sovereign-module-tasks.json` (`vt-2940`–`vt-2974`)

> Single day-to-day front door: navigate → tasks → create/finish correctly → log → continue.

---

## Table of contents

0. Use / agents · 1. Mission · 2. Authorities · 3. Grids  
4. Task Index land + integration · **5. Task creation management** · **6. Finishing skill** · **7. Logging instructions** · 8. Journal · 9. Related

---

# 0. How to use

1. Load `SOVEREIGN_AI_AGENT_PROMPT.md`.  
2. Read latest journal (§8).  
3. Open Task Index / sovereign module (`vt-2940`–`vt-2974`).  
4. Create/finish tasks per §5–§6.  
5. Log per §7; identity fields remain `UNKNOWN` unless explicitly authorized by the user in the current conversation.

**Agent rules:** no second task DB · Crown read-only on status · evidence before Finished · other AI account email → ask user.

---

# 1. Mission

Align agents · shared communication · eliminate redundant/conflicting work · resume without overlap or blind spots.  
SEARCH → VERIFY → REUSE → UPDATE → EXTEND → COMBINE → CONSOLIDATE → CREATE.

---

# 2. Authority map

| Concern | Home |
|---|---|
| This front door | This file |
| Agent prompt | `SOVEREIGN_AI_AGENT_PROMPT.md` |
| Task Index process | `TASK_INDEX_OPERATING_GUIDE.md` |
| Create/finish/log skills | **§5–§7 this file** |
| Status bind | `TASK_INDEX_TASK_AUTHORITY_BIND.md` |
| Task policy | `TASK_AUTHORITY.md` |
| Update plan | `VIEWTUBE_SOVEREIGN_MASTER_SYSTEM_UPDATE_IMPLEMENTATION_PLAN.md` |
| Domain directory | `docs/registry.json` entries with class `DOMAIN_AUTHORITY` |

---

## 2.1 Domain architecture and scale

The Master Sovereign System is the single top-level governance authority. Registered domain authorities are independent sibling scopes beneath it, not a mesh of pairwise systems.

- Each domain owns one bounded concern, one canonical authority, and its own relevant plans, specifications, skills, workflows, implementation references, and verification evidence.
- Every domain inherits the same Master-level governance: Documentation Governance, Product Completion, Product Architecture, Integrated Application where genuine application-level dependencies exist, Task Authority, Task Index, Conversation OS, Crown, Convergence, and Verification.
- `docs/registry.json` is the canonical domain directory. Register each domain there and link its authority. Do not copy a growing 100+ domain catalogue into this operating document.
- Adding a domain does not require creating links, plans, or integration systems with every other domain.
- Cross-domain coordination is exceptional. Record a demonstrated dependency at the relevant interface, task, or owning plan. Create a formal cross-domain integration section or plan only when an actual shared implementation, dependency, conflict, or operational requirement makes it necessary; scope it narrowly and retire it when the need ends.
- Do not create pairwise integration matrices, permanent domain-to-domain governance layers, or combined systems merely because two domains are being reconciled.

Current registrations:
- [Studio Controls](../domains/STUDIO_CONTROLS.md) — independent UI primitive/token/catalog domain.
- [Beta Branch Collection](../domains/BETA_BRANCH_COLLECTION.md) — independent branch provenance and selective-integration domain.

They are sibling domains. Their specific shared-file overlaps are handled through the relevant owners and file/interface contracts. No combined Studio Controls + Beta subsystem is being created.

---

# 3. Grids (summary)

**Major:** Phase A done · B/C active · steward runbook ready.  
**Micro:** `vt-2940`–`vt-2974` in module `sovereign-master-system`.  
**Modules:** product roadmap modules + **`sovereign-master-system`**. Corpus **1,577** tasks in the canonical source-controlled HTML workspace.

---

# 4. Task Index land + integration

| Artifact | Location |
|---|---|
| Sovereign tasks JSON (on branch) | `docs/recovery/task-index/sovereign-module-tasks.json` |
| Provenance | `docs/recovery/task-index/PROVENANCE.md` |
| Canonical shared HTML workspace | `docs/recovery/task-index/ViewTube-Task-Index.html` — 1,577 unique tasks across 36 modules; human/agent/developer editable; manager skill embedded |

**Integration:** Task Index HTML is the shared source-controlled task UI · Task Authority governs identity/lifecycle/evidence/DONE · bind map defines the 8-status ↔ lifecycle relationship. Git commits share updates; browser localStorage remains device-local.

---

# 5. Task creation management

**Before creating a task**

1. Search Task Index (semantic + neighboring module tasks).  
2. Prefer note / resource / DEBUG LOG on an existing task when the outcome is not independently judgeable.  
3. Classify: NEW · CONTINUATION · DUPLICATE · SUPERSEDES · EXPANDS · BUG_IN_EXISTING · VERIFICATION_ONLY.  
4. Only then allocate a new **`vt-<n>`** id (never renumber; never reuse).  
5. Wording: **system + required change + success condition**.  
6. Set acceptance criteria before moving past Started / into READY (Authority).  
7. Tag Quick Win only for genuinely small, high-value items.

**Where to create:** Task Index HTML (+ button on module) after searching existing IDs; commit the updated self-contained file to the canonical path.  
**Do not** create parallel markdown/spreadsheet task ledgers.

**Program IDs:** Sovereign block `vt-2940`–`vt-2974` (see JSON export).

---

# 6. Finishing skill

**Task Index “Finished” (UI) and Task Authority “DONE” require:**

1. Acceptance criteria satisfied (observable success, not activity).  
2. Required verification gates for that task.  
3. Evidence that supports the claim (code/test/runtime/doc as appropriate).  
4. No mandatory unresolved blocker.  
5. Identity/owner relationships intact.

**Not sufficient alone:** code exists · build passed · PR merged · discussion claimed done.

**Nearly Finished / VERIFYING:** implementation exists; bounded verification remains.  
**Needs Debugging:** implementation attempted/broken — add DEBUG LOG (`tested → result → next`); do not interrupt with prompts.  
**Deferred / Rejected / Superseded:** explicit; keep history.

Map UI ↔ Authority: `TASK_INDEX_TASK_AUTHORITY_BIND.md`.

---

# 7. Logging instructions (skill)

**When:** end of every work session (and on consequential completions).

**Required session_context**

| Field | Rule |
|---|---|
| date / time / occurred_at | Required |
| ai_application | e.g. Grok |
| ai_account_email | `UNKNOWN` unless explicitly authorized by the user in the current conversation |
| ai_conversation_title | Exact title or stable id |
| repository / branch | `ViewtubeConor/Viewtube` + branch |
| pull_requests | If any |
| edited_files | Paths |
| tasks_completed / in_progress | Prefer `vt-*` |

**Required narrative:** Notes (3–5) · Ideas (3–5) · Resources · Suggested next tasks (3–5).

**Incomplete** if application or conversation title is missing; email remains `UNKNOWN` unless explicitly authorized.  
**Privacy:** no emails in public release notes; never log secrets.  
**Append only** in §8; corrections = new entry referencing prior id.

Full agent paste prompt: `SOVEREIGN_AI_AGENT_PROMPT.md`.

---

# 8. Logging journal

### LOG-PROGRAM-0001 … 0007
*(Prior entries stand; email default from 0005.)*

### LOG-PROGRAM-0008 — Land Index tasks; creation/finishing/logging skills on Master

- **occurred_at:** `2026-12-09T01:56:00Z` · **date/time:** 2026-12-08 ~20:56 EST  
- **ai_application:** Grok  
- **ai_account_email:** `Viewtubeconor@proton.me`  
- **ai_conversation_title:** Sovereign documentation / master system continuation  
- **repository / branch:** `ViewtubeConor/Viewtube` · `fix/studio-controls-regression-recovery-2026-10-31`  
- **edited_files:**  
  - `docs/recovery/task-index/sovereign-module-tasks.json`  
  - `docs/governance/VIEWTUBE_SOVEREIGN_MASTER_SYSTEM_MASTER_DOCUMENT.md`  
  - workspace `artifacts/task-index/ViewTube-Task-Index.html` (1,577 tasks; `docs/*` gitignore blocks normal add)  
- **tasks_completed:** vt-2965–2967 skills text on Master; vt-2965–2974 added to Index working copy; JSON landed on branch  
- **tasks_in_progress:** vt-2968 full HTML force-add; vt-2974 verify after land  
- **outcome:** success for skills + JSON; HTML requires `git add -f`  

**Notes:**  
1. Repo `.gitignore` has `docs/*` — recovery HTML needs force-add or API blob upload.  
2. JSON export is the on-branch source of truth for sovereign task texts/ids until HTML is force-landed.  
3. Creation/finishing/logging are now first-class Master sections for all agents.  

**Ideas:**  
1. Codespaces: `git add -f docs/recovery/task-index/ViewTube-Task-Index.html && git commit && git push`.  
2. Exception line in `.gitignore` for `docs/recovery/task-index/*.html`.  
3. Sync handoff template with §7.  

**Resources:**  
- `docs/recovery/task-index/sovereign-module-tasks.json`  
- `artifacts/task-index/ViewTube-Task-Index.html`  
- `SOVEREIGN_AI_AGENT_PROMPT.md`  

**Suggested next tasks:**  
1. Force-land HTML (vt-2968).  
2. gitignore exception for task-index HTML.  
3. vt-2971 registry.json.  
4. vt-2969 handoff session_context.  
5. vt-2974 verification after land.

---

# 9. Related documents

| Doc | Path |
|---|---|
| Agent prompt | `docs/governance/SOVEREIGN_AI_AGENT_PROMPT.md` |
| Task Index guide | `docs/governance/TASK_INDEX_OPERATING_GUIDE.md` |
| Bind | `docs/governance/TASK_INDEX_TASK_AUTHORITY_BIND.md` |
| Sovereign tasks JSON | `docs/recovery/task-index/sovereign-module-tasks.json` |
| Update plan | `docs/governance/VIEWTUBE_SOVEREIGN_MASTER_SYSTEM_UPDATE_IMPLEMENTATION_PLAN.md` |
| Resource index | `docs/governance/MASTER_SYSTEM_REBUILD_RESOURCE_INDEX.md` |


### LOG-PROGRAM-0009 — Sovereign finalization execution and source reconciliation

- **occurred_at:** `2026-12-09T02:00:00Z (approx.)` · **date/time:** `2026-12-08 ~21:00 EST (approx.)`
- **ai_application:** ChatGPT
- **ai_account_email:** `cbrewsterart@gmail.com` (provided by the user for this account in this session; the program's preferred default email above is unchanged)
- **ai_conversation_title:** `VT-CONV-2026-12-08-SOVEREIGN-FINALIZATION` (stable conversation ID)
- **repository / branch:** `ViewtubeConor/Viewtube` · `fix/studio-controls-regression-recovery-2026-10-31`
- **pull_requests:** none created or merged
- **edited_files:**
  - `tasks/conversation-intake/VT-CONV-2026-12-08-SOVEREIGN-FINALIZATION/handoff.md`
  - `tasks/conversation-intake/VT-CONV-2026-12-08-SOVEREIGN-FINALIZATION/worklog.json`
  - `tasks/conversation-intake/VT-CONV-2026-12-08-SOVEREIGN-FINALIZATION/review.md`
  - `tasks/conversation-intake/INDEX.md`
  - `docs/governance/VIEWTUBE_SOVEREIGN_MASTER_SYSTEM_MASTER_DOCUMENT.md` (this journal update)
- **tasks_completed:** execution orientation and governing-document inspection; initial handoff/review/worklog package committed and indexed
- **tasks_in_progress:** Task Index donor recovery and row-level reconciliation; Phase B source-of-truth and writer resolution
- **tasks_not_changed:** no canonical task IDs or lifecycle statuses; no Task Authority policy; no production branch or deployment

**Outcome / evidence:**
1. Confirmed the authorized working branch is `fix/studio-controls-regression-recovery-2026-10-31`, with `main` remaining the production branch and untouched.
2. Created and indexed the Sovereign Finalization intake package in commit `81b768de0b30efb1385f8b6d483ca743af4b56cb`.
3. Inspected the master document, update plan, initial implementation plan, Task Authority, Task Index guide/bind, provenance, sovereign module JSON, Conversation OS/Handoffs, Crown, Verification and documentation registry.
4. Confirmed a documented conflict between the 1,567-task figure in the operating guide and the 1,577-task figure in the master/provenance; the sovereign JSON has 35 records, `vt-2940`–`vt-2974`. These figures remain unreconciled at row level.
5. The current branch tree does not contain the referenced merged Task Index HTML at the expected paths. A VT15 donor HTML was located in the user's Library and materialized for inspection, but the VT14 donor and merged workspace artifact have not yet been fully recovered or compared.
6. Searched two other ViewTube repositories to locate the missing artifact; neither current default-branch tree exposed the expected Task Index HTML. Those repositories were inspected only and were not modified.
7. Repository writes are now succeeding through the connected GitHub integration. The branch's current master document is being updated through this journal entry; commit identity is controlled by the connected GitHub integration, while the account email recorded above is the user-supplied ChatGPT account email.

**Notes:**
1. Preserve the distinction between the account email supplied for this ChatGPT session and the Master System's existing preferred program-log email. Do not silently change the program-wide default.
2. The donor HTML in the Library is not itself proof of the canonical Task Index storage path or writer.
3. The 1,567 / 1,577 / 1,598 figures must not be collapsed into a single count without row-level source evidence.
4. Continue on the authorized recovery branch only; do not merge PR #1/#2 or touch production `main`.

**Ideas:**
1. Generate a deterministic donor comparison report containing hashes, row counts, ID sets, duplicate IDs, gaps, module distribution and status-field distributions.
2. Record the canonical Task Index path and writer contract only after the exact live artifact and mutation route are proven.
3. Add a registry drift audit using the existing documentation registry and governance scripts, not a parallel registry.
4. Reuse existing Conversation OS/Handoffs/Crown structures for agent resumption and conflict handling.
5. Keep stewardship automation report-only until Task Authority and approval boundaries are fully verified.

**Resources:**
- `docs/governance/VIEWTUBE_SOVEREIGN_MASTER_SYSTEM_MASTER_DOCUMENT.md`
- `docs/governance/VIEWTUBE_SOVEREIGN_MASTER_SYSTEM_UPDATE_IMPLEMENTATION_PLAN.md`
- `docs/governance/TASK_AUTHORITY.md`
- `docs/governance/TASK_INDEX_OPERATING_GUIDE.md`
- `docs/governance/TASK_INDEX_TASK_AUTHORITY_BIND.md`
- `docs/recovery/task-index/PROVENANCE.md`
- `docs/recovery/task-index/sovereign-module-tasks.json`
- `tasks/conversation-intake/VT-CONV-2026-12-08-SOVEREIGN-FINALIZATION/`
- Library donor: `ViewTube-Task-Index-Canonical-VT15-Recovery-UI-Tasks-Added.html`

**Suggested next tasks:**
1. Inspect the recovered VT15 donor HTML structure and calculate exact task IDs, duplicates, status values and hash.
2. Recover VT14 donor bytes and compare its ID set against VT15.
3. Locate the merged 1,577-task working copy or prove it is unavailable; reconcile the 25-vs-35 module difference.
4. Resolve and document the canonical Task Index artifact path and writer before any task mutation.
5. Continue Phase C agent identity, session logging, Conversation OS/Handoffs and Crown reconciliation after Phase B evidence is stable.


### LOG-PROGRAM-0010 — Default-branch Task Index source verification and governance correction

- **occurred_at:** `2026-12-09` · **date/time:** `2026-12-09 (UTC; exact execution time not recorded)`
- **ai_application:** ChatGPT
- **ai_account_email:** `UNKNOWN`
- **ai_conversation_title:** `VT-CONV-2026-12-08-SOVEREIGN-FINALIZATION`
- **repository / branch:** `ViewtubeConor/Viewtube` · `fix/studio-controls-regression-recovery-2026-10-31` (verified repository default branch)
- **starting_commit:** `00570fcb5689ba9323de5d8ee8055fbb1753e170`
- **pull_requests:** none created or merged by this update
- **edited_files:** Task Index guide; Sovereign AI Agent Prompt; Master journal; update plan; registry; mission handoff and review.
- **tasks_completed:** default-branch Task Index path and embedded ROADMAP re-inspected; 1,577 unique task IDs and 36 modules independently parsed; documentation/registry gaps and status-authority boundary reconciled.
- **tasks_in_progress:** Phase B Task Authority receipt-backed status writer certification; Phase C–F operational verification and agent simulations.
- **tasks_not_changed:** no canonical task IDs/statuses; no Task Index HTML content; no production `main`; no deployment.

**Outcome / evidence:**
1. Verified the repository default branch is `fix/studio-controls-regression-recovery-2026-10-31` and the connected GitHub account has push permission.
2. Verified `docs/recovery/task-index/ViewTube-Task-Index.html` exists on that branch (563,288 characters at inspection; blob SHA `8df7feca3e716d5ec4ad17f8b1b3efa3fc8f96b8`).
3. Parsed the embedded `const ROADMAP` JSON: 36 modules, 1,577 task rows, 1,577 unique valid `vt-*` IDs, zero duplicate IDs. The Sovereign module has 35 tasks, `vt-2940`–`vt-2974`.
4. The `SOURCE_TASK_ADDITIONS` object contains 44 supplemental rows whose IDs already occur in ROADMAP. They are overlays, not additional canonical tasks; counting them would double-count.
5. ROADMAP `initialStatus` distribution is 0=969, 1=426, 2=52, 3=45, 4=85. These are embedded baseline values, not proof of current user browser state or Task Authority lifecycle state.
6. Registry review found six groups of repeated ACTIVE `concern` values among supporting P1 workstream READMEs, audit checklists, test plans and agent briefs. Their classes are REFERENCE/SPECIFICATION, not authority-bearing classes. The existing validator correctly limits competing-authority checks to CONSTITUTION, PRODUCT_ARCHITECTURE, PROGRAM and DOMAIN_AUTHORITY; these repeats are not competing canonical authorities.
7. The operating guide was inconsistent with Task Authority by allowing direct status editing in the HTML. The guide and agent prompt now require a Task Authority proposal/receipt before changing lifecycle/status projections. Non-lifecycle content editing remains allowed under shared-file concurrency rules.
8. This audit establishes the canonical repository artifact and branch path. It does not certify browser-local saved state, every UI interaction, external repository references embedded in the donor, or a Task Authority-backed automated writer.

**Notes:** Historical 1,598 remains a distinct unresolved source claim; the verified current branch corpus is 1,577. No direct status mutation was made. Prior LOG-PROGRAM-0009 statements are preserved as historical execution notes; this entry supersedes their claims about the current branch tree.

**Suggested next tasks:**
1. Run `npm run audit:documents`, `npm run test:document-system` and `npm run test:conversation-handoff-contract` in a checkout/CI environment.
2. Verify the exact Task Authority mutation implementation/receipt storage and add a receipt-backed projection writer only if an existing governed implementation is not already available.
3. Complete Phase C continuity tests, then Phase D consolidation, Phase E report-only stewardship and Phase F multi-agent conflict simulations.


### LOG-PROGRAM-0011 — Agent continuity schema, Crown mission and steward validation

- **occurred_at:** `2026-12-09` · **ai_application:** ChatGPT · **ai_account_email:** `UNKNOWN`
- **conversation:** `VT-CONV-2026-12-08-SOVEREIGN-FINALIZATION`
- **repository / branch:** `ViewtubeConor/Viewtube` · `fix/studio-controls-regression-recovery-2026-10-31`
- **starting_commit:** `eca2469c3c2c15cb6340b3b07c43203c8453e664`
- **Crown mission:** `VT-MISSION-SOVEREIGN-MASTER-FINALIZATION-2026-12`
- **Crown work order:** `VT-EXEC-SOVEREIGN-MASTER-FINALIZATION-2026-12-01`
- **Crown receipt:** `VT-RECEIPT-SOVEREIGN-MASTER-FINALIZATION-2026-12-01` (PARTIAL)
- **edited_files:** `conversation-work-log.schema.json`, handoff worklog template/skill/spec, Crown mission/work-order/receipt, `validate-crown-exchange.mjs`, its new test, and Governance Steward workflow.

**Outcome / evidence:**
1. Added an optional, backward-compatible `agentSession` schema/template record for identity, platform/model, integration label, repo/branch/base SHA, task refs, inspected/modified files, decisions, blockers, tests, verification, resulting commit/PR and next action. The current session is recorded without credentials or account identifiers.
2. The handoff contract test suite passed 8/8 on commit `2c11a121a637d96dc47ce83d7a63d28c18d5386d`.
3. Created a Crown mission and work order tied to existing sovereign tasks (26 VT IDs) and a partial evidence receipt; no new Task Index IDs or statuses were created.
4. Corrected the Governance Steward workflow to validate Royal Exchange records as well as report Task Index task-ID links. The first validation run exposed three compatibility issues in existing data: legacy `in_progress` mission state, legacy conflict `question` field, and Markdown-anchor artifact path resolution.
5. Updated the Crown validator to preserve these existing record forms and added three regression tests. Commit `eca2469c3c2c15cb6340b3b07c43203c8453e664` contains these corrections; verification is pending a new Governance Steward run.
6. Release gates on commit `2c11a121a637d96dc47ce83d7a63d28c18d5386d` failed in typecheck, full suite, confirmed catalog, Studio regression contract and Gemini governance. The same five job categories failed on starting baseline `00570fcb5689ba9323de5d8ee8055fbb1753e170`; they are pre-existing baseline blockers, not introduced by the documentation/schema changes. Production build and local smoke passed on the 2c11 run.

**Next:** verify the new Crown validator tests and Steward workflow on the next path-triggered run; continue the three agent scenarios and final certification. No production main changes or deployment occurred.


**Release-gate follow-up:** run 48242435870 completed with FAILURE. Production build/local smoke/Brain quality/calendar/handoff passed. Typecheck, Gemini governance, confirmed-catalog, Studio tooltip contract and full-suite failed. Full-suite failures (stale Studio catalog expectation and VtSync empty-state `.trim()` error), confirmed-catalog failures and Studio tooltip failure were verified on the starting baseline as well; do not attribute them to the governance changes. The next release run is still pending.


### LOG-PROGRAM-0013 — Task Index VNext prior-art recovery and approval gate

- **occurred_at:** `2026-12-09` · **repository / branch:** `ViewtubeConor/Viewtube` · `fix/studio-controls-regression-recovery-2026-10-31`
- **source plan:** https://github.com/viewtube-dev/viewtube/blob/docs/sovereign-system-implementation-plan-2026-12-08/docs/governance/VIEWTUBE_SOVEREIGN_SYSTEM_INITIAL_IMPLEMENTATION_PLAN.md
- **source blob:** `1982a88b744d1bc92e2da30313148a240e834ddb`

Recovered the existing Task Index VNext design contract from the referenced viewtube-dev branch rather than inventing a new architecture. Section 9C specifies one logical Task Index; repo-native structured records as canonical state; generated read-only HTML; a deterministic Task Authority writer; append-only history; alias/evidence/provenance references; candidate manifest/shards; idempotent import/export; backup/restore; no-loss migration and full verification. The reported 35 shards / 228 aliases / ~230 backend references are unverified prototype evidence only. The same source plan explicitly requires schema review and Creator approval before canonical writer/storage changes or destructive donor migration.

**Decision:** preserve this as the next approval-gated implementation workstream. No new task ledger, DB, storage schema or canonical cutover was created. Continue READ / RECONCILE / PROPOSE for task lifecycle/status until the existing design is reviewed and approved. The current Task Index HTML remains the versioned legacy corpus/projection source, not a certified Task Authority system of record.


### LOG-PROGRAM-0014 — Creator approval gate for Task Index VNext

- **occurred_at:** `2026-12-09` · **repository / branch:** `ViewtubeConor/Viewtube` · `fix/studio-controls-regression-recovery-2026-10-31`
- **decision:** `VT-DECISION-TASK-INDEX-VNEXT-CUTOVER-2026-12` · state `needs-creator-decision`
- **source design:** [Section 9C](https://github.com/viewtube-dev/viewtube/blob/docs/sovereign-system-implementation-plan-2026-12-08/docs/governance/VIEWTUBE_SOVEREIGN_SYSTEM_INITIAL_IMPLEMENTATION_PLAN.md#9c-task-index-vnext-implementation-contract) · blob `1982a88b744d1bc92e2da30313148a240e834ddb`

Recovered the existing Task Index VNext design from the prior viewtube-dev plan. The design proposes one repo-native structured Task Index, deterministic Task Authority writer, append-only history, generated read-only HTML, provenance/alias/evidence support, deterministic import/export, backup/restore, and full no-loss verification. The historical prototype counts (35 shards / 228 aliases / ~230 backend references) remain unverified.

The source plan requires schema review, donor recovery, migration/no-loss tests and Creator approval before canonical writer/storage changes or destructive donor migration. A Crown decision record was created to isolate this approval. No writer/storage implementation, task lifecycle mutation or donor cutover was performed. Continue independent read-only and documentation work; keep lifecycle/status operations READ / RECONCILE / PROPOSE until approval.


### LOG-PROGRAM-0015 — Master resource index correction

Updated the resource index to remove stale claims that the Task Index HTML still lives under `artifacts/task-index/`, correct the Task Index ↔ Authority bind from dual-write to receipt-gated projection, mark Conversation OS active, and distinguish the verified repository default branch from production `main`. The requirements plan is now identified as a reference donor; Task Index VNext Section 9C remains approval-gated by `VT-DECISION-TASK-INDEX-VNEXT-CUTOVER-2026-12`. Current Task Index path and 1,577-row / 36-module corpus are linked.


### LOG-PROGRAM-0016 — PR #15 completion and coverage follow-up

- **occurred_at:** `2026-12-10` · **repository:** `ViewtubeConor/Viewtube`
- **parent PR:** [#15](https://github.com/ViewtubeConor/Viewtube/pull/15) · merged commit `bca1b20ae9ea1d123dc6440cb7f0bab960ec2ed8`
- **follow-up program:** [PR #15 Completion and Coverage Program](../platform/PR15_COMPLETION_AND_COVERAGE_PROGRAM_2026-12-10.md)
- **follow-up branch:** `codex/pr15-completion-coverage-2026-12-10`

Created a separate follow-up program for the five macro workstreams delivered by PR #15: Gemini modernization (11), authentication transport (7), AI credit governance (10), Stripe lifecycle (13), and Beta Mode (15). The program preserves PR #15 as merged historical work and translates the re-audit findings into concrete implementation tasks, acceptance criteria, integration tests, and release evidence requirements.

The earlier conversational completion percentages are explicitly classified as qualitative estimates, not repository metrics or canonical task statuses. No existing task IDs or lifecycle statuses were changed, and no new IDs were invented. Individual child tasks must be created through Task Authority and linked to their parent macro task. Each reported gap must be revalidated against the target-branch code before implementation to avoid duplicating work already completed by later commits.
