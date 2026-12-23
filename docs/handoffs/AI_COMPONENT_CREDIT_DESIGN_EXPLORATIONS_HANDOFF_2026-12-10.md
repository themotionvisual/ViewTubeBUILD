# Handoff: AI component and credit design explorations

Date: 2026-12-10
Status: EXPLORATORY. Documentation only. Not production certification.
Default branch at time of writing: `fix/studio-controls-regression-recovery-2026-10-31`

## Scope

This note records design exploration work done in one working session. It changes no runtime code, CSS, tokens, catalog files or tests. The HTML artifacts themselves are NOT in this PR (see "Artifacts").

## Artifacts (kept outside the repo for now)

| File | Designs | Notes |
| --- | --- | --- |
| viewtube-credit-tanks-50-designs.html | 50 | Credit tank explorations |
| viewtube-credit-meter-10-designs.html | 10 | Credit meter explorations |
| viewtube-credit-meter-50-designs.html | 50 | Credit meter explorations |
| viewtube-ai-components-4-designs-batch-1.html | 80 | 20 components x 4 designs |
| viewtube-ai-components-4-designs-batch-2.html | 120 | 30 components x 4 designs (settings, account, plans, usage, notices) |
| viewtube-ai-components-4-designs-batch-3.html | 120 | 30 components x 4 designs (Brain evidence, chat, style, autonomy, learning) |
| viewtube-ai-components-4-designs-batch-4-final.html | 32 | 8 internal operator tools x 4 designs |
| viewtube-ai-all-designs-merged.html | all of the above | Tabbed wrapper; each source embedded unchanged in its own sandboxed frame |

Component batches total 352 standalone designs. Each design has its own markup and hard-coded demo values and shares only the Studio Controls design system (tiers, palette pairs, split shells).

## Known conflicts and cautions

1. Stroke color. The Dec 9 Global Defaults document says VT12 palette-driven text, strokes and borders with no black widget text, strokes or borders. Current `tokens.ts` and `studio-control-system.css` contain black styling. The explorations offer a toggle that defaults to black strokes (requested for one experiment) and a VT12 palette option. Neither is endorsed here.
2. File title. The credit tanks file title implies the correct AI tank design is included. That claim is not established. Rename before any commit or sharing.
3. Production props. Production component props were not audited against these designs.
4. Internal tools. Batch 4 shows operator-only surfaces (margin, provider cost, rate catalog, kill switches). They must stay behind an admin route with its own permission, be excluded from user bundles, and have a test that user APIs omit these fields. Simulator pack sizes and the margin formula come from the internal credit plan; all other numbers are placeholders.
5. Historical donor. Several Brain ideas come from the September Brain frontend design (PR #241), which the repo treats as a historical donor, not current authority.

## Not verified

- No browser testing, layout or overflow checks, screenshots or accessibility audit.
- Syntax checks and stub renders only.
- Each design shows its ready state only. Loading, empty, partial, stale, error and unauthorized states are not covered.
- Interactivity is minimal; only a few Batch 4 designs have local demo state.

## Open PRs observed on 2026-12-10

| PR | Head branch | Base | State | Subject |
| --- | --- | --- | --- | --- |
| 38 | agent/studio-controls-cpl-parity-phase-0-2-2026-12-10 | default | draft | CPL parity plan, decisions, probe and static checks. Nothing executed. |
| 39 | feat/ai-credit-charge-and-tier-policy-2026-12-09 | default | draft | Key status wiring, model floor and BYOK policy, plans and credits specs, UI component designs |
| 10 | docs/partners-strategic-resources-release-2026-12-09 | default | open | Partnerships and Strategic Resources domain |
| 4 | agent/sovereign-domain-registration-studio-controls-beta-refresh-2026-12-09 | default | open | Its body says it was reconciled in sections and closed as superseded, not merged. Branch kept for provenance. |

Other unmerged branches (about 30 were listed on 2026-12-10, including agent/*, audit/*, ai-brain-* and Features/Tokens/Grok) were NOT reviewed for this note. Do not merge them wholesale; PR 4 records that diverged branches should be reconciled in bounded sections.

## Adding the artifacts later

```
git switch -c <new-branch> origin/fix/studio-controls-regression-recovery-2026-10-31
mkdir -p docs/design-explorations
cp viewtube-ai-all-designs-merged.html docs/design-explorations/
git add docs/design-explorations && git commit -m "docs(design): add merged AI and credit design explorations (exploratory)"
git push -u origin <new-branch>
```

## Suggested next steps

1. Decide the stroke contract (black vs VT12) before any production use.
2. Fix or rename the credit tanks file title.
3. Open the HTML in a browser and check layout, overflow and tiers.
4. Add missing states (loading, empty, partial, stale, error, unauthorized) for any design that advances.
5. Audit production component props before mapping any design to code.
