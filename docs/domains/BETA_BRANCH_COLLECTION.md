# Beta Branch Collection Domain Authority

**Production Date:** 2026-12-08  
**Last Edited:** 2026-12-09  
**Class:** DOMAIN_AUTHORITY  
**Status:** ACTIVE — source inventory and selective integration remain in progress  
**Concern:** beta-branch-provenance-feature-preservation-and-selective-integration  
**Owner:** Beta Branch Collection  
**Registry ID:** DOC-DOMAIN-BETA-BRANCH-COLLECTION  
**Last Audited Main SHA:** null  
**Supersedes:** None  
**Related Authorities:** docs/governance/DOCUMENTATION.md; docs/governance/CONVERGENCE.md; docs/governance/TASK_AUTHORITY.md; docs/governance/VERIFICATION.md; docs/architecture/PRODUCT_ARCHITECTURE.md; docs/programs/INTEGRATED_APPLICATION.md; docs/plans/VIEWTUBE_BETA_LAUNCH_PLAN.md; governance/release-2026-08-22/RELEASE_RUNBOOK.md

## Purpose

This domain governs the discovery, provenance, preservation, comparison, classification, and selective integration of the ViewTube beta-related branch collection.

It is an independent sibling domain under the ViewTube Sovereign Master System. It is not the Beta Launch product plan, a second release authority, or a parallel task/branch database.

## Ownership boundary

This domain owns:

- The inventory and provenance of beta-related source branches, PRs, commits, patches, and branch-only documentation.
- Feature-preservation analysis and branch disposition recommendations.
- Identification of branch divergence, merge-base risk, conflicts, unique code, tests, migrations, environment assumptions, and integration dependencies.
- Selective integration plans and evidence for beta-related donor material.

This domain does not own:

- Beta launch scope, release approval, invite readiness, or operational release gates. Those remain with the Integrated Application Program and Release authority.
- Authentication, account, billing, analytics, Studio Controls, Brain, or other product-domain implementation truth. Each remains owned by its corresponding domain.
- Canonical task status, which remains with Task Authority and the Task Index.
- A permanent cross-domain integration framework.

The active beta launch plan remains `docs/plans/VIEWTUBE_BETA_LAUNCH_PLAN.md` (registry ID `DOC-PLAN-BETA-LAUNCH`, owner Integrated Application Program + Release). The branch-only beta readiness resource is supporting source material, not a replacement authority.

## Initial source inventory and evidence

### Beta readiness branch

- Branch: `docs/beta-launch-readiness-master-resource-2026-11-16`.
- Compared with current default/integration branch `fix/studio-controls-regression-recovery-2026-10-31`: the prior compare reported **121 commits ahead and 806 behind**; status `diverged`.
- The compare response exposed up to 300 file records in the initial inspection. This is not a complete commit-by-commit feature audit.
- Selectively preserved resource: `docs/references/VIEWTUBE_BETA_LAUNCH_READINESS_MASTER_RESOURCE.md`, approximately 253 KB / 3,253 lines, structured around 40 beta-launch initiatives. It is registered as `DOC-REF-BETA-LAUNCH-READINESS` with `NEEDS_REVIEW` status. It remains a reference, not a second Task Index, capability registry, billing ledger, branch ledger, or source of product truth. Its content was copied from the Beta Branch Collection without importing that branch's runtime code; the source branch remains divergent and preserved.
- The resource's own baseline is `master/consolidated-feature-integration` at `8e68004691ab84385b5f0d24fee81b789256278a`; it explicitly does not claim a production-`main` audit. The selective copy was committed to this work branch at `8f8b217fa7ab08f7da807b2004611f7de39e9b46`.
- GitHub search for a PR whose head is this exact branch returned no result at the time of this inspection. This does not prove that no related work exists under another PR head.

A fresh compare should be used for any integration decision; the earlier 121/806 figure is a dated observation, not a current guarantee. The latest available comparison snapshot against default-branch head `5dadc3ea068969b86bc8885eaea79b1e1d8a6c1f` was 121 ahead / 887 behind (diverged); the compare response contains 50 file records and is not a complete commit-by-commit feature inventory. The 40-initiative resource remains the only material selectively copied so far; the runtime and other document changes remain unported.

The branch contains material beyond documentation. The initial comparison identified changes in `server/account-auth.mjs`, `server/account-store.mjs`, `server/billing-server.mjs`, account/billing tests, shared subscription-plan billing contracts, account coordination, Studio catalog components, and Studio CSS. These must be reviewed by their owning domains before any selective port.

### PR #1 — beta launch and Studio Controls integration

- PR: [#1 — Consolidate beta launch and Studio Controls work](https://github.com/ViewtubeConor/viewtube/pull/1).
- Head: `fix/studio-controls-regression-recovery-2026-10-31`.
- Base: `main`.
- State: open; GitHub reports `mergeable=false`.
- GitHub metadata observed 2026-12-09: 1,677 changed files; 8,961 commits; 402,134 additions; 7,890 deletions.
- The head branch is also the repository default branch at the time of inspection.
- PR description reports `npm run build` passed and two focused focus-contract checks passed, while five full-focus-audit assertions remain failing and browser/screenshot verification was not performed.
- No PR review submissions or inline review threads were returned in the inspected PR review endpoints.

This PR is not a safe one-step merge. Its size, divergence, and reported conflicts require a complete feature-preservation and conflict-resolution review. Do not merge it wholesale, reset it, force-push it, or delete its source branches as part of this domain registration.

### Explicit Studio Controls overlap

The beta readiness branch comparison identifies shared file-level work in:

- `docs/ui/STUDIO_CONTROLS_GLOBAL_DEFAULTS_AND_EXCEPTION_INDEX.md`
- `docs/ui/STUDIO_HUB_COMPONENT_LIBRARY_SOURCE_OF_TRUTH.md`
- `docs/ui/STUDIO_VALUES_TOKENS_STYLES_SETTINGS_HIERARCHY.md`
- `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx` and its test
- `src/studio-ui/primitives/StudioPanelAccordion.tsx`
- `src/styles/studio-panel-accordion.css`
- `src/styles/studio-control-value-toggles.css`
- `studio-control-system.css`
- `tasks/p1-canonical-system-integration/workstreams/studio-controls/README.md`

These are concrete ownership/interface overlaps. Studio Controls remains authoritative for control primitives, tokens, control CSS, and catalog certification; the Beta Branch Collection preserves the branch's feature provenance and routes any proposed port to the relevant owner. No combined Studio Controls + Beta subsystem is required.

## Commit-level feature-preservation matrix

The first commit-level source inventory is now recorded at [`docs/domains/beta-branch-collection/FEATURE_PRESERVATION_MATRIX.md`](beta-branch-collection/FEATURE_PRESERVATION_MATRIX.md) (registry ID `DOC-AUDIT-BETA-FEATURE-MATRIX`). GitHub compare returned 121 commits from the merge base to the source head: 10 merge/import commits and 111 non-merge commits. The commit subjects cluster into 35 account/billing/AI-credit commits, 30 Studio Controls commits, 25 Brain/AI-evidence commits, 15 documentation/governance commits, and 6 product-research/partnership commits, plus 10 merge commits. The compare response returned 50 changed-file records.

This is an initial source-provenance and ownership-routing matrix, not a claim that all 121 commits contain unique work. It identifies substantive code families beyond the Beta reference, including account/auth persistence, shared subscription-plan billing, AI credit reservation/settlement, BYOK provider-usage telemetry, Brain evidence/learning, five-tier Studio value-toggle catalog work, and Studio accordion/tooltip styling. Representative commit diffs were inspected and linked in the matrix. Each family still requires comparison against current owning-domain implementation and patch-level verification before a final disposition or selective port.



The PR #1 Beta/release/account/billing path triage is recorded in [`PR1_BETA_SOURCE_DISPOSITION.md`](beta-branch-collection/PR1_BETA_SOURCE_DISPOSITION.md) (registry ID `DOC-AUDIT-BETA-PR1-PATHS`). It records 19 candidate paths and routes them to existing owners; it is preliminary path triage, not runtime certification or a new product authority.

## Required branch reconciliation procedure

1. Enumerate source refs and PRs; record exact head/base SHAs, last commit, merge base, ahead/behind counts, and source links.
2. Inspect commit history and changed paths. Compare unique code, docs, tests, schemas, migrations, generated files, environment assumptions, and user-visible behavior.
3. Classify every source branch or feature as one of: `INTEGRATED`, `READY_FOR_SELECTIVE_INTEGRATION`, `REWORK`, `SUPERSEDED`, `HISTORICAL`, `ABANDONED_WITH_RECOVERABLE_WORK`, `BLOCKED`, or `OWNER_DECISION`.
4. Preserve unique features and provenance before proposing a port. A branch name, PR merge, passing build, or file presence alone is not proof of runtime acceptance.
5. Route each changed file to its owning domain. Record only concrete dependencies at the relevant task, interface, or plan; do not create pairwise domain integration plans by default.
6. Use isolated short-lived branches and reviewable PRs. No force-push, destructive reset, branch deletion, or production merge without explicit authorization.
7. Run the owning domain's focused tests, required type/build checks, and runtime verification appropriate to the change. Record failures honestly.
8. Reconcile canonical task candidates through Task Authority; this document is not a task ledger.

## Completion gates

- [ ] All beta-related branches and associated PRs enumerated, including branch aliases and renamed refs where discoverable.
- [ ] Every branch has commit-level provenance and a documented disposition.
- [ ] Every unique feature, test, migration, and document contribution is preserved or explicitly dispositioned.
- [ ] Conflicts and shared-file ownership are resolved with the relevant domain owners.
- [ ] Auth, account, persistence, billing, and Studio changes have independent owner review and appropriate tests.
- [ ] The beta readiness reference is reconciled into the active release plan and relevant domain authorities without duplicating task or capability registries.
- [ ] PR #1 has a complete conflict and feature-preservation report and is separately judged for merge readiness.
- [ ] No branch is marked integrated or safe to delete without commit-level and verification evidence.

## Master System relationship

This domain is a sibling of Studio Controls and all other registered domains. Both inherit shared governance directly from the Master Sovereign System. Cross-domain coordination is exceptional and limited to demonstrated dependencies; the current Studio file overlaps are handled at file/interface level, not by a new cross-domain system.


## Cross-domain dependency boundaries

The Beta source inventory identifies concrete, bounded dependencies: Brain generation may reserve/settle Account/Billing credits and record provider usage; Account/Billing owns the credit ledger, subscription plan contract, and provider usage records; Brain owns evidence completeness, trace lineage, and promotion. These are interface-level handoffs between existing owners, not a new Beta×Brain×Billing integration domain or a pairwise integration framework. Keep source provenance in this domain and route implementation to the existing owning authorities.


## Current domain-registration PR lineage — 2026-12-09

PR #4 is based on the current recovery branch but has drifted: its head compares 97 commits ahead / 78 behind the current base and GitHub reports `mergeable=false`. It must be refreshed and conflict-checked before merge. The branch inventory and domain registration remain useful source work; do not infer merge readiness from prior snapshots.
