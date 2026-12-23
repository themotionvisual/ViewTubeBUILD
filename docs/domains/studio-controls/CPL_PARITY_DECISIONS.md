# CPL parity decisions register (Phase 1)

**Status:** 6 of 7 decided (user accepted the recommendations on 2026-12-10); D3 still OPEN.
Record each outcome in the global defaults and exception index and the source-of-truth doc when the implementing PR lands.

| ID | Decision | Outcome | Related | Status |
|---|---|---|---|---|
| D1 | Confirmed toggle variants | Confirm all six families: arrow, side, double side, bar, word, vertical word | STUDIO-09 | DECIDED |
| D2 | Hover and pressed overrides | Inherit the shared focus and motion contract; the beta button stays the only exception | STUDIO-14 | DECIDED |
| D3 | Selected-row treatment | Needs a choice among the STUDIO-25 options | STUDIO-25 | OPEN |
| D4 | Grid cage and useStudioMenuPresence | Export the grid cage as a public composition (barrel, required list, Compositions family); keep useStudioMenuPresence internal | new | DECIDED |
| D5 | Split text input stylesheet | Keep the primitive-local file; delete the src/styles copy only after the probe shows no computed change | AUD-012 | DECIDED |
| D6 | Module-only exports | StudioSplitShell internal; fold StudioSimpleDropdown into StudioDropdown; StudioSelect and StudioSearchInput stay unexported | AUD-017 | DECIDED |
| D7 | Stale non-specimen entries | Remove STUDIO_CONTROL_GLOBAL_RULE_EXCEPTIONS and useStudioInteractionFocus from the register | new | DECIDED |
