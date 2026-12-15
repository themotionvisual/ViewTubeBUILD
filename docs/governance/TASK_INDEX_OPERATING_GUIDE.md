# Task Index Operating Guide

**Production Date:** 2026-12-08  
**Last Edited:** 2026-12-14  
**Class:** SPECIFICATION  
**Status:** ACTIVE / SHARED SOURCE-CONTROLLED WORKSPACE  
**Concern:** Task Index operation, human/agent collaboration, task-state presentation and Task Authority binding  
**Owner:** Task Authority + Documentation Governance  
**Registry ID:** DOC-GOV-TASK-INDEX-OPERATING-GUIDE  
**Related Authorities:** `docs/governance/TASK_AUTHORITY.md`; `docs/governance/TASK_INDEX_TASK_AUTHORITY_BIND.md`; `docs/governance/CONVERSATION_OS.md`; `docs/governance/VERIFICATION.md`  
**Operator skill:** `.claude/skills/viewtube-task-index-operator/SKILL.md`  
**Operator processes:** `docs/governance/TASK_INDEX_OPERATOR_PROCESSES.md` (consolidate parallel lists; one-time status overview; domain link; log→notes)

## 1. The live Task Index

The operational Task Index is:

`docs/recovery/task-index/ViewTube-Task-Index.html`

It is the shared, source-controlled task workspace and human-facing control surface. It includes the roadmap, stable VT IDs, eight display states, notes, tags, code/resource badges, Quick Wins, Task Review, debug history, session log, hidden continuity reference, and the editable **AI-Efficient Manager Skill**.

The current established corpus contains **1,577 unique tasks across 36 modules**: the recovered VT15 roadmap plus the 35-task Sovereign Master module (`vt-2940`–`vt-2974`). Continue from this corpus. Do not block current work on an unavailable legacy count or alternate source.

Agents and stewards load **viewtube-task-index-operator** for status definitions, note promotion, consolidation of numbered lists into `vt-*`, the one-time code-aligned status overview, and Index↔domain linking. Lifecycle mutations remain owned by Task Authority / **viewtube-task-authority**.

## 2. One shared workspace, many contributors

| Contributor | How to work |
|---|---|
| Human maintainer | Edit task content, notes, tags and badges. Propose lifecycle/status changes through Task Authority; update the HTML projection only after the authorized decision/receipt, then save. |
| AI agent | Read the embedded skill, backend reference, and **viewtube-task-index-operator**; fetch the latest canonical HTML; edit non-lifecycle task content by stable VT ID; prepare lifecycle proposals for Task Authority. Commit the complete file only after validating the change and its authority receipt. |
| Developer | Treat the HTML as the shared task workspace; preserve its schema, task identity, controls, save/import behavior and responsive UI. |
| Automation | Read-only by default: inspect, validate and prepare reviewable proposals. It must not directly mutate canonical lifecycle/status, silently delete tasks, renumber IDs or mark work DONE. |

**Git is the shared persistence and history layer.** Browser localStorage is a per-browser working copy; it is not a shared database and does not synchronize between devices or agents. A human shares browser edits by saving the self-contained HTML and committing it to the canonical path. Agents and developers share updates by committing that same file.

For concurrent work, fetch the latest file before editing and serialize commits or use separate branches/PRs. Reconcile overlapping edits by task ID; preserve unique notes, code, resources and evidence. Never overwrite a newer file with a stale browser export.

## 3. Task Authority and status rules

Task Authority (`docs/governance/TASK_AUTHORITY.md`) governs canonical identity, lifecycle, acceptance, evidence and DONE decisions. The Task Index is the shared operational UI and versioned workspace. Its eight status controls are a display/projection surface; they do not independently authorize lifecycle changes. Record an accepted Task Authority mutation proposal/history receipt before changing the corresponding status projection. Until that receipt-backed writer path is implemented and certified, use READ / RECONCILE / PROPOSE for lifecycle/status fields.

The eight UI states remain:

Not Started · Started · Nearly Finished · Finished · Urgent · Needs Clarification · Deferred · Needs Debugging.

Full agent-facing definitions are in **viewtube-task-index-operator** §2. Mapping is defined in `TASK_INDEX_TASK_AUTHORITY_BIND.md`. UI display states are not interchangeable with Task Authority lifecycle or health flags. Finished/DONE requires observable acceptance criteria, required verification, supporting evidence and no mandatory blocker. A plan, code commit or conversation claim alone is insufficient.

Preserve existing `vt-*` IDs. Search before creating tasks. Do not reuse IDs. Merge tasks only when intended outcome and completion criteria materially overlap; preserve unique information and history. Parallel numbered lists consolidate per `TASK_INDEX_OPERATOR_PROCESSES.md` §A.

## 4. In-file management skill

The complete **ViewTube Task Index — Shared Manager Skill** is embedded in the HTML and is directly accessible through the **Edit AI Skill** control. It covers human editing, agent/developer workflows, evidence rules, concurrency, Git persistence, efficient research, session logging, debugging and validation.

The repository operator skill complements the in-file skill with Sovereign routing, eight-status table, log→notes rules, consolidation, status-overview, and domain-link processes. Keep both readable and current when the operating contract changes.

The visible help panel at the top of the HTML also provides the quick-start instructions.

## 5. Backup, restore and continuity

The HTML workspace provides two distinct persistence actions:

- **Save Changes** writes a self-contained `ViewTube-Task-Index.html` file. This captures the current workspace and its embedded corpus/logic; it does not commit the file to Git automatically.
- **Download Backup** exports a versioned JSON envelope containing the current task statuses, badges/notes, Quick Wins and flags, collapsed-module state, customizations, settings, embedded AI skill, debug log and session-change log.

### Before editing or restoring

1. Fetch the latest canonical HTML from Git before beginning a new editing session. Do not treat an older browser tab or localStorage copy as current.
2. On the browser/device that contains the workspace edits, select **Download Backup** and retain the JSON file outside the browser.
3. Use **Save Changes** when you need a self-contained HTML snapshot. Commit approved shared changes to the canonical repository path through a branch/PR.
4. Keep the JSON backup and the matching canonical HTML commit together as a recovery pair. Record the commit SHA and backup creation date in the handoff.

### Restore

1. Open the trusted canonical HTML version or the last known-good HTML file.
2. Select **Download Backup** first if the current browser workspace contains anything worth preserving.
3. Select **Load Backup**, choose the versioned JSON backup, and confirm the overwrite prompt.
4. The loader checks the backup envelope type, supported version and presence of the task-status map before applying it. It then persists the restored workspace to the current browser's localStorage.
5. Reload the page and verify the task corpus count, several known task IDs/status projections, notes/badges, flags, customizations, settings and embedded skill. Compare the loaded file's date/commit with the recovery record.
6. If the restored state is wrong, stop editing. Reopen the pre-restore HTML/backup pair and repeat with the correct recovery point; do not overwrite the last known-good backup.

### Recovery boundaries and verification

- Browser localStorage is device-local and is not a shared backup or synchronization service.
- Git history is the shared source-controlled recovery layer for the HTML, registry and governance documents. Use the last known-good commit or a reviewable revert; do not rewrite history.
- A JSON backup restores workspace state into the current browser. It does not restore a deleted Git file, repository registry, credentials, external services or another device's localStorage.
- Preserve the original backup unchanged. Work from a copy when inspecting or repairing JSON.
- The repository contract test checks that export fields, wrapper validation, restore error handling and delayed download-URL cleanup remain present. Browser/mobile download and restore behavior still requires a real-browser verification receipt before VT-2957 can be considered complete.

### Independent repository and registry recovery

The in-browser JSON backup above preserves the current browser workspace state. It is not a repository backup. A complete recovery point must pair the JSON workspace export with the exact canonical HTML commit and preserve the supporting registries from that same commit.

**Protected recovery set**
- docs/recovery/task-index/ViewTube-Task-Index.html — self-contained UI and embedded workspace.
- docs/registry.json — documentation registry.
- ideas/registry.json — ideas registry.
- docs/recovery/task-index/sovereign-module-tasks.json — Sovereign task ID/text export and provenance.
- docs/recovery/task-index/PROVENANCE.md — corpus composition, donor lineage and operational limits.
- The versioned Task Index JSON backup downloaded through the UI, kept unchanged beside the commit identifier.

**Backup procedure**

Run from a clean checkout. Set BACKUP_DIR to an approved, access-controlled location outside the repository and outside the working device's failure domain. Do not commit backup archives into the repository.

~~~bash
set -euo pipefail
BRANCH="fix/studio-controls-regression-recovery-2026-10-31"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
BACKUP_DIR="/path/to/approved/encrypted-external-backup/ViewTube/$STAMP"
UI_BACKUP_FILE="/path/to/downloaded/viewtube-task-index-canonical-backup.json"
mkdir -p "$BACKUP_DIR"

git fetch origin "$BRANCH"
git switch "$BRANCH"
git pull --ff-only origin "$BRANCH"
test -z "$(git status --porcelain)"
git rev-parse HEAD | tee "$BACKUP_DIR/commit.txt"

git bundle create "$BACKUP_DIR/viewtube-$STAMP.bundle" --all
git bundle verify "$BACKUP_DIR/viewtube-$STAMP.bundle"

tar -czf "$BACKUP_DIR/task-index-recovery-$STAMP.tar.gz" \
  docs/recovery/task-index/ViewTube-Task-Index.html \
  docs/registry.json \
  ideas/registry.json \
  docs/recovery/task-index/sovereign-module-tasks.json \
  docs/recovery/task-index/PROVENANCE.md

cp "$UI_BACKUP_FILE" "$BACKUP_DIR/task-index-ui-backup.json"

sha256sum "$BACKUP_DIR/viewtube-$STAMP.bundle" \
  "$BACKUP_DIR/task-index-recovery-$STAMP.tar.gz" \
  "$BACKUP_DIR/task-index-ui-backup.json" \
  > "$BACKUP_DIR/SHA256SUMS"
sha256sum -c "$BACKUP_DIR/SHA256SUMS"
tar -tzf "$BACKUP_DIR/task-index-recovery-$STAMP.tar.gz" >/dev/null
~~~

Retain the downloaded UI JSON backup beside this recovery point and record its filename and SHA-256 hash. The Git bundle, protected-file archive and UI JSON backup must all refer to the same reviewed commit/session. Store the backup in encrypted, access-controlled external storage and confirm that an authorized second operator or separate session can read the independent copy. A GitHub remote and a bundle stored on the same device/account are not independent backups.

**Repository recovery**

1. Identify the last known-good commit from the handoff/backup manifest; never guess a SHA.
2. Restore from the independent bundle in an isolated clone or create a new recovery branch from the authorized branch.
3. Inspect the recovered protected files before replacing current copies. Compare their hashes and review all differences.
4. For an approved partial restore, use git restore --source <verified-sha> -- <explicit-paths> on the recovery branch. Do not force-push, rewrite shared history or overwrite newer accepted work without a reviewed comparison.
5. Preserve the matching UI JSON backup and restore it through Load Backup only after opening the trusted HTML version. Keep the pre-restore backup unchanged.
6. Open a reviewable PR for shared repository restoration; do not replace the shared branch in place.

**Recovery validation**

~~~bash
npm ci
npm run audit:documents
npm run test:document-system
npm run test:convergence-governance
git diff --check
~~~

Then verify the Task Index corpus count and unique IDs against provenance; parse and validate both registries; confirm every registered path resolves; and exercise HTML load, Save Changes, Download Backup, Load Backup, reload, import/export and desktop/mobile layouts in a disposable browser profile. A passing static check does not certify browser behavior or restore correctness.

**Continuity receipt**

Record repository/branch, last accepted commit SHA, recovery-point SHA, backup manifest identifier, protected file hashes, UI backup hash, open PRs, approval gates, commands/results, deviations, operator and next action in the existing Conversation OS handoff/journal. Do not create a second continuity ledger or include credentials/private account data.

**Acceptance boundary:** this procedure and the PR #82 backup contract test are foundations only. The independent backup must actually be created and a non-destructive restore drill must pass before VT-2957 can be called complete. Browser/mobile verification and a recovery receipt remain required. Do not mutate Task Authority lifecycle state or perform the separately approval-gated VNext writer/storage cutover during recovery.

## 6. Standard update procedure

1. Read the in-file skill, hidden `AI_BACKEND_REFERENCE`, and repository operator skill.
2. Fetch the latest canonical HTML from the default branch.
3. Locate the exact task by stable ID; inspect its notes, badges, debug history and related evidence.
4. Make a focused task or module content update. Search for duplicates before proposing a task.
5. For identity/lifecycle/status changes, submit a Task Authority proposal with rationale, acceptance criteria, evidence and source refs; do not change the HTML status field before the proposal is accepted and receipted.
6. Record meaningful rationale, acceptance criteria, evidence pointers and debug outcomes (operator skill §3).
7. Validate unique IDs, module integrity, eight-state display mapping, search/filter, task editing, notes/badges, skill editing, import/export and self-contained save.
8. Save/commit the complete HTML to `docs/recovery/task-index/ViewTube-Task-Index.html` only for approved content/projection changes.
9. Record the commit, affected IDs, Task Authority receipt, tests and remaining work in the relevant work log/handoff.

## 7. Scope and maintenance

Keep the existing Task Index interface and task corpus as the baseline. Improve it incrementally; do not redesign or rebuild it merely to satisfy legacy document differences. Keep Task Authority, Conversation OS and Crown as supporting governance/coordination authorities without creating another task ledger.

**Shared rule:** one HTML task workspace, stable task IDs, Task Authority evidence rules, many human and non-human contributors, and Git history for every shared change.
