# Building blocks (the parts bin)

Names come from the uploaded `index.ts` exports and the component library HTML sections. **Verify against the current repo before claiming a part exists or supports a tier.** Use this to find parts to reuse, to learn anatomy worth transplanting, and to spot real gaps.

Contents: 1 Anatomy vocabulary · 2 Families · 3 Reuse-first checklist · 4 Gap signals · 5 Display and layout parts

## 1. Anatomy vocabulary

| Term | Meaning |
|---|---|
| Shell | The black-stroked outer frame with tier radius. Never moves. |
| Face | Primary-filled value/label area. |
| Rail | Square icon end cap, secondary fill, black divider. |
| Lead | An icon, glyph, or label fused to the start of a module or response. |
| Stack | Two lines or two words stacked inside one shell. |
| Cell | One equal-size box in a component grid (gap = stroke). |
| Host | A parent frame whose vertical borders child rules meet (InterModule). |
| Zone | A region of a composition with its own `--pair-a`/`--pair-b`. |

## 2. Families (export names, anatomy, ownership)

**Buttons and action**
- `StudioButton` (variants V1 to V7 appear in the library), `StudioActionButton`, `StudioTwoLineButton`, `StudioSplitTwoLineButton`: solid primary face, black text, flat.
- `StudioIconButton`, `StudioSquareIconButton` (+ `Group`, variants and effects), `StudioCircleIconButton`, `StudioPlayPauseButton`: icon-only; square ones follow the rail rules; circle is the one round exception.
- Split family: `StudioSplitLeftButton`, `StudioSplitRightButton`, `StudioDoubleSplitButton`: rail(s) secondary, face primary, unique icon per rail.

**Badges, tags, status**
- `StudioSplitLeftBadge`, `StudioSplitRightBadge`, `StudioDoubleSplitBadge` (role=status), `StudioSpectrumTag` (full spectrum allowed), `StudioCloseableBadge`, `StudioTagEditor`, `StudioBrainStatusBadge` / `StudioBrainStatusIndicator`, LED badge/tab (`studio-led-badge-tab.css`).

**Text fields** (three-layer contract)
- `StudioInput`, `StudioTextInput`, `StudioTextArea`, `StudioTextBox`, `StudioNumberInput`, `StudioSplitTextInput`, icon-rail text inputs (`StudioSplitLeft/Right/DoubleSplitIconRailTextInput`, icon-button variants), `StudioUploadFrame`.

**Selection and word toggles**
- `Studioswitch` / `StudioSwitch`, `Studioradio` / `StudioRadio`, `Studiocheck` / `StudioCheckbox`, `Studioxbox` / `StudioXCheckbox`, `StudioChoice`, `StudioWordToggle`, `StudioVerticalWordToggle` (two-word stack, height exception).
- Value toggles: `StudioArrowToggle`, `StudioSideToggle`, `StudioDoubleSideToggle`, `StudioBarToggle` (bars: empty = 50% mix + border, full = black).

**Counters, steppers, sliders**
- `StudioCounter` (action rails on opposite sides, 2:1 value area), `StudioSideCounter` (one rail, stacked up/down), `StudioSideTextCounter`, `StudioLeftCounter`, `StudioLeftWordCounter`, `StudioLeftWordSlider`, `StudioInlineStepper`, `StudioSplitStepper`, `StudioDoubleSplitSlider`, `StudioDoubleSplitWordCounter`. Click pop 180ms; hold pulse; chevron sizes per tier.
- Slider: empty track black, fill secondary, center follows the field fill.

**Dropdowns**
- `StudioDropdown`, `StudioSplitLeftDropdown`, `StudioLegendMultiDropdown`. Trailing chevron rail (secondary), menu fill primary, unselected rows white, selected row secondary, menu gap 8.

**Modules and frames**
- `StudioTopSplitModule`, `StudioCollapsingSplitModule`, `StudioCollapsingTwoLineModule`, `StudioInterModule` (full-width, nestable, horizontal rules meet host verticals, header/body border when open), `StudioPanelAccordion` (split accordion, train motion, exclusive-open option), VaultAssetModule, mini SubToolbox collapse control, `StudioUploadFrame`.

**Layout and display**
- `StudioComponentGrid` / `Row` / `Cell` (shared borders, equal cells, radius or square corners), `SubToolboxKpiCard`, scrollbar, tree view, progress, tooltip/hover card, loaders, calendar + controller switch, publishing controls, brain chat compositions (lead fusion, response meta, chat shell, composer dock, action group).
- Reported but unverified as standalone exports: count badge, stat tile, ranked list, callout, control grid. Treat as "verify".

**Global defaults and size defaults** live in `STUDIO_COMPONENT_GLOBAL_DEFAULTS` and `STUDIO_COMPONENT_SIZE_DEFAULTS`; tokens in `STUDIO_TOKENS`, `STUDIO_CONTROL_SIZE_BASE`.

## 3. Reuse-first checklist

Before proposing anything new, answer in one line each:
1. Which existing primitive does the original's job today?
2. Which existing primitives could be *parts* (rail, face, grid cell, module host) of the new thing?
3. Can a new prop or variant on an existing primitive do it (EXTENDED)?
4. If not, what exactly is missing (a new rail arrangement, a new value encoding, a new container rule)? That sentence is the gap.

## 4. Gap signals (justify a PROVISIONAL primitive)

- A value encoding no existing primitive can show (segmented meter, radial dial, dot matrix).
- A rail arrangement not in the split family (top rail, triple rail, stacked rails sharing a face).
- A container behavior no module covers (tab-hang, notch, shared-rail neighbors).
- An interaction no control has (scrub-on-face, drag across rails, press-and-hold reveal).
If the gap can be closed by composing two existing primitives in a grid or module, it is a composition, not a new primitive.

## 5. Parts that make good transplant donors

| Donor | Anatomy worth stealing |
|---|---|
| Counter | Opposite-side action rails around a value face |
| Side counter | Two stacked half-height arrow cells on one rail |
| Bar toggle | Value encoded as a row of bordered bars |
| Word toggle | The label *is* the control; content-width |
| Vertical word toggle | Two words stacked, content-driven height |
| Double split slider | Two rails + a fill track as a range |
| InterModule | Header rail + title + rail, nestable body |
| Collapsing module | Header that reveals a body with train motion |
| Component grid | Equal cells that share borders |
| Dropdown menu | Primary menu surface, white rows, secondary selected row |
| Brain status badge / LED | Status as an LED lead + label |
| Tag editor | Content-width tags with closers inside a field |
