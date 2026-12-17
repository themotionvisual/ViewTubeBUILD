# ViewTube Studio Design Plugin — Implementation Plan

Nov 24, 2026 · @Conor

## Goal and scope

This plan turns the 25 improvement ideas for the `viewtube-studio-design` plugin into seven phases and a stack of small PRs. Phases 0–4 remove drift, connect the plugin to the repo's real gates and governance, and make it self-validating. Phases 5–6 add new capabilities and documentation.

**In scope:** `docs/plugins/viewtube-studio-design/`, the mirrored steward skill in `.claude/skills/` and `.codex/skills/`, new files under `scripts/audit/`, new `package.json` scripts, one `docs/registry.json` entry, and one CI workflow.

**Out of scope:** Studio product code under `src/studio-ui/`. The one exception is idea 25 (touch-target hit areas), which changes primitive behavior and therefore needs an explicit approval before any code is written.

**Evidence base:** the plugin as it stands on branch `fix/studio-controls-regression-recovery-2026-10-31` at `ac3237e` (2026-11-17). Findings marked verified in the idea list were checked against that tree.

| Phase | Ideas | Outcome | Size | Depends on |
| --- | --- | --- | --- | --- |
| 0. Preflight | — | Branch state, canonical copy and existing tooling confirmed; ideas logged | S | — |
| 1. Drift and duplication | 1–6 | One source per fact; stale links, counts and versions removed | M | 0 |
| 2. Repo integration | 7–12 | Skills name real gates, follow governance, persist to real homes | M | 1 |
| 3. Validation and CI | 13–16 | Plugin checked on every PR; triggers tested; worked examples committed | L | 1 |
| 4. Instruction controls | 17–18 | Stable instruction IDs, generated inventory, presets | M | 3 |
| 5. New capabilities | 19–22 | Release readiness, exception steward, token impact, API compatibility | L | 2, 3 |
| 6. UX and accessibility | 23–25 | Quickstart, contrast matrix, hit-area audit | M | 3 |

Size is relative effort: S under a day, M a few days, L about a week or more including review.

## Ground rules

These come from the repo's own `CLAUDE.md` and from the plugin's guardrails. Every phase follows them.

- **Feature branches and small PRs only.** Never work on `main`. Split the work into a stack of small PRs, not a long-lived integration branch.
- **Convergence first.** Before creating any new script, skill or document, record an "Existing Work Checked" note using `docs/governance/CONVERGENCE.md` and the Ideas Registry. Extend what exists before adding anything.
- **No parallel systems.** The plugin stays a skills and workflow package. It gets no token store, registry, test database or background monitor of its own.
- **One authority per fact.** Where a value lives in `tokens.ts`, `palette.ts` or `docs/registry.json`, the plugin links to it or is tested against it. It never keeps a free-standing copy.
- **Generated files come from their generator.** Any file produced by a script is regenerated and diff-checked, never hand-edited.
- **Lint debt is a baseline, not a regression.** `npm run lint:runtime` already reports about 1,800 errors on `main`. New files must be clean; existing debt is left alone.
- **Honest status.** Each PR states what was run and observed, and lists what was not verified.

**Working constraint for this plan.** The current session has read-only access to the repo and cannot push or open PRs. Until GitHub is linked, each phase is delivered as a patch or a set of changed files for the owner to apply on a branch.

## Phase 0 — Preflight

Phase 0 settles the questions that decide every later step, before any file changes. It produces notes, not code.

- [ ] **Confirm where the plugin lives.** The fetch was shallow, so it is unknown whether this branch is merged. Check `git branch -r --contains` for the plugin path. If it is not on `main`, the first PR lands it there.
- [ ] **Diff the three steward copies.** Compare `docs/plugins/viewtube-studio-design/skills/viewtube-studio-design/SKILL.md` against `.claude/skills/` and `.codex/skills/`. All three differ today. Record each difference and whether it is newer repo-side work or older drift.
- [ ] **Find existing tooling to extend.** Search `scripts/` for any skill-sync or skill-lint script, and read `.claude/skills/viewtube-skill-authoring`, `viewtube-skill-finder` and `viewtube-verification-chancellor` for conventions and overlap.
- [ ] **Find the registry and docs validators.** Identify which command validates `docs/registry.json` entries, and which workflow runs `test:studio-controls`, so the new check is added in the right place.
- [ ] **Check accessibility tooling.** Look in `package.json` for `axe-core`, `@axe-core/playwright` or Playwright, which decides how idea 24 is built.
- [ ] **Log the ideas.** Add the 25 ideas to the Ideas Registry as grouped entries, one per phase, each with its Existing Work Checked note.
- [ ] **Record a baseline.** Run `npm run test:studio-controls` and note the result, plus the current `lint:runtime` error count, so later PRs are compared against known numbers.

**Gate to leave Phase 0:** the canonical-copy decision, the base branch and the CI location are written down, and the baseline is recorded.

## Phase 1 — Fix drift and duplication (PR 1)

Phase 1 removes every place where one fact is stated twice, and every link that no longer resolves. It is the cheapest phase and the most valuable, because every later phase builds on it.

| Idea | Change | Files | Done when |
| --- | --- | --- | --- |
| 1. Single-source steward skill | Merge the three differing copies into the canonical one chosen in Phase 0, then generate the others from it. Add `scripts/sync-studio-design-skill.mjs` with a `--check` mode. | `skills/viewtube-studio-design/SKILL.md`, `.claude/skills/viewtube-studio-design/SKILL.md`, `.codex/skills/viewtube-studio-design/SKILL.md` | `--check` exits 0 and fails on any manual divergence |
| 2. One manifest | Keep `.codex-plugin/plugin.json` as the source and generate `plugin.json` from it in the same script. | `plugin.json`, `.codex-plugin/plugin.json` | Both parse and are byte-equal after generation |
| 3. Fix source-of-truth links | Replace the `consolidated-feature-integration/...` and commit-pinned URLs with repo-relative `docs/ui/...` paths. Tell agents to resolve authority through `docs/registry.json`. Keep pinned SHAs only in a clearly marked history note. | `references/source-of-truth.md` | Every path in the file exists on the branch |
| 4. No hard-coded token values | Remove the size-tier and opacity numbers from the steward skill, or keep them with a consistency test against `src/studio-ui/tokens.ts`. Settle the "Mini typography" example: confirm whether that contradiction is still open. | steward `SKILL.md`, new `scripts/audit/studio-design-skill-tokens.test.mjs` | Test fails if the skill and `tokens.ts` disagree |
| 5. One evidence vocabulary | Create one reference that defines the finding labels and the verification levels and maps one to the other. Replace the copies in about seven files with a link. | new `references/evidence-vocabulary.md`, plus the files that repeat it | No skill defines its own label set |
| 6. No hand-kept counts or versions | Add `CHANGELOG.md`. Replace "35 files" and the repeated "0.6.0" with a pointer to the manifest or changelog. | `COLLECTION-README.md`, `README.md`, `docs/design-spec.md`, `docs/implementation-plan.md` | Version appears only in the manifest and changelog |

**Order inside the PR:** Phase 0 decisions, then idea 1 and 2 (the sync script), then 3–6. Land the sync script first so the later edits are made once and propagated.

**Risk to manage:** the repo-side copies may contain newer edits than the plugin snapshot. Merge differences by hand; do not overwrite one copy with another.

## Phase 2 — Connect to the repo's gates and governance (PR 2)

Phase 2 makes the plugin use the machinery the repo already has. Today the plugin mentions the real test commands twice in total and mentions the governance system not at all.

| Idea | Change | Files | Done when |
| --- | --- | --- | --- |
| 7. Name the real gates | Add a reference mapping each skill to the commands it should run: `studio:tokens`, `test:studio-controls`, `test:studio-primitive-registry`, `test:studio-public-export-catalog`, `certify:studio-components`. | new `references/verification-commands.md` | Every command named exists in `package.json` (enforced in Phase 3) |
| 8. Follow the governance system | Add a step zero to the Command Center: Existing Work Checked, using Convergence Governance. Route findings to the Task Index through Task Authority. Link the governance docs rather than copying them. | `skills/viewtube-design-command-center/SKILL.md` | The Command Center names the governance skills and docs by path |
| 9. Register the plugin | Add an entry to `docs/registry.json` with id, path, class, status, concern and owner, matching the schema of existing entries. | `docs/registry.json` | The registry validator from Phase 0 passes |
| 10. Real home for corrections | Replace the task-local ledger with the destination Task Authority prescribes. Align the correction record template with that task schema. New regression tests go under `scripts/audit/`. | `skills/viewtube-correction-intelligence/`, `references/correction-record.md` | A correction can be filed and found without a plugin-private store |
| 11. Use the certification capture | Read `scripts/capture-studio-component-certification.mjs`. Document its output location and make Browser/Pixel Verification and Visual Diff Triage consume it. Define baseline naming. | `skills/viewtube-browser-pixel-verification/`, `skills/viewtube-visual-diff-triage/` | Both skills cite the script and a baseline convention |
| 12. Start from generated inventories | Primitive Engine and the Relationship Explorer begin from the registry test and the import-inventory audit instead of manual searching. | `skills/viewtube-primitive-engine/`, `skills/viewtube-component-relationship-explorer/` | Both skills name the commands that produce their starting data |

**Dependency:** this PR needs the Phase 0 findings on the registry validator and the correction destination. It can be reviewed independently of Phase 3.

**Guardrail:** do not copy governance text into the plugin. Link to `docs/governance/` so the repo stays the single authority.

## Phase 3 — Validation and CI (PR 3)

Phase 3 makes the plugin check itself. Today `implementation-plan.md` lists its validation steps as unchecked boxes and no workflow touches the plugin.

| Idea | Change | Files | Done when |
| --- | --- | --- | --- |
| 13. Plugin validator in CI | Add `scripts/audit/studio-design-plugin.test.mjs`, run with `node --test`. It checks that manifests parse and match, each skill's `name` equals its folder, descriptions are present, relative links resolve, every `npm run` and repo path named in the plugin exists, and the sync check from Phase 1 passes. Add `test:studio-design-plugin` to `package.json` and run it in CI, filtered to the plugin and mirrored skill paths. | new test, `package.json`, the workflow identified in Phase 0 | Test passes on the branch and fails when a link, name or path is broken on purpose |
| 14. Trigger tests | For each skill, rewrite the description as "Use when… / Not for…" and add 3 should-trigger and 2 should-not-trigger prompts in `evals/trigger-prompts.json`. Pay most attention to the overlapping groups: visual-intelligence, visual-reverse-engineering and visual-diff-triage; unified-audit and health-review; correction and regression intelligence. | each `SKILL.md` frontmatter, new `evals/` | Prompts routed correctly in a manual run; misroutes are listed |
| 15. Consolidation decision | Using the trigger results, write a decision record on which skills to merge. Do not merge in this PR. Keep skill names stable, and use short redirect stubs if any are merged later. | new `docs/consolidation-decision.md` | Each overlapping pair has a keep or merge verdict with evidence |
| 16. Worked examples | Run four skills on real Studio work: a token trace, a state matrix for one primitive family, a migration plan for one consumer, and a visual diff of a recent regression. Store each result with its evidence levels. | new `references/examples/` | Each example states what was run, observed and not verified |

**Sequencing:** 13 first, since it protects every later edit. 14 and 15 follow. 16 needs a runnable browser and the dev server on `:5173`, so it can land as a follow-up PR without blocking the rest.

**CI note:** keep the new job path-filtered so it does not add time to unrelated PRs.

## Phase 4 — Instruction controls (PR 4)

Phase 4 makes the instruction-controls skill reliable. It tells agents to "build IDs deterministically from source path plus heading", but no IDs exist in any skill file, so each agent has to invent them from prose.

**Idea 17 — Stable instruction IDs and a generated inventory**

1. Define an annotation convention in `viewtube-agent-instruction-controls`, for example `<!-- id: CMD-ROUTING-01 class: CONFIGURABLE -->` placed above each rule.
2. Annotate the two densest files first: the Command Center and the steward skill. Then annotate the specialists.
3. Add `scripts/studio-design-instruction-inventory.mjs` to parse the annotations and write a generated inventory table. Check it in and diff-check it, as `studio:tokens` does for generated CSS.
4. Extend the Phase 3 validator: IDs are unique, class is one of `LOCKED`, `REQUIRED`, `CONFIGURABLE`, `OPTIONAL`, and no host or platform rule is annotated as toggleable.
5. Update the controls skill to read the generated inventory when present and to fall back to reading the files, reporting any gap.

**Idea 18 — Preset profiles**

1. Add `references/presets.md` with four profiles: quick fix, page redesign, primitive build and release gate.
2. Each preset lists only instruction IDs, and only `CONFIGURABLE` or `OPTIONAL` ones.
3. Add a validator check that every preset ID exists and none targets a `LOCKED` or `REQUIRED` rule.

**Done when:** the inventory regenerates with no diff, the validator passes, and a sample task shows a preset applied with locked rows still locked.

**Guardrail:** task overrides stay conversational and task-scoped. Nothing here adds persistence.

## Phase 5 — New capabilities (PRs 5a–5d)

Phase 5 adds four capabilities, each as its own PR so any one can be dropped or reverted. Each starts with an Existing Work Checked note, because two of them may overlap with skills that already exist in `.claude/skills/`.

| Idea | What it adds | How it is built | Overlap to resolve first | Done when |
| --- | --- | --- | --- | --- |
| 19. Release Readiness Review | A launch gate that combines contract, UX, accessibility, test, responsive and visual evidence into one coverage matrix with blockers and not-verified items. | A new skill that runs the gates from `verification-commands.md` and reads the known lint-debt baseline, so existing `static-quality` failures are not reported as new. | `viewtube-verification-chancellor` already exists. Decide whether this extends it or is a thin Studio-specific adapter. | Produces a matrix for one real branch |
| 20. Design Decision and Exception Steward | Add, review and expire entries in the exception index, each with owner, scope, test and review trigger. | A new skill plus `scripts/audit/studio-exception-index.test.mjs` that fails when a row lacks an owner, a test or a review date. | None found yet; confirm in Phase 0. | Test passes on the current index or lists real gaps |
| 21. Token-change impact report | When `tokens.ts` changes, list the affected consumers and generated CSS. | A local script, `scripts/audit/studio-token-impact.mjs`, that takes a base ref, diffs token keys and uses the import inventory to find consumers. A PR workflow comes later, if wanted. | Reuse the import-inventory audit; do not build a second graph. | Correct report for a known past token change |
| 22. Primitive API compatibility audit | Detect breaking changes to exported primitives before rollout. | A script using the TypeScript compiler API to compare `src/studio-ui/index.ts` exports and prop types between two refs, classifying each change. | Reuse the public-export catalog test. | Flags a deliberate breaking change in a fixture |

**Order:** 20 and 21 first, since they extend existing documents and scripts. 22 next. 19 last, because it depends on the Phase 2 command map and on the overlap decision.

**Approval gate:** any change to contract, API or behavior that these tools recommend still needs explicit approval. The tools report; they do not decide.

## Phase 6 — UX, docs and accessibility (PR 6)

Phase 6 makes the plugin easier to use and adds measurable accessibility checks.

**Idea 23 — Quickstart in the README.** Add a one-page "which skill, when" section with a decision tree and three or four worked flows, each with an example prompt and the expected output. Add default prompts for Creative Design and Implementation, which the manifests lack. The manifest already carries seven prompts, so adding two stays within what the host accepts today; confirm that when the PR is built.

**Idea 24 — Contrast matrix and axe checks.**

1. Write `scripts/audit/studio-palette-contrast.mjs`, which reads the pairs in `src/studio-ui/palette.ts` and computes WCAG contrast ratios for each theme pair in the resting and focused states. Use 4.5:1 for text and 3:1 for UI strokes and glyphs.
2. Output a markdown matrix and exit non-zero only for pairs on a documented allow-list that has regressed. Pre-existing failures are reported, not blocked.
3. If Phase 0 finds `axe-core` or `@axe-core/playwright` in the repo, add an axe run to the browser-verification skill with the exact command. If not, document it as not available rather than adding a dependency inside this PR.
4. State in the skill that these checks are partial and are not WCAG certification.

**Idea 25 — Hit-area check for small tiers.** Mini is 20px and Micro is 12px, well under common touch-target minimums. The steward skill says to keep the visible geometry and enlarge the hit area, but nothing tests it.

1. Add a hit-area row to the interaction-state matrix and to the verification skill.
2. Write a Playwright check that records each primitive's rendered bounding box and its clickable area at each tier.
3. Report the results only. Do not change primitives in this PR.
4. If the results justify a fix, open a separate proposal. The technique (padding, pseudo-element or wrapper) changes component behavior and needs approval first.

**Done when:** the README quickstart is reviewed, the contrast matrix runs on the current palette and the hit-area report exists for all five tiers.

## Verification and rollout

Each PR is small, independently revertible, and carries its own verification. Phases 1–4 are documentation and scripts, so no Studio runtime inspection is needed. Phase 3 item 16 and Phase 6 item 25 do need the dev server and a browser.

| PR | Scope | Must pass before merge |
| --- | --- | --- |
| 1 | Ideas 1–6 | Sync `--check`, token consistency test, link and path check, `git diff --exit-code` after regeneration |
| 2 | Ideas 7–12 | Registry validator, every named command exists in `package.json`, Existing Work Checked note present |
| 3 | Ideas 13–16 | `test:studio-design-plugin` green and shown to fail on a deliberately broken link, trigger-prompt results recorded |
| 4 | Ideas 17–18 | Inventory regenerates with no diff, ID and preset checks pass |
| 5a–d | Ideas 19–22 | Each tool's own test, plus a run against one real branch or past change |
| 6 | Ideas 23–25 | Contrast matrix output reviewed, hit-area report produced for five tiers, README quickstart reviewed |

**Process for every PR**

1. Cut a feature branch from `main`, then push early to get the preview.
2. Stage exact paths. Never `git add -A`.
3. Run `/codebase-audit-pre-push` before pushing.
4. Run `npm run test:studio-controls` once per PR to confirm nothing regressed against the Phase 0 baseline.
5. Merge deliberately, because merging to `main` is the production deploy.

**Preview quota:** each pushed branch provisions a Neon database branch, and the free plan caps the org at 10. A stack of 6 to 9 open PRs can hit that cap and fail deployments with "Resource provisioning failed" and no build logs. Merge or close PRs promptly and clear archived `preview/*` branches.

**Version and changelog:** record Phases 1–4 as 0.7.0 and Phase 5 as 0.8.0 in `CHANGELOG.md`, subject to the open decision below.

**Rollback:** revert the single PR. The sync and validator scripts make any partial state visible, because the check fails when copies diverge.

## Risks and open decisions

Six decisions need an answer before or during Phase 0. Each has a recommended default so work can start without waiting.

| # | Decision | Recommendation | Needed by |
| --- | --- | --- | --- |
| 1 | Which copy of the steward skill is canonical: the plugin snapshot or `.claude/skills/`? | The plugin snapshot, because the collection README says it is refreshed from the published plugin release. Merge repo-side differences into it by hand first. | Phase 1 |
| 2 | Is this branch already merged into `main`? | Unknown. If not, land the plugin on `main` before PR 1, or base the stack on this branch. | Phase 0 |
| 3 | Where do correction records live? | Whatever Task Authority prescribes, with regression tests under `scripts/audit/`. No plugin-private store. | Phase 2 |
| 4 | Is Release Readiness a new skill or an extension of `viewtube-verification-chancellor`? | Extend or wrap the chancellor if its scope already covers release gates. | Phase 5 |
| 5 | Which technique fixes small-tier hit areas? | Decide after the Phase 6 report, not before. | Phase 6 |
| 6 | Version numbering for the changes | 0.7.0 after Phase 4 and 0.8.0 after Phase 5. | Phase 1 |

**Risks**

- **Changes overwritten on the next plugin refresh.** The repo copy is a snapshot of a published plugin release. If edits are made only in the repo, a later refresh from the plugin source can erase them. Every PR needs a matching update to the plugin source, or the sync direction in decision 1 must be fixed first.
- **Overwriting newer repo-side edits.** The three steward copies differ and it is not yet known which differences are intentional. Diff and merge by hand.
- **CI cost and noise.** The new job must be path-filtered, and must not be conflated with the known `static-quality` failures from lint debt.
- **Skill churn.** Rewriting descriptions in Phase 3 changes when skills trigger. Run the trigger prompts before and after, and keep skill names stable.
- **Generated-file conflicts.** Several PRs regenerate the inventory. Merge in order and regenerate after each rebase.
- **Preview quota.** A long stack can exhaust the Neon branch cap, as described above.
- **Scope creep into product code.** Ideas 22 and 25 can lead to primitive changes. Those stay separate proposals with approval.
