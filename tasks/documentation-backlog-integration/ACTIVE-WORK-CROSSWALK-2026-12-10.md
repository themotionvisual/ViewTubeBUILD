# Active Work Integration Crosswalk

**Production Date:** 2026-12-10  
**Last reconciled:** 2026-12-10  
**Class:** RECONCILIATION / SOURCE CROSSWALK  
**Status:** ACTIVE  
**Target repository:** `ViewtubeConor/Viewtube`  
**Target default branch:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Inspected code baseline HEAD:** `ab21f8260a18034fb8bb09db51d7d94df9153f27`  
**Purpose:** integrate the repository's active task lists and execution projections without creating a second task database, losing local work identifiers, or treating stale checklist states as canonical lifecycle.

## Authority and operating rules

1. `docs/governance/TASK_AUTHORITY.md` owns permanent task identity, lifecycle, evidence and mutation receipts.
2. `docs/recovery/task-index/ViewTube-Task-Index.html` is the current 1,584-task / 36-module rendered Task Index projection (1,577 base ROADMAP tasks plus seven unique code-audit additions). Its embedded `initialStatus` values are donor/display defaults, not canonical lifecycle.
3. `docs/programs/INTEGRATED_APPLICATION.md` owns cross-system program structure.
4. Domain authorities and active plans own detailed implementation contracts. Local task IDs (RH-*, WF-*, UIC-*, STUDIO-*, A/B/C/D/P/S) are aliases/work-package identifiers, not replacements for VT identities.
5. `tasks/viewtube-one-goal-status.md` is a temporary human-readable projection. It is not a second canonical status owner.
6. A checklist being unchecked does not prove work is still missing. A checked box, merged PR, code presence or old screenshot does not prove current-target completion.
7. Existing identities are reused. Unmatched work stays in its source workspace or becomes a Task Authority candidate; no permanent ID is invented here.

## Current target evidence

- Code baseline inspected before the integration documentation commits: `ab21f8260a18034fb8bb09db51d7d94df9153f27` (PR #37 merge commit).
- HEAD is merge commit for PR #37 (AI credit charge and tier policy).
- Task Index readback: 36 modules, 1,584 rendered tasks, 1,584 unique IDs, zero duplicate IDs. The base ROADMAP has 1,577 tasks; seven distinct code-audit additions (`vt-2706`–`vt-2712`) are also rendered.
- The Task Index detail integration on this commit added/expanded 26 AI Platform task descriptions. No task IDs, `initialStatus` fields or lifecycle values were changed.
- The 2026-12-10 Task Authority reconciliation proposals remain proposals; no accepted Task Authority mutation receipt was found in this pass.

## Active task-list inventory and disposition

| Source | Local work identifiers / scope | Integration disposition |
|---|---|---|
| `tasks/viewtube-finish-program/BACKLOG-REGISTRY.md`, `tasks/viewtube-finish-program/plan.md`, `tasks/viewtube-finish-program/todo.md` | Program A/B/C/D/P/S; project/asset/publish, outcomes, Brain/prompts, UI/editor/widgets, convergence | Keep as cross-system execution projection. Its detailed evidence snapshot is dated 2026-10-29 and its former target was `master/consolidated-feature-integration`; refresh evidence against this default branch before changing any program status. |
| `tasks/viewtube-one-goal-status.md` | VT-001–VT-046 | Keep as temporary status projection. Cross-reference matching Task Index identities and Task Authority receipts; do not treat it as a second ledger. |
| `tasks/ai-platform-monetization/todo.md` | AI Platform tasks 16, 19, 20, 22, 23, 24, 26, 27, 28 | Active domain workstream. Reuse existing account, model, prompt, usage, credit and Stripe task IDs. Exact-head caller/test/deployment verification remains required. |
| `docs/domains/ai-platform-and-monetization/IMPLEMENTATION_PLAN.md`, `GEMINI_TOKEN_USAGE_AND_CREDIT_SYSTEM_PLAN.md`, `TASKS_20_22_27_FINDINGS_2026-12-10.md` | Reserve/settle/release, usage provenance, model registry/probes, key UX, prompt quality, credit UI | Supporting implementation plans/findings under the AI Platform domain, not separate task ledgers. The findings explicitly state that repository tests, typecheck and the caller-audit command were not run. |
| `tasks/ai-brain-quality/todo.md` and phase receipts | Evidence, Channel Knowledge, context, prompts, evaluation, outcomes, learning, assistant continuity | Active Brain workstream. Preserve phase receipts as evidence; map remaining work to existing Brain and Finish Program tasks before promotion. |
| `tasks/ai-systems-management/todo.md` | Registries, claims/receipts, runtime projection, health, Brain Hub UI, public readiness | Active management/governance workstream. Reuse `BrainRuntimeSnapshot`, Herald claim/receipt projections and existing registries; no second projector or agent registry without an accepted need. |
| `tasks/system-convergence/todo.md` and `OPERATION-RECORD-V1-NEXT-PLAN.md` | Creator Context, Evidence, Project/ContentBuild/Asset graph, OperationRecord, outcomes, provider migration | Active cross-domain convergence workspace. Reuse the existing resolver, EvidenceRecord, analytics-canon, OperationRecord, ToolReceipt and BrainTrace owners. |
| `tasks/viewtube-vault/todo.md` and `plan.md` | RH-P/A/B/C/D/E/F/G and RH-UX120–146 | The 2026-12-09 Vault plan is the controlling product plan. Older Lane A–G checklist content is historical/provenance until each item is reconciled against the new creator-first Library/Import/Inspector hierarchy. Do not resume old unchecked rows wholesale. |
| `tasks/toolbox-workflow-convergence/todo.md`, `plan.md`, `PLAN-TWENTY-COMPLETE-WORKFLOWS.md` | WF-01–WF-20 and promotion/handoff phases | Proposal/reconciliation workspace; no permanent VT IDs allocated. Link to Finish Program and existing ActionPacket/WorkflowChain/OperationRecord owners. WF-01 remains blocked at the Project receiver/creator-approval boundary in its recorded audit. |
| `tasks/studio-controls-audit/todo.md` and `plan.md` | T0–T7 audit, primitive registry, token/style, catalog and browser gates | Active audit checklist, but its older target metadata must be refreshed to the current default branch. Audit-first constraints remain; no production edits are implied by this checklist. |
| `tasks/studio-controls-regression/todo.md` and `plan.md` | Split-left, auto-width, representatives, regression and release gates | Active regression work. Source edits/assertions exist, but the file itself records that focused tests, typecheck, build and browser interaction verification remain pending. |
| `tasks/studio-token-size-cleanup/todo.md` and `plan.md` | Token sizing, CSS consolidation, exceptions, catalog and verification | Related Studio sub-workstream. Source-level resolutions are recorded; executable tests/build and computed-style/browser evidence remain open. |
| `tasks/ui-system-convergence/todo.md` and `plan.md` | UIC-1 through UIC-10 CSS/import/consumer/catalog consolidation | Planning/reconciliation projection that overlaps Studio Controls and the canonical primitive library. Keep unique findings; deduplicate shared component/CSS tasks into the Studio owner. |
| `tasks/p1-canonical-system-integration/task-crosswalk.md` and workstream plans | Brain continuity, Gemini governance, diagnostics, public resolver, Studio Controls | Reference crosswalk, not a task ledger. Its audited SHA and some PR references are historical; refresh exact-head mapping before new identity proposals. |
| `tasks/documentation-backlog-integration/todo.md`, `plan.md`, `CURRENT-MAIN-RECONCILIATION.md` | Source inventory, task identity, authority routing, projection cleanup, donor harvest/archive, automation | This is the integration mission. This crosswalk is its source inventory/cross-reference artifact; it does not own task lifecycle. |
| `tasks/priority-25-frontend-scaffolds-todo.md`, `priority-25-frontend-scaffolds-integration-audit.md` | Priority-25 runtime scaffold and integration audit | Identity and current-target relationship remain unresolved in the existing P1 crosswalk. Do not map to unrelated VT-025 or allocate an ID without Task Authority reconciliation. |
| `docs/ui/studio-work/tasks.json` | STUDIO-01 onward | Local Studio workbook with receipts and local statuses. It is a useful domain work projection, not canonical VT task identity/status. Crosswalk its unfinished rows to existing Studio IDs before proposing new work. |
| `tasks/plan.md` and `tasks/todo.md` | Settings frontend redesign Tasks 1–16 | Historical/stale Settings plan according to the current-main reconciliation: implementation foundation landed. Do not reactivate the full redesign; preserve only specifically reproduced or uncertified follow-on gates. |
| `docs/plans/STUDIO_TOOLBOX_PRIMITIVE_CONSOLIDATION_TASKS_2026-10-12.md` | Primitive/button/field/dropdown/tag editor checklist | Historical donor checklist. Reconcile unique requirements against current Studio primitive contracts and PRs #28–#33; do not treat old unchecked boxes as active by default. |
| `docs/plans/VIEWTUBE_UI_BRANCH_CONSOLIDATION_TASKS_2026-10-13.md` | Branch inventory, donor review, UI ownership and release gates | Historical target-specific checklist. Refresh branch/PR/deployment evidence before any action; no branch merge/deletion is authorized by this document. |
| `docs/plans/VIEWTUBE_COMPONENT_STANDARDIZATION_PHASES_0_3_2026-11-11.md`, `docs/plans/STUDIO_HUB_PLANNED_TOOLS_INTEGRATION_RECONCILIATION_2026-10-17.md`, publisher/calendar/metadata plans | Component standardization and creator-tool integration plans | Supporting plans. Promote only distinct, still-current acceptance gaps into the owning domain/task; avoid parallel plan families. |
| `docs/plans/VIEWTUBE_BETA_LAUNCH_PLAN.md`, `docs/plans/CONSOL-BETA-LAUNCH.json` | Beta launch gates and preserved beta donor work | Beta program/decision projection. Reconcile with AI Platform, account/billing and release owners; never infer production enablement from a plan or test-mode PR. |

## Canonical identity crosswalk

### AI Platform and Gemini

Existing Task Index identities to reuse:

- Billing/plan foundation: `vt-1502`, `vt-1520`–`vt-1529`, `vt-1537`–`vt-1542`.
- Environment and checkout controls: `vt-1851`–`vt-1853`.
- BYOK, feature maturity, overrides and quotas: `vt-2190`–`vt-2196`.
- Prompt/model/metering and Gemini harvest: `vt-1725`–`vt-1727`, `vt-2778`.
- Donor comparison: `vt-2653`.

`vt-2711` is present as one of seven unique code-audit additions in the `product-ux` module. It is an existing Task Index identity for the narrow inline Gemini API-key Save/Enter behavior, not a new task to allocate. Keep the broader AI Platform key-state and tier-picker work distinct and cross-reference the existing credential/entitlement tasks.

The unified AI Control Center is already captured as proposal `VT-TMP-2026-12-10-007`, related to `vt-1527`, `vt-1725`, `vt-1726`, `vt-1727` and `vt-2266`. It remains CANDIDATE pending Task Authority acceptance; PR #35 is a contract, not proof the full UI is implemented.

### Vault

Reuse `vt-1681`–`vt-1691`, `vt-2671`–`vt-2676`, `vt-2804`, `vt-2807`, `vt-2808` and `vt-2810` where their acceptance matches. The current 2026-12-09 product plan supersedes older feature expansion: Library first, one Import flow, contextual selected-asset Inspector/Edit, compact Activity, explicit Send to ViewTube handoffs. RH-E/F/G items require current-owner audits and are not automatically new Vault features.

### Studio Controls / UI system

Reuse `vt-2656`, `vt-2657`, `vt-2662`, `vt-2665`, `vt-2666`, `vt-2688` and `vt-2692`; related cascade work uses `vt-2698`. The One-Goal references `VT-032` / `VT-033` remain temporary cross-references. Workbook IDs `STUDIO-*`, audit IDs `T0–T7`, regression phase labels and `UIC-*` must be mapped to these existing identities before any new task proposal. Do not create separate UI/Studio task identities for the same primitive migration or verification.

### Brain, System Convergence and Finish Program

Keep `VT-003`, `VT-004`, `VT-005`, `VT-006`, `VT-019`–`VT-022`, `VT-035`, `VT-036`, `VT-046` as One-Goal projection references; map them to Task Index identities and Finish Program aliases during the next Task Authority reconciliation. Finish Program `A/B/C/D/P/S` and System Convergence `S00–S07` are program/work-package aliases, not permanent task IDs.

### Toolbox workflows

Keep `WF-01`–`WF-20` as workflow recipe/pilot identifiers. They are not twenty automatic tasks. Each workflow should reference the existing producer, receiver, ActionPacket, OperationRecord, ToolReceipt, Project/ContentBuild and outcome tasks it actually needs. New leaf tasks are candidates only after current owner and reachability checks.

## Existing Task Authority proposals

The 2026-12-10 intake contains six lifecycle proposals for existing tasks:

- `vt-2674` — Workspace Notes export / preservation verification.
- `vt-1853` — checkout kill-switch enforcement and certification.
- `vt-2656` — component library production source-of-truth verification.
- `vt-2665` — badge/tag consumer consolidation.
- `vt-2666` — input/form consumer consolidation.
- `vt-2692` — Development workbench / Component Catalog route outcome.

These proposals are not accepted mutations. Candidate `VT-TMP-2026-12-10-007` is the unified AI Control Center. No canonical status was changed.

## Integration gaps / next reconciliation actions

1. Refresh the One-Goal projection and P1 workstream crosswalk against HEAD `ab21f8260a18034fb8bb09db51d7d94df9153f27`; resolve local aliases to existing Task Index IDs.
2. Reconcile each unchecked Vault RH-* item against the 2026-12-09 controlling plan and current code; preserve completed RH-UX120–146 evidence and the deployed-exact-commit screenshot gate.
3. Crosswalk Studio workbook STUDIO-* items, Studio audit/regression/token checklists and UIC-* rows to existing VT IDs; deduplicate overlaps before adding any new candidate.
4. Run the existing AI generation caller audit and exact-head focused tests/typecheck/build; the 2026-12-10 findings file explicitly records these as not run.
5. Reconcile WF-01–WF-20 against real receivers and creator-approval boundaries; preserve WF-01's recorded blocker.
6. Refresh Finish Program A/B/C/D/P/S evidence and source links. Keep its old 2026-10-29 statuses provisional until each is checked against the current target.
7. Resolve the Task Authority structured storage/writer path. Until a certified receipt-backed writer exists, lifecycle/identity changes remain proposal-only.
8. Keep old Settings and dated UI branch checklists as donor/history unless a current-head audit proves a specific remaining gap.

## No-loss guarantees for this integration

- No task IDs were created, deleted, renumbered or reused.
- No lifecycle or status field was changed.
- Local task/workbook/workflow identifiers remain traceable.
- No active checklist was copied wholesale into the Task Index.
- No second task database or status ledger was created.
- Historical checklists remain available as provenance; current controlling plans outrank stale snapshots.


### Rendered task integrity correction

The embedded `SOURCE_TASK_ADDITIONS` and `CODE_AUDIT_TASK_ADDITIONS` contained 49 cross-module duplicate-ID rows. The previous per-module dedupe allowed them to render twice. The Task Index now uses a global ID set: base ROADMAP entries win, 49 duplicate additions are skipped, and seven unique code-audit tasks (`vt-2706`–`vt-2712`) remain. RED validation reproduced 49 duplicates (1,633 rows / 1,584 IDs); GREEN validation confirmed 1,584 rows / 1,584 IDs. No status or lifecycle fields changed.
