# Pull Request Branch Provenance and Merge History

**Repository:** `ViewtubeConor/Viewtube`  
**Audit scope:** PRs #1–#40 (the requested 40-PR cohort)  
**Audit snapshot:** 2026-12-10, America/New_York  
**Audit branch:** `audit/pr-branch-provenance-2026-12-10`  
**Target baseline:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Production `main`:** not modified. No PRs were merged, no branches deleted, and no deployment was triggered by this audit.

## 1. Executive summary

GitHub's current PR listing returned the requested PRs #1–#40 and also a newer PR #41. This document deliberately preserves #1–#40 as the requested cohort; #41 is recorded separately in §8.

Within #1–#40:
- **26 merged** (GitHub `merged_at` is populated).
- **11 closed without merge**.
- **3 open** at the time of the initial 40-PR cohort snapshot.
- Source branches are reused across multiple PRs; PRs therefore cannot be treated as 40 independent branch histories.
- A PR's `commits` value is the PR's reported commit count, not a count of commits added after a preceding PR merged.
- A branch comparison's ahead/behind counts are not, by themselves, a post-merge commit ledger. Shared ancestry, rebases, target-branch movement and stacked PRs must be accounted for.

**Timestamp convention:** GitHub's ISO-8601 `merged_at` values are preserved in UTC and converted to Eastern Standard Time (EST, UTC−05:00). December dates are outside daylight-saving time.

## 2. PR register: exact branch, target, merge time and merge commit

The source branch, target branch, source head SHA, PR commit count, state and merge timestamp below are taken from the GitHub PR metadata. Merge commit SHAs are included where returned by the full PR record. The short summaries describe the PR's own stated scope, not a claim that every item is production-certified.

| PR | Source branch | Target branch | Status | Merged at (UTC) | Merged at (ET) | Merge commit SHA | PR commits | Work summary |
|---:|---|---|---|---|---|---|---:|---|
| #1 | `fix/studio-controls-regression-recovery-2026-10-31` | `main` | Closed, not merged | — | — | — | 9,005* | Large Beta launch / Studio Controls recovery proposal; retained as donor source, not merged wholesale. |
| #2 | `integrate/sovereign-system-docs-from-pr1290` | `fix/studio-controls-regression-recovery-2026-10-31` | Closed, not merged | — | — | — | 3 | Sovereign System documentation; reconciled into #4. |
| #3 | `agent/sovereign-domain-registration-studio-controls-beta-2026-12-08` | `fix/studio-controls-regression-recovery-2026-10-31` | Closed, not merged | — | — | — | 38 | Earlier Studio Controls and Beta domain registration; superseded by #4. |
| #4 | `agent/sovereign-domain-registration-studio-controls-beta-refresh-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Open | — | — | — | 97 | Sovereign Master sibling-domain registration and bounded reconciliation; not merged. |
| #5 | `reconcile/pr4-sectioned-default-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Merged | 2026-12-09 08:07:12Z | 2026-12-09 03:07:12 EST | `020a2e6aaf610a77ad30b3662c80d91416495930` | 4 | Sectioned PR #4 governance/navigation reconciliation. |
| #6 | `docs/partners-strategic-resources-domain-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Closed, not merged | — | — | — | 9 | Initial Partnerships & Strategic Resources domain; superseded by #7. |
| #7 | `docs/partners-strategic-resources-refresh-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Closed, not merged | — | — | — | 6 | Partnerships refresh and verified opportunity register; superseded by #8. |
| #8 | `docs/partners-strategic-resources-current-base-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Closed, not merged | — | — | — | 17 | Partnerships domain, recovered source library and operational pipeline; superseded by #10. |
| #9 | `docs/partners-strategic-resources-final-current-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Closed, not merged | — | — | — | 14 | Rebased Partnerships successor; superseded by #10. |
| #10 | `docs/partners-strategic-resources-release-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Open | — | — | — | 22 | Consolidated Partnerships domain, source recovery, pipeline and Betaworks application/pitch plans. |
| #11 | `vault/library-import-foundations-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Closed, not merged | — | — | — | 33 | Vault library-filter foundations; consolidated into #13. |
| #12 | `codex/vault-service-foundations-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Closed, not merged | — | — | — | 58 | Vault filter and staged-import iteration; superseded by #13. |
| #13 | `codex/vault-service-foundations-2026-12-09-rebased` | `fix/studio-controls-regression-recovery-2026-10-31` | Merged | 2026-12-09 18:18:41Z | 2026-12-09 13:18:41 EST | `34abd57f190f008f1c27fe7a6815552e494c93c2` | 51 | Vault asset detection, batch import, group/tag filters, simpler workspace, Inspector, version/duplicate review and Activity consolidation. |
| #14 | `feat/studio-split-foundation-word-counter-unification` | `fix/studio-controls-regression-recovery-2026-10-31` | Merged | 2026-12-09 18:02:16Z | 2026-12-09 13:02:16 EST | `c266f6a716c0e5319741dcae174f5e3d05318345` | 12 | Shared split geometry foundation and canonical word-counter rules. |
| #15 | `agent/macro-11-7-10-13-15-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Merged | 2026-12-09 19:26:30Z | 2026-12-09 14:26:30 EST | `bca1b20ae9ea1d123dc6440cb7f0bab960ec2ed8` | 16 | Gemini catalogue, single auth transport, server-authoritative AI credits, Stripe lifecycle and Beta mode. |
| #16 | `fix/studio-split-border-field-fill-catalog` | `fix/studio-controls-regression-recovery-2026-10-31` | Closed, not merged | — | — | — | 22 | Split-button border, field fill and library parity; selectively reconciled by #27. |
| #17 | `fix/studio-split-perimeter-field-geometry-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Closed, not merged | — | — | — | 14 | Earlier split perimeter and editable-field geometry proposal; superseded by #18. |
| #18 | `fix/studio-split-perimeter-field-geometry-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Merged | 2026-12-09 18:56:46Z | 2026-12-09 13:56:46 EST | `e9bf8113977dff575a693698ddd495914070ec3a` | 17 | Split-left/right/double perimeter ownership, editable field fill and visual contract tests. |
| #19 | `feat/development-hub-path-directory` | `fix/studio-controls-regression-recovery-2026-10-31` | Merged | 2026-12-09 19:04:14Z | 2026-12-09 14:04:14 EST | `d23c322fecd7f66971d3092e982f9799412f93f5` | 14 | Development workbench, component-library relocation and complete site-path directory. |
| #20 | `feat/studio-counter-slider-unification-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Merged | 2026-12-09 19:15:38Z | 2026-12-09 14:15:38 EST | `e2d4de1129239bf3b8674224b448cb51b7c60df3` | 47 | Numeric counter and slider consolidation, Phases 2–3. |
| #21 | `feat/studio-counter-slider-unification-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Merged | 2026-12-09 19:25:34Z | 2026-12-09 14:25:34 EST | `bf97ed9c759fa7bf295c299fcdfbdaa28cf6af42` | 48 | Canonical counter/slider layouts, compatibility removal and Layout Builder/catalog migration. |
| #22 | `feat/studio-counter-slider-unification-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Merged | 2026-12-09 19:28:36Z | 2026-12-09 14:28:36 EST | `66170c87cc7c5a262bbc52788a5f4ca3a63a45c5` | 4 | Final legacy catalog and audit cleanup for canonical counters/sliders. |
| #23 | `fix/studio-word-counter-css-parse-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Merged | 2026-12-09 19:32:26Z | 2026-12-09 14:32:26 EST | `54bd51b378fb95d000811c4d6a5d35db1d6665b2` | 3 | Repair missing CSS opening brace; add PostCSS regression test. |
| #24 | `agent/macro-11-7-10-13-15-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Merged | 2026-12-09 19:32:58Z | 2026-12-09 14:32:58 EST | `9f42373003931556cccc792efebf82b451726526` | 7 | Governed generation boundary, spend guard, resumable onboarding and canonical analytics ingestion. |
| #25 | `agent/macro-11-7-10-13-15-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Merged | 2026-12-09 19:51:31Z | 2026-12-09 14:51:31 EST | `a98e7d64fe0b906bab2ae7cc09a70b13327643b1` | 1 | Brain first-run certification and durable/resumable project storage. |
| #26 | `fix/studio-complete-catalog-slider-reference-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Merged | 2026-12-09 19:37:25Z | 2026-12-09 14:37:25 EST | `db0a4eed974f322e6f34962f1ea85284896eace8` | 4 | Replace stale slider alias references with canonical StudioSlider API; regression test. |
| #27 | `reconcile/studio-split-controls-pr16-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Merged | 2026-12-09 20:01:52Z | 2026-12-09 15:01:52 EST | `c57cc12edd14728f508d28a854a5b6a4e8221572` | 7 | Selective PR #16 recovery, single-perimeter ownership, editable-field shell and catalog parity. |
| #28 | `agent/studio-controls-cpl-accuracy-and-task-closeout-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Merged | 2026-12-09 20:33:22Z | 2026-12-09 15:33:22 EST | `49bc9e29fe2203cc75e1e8b2d278b684477f7113` | 1 | Confirmed Primitive Library accuracy, coverage audit, archived duplicate files and task dispositions. |
| #29 | `agent/studio-split-right-icon-overflow-and-module-body-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Merged | 2026-12-09 21:15:28Z | 2026-12-09 16:15:28 EST | `e7aedf01f108a8c6d6c11b415071dd4951a061b2` | 1 | Fix split end-rail overhang, rename Panel Module and share module-body surface. |
| #30 | `agent/studio-field-traits-and-beta-button-design-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Merged | 2026-12-09 21:39:35Z | 2026-12-09 16:39:35 EST | `ca06bc0842b8ae6403a3718b215dd679267ad73d` | 1 | Field edge/caret behavior, zero tracking, tag/badge sizing, shared icon sizing and scoped Beta button design. |
| #31 | `agent/studio-field-traits-and-beta-button-design-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Merged | 2026-12-09 23:07:15Z | 2026-12-09 18:07:15 EST | `9aae75c0de2c3d17cc33198740e1d83a97689a8e` | 2 | Follow-up Confirmed Primitive Library reflection of the #30 design changes. |
| #32 | `design/studio-control-requested-refinements-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Merged | 2026-12-09 23:39:51Z | 2026-12-09 18:39:51 EST | `d00b633a4c80677beb846fedbf023bc817c53fab` | 1 | New double-split counters/toggle, menu behavior, video catalog refinements and library alignment. |
| #33 | `design/studio-grid-cage-2026-12-09` | `design/studio-control-requested-refinements-2026-12-09` | Merged | 2026-12-10 01:00:13Z | 2026-12-09 20:00:13 EST | `e41c352816ca00f90d5d8150c34b1183da86aa89` | 1 | Stacked layout-grid cage with shared seams and mixed-tier layout specimens. |
| #34 | `codex/vault-notes-export-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Merged | 2026-12-10 04:06:45Z | 2026-12-09 23:06:45 EST | `fb300550f338a64bf60b51a9085fb2ca26428b32` | 6 | Non-destructive versioned JSON export for Vault Workspace Notes and checklists. |
| #35 | `feat/ai-platform-domain-system-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Merged | 2026-12-10 03:14:08Z | 2026-12-09 22:14:08 EST | `c05b46c723b61b8f891457208e4e5b7b2053b657` | 3 | Unified AI Platform domain and control-center contract across providers, models, prompts, usage, credits, billing and account UI. |
| #36 | `fix/ai-billing-checkout-kill-switches-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Merged | 2026-12-10 04:07:08Z | 2026-12-09 23:07:08 EST | `287abc6c039583590081ab4eaa20a488e9839667` | 6 | Enforce AI top-up and live billing checkout kill switches. |
| #37 | `feat/ai-credit-charge-and-tier-policy-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Merged | 2026-12-10 08:11:20Z | 2026-12-10 03:11:20 EST | `ab21f8260a18034fb8bb09db51d7d94df9153f27` | 2 | Dated USD provider-rate catalog, credit-charge calculations and task-family tier policy. |
| #38 | `agent/studio-controls-cpl-parity-phase-0-2-2026-12-10` | `fix/studio-controls-regression-recovery-2026-10-31` | Merged | 2026-12-11 02:13:57Z | 2026-12-10 21:13:57 EST | `ce9019cefc1a67755598284fe2ae9bb18ca61b8d` | 4 | CPL parity plan, decisions, divergence audit, probe and static checks; no runtime catalog/CSS change. |
| #39 | `feat/ai-credit-charge-and-tier-policy-2026-12-09` | `fix/studio-controls-regression-recovery-2026-10-31` | Merged | 2026-12-11 02:14:12Z | 2026-12-10 21:14:12 EST | `902de2dcb60f6d75e994aa307e72528bba2f349a` | 3 | Gemini key-status UI wiring, model-floor/BYOK policy and plans/credits/account UI design specifications. |
| #40 | `docs/handoff-ai-design-explorations-2026-12-10` | `fix/studio-controls-regression-recovery-2026-10-31` | Open | — | — | — | 1 | Exploratory AI component and credit-design handoff documentation only. |

*PR #1's unusually large reported commit count is reproduced as returned by GitHub; it is not interpreted as a conventional 9,005-commit feature diff. PR metadata for this record reported 1,696 changed files and the PR body documents a highly diverged donor branch. Treat its count as a GitHub metadata anomaly / donor-history statistic pending independent API verification.*

## 3. Branch lineage and reuse

| Shared source branch | PR sequence | Provenance interpretation |
|---|---|---|
| `feat/ai-credit-charge-and-tier-policy-2026-12-09` | #37 → #39 | #37 merged first; #39 explicitly states three follow-up commits were pushed to this same branch after #37 merged. |
| `agent/studio-field-traits-and-beta-button-design-2026-12-09` | #30 → #31 | #31 is an explicit follow-up to #30, reflecting the shipped field/tag/badge/button design in the Confirmed Primitive Library. |
| `feat/studio-counter-slider-unification-2026-12-09` | #20 → #21 → #22 | Three sequential PR snapshots on one branch. PR #21 reports 48 commits and #22 is a separate four-commit catalog cleanup follow-up. Do not interpret PR commit counts as 48 new commits after #20. |
| `agent/macro-11-7-10-13-15-2026-12-09` | #15 → #24 → #25 | #24 explicitly follows merged #15; #25 explicitly follows #15 and #24 and carries the final Brain/project tasks. |
| `fix/studio-split-perimeter-field-geometry-2026-12-09` | #17 → #18 | Same source branch; #17 was closed without merge, then #18 merged. This is not post-merge activity from #17. |
| `design/studio-control-requested-refinements-2026-12-09` | #32 ← #33 | #33 targets/stacks on #32's branch; it is a stacked PR relationship, not a reuse of #32's source branch. |

## 4. Verified post-merge commit log

This section records only post-merge activity that is explicitly supported by PR metadata/body or a commit comparison. A branch's total PR commit count is not used as a substitute for a complete post-merge commit listing.

### 4.1 AI credit/tier branch: #37 → #39

- #37 merged at **2026-12-10 03:11:20 EST** (UTC 08:11:20Z).
- #39's own PR description explicitly states that #37 merged at its first commit (`24fad75f`) and that the following three commits were pushed to the same source branch after that merge.
- #39 merged at **2026-12-10 21:14:12 EST** (UTC 2026-12-11 02:14:12Z).

| Commit (short SHA as recorded in PR #39) | Work recorded | Evidence |
|---|---|---|
| `99f3ae87` | Add Gemini key-status state to GeminiKeyContext; status label and Test key button in GeminiKeySettings; add a seven-case runtime test. | PR #39 description |
| `442eec43` | Document model floor and BYOK special-permission policy; update AI platform README, implementation plan and model grid. | PR #39 description |
| `da0e65d0` | Add plans/pricing/credits, specialty accounts/referrals/demo accounts, account UI component designs and W1–W12 decision log. | PR #39 description; PR head SHA begins `da0e65d0` |

**Branch follow-up result:** 3 post-#37 commits are explicitly declared by the later PR. PR #39's body says those changes were not yet on the default branch at the time of its description; PR #39 was then merged. Recheck current default-branch presence before treating any individual file as current.

### 4.2 Macro AI branch: #15 → #24 → #25

- #15 merged at **2026-12-09 14:26:30 EST**.
- #24 explicitly identifies itself as a follow-up to #15 and reports seven commits.
- #24 merged at **2026-12-09 14:32:58 EST**.
- #25 explicitly identifies itself as the third PR in the series, says #24 had merged just before its final commit landed, and reports one commit.
- #25 merged at **2026-12-09 14:51:31 EST**.

Work recorded in #24:
1. Governed generation boundary and served-model/usage receipts.
2. Rate-card metadata, spend limits and operator kill switches.
3. Resumable onboarding with explicit sample-mode state.
4. Canonical analytics ingestion with provenance, freshness and idempotency.
5. Brain first-run certification groundwork.
6. Durable project storage groundwork.
7. Corresponding tests, environment examples and implementation documentation.

Work recorded in #25:
- Brain first-run certification with separate remedies for missing/rejected key, quota exhaustion and insufficient evidence.
- Citation/evidence validation.
- Durable, idempotent project persistence scoped to creator and channel.
- Browser-only disclosure when server persistence is unavailable.
- Corresponding tests and documentation.

**Attribution warning:** PR #15, #24 and #25 are three PR snapshots on one branch. The PR commit counts (16, 7 and 1) are PR metadata, not a complete unique commit delta across the whole lineage. The #24 description lists tasks 12, 14, 16, 18, 19 and 20; its implementation notes and known gaps are preserved in the PR body. Do not infer that every planned capability was fully wired or production-certified.

### 4.3 Studio field/primitive branch: #30 → #31

- #30 merged at **2026-12-09 16:39:35 EST**.
- #31 is explicitly described as a follow-up to #30 and has two commits.
- #31 merged at **2026-12-09 18:07:15 EST**.

Follow-up work recorded in #31:
- Reflect the 16px and 20px Spectrum Tag brackets in the Confirmed Primitive Library.
- Replace the fixed 20px closeable-badge exception with the 44/28/20/16/12 size ladder and compact default.
- Update text-field, text-area, text-box and split-input trait descriptions for edge-flush right inset and block caret.
- Correct counter chevron, square/circle icon sizing and radio outline provenance.
- Update direct representatives, inventory titles, taxonomy and tests.
- Reported checks include build green, 19/19 taxonomy/coverage/recovery tests, and Playwright measurements; other pre-existing failures remained.

### 4.4 Studio counter/slider branch: #20 → #21 → #22

- #20 merged at **2026-12-09 14:15:38 EST**.
- #21 merged at **2026-12-09 14:25:34 EST**.
- #22 merged at **2026-12-09 14:28:36 EST**.

Work sequence:
- #20: numeric counter and slider canonicalization, three layout forms and five size tiers; compatibility wrappers; catalog/taxonomy changes.
- #21: further consolidation of counter behavior and slider APIs; removal of obsolete exports and Layout Builder/catalog entries; live representatives for all canonical layouts.
- #22: remaining legacy catalog and audit cleanup; replace old side/left counter and left-word-slider specimens with canonical counter/slider layouts.

**Commit-level limitation:** #21 reports 48 commits in its PR metadata, #20 reports 47, and #22 reports four. These values do not establish the exact number of commits added after #20 or #21 merged. A complete unique commit ledger requires the full Git commit-list endpoint for the branch and merge-base-aware ancestry. The earlier compare count of 48 was therefore not used as a claim of 48 post-merge commits.

### 4.5 Split geometry branch: #17 → #18

The branch name is shared, but #17 was closed without merge and #18 later merged. This is a continuation after a closed, unmerged PR, not post-merge activity. #18's work covers one outer perimeter, shared shell composition, field fill restoration, and visual-contract test wiring.

### 4.6 Stacked Studio grid-cage PR: #32 → #33

#33 targeted `design/studio-control-requested-refinements-2026-12-09`, the source branch used by #32. #33 is therefore a stacked child PR. It added a layout-stack skeleton grid cage with shared seams and mixed-tier specimen coverage. It merged after #32. This is a branch dependency and not an additional source-branch commit after #32 unless separately shown by the commit graph.

## 5. Closed-without-merge and supersession ledger

| PR | Disposition | Recorded successor / handling |
|---:|---|---|
| #1 | Donor/source proposal retained; not merged wholesale | #4 and bounded sectioned reconciliation; source branch retained. |
| #2 | Closed, not merged | Documentation reconciled into #4. |
| #3 | Closed, not merged | Superseded by #4. |
| #6 | Closed, not merged | Superseded by #7. |
| #7 | Closed, not merged | Superseded by #8. |
| #8 | Closed, not merged | Superseded by #10. |
| #9 | Closed, not merged | Superseded by #10. |
| #11 | Closed, not merged | Vault filter/import work consolidated into #13. |
| #12 | Closed, not merged | Vault changes replayed onto current base in #13. |
| #16 | Closed, not merged | Unique outstanding split-control work selectively carried by #27. |
| #17 | Closed, not merged | Followed by merged #18 on same source branch. |

Open at the 40-PR cohort snapshot:
- #4 — Studio Controls / Beta domain reconciliation.
- #10 — Partnerships & Strategic Resources.
- #40 — AI component and credit-design exploratory handoff.

## 6. Workstream index across the cohort

- **Sovereign governance and domain registration:** #1–#5.
- **Partnerships & Strategic Resources:** #6–#10.
- **Vault:** #11–#13 and #34.
- **Studio Controls foundations, counters, sliders, split geometry, catalog, menus and layout:** #14, #16–#18, #20–#23, #26–#33, #38.
- **AI platform, Gemini, authentication, credits, Stripe, usage, onboarding and projects:** #15, #24–#25, #35–#37, #39.
- **Development workbench and route inventory:** #19.
- **Exploratory design handoff:** #40.

## 7. Evidence limits and next audit requirements

This is a verified PR/branch provenance register and a partial post-merge commit log, not yet a complete commit-by-commit export of every branch.

The GitHub connector calls available in this session exposed:
- PR metadata, source/target branch names, head SHAs, merge timestamps, merge SHAs and PR commit counts.
- PR bodies containing implementation summaries and, in some cases, explicit post-merge commit identifiers.
- Commit lookup, commit search and compare endpoints.

The available connector surface did **not** expose a paginated per-branch commit-list endpoint in this session. Consequently, it was not possible to safely claim an exhaustive post-merge commit inventory for every one of the 40 PR branches. The record marks the confirmed branch follow-ups and explicitly leaves other branch histories unverified rather than inventing completeness.

To complete the remaining ledger, a repository checkout or a GitHub API capability that lists commits by branch/ref with pagination is required. The follow-up procedure should:
1. Resolve each PR's original head ref and merge base.
2. Enumerate commits reachable from the original source branch after the merge timestamp.
3. Compare each commit with the PR merge commit and current target branch ancestry.
4. Record full SHA, author/committer timestamps, subject, changed paths and patch summary.
5. Classify each commit as already in target, only on source branch, cherry-picked/rebased equivalent, superseded, or unmerged.
6. Deduplicate commits shared by multiple PRs and label stacked PR dependencies.
7. Re-run the inventory after every new PR using a reused branch.

**Do not use ahead/behind counts or PR commit counts as substitutes for these steps.**

## 8. Later PR outside the requested cohort

GitHub's current PR listing also returned **PR #41**, created after the initial 40-PR snapshot:
- Branch: `feat/ai-platform-phases-2-3-4-2026-12-10`
- Target: `fix/studio-controls-regression-recovery-2026-10-31`
- State: open
- Title: “Implement AI Platform rollout phases 2–4”
- Head SHA: `ba063c66c8738ca045a240352ce47e0226524da1`
- Reported commits: 18

PR #41 is not included in the 40-PR counts or historical register above. It should be added in the next audit revision, with its branch history reconciled against #35, #37 and #39 where relevant.

## 9. Change log

- **2026-12-10:** Initial provenance audit created from GitHub PR metadata and PR descriptions. Scope fixed at PRs #1–#40; PR #41 recorded separately. No production branch, existing PR, source branch or deployment was modified.


## 10. Commit ancestry reconciliation and exact shared-branch ledger (2026-12-11)

This revision uses the GitHub Pull Request Commits endpoint (`GET /repos/{owner}/{repo}/pulls/{number}/commits`, `per_page=100`) rather than ahead/behind totals. Each row below is an exact commit object returned for the named PR. Full 40-character SHA, committer timestamp (UTC), and subject are recorded. Commit membership is deduplicated conceptually by SHA; repeated PR appearances are lineage references, not separate commits.

### 10.1 Reused-branch post-merge commits

#### PR #21: Post-#20 merge branch commits

| Full commit SHA | Committer timestamp (UTC) | Commit subject |
|---|---|---|
| `25aadf702b4e52f3fe5059983fe0b1de50b7d7b0` | 2026-12-09T19:15:44Z | refactor(studio-controls): remove duplicate legacy left counter implementation |
| `84e00c8a7a92cc07c53e24b5d7c88a818310ccaa` | 2026-12-09T19:16:01Z | refactor(studio-controls): make StudioSlider the canonical implementation |
| `529386ef78d717e111329dedfa7f545b780ee3c0` | 2026-12-09T19:16:08Z | fix(studio catalog): give every top-level representative a unique grid row |
| `e1948308e7ad5648c7218b5f52461cc67c5fd1e9` | 2026-12-09T19:16:09Z | refactor(studio-controls): remove obsolete left word slider primitive |
| `6c968a205ceb6a271826b1db0ee5b28db8b427c7` | 2026-12-09T19:16:17Z | refactor(studio-ui): remove obsolete left word slider export |
| `001abf00d1df306ee10a5029b8fb8e33ccd2942c` | 2026-12-09T19:16:20Z | fix(studio catalog): give top representatives unique grid rows |
| `7d86190ca88335f4b9413d38a2111b5aacef4b81` | 2026-12-09T19:16:31Z | test(studio): verify slider family covers all five sizes |
| `1db29f576d656fa2db368671134b1eac7424a66d` | 2026-12-09T19:16:33Z | test(studio): simplify compatibility wrapper layout checks |
| `7a8ac87c001b69d4ba2fb34ad27d5eee6caa13f3` | 2026-12-09T19:16:40Z | test(studio-controls): remove obsolete left word slider tests |
| `f377813b344715413d7d4f91c77d8054e4c65ebb` | 2026-12-09T19:16:48Z | test(studio): repair slider size coverage assertion |
| `42c07cb2df2a21bf807ffc2ed7ada8b590c56eaa` | 2026-12-09T19:16:51Z | test(studio): simplify counter compatibility wrapper checks |
| `ec5ed91fd8ddab1a8a7a67e80577e696046068e6` | 2026-12-09T19:16:57Z | test(studio-controls): assert canonical StudioSlider implementation |
| `deb276b7027660b07e8924d39618fe8785e7f006` | 2026-12-09T19:17:00Z | test(studio-controls): assert canonical StudioSlider implementation |
| `791a0a5726372a92bdfac886e31c99f865978642` | 2026-12-09T19:17:08Z | test(studio): fix slider five-size catalog assertion |
| `61e73e1ade2f7301ea2295f73c74a473e14cb4fe` | 2026-12-09T19:17:11Z | test(studio): simplify wrapper layout assertions |
| `eb61a3b87610a236d418cdcbaf0e24fd61fe4832` | 2026-12-09T19:17:14Z | test(studio-controls): drop retired left word slider audit |
| `97e99ae298223b3481d971a8a07457b4cdf0aa86` | 2026-12-09T19:17:20Z | test(studio-controls): target canonical StudioSlider source |
| `b872890c87c62beb49a7910f287fc60b04d0561b` | 2026-12-09T19:17:26Z | docs(studio-catalog): align Studio Slider family title |
| `902a562f2c6fc1228c919692791569e4a1afe093` | 2026-12-09T19:17:44Z | refactor(studio-controls): remove separate left and side counter primitives |
| `19d235039dfb89cff16e8191706cd6e1741d1cfe` | 2026-12-09T19:17:51Z | refactor(studio-ui): remove separate counter exports |
| `e8404a1d9dbb3819a558f6e08e43af12eb34fa55` | 2026-12-09T19:18:09Z | test(studio-controls): test unified counter instead of legacy variants |
| `d20b329b1f16f92f5cd5addd2ce45d495ed4b553` | 2026-12-09T19:18:21Z | test(studio-controls): retire standalone counter audit cases |
| `02fc1a98ab8b52a713c6392e3e48b42f365a61fa` | 2026-12-09T19:18:53Z | test(studio-controls): assert only canonical StudioCounter source |
| `3eb54126ac80329bcd0d7258d6265d2272248d19` | 2026-12-09T19:19:08Z | test(studio-catalog): remove retired counter family checks |
| `01fdd504afcbd6040e5ac7fab6229955113c8ec5` | 2026-12-09T19:19:31Z | style(studio-controls): remove obsolete left word slider styles |
| `9408accd927e8e11cb21cca0e80398fbb8a2c766` | 2026-12-09T19:20:29Z | test(studio-controls): align counter audit with canonical value face |
| `25648a22e3ff404a62051273932f254341fbce8b` | 2026-12-09T19:20:51Z | refactor(studio-controls): remove legacy counter type |
| `ed09c7a151c2e04d2e760f0b2d998edb76ffa1c0` | 2026-12-09T19:20:58Z | docs(styles): update counter and slider ownership comments |
| `6215233f9d13a5740e0ac75c4546ece341cf2ea4` | 2026-12-09T19:21:07Z | test(studio-catalog): distinguish editable text counters from StudioCounter |
| `5afbe9f7e61d20328b3e992b719f9651aa973a5e` | 2026-12-09T19:21:23Z | test(studio-catalog): classify only canonical numeric counter |
| `a9e6ae453d9c4682c22f106f10f0b4a4847e8c1f` | 2026-12-09T19:22:23Z | refactor(studio-catalog): migrate primitive migration gallery to unified layouts |
| `6973c26ff9d0ccfbee3bd19d8a190b47046843a3` | 2026-12-09T19:22:54Z | refactor(studio-catalog): migrate legacy confirmed catalog to unified layouts |
| `8ec4db6a50649fb750acafce9ce7ab512fa23503` | 2026-12-09T19:23:08Z | fix(studio-catalog): remove retired counter and word-slider imports |
| `94017e9f4d9d2e9e14516789886dac88aec70876` | 2026-12-09T19:23:26Z | refactor(studio-catalog): use canonical StudioSlider in legacy catalog |
| `409d3d8cccf9d5277ac3b1e9c74f59084bfba545` | 2026-12-09T19:23:38Z | docs(studio-catalog): show all three slider layouts in legacy representatives |
| `6896d0a3b896e1ea8b3e52eef108566c36c68672` | 2026-12-09T19:23:51Z | docs(studio-catalog): add left and right slider representatives |
| `f4b4455520d574480efc6780829066255a964fef` | 2026-12-09T19:24:00Z | refactor(studio-catalog): use canonical slider in complete catalog |
| `8cbe044113802291a17ce5074aafd950d36ce5dd` | 2026-12-09T19:24:32Z | test(studio-controls): align catalog contracts to unified primitives |
| `e6e3407131ade0d4a5e52fc46190beac0115aebb` | 2026-12-09T19:24:35Z | test(studio-controls): align catalog contracts to unified primitives |
| `958bd4d96152df16ec9c6b2fa588f768a2f5e220` | 2026-12-09T19:24:37Z | test(studio-controls): align catalog contracts to unified primitives |
| `da2dd8a0ccff72dc567c52e9dacfd2eed275ed0d` | 2026-12-09T19:24:40Z | test(studio-controls): align catalog contracts to unified primitives |
| `e7fa8a003960b74e2aa3bea49a71883145545eef` | 2026-12-09T19:24:43Z | test(studio-controls): align catalog contracts to unified primitives |
| `ef941643fa86bfecc026bf1a73b6635738555cab` | 2026-12-09T19:24:45Z | test(studio-controls): align catalog contracts to unified primitives |
| `f9be0dfc3c06a36a0888f8b4bf540b09333330aa` | 2026-12-09T19:24:48Z | test(studio-controls): align catalog contracts to unified primitives |
| `653e0044a59bb78a320d12660226412051eff43c` | 2026-12-09T19:24:51Z | test(studio-controls): align catalog contracts to unified primitives |
| `d2feb0c416a5070f2032226f936477eac160c18f` | 2026-12-09T19:25:12Z | chore(studio-catalog): remove unused retired variant state |
| `2c1a5e5a707376e8e8550dc394f7967885ae7acc` | 2026-12-09T19:25:16Z | chore(studio-catalog): remove unused retired variant state |
| `19f708a983303f177cd48fd32aeedf65a703d046` | 2026-12-09T19:25:32Z | refactor(studio-catalog): show all slider layouts at all sizes |

#### PR #22: PR #22 commits (first commit inherited from #21; remaining three postdate #21 merge)

| Full commit SHA | Committer timestamp (UTC) | Commit subject |
|---|---|---|
| `19f708a983303f177cd48fd32aeedf65a703d046` | 2026-12-09T19:25:32Z | refactor(studio-catalog): show all slider layouts at all sizes |
| `b49285a5beee7812eafea0223091b5d2d91eaf90` | 2026-12-09T19:25:47Z | refactor(studio-catalog): show all counter layouts at all sizes |
| `b1300fca67da3014de02d25486bea65f6dbcb0a9` | 2026-12-09T19:26:22Z | fix(studio-controls): preserve side-layout counter value styling |
| `4cc95716aeea2d5e02092f46d74adca2dcf88a89` | 2026-12-09T19:26:29Z | test(studio-controls): assert shared counter layout value styling |

#### PR #31: Post-#30 merge branch commits

| Full commit SHA | Committer timestamp (UTC) | Commit subject |
|---|---|---|
| `869d37bbfcb50505f523dd33a45345d3cfc4dc35` | 2026-12-09T21:55:15Z | docs(studio-hub): reflect the 2026-12-09 design changes in the confirmed primitive library |
| `6261c14ba1210534ab2b7a14e5a7936cdd23f5f9` | 2026-12-09T21:57:37Z | fix(studio-hub): keep the spectrum gallery description the layout guard asserts |

#### PR #39: Post-#37 merge branch commits

| Full commit SHA | Committer timestamp (UTC) | Commit subject |
|---|---|---|
| `99f3ae87c9525d1b4150bf018326515263c14639` | 2026-12-10T08:17:22Z | feat(settings): expose Gemini key status from context and show it with a Test action |
| `442eec4380f60f7b37a7d23a7b82a56b642d3a56` | 2026-12-10T22:21:12Z | docs(ai-platform): record model floor (3.5 Flash-Lite and 3.5 Flash, no 3.1) and BYOK special-permission policy |
| `da0e65d0ba6c0f0d526d3796daa41a6310d8b3be` | 2026-12-11T02:09:25Z | docs(ai-platform): plans, pricing, credits, specialty accounts, referrals, demo accounts, UI component designs, and decision log |

### 10.2 Ancestry conclusions

- **#20 → #21:** all 48 commits listed for #21 have committer timestamps after #20's merge time (2026-12-09 19:15:38Z). They are genuine post-merge development commits on the reused source branch, not 48 inherited PR #20 commits.
- **#21 → #22:** PR #22's first commit, `19f708a983303f177cd48fd32aeedf65a703d046`, is the final commit already present in PR #21. The remaining three commits (`b49285a5beee`, `b1300fca67da`, `4cc95716aeea`) postdate #21's merge at 19:25:34Z and are the true follow-up delta.
- **#30 → #31:** both #31 commits postdate #30's merge at 21:39:35Z; these are genuine post-merge documentation/catalog follow-ups.
- **#37 → #39:** all three #39 commits postdate #37's merge at 08:11:20Z; these are genuine post-merge implementation/policy/UI follow-ups.
- **#15 → #24 → #25:** #24's seven-commit PR list includes a base-branch merge commit and commits both before and after #15 merged. Only commits after #15's 19:26:30Z merge are eligible as post-#15 work. #25's one commit postdates #24's 19:32:58Z merge and is a post-#24 follow-up. Do not count all seven #24 commits as post-#15 commits.
- **#17 → #18:** #17 was not merged. Shared branch ancestry does not create a post-merge event for #17; #18 is the merged successor.
- **#32 → #33:** #33 is a stacked PR targeting #32's branch. It is not an independent source-branch continuation after #32's merge.

### 10.3 Remaining PR commit-list coverage and hard limit

The same paginated PR-commits endpoint was successfully enumerated for PRs #2–#40 (all first pages returned the PR-reported commit count, with each PR at or below 100 commits). PR #1 is exceptional: GitHub reports 9,005 commits, while the first page returns 100. PR #1 is closed without merge and is a donor/source branch, not a merged feature. Its remaining 8,905 commits are not post-merge commits; a complete donor-history export would require pages 2–91 and should be treated as a separate donor audit.

The exhaustive merged-PR commit membership can therefore be reconciled from the per-PR commit endpoints, but **post-merge branch history for an individual branch that has no later PR cannot be inferred from PR membership alone**. Deleted/renamed source refs and commits made outside PRs require a ref/commit graph export. This document does not claim that every historical branch ref still exists or that all branch-only commits were recoverable from the PR commit lists.

### 10.4 Corrected verification boundary

Earlier versions of this audit described the paginated commit-list endpoint as unavailable. That statement is superseded: the GitHub REST API was reachable through the repository fetch action, and PR commit pages were enumerated. The remaining limitation is specifically PR #1's 9,005-commit donor history and historical source-ref reachability, not the PR commits endpoint itself.


### 10.5 Macro AI branch post-merge delta: #15 → #24 → #25

PR #15 merged at 2026-12-09 19:26:30Z. The exact PR #24 commit list was checked, and timestamps separate pre-merge work from true follow-up work:

| Full commit SHA | Committer timestamp (UTC) | Subject | Classification |
|---|---|---|---|
| `d40a2ccda635a97d37457629ec0f686314e18e18` | 2026-12-09T19:27:02Z | feat(onboarding): resumable first run with labelled sample mode | Post-#15 feature commit |
| `e24672a51afa2a9d269d0db4311c0c59c2c10c48` | 2026-12-09T19:29:49Z | feat(analytics): one canonical ingestion path with freshness and provenance | Post-#15 feature commit |
| `713826f95fb89ad123754433ca362587e53192b9` | 2026-12-09T19:29:57Z | Merge remote-tracking branch 'origin/fix/studio-controls-regression-recovery-2026-10-31' into agent/macro-11-7-10-13-15-2026-12-09 | Merge-base synchronization commit after #15; not a feature commit |
| `f43767f40875804ae0885d74fe214ac0e13dc475` | 2026-12-09T19:34:46Z | feat(brain,projects): certify Brain first run and make projects durable | Post-#15 feature commit |

PR #24 merged at 2026-12-09 19:32:58Z. PR #25's sole commit is the following post-#24 feature commit:

- `f43767f40875804ae0885d74fe214ac0e13dc475` — 2026-12-09T19:34:46Z — feat(brain,projects): certify Brain first run and make projects durable.

**Corrected count:** #24's seven commits are not seven post-#15 commits. The post-merge feature delta is the onboarding commit and analytics ingestion commit; a third later commit is a merge synchronization. #25 contributes one post-#24 feature commit.
