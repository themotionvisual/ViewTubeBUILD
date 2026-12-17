# Apply the Image Workbench update by hand

Branch: fix/studio-controls-regression-recovery-2026-10-31. Paths are from the repo root.

## A. Replace whole files (copy the matching file from this download over the repo file)
1. `vaultImageWorkbench.ts`        -> `src/services/vaultImageWorkbench.ts`
2. `VaultImageWorkbench.tsx`       -> `src/views/vault/VaultImageWorkbench.tsx`
3. `vaultImageWorkbench.test.ts`   -> `src/services/vaultImageWorkbench.test.ts`
(Only replace the test file if you have not changed it since; it only appends one describe block plus an import.)

## B. Small edits in existing files

### B1. src/studio-ui/primitives/StudioControls.tsx
(a) In `StudioSideTextCounterProps`, after `inputStyle?: React.CSSProperties;` add:
```ts
  /** Which edge carries the up/down rail. Default "right"; "left" is used by StudioDoubleSideTextCounter. */
  railSide?: "left" | "right";
```
(b) In the `StudioSideTextCounter` forwardRef destructuring, change
`size = "standard", disabled = false, ariaLabel = "Value",` to
`size = "standard", disabled = false, ariaLabel = "Value", railSide = "right",`

(c) Just before the `return (` of that component, add:
```tsx
  const rail = <span className="vt-studio-side-counter__actions" data-size={size}>
    <button type="button" className={increment.isHolding ? "is-holding" : undefined} data-press-holding={increment.isHolding ? "true" : undefined} aria-label={`Increase ${ariaLabel}`} disabled={disabled || !validBounds || !isAdjustable || current >= max} {...increment.events} onClick={event => { increment.events.onClick(event); interactionFocus.pulse(); }}><ChevronUp aria-hidden="true" focusable="false" /></button>
    <button type="button" className={decrement.isHolding ? "is-holding" : undefined} data-press-holding={decrement.isHolding ? "true" : undefined} aria-label={`Decrease ${ariaLabel}`} disabled={disabled || !validBounds || !isAdjustable || current <= min} {...decrement.events} onClick={event => { decrement.events.onClick(event); interactionFocus.pulse(); }}><ChevronDown aria-hidden="true" focusable="false" /></button>
  </span>;
```
(d) On the `<StudioSplitShell` inside it, replace `layout="right"`, `railClassName="vt-studio-side-counter__rail"` and the whole `rightRailContent={<span ...>...</span>}` prop with:
```tsx
      layout={railSide}
      ...
      railClassName={railSide === "left" ? "vt-studio-left-counter__rail" : "vt-studio-side-counter__rail"}
      leftRailContent={railSide === "left" ? rail : undefined}
      rightRailContent={railSide === "right" ? rail : undefined}
```
(e) In that component's `shellProps`, after `"data-vt-library-component": "StudioSideTextCounter",` add `"data-rail-side": railSide,`

(f) At the bottom of the file, change the two re-export lines to:
```ts
export { StudioArrowToggle, StudioSideToggle, StudioDoubleSideToggle, StudioDoubleSideTextCounter, StudioBarToggle, STUDIO_VALUE_TOGGLE_VARIANTS } from "./StudioValueToggles";
export type { StudioToggleAppearance, StudioArrowToggleProps, StudioSideToggleProps, StudioDoubleSideToggleProps, StudioDoubleSideTextCounterProps, StudioDoubleSideTextCounterSide, StudioBarToggleProps } from "./StudioValueToggles";
```

### B2. src/studio-ui/primitives/StudioValueToggles.tsx
(a) Change the import line to:
```ts
import { StudioSplitShell, StudioSideTextCounter, STUDIO_LEFT_WORD_OPTIONS, type StudioSideTextCounterProps } from "./StudioControls";
```
(b) Directly after the `StudioDoubleSideToggle` function (before `export type StudioBarToggleProps`) add:
```tsx
/** Per-side props of a Double Side Text Counter: every StudioSideTextCounter prop except the shared ones. */
export type StudioDoubleSideTextCounterSide = Omit<StudioSideTextCounterProps, "size" | "railSide" | "disabled" | "className">;

export type StudioDoubleSideTextCounterProps = {
  left: StudioDoubleSideTextCounterSide;
  right: StudioDoubleSideTextCounterSide;
  /** v1 draws the centre divider; v2 omits it, matching StudioDoubleSideToggle. */
  variant?: "v1" | "v2";
  size?: StudioControlSize;
  disabled?: boolean;
  /** Accessible name of the whole pair, for example "Crop position". */
  ariaLabel?: string;
  className?: string;
};

export function StudioDoubleSideTextCounter({ left, right, variant = "v1", size = "standard", disabled = false, ariaLabel = "Value pair", className }: StudioDoubleSideTextCounterProps) {
  const noDivider = variant === "v2";
  return <div className={["vt-studio-value-toggle", "vt-studio-value-toggle--double", "vt-studio-double-side-text-counter", className].filter(Boolean).join(" ")}
    role="group" aria-label={ariaLabel} aria-disabled={disabled || undefined}
    data-vt-studio-control="true" data-vt-studio-value-toggle="double-text-counter" data-vt-studio-control-family="counter"
    data-vt-studio-control-kind="studio-double-side-text-counter" data-vt-library-component="StudioDoubleSideTextCounter"
    data-variant={variant} data-size={size} style={focusModeStyle(size)}>
    <div className="vt-studio-value-toggle__double-side">
      <StudioSideTextCounter {...left} size={size} disabled={disabled} railSide="left" className="vt-studio-value-toggle--nested" />
    </div>
    {!noDivider && <span className="vt-studio-value-toggle__divider" aria-hidden="true" />}
    <div className="vt-studio-value-toggle__double-side">
      <StudioSideTextCounter {...right} size={size} disabled={disabled} railSide="right" className="vt-studio-value-toggle--nested" />
    </div>
  </div>;
}
```

### B3. src/studio-ui/index.ts
Replace the two StudioValueToggles export lines with:
```ts
export { StudioArrowToggle, StudioSideToggle, StudioDoubleSideToggle, StudioDoubleSideTextCounter, StudioBarToggle, StudioDoubleSplitWordCounter } from "./primitives/StudioValueToggles";
export type { StudioArrowToggleProps, StudioSideToggleProps, StudioDoubleSideToggleProps, StudioDoubleSideTextCounterProps, StudioDoubleSideTextCounterSide, StudioDoubleSplitWordCounterProps, StudioToggleAppearance } from "./primitives/StudioValueToggles";
```

### B4. src/components/studio-hub/confirmedCatalogTaxonomy.ts
(a) In `CONFIRMED_CATALOG_MODULE_INVENTORY`, after the `StudioSideTextCounter · Editable Text + Numeric Stepper · Five Sizes` line add:
```ts
  { title: "StudioDoubleSideTextCounter · Two Editable Counters in the Double Side Toggle Layout · Five Sizes", family: "split-text-fields" },
```
(b) In `CONFIRMED_CATALOG_REQUIRED_EXPORTS`, add `"StudioDoubleSideTextCounter",` after `"StudioSideTextCounterIcon",`.

### B5. src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx
(a) Change the import to: `import { StudioDoubleSplitWordCounter, StudioDoubleSideTextCounter } from "../../studio-ui/primitives/StudioValueToggles"`
(b) In `conciseFamilyHeaders`, after the `StudioSideTextCounterIcon ...` entry add:
```ts
  "StudioDoubleSideTextCounter · Two Editable Counters in the Double Side Toggle Layout · Five Sizes": "Double Side Text Counter",
```
(c) Add this component right before `const ConfirmedStudioSideTextCounterIconFamily`:
```tsx
const ConfirmedStudioDoubleSideTextCounterFamily: React.FC = () => {
  const [lefts, setLefts] = React.useState(["120", "120", "120", "120", "120"])
  const [rights, setRights] = React.useState(["64", "64", "64", "64", "64"])
  const sizes = ["supreme", "standard", "compact", "mini", "micro"] as const
  const labels = ["60px SUPREME", "44px STANDARD", "28px COMPACT", "20px MINI", "12px MICRO"]
  const updateAt = (setter: React.Dispatch<React.SetStateAction<string[]>>, index: number, next: string) =>
    setter(current => current.map((value, item) => item === index ? next : value))
  return (
    <Family title="StudioDoubleSideTextCounter · Two Editable Counters in the Double Side Toggle Layout · Five Sizes"
      nonDefaultSettings={[
        "Uses the Double Side Toggle frame: the left half keeps its up/down rail on the outer left edge, the right half on the outer right edge, and the two editable text faces meet at the centre divider.",
        "Each half is a full StudioSideTextCounter, so typing, hold-to-repeat and min/max clamping match the single counter.",
        "V1 draws the centre divider and V2 omits it, matching StudioDoubleSideToggle. Used for paired values such as X / Y and Width / Height.",
      ]}
      provenance={<Provenance primitive="StudioDoubleSideTextCounter" tsx="src/studio-ui/primitives/StudioValueToggles.tsx" css="src/styles/studio-control-value-toggles.css + src/styles/studio-control-system.css" tokens="60px / 44px / 28px / 20px / 12px · two editable text faces · outer left and right square counter rails · V1 / V2 divider." imports={["src/studio-ui/primitives/StudioValueToggles.tsx", "src/studio-ui/primitives/StudioControls.tsx"]} />}
    >
      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDoubleSideTextCounter">
        <div className="vt-confirmed-counter-size-rows">
          {sizes.map((size, index) => <div className="vt-confirmed-counter-size-row" key={size}><small>{labels[index]}</small>
            <StudioDoubleSideTextCounter size={size} ariaLabel={`${size} double side text counter`}
              left={{ value: lefts[index], onValueChange: next => updateAt(setLefts, index, next), min: 0, max: 9999, step: 1, ariaLabel: `${size} left value`, inputMode: "numeric" }}
              right={{ value: rights[index], onValueChange: next => updateAt(setRights, index, next), min: 0, max: 9999, step: 1, ariaLabel: `${size} right value`, inputMode: "numeric" }} />
          </div>)}
        </div>
      </div>
    </Family>
  )
}
```
(d) In the `StudioHubConfirmedPrimitiveCatalog` render, after `<ConfirmedStudioSideTextCounterIconFamily />` add `<ConfirmedStudioDoubleSideTextCounterFamily />`

## C. Notes
- Do not touch the stray root-level copies of StudioControls.tsx / StudioValueToggles.tsx / StudioHubConfirmedPrimitiveCatalog.tsx; they are stale.
- After applying: run `npx tsc -b` (baseline is 83 errors), `npx vitest run vaultImageWorkbench StudioControls StudioValueToggles`, then `npm run build`.
- The workbench uses a few inline styles (checkerboard background, stage size). If the studio ownership audits (field-style / control-css) flag them, move those into a shared CSS class.
