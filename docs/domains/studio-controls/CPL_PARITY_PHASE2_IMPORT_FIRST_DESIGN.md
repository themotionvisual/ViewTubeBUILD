# Phase 2 design: import, don't rewrite

**Status:** DESIGN. Not implemented. Needs the Phase 0 probe output first.

## Problem
`StudioHubConfirmedPrimitiveCatalog.tsx` is about 247 KB. The Representatives block and each family module hand-write the same primitive markup separately, so props can drift.

## Approach
1. Each family module already exists as a component (the taxonomy lists ConfirmedStudio...Family names). Export one small named specimen from each: its canonical default row, built from the real primitive import.
2. The Representatives row imports and renders that same export. No markup is retyped.
3. Where a module has no extractable component, add `confirmedSpecimenRegistry.ts` as a thin map of primitive name to canonical props only. Both places spread those props onto the imported primitive.
4. Delete the retyped JSX blocks after the probe shows no computed-style change.

## Expected effect
Representatives shrink to one import and one element per primitive. Drift is impossible by construction for props; remaining differences are CSS and show up in the probe.

## Order
Toggles and counters first, then text fields, buttons and badges, dropdowns, modules and frames, compositions. One PR per family; build, tsc and the family tests must pass before the next.

## Guard
A test fails if a Representatives row is not rendered from the same export or props as its module.
