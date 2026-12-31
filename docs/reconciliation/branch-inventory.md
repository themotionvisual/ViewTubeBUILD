# Branch inventory

Snapshot: 2026-12-24 UTC. Repository: `ViewtubeConor/Viewtube`.

- Default branch: `fix/studio-controls-regression-recovery-2026-10-31`.
- Recovery head: `2efaead19e1ff11a93d7c4386ba166726aaf41a7`.
- `main` head: `fad73a4c7e39e50049e3bcafd870bb04123d1daf`.
- Remote branch refs enumerated: **1,722** across 18 pages.
- Distinct branch head SHAs: **1,695**; duplicate-head refs: **27**.
- Branch refs include substantial historical work and many parallel feature/fix branches. Ref count is not a count of unique changes.
- Tags: the connected GitHub read endpoint rejected tag-list endpoints; tag inventory remains outstanding. No tags were created.
- Open PRs: #346, #268, #257, #252, #185, #158. Their base branches differ; see `branch-disposition.md`.
- Production repo `themotionvisual/ViewTubeBUILD` has default `main` at `96a486ba240fc3cd4eb8cc9c2cf2773ab08c0c74`; current connection is read-only.
- `ViewtubeConor/ViewTubeBUILD` is writable, default `main`; its main is 12 commits behind production main, with production main as its ancestor.

## Baseline comparison

- Merge base of Viewtube main and recovery: `5004a602e4af3b21bc89632f3e6dcda00f9e596a`.
- Recovery is **904 commits ahead** and **35 commits behind** Viewtube `main`; histories diverged.
- The compare response includes `.env.billing.example` among changed paths. Per policy, no `.env*` file may be read, copied, modified, or committed.

## Inventory limitations

This is a numerical and baseline inventory, not a completed branch-by-branch ancestry classification. The 1,722 branch names and SHAs must still be classified against both baselines, along with all PR pages and tag refs, before claiming Step 0 complete.
