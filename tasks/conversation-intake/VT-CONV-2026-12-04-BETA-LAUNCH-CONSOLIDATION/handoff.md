# Handoff: Beta Launch Plan Consolidation

## Goal

Consolidate the pasted ViewTube beta plan into existing launch, release, account and blocker authority without treating static estimates or provider claims as verified facts.

## Current state

- Branch: `fix/studio-controls-regression-recovery-2026-10-31`
- HEAD: `c7d0d44c5ac71653f27d1e827acad3ef5843ce89`
- Origin/main: `524fbcefd37f34b102d4d19e7cb57f73cfb4aa6`
- Worktree was clean before the consolidation pass.

## Read first

- [Beta launch plan](/workspaces/Viewtube/docs/plans/VIEWTUBE_BETA_LAUNCH_PLAN.md)
- [Release runbook](/workspaces/Viewtube/governance/release-2026-08-22/RELEASE_RUNBOOK.md)
- [Top 25 priorities](/workspaces/Viewtube/tasks/VIEWTUBEX_Top_25_Priorities.md)
- [Consolidation manifest](/workspaces/Viewtube/docs/plans/CONSOL-BETA-LAUNCH.json)

## Completed

- Preserved the pasted 495-line donor byte-for-byte in the removed archive.
- Created one surviving active beta launch plan.
- Recorded Existing Work Checked and a beta plan-family ID.
- Added provider references and verification gates.
- Downgraded historical readiness percentages and model/price claims to NEEDS_REVIEW.

## Planned / unfinished

- [ ] Run the exact candidate SHA baseline: install, build, typecheck, focused tests and lint.
- [ ] Reconcile branch/PR and establish one integration candidate.
- [ ] Certify OAuth scopes and live account callback.
- [ ] Certify server-authoritative AI and billing before enabling hosted AI.
- [ ] Exercise and screenshot the invite-beta demo journey.
- [ ] Submit/resolve canonical Task Authority candidates for accepted work.

## Exact next action

Run the baseline on the exact candidate SHA and replace the document's NEEDS_REVIEW findings with measured evidence.
