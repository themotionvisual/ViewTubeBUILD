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


## 8. Studio Control System — domain task section

**Domain authority:** `docs/domains/STUDIO_CONTROLS.md`  
**Machine-readable Studio work ledger:** `docs/ui/studio-work/tasks.json`  
**Operating protocol and receipts:** `docs/ui/studio-work/README.md`, `docs/ui/studio-work/AGENT_PROMPT.md`, and `docs/ui/studio-work/receipts/`  
**Canonical source map:** `docs/ui/STUDIO_HUB_COMPONENT_LIBRARY_SOURCE_OF_TRUTH.md`, `docs/ui/STUDIO_CONTROLS_AUTHORING_GUIDE.md`, `docs/ui/STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md`  
**Consolidated outstanding-work crosswalk:** `docs/domains/studio-controls/STUDIO_CONTROLS_OUTSTANDING_WORK_REGISTER_2026-12-11.md`

### 8.1 Scope and authority

The Studio Control System covers reusable Studio primitives and compositions; public APIs and exports; variants, sizes and interaction states; tokens and control-owned CSS; the Confirmed Primitive Library (CPL); Direct Representatives and family modules; Layout Builder; the standalone component library; tests, audits, receipts, skills and Studio-specific documentation.

This section is a navigation and human-readable task inventory only. It does not create a second task ledger, design authority, or lifecycle system.

- `docs/ui/studio-work/tasks.json` remains the machine-readable source for Studio workbook task IDs, statuses, receipts and commit references.
- The canonical Task Index uses `vt-*` IDs. Workbook IDs `STUDIO-01` onward are local Studio work IDs and must never be presented as canonical Task Index IDs.
- Task Authority remains the only authority for canonical task creation, identity, lifecycle, acceptance and DONE decisions. Search for duplicates and obtain an accepted Task Authority receipt before adding or changing canonical `vt-*` tasks.
- The Studio Domain Authority and the user's latest explicit instruction outrank this guide. The Studio work system is subordinate and may record implementation status/evidence, but it cannot invent or override design rules.
- The 50-design audit and 100-design register are improvement backlogs and source maps, not 50 or 100 automatic new primitives. Consolidate overlapping requests into the owning task or domain; retain unique acceptance criteria and provenance.
- Never infer completion from a commit, static source match, catalog marker, or design-register entry alone. Follow the evidence gate in §8.6.

### 8.2 Current Studio workbook inventory

Snapshot read from `docs/ui/studio-work/tasks.json` on 2026-12-14. The workbook contains **57 tasks**: **33 done, 8 in-progress, 11 needs-verification, 3 blocked and 2 open**. These are workbook states, not canonical Task Authority lifecycle values. Refresh the JSON before making a later status claim.

| Studio task ID | Workbook status | Task |
|---|---|---|
| STUDIO-01 | done | Re-audit all Studio Controls TSX/CSS/primitive/component/frontend code and record current source/API behavior |
| STUDIO-02 | in-progress | Consolidate duplicate, contradictory, outdated and low-value Studio Controls docs, skills, plans, reports and handoffs with a no-loss receipt |
| STUDIO-03 | done | Agent-safe checklist + commit-code log: each entry carries branch/commit, files, tests, evidence, next action |
| STUDIO-04 | done | One workflow/handoff/report/bug-analysis/task-planning spine; domain logs stay projections |
| STUDIO-05 | done | Keep docs/studio/component-library/ as standalone HTML evidence area |
| STUDIO-06 | done | Define code-change ideas and system/workflow ideas separately, macro and micro |
| STUDIO-07 | done | Why Confirmed Primitive Library representatives differ from individual modules; correct the narrowest owner |
| STUDIO-08 | done | Organize unclassified/unsorted module specimens by family, type, variant, support tier |
| STUDIO-09 | in-progress | Add every confirmed design (incl. side/arrow toggle buttons) to Layout Builder options |
| STUDIO-10 | done | Stop icon shift while collapsing modules |
| STUDIO-11 | done | Missing border under multi-collapsing module icons / double border / group border |
| STUDIO-12 | needs-verification | Fix the 'Rvs-' inner-section text/label leak in collapsed body states |
| STUDIO-13 | done | TextArea/TextBox focus background and color behavior |
| STUDIO-14 | done | Controlled beta button hover/pressed drop-shadow and transition test without changing canonical defaults |
| STUDIO-15 | done | Fix floating-label animation stutter |
| STUDIO-16 | in-progress | Render dropdown menus above all shell and page stacking contexts |
| STUDIO-17 | done | 16:9 video dropdown primitive |
| STUDIO-18 | done | Audit size brackets; migrate Mini text/icon/floating-label values to 17.5px |
| STUDIO-19 | done | Pre-work and post-work receipts for every implementation pass |
| STUDIO-20 | in-progress | Standing gate: source, focused test, build, desktop/mobile, state and screenshot verification |
| STUDIO-21 | needs-verification | Build new designs from building blocks (closeable tag editor, text inputs, square icon button) |
| STUDIO-22 | in-progress | Remove redundant, contradicting, duplicate, flimsy or unnecessary override code; prefer removing over adding |
| STUDIO-23 | done | Resource Library rows: unstroked colored category, two spectrum badges, selected state, spectrum-ordered pairs |
| STUDIO-24 | done | Floating label box: 150% size, flush bottom, square bottom corners, 0 letter-spacing, slower rise |
| STUDIO-25 | in-progress | Selected-row styling without a double outline (lift + black rail) |
| STUDIO-26 | done | Screenshot confirmation: before/after screenshots analyzed and recorded for every user-visible change |
| STUDIO-27 | done | Pre-work log saved before work so usage-limit cutoffs are recoverable |
| STUDIO-28 | needs-verification | Shared focus contract: black text + secondary outline from one CSS import for arrow/side/double-side toggles, StudioCounter, side/left/word counters |
| STUDIO-29 | needs-verification | Bar toggle + double-split slider + left-word slider import secondary outline stroke from the same shared focus source |
| STUDIO-30 | needs-verification | Unified Data Visual module composition (Design A default; B/C documented alternates) for analytics charts |
| STUDIO-31 | done | Add Data Visual module representatives to Confirmed Primitive Library (production imports, not impost-only HTML) |
| STUDIO-32 | in-progress | Floating label rise: no overshoot on rise/reverse, flush settle with no black gap |
| STUDIO-33 | blocked | Sliding-accordion top navigation primitive: logo fixed left, account dropdown + 'green lines' icon button (opens large vertical nav) fixed right, connected ~2:1 nav map underneath showing all buttons and highlighting the selected one |
| STUDIO-34 | done | Mouse-hover design variant of the accordion nav: section opens on icon hover; text/icon turns black when selected; small smooth pop/size-growth on hover and click |
| STUDIO-35 | blocked | Four size classes (mobile, tablet, screen, big-screen) with defaults, settings and options to change; mobile has no scroll bar |
| STUDIO-36 | blocked | Wire the new nav into the production top bar (AdaptiveNavigationShell) after the primitive is verified |
| STUDIO-37 | needs-verification | Add production primitives missing from the CPL (overlays, VideoStandIn) and fix open-menu row geometry per size tier |
| STUDIO-38 | needs-verification | Toggles in focus mode: drop light 85%-white fill, import counter-identical shared focus |
| STUDIO-39 | done | Remove Accent Rail Module and Icon Title Module (Studio, widget library, catalogs, docs) |
| STUDIO-40 | needs-verification | Fix square icon button group black strip, checklist colour pair, icon+title split-left square |
| STUDIO-41 | done | Remove StudioInlineStepper, StudioSplitStepper, StudioVideoModule, StudioVideoSelector everywhere |
| STUDIO-42 | done | CPL Representatives section contains every required design |
| STUDIO-43 | open | Reconcile the legacy Confirmed Primitive Library assertion suite (StudioHubConfirmedPrimitiveCatalog.test.tsx) with the current family taxonomy and markup |
| STUDIO-44 | open | Reconcile cross-domain catalog/library tests (StudioHubComponentLibraryMobileRegression, SubToolboxDesignGovernance) that assert Toolbox, SubToolbox and Script Architect markup |
| STUDIO-45 | done | Split-right / double-split icon rail overhang; rename the panel accordion to the panel module and give every module body one shared styling source |
| STUDIO-46 | done | Remove the right inset so input text runs to the field edge and restore the wide block caret |
| STUDIO-47 | done | Spectrum tag border from 50% text + 50% fill, 16px default and 20px size |
| STUDIO-48 | done | Source square icon button icon sizing from the split icon section sheet |
| STUDIO-49 | done | Set all Studio text tracking to zero |
| STUDIO-50 | done | Import the double-split word counter chevron design into the Studio counter |
| STUDIO-51 | done | Derive the secondary outline from size and stroke width instead of the focus value |
| STUDIO-52 | done | Align the closeable badge to the size system; the 20px pill is compact |
| STUDIO-53 | done | Reflect the 2026-12-09 design changes in the Confirmed Primitive Library modules and representatives |
| STUDIO-54 | needs-verification | Fix the eleven-item Studio Controls punch list and record the un-catalogued design audit |
| STUDIO-55 | in-progress | Complete the comprehensive Studio Controls system audit and reconcile findings with domain governance |
| STUDIO-56 | needs-verification | Match intermodule and two-line module geometry and typography to the size bracket defaults and the tone icon title module |
| STUDIO-57 | needs-verification | Rebuild standalone library.html from the real catalog (aligns with removals and Representatives) |

### 8.3 Primitive, variant and composition coverage — 25 work items

Use this checklist as a design-coverage index. These are work items/coverage targets, not 25 newly authorized public exports. Map each item to an existing `STUDIO-*` task where the acceptance criteria overlap; otherwise submit a duplicate-checked Task Authority proposal and add a workbook row through the Studio work protocol. Do not assign canonical IDs in this guide.

1. **Binary switch family:** round and rectangular switch forms; solid, color-swap, black and white skins; preserve the distinction between switch and choice semantics.
2. **Split-left badge:** canonical shell, icon/text content, selected and unselected states, supported sizes.
3. **Split-right badge:** matching shell and right-rail geometry without duplicating the split-left implementation.
4. **Double-split badge:** two rails/dividers, balanced cells and correct edge geometry.
5. **Split-left toggle/button variants:** register supported forms as variants of the owning family.
6. **Split-right toggle/button variants:** mirror the correct rail ownership and interaction contract.
7. **Double-side toggle:** preserve the distinct left/right value or action semantics and focus behavior.
8. **Bar toggle and tooltip:** document tooltip ownership, trigger/placement behavior and its relationship to the bar-toggle primitive.
9. **Tag Editor Box:** canonical container, editable tags, close affordance, text entry and state handling.
10. **Tag Input Editor composition:** compose existing tag, text-input and square-icon-button building blocks; do not fork their behavior.
11. **Two-Line InterModule:** align headline/subtitle geometry and typography with the canonical size bracket and icon-title scale.
12. **Number Input:** define numeric semantics, bounds, step, keyboard and accessible labeling separately from text input.
13. **Brain Status Indicator:** establish the correct semantic ownership and visual state contract.
14. **Brain Status Badge:** document the LED/badge anatomy and size behavior; avoid creating a duplicate of an existing status primitive.
15. **Calendar Media Rail:** classify as a calendar-family variant or document an explicit omission.
16. **Calendar Thumbnail Event Chip:** verify its distinct anatomy and add the correct calendar-family specimen.
17. **Checkbox:** preserve check-state semantics and keyboard interaction.
18. **X Checkbox:** preserve its distinct negative/clear state; do not collapse it into Radio or Switch.
19. **Radio:** preserve single-choice semantics and controlled selection behavior.
20. **Component Grid family:** maintain Grid, Cell and Row as one structural family with explicit spans and responsive rules.
21. **Layout Builder:** expose every confirmed supported production design, size and variant; do not expose retired or unsupported exports.
22. **Counter family:** reconcile numeric, left-word, side and double-split layouts while preserving semantically distinct compositions.
23. **Button family:** reconcile standard, split-left, split-right, double-split, two-line, square-icon, circle-icon and play/pause designs under canonical ownership.
24. **Split text-input family:** cover left/right/double layouts, clear action, search action, keyboard behavior and size tiers.
25. **Split Badge Choice Group:** implement the Vault media-category choice design as a reusable composition, not a replacement for unrelated generic choice controls (see §8.5).

### 8.4 Confirmed Primitive Library — 25 Direct Representatives and module work items

The Direct Representatives section is the production-export provenance surface; family modules are the detailed variant/state/size galleries. Do not equate a marker count with visual parity or require one family module per export where a combined family is intentional.

1. Keep the CPL accessible as the primary confirmed-primitive toolbox on the Development page.
2. Preserve the Direct Representatives section as the concise, standard-size production-import inventory.
3. Preserve the Direct Primitive/family sections as the detailed specimen and variant galleries.
4. Reconcile the public `src/studio-ui/index.ts` export list against direct representatives and explicit non-specimen exclusions.
5. Reconcile the taxonomy inventory against the actual rendered family modules; remove stale, duplicate and orphaned entries only with provenance.
6. Maintain a missing-design and variant-gap register with confidence and evidence, not title-only guesses.
7. Decide and encode when a combined family counts as coverage versus when a dedicated module is required.
8. Add or disposition dedicated coverage for Number Input, Two-Line InterModule and Brain Status Indicator.
9. Verify Brain Status Badge's canonical family placement and rendered representative.
10. Add the eight switch variants (round/rectangular × four skins) to the correct Binary Controls family.
11. Add Calendar Media Rail and Thumbnail Event Chip coverage to the calendar family.
12. Render Checkbox and X Checkbox as their own production exports where the contract requires it; preserve Radio as a distinct choice primitive.
13. Register Component Grid, Cell and Row under one structural taxonomy family.
14. Ensure Layout Builder options are sourced from confirmed, supported production designs and include approved variants.
15. Restore and verify the required representative/module styling without allowing catalog CSS to rewrite production primitive geometry.
16. Classify catalog entries by kind: `primitive`, `composition` or `tool`; keep the taxonomy and UI presentation consistent.
17. Place the Tools family in the requested taxonomy order (family 17) without reordering unrelated families accidentally.
18. Consolidate the binary controls into one **Binary Controls** group within Controls; target the documented 20 specimens across the four skins and two switch shapes plus checkbox/radio controls.
19. Use import-first shared specimen definitions so Direct Representatives and family modules render the same production component props/state.
20. Add parity tests for production imports, representative/module reuse, semantic variants and size-tier coverage.
21. Add the Bar Toggle Tooltip to the correct direct representative and module location once its ownership and behavior are confirmed.
22. Add the Tag Editor Box to the correct representative/module location and document its building-block dependencies.
23. Keep the confirmed catalog, generated standalone library and source taxonomy synchronized; generate the standalone library from the real catalog.
24. Remove retired components and stale recipes from the public API, catalog, taxonomy, styles, tests and documentation; do not reintroduce retired stepper/video/chat designs.
25. Verify all CPL changes in the actual Development-page context, including desktop/mobile rendering, dropdown/menu stacking, clipping, interaction and accessibility.

### 8.5 New design intake and recent corrections to reconcile

### 8.5.1 Source references added — 2026-12-15

Two creator-supplied Studio Controls HTML references were reviewed for intake:

- `docs/domains/studio-controls/references/video-selector-dropdown-variants.html` — exact source artifact added. It contains eight video-selector dropdown designs for a 50-video catalog, with explicit CONFIRMED-PARTS / EXTENDED / PROVISIONAL classifications. Treat specimen-only `sv-*` CSS as reference material, not production CSS.
- `docs/domains/studio-controls/references/STUDIO_PRIMITIVE_LIBRARY_REFERENCE_INTAKE.md` — intake record for the supplied “Studio Primitive Library” source. The original is 2.5 MB / 57,775 lines and is retained as the user-provided source attachment; its complete raw HTML could not be transferred by the available repository file-write interface in this pass. Do not treat the intake record as a substitute for the original library.

Use these references when reconciling dropdown variants, component-grid conventions, size tiers, binary controls and Direct Representatives. Before promoting any specimen, compare it with the production primitive, current CPL taxonomy, the 57-task workbook, the 50-design plan and the 100-design donor. Preserve each specimen's stated maturity classification. Do not mark a design confirmed merely because it appears in a reference.

The references are design inputs, not new canonical task records. Search and reconcile existing task identities first. Add genuinely new work as a Task Authority candidate and allocate a permanent `vt-*` identity only after the required Task Authority acceptance/receipt. No lifecycle or status projection is changed by this intake.


These requests are recorded here so they are not lost between conversations and the workbook. They do not change workbook or canonical Task Index status. Before implementation, search the 57-task ledger, current source, 50-design plan and 100-design donor for overlap; then either extend the existing task or add a properly receipted task.

**StudioSplitBadgeChoiceGroup — Vault media-category selector**

- Replace the Vault top-subtoolbox segmented choice for All / Video / Image / Audio / Docs with a split-left-badge composition that behaves like the square icon button group.
- Each option has its own icon and text region. Selected option: black text and black icon. Unselected option: 50%-white text and 50%-white icon, with the documented split badge treatment and palette ownership.
- Allow the options to wrap into rows at constrained widths. Preserve global defaults and responsive behavior.
- Reuse canonical badge/button/icon primitives; do not create a parallel segmented-control engine.

**Binary Controls consolidation plan**

- Use the taxonomy kinds `primitive | composition | tool`; move the Tools family to order 17.
- One **Binary Controls** family in Controls, with round/rectangular switches, check and X checkboxes, and one radio control.
- Four switch skins: solid, color-swap, black and white. Target 20 specimens, with the family registry defining the actual specimen matrix and provenance.
- Reconcile older switch/choice specimen rows and commits into the canonical family; remove duplicate or obsolete gallery implementations only after import, consumer and test reconciliation.

**Recent implementation/verification follow-ups**

- Dropdown menus in Studio dropdowns and Component Grid must render above surrounding text, modules and page content; verify actual stacking contexts, clipping and portal/overlay behavior, not just a larger local z-index.
- Increase the double-split horizontal chevrons by approximately 30%; match their visual weight to the Word Counter / Studio Counter chevrons.
- Verify split-rail icon section colors and restore missing vertical/horizontal dividers where required.
- Reconcile the requested panel-module interior body/text-box styling rollback against the current canonical owner; do not reintroduce a removed style without checking the latest explicit design decision.
- Add/verify the counter-left plus double-side-toggle-right composition using the canonical counter and toggle primitives.
- Finish the requested checklist composition: title/subtitle inputs, task rows with X checkboxes, 20px spectrum tags, add-task controls and completion bar; preserve the specified task-text sizing and do not silently change subtitle typography.
- Finish the video-catalog double-split search input with a left clear action and right search action.
- Verify the square icon button group and its black dividers, the tag-editor container, and the Bar Toggle Tooltip placement/behavior.
- Maintain the removal boundary from PR #112: do not reintroduce `MetadataEditorRecipe`, `SearchResultsRecipe`, `StudioChatComposerDock`, `StudioResponseMetaRow`, `StudioChatResponseShell` or `StudioActionButton`; prominent actions use canonical `StudioButton`.

### 8.6 Execution, evidence and closeout gates

1. **Intake:** capture the user request verbatim in a pre-work receipt; search the workbook and canonical Task Index for duplicates; identify whether it is a primitive, variant, composition, tool, catalog-only specimen, or cross-domain request.
2. **Authority:** confirm the owning domain and exact canonical source. User instructions for the exact concern outrank older subordinate documents. Resolve contradictions explicitly; do not infer authority from a stale branch or screenshot.
3. **Design/API:** define semantics, props, supported variants/tiers, accessibility, keyboard behavior, focus/selected/disabled states, reduced motion and responsive behavior before implementation.
4. **Ownership:** use the narrowest production primitive, token or CSS owner. Do not duplicate primitives in Toolbox/SubToolbox or let catalog-only CSS redefine production geometry.
5. **CPL:** update the taxonomy, Direct Representatives, family specimens, Layout Builder and generated standalone library together where in scope. Use production imports and one canonical specimen definition wherever parity is required.
6. **Verification:** run focused tests, Studio governance/audit tests, typecheck and production build. Compare against the current branch baseline; report pre-existing failures without waiving new failures.
7. **Rendered evidence:** open and analyze before/after screenshots at relevant desktop and mobile sizes; test default, hover, focus, selected, disabled, open-menu, keyboard and reduced-motion states as applicable. Record browser-specific limitations (including native block-caret support) accurately.
8. **Receipt/status:** record branch, base/head commit, paths, tests, build, screenshots, observed results, blockers and next action. Update `tasks.json` only with the required evidence; update canonical `vt-*` status only after an accepted Task Authority receipt.
9. **Reconciliation:** keep the 50-design audit, 100-design donor, 57-task workbook and this section cross-linked. Consolidate overlap by task identity; preserve unique requirements and donor provenance. Never merge a heavily diverged donor branch wholesale just to import its backlog.

**Status snapshot limitation:** the 57-row table above is a dated mirror for discoverability. The JSON workbook is authoritative; refresh it before every task-state decision. The 25+25 coverage lists and §8.5 intake are planning indexes, not additional status-bearing ledgers.

