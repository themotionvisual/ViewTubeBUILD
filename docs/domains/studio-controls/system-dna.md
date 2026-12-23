# Studio system DNA (the substrate)

Distilled from the uploaded `tokens.ts`, `studio-control-system-1.css`, the component library HTML, `index.ts`, and the existing `viewtube-studio-design` skill. **Snapshot, not repo truth.** If the user gives a newer source, it wins; if two sources disagree, `tokens.ts` wins and you flag the conflict.

Contents: 1 Palette and pairs · 2 Size tiers · 3 Global defaults · 4 Color roles · 5 Text-field three-layer contract · 6 Rails, faces, splits · 7 Family-specific numbers · 8 Interaction and motion · 9 CSS ownership · 10 Known source conflicts · 11 Legibility note

## 1. Palette and pairs

Twelve hues, fixed order (`VT_SPECTRUM_PALETTE_06`, library `--c0`..`--c11`). Never invent a hex.

| i | Name | Hex | Opposite (i+6) | Temperature |
|---|---|---|---|---|
| 0 | Rose | #FA618A | Teal | hot, urgent |
| 1 | Coral | #FF7F6B | Cyan | warm, friendly |
| 2 | Orange | #FFA85C | Royal | warm, energetic |
| 3 | Yellow | #FFDA47 | Purple | bright, alert |
| 4 | Lime | #C0F240 | Magenta | electric, fresh |
| 5 | Green | #3FEE56 | Pink | go, success |
| 6 | Teal | #4EE4BE | Rose | cool, calm |
| 7 | Cyan | #36E0F6 | Coral | cool, clear |
| 8 | Royal | #528FFA | Orange | cool, trustworthy |
| 9 | Purple | #A467F4 | Yellow | cool-warm, playful |
| 10 | Magenta | #F55EFC | Lime | loud, festive |
| 11 | Pink | #FF7AC8 | Green | soft-hot, toy-like |

- **Canonical pair:** `--pair-a` = hue i (primary / accent / face), `--pair-b` = hue (i+6) % 12 (secondary / rail / focus outline). Default pair: Cyan (c7) + Coral (c1).
- 12 ordered pairs exist (6 unordered). Swapping a and b is a legitimate "pair invert" move.
- `--pair-a` / `--pair-b` are ordinary scoped CSS variables, so any container can set its own pair. That gives you **pair zones** inside a composition.
- A third accent hue inside one zone is almost never right. Allowed exceptions: a spectrum tag, a closeable badge, a legend or chart series, and anything the existing primitives already do with the full spectrum.
- **50% / 15% fills are white mixes**: `color-mix(in srgb, white 50%, var(--pair-a) 50%)` and `white 85%, pair-a 15%`. Never `rgba`/opacity.
- Run `python scripts/pair_matrix.py` for contrast numbers.

## 2. Size tiers (canonical, from `STUDIO_CONTROL_SIZE_BASE`)

| Tier | Height | Stroke | Radius | Font / icon | Text stroke | Icon stroke | Focus outline |
|---|---|---|---|---|---|---|---|
| Supreme | 60 | 3 | 6 | 52 | 1 | 1.9 | 1.95 |
| Standard (default) | 44 | 3 | 6 | 38 | 1 | 1.9 | 1.95 |
| Compact | 28 | 2 | 4 | 24 | 0.5 | 2 | 1.3 |
| Mini | 20 | 1.5 | 3 | 17.5 | 0.4 | 1.6 | 0.975 |
| Micro | 12 | 1 | 2 | 10 | 0.4 | 1.5 | 0.65 |

Font size ≈ inner height (the glyph nearly fills the control). Supreme shares Standard's stroke and radius. Micro has its own footprint. Multiline text uses its own sizes (Standard 18, Compact 14, line-height .85, min-height 92). **Families support different subsets of tiers. Never assume all five; never fabricate unsupported ones.** Tier is a compositional instrument: it carries hierarchy.

## 3. Global defaults

Inter (system fallback), weight **1000**, uppercase, letter-spacing **-0.02em**, line-height **1** (textarea .85), black `#000` outer borders, full row width by default (content-width is a registered exception: spectrumTag, closeableBadge, wordToggle, tagEditorTag), **flat** (no shadow, no hover lift, no click offset, 0ms hover/click transitions), **internal gap 0**, spacing unit **4px for external gaps only**, text overflow **clip** (never ellipsis on single-line controls).

## 4. Color roles

- Primary = `--pair-a`: faces, accents, field text and inset stroke, caret.
- Secondary = `--pair-b`: rails, selected dropdown rows, focus outline, slider fill, double-split start and end rails.
- Border = `#000`. Active/focus text = `#000`. Menu fill = primary; unselected menu row = white; selected = secondary.
- Slider track empty = `#000`, filled = secondary; slider center follows the field fill contract.
- Bar toggle: empty bars = 50% white mix with a border, full = `#000`.

## 5. Text input / textarea / text box (three layers)

1. Black outer border. 2. **Always-on primary inset stroke** (same width as the border). 3. Focus outline.

- **Rest:** primary text and glyph stroke, primary 50% white-mix fill, primary caret.
- **Focus:** black text and glyph stroke, primary 15% white-mix fill, caret stays primary, **secondary** outline at 65% of the border width, offset 0. The inset stays. Never replace the inset with the outline.
- Focus timing tokens: hold 1500ms, outline fade 500ms.
- Every new editable control gets this contract unless it is a registered text-box variation.

## 6. Rails, faces, splits

- A **rail** is a square (height = control height) end cap carrying an icon, filled secondary, separated from the face by a black stroke. Icons: `#000`, scaled to tier, stroke from the tier table.
- A **face** is the primary-filled (solid for buttons; 50% mix for fields) value or label area.
- **Split** families: split-left (rail left), split-right (rail right), double-split (rails both ends, both secondary). Unique icon per rail. Flush rails, zero internal gap.
- Rails are square corners on the inside edge; the outer corners follow the tier radius.
- **Component grid:** shared borders, gap = stroke, equal cell size, `radius` or `square` corner modes.
- **Selected-state swap:** selected elements invert roles (for example a selected row goes secondary).

## 7. Family-specific numbers (from `tokens.ts`)

- Dropdown rail size = tier height (60/44/28/20/12); chevron size 38/28/18/14/8; chevron stroke 3.41/2.5/1.65/1.2/1; menu gap 8, padding 4, row gap 3, radius = control.
- Stepper chevrons 42/36/24/16/12 with strokes 3.75/2.5/3/2.5/2.25.
- Counter: value area aspect ratio 2:1, double-split has 2 rails, side counter 1 rail.
- Bar toggle: height-to-text ratio 1, height-to-width 2.5, radius 2.
- Vertical word toggle: content-driven two-word stack, a registered height exception.

## 8. Interaction and motion

- Shells never move: no translate, scale, or lift on hover or press.
- Allowed feedback: color-role swaps, the counter pop (`vt-studio-counter-pop`, 180ms) and hold-pulse on stepper buttons, focus outline fade, accordion train motion, inside-content ticks. Anything else new is **PROVISIONAL**, must honor `prefers-reduced-motion`, and must never move the shell.

## 9. CSS ownership (for handoff)

Tokens in the token source; primitive API/behavior in the primitive; shared control styling in shared control CSS (`[data-vt-studio-control]` boundary, `data-size` selects the tier); unique family geometry in family CSS; page styles place and lay out only; catalog styles arrange specimens only and never redefine geometry; generated CSS comes only from its generator. Variants you draw are the specimen layer (`sv-*` classes) and own none of this; the handoff says where each real part would live.

## 10. Known source conflicts

- The component library HTML gives Supreme a stroke of 4.09px, radius 8.18px, font 51.82px, but `tokens.ts` says 3 / 6 / 52. **`tokens.ts` wins.** `assets/studio-base.css` follows `tokens.ts`.
- Library Mini/Micro icon and text-stroke values differ slightly from `tokens.ts` (Micro text-stroke .25 vs .4). Same rule.
- Some display primitives named in notes (count badge, stat tile, ranked list, callout) were not found as standalone exports in the uploaded index. Treat them as "reported, verify".

## 11. Legibility note (design judgment, not contract)

Resting field text is the primary hue on its own 50% white mix, contrast about 1.1 to 2.0:1 by construction (the text stroke thickens it but does not change the color). That is the contract for editable fields. For **new** information-carrying primitives (meters, stat tiles, labels), prefer **black text on a solid face** (contrast 6 to 16:1 across the spectrum), and keep the field look for fields. Flag any variant whose critical information relies on resting-state primary-on-mix text.
