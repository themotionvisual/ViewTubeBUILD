# ViewTube Sovereign Master System — Update Implementation Plan

**Document ID:** `DOC-PROGRAM-SOVEREIGN-SYSTEM-UPDATE-PLAN`  
**Production Date:** 2026-12-08  
**Last Edited:** 2026-12-09  
**Class:** PROGRAM  
**Status:** ACTIVE / PHASE A DONE · PHASE B DATA RECONCILED, WRITER BIND PARTIAL · PHASE C IN PROGRESS · PHASE D DOMAIN REGISTRATION IN PROGRESS · PHASE E STEWARDSHIP IN PROGRESS · PHASE F CERTIFICATION PENDING  
**Concern:** sovereign-master-system-implementation-and-certification  
**Owner:** Sovereign Master System  
**Registry ID:** DOC-PROGRAM-SOVEREIGN-SYSTEM-UPDATE-PLAN  
**Last Audited Main SHA:** null  
**Repository:** `ViewtubeConor/Viewtube`  
**Integration baseline at last inspection:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Production target:** `main` (verify before each PR)  
**Working branch:** short-lived branch recorded in each PR  
**Prepared:** 2026-12-08 · **Last progress:** 2026-12-08  
**Canonical path:** `docs/governance/VIEWTUBE_SOVEREIGN_MASTER_SYSTEM_UPDATE_IMPLEMENTATION_PLAN.md`  
**Log identity:** `UNKNOWN` by default; do not store account email unless explicitly authorized in the current conversation

> Closes the gap between the handwritten / prompt design (single living junction document) and the federated authority model. The master is the day-to-day front door; Task Authority, Task Index, Conversation OS, Crown, Documentation, and Verification stay sole owners of their concerns.

## 1. Design wish → realization (alignment checklist)

| Your prompt / notebook wish | Realization | Status |
|---|---|---|
| One living main resource (open → navigate → tasks → log → continue) | Master operating document | **Live** |
| Opening description + navigate/update guide | Master §0 / §0.1 | **Live** |
| Organized index of sections | TOC + §3 grids | **Live** |
| Master task list major → micro | §3.1 mirror + Task Index module grid §3.2 | **Live** (mirror read-only) |
| Work log: date, time, AI app, account email, conversation title, branch, repo, PRs, files, tasks | Journal §5 + template v2 | **Live** |
| Log narrative: notes, ideas, resources, suggested tasks | Template v2 required blocks | **Live** |
| “Contains” related docs via index not dump | Authority map + resource index + links | **Live** |
| Task Index as foundational counter | VT15∪sovereign module; operating guide | **Live** (1,577-ID / 36-module recovery baseline landed; canonical writer pending) |
| AI-efficient Index skill / process | TASK_INDEX_OPERATING_GUIDE + agent prompt | **Live** |
| Agent identity fields | `UNKNOWN` unless explicitly authorized by the user in the current conversation | **Live** |
| Logging agents / stewards keep system alive | Steward runbook + `.github/workflows/governance-steward.yml` | **In progress** (workflow is read-only; successful current-head run pending) |
| Harvest donors; quarantine; no duplicate authorities | Phase D + provenance | **Partial** |
| Align agents; team resume; no conflict/overlap | Mission + agent prompt + bind | **In progress** |

## 2. Phases — progress

### Phase A — Master document shape — **DONE**

TOC · how-to-update · log template v2 · major→micro · LOG-0003+

### Phase B — Task foundation — **DATA RECONCILED; AUTHORITY-WRITER BIND PARTIAL**

| Item | Status |
|---|---|
| Canonical HTML artifact | Present at `docs/recovery/task-index/ViewTube-Task-Index.html` on default branch |
| ROADMAP integrity | Parsed 36 modules / 1,577 rows / 1,577 unique valid IDs / zero duplicate IDs |
| Corpus composition | VT15 baseline plus 35 sovereign tasks (`vt-2940`–`vt-2974`); 44 supplemental source rows are overlays, not extra tasks |
| Provenance | `docs/recovery/task-index/PROVENANCE.md`; current artifact/path established |
| Authority bind map | `TASK_INDEX_TASK_AUTHORITY_BIND.md`; lifecycle/status proposal boundary clarified in guide and agent prompt |
| Writer certification | PARTIAL — browser save/export and Git path are documented; Task Authority receipt-backed lifecycle writer and live browser state are not certified |
| Functional validation | Source/data parsed; full browser interaction/runtime and responsive UI validation remain unverified |

### Phase C — Agent continuity and log system — **IN PROGRESS / SCHEMA AND SESSION RECORD LANDED**

| Item | Status |
|---|---|
| Conversation OS / handoff authority | Existing `CONVERSATION_OS.md` + `CONVERSATION_HANDOFFS.md` retained as canonical |
| Agent session identity | Optional `agentSession` object added to `conversation-work-log.schema.json` and worklog template |
| Session fields | Agent/session ID, platform/model, integration label, repo, branch, starting commit, mission/tasks, files, decisions, blockers, tests, verification, resulting commit/PR, next action |
| Current session record | Added to this mission worklog; no credentials or account secrets stored |
| Contract test | New schema/template contract test; 8 handoff contract tests passed on commit `2c11a121a637d96dc47ce83d7a63d28c18d5386d` |
| Long-term storage bind | Existing conversation-intake package remains the provenance store; Task Authority remains canonical task state |

### Phase D — Consolidation — **IN PROGRESS** (domain registration and source inventory)

| Item | Status / evidence |
|---|---|
| Scalable domain model | Master and Convergence define independent sibling domains inheriting shared governance; no pairwise integration system by default |
| Canonical domain directory | `docs/registry.json`; scalable registry, not a domain-to-domain graph |
| Studio Controls domain | `docs/domains/STUDIO_CONTROLS.md` registered; authoring guide, defaults, catalog source, work receipts and skills remain subordinate |
| Beta Branch Collection domain | `docs/domains/BETA_BRANCH_COLLECTION.md` registered; distinct from the Beta Launch Plan and release authority |
| Studio source preservation | 563 broad candidate names discovered; 12 high-signal branches compared; branch/feature inventory remains incomplete |
| Beta readiness source | 121 commits ahead / 827 behind current default branch; 40-initiative readiness reference preserved as NEEDS_REVIEW; runtime code not imported |
| PR #1 | Open and non-mergeable; latest observed 1,677 changed files / 8,961 commits; no wholesale merge |
| Cross-domain coordination | Only concrete file/interface overlaps are routed to existing owners; no permanent Studio×Beta integration system |

Phase D remains open until branch-level provenance, unique-feature disposition, no-loss consolidation, and owner verification are complete.

### Phase E — Stewardship automation — **IN PROGRESS / GOVERNANCE CHECKS RUNNING**

Steward **may:** append program logs; refresh major→micro; flag broken links; propose MS/WS updates; open handoff drafts.  
Steward **may not:** mutate Task Authority outside protocol; create parallel task DBs; force-push/reset/delete without approval; claim verified without evidence.

### Phase F — Communication / resume — **MISSION + WORK ORDER + PARTIAL RECEIPT LANDED; SIMULATIONS PENDING**

## 3. Steward runbook (Phase E — use now)

**Session start**
1. Open Master → latest journal entry.  
2. Open Task Index → `sovereign-master-system`.  
3. Load `SOVEREIGN_AI_AGENT_PROMPT.md` if a new agent/session.  
4. Cheapest evidence first (Index backend reference before broad search).

**Session end**
1. Update Task Index statuses/notes for work done.  
2. Append journal entry using template v2; identity fields remain `UNKNOWN` unless explicitly authorized by the user in the current conversation.  
3. Refresh §3 micro lines if status changed.  
4. Save Task Index HTML after material Index edits.

**Weekly**
1. Link check: Master → guide → bind → Index → plans.  
2. Validate Crown Exchange and cross-link mission task IDs against the canonical Task Index.  
3. One consolidation item (donor label or registry entry).  
4. Flag stale UNKNOWN items.

## 4. Best practices (unchanged)

One write path per concern · log at session boundaries · AI identity fields · micro names major · digest+link · UNKNOWN legal · steward before automation · evidence before status · quarantine ≠ delete · human owns email policy.

## 5. Acceptance criteria (updated)

- [x] Master alone suffices to log work and find next tasks  
- [x] Closed logs record AI app and conversation title; account email is included only when explicitly supplied and otherwise marked UNKNOWN  
- [x] Closed logs have notes / ideas / resources / suggested tasks  
- [x] Major→micro view exists and is read-only for status  
- [x] Task Index donors recovered and row-level reconciled; 1,577-ID / 36-module recovery baseline landed
- [ ] Exact 1,598 source and latest live browser state recovered; canonical repository/writer certified
- [ ] Task Authority receipt-backed status projection writer certified
- [ ] Browser save/export, search/filter, status display and mobile behavior manually verified  
- [x] No competing task/doc/evidence system introduced  
- [ ] Steward runbook used for two sessions  
- [ ] ≥1 donor harvested or explicitly deferred with owner
- [x] Scalable sibling-domain rule documented in Master and Convergence governance
- [x] Studio Controls and Beta Branch Collection registered as independent domain authorities
- [ ] Beta branch and PR #1 feature-preservation inventories completed and independently verified
- [ ] VT12/no-black field-state runtime migration and browser/mobile evidence completed  

## 6. Immediate next order

1. Complete commit-level inventory and feature-preservation review for PR #1 and the Beta Branch Collection; do not merge either wholesale.  
2. Refresh PR #4 against the now-advanced default branch and disposition every remaining changed file.  
3. Certify Task Authority proposal/receipt-backed status projection writer and browser/runtime behavior; keep lifecycle/status edits READ / RECONCILE / PROPOSE until certified.  
4. Implement the VT12/no-black field-state migration in a separate Studio-owned runtime workstream, then verify tests and desktop/mobile screenshots.  
5. Run document-system, governance-steward, and release-gate checks on the resulting default-branch head; route failures to existing owners.  
6. Complete steward runbook discipline and Phase C–F certification.  

## 7. Risks

| Risk | Mitigation |
|---|---|
| Master becomes wiki dump | Digest + link; steward trims |
| Task mirror drifts | Read-only; end-session refresh |
| Email in git history | Single agreed log email; redaction |
| Scope creep | Finish B/C before new runtimes |


## Task Index VNext — recovered design baseline and approval gate

The detailed proposed contract is preserved in the referenced donor plan Section 9C: [full source plan](https://github.com/viewtube-dev/viewtube/blob/docs/sovereign-system-implementation-plan-2026-12-08/docs/governance/VIEWTUBE_SOVEREIGN_SYSTEM_INITIAL_IMPLEMENTATION_PLAN.md) (blob `1982a88b744d1bc92e2da30313148a240e834ddb`). This is a design input, not an implementation or frozen schema.

**Required architecture to reconcile before coding:** one logical Task Index; repo-native structured records as canonical state; generated read-only HTML; a deterministic Task Authority writer; append-only mutation history; alias/evidence/provenance references; candidate manifest/sharded storage; idempotent import/export; backup/restore; atomic failure/recovery; no-loss donor parity; and independent verification. The historical prototype report (35 shards / 228 aliases / ~230 backend references) is unverified and must not be treated as an existing implementation.

**Approval gate:** finalize schema, manifest, identity/alias rules, history model, writer API, importer, generated projection and migration/rollback tests. The source plan requires Creator approval before canonical writer/storage migration or destructive donor migration. Record that decision in Crown before implementation. Until then, do not mutate canonical task lifecycle/status; use READ / RECONCILE / PROPOSE.


**Approval gate recorded:** `VT-DECISION-TASK-INDEX-VNEXT-CUTOVER-2026-12` is pending Creator decision. The recovered Section 9C plan is a design donor, not an approved implementation. Do not begin canonical writer/storage migration or destructive donor cutover until the decision is accepted. Independent documentation, provenance, tests and read-only stewardship work may continue.
