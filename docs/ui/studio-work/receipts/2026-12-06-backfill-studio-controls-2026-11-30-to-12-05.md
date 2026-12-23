# Backfill: Studio Controls passes 2026-11-30 to 2026-12-05

- Receipt: R-2026-12-06-01
- Status: BACKFILLED
- Tasks: STUDIO-07, STUDIO-08, STUDIO-09, STUDIO-10, STUDIO-11, STUDIO-13, STUDIO-15, STUDIO-17, STUDIO-23, STUDIO-24
- Branch/Commit: fix/studio-controls-regression-recovery-2026-10-31 @ d2fc10b .. 145beaa

Backfilled from git history and the working transcripts on 2026-12-06. These passes ran before the receipt system existed, so they have no pre-work block. Verification below is what was recorded at the time (isolated Playwright harness renders of the real catalog bundle, opened and analyzed; audit-test failure counts compared against a baseline worktree). Vitest and tsc could not run in the sandbox.

## Passes

| Date | Commit | Request (user) | Tasks | Result |
|---|---|---|---|---|
| 2026-11-30 | d2fc10b | Remove icon button; 1:1 square icon button; square check/X box; single radio/checkbox/X; toggle focus contract; Layout Builder module | STUDIO-09 | Shipped; circle icon button kept circular under the square-icon catalog rule |
| 2026-12-03 | 8928adc | Collapsing-module icons shifting; no body when collapsed and empty; 2-line/InterModule rails keep 1:1; no double bottom border; icon-group outer border, radius on end buttons only | STUDIO-10, STUDIO-11 | Rails measured 44x44; header geometry fixed with `[open]` selectors and specificity |
| 2026-12-03 | cad73da | Multi-section open divider missing under icon sections | STUDIO-11 | Divider drawn on rail and label |
| 2026-12-03 | 6132c37 | Add every confirmed component to the Layout Builder dropdowns | STUDIO-09 | Needs per-variant confirmation (toggle/arrow variants) |
| 2026-12-03 | bdb1b4d | Focus mode on value toggles; textarea focus fill | STUDIO-13 | Shipped |
| 2026-12-03 | 0f57698, 0c449e0, 46dd01f | 16:9 video dropdown | STUDIO-17 | StudioVideoCatalogDropdown, fixed-height rows, 16:9 thumb track |
| 2026-12-03 | db81e1d | Organize sorted designs, reorganize other categories, update Representatives | STUDIO-07, STUDIO-08 | 62 families one-to-one, 93 representatives, none unsorted; matrix audit 5 -> 3 failures |
| 2026-12-03 | b3695d9 | Resource list: unstroked colored top line, larger text, selected state, spectrum order; time/level as two right-aligned spectrum badges | STUDIO-23 | Rendered 15 rows at phone width; contrast on yellow/lime/teal category text is low (open note) |
| 2026-12-05 | 145beaa | Floating label box: +50% size, flush on field stroke, square bottom corners, letter-spacing 0, slower smoother rise | STUDIO-15, STUDIO-24 | Measured label bottom = field top + stroke (3/2/1px); 7 pre-existing audit failures unchanged |

## Remaining / at-risk
- STUDIO-09: individual toggle/arrow-button variants in the Layout Builder unconfirmed.
- STUDIO-23: the selected row uses a double outline; replacement is STUDIO-25.
- Pre-existing audit failures (identical before and after): matrix value-toggle gallery and numeric stepper; `studio-control-parity` tests 7, 9, 10, 13, 15 and the floating-input typography script (compact-textarea assertion).
- `StudioChoice` public export has no catalog row.

## Exact next action
Confirm STUDIO-09 variants in the Layout Builder, then STUDIO-25.
