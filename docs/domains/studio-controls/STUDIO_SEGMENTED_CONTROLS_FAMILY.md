# Studio Segmented Controls Family

**Date:** 2026-12-15  
**Updated:** 2026-12-18  
**Domain:** Studio Controls  
**Kind:** Primitive family / implementation record  
**Status:** Four text-bearing variants now use adaptive longest-label-first ordering and intrinsic-width wrapping; icon-only five-option variant remains fixed-width. Automated and browser certification pending

## Family

Four production primitives share one implementation and styling contract:

| Primitive | Selection behavior | Layout |
|---|---|---|
| `StudioSegmentedButton` | Single-select | Standard |
| `StudioSegmentedMultiSelect` | Independent multi-select | Standard |
| `StudioSplitLeftSegmentedButton` | Single-select | Split-left icon rail |
| `StudioSplitLeftSegmentedMultiSelect` | Independent multi-select | Split-left icon rail |
| `StudioSegmentedIconButtonGroup` | Single-select, exactly five options | Compact icon-only square faces, content width |

Each option accepts a value, visible label, optional `labelText` (for custom React labels), icon and disabled state. Both controlled and default/uncontrolled selection props are supported. All four controls expose accessible group labels and pressed state on each option.

## Adaptive text-bearing arrangement

All four text-bearing variants use the same adaptive arrangement by default:

- Options are stably sorted by visible label length, longest first. Equal-length labels retain their supplied order.
- Each option keeps its complete label; text is not truncated, clipped, or replaced with an ellipsis.
- If a single label is wider than the entire available row, its text may wrap within that option rather than overflow or disappear.
- Options use intrinsic text width and wrap onto additional rows when the available container width is exhausted. The longest labels are therefore prioritized on the first row, with shorter labels following.
- Rows have zero vertical gap and controls have zero vertical margins. Each option retains its own value, disabled state, and single/multi-selection semantics after sorting.
- `autoArrange={false}` is an explicit opt-out for cases where supplied order carries semantic meaning. Custom React labels can provide `labelText` for deterministic sorting.
- The SubToolbox segmented-toggle adapter delegates every multi-option menu to this family. Two-option text toggles continue to use `StudioWordToggle`.

## Shared visual contract

- Every segment's text face uses the global primary pair fill (`--pair-a`) in default, selected and unselected states.
- Unselected text uses the lighter primary-pair treatment (primary mixed 50% with white).
- Selected text becomes black; selection does not replace the primary face fill.
- Split-left options use the canonical `StudioSplitIconSection` primitive for the left rail. The rail fill is the global secondary pair (`--pair-b`).
- Unselected rail icons use the lighter secondary-pair treatment (secondary mixed 50% with white), exactly matching the primary-light text tint; selected rail icons become black.
- Typography uses weight 1000 plus the size-tier `textStroke` token; the stroke is not optional or inherited from browser defaults.
- After a pointer or keyboard interaction, the focused option retains a secondary-pair outline using `secondaryFocusOutlineWidth` until focus leaves.
- Rail geometry, sizing, centering and icon stroke remain owned by `studio-split-icon-section.css`; the segmented family must not redefine those dimensions.
- Five-tier geometry comes from `STUDIO_CONTROL_SIZE_BASE` (Supreme 60, Standard 44, Compact 28, Mini 20, Micro 12).
- Standard and split-left layouts share the same option anatomy, borders, selection semantics and focus treatment.
- `StudioSegmentedIconButtonGroup` is a fifth, icon-only composition: exactly five equal square options, content width (not full width), black glyphs in every state, primary fill when unselected, secondary fill when selected, and single-select behavior.

## Source ownership

- Text-bearing implementation: `src/studio-ui/primitives/StudioSegmentedControls.tsx`
- Icon-only implementation: `src/studio-ui/primitives/StudioSegmentedIconButtonGroup.tsx`
- Family styles: `src/styles/studio-segmented-controls.css`
- Global contract: `STUDIO_COMPONENT_GLOBAL_DEFAULTS.segmentedControls` in `src/studio-ui/primitives/StudioControls.tsx`
- Public exports: `src/studio-ui/index.ts`
- Confirmed Primitive Library: `ConfirmedDirectPrimitiveRows` in `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx`
- Focused tests: `src/studio-ui/primitives/StudioSegmentedControls.test.tsx` (covers all five components)

The catalog entries render these production components directly. They are not parallel catalog-only recreations.

## Governance and reconciliation

This family is a catalog-coverage addition and a coordinated primitive implementation. Reconcile it against the existing Studio work ledger and the existing catalog-parity work (including STUDIO-09, STUDIO-20 and STUDIO-43); do not allocate a new canonical Task Authority identity or duplicate task status in this document. The Task Authority remains the sole identity/lifecycle writer.

## Verification still required

- Run the focused segmented-control test and the full `npm run test:studio-controls` suite.
- Run TypeScript and production build checks.
- Verify controlled and uncontrolled interaction, keyboard operation, focus-visible, disabled options and single/multi selection in browser.
- Capture and analyze desktop and mobile screenshots for all five variants and the five size tiers, including the two-longest / three-shortest row arrangement and very narrow single-option rows.
- Confirm split rail dimensions and glyph rendering against the canonical split-section owner.
- Verify no multi-option `SubToolboxSegmentedToggle` call site still renders the legacy `.vt-subtoolbox-segmented` menu.
- Regenerate or refresh any standalone library output from the production-backed catalog if that artifact is part of the active publishing workflow.

A source commit is implementation evidence only. The family remains pending runtime and visual certification until these checks are recorded.
