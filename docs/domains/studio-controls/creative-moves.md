# Creative moves library

A **move** is one deliberate transformation applied to a component or composition. A variant is built from a **move chain** (2 to 4 moves). Moves are tagged with the lowest dial that may use them: `[S0]` Faithful, `[S1]` Bold, `[S2]` Wild. Every move keeps the substrate (see `system-dna.md`): palette only, black strokes, flat, Inter 1000 uppercase, square rails, tiers.

Each move reads: **ID Name** [dial] — what it does. *Watch:* the way it usually goes wrong.

`scripts/draw_moves.py` parses this file. Keep the line format when adding moves.

Contents: P Pair · T Tier · R Rail · F Face · A Anatomy · V Value encoding · X Type and glyph · M Motion and state · I Interaction · C Composition · Z Cross-breed · W Wild and meta · Recipes · Wild-card rules · Growing the library

## P — Pair and color moves

- **P01 Pair invert** [S0] — Swap a and b so rails become faces and faces become rails. *Watch:* black active text must stay readable on the new face.
- **P02 Pair rotate** [S0] — Step the pair through the 12 ordered pairs across siblings (item n uses pair n). *Watch:* rotation should encode order, not decorate.
- **P03 Pair by meaning** [S0] — Assign each state or category its own pair (success = Green/Pink, warning = Yellow/Purple). *Watch:* keep the mapping consistent app-wide.
- **P04 Pair zones** [S1] — Give each region of a composition its own pair via scoped `--pair-a/--pair-b`. *Watch:* neighbors need a black stroke between zones.
- **P05 Pair duel** [S1] — Two halves of one control use opposite-facing pairs (a/b swapped across a shared center rail) to show "from → to" or "A vs B". *Watch:* one clear winner for the selected state.
- **P06 Temperature map** [S1] — Choose pairs by feel (cool/calm for settings, hot/urgent for alerts, toy-like for creative tools).
- **P07 Black anchor** [S0] — Use pure black as a third structural color (filled bars, dividers, selected cells) so hues stay pure. *Watch:* black is structure, never a "fourth accent".
- **P08 White mix ladder** [S1] — Express intensity as 15% / 50% / 100% white mixes of the same hue. *Watch:* only those canonical steps, no arbitrary alpha.
- **P09 Selected swap** [S0] — Selection inverts roles (row goes secondary, face goes white). The only selection signal; no glow.
- **P10 Spectrum row** [S1] — Use the full 12-hue spectrum as data (tags, legends, series), each cell labeled, with black strokes. *Watch:* spectrum is for data, not decoration.
- **P11 Dual-hue split face** [S2] — A face split on a hard line into a and b halves to show a ratio. *Watch:* hard line only, never a gradient.
- **P12 Pair ladder** [S1] — Walk adjacent pairs (i, i+1) down a list so a stack of modules becomes a visible rainbow sequence.
- **P13 Monochrome pair** [S1] — Variant uses only `--pair-a`, black, and white (rail = black). Quiet, graphic, still Studio.
- **P14 Contrast stress** [S0] — Test a variant in the lowest-contrast hues (Lime, Yellow, Green as a) and the highest-chroma ones; fix with black text, not new colors.

## T — Tier moves

- **T01 Tier drop** [S0] — Put the same control one tier smaller for a secondary role (Compact next to a Standard hero).
- **T02 Tier crescendo** [S1] — Sequence Micro → Mini → Compact → Standard → Supreme across a row or column to express magnitude or progress.
- **T03 Micro annotation** [S1] — Micro labels or readouts clinging to a bigger control (unit, min/max, status) in the same shell.
- **T04 Supreme hero** [S1] — One Supreme control as the visual anchor, everything else Compact or smaller.
- **T05 Tier mirror** [S1] — Pair a big and small version of the same primitive back to back (value large, controls small).
- **T06 Tier as depth** [S1] — Use nested tiers to imply depth (outer Standard module, inner Compact items, inner-inner Mini).
- **T07 Tier as time** [S2] — Tiers show recency: the newest item Supreme, older items step down. *Watch:* only tiers that the primitive supports.
- **T08 Tier-locked grid** [S0] — A component grid where each row is a single tier, rows read as a ladder.
- **T09 Extreme test** [S0] — Render at Micro and Supreme; record what breaks and either fix or declare the unsupported tier.
- **T10 Tier swap by state** [S2] — State changes tier (collapsed Compact, expanded Standard). *Watch:* the shell never animates; swap instantly or via train motion.

## R — Rail moves

- **R01 Rail relocate** [S0] — Left ↔ right ↔ double. Changes reading order and emphasis.
- **R02 Rail as value** [S1] — A rail displays the value (number or glyph) while the face carries the label.
- **R03 Rail as LED** [S1] — A rail is a status lamp: color encodes state, icon encodes type.
- **R04 Rail stack** [S1] — Two half-height rails stacked in one square slot (up/down, accept/reject).
- **R05 Rail trio** [S2] — Three rails (left, right, and a second left) for multi-action controls. PROVISIONAL.
- **R06 Rail swap on select** [S0] — Selected state swaps rail and face fills.
- **R07 Shared rail** [S2] — Two adjacent controls share one center rail (a hinge) that serves both. PROVISIONAL.
- **R08 Rail as tab** [S1] — A rail is the tab handle for a module that opens beside it.
- **R09 Rail ladder** [S1] — A column of rails running down the module's edge as a spine; each aligns to a row.
- **R10 Rail as ruler** [S2] — A rail with tick marks encoding scale; the control's face is the readout.
- **R11 Icon pair rails** [S0] — Double-split with two different icons that tell a start→end story (play ... chevron).
- **R12 Rail glyph shift** [S1] — The rail icon changes with state (play ↔ pause, plus ↔ check). Instant swap, no tween.
- **R13 Hollow rail** [S1] — Rail uses white fill with black icon to read as "available but inactive".
- **R14 Rail count badge** [S1] — A tiny Micro count riding a rail's corner (inside the shell, never outside it).

## F — Face moves

- **F01 Face as input** [S1] — The face becomes an editable field (three-layer contract) between rails.
- **F02 Face as number** [S0] — Oversized numeral fills the face; label moves to a Micro strip.
- **F03 Face as meter** [S1] — The face is a fill track (black fill, 50% mix empty).
- **F04 Face as word wheel** [S1] — The face cycles a fixed word set with the rails (LOW / MID / HIGH).
- **F05 Two-line face** [S1] — Stacked label and value in a taller shell (content-driven, registered exception).
- **F06 Face as icon** [S1] — A glyph-only face with a Micro caption.
- **F07 Face as slot grid** [S2] — The face is split into equal cells (digits, steps, segments).
- **F08 Face as clock** [S2] — Time or countdown on the face; rails add/subtract.
- **F09 Face reveal** [S2] — Face hides its value until focus or hold, then shows it. *Watch:* never hide required info from assistive tech.
- **F10 Ghost face** [S1] — Face shows a 15% white-mix "ghost" of the previous or default value behind the live one.

## A — Anatomy moves

- **A01 Fuse** [S1] — Merge two primitives into one shell (button + counter, dropdown + badge). *Watch:* one tab stop and role per interactive part.
- **A02 Fission** [S1] — Split one primitive's functions across a row of cells in a grid (a counter as `[−] [value] [+]` cells).
- **A03 Nest** [S1] — Put a smaller primitive inside the body of a module, host verticals meeting child rules.
- **A04 Telescope** [S1] — One header collapses into progressively smaller nested headers (InterModule chain).
- **A05 Notch** [S2] — A shell has a rectangular notch that seats a satellite badge. Square cuts only. PROVISIONAL.
- **A06 Tab-hang** [S2] — A label tab hangs off the top edge of a shell like a folder tab. PROVISIONAL.
- **A07 Join** [S1] — Neighbors share a single border (gap = stroke) so a group reads as one object (component grid).
- **A08 Orbit** [S1] — Micro satellites (badges, counts) arranged around a Standard core, all inside a frame.
- **A09 Lead fusion** [S1] — Fuse text or an icon into the module lead (the Brain chat evolution) so title and header are one surface.
- **A10 Close-bottom** [S1] — A response or card ends with a full-width closing rail row carrying the actions.
- **A11 Spine** [S1] — A vertical rail column as the structural backbone; content rows hang off it.
- **A12 Sandwich** [S1] — Header rail row + body + footer rail row of the same width, each a different tier.
- **A13 Stagger** [S2] — Rows offset by one rail width to create a stepped silhouette. *Watch:* alignment grid stays 4px.
- **A14 Frame-in-frame** [S1] — A tight second stroke inset one stroke width, using primary for the inner line (field inset logic applied to non-fields).

## V — Value-encoding moves

- **V01 Bar cells** [S1] — Value as N bordered bars (bar-toggle logic), empty 50% mix, full black.
- **V02 Segmented meter** [S1] — Equal segments with black dividers; fill left to right in primary.
- **V03 Dot matrix** [S2] — A small grid of square dots as a value (count, rating, density).
- **V04 Step ladder** [S1] — Ascending bar heights (like signal strength) that fill.
- **V05 Thermometer** [S1] — Vertical fill from the bottom, scale on a rail.
- **V06 Tally** [S2] — Tally marks in black strokes for counts (groups of five). *Watch:* readable at Compact.
- **V07 Word scale** [S1] — Words instead of numbers (LOW / MID / HIGH, or six custom words).
- **V08 Battery cells** [S1] — Grouped cells with a nub; good for budgets and quotas.
- **V09 Needle track** [S2] — A black needle (a thin square-ended bar) slides along a marked track.
- **V10 Checker value** [S2] — Two-hue hard-stop checker whose density encodes value. Flat, no gradient.
- **V11 Digit slots** [S1] — Each digit gets its own square cell (odometer without the motion).
- **V12 Ranked bars** [S1] — Value shown relative to siblings: bars share one axis, rank number on a rail.

## X — Type and glyph moves

- **X01 Numeral hero** [S1] — Value type at a higher tier than the label, same shell.
- **X02 Vertical word** [S1] — Word rotated 90° in a narrow rail or column (vertical word toggle logic).
- **X03 Stacked pair** [S0] — Two short words stacked (two-line button logic).
- **X04 Glyph-in-text** [S1] — An icon set inline at text size inside a label (counts as a character).
- **X05 Weight stroke play** [S2] — Vary the text-stroke within the allowed tier range to simulate an "inflated" hero word. *Watch:* stay inside the tier's stroke value or label it PROVISIONAL.
- **X06 Clip as design** [S1] — Make clipping intentional: a long word cut at the shell edge reads as tape or banner. Never ellipsis.
- **X07 Monogram** [S1] — One or two huge letters filling the face as the identity of an item.
- **X08 Unit tag** [S1] — A Micro unit (MS, PX, %) pinned in a rail beside a numeral.

## M — Motion and state moves

- **M01 Counter pop** [S0] — Use the existing 180ms counter pop for step feedback.
- **M02 Hold pulse** [S0] — Use the existing hold pulse on repeat-while-held controls.
- **M03 Train motion** [S1] — Accordion items slide as a train (existing accordion behavior), exclusive-open optional.
- **M04 Face wipe** [S2] — Value change wipes the face fill left to right inside the shell. PROVISIONAL; honors reduced motion; shell static.
- **M05 State freeze** [S1] — Disabled/ready/busy/done shown only by role swaps and glyph swaps, no animation.
- **M06 Tick** [S2] — Inside-content tick (a single square blinks) to show liveness. PROVISIONAL; reduced-motion fallback = static filled.
- **M07 Focus outline relay** [S1] — Focus outline in secondary passes to the next field in a sequence using the 1500ms hold and 500ms fade.
- **M08 Cold open** [S2] — On first display, cells reveal in sequence (stagger by index). Once. PROVISIONAL.

## I — Interaction moves

- **I01 Scrub face** [S2] — Drag horizontally on the face to change the value; rails stay as step buttons. PROVISIONAL.
- **I02 Hold to accelerate** [S1] — Held rail steps accelerate (existing hold pulse). Cap speed; show it by pulse rate.
- **I03 Press-and-hold reveal** [S2] — Long press on a rail reveals a Micro menu.
- **I04 Drag across rails** [S2] — Drag a face from one rail to the other to commit (accept/reject). Needs a button fallback.
- **I05 Tap to cycle** [S1] — Tapping the face cycles through states; rails jump to extremes.
- **I06 Two-stage confirm** [S1] — First press turns the rail into a "sure?" check, second commits. Instant swap.
- **I07 Keyboard-first** [S0] — Arrow keys step, Home/End to extremes, typed digits edit directly.
- **I08 Hover card peek** [S1] — Hover reveals a Micro card with details (existing hover card logic).
- **I09 Roving rails** [S1] — Only one rail in a spine is expanded; others collapse to rails.
- **I10 Drop face** [S2] — Drag a tag onto a face to assign it (upload-frame logic).

## C — Composition moves

- **C01 Control grid** [S1] — Controls in a component grid instead of full-width bars, equal cells, shared borders.
- **C02 Stat tile** [S1] — Numeral hero + Micro label + tier-down delta, one shell.
- **C03 Ranked list** [S1] — Rows with a rank rail, a label face, and a bar/value cell.
- **C04 Callout** [S1] — A lead rail + a body face with a close rail, for tips and warnings.
- **C05 Dock** [S1] — A bottom-docked composer: lead rail, field, action group, response shell above.
- **C06 Module as page** [S1] — Large Standard/Supreme modules arranged as the page itself.
- **C07 Dense control surface** [S1] — Compact/Mini grids with Micro annotations; every pixel a control.
- **C08 Two-column spine** [S1] — Narrow rail spine + wide content column that share borders.
- **C09 Dashboard of modules** [S1] — A grid of InterModules, each with its own pair.
- **C10 Split-accordion stack** [S1] — Accordions with train motion as the main navigation.
- **C11 Timeline strip** [S2] — A horizontal strip of cells as a timeline (tier encodes recency).
- **C12 Calendar block** [S1] — Calendar cells as a component grid with a controller switch.
- **C13 Inspector** [S1] — A panel of label/value pairs: Micro labels, Compact values, Standard actions.
- **C14 Mosaic** [S2] — Cells of unequal spans (1×1, 2×1, 2×2) snapped to one 4px lattice and one stroke width.

## Z — Cross-breed moves

- **Z01 Transplant rails** [S1] — Take a counter's opposite rails and put them on a dropdown (prev/next option).
- **Z02 Transplant face** [S1] — Put a bar toggle's bars into a button's face.
- **Z03 Counter × slider** [S1] — A counter-controlled slider: step buttons set a range.
- **Z04 Dropdown × grid** [S1] — The open menu becomes a component grid of cells instead of rows.
- **Z05 Toggle × meter** [S1] — A toggle whose "on" fills proportionally (partial states).
- **Z06 Badge × editor** [S1] — A status badge that becomes an editable tag on focus.
- **Z07 Module × tab** [S1] — A module whose collapsed state is a rail tab on a spine.
- **Z08 Keyboard of rails** [S2] — A dropdown re-imagined as a row of rails, each a choice (piano-key layout).

## W — Wild and meta moves

- **W01 Constraint: one color** [S1] — Design with `--pair-a` + black + white only.
- **W02 Constraint: no text** [S1] — Convey function by glyphs and value shapes alone, with `aria-label` text.
- **W03 Constraint: one tier** [S1] — Everything at Compact; hierarchy by pair and structure.
- **W04 Character** [S1] — Give the component a personality (aggressive, playful, surgical, ceremonial) and let it drive choices.
- **W05 Inversion test** [S1] — Flip the component's central assumption (a counter that counts down, a toggle with three states).
- **W06 Scale shock** [S2] — Make it twice the expected span or a tenth of the expected size (still within tiers) and rebuild the anatomy to suit.
- **W07 Information diet** [S1] — Remove one piece of information and replace it with a structure.
- **W08 Dual reading** [S2] — A variant that reads one way at a glance (shape) and another up close (labels).
- **W09 Break one convention** [S2] — Break exactly one *composition* convention (rail count, shell notch, cell span) and keep the rest. PROVISIONAL.
- **W10 Opposite brief** [S2] — Design the version that does the same job in the opposite visual direction, then take the best half of both.

## Recipes (reusable chains)

- **Calm instrument:** P06 cool pair + T04 supreme hero + F02 face as number + T03 micro annotation.
- **Arcade scoreboard:** P11 dual-hue face + X01 numeral hero + V11 digit slots + R03 rail as LED.
- **Field tech panel:** C07 dense surface + T06 tier as depth + A11 spine + P04 pair zones.
- **Ceremony:** A04 telescope + M03 train motion + P12 pair ladder + R09 rail ladder.
- **Pocket meter:** F03 face as meter + V08 battery cells + X08 unit tag + T01 tier drop.
- **Duel:** P05 pair duel + R07 shared rail + I04 drag across rails (needs button fallback).
- **Quiet control:** W01 one color + R13 hollow rail + F10 ghost face + M05 state freeze.

## Wild-card rules (S2)

A wild card breaks one composition convention on purpose. It must: (1) keep the full substrate, (2) be labeled PROVISIONAL, (3) say what it would cost (new primitive, new CSS owner, new test), (4) have a CONFIRMED-PARTS fallback sketch, and (5) keep the data contract and accessibility roles.

## Growing the library

When a new move proves useful, add it with the next free ID in its category, a dial tag, one line of what it does, and one *Watch:*. Keep the library a vocabulary of transformations, not a gallery of finished components.
