# Studio Controls Catalog Tracks and Stranded Specimens

**Status:** Source-backed finding; specimen integration committed; CI and browser verification pending  
**Baseline branch:** `fix/studio-controls-regression-recovery-2026-10-31`  
**Audit branch:** `audit/studio-controls-system-complete-2026-12-11`

## 1. The reference library contains three distinct tracks

`src/components/ToolboxUIReferenceLibrary.tsx` imports four catalog components and selects them by track:

| Reference-library track | Rendered catalog | Current apparent purpose |
|---|---|---|
| Hardcoded | `StudioHubCompletePrimitiveCatalog` | Frozen legacy/hardcoded visual comparison baseline |
| Primitive | `StudioHubPrimitiveMigrationCatalog` + `StudioHubProductionButtonCatalog` | Migration surface plus the canonical production button surface |
| Confirmed | `StudioHubConfirmedPrimitiveCatalog` | Confirmed production primitives and their catalog specimens |

The source comments explicitly describe the hardcoded track as frozen, the primitive track as the migration surface, and the confirmed track as the production/confirmed library.

**Important distinction:** These are not simply four interchangeable catalogs. They are components serving three different tracks. The fact that they coexist is not by itself a defect. The audit must determine whether each track still serves a required comparison, migration, or production purpose, and whether the same information is unnecessarily duplicated between them.

### Relevant source files

- `src/components/ToolboxUIReferenceLibrary.tsx`
- `src/components/studio-hub/StudioHubCompletePrimitiveCatalog.tsx`
- `src/components/studio-hub/StudioHubPrimitiveMigrationCatalog.tsx`
- `src/components/studio-hub/StudioHubProductionButtonCatalog.tsx`
- `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx`

## 2. The new-design specimen module was stranded on baseline and is now connected on the audit branch

`src/components/studio-hub/StudioConfirmedNewDesignSpecimens.tsx` exports `ConfirmedNewDesignSpecimens`. It contains actual production-component specimens for:

- `StudioLabeledDoubleSideToggle`
- `StudioBarToggleTooltip`
- `StudioTagEditorBox`

The file's own comment says it is intended to provide direct-primitive specimens for the confirmed library. It adds `data-vt-library-component` markers to each row and renders the real production exports.

On the baseline branch:

- `StudioHubConfirmedPrimitiveCatalog.tsx` did not import or render `ConfirmedNewDesignSpecimens`.
- `ToolboxUIReferenceLibrary.tsx` did not import or render it.
- Repository code search found no other source reference to the exported component.

The audit branch now imports and renders `ConfirmedNewDesignSpecimens` inside the Direct Representatives module. It also updates the coverage audit, public-export matrix, and Vitest coverage test to include the specimen source and assert that the module is mounted by the confirmed catalog.

**Current status:** No longer stranded in the audit branch; integration is committed but pending CI and browser verification.

### Required follow-up

1. Run `audit:confirmed-catalog`, `test:confirmed-library-layout`, and the public-export/catalog matrix against the branch.
2. Verify the three specimens in the rendered Direct Representatives section on desktop and mobile.
3. Decide whether the specimens should later move into their individual family galleries after the family-level inventory pass.
4. Keep a test that fails if a specimen component module exists but is not reachable from the confirmed catalog render tree.

## 3. Public exports with specimen/integration implications

The following source facts are established:

| Export | Public barrel | Component implementation | Specimen implementation | Active confirmed catalog |
|---|---|---|---|---|
| `StudioBarToggleTooltip` | Yes | `StudioBarToggleTooltip.tsx` | In `StudioConfirmedNewDesignSpecimens.tsx`; also nested in `StudioBarToggle` | Standalone specimen now mounted on the audit branch; CI verification pending |
| `StudioTagEditorBox` | Yes | `StudioTagEditorBox.tsx` | In `StudioConfirmedNewDesignSpecimens.tsx`; also used as the outer container by `StudioTagInputEditor` | Independent specimen now mounted by the audit branch; CI pending |
| `StudioLabeledDoubleSideToggle` | Yes | `StudioLabeledDoubleSideToggle.tsx` | In `StudioConfirmedNewDesignSpecimens.tsx` | Standalone specimen now mounted on the audit branch; CI verification pending |

These are not automatically all defects of equal severity. The Bar Toggle tooltip has indirect parent rendering; the Tag Editor Box is already used as a building block inside the Tag Input Editor composition; and the Labeled Double Side Toggle is a separate exported design. The Tag Input Editor and Tag Editor Box now have distinct specimens in Direct Representatives. The box now also preserves a caller-supplied library marker so the composite's root is not mislabeled as the box; the new regression test is pending CI.

## 4. New architectural questions

1. Should the three reference-library tracks remain visible to ordinary users, or should the hardcoded and migration tracks become developer-only comparison tools?
2. Is the confirmed catalog the sole canonical production library, or do other pages still depend on migration/hardcoded specimens?
3. Should specimen components be co-located with the catalog or kept in separate files and imported by the catalog?
4. Should the audit detect unreferenced specimen modules automatically?
5. Should the library's track model be represented as typed metadata rather than nested conditional rendering?
6. Should the confirmed catalog's direct representatives and detailed family modules be generated from one manifest, or remain separate presentations of the same source components?

## 5. Recommendation

Do not merge the four catalog files into one component simply to reduce file count. First define the lifecycle and purpose of each track:

- **Hardcoded baseline:** frozen comparison only; no new production designs.
- **Primitive migration:** transitional migration surface; retire only when all required families have migrated and the comparison is no longer needed.
- **Production buttons:** determine whether this is still an independent surface or should be a dedicated family within the confirmed catalog.
- **Confirmed library:** canonical inventory and verification surface for approved production primitives.

The audit branch has reconnected the specimen module. This is a direct example of why the expanded audit must inspect not only whether a design exists in source, but whether the complete path from implementation to specimen to visible library is connected.
