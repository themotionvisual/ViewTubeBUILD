# Shared focus contract — toggles, counters, bar, sliders

- Receipt: R-2026-12-06-28
- Status: CLOSED
- Tasks: STUDIO-28, STUDIO-29
- Branch/Commit: fix/studio-controls-regression-recovery-2026-10-31 @ pre-pass

## Pre-work (write and save BEFORE editing code)

Prompt (verbatim):
> update the following : Arrow toggle side toggle double side toggle studio counter side counter left word counter left counter double split word counter should all use the same black text and secondary outline stroke focus modes system from a single design import source. The bar toggle and both sliders should import the secondary outline stroke from the same source.

Target:
- Single import source for black focus text + secondary outline on listed toggles/counters
- Bar toggle + both sliders use secondary outline from same source
- Remove competing primary (pair-a) focus rings on counter rail buttons

Existing authorities read:
- docs/ui/studio-work/AGENT_PROMPT.md
- src/studio-ui/tokens.ts (STUDIO_FOCUS_INTERACTION_TOKENS)
- src/styles/studio-control-shared-focus-contract.css (already present + imported in entry)
- src/styles/studio-control-system.css (still has outline: 2px solid var(--pair-a) on counter buttons)

Existing work checked:
- Shared focus contract file and entry import already on branch
- Word-counter focus text already uses --vt-studio-focus-text-color
- Residual divergence: system.css counter button focus-visible primary ring

Convergence decision:
- Keep studio-control-shared-focus-contract.css as sole selector contract
- Kill residual pair-a rings via corrections layer (loads last) rather than rewriting 319KB system.css

Files likely affected:
- src/styles/studio-control-corrections-10-31.css
- (optional) scripts/audit if assertions need update

Acceptance criteria:
- No `outline: 2px solid var(--pair-a)` on .vt-studio-counter / side-counter focus-visible buttons
- Shell focus outline uses --vt-studio-focus-outline-stroke + secondary color
- Focus text uses --vt-studio-focus-text-color (#000)
- Bar + double-split + left-word slider focus-within use shared secondary outline

Verification to run:
- grep for pair-a counter focus rings = none
- audit scripts for focus contract when available
- Runtime before/after screenshots of counter + bar + slider focus (pending)

Known blockers:
- Screenshot analysis not yet available in this agent session

## Post-work (fill when done; set Status: CLOSED)

Canonical owner: src/styles/studio-control-shared-focus-contract.css (tokens: STUDIO_FOCUS_INTERACTION_TOKENS in tokens.ts)
Files changed: studio-control-corrections-10-31.css (aa0bce8, remove counter rail pair-a rings); scripts/audit/studio-controls-requested-change.test.mjs (assertions now target the shared contract; my earlier no-outline "counter-style" change was superseded by the shared contract and its test rewritten).
Before/after screenshots: harness render f11.png (scratchpad) opened: all nine controls rendered; focused arrow toggle showed the coral secondary outline on the shell and black MID text (mid-fade in the capture).
Tests/build/runtime evidence: Playwright focus probe over arrow, side, double-side, bar, counter, side counter, left counter, double split slider, left word slider: each shows exactly one outline on the shell, color rgb(255,127,107) (secondary), width 1px at DPR1 (1.95px source rounds down; open "minimum 2px" decision). Text fill rgb(0,0,0) on toggles and counters. Double split slider value text is not black (sliders were only asked to share the outline). studio-controls-requested-change.test.mjs 10/10.
Fixed: single source for outline/text; bar toggle and both sliders share the outline.
Remaining: double-split slider value text color not unified; sub-2px outline rounding at DPR1; viewport widths/phone and disabled states not exercised.
Blocked/at-risk: none.
Exact next action: decide minimum outline width; then close STUDIO-28/29 ledger as done after phone-width check.
