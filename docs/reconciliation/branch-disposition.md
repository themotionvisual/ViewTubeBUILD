# Branch disposition register

Snapshot: 2026-12-25 UTC. No open PR is to be merged solely because it appears in this register.

## Open PRs in Viewtube

| PR | Head | Base | Current disposition |
|---|---|---|---|
| #347 | `feat/studio-hub-component-import-inventory-complete` | `integration/recovery-main-reconcile` | Draft staging of #346. GitHub reports not mergeable; 56 commits / 25 files. Do not merge wholesale. Isolate only the discovery tooling after reviewing conflicts and provenance. |
| #346 | `feat/studio-hub-component-import-inventory-complete` | `main` | Original discovery-only import inventory PR. Draft port exists as #347; verify source tooling and test output before selecting files. |
| #268 | `feat/beta-button-spring-interaction-explorer-2026-12-21` | `main` | Interaction lab only; PR states automated tests and browser visual certification have not run. Hold pending Studio Controls geometry/easing review and tests. |
| #257 | `ViewtubeConor-patch-1` | recovery | Do not merge wholesale; selectively port Vault specimens. PR #264 already records a merged CPL specimen port. |
| #252 | `docs/fixed-label-cpl-promotion-2026-12-20` | recovery | Docs-only design decision. GitHub reports not mergeable; reconcile selected treatments with current CPL docs rather than merging stale branch. |
| #185 | `fix/eight-creator-updates-ci-reconciliation` | recovery | GitHub reports not mergeable. PR itself documents remaining TypeScript, Studio contract, registry and full-suite failures; no merge until revalidated. |
| #158 | `docs/brain-b5-merge-reconciliation-2026-12-16` | recovery | GitHub reports not mergeable. Contains historical Brain acceptance notes; compare against current recovery before selectively updating docs or tests. |

## Closed / superseded work checked

- PR #244 is closed and unmerged; its own description says PR #245 superseded it.
- PR #245 is confirmed merged at `66b2d0072a74413a8a3f84626060105448d64673`; do not re-port #244's Stage 2 changes.

## Rules

- Closed PRs without a merge timestamp are not presumed merged; inspect the closure reason and branch diff.
- For merged PRs, confirm the merge commit is an ancestor of the selected integration baseline before marking the work present.
- Respect the user's prior exclusions and do not re-merge already merged work.
- Never merge a historical branch wholesale when its base is stale or when it may revert newer work.
- Do not resolve uncertain conflicts by guessing. Record the conflict and request a decision.
- Never read, copy, modify, or commit any `.env*` file.

## Pending classification

All remaining branches (1,722 refs / 1,695 distinct heads) still require ancestry and PR association classification. The open PRs listed above are only the current open set, not a substitute for the full historical PR audit.
