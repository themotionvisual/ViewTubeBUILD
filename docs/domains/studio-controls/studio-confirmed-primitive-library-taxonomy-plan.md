# Confirmed Primitive Library — Corrected Taxonomy Implementation Plan

**Status:** Draft v0.1 for review  
**Date:** 2026-12-13  
**Repository:** `viewtubeconor/viewtube`  
**Branch basis:** `fix/studio-controls-regression-recovery-2026-10-31` at `fcc0d90`  
**Scope:** Confirmed Primitive Library taxonomy, catalog grouping, metadata, tests, and generated library  
**Evidence boundary:** static source inspection. No typecheck, test, build, or browser verification in this pass.

---

## 1. Purpose

The current Confirmed Primitive Library classifies designs by family name alone. That is too weak to distinguish a primitive from a composition or a tool, so designs with the same structural role end up in unrelated families, and designs that are not user-facing product surfaces sit beside product primitives.

This plan establishes three explicit design kinds, reclassifies the known designs that motivated the change, and defines how the taxonomy, catalog, tests, and documentation must enforce the distinction.

The direct representative contract does not change. Every public `Studio*` value export continues to receive a standard-size direct representative. This plan changes how designs are classified and grouped in the family galleries, not whether they appear in the direct section.

---

## 2. Locked classification inputs

The following decisions are treated as fixed inputs for this plan:

- Compositions are designs that use multiple different primitives as building blocks, often using different size brackets for different elements. Example: the Video Catalog Dropdown uses a standard-size search bar with compact-size filters underneath.
- The following are compositions: Publishing Card, Video Catalog Dropdown, Interactive Checklist, Tag Editor, Data Visual Module, Component Grid.
- Tools are designs and modules for testing and building.
- Both layout builders and the Beta Button Design Module are tools.
- The entire UI, primitive system, and library must expose only two switches, round and rectangle; two checkboxes, check and X; and one radio button, each in four color variants.
- All of those binary controls must live in one module called Binary Controls, inside the Controls group module.

The remaining sections translate these inputs into rules, data changes, and acceptance criteria.

---

## 3. Design kind definitions

### 3.1 Primitive

A primitive is a single production control or control family with its own anatomy, states, and size contract. It may contain internal sub-elements and slots, but it does not assemble multiple different public primitives into a new user-facing design.

Examples: `StudioButton`, `StudioDropdown`, `StudioTextInput`, `StudioSplitLeftButton`, `StudioCounter`.

Non-example: `StudioSplitLeftButton` has multiple rails and a divider, but it is one control face with one perimeter, not a composition of independent primitives.

### 3.2 Composition

A design is a Composition when all of the following are true:

1. It is a user-facing assembled design, not a development or certification surface.
2. It uses two or more different primitives as building blocks.
3. It owns composition layout and arrangement, not the anatomy of the primitives it places.
4. It may mix size brackets per element. Mixed brackets are allowed and common, but are not required.

Mixed-size example from the locked inputs: the Video Catalog Dropdown combines a standard-size search input with compact-size filters.

Structural non-examples:

- A group of repeated instances of the same primitive, such as `StudioSquareIconButtonGroup`, is not a composition under the "different primitives" criterion.
- A single primitive with internal rails, slots, or sub-elements is not a composition.
- A page or route that merely contains primitives is not a catalog composition unless it is registered as an assembled design.

The defining test is structural: multiple different primitives, assembled into a new design.

### 3.3 Tool

A design or module is a Tool when its purpose is testing, building, previewing, or certifying other primitives or compositions rather than serving as a shipped user-facing experience.

Examples from the locked inputs:

- `StudioLayoutBuilder` — builds layouts from existing primitives.
- `StudioConfirmedModuleLayoutBuilder` — composes confirmed components for building and testing.
- `StudioBetaButtonDesignModule` — a scoped test and design surface for button behavior.

### 3.4 Precedence rule

Purpose outranks structure:

> If a design qualifies as a Tool, classify it as a Tool even when it also composes multiple primitives.

This prevents the layout builders from being classified as compositions merely because they assemble primitives. Their reason for existing is building and testing, so Tools wins.

For non-tools, Composition outranks the primitive family when the design assembles multiple different primitives. A design that is a single primitive stays in its primitive family regardless of internal complexity.

### 3.5 Kind summary

| Kind | Primary question | Structural signal | Purpose signal |
|---|---|---|---|
| Primitive | Is this one control or control family? | One owned anatomy and size contract | Shipped control surface |
| Composition | Is this an assembled product design? | Two or more different primitives | User-facing experience |
| Tool | Is this for building or testing? | Any, including a composition | Development or certification surface |

---

## 4. Current state and target classification

### 4.1 Designs named in the locked inputs

| Design | Current family | Current evidence | Target kind | Target family | Action |
|---|---|---|---|---|---|
| Publishing Card | `compositions` | Inventory `confirmedCatalogTaxonomy.ts:113`; catalog:2129 | Composition | Compositions | Confirm, no move |
| Video Catalog Dropdown | `dropdowns` | Inventory `:88`; catalog:1452 | Composition | Compositions | Move |
| Interactive Checklist | `modules-frames` | Inventory `:92`; catalog:1863 | Composition | Compositions | Move |
| Tag Editor (`StudioTagEditor`) | `tags-status` | Inventory `:65`; catalog:2100 | Composition | Compositions | Move |
| Data Visual Module | `compositions` | Inventory `:114`; catalog:1483 | Composition | Compositions | Confirm, no move |
| Component Grid | `accordions-layout` | Inventory `:101`; catalog:1388 | Composition | Compositions | Move |
| Layout Builder (`StudioLayoutBuilder`) | `compositions` | Inventory `:112`; catalog:1412 | Tool | Tools | Move and change kind |
| Module Layout Builder (`StudioConfirmedModuleLayoutBuilder`) | `compositions` | Inventory `:111`; catalog:1383 | Tool | Tools | Move and change kind |
| Beta Button Design Module | `accordions-layout` | Inventory `:104`; catalog:2298 | Tool | Tools | Move and change kind |

### 4.2 Related tag-editing designs that need an explicit disposition

The locked input says "Tag editor" but the catalog contains three related designs. The plan must not silently classify only one and leave the others inconsistent.

| Design | Current state | Proposed disposition | Decision needed |
|---|---|---|---|
| `StudioTagEditor` | Module in `tags-status`, inventory `:65` | Composition, move to Compositions | None; directly named by the input |
| `StudioTagInputEditor` | Module in `tags-status`, inventory `:66`; its own settings call it a composition of `StudioTextInput` + `StudioSquareIconButton` | Composition, move to Compositions | Confirm scope |
| `StudioTagEditorBox` | No module inventory record; standalone specimen mounted inside Direct Representatives at catalog:576 and 713 | Likely Composition; needs a module record before it can be classified | Decide whether to add a module now |

The Tag Input Editor's own catalog text already describes it as a composition, so leaving it in Tags & Status would contradict the new definition. The plan recommends including it. The Tag Editor Box needs a decision because it currently has no module record to reclassify.

### 4.3 Family count impact

Baseline: 16 catalog families, 65 module inventory records, 9 records marked `combined`.

Proposed after the moves, excluding any new Tag Editor Box module:

| Family | Before | After | Change |
|---|---:|---:|---|
| Compositions | 5 | 8 | −2 layout builders, +5 moved designs |
| Tools | 0 | 3 | New family |
| Dropdowns | — | — | −1 Video Catalog Dropdown |
| Modules & Frames | — | — | −1 Interactive Checklist |
| Accordions & Layout | — | — | −1 Component Grid, −1 Beta Button Design Module |
| Tags & Status | — | — | −2 tag editing modules |

Total module records remain 65 from the composition and tool moves alone. The binary controls consolidation in Section 5 retires three modules and adds one, a net reduction of 2, bringing the inventory to 63 records.

Total families become 17: Controls replaces the existing choice-and-toggle family without adding a net family, and Tools is added.

If `StudioTagEditorBox` gets a module, total records become 64 after binary consolidation and Compositions becomes 9.

---

## 5. Binary controls consolidation

### 5.1 Locked control inventory

The system is limited to five control forms across three control types, each with four color variants:

| Control type | Allowed forms | Color variants | Total specimens |
|---|---|---|---:|
| Switch | Round, Rectangle | 4 each | 8 |
| Checkbox | Check, X | 4 each | 8 |
| Radio | One radio button | 4 | 4 |
| **Total** | **5 forms** | | **20** |

No additional switch shape, checkbox mark, or radio style is permitted. The four color variants currently correspond to the registered skins `solid`, `color-swap`, `black-indicator`, and `white-indicator` in `ConfirmedSwitchVariantRows.tsx` and `ConfirmedChoiceVariantRows.tsx`. The final public names for those four colors still need to be confirmed.

This constraint governs control type, shape, mark, and color. It does not by itself remove the five size tiers. The plan assumes size variants remain unless a separate decision limits binary controls to one size.

### 5.2 The canonical primitives already match

The production API already exposes the correct matrix, so this is a consolidation and deduplication effort, not a new control design:

- `StudioSwitch` supports `shape="round"` and `shape="rect"` (`StudioControls.tsx:1040`, implementation around `:274`).
- `StudioCheckbox` renders the checkmark face and `StudioXCheckbox` renders the X face; both default to a rectangular shape (`StudioControls.tsx:1033`, `:1035`).
- `StudioRadio` renders the single round radio face (`StudioControls.tsx:1031`).
- All five forms share the same four-skin contract. The three choice faces share the `StudioChoice` foundation; the switch has its own implementation.

The catalog already demonstrates two switch shapes by four skins and three choice faces by four skins through `ConfirmedSwitchVariantRows` and `ConfirmedChoiceVariantRows`. The problem is that this coverage is split across three catalog modules and duplicated by other control implementations elsewhere in the UI.

### 5.3 Catalog consolidation

Current binary control modules:

| Module | Location | Problem |
|---|---|---|
| `StudioChoice · Canonical Choice Face · Radio / Check / X` | catalog:1369 | Separate module for the shared implementation face |
| `44px StudioSwitch` | catalog:1659 | Contains the switch matrix in isolation |
| `44px StudioRadio, StudioCheckbox & StudioXCheckbox` | catalog:1670 | Contains the choice matrix separately from the switch matrix |

Target:

- One module titled **Binary Controls**.
- It renders all 20 specimens: 2 switch shapes × 4 colors, 2 checkbox marks × 4 colors, and 1 radio × 4 colors.
- It sits inside the **Controls** group module.
- The three old modules are retired from the inventory and display. Their content is absorbed into Binary Controls.
- `StudioChoice` remains the shared implementation foundation and stays a public export with a direct representative, but it no longer gets a separate gallery module. Its role is documented inside Binary Controls.

This changes the answer to "where do I find switches, checkboxes, and radios" from three locations to one.

### 5.4 Controls group placement

The current `choice-toggles` family is titled "Switches / Toggles / Radio / Checkbox" and holds the switch and choice modules along with toggle families (`confirmedCatalogTaxonomy.ts:17`). That title becomes inaccurate once Binary Controls is the single home for switches, checkboxes, and radios.

Recommended structure:

- Introduce a `controls` family titled **Controls**, replacing `choice-toggles` at the same order position.
- Add one inventory record titled **Binary Controls** with `family: "controls"` and `kind: "primitive"` because it is a control family gallery, not an assembled composition.
- Keep existing toggle modules in Controls unless a later decision splits them into a separate Toggles group.
- Migrate the existing `choice-toggles` classifier patterns and family references to `controls`.

An alternative is to keep the `choice-toggles` identifier and only retitle it to "Controls." That is smaller but leaves a misleading internal ID. The recommended path is the clean `controls` identifier with a compatibility note for tests and docs.

### 5.5 System-wide deduplication

The locked input says the entire UI, not only the catalog. Source inspection finds multiple noncanonical control implementations:

| Implementation | Location | Disposition |
|---|---|---|
| `SubToolbox44Switch`, `SubToolbox44Choice` | `SubToolboxPrimitives.tsx:2255` | Already re-export canonical primitives; keep as compatibility aliases |
| `SubToolboxToggleSwitch` | `SubToolboxPrimitives.tsx:282` | Replace with canonical switch or retire |
| `SubToolboxSettingsSwitch` | `SubToolboxPrimitives.tsx:924` | Replace with canonical switch or retire |
| `SubToolboxControllerSwitch` | `SubToolboxPrimitives.tsx:1650` | Replace with canonical switch or retire |
| `SubToolboxRadioControl` | `SubToolboxPrimitives.tsx:294` | Replace with canonical radio |
| `SubToolboxCheckbox`, `SubToolboxRadio` | `SubToolboxPrimitives.tsx:329`, `:337` | Native input variants; replace with canonical checkbox and radio |
| `Switch` | `src/components/ui/switch.tsx:6` | Generic UI primitive; converge on canonical or constrain to non-Studio surfaces |
| `TripleStateSwitch` | `ToolboxUISystem.tsx:5178` | Tri-state, not representable as a binary switch; requires a product decision |
| `TokyoPopSwitch` | `ToolboxUISystem.tsx:5214` | Styled switch; replace with canonical or retire |
| `BrainSettingsSwitch` | `BrainSettingsControls.tsx:6` | Product-specific switch; replace with canonical or document an exception |

Rules:

1. No new switch, checkbox, or radio implementation may be added outside the canonical primitives.
2. Compatibility aliases are allowed only when they re-export the canonical primitive.
3. Any surviving exception must be documented with a reason and an owner.
4. The tri-state control is the main structural exception because a two-state switch cannot represent it; it needs an explicit keep, redesign, or removal decision.

### 5.6 Enforcement

Add tests and audits that fail when the binary control contract drifts:

- A catalog test asserting exactly one module titled `Binary Controls`.
- A specimen count test asserting 20 binary control cells: 8 switch, 8 checkbox, 4 radio.
- A shape test asserting switches expose only `round` and `rect`.
- A mark test asserting checkboxes expose only `check` and `xwide`, rendered as Check and X.
- A skin test asserting exactly four color variants per form.
- A source audit flagging new imports or declarations of noncanonical switch, checkbox, or radio components, with an allow-list for compatibility aliases and documented exceptions.
- A regression test asserting the retired modules no longer appear as separate catalog entries.

---

## 6. Target taxonomy model

### 6.1 Add a first-class kind field

Add a `ConfirmedCatalogKind` type:

```ts
export type ConfirmedCatalogKind = "primitive" | "composition" | "tool"
```

Extend each module inventory record with:

```ts
{
  title: string
  family: ConfirmedCatalogFamilyId
  kind?: ConfirmedCatalogKind      // defaults to "primitive" when omitted
  buildsFrom?: string[]            // required for compositions
  toolPurpose?: "build" | "test" | "build-and-test"  // required for tools
  combined?: boolean
}
```

Rationale:

- `family` remains the navigation and grouping destination.
- `kind` makes the definition executable and testable.
- `buildsFrom` turns "multiple different primitives" into verifiable data.
- `toolPurpose` distinguishes building surfaces from testing surfaces without prose ambiguity.
- Defaulting `kind` to `primitive` avoids rewriting 60-plus records that do not need to change.

### 6.2 Required metadata rules

| Kind | Required metadata | Enforcement |
|---|---|---|
| Primitive | `title`, `family` | Existing coverage checks |
| Composition | `buildsFrom` with at least two distinct exported primitive names | New taxonomy test |
| Tool | `toolPurpose` | New taxonomy test |

Mixed size brackets are not required metadata. Compositions may optionally record `sizeBrackets` for documentation, but the test must not require mixed brackets because the locked definition says "often," not "always."

### 6.3 Add the Tools family

Add `"tools"` to `ConfirmedCatalogFamilyId` and `CONFIRMED_CATALOG_FAMILY_META`.

Proposed metadata:

```ts
tools: { title: "Tools", order: 17, defaultOpen: false }
```

Compositions stays at order 15 and Overlays & Feedback stays at 16, so Tools appears last as an internal surface after the user-facing catalog.

This ordering is a recommendation, not a locked input. See open decisions.

### 6.4 Family grouping behavior

The catalog groups family blocks through `CONFIRMED_CATALOG_FAMILY_ORDER` and `CONFIRMED_CATALOG_FAMILY_META` (`StudioHubConfirmedPrimitiveCatalog.tsx:1203`, `:1255–1261`). Family classification is driven by title and component-name matchers in `confirmedCatalogTaxonomy.ts:189–209`.

That means a move can be implemented through taxonomy data and classifier rules without physically relocating every `<Family>` block. The implementation must verify this behavior before relying on it, because a mismatched classifier would leave a moved record displayed in its old family.

---

## 7. Classification mechanics

### 7.1 Resolve exact inventory titles first

The current classifier is an ordered regex list. It already contains collisions that would defeat a naive move:

- `/Dropdown/` matches the Video Catalog Dropdown before the compositions matcher runs (`confirmedCatalogTaxonomy.ts:200`).
- `/Interactive Checklist/` is in the modules-frames matcher before compositions (`:201`).
- `/Component Grid/` and `/Beta Button Design/` are in the accordions-layout matcher before compositions (`:202`).
- `/TagEditor|Tag Editor|Tag Input Editor/` is in the tags-status matcher (`:196`).

Adding a tools matcher at the end would never fire for titles already claimed earlier.

The corrected resolution order should be:

1. If the title exactly matches a `CONFIRMED_CATALOG_MODULE_INVENTORY` record, use that record's `family`.
2. Otherwise, apply explicit `tools` and `compositions` matchers before generic family matchers.
3. Otherwise, fall back to the existing family matchers.
4. Otherwise, classify as `unsorted`.

Step 1 makes the inventory authoritative for known modules and removes ordering fragility. Step 2 protects new or renamed titles that are not yet in the inventory.

### 7.2 Matcher changes

Add or move explicit patterns ahead of the generic matchers:

| Target | Patterns that must resolve before generic families |
|---|---|
| Compositions | `Publishing Card`, `Video Catalog Dropdown`, `Interactive Checklist`, `Component Grid`, `StudioTagEditor`, `Tag Input Editor`, `Data Visual Module`, `Layout Builder`, `Recipes` |
| Tools | `Module Layout Builder`, `Layout Builder`, `Beta Button Design` |

Remove the moved patterns from the old family matchers to avoid two rules claiming the same title. Keep `Layout Builder` in the tools matcher, not compositions.

The exact pattern for Layout Builder must distinguish the tool from any future composition named "layout." Prefer explicit titles such as `StudioLayoutBuilder` and `StudioConfirmedModuleLayoutBuilder` over the generic phrase where possible.

### 7.3 Classifier test additions

Extend `confirmedCatalogTaxonomy.test.ts` with assertions for every moved design:

```ts
expect(classifyConfirmedCatalogTitle("Studio Video Catalog Dropdown · Search + 16:9 Thumbnail Rows")).toBe("compositions")
expect(classifyConfirmedCatalogTitle("Studio Interactive Checklist · Progress Bar")).toBe("compositions")
expect(classifyConfirmedCatalogTitle("Component Grid · Grid / Cell / Row")).toBe("compositions")
expect(classifyConfirmedCatalogTitle("StudioTagEditor · Tokenized Actions")).toBe("compositions")
expect(classifyConfirmedCatalogTitle("Studio Tag Input Editor · Closeable + Spectrum")).toBe("compositions")
expect(classifyConfirmedCatalogTitle("Layout Builder · Module + Tool")).toBe("tools")
expect(classifyConfirmedCatalogTitle("Module Layout Builder · Compose with Confirmed Components")).toBe("tools")
expect(classifyConfirmedCatalogTitle("Beta Button Design Module")).toBe("tools")
```

Keep the existing Publishing Card and Data Visual expectations as regression checks.

---

## 8. Implementation phases

### Phase 0 — Lock definitions and decisions

Deliverables:

- Approve the definitions in Section 3.
- Resolve the Tag Editor scope decision in Section 4.2.
- Decide whether Tools sorts last or before Compositions.
- Decide whether `kind` is required or optional-with-default.
- Confirm the four public color variant names for binary controls and whether size tiers remain.
- Decide the disposition of the tri-state switch and other noncanonical control implementations.

Gate: no code changes until the kind definitions, Tag Editor scope, and binary control decisions are recorded.

### Phase 1 — Add the kind model and Controls family

Deliverables:

- Add `ConfirmedCatalogKind` and extend the inventory record type.
- Add `kind`, `buildsFrom`, and `toolPurpose` support with `primitive` as the default.
- Add `"tools"` to the family ID union and family metadata.
- Add `"controls"` as the replacement family identifier for `choice-toggles`, or retitle `choice-toggles` if that decision wins.
- Add taxonomy tests for valid kind metadata and required composition/tool fields.

Gate: type-level tests pass and existing primitive records require no changes.

### Phase 2 — Reclassify inventory records and consolidate binary controls

Deliverables:

- Change the family values for the moved designs listed in Section 4.1.
- Set `kind: "composition"` and `buildsFrom` for each composition.
- Set `kind: "tool"` and `toolPurpose` for each tool.
- Add a module record for `StudioTagEditorBox` if the decision is to catalog it as a composition.
- Retire the three separate binary control module records and add one `Binary Controls` record in the Controls family.
- Add tests that every composition has at least two distinct `buildsFrom` entries and every tool has a `toolPurpose`.

Gate: inventory records and tests agree; no record uses both a primitive family and a composition or tool kind; binary controls have exactly one module record.

### Phase 3 — Correct classification and grouping

Deliverables:

- Implement exact-title inventory resolution before regex fallback.
- Add explicit tools and compositions matchers ahead of generic families.
- Add the Binary Controls matcher under Controls and remove the retired switch and choice module patterns.
- Remove moved patterns from the old family matchers.
- Verify that family grouping renders each moved design once, in the target family.
- Confirm no design appears in both its old and new family.

Gate: classifier tests pass for all moved titles and Binary Controls; catalog grouping shows Compositions, Tools, and Controls with the expected membership.

### Phase 4 — Correct catalog presentation

Deliverables:

- Confirm the new Tools and Controls families render with the expected titles and order.
- Build the single Binary Controls module with all 20 specimens.
- Update module `nonDefaultSettings` text so compositions describe their building blocks and mixed-size behavior where relevant.
- Update Tools descriptions to state their build/test purpose.
- Ensure composition provenance lists the primitives each design builds from.
- Keep every moved design's direct representative intact.

Gate: every moved design has one family placement, accurate provenance, and an unchanged direct representative; Binary Controls is the only switch, checkbox, and radio gallery.

### Phase 5 — Deduplicate, test, audit, and document

Deliverables:

- Replace or retire the noncanonical control implementations listed in Section 5.5, with documented exceptions.
- Update `confirmedCatalogCoverage.test.ts` and any family-specific assertions affected by the moves.
- Update `confirmed-catalog-coverage.mjs` if it asserts family membership or titles.
- Add the binary control contract tests described in Section 5.6.
- Update docs that describe the 16-family model or place these designs in their old families.
- Regenerate the standalone component library and verify the new family and order.
- Record a receipt with before/after family membership and the binary control inventory.

Gate: coverage, taxonomy, and catalog tests pass; generated library reflects Compositions, Tools, and Controls correctly; binary control count and variants match the locked inventory; docs no longer contradict the taxonomy.

---

## 9. File-level work breakdown

| File | Change |
|---|---|
| `src/components/studio-hub/confirmedCatalogTaxonomy.ts` | Add kind type and metadata fields; add Tools and Controls families; retire the three binary modules into one record; update moved inventory records and classifier patterns |
| `src/components/studio-hub/confirmedCatalogTaxonomy.test.ts` | Add kind validation, moved-title, and Binary Controls classifier tests |
| `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx` | Verify grouping; replace the three binary modules with one Binary Controls module; update composition and tool descriptions/provenance; no direct representative removals |
| `src/components/studio-hub/ConfirmedBinaryControlsRows.tsx` | New consolidated specimen: 2 switch shapes × 4 colors, 2 checkbox marks × 4 colors, 1 radio × 4 colors |
| `src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.test.tsx` | Update family and title assertions affected by moves; assert one Binary Controls module |
| `src/components/studio-hub/confirmedCatalogCoverage.test.ts` | Add kind and `buildsFrom` validation; assert binary control counts and variants; update family expectations |
| `src/components/subtoolbox/SubToolboxPrimitives.tsx` | Replace or retire noncanonical switch, checkbox, and radio implementations per Section 5.5 |
| `scripts/audit/confirmed-catalog-coverage.mjs` | Align family and inventory checks with the new taxonomy |
| `scripts/audit/` binary control audit | New source audit for noncanonical switch, checkbox, and radio implementations |
| `docs/ui/STUDIO_HUB_COMPONENT_LIBRARY_SOURCE_OF_TRUTH.md` | Document the three kinds, the corrected placements, and the binary control contract |
| `docs/studio/audit/CATALOG_SOURCE_OF_TRUTH_ANALYSIS.md` | Record the kind model as the resolution to the metadata-drift finding |
| Generated component library | Rebuild after taxonomy changes and verify family order, membership, and the single Binary Controls module |

The exact test files affected must be confirmed by search before editing; the repository contains overlapping source-text and DOM assertions, and several already encode retired taxonomy assumptions.

---

## 10. Acceptance criteria

1. `ConfirmedCatalogKind` exists with `primitive`, `composition`, and `tool`.
2. Every module inventory record resolves to exactly one kind; omitted kind means primitive.
3. Every composition declares at least two distinct primitives in `buildsFrom`.
4. Every tool declares a `toolPurpose`.
5. Publishing Card, Video Catalog Dropdown, Interactive Checklist, Tag Editor, Data Visual Module, and Component Grid resolve to Compositions.
6. Both layout builders and the Beta Button Design Module resolve to Tools.
7. Tools is a first-class catalog family with a stable order and title.
8. No moved design appears in its old family.
9. Every public `Studio*` value export still has a direct representative.
10. Classifier tests cover every moved title.
11. The generated library shows the corrected family membership.
12. Documentation describes the three kinds and no longer contradicts the catalog.
13. Controls is a first-class group with exactly one Binary Controls module.
14. Binary Controls contains 20 specimens: 8 switches, 8 checkboxes, and 4 radios.
15. Switches expose only round and rectangle; checkboxes expose only Check and X; there is one radio button.
16. Each binary control form has exactly four color variants.
17. The three former binary control modules no longer appear as separate entries.
18. Noncanonical switch, checkbox, and radio implementations are replaced, retired, or documented as exceptions.

---

## 11. Risks and mitigations

| Risk | Why it matters | Mitigation |
|---|---|---|
| Classifier ordering hides a move | A title matched by an earlier regex stays in its old family even after the inventory changes | Resolve exact inventory titles first; add explicit matchers before generic ones; test every moved title |
| Tools and Compositions overlap | Layout builders assemble primitives and could qualify as both | Apply the precedence rule: Tool wins on purpose |
| Tag Editor scope is ambiguous | Three related designs exist and one has no module record | Decide scope in Phase 0; treat Tag Input Editor as a composition because its own settings say so |
| `buildsFrom` becomes prose | A free-text list cannot be validated | Require exported primitive names and at least two distinct entries |
| Family count assumptions break tests | Existing tests may assert the 16-family order or specific placements | Search and update all family assertions in Phase 5 |
| Direct coverage regresses | Moving designs could accidentally remove representatives | Treat direct coverage as invariant; assert all public exports still have rows |
| Generated library drifts | The standalone library is generated from the catalog | Rebuild and inspect family membership after taxonomy changes |
| Definitions are applied inconsistently | Similar designs remain in primitive families | Add a review checklist for new modules: kind, buildsFrom, toolPurpose, family |
| Binary control consolidation breaks consumers | SubToolbox and product-specific controls may rely on distinct APIs or markup | Inventory consumers by implementation before replacing; migrate to canonical props in small batches with visual checks |
| Tri-state control cannot map to a binary switch | Removing `TripleStateSwitch` would change product behavior | Treat it as an explicit exception or redesign decision in Phase 0, not an automatic deletion |
| Size tiers conflict with the "only two switches" rule | The input may mean two total switch designs or two shapes across five sizes | Confirm in Phase 0; the plan assumes shapes and colors are constrained while sizes remain |
| Binary test counts become brittle | A hard-coded 20 can fail if a size gallery changes | Count type-shape-mark-color combinations separately from size tiers |

---

## 12. Open decisions

1. Does "Tag Editor" include `StudioTagInputEditor` and `StudioTagEditorBox`, or only `StudioTagEditor`? The plan recommends including the Input Editor and deciding separately on the Box.
2. Should `StudioTagEditorBox` receive a module inventory record now, or remain a standalone specimen inside Direct Representatives?
3. Should Tools sort last (order 17, recommended) or immediately after Compositions?
4. Should `kind` be required on every record, or optional with a `primitive` default (recommended for migration size)?
5. Should Compositions be a single flat family, or gain subfamilies such as Cards, Editors, Data, and Layout? The locked inputs do not require subfamilies.
6. Should compositions be allowed to build from other compositions, or only from primitives? The current Publishing Card and Data Visual Module appear to build from primitives; a nested-composition rule should be explicit before one appears.
7. Should a composition with only one primitive used at multiple sizes count? The locked definition says multiple different primitives, so the recommended answer is no.
8. Do the five size tiers remain for binary controls, or does "only two switches" also mean only one size per form? The plan assumes sizes remain.
9. What are the four public color variant names? The current skin names are `solid`, `color-swap`, `black-indicator`, and `white-indicator`.
10. Should Controls be a new `controls` family identifier, or a retitle of `choice-toggles` with the legacy ID retained?
11. What happens to `TripleStateSwitch` and other non-binary switches that cannot map to a round or rectangle two-state control?
12. Does "entire UI" include generic UI primitives such as `src/components/ui/switch.tsx` and product-specific controls such as `BrainSettingsSwitch`, or only Studio control surfaces?

---

## 13. Recommended first slice

Keep the first implementation PR narrow:

1. Add `ConfirmedCatalogKind` and the optional metadata fields.
2. Add the Tools family metadata.
3. Reclassify the nine designs named in Section 4.1, with `buildsFrom` for compositions and `toolPurpose` for tools.
4. Add exact-title inventory resolution and the moved-title classifier tests.
5. Do not add the Tag Editor Box module or change any prose until the core classification passes.

That slice proves the model, the precedence rule, and the grouping behavior without combining taxonomy work with content rewrites or a new module.

The binary controls consolidation should be the second slice:

1. Add the Controls family and the single Binary Controls inventory record.
2. Retire the three separate binary control modules.
3. Build the consolidated 20-specimen module.
4. Add the count, shape, mark, color, and single-module tests.
5. Defer consumer migration in SubToolbox and other UI surfaces to a separate deduplication PR with visual verification.

Separating these slices keeps taxonomy correctness independent from the wider consumer migration, which is the riskiest part of the binary control change.

---

## 14. Summary

The correction is not just moving labels. It is establishing a kind system:

- Primitive: one control or control family.
- Composition: a user-facing design assembled from multiple different primitives, optionally across size brackets.
- Tool: a design or module whose purpose is building or testing.

With that system in place, the six named compositions and three named tools have an unambiguous home, and future designs can be classified by rules instead of by whichever family name happens to match first.

The binary controls consolidation applies the same principle to control variants. The system is limited to two switch shapes, two checkbox marks, one radio button, and four color variants each, with all 20 specimens in one Binary Controls module inside the Controls group. The canonical primitives already support that matrix, so the work is removing duplicate catalog modules and noncanonical implementations, not designing new controls.
