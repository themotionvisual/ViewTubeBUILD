# Output formats

Contents: 1 Chat summary · 2 `variants.json` schema · 3 Authoring variant HTML (the `sv-*` kit) · 4 Specimen build and lint · 5 Spec and handoff template · 6 Composition write-up

## 1. Chat summary (always first, phone-sized)

```
Brief: <subject> · dial S1 · pair Cyan/Coral · Standard · 6 variants
| # | Name | Distance | Lead move | Pitch |
Pick: <#> because ... · Bravest: <#> (PROVISIONAL) ...
Files: specimen page, spec
```
Then the per-variant details only if asked or if there are few variants. Don't paste CSS into chat.

## 2. `variants.json`

```json
{
  "title": "Counter variants",
  "subject": "StudioCounter",
  "dial": "S1",
  "pair": 7,
  "tier": "standard",
  "variants": [
    {
      "id": "v1",
      "name": "Hollow Duo",
      "distance": "close",
      "status": "CONFIRMED-PARTS",
      "moves": ["R13", "P09"],
      "pitch": "One line.",
      "contract": "value:int in, onChange(value) out",
      "tiers": ["standard", "compact", "mini"],
      "breaks": "Micro: rail glyphs lose stroke. Long labels clip.",
      "html": "<div class=\"sv-ctrl\">...</div>",
      "css": "optional extra CSS scoped under #v1",
      "js": "optional script, scoped to the variant's root"
    }
  ]
}
```
- A complete working example (six `StudioCounter` variants with scoped JS) is in `assets/example-variants.json`; copy its structure.
- `status`: `CONFIRMED-PARTS`, `EXTENDED`, or `PROVISIONAL`.
- `tiers` lists what you designed for; the page greys out the others and says "untested".
- `pair` is the default pair index (0..11); `a = i`, `b = (i+6)%12`.
- Variants may override pair locally with `style="--pair-a:var(--c3);--pair-b:var(--c9)"` (pair zone, S1+).

## 3. Authoring variant HTML (the `sv-*` kit in `assets/studio-base.css`)

The specimen layer ships the primitives you need to draw faithful variants. Everything reads `--pair-a`, `--pair-b`, and the tier variables set by `data-size`.

| Class | Use |
|---|---|
| `.sv-ctrl` | Black-stroked shell at the active tier (inline-flex, clip, radius, uppercase 1000 type) |
| `.sv-face` | Primary face (solid, black text). `.sv-face--field` = 50% mix with primary text; `.sv-face--ghost` = 15% mix |
| `.sv-rail` | Square secondary rail with a black divider. `.sv-rail--start` / `--end` choose which side gets the divider; `.sv-rail--hollow` white |
| `.sv-ico` | Icon svg sizing (`viewBox="0 0 24 24"`, stroke `#000`, tier size and stroke) |
| `.sv-grid` | Component grid: `--cols`; cells share borders (gap = stroke) |
| `.sv-cell` | A grid cell |
| `.sv-stack` | Vertical stack with external gap `--space` (4px) |
| `.sv-row` | Horizontal row with external gap `--space` |
| `.sv-micro` | A Micro-tier annotation strip (inherits `data-size="micro"` variables) |
| `.sv-bars` / `.sv-bar` | Bar-toggle style bars (`.is-on` = black) |
| `.sv-led` | Square status lamp |

Nest `data-size="compact"` (etc.) on any element to switch tier locally; use `style="--pair-a:var(--c3);--pair-b:var(--c9)"` for a pair zone.

Rules while drawing: only `var(--c0..c11)`, `#000`, `#fff`, `color-mix(in srgb, white 50%, var(--pair-a) 50%)`; no shadows, gradients, filters, `rgba`, ellipsis; `font-weight:1000`; transitions limited to color role swaps; interactivity via `data-*` and a tiny scoped script. Draw icons as simple 24×24 line svgs with `stroke:#000` (the kit sets stroke width by tier).

## 4. Specimen build and lint

```bash
python scripts/build_specimen.py variants.json --out /mnt/user-data/outputs/<name>-specimen.html
python scripts/lint_variant.py /mnt/user-data/outputs/<name>-specimen.html
```
The page shows: a header (subject, dial, brief), a pair picker (12 swatches) and tier picker (5 buttons) that retarget every variant at once, and one card per variant with name, distance, status, moves, pitch, contract, tier support, and "what would break it". Present the file to the user with the platform's file or artifact mechanism.

Lint exit code 0 = clean; non-zero lists substrate violations with line numbers. The page's own chrome is exempt (anything inside `/*SPECIMEN-CHROME*/` markers), your variant markup and CSS are not. Warnings (gradient, `transition`) need a one-line justification in the chat summary if kept.

## 5. Spec and handoff template (per recommended variant)

```
# <Variant name> — <status>
Source / parent: <existing primitive or "new">
Function · Purpose · Contract: ...
Parts reused: <export names>
New: <props / variants / primitive> (EXTENDED or PROVISIONAL)
Anatomy: shell, faces, rails, icons (ownership: a vs b)
Tier support matrix: Supreme / Standard / Compact / Mini / Micro = designed | untested | unsupported
Pair behavior: a = ..., b = ..., inverted = ...
States: rest, hover, active, focus, disabled, selected
A11y: role, keyboard, labels, focus order, reduced-motion
CSS ownership: tokens / primitive / shared styles / family styles / catalog-only
Catalog: where the specimen would live, which representative
Tests: size matrix, focus contract, keyboard stepping, clamping, pair inversion
What would break it: ...
Open decisions: ...
Verified: specimen rendered · lint · NOT verified in repo/browser matrix/screen reader
```
Hand real implementation (repo reads, approval gates, regression tests) to `viewtube-studio-design`.

## 6. Composition write-up

For a composed panel or page: a zone map (zone, job, pair, tier mix, parts used), the hierarchy story in two sentences (what the eye hits first, second, third and which tier or pair carries it), density mode, and a "what would break it" list at the extremes. Then the specimen page.
