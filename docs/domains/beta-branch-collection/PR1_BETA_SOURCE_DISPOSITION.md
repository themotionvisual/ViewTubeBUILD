# PR #1 Beta-Related Path Disposition — Initial Triage

**Production Date:** 2026-12-09  
**Last Edited:** 2026-12-09  
**Class:** SOURCE_INVENTORY / DISPOSITION  
**Status:** INITIAL PATH TRIAGE — semantic and commit-level verification still required  
**Owner:** Beta Branch Collection  
**Parent authority:** `docs/domains/BETA_BRANCH_COLLECTION.md`  
**Source PR:** [#1 — Consolidate beta launch and Studio Controls work](https://github.com/ViewtubeConor/viewtube/pull/1)  
**Source head:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Source head SHA observed:** `138775345e08a55df95f765dfa7c7a9de130fd7a`

## Purpose and limits

This record captures the Beta/release/account/billing-related paths in PR #1's changed-file inventory so they are not lost inside the PR's much larger Studio and governance diff.

It is a path-based triage, not proof that each path contains unique or complete Beta functionality. No runtime behavior is certified by filename presence. The source PR remains open, highly divergent and non-mergeable; do not merge it wholesale.

## Current PR #1 inventory snapshot

GitHub PR metadata observed 2026-12-09:

- 8,961 commits.
- 1,677 changed files.
- 402,134 additions and 7,890 deletions.
- Base: `main`.
- Head: `fix/studio-controls-regression-recovery-2026-10-31`.
- Mergeability: false.
- Compare against `main`: 8,961 ahead / 68 behind, `diverged`; compare response is capped and not a complete conflict listing.

The filename triage found 19 Beta/release/account/billing-related paths. Their classification follows.

## Path disposition matrix

| Source path | Concern / likely owner | Initial disposition | Required next evidence |
|---|---|---|---|
| `.github/workflows/release-gates.yml` | Release / CI governance | RETAIN AS RELEASE-OWNED SOURCE | Inspect workflow triggers, secrets, environment protections, required checks and current workflow consumers. |
| `scripts/audit/release-gates-dependencies.test.mjs` | Release / CI governance | RETAIN AS RELEASE-OWNED TEST | Run against current workflow; confirm assertions match current dependency and gate policy. |
| `docs/plans/VIEWTUBE_BETA_LAUNCH_PLAN.md` | Integrated Application Program + Release | EXISTING CANONICAL PLAN; RECONCILE | Compare current target plan; do not create a second Beta Launch plan. |
| `docs/plans/CONSOL-BETA-LAUNCH.json` | Documentation provenance / plan consolidation | RETAIN AS SOURCE ACCOUNTING | Validate hashes, source paths and dispositions against archived donor and canonical plan. |
| `archive/removed/plans/VIEWTUBE_BETA_LAUNCH_DONOR_2026-12-03.md` | Historical donor | PRESERVE AS ARCHIVE | Confirm inbound references; do not reactivate as an authority. |
| `server/account-store.mjs` | Account / persistence | ROUTE TO ACCOUNT OWNER | Compare current account store, schema, adapters, migrations, durability and environment assumptions. |
| `server/account-store-production-fallback.test.mjs` | Account / persistence | ROUTE WITH ACCOUNT IMPLEMENTATION | Establish whether fallback behavior is current, required and covered by integration tests. |
| `server/billing-server.mjs` | Billing / entitlements | ROUTE TO BILLING OWNER | Compare current billing APIs, idempotency, provider/webhook handling, ledger and entitlement behavior. |
| `src/services/billingEntitlement.ts` | Billing / entitlements | ROUTE TO BILLING OWNER | Compare canonical entitlement contracts and all consumers; avoid parallel entitlement models. |
| `src/services/__tests__/billingEntitlement.test.ts` | Billing / entitlements | ROUTE WITH BILLING IMPLEMENTATION | Run against current source and validate edge cases / contract parity. |
| `src/services/accountSimulation.ts` | Account / development simulation | INVESTIGATE | Determine whether this is test-only, development-only or production-reachable; preserve environment guards. |
| `src/components/navigation/ApplicationAccountMenu.tsx` | Account UI | ROUTE TO ACCOUNT OWNER | Compare current account menu behavior, sign-out/session state and responsive states. |
| `src/views/settings/SettingsAccountPanel.tsx` | Account UI | ROUTE TO ACCOUNT OWNER | Compare current settings surface and account API contracts. |
| `tasks/conversation-intake/VT-CONV-2026-12-04-BETA-LAUNCH-CONSOLIDATION/handoff.md` | Conversation OS / provenance | PRESERVE AND LINK | Reconcile handoff against canonical Beta plan and Task Authority IDs. |
| `tasks/conversation-intake/VT-CONV-2026-12-04-BETA-LAUNCH-CONSOLIDATION/review.md` | Conversation OS / provenance | PRESERVE AND LINK | Retain findings and decision history; do not treat conversation IDs as canonical task IDs. |
| `tasks/conversation-intake/VT-CONV-2026-12-04-BETA-LAUNCH-CONSOLIDATION/worklog.json` | Conversation OS / provenance | PRESERVE AND LINK | Validate schema and ensure worklog history is not overwritten. |
| `tasks/conversation-intake/VT-CONV-2026-10-30-BRAIN-COMPOSER-RELEASE-GATES/handoff.md` | Brain + Release coordination | PRESERVE; ROUTE TASKS TO OWNERS | Split responsibilities at existing domain/task level; no permanent cross-domain framework. |
| `tasks/conversation-intake/VT-CONV-2026-10-30-BRAIN-COMPOSER-RELEASE-GATES/review.md` | Brain + Release coordination | PRESERVE AND LINK | Preserve decisions, unresolved risks and verification claims with dates. |
| `tasks/conversation-intake/VT-CONV-2026-10-30-BRAIN-COMPOSER-RELEASE-GATES/worklog.json` | Conversation OS / provenance | PRESERVE AND LINK | Validate schema and link only to existing authorized task records. |

## Ownership rules

- Beta Branch Collection owns source-branch provenance and the disposition record, not the implementation truth for Account, Billing, Release, Brain, or Studio Controls.
- The existing Beta Launch plan remains owned by Integrated Application Program + Release.
- Account and Billing code must be evaluated by their existing product-domain owners.
- Release workflow and gates remain owned by Release / verification governance.
- Conversation handoffs and worklogs remain governed by Conversation OS; they are evidence and continuity records, not independent task authorities.
- Record only a concrete dependency at the relevant existing task, interface or plan. Do not create a Beta × Studio, Beta × Account, or other pairwise domain subsystem.

## Next bounded work

1. Compare the Account and Billing source paths against the current integration base, including schemas, migrations, tests and production callers.
2. Compare the release-gates workflow and dependency audit with current CI configuration and required status checks.
3. Reconcile the Beta plan and consolidation JSON against the canonical plan and archived donor.
4. Preserve the conversation intake records and route actionable tasks through the existing Task Authority process.
5. For every candidate port, record source commit(s), current owner path, unique behavior, tests, environment assumptions and final disposition.
6. Create separate implementation PRs only when a current owner confirms that a unique, compatible change is needed.

## Explicit non-claims

- This inventory does not assert that any listed runtime file is missing from the current branch.
- It does not assert that any listed feature is unique to PR #1.
- It does not certify Account, Billing, Release or Beta readiness.
- It does not authorize merging PR #1 or changing production.
- It does not create a cross-domain integration system.
