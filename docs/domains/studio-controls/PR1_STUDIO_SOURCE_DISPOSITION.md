# PR #1 Studio Controls Source Disposition — Initial Path Triage

**Production Date:** 2026-12-09  
**Last Edited:** 2026-12-09  
**Class:** SOURCE_INVENTORY / DISPOSITION  
**Status:** INITIAL PATH TRIAGE — full branch/commit provenance and implementation verification remain open  
**Owner:** Studio Controls  
**Parent authority:** `docs/domains/STUDIO_CONTROLS.md`  
**Source PR:** [#1 — Consolidate beta launch and Studio Controls work](https://github.com/ViewtubeConor/viewtube/pull/1)  
**Source head:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Source head SHA observed:** `138775345e08a55df95f765dfa7c7a9de130fd7a`

## Purpose and limits

This document records the Studio/Controls/Toolbox-related paths in PR #1 so the very large PR can be reconciled by source family rather than treated as one indivisible change.

The GitHub changed-filename inventory returned 1,677 paths. A case-insensitive path-name filter for `studio`, `control`, or `toolbox` matched **461 paths**. This is a lexical triage count, not 461 unique features or 461 files that should be imported. Some paths belong to other domains or are supporting artifacts; some changes may already exist in the base.

## Source-family distribution

| Path family | Count | Initial owner / disposition |
|---|---:|---|
| `src/studio-ui/**` | 71 | Studio Controls — canonical tokens, primitives, exports, certification; compare with current base before any port. |
| `src/components/**` | 65 | Route by component ownership; Studio Hub catalog/specimens and control consumers to Studio Controls, other product workflows to their domain owners. |
| `src/styles/**` | 51 | Studio Controls only for control-owned styles; toolbox shell and dashboard styles remain with their existing owners. |
| `docs/ui/**` | 40 | Studio normative docs and audits; reconcile authority and stale snapshots, do not create parallel specifications. |
| `docs/plugins/**` | 36 | Skills/plugin snapshot; align with canonical skills and domain authority, avoid duplicate sources. |
| `scripts/audit/**` | 31 | Test/audit tooling; retain useful checks, compare assertions with current contracts and baseline failures. |
| Root-level files | 28 | Individually inspect; includes possible legacy copies and root-level parity/audit artifacts. |
| `docs/plans/**` | 22 | Reconcile into existing plans and task authority; classify historical/superseded records. |
| `src/views/**` | 16 | Route by owning product surface; verify real consumer behavior. |
| `docs/studio/**` | 12 | Catalog/specimen support; production source remains canonical. |
| `src/features/**` | 12 | Route by feature owner; do not assume Studio owns adjacent feature code. |
| `tasks/conversation-intake/**` | 12 | Preserve handoffs/reviews/worklogs under Conversation OS; canonical task state remains Task Authority. |
| `docs/architecture/**` | 7 | Shared application architecture; modify only where Studio ownership contracts require it. |
| `docs/product/**` | 6 | Product/workflow specifications; route to existing product owners. |
| `tasks/p1-canonical-system-integration/**` | 5 | Existing P1 integration workstream; preserve task and plan lineage. |
| Other matching paths | 42 | Inspect individually; includes skills, workflows, patches, migration scripts, archives, tests, and support artifacts. |

### Extension distribution (all 461 lexical matches)

| Extension | Count |
|---|---:|
| Markdown | 151 |
| TSX | 118 |
| CSS | 64 |
| TypeScript | 50 |
| MJS | 44 |
| JSON | 12 |
| Patch | 12 |
| HTML | 7 |
| YAML | 1 |
| JS | 1 |
| JSX | 1 |

## Canonical ownership anchors

Use these existing authorities and source paths. Do not create another control system or a second component library.

| Concern | Current canonical anchor |
|---|---|
| Domain authority | `docs/domains/STUDIO_CONTROLS.md` |
| Token source | `src/studio-ui/tokens.ts` |
| Public exports | `src/studio-ui/index.ts` |
| Production primitives | `src/studio-ui/primitives/**` |
| Generated token CSS | `src/styles/studio-control-vars.generated.css` (generated; do not hand-edit) |
| Control-owned CSS | `src/styles/studio-control-*.css` and family stylesheets as documented by the hierarchy |
| Confirmed production catalog | `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx` |
| Defaults/exceptions | `docs/ui/STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md` |
| Values/token/style precedence | `docs/ui/STUDIO_VALUES_TOKENS_STYLES_SETTINGS_HIERARCHY.md` |
| Component family workbook | `docs/ui/STUDIO_HUB_COMPONENT_LIBRARY_SOURCE_OF_TRUTH.md` |
| Authoring/work receipts | `docs/ui/studio-work/README.md`, `AGENT_PROMPT.md`, `receipts/**` |
| Canonical steward skill | `.claude/skills/viewtube-studio-design/SKILL.md` |

The existing Studio Controls work system explicitly states it is subordinate to global ViewTube authorities and that its workbook IDs are not canonical Task Index IDs. Preserve that boundary.

## Required disposition procedure

For each source path or coherent feature family:

1. Resolve its exact source commit(s), PR #1 patch, and current base version.
2. Compare source and current implementations; identify whether the change is already integrated.
3. Inspect callers, imports, generated artifacts, tests, CSS cascade ownership, and visual behavior.
4. Classify as `INTEGRATED`, `READY_FOR_SELECTIVE_INTEGRATION`, `REWORK`, `SUPERSEDED`, `HISTORICAL`, `BLOCKED`, or `OWNER_DECISION`.
5. Preserve unique behavior and provenance before changing or archiving anything.
6. Require focused tests and browser evidence for user-visible changes.
7. Update the existing Studio work receipt and route canonical task lifecycle changes through Task Authority.

## Important existing guardrails discovered

- `docs/ui/studio-work/README.md` defines a single subordinate Studio work system; do not add a second ledger or design authority.
- `tasks/p1-canonical-system-integration/workstreams/studio-controls/README.md` already directs selective harvest of divergent donor PRs #935/#988/#992 and rejects wholesale stale donor merges.
- The Studio audit checklist is explicitly **NOT RUN** as a complete visual/runtime audit.
- The Studio test plan is **PLANNED**; its listed test commands are leads, not evidence that tests have passed.
- The current token source is `src/studio-ui/tokens.ts`, and the emitter is `scripts/emit-studio-control-vars.mjs`; older source maps may contain stale token paths.
- PR #4 imports no Studio runtime code; its role is domain registration and governance. Any runtime harvest must be a separate bounded implementation change.

## Next bounded work

1. Refresh candidate branch and donor PR metadata; avoid treating all 563 historical search candidates as Studio Controls branches.
2. Select the highest-signal branch families in the existing `BRANCH_PRESERVATION_MATRIX.md` and inspect complete commit/path diffs.
3. Compare PR #1's 71 `src/studio-ui/**` and 65 `src/components/**` matches with the latest integration base.
4. Reconcile the 51 style matches with token emitter output and CSS ownership; prove no-loss before removing overrides.
5. Retain and validate audit tests; distinguish stale assertions from actual product regressions.
6. Update existing plans/receipts and Task Authority records rather than creating another ledger.
7. Open separate, reviewable implementation PRs only for verified unique changes.

## Explicit non-claims

- 461 is a path-filter count, not a feature count or a list of required imports.
- This report does not certify Studio Controls runtime or visual behavior.
- It does not assert that all PR #1 changes are unique or unmerged.
- It does not authorize a wholesale merge of PR #1 or a production change.
- It does not create a cross-domain integration system.
