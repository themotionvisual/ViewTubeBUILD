# Sovereign Module — Evidence-Based Completion Reconciliation

**Production Date:** 2026-12-10  
**Last Edited:** 2026-12-11  
**Class:** RECOVERY / AUDIT  
**Status:** READ-ONLY RECONCILIATION — NOT A TASK AUTHORITY MUTATION  
**Repository:** `ViewtubeConor/Viewtube`  
**Audit base branch:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Audit base commit:** `f639b3caee9c78af13c2fc308329db7bb609fb1b`  
**Scope:** Sovereign module tasks `vt-2940` through `vt-2974`  
**Canonical Task Index:** `docs/recovery/task-index/ViewTube-Task-Index.html`  
**Task export:** `docs/recovery/task-index/sovereign-module-tasks.json`

## 1. Executive result

This report evaluates implementation evidence for all 35 existing Sovereign module tasks. It does not convert donor `initialStatus` values into lifecycle decisions and does not change task identity, status, or acceptance.

| Evidence classification | Count | Meaning |
|---|---:|---|
| Implemented / documented | 11 | The task's stated documentation or artifact outcome is present. This is not automatically Task Authority DONE. |
| Partially implemented | 15 | A meaningful foundation exists, but one or more stated deliverables or verification gates remain. |
| Open / not evidenced | 8 | No sufficient implementation evidence was found in the inspected canonical sources. |
| Policy conflict requiring disposition | 1 | The task wording conflicts with a newer governing privacy rule. |
| **Total** | **35** | All existing IDs retained. |

**Critical distinction:** these are audit assessments, not canonical lifecycle states. Task Authority owns lifecycle, evidence acceptance, and DONE. No status was changed.

## 2. Task Index inclusion verification

The JSON and HTML were independently fetched from the audit base branch and the embedded `ROADMAP` array was parsed.

| Check | Result |
|---|---:|
| Sovereign JSON records | 35 |
| Sovereign HTML module records | 35 |
| IDs in both sources | 35 |
| JSON IDs missing from HTML | 0 |
| HTML-only Sovereign IDs | 0 |
| Duplicate IDs within Sovereign module | 0 |
| ROADMAP modules | 36 |

The HTML module is `sovereign-master-system`. Its task IDs match the JSON export exactly: `vt-2940`–`vt-2974`.

The current provenance distinguishes the 1,577-row base ROADMAP from the 1,584-row rendered corpus after seven unique code-audit additions. Those counts are not interchangeable. The prior donor reconciliation worklog records VT14/VT15 schema parity; the remaining historical-source uncertainty is specifically the separate 1,598-row file, not VT14.

## 3. Task-by-task assessment

Classification key:
- **IMPLEMENTED / DOCUMENTED** — evidence supports the stated document/artifact outcome.
- **PARTIAL** — a foundation exists, but acceptance or verification remains.
- **OPEN** — the required outcome is not evidenced in the inspected canonical sources.
- **POLICY CONFLICT** — task wording conflicts with a newer governing policy; resolve through Task Authority rather than silently rewriting the task.

| Task | Assessment | Evidence and remaining work |
|---|---|---|
| `vt-2940` — Inventory Master documents, registries, schemas and workstreams | **PARTIAL** | The Master authority map, resource index, registry, provenance and program plan provide a substantial inventory. A complete canonical/supporting/duplicate/historical/missing classification across all workstream records is not evidenced. Finish the exhaustive inventory and reconcile unregistered sources. |
| `vt-2941` — Reconcile PR #1290's 33 commits and nine files | **OPEN** | The referenced PR could not be resolved at `ViewtubeConor/Viewtube/pulls/1290` (GitHub returned 404). The HTML detail labels C7 UNVERIFIED. Identify the correct repository/PR and opening SHA before attempting ancestry reconciliation; do not infer merge state. |
| `vt-2942` — Recover and land Task Index HTML donors with provenance | **IMPLEMENTED / DOCUMENTED** | The canonical HTML is present at the recovery path and `PROVENANCE.md` records the VT15 donor lineage, composition and limitations. VT14/VT15 schema reconciliation is documented as complete under `vt-2943`; the separate historical 1,598-row source remains UNKNOWN. |
| `vt-2943` — Reconcile VT14/VT15 schemas and preserve IDs | **IMPLEMENTED / DOCUMENTED** | The prior Sovereign worklog records direct parsing of VT14 schema14 (1,297 unique rows across 35 modules) and VT15 schema15 (1,542 unique rows across 35 modules): VT14 is a strict subset, and VT15 adds 245 IDs. The 35 Sovereign IDs extend VT15 to the 1,577-row base corpus. The separate historical 1,598-row source remains unrecovered and explicitly UNKNOWN; this matches the task's fallback requirement. VNext writer/storage cutover remains a separate creator-approval gate. |
| `vt-2944` — Audit Task Authority and bind Task Index; Crown read-only | **IMPLEMENTED / DOCUMENTED** | `TASK_AUTHORITY.md`, `TASK_INDEX_TASK_AUTHORITY_BIND.md`, the operating guide and Crown contract establish one Task Index UI/projection, Task Authority lifecycle ownership and Crown's read-only boundary. The receipt-backed writer is not certified and remains an explicit separate gap; this report does not claim it exists. |
| `vt-2945` — Align lifecycle and eight UI states | **PARTIAL** | The bind defines all eight display-state mappings and separates lifecycle from health/priority. Runtime cycle, persistence and receipt-backed projection behavior remain unverified. |
| `vt-2946` — Reconcile Conversation OS checkpoints and handoffs | **PARTIAL** | Conversation OS and Handoffs authorities exist; the optional `agentSession` schema and handoff contract tests were added. Complete end-to-end conversation/task/evidence linking, checkpoint behavior and agent resume scenarios. |
| `vt-2947` — Documentation governance, ownership and supersession | **PARTIAL** | Documentation Governance and registry authorities exist, and a reconciliation review groups C1–C8 issues. The task-specific Conflict and Reconciliation Register with source-by-source disposition, owner and supersession records is not evidenced as complete. The referenced C1–C8 snapshot itself was not recovered as a discrete source in this inspection, so its complete entries must not be reconstructed from partial mentions. |
| `vt-2948` — Reconcile agent contracts, registry and skills | **OPEN** | The current `GEMINI.md` still names `agent/contracts/herald-out.md` as canonical; `.github/copilot-instructions.md` also points to Herald-era authority. `AGENTS.md` explicitly says Herald is superseded. Update the stale entry points and verify host parity (Claude, Codex, Gemini, Copilot, Grok and Cursor) after the required decision/approval. |
| `vt-2949` — Finalize work-object and convergence architecture | **PARTIAL** | Master and Convergence describe bounded ownership and avoid default pairwise coordinators. Final cross-authority work-object, ownership and duplicate-coordinator verification remains in progress. |
| `vt-2950` — Canonical logging architecture and session_context | **IMPLEMENTED / DOCUMENTED** | Master §7 defines required session context (date/time, application, authorized/UNKNOWN email, conversation title, repo/branch, PRs, files and task refs); Conversation Handoffs and the worklog schema define agent-session provenance. Live storage/automation is a separate verification concern. |
| `vt-2951` — Evidence and verification register | **PARTIAL** | `VERIFICATION.md` defines verification profiles, evidence types, assessments and receipt requirements. A complete program-wide evidence register and task-linked evidence coverage are not demonstrated. |
| `vt-2952` — Unified resource and knowledge index | **PARTIAL** | `MASTER_SYSTEM_REBUILD_RESOURCE_INDEX.md` provides the operating set, owners and source classes. The registry-generated category directory and linked skills/workflows/tests requested in the task detail are not evidenced as generated. Do not create a parallel manually maintained registry. |
| `vt-2953` — Security, privacy and log email redaction | **PARTIAL / DECISION-GATED** | Current guidance says identity remains UNKNOWN unless explicitly authorized, and prohibits secrets. The task detail records an unresolved D3 creator decision about historical email scrub/retain. Do not rewrite tracked history or values until that decision is made; complete a privacy/source scan and approved disposition. |
| `vt-2954` — Supervised agent assignment and coordination | **OPEN** | Mission/Crown coordination records exist, but an implemented supervised assignment workflow with explicit approval gates for consequential actions was not evidenced. |
| `vt-2955` — Communication and notification system | **PARTIAL** | Conversation Handoffs defines resumability, work capture and reconciliation. Operational notification delivery, routing, acknowledgement and failure handling are not evidenced. |
| `vt-2956` — Crown / Command Center source-backed read models | **PARTIAL** | Crown mission/work-order/receipt structures and read-only task-status rules exist. The partial mission receipt reports zero `taskRefs` in pre-existing mission dossiers and incomplete cross-link validation. Finish source-backed read-model and orphan-link verification. |
| `vt-2957` — Backup, recovery and continuity | **OPEN — PR #82 IN REVIEW** | PR #82 adds versioned in-browser JSON backup validation, restore confirmation/error handling, a 4-check contract test and an expanded Task Index Operating Guide covering Git bundle + independent protected-file archive + SHA-256 manifest + recovery branch + continuity receipt. It remains unmerged; no independent external backup or non-destructive restore drill has been evidenced, and browser/mobile verification remains outstanding. Keep OPEN until the PR is merged and the actual restore-drill receipt passes. |
| `vt-2958` — Controlled automation with audit and rollback | **PARTIAL** | The Governance Steward workflow is implemented as read-only, uses `contents: read`, runs checks and uploads audit logs. It explicitly cannot write, open PRs, mutate statuses or rollback. The task's controlled action/audit/rollback layer remains unimplemented or unverified. |
| `vt-2959` — End-to-end readiness report | **OPEN** | A partial mission receipt exists and records runtime, mobile, writer and release-gate limitations. Final end-to-end certification and readiness disposition are still pending. |
| `vt-2960` — Master as single day-to-day front door | **IMPLEMENTED / DOCUMENTED** | Master document contains the operating sequence, authority map, navigation, task pointers, create/finish/log skills and journal. Continue maintenance as an operational obligation; do not treat its presence as proof that all dependent phases are done. |
| `vt-2961` — Keep Phases A–F current with evidence | **PARTIAL** | The update plan records phase-level status and acceptance gaps. Phases C–F remain in progress or pending; update the plan after each verified phase outcome. |
| `vt-2962` — Ask user/developer when account email is unknown | **POLICY CONFLICT** | This wording conflicts with the newer Master and agent policy: keep email UNKNOWN unless explicitly authorized in the current conversation; do not ask by default or infer identity. Propose a task-text/policy disposition through Task Authority. Do not alter the canonical task text/status in this audit. |
| `vt-2963` — Embed Task Index usage process and skill pointers | **IMPLEMENTED / DOCUMENTED** | Master §4–§6 links the Task Index guide, bind and AI agent prompt; §0 provides the operating path. The HTML also embeds the manager skill. |
| `vt-2964` — Save self-contained HTML after material task changes | **PARTIAL** | Canonical self-contained HTML is committed and the operating guide documents export/commit behavior. Actual browser Save HTML, reload/import and recovery behavior have not been runtime-certified. |
| `vt-2965` — Define task creation rules | **IMPLEMENTED / DOCUMENTED** | Master §5 defines search-before-create, classification, stable `vt-*` IDs, wording and acceptance criteria before READY. |
| `vt-2966` — Document task finishing skill | **IMPLEMENTED / DOCUMENTED** | Master §6 defines Finished/DONE criteria, required evidence and blockers, and explicitly rejects code/PR/discussion alone as completion proof. |
| `vt-2967` — Add logging skill with template v2 and email default | **PARTIAL / POLICY CONFLICT** | Master §7 and the worklog schema provide session fields and template guidance. The task's hard-coded email default conflicts with the newer UNKNOWN-unless-authorized privacy rule. Reconcile task wording and legacy values; do not reintroduce an email default. |
| `vt-2968` — Land Task Index HTML at canonical recovery path | **IMPLEMENTED / DOCUMENTED** | Canonical file exists at `docs/recovery/task-index/ViewTube-Task-Index.html`; provenance records its path and donor lineage. |
| `vt-2969` — Wire handoff session_context to journal requirements | **PARTIAL** | Handoff spec and optional `agentSession` schema capture platform/model, repo/branch, commits, task refs, files, decisions, blockers, tests and next action. Full template-to-journal contract and live package integration remain unverified. |
| `vt-2970` — Weekly steward receipt after two sessions | **OPEN** | A read-only weekly Steward workflow exists, but no evidence of two consecutive completed steward sessions and the required resulting receipt was found. The expanded warnings in the task detail also need implementation and tests. |
| `vt-2971` — Register Sovereign governance docs in `docs/registry.json` | **IMPLEMENTED / DOCUMENTED** | The current registry contains 124 entries and includes records for the Sovereign Master, update plan, initial plan, AI agent prompt, Task Index operating guide and authority bind, alongside the canonical Task Authority, Conversation OS, Handoffs, Crown and Verification authorities. The registry entries retain their existing IDs and metadata; no target-only entries were removed. This satisfies the task's stated registry deliverable. |
| `vt-2972` — Quarantine historical resource plan | **OPEN** | The resource index identifies the historical plan as a donor, but no completed harvest/quarantine ledger, destination-by-destination content map, pointer stub and no-loss verification were evidenced. Preserve the donor until harvest is complete. |
| `vt-2973` — Publish agent copy-block in handoff defaults | **IMPLEMENTED / DOCUMENTED** | Merged PR #71 (`71946c2b38c50567a47b463abc853e08e9ea2174`) copied the existing prompt block verbatim into `.claude/skills/viewtube-conversation-handoff/SKILL.md` and made it conditional on Sovereign/governance handoffs. The exact-block comparison passed before merge; the merged PR's handoff contract, document-system and document-audit checks passed. |
| `vt-2974` — Verify eight-state cycle, DEBUG LOG badge and Save HTML | **OPEN** | Source parsing and HTML JavaScript syntax checks are recorded, but the provenance and partial mission receipt explicitly say browser runtime, interaction, persistence and mobile verification were not completed. |

## 4. Cross-cutting blockers and decisions

1. **Task Authority writer:** documented mutation protocol exists; a receipt-backed canonical writer and projection path are not certified.
2. **Task Index VNext:** decision `VT-DECISION-TASK-INDEX-VNEXT-CUTOVER-2026-12` remains `needs-creator-decision`. Do not implement canonical storage migration or donor cutover before approval.
3. **Historical 1,598 count:** current provenance establishes the 1,577-row base ROADMAP and 1,584 rendered unique-task corpus. The separate historical 1,598 source remains unrecovered/UNKNOWN; do not block current work or fabricate parity.
4. **Privacy D3:** historical email scrub/retain decision remains unresolved. Current session policy is UNKNOWN unless explicitly authorized; no new email default should be introduced.
5. **PR #1290:** unresolved repository/PR reference; current repository's PR endpoint returned 404. Correct source identity is required before ancestry work.
6. **Runtime verification:** browser interaction, mobile layout, save/import/export, reload persistence and eight-state cycle remain unverified.
7. **Agent entry points:** `GEMINI.md` and `.github/copilot-instructions.md` still refer to Herald-era instructions while `AGENTS.md` says Herald is superseded.

## 5. Recommended execution order

### Wave 1 — Resolve source and policy conflicts
- Verify the correct repository/PR identity for `vt-2941`.
- Create the C1–C8 Conflict and Reconciliation Register with source, owner, precedence, evidence and disposition.
- Resolve D3 privacy decision and propose correction of `vt-2962` / `vt-2967` wording through Task Authority.
- Reconcile `GEMINI.md` and `.github/copilot-instructions.md` with the current `AGENTS.md` entry point after the required decision.

### Wave 2 — Finish Task Index authority and recovery
- Keep VNext schema/writer/cutover approval-gated.
- Define and certify the receipt-backed Task Authority writer only after approval.
- Specify and test backup/restore, atomicity, import/export, reload and browser persistence.
- Complete eight-state, DEBUG LOG, Save HTML, mobile and responsive runtime verification.

### Wave 3 — Complete continuity and coordination
- Finish Conversation OS checkpoint/task/evidence linkage and handoff template contract.
- Implement supervised agent assignment and consequential-action approval.
- Finish Crown source-backed read models and orphan/task-reference validation.
- Complete operational notification behavior.

### Wave 4 — Complete documentation and stewardship
- Generate the category resource directory from `docs/registry.json`.
- Complete Recovery.md and brain-phase-0 root-file registration/move reconciliation.
- Harvest the historical resource plan losslessly before quarantine.
- Implement the additional Steward warnings and obtain two consecutive session receipts.
- Add the short agent block to handoff defaults.

### Wave 5 — Independent certification
- Run the documented document, handoff, Crown, Convergence, AI governance and release checks on the resulting branch head.
- Complete three agent continuity/conflict simulations.
- Produce a final readiness receipt with runtime/browser evidence and explicit residual blockers.
- Submit Task Authority proposals only where evidence supports a lifecycle transition.

## 6. Source snapshot and provenance

All source files below were fetched from `fix/studio-controls-regression-recovery-2026-10-31` for this reconciliation.

| Source | Blob SHA |
|---|---|
| `docs/recovery/task-index/sovereign-module-tasks.json` | `bcaea986d46f6a685632c56e8a7c4d549c9678db` |
| `docs/recovery/task-index/ViewTube-Task-Index.html` | `150da0efb0ea8d299d2013115744d3efc3da2a1c` |
| `docs/recovery/task-index/PROVENANCE.md` | `da03889f467ae9d56aedfcc58d3d3a6a6f1258f0` |
| `docs/governance/TASK_AUTHORITY.md` | `7f19660277d105728c6618ba21c1bcaa525bd381` |
| `docs/governance/TASK_INDEX_TASK_AUTHORITY_BIND.md` | `5c065fd876caba6b0abee5250f5aa131f3e833a7` |
| `docs/governance/TASK_INDEX_OPERATING_GUIDE.md` | `cefd9e11d28a300b0440f1627b50c3a87648396a` |
| `docs/governance/VIEWTUBE_SOVEREIGN_MASTER_SYSTEM_MASTER_DOCUMENT.md` | `e1063ee9fe5b26e195bdfa7fa089c9bdaf5c5820` |
| `docs/governance/VIEWTUBE_SOVEREIGN_MASTER_SYSTEM_UPDATE_IMPLEMENTATION_PLAN.md` | `b6c105b8af34fcb85d1b6b777f41073e7b82650e` |
| `docs/governance/CONVERSATION_OS.md` | `def90b158d389917c0cb169f7bb49c800929be1f` |
| `docs/governance/CONVERSATION_HANDOFFS.md` | `d70a6dedd1fdb49724a3bc6efd2451aa0be0ffbb` |
| `docs/governance/CROWN.md` | `3994c6294bcc5454b74ce801a8252578ee50544e` |
| `docs/governance/VERIFICATION.md` | `d7c93ac4690ec9e10cfe3ccb6ee6671306fd9c22` |
| `docs/governance/SOVEREIGN_AI_AGENT_PROMPT.md` | `d8f57451b133bb8ac3680a8776984668d0415c9b` |
| `docs/governance/MASTER_SYSTEM_REBUILD_RESOURCE_INDEX.md` | `8dc76e3e7fff992fbb7af61a8b5eb43987c1f0a6` |
| `docs/registry.json` | `cf8822024e53f50d345689e1f7947b9a744a5885` |
| `docs/recovery/task-index/PROVENANCE.md` | `da03889f467ae9d56aedfcc58d3d3a6a6f1258f0` |
| `.github/workflows/governance-steward.yml` | `9fa4c29d0bf57b8a3c0590f128f3c2b07a7307e6` |
| `tasks/conversation-intake/VT-CONV-2026-12-10-TASK-INDEX-RECONCILIATION/review.md` | `18426eb4f5004e65f81f6891b2f56a0da6268d96` |
| `tasks/conversation-intake/VT-CONV-2026-12-08-SOVEREIGN-FINALIZATION/worklog.json` | `35661782ee9be1ead86acf3cf8844523318a0c8b` |
| `tasks/conversation-intake/VT-CONV-2026-12-08-SOVEREIGN-FINALIZATION/worklog.json` | `35661782ee9be1ead86acf3cf8844523318a0c8b` |
| `.viewtube/exchange/missions/VT-MISSION-SOVEREIGN-MASTER-FINALIZATION-2026-12.json` | `e3375d6ee906074071e7b321f55f04c91ce85a44` |
| `.viewtube/exchange/receipts/VT-MISSION-SOVEREIGN-MASTER-FINALIZATION-2026-12__partial-01.json` | `afa1ed08269ef179b6434df238f0440585b792d3` |
| `.viewtube/exchange/decisions/VT-DECISION-TASK-INDEX-VNEXT-CUTOVER-2026-12.json` | `3ba71e97a54596cfcf9605952a3876022cf5b34a` |

## 7. Audit limitations

- This is a source/documentation reconciliation, not a full repository-wide code audit for every task.
- GitHub search is not a complete substitute for branch history, local tests, browser execution or connected runtime evidence.
- The current HTML's embedded defaults and browser-local state are not canonical Task Authority lifecycle records.
- A task classified IMPLEMENTED / DOCUMENTED is not automatically eligible for DONE. Task-specific acceptance, evidence and Task Authority approval still govern.
- No task IDs, task text, HTML status fields, JSON `initialStatus` fields, Task Authority records, production branch, deployment or donor files were changed by this audit.


## 5. Follow-up evidence — 2026-12-11

This follow-up was performed against the updated recovery-branch head `8abc6fb143bff520d4d06d4b1b2a35fabbc69296`. It updates only the evidence assessment in this report; it does not mutate canonical Task Authority lifecycle states or the Task Index HTML/JSON.

### Newly confirmed outcomes

- **VT-2971:** The task's exact requested outcome is registration of Sovereign governance documents in `docs/registry.json` without removing target-only entries. The current registry contains 124 entries and includes the Master, update plan, initial plan, AI agent prompt, Task Index operating guide and Task Index authority bind, as well as the canonical Task Authority, Conversation OS, Handoffs, Crown and Verification authorities. No target-only entry removal was performed in this work.
- **VT-2973:** PR #71 merged on 2026-12-11 as `71946c2b38c50567a47b463abc853e08e9ea2174`. The handoff skill now conditionally includes the existing Sovereign continuation block. The exact-copy comparison and handoff/document-system/document-audit checks passed.

### Merged PR release-gate observations

- **PR #70** (`48714142812`): production build, AI governance, handoff contract, document-system and document-audit checks passed. The focused-contracts job failed at the existing assertion: “editable split-text and side-counter shells must not expose the saturated backing fill.” Subsequent focused checks in that job were skipped.
- **PR #71** (`48714315107`): production build, local smoke, brain quality loop, Gemini governance, calendar contracts and handoff/document checks passed. The following jobs failed:
  - `static-quality`: TypeScript errors across route lazy-loading, composer props, Brain evidence snapshot typing, duplicate StudioVideoOption export, Studio layout builder props, Studio icon-button test variables, Studio value-toggle literal types, AI view exports and a missing testing-library module.
  - `full-suite`: Gemini credit settlement ceiling assertions and a provider usage validation-message assertion.
  - `focused-contracts`: the same split-text/side-counter saturated-fill assertion as PR #70.
  - `source-governance`: confirmed-library layout test failed after the preceding Studio primitive registry, component-grid CSS, confirmed-catalog audit and source-governance checks passed; later checks were skipped.
- The prior Sovereign handoff/review records already documented the same broad five release-gate categories on earlier baseline commits. This is evidence that the failures are not newly introduced by the two documentation-only PRs; it is not proof that every current error message is identical to the earlier baseline. The failing gates remain real repository blockers and need their own owner-scoped remediation.

### Remaining approval and evidence gates

- **VT-2947:** No discrete authoritative C1–C8 snapshot or completed task-specific Conflict and Reconciliation Register was found. Do not reconstruct missing source entries from partial mentions.
- **VT-2948:** No explicit D2 approval record was found in the inspected repository search results. Keep the Herald-era entry-point reconciliation blocked pending recovery of the decision and required approval; do not rewrite host instructions speculatively.
- The Task Index VNext writer/storage/cutover remains gated by `VT-DECISION-TASK-INDEX-VNEXT-CUTOVER-2026-12`.
- The historic 1,598-row donor remains UNKNOWN; the separate PR #1290 reference remains unresolved.



- **VT-2957 follow-up:** PR #82 now carries both the in-browser backup/restore safeguards and the repository-level protected-set recovery procedure in the existing Task Index Operating Guide. The guide and provenance/navigation updates are in PR #82's current head. The separate documentation-only PR #86 was closed without merge to avoid creating a competing runbook. No independent backup or restore drill has been performed; classification remains OPEN.

## 8. Follow-up evidence — 2026-12-11 (continued)

This update records subsequent implementation PRs and their CI evidence. All classifications in §1 and §3 remain evidence assessments against merged canonical sources; open PRs do not change those classifications until merged and verified.

### New implementation PRs

- **PR #77 — generated resource directory:** open. Adds a registry-generated category directory and appends a generated-artifact entry to the registry on its feature branch (125 entries there). It remains unmerged. Its CI run failed in source governance, static quality, focused contracts and full suite. The generated output is not yet part of the canonical recovery branch.
- **PRs #79, #80 and #83 — Studio catalog/split repairs:** these were closed unmerged after their four-file changes were consolidated into **PR #84**. PR #79's CI did confirm **PASS** for “every public export is catalogued or explicitly excluded”; PR #80 and #83 independently exposed the two separate split-shell contract failures. PR #84 now carries all three repairs together so the combined catalog, transparent-field-shell and single-badge-perimeter contracts can be evaluated on one tree.
- **PR #84 — Studio catalog and split-contract integration:** open; CI pending at this update. Adds direct specimens and required-export entries for `StudioLabeledDoubleSideToggle`, `StudioBarToggleTooltip` and `StudioTagEditorBox`; makes split text/side-counter shells transparent; removes duplicate split-badge perimeter declarations.
- **PR #82 — Task Index backup/restore guardrails:** open. Adds backup envelope/version/status-map validation, restore confirmation, FileReader failure handling, repeat-file selection support, delayed Blob URL cleanup, a contract test and an operating runbook. The corrected backup contract test passes all 4 checks in the current handoff/document-system job. Overall CI remains blocked by unrelated static-quality, full-suite, focused-contract, source-governance and public-page-resolver failures; browser/mobile restore verification remains outstanding, so VT-2957 is not complete.
- **PR #77 — resource directory:** remains open. A follow-up CI run is executing after adding the documentation-index link; no final result is claimed.

### CI failure separation

- **Confirmed catalog coverage:** PR #79's exact public-export coverage audit now passes. Other older catalog/layout assertions still fail and are not equivalent to the missing-export defect.
- **Split controls:** the two distinct focused-contract failures are (1) transparent editable split/side-counter shells and (2) duplicate split-badge perimeter ownership. PRs #80 and #83 address those separate rules; both require passing CI before acceptance.
- **Static quality:** broad TypeScript errors remain across application, Brain and Studio modules, including duplicate `StudioVideoOption`, layout-builder prop mismatches, missing Brain exports and test typing/dependency errors. These are not resolved by the documentation PRs.
- **Full suite:** Gemini credit settlement ceiling and provider-usage validation-message assertions remain failing in the observed runs.
- **Task Index backup:** the new contract test's initial expectation mismatch was corrected; the updated run must complete before reporting its result. Real browser/mobile restore behavior still needs a verification receipt.

### Classification and governance boundaries

- **VT-2952 remains PARTIAL:** PR #77 proposes the generated resource directory but is unmerged and its full checks are failing.
- **VT-2957 remains OPEN / implementation in review:** PR #82 adds meaningful safeguards and a runbook, but it is unmerged and browser/mobile restore verification is outstanding.
- **VT-2947, VT-2948, VT-2953, VT-2972 and the VNext cutover remain gated** as described above. No missing C1–C8 source, D2/D3 decision, or historical donor was reconstructed.
- No Task Authority lifecycle state, canonical HTML status, task ID, or production deployment was changed by these follow-up PRs.

