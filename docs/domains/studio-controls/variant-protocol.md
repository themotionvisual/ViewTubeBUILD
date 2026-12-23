# Variant protocol

How to turn "give me variants of X" into variants that are genuinely different yet recognizably the same job in the same visual language.

Contents: 1 DNA card · 2 Choosing moves · 3 The ladder in practice · 4 Distinctness check · 5 Worked example · 6 Accessibility contract · 7 What would break it · 8 Describing new components from scratch

## 1. DNA card (fill before generating)

```
Component:       <name, and Studio export if it exists>
Function:        <the job in one verb phrase: "set an integer within a range">
Purpose:         <why the UI needs it: "fine-tune counts in dense inspectors">
Data contract:   in  = <value type, range, default>   out = <events: change, commit, ...>
Anatomy:         <shell, face(s), rail(s), labels, icons, count and ownership>
States:          <rest, hover, active/pressed, focus, disabled, selected, error...>
Tier support:    <tiers it supports, "unknown" if not in sources>
Roles / a11y:    <role, name, keyboard model, focus order>
Pair behavior:   <what uses a vs b today>
Must preserve:   <the 3 to 5 things that make it *this* component>
Free to change:  <what a variant may reinvent>
```

If the user *describes* a component (no existing one), write the card from their description and mark unknowns, then ask at most one question if a missing fact would change the whole design.
If the user supplies an *existing* one, read its source or specimen first (rendered HTML, TSX, CSS) so the card is real.

## 2. Choosing moves

1. Draw a spread: `python scripts/draw_moves.py --dial S1 --n 6 --seed 7` (or choose by hand).
2. Give each variant a **lead move** (the one big idea) and 1 to 3 **support moves**.
3. Make sure the lead moves come from **different categories** (not six pair moves).
4. Pair each lead with a *character* word (W04) so the variant has a point of view.
5. Reject any chain that violates the Substrate, then keep going.

## 3. The ladder in practice

| Distance | What stays | What changes | Test |
|---|---|---|---|
| Close (Tune) | Anatomy, interaction | Pair, rails side, tier mix | Same silhouette at 50% blur |
| Mid (Remix) | Function, interaction | Anatomy, value encoding | Different silhouette, same behavior |
| Far (Reinvent) | Function, purpose, data contract | Metaphor, anatomy, interaction detail | You'd describe it with a different noun, but it does the same job |

When the user wants "very unique", move the weight to Far and add a wild card. A far variant should not be a Close variant in a costume.

## 4. Distinctness check (run before rendering)

Score each pair of variants on four axes; they must differ on at least two:

1. **Anatomy** (rail count/side, face type, shell structure)
2. **Value encoding** (number, word, bars, dots, meter, none)
3. **Interaction metaphor** (step, scrub, tap-cycle, drag, hold)
4. **Pair/tier strategy** (single pair, duel, zones, tier ladder, mono)

Also: no two variants share a lead move; at most one variant per recipe; at least one variant reduces something (information, rails, color) instead of adding.

Quick table to keep in your notes:

| Variant | Anatomy | Value | Interaction | Pair/tier |
|---|---|---|---|---|
| V1 | ... | ... | ... | ... |

## 5. Worked example (compressed)

**Source:** `StudioCounter` (value face between two opposite-side action rails). DNA: function = adjust an integer; contract = value in, onValueChange out; must preserve = discrete steps, min/max clamping, two opposite step controls, keyboard stepping, visible current value.

| # | Name | Dist. | Lead move | Idea |
|---|---|---|---|---|
| 1 | Hollow Duo | Close | R13 hollow rail | Rails go white with black icons until the value hits a bound, then the bound rail goes secondary |
| 2 | Spine Counter | Close | R04 rail stack | Both steppers stacked on one rail; the face grows to a Supreme numeral |
| 3 | Cells | Mid | A02 fission | `[−] [ 7 ] [+]` as three equal grid cells with shared borders |
| 4 | Digit Slots | Mid | V11 digit slots | Each digit in its own square cell; tapping a digit steps that place |
| 5 | Battery Count | Far | V08 battery cells | The value is a bank of cells; tap a cell to set, rails jump ±1 |
| 6 | Duel | Far | P05 pair duel | A vs B counters sharing a center rail; each half uses the opposite pair; the sum shown in a Micro strip |

All six keep "integer in, integer out, step ±1, clamp, keyboard".

## 6. Accessibility contract (every variant)

- Keep the original's role (spinbutton, switch, listbox...). A new shape is not a new role.
- Every icon-only rail has an `aria-label`; the face has an accessible name and current value (`aria-valuenow`/`valuetext` where the role needs it).
- Focus order follows reading order; focus ring = secondary outline at 65% of the stroke (see `system-dna.md`), never removed.
- Don't carry meaning in hue alone (state also changes glyph or position).
- Respect `prefers-reduced-motion` for anything PROVISIONAL that moves.
- Touch targets: Compact and below are visually small; note when a variant needs a larger hit area (invisible padding is a production concern).
- Resting field text is low-contrast by contract; for informational primitives prefer black text on solid faces (`system-dna.md` §11).

## 7. "What would break it" prompts

Pick two or three per variant and answer honestly in one line each:
- What happens at Micro? At Supreme?
- What if the label is 3x longer (it clips, never wraps or ellipses)?
- What if the value is 0, negative, or 10^6?
- What if all 12 pairs are applied (Lime/Yellow as `a`)?
- What if two of these sit in one grid?
- What if there's no mouse (keyboard only)? No color (grayscale)?
- Which convention does this bend, and what would it cost to productionize?

## 8. Describing new components from scratch

When there's no source component, run the same card: write the function and purpose from the user's words, pick the nearest donors from `building-blocks.md` §5, and treat the nearest existing primitive as the "original" for the distance ladder.
