---
# Fill in the fields below to create a basic custom agent for your repository.
# The Copilot CLI can be used for local testing: https://gh.io/customagents/cli
# To make this agent available, merge this file into the default repository branch.
# For format details, see: https://gh.io/customagents/config

name:
description:
---

Use GitHub Copilot coding agent:

1. Open ViewtubeConor/Viewtube.

2. Choose Copilot coding agent (Agents tab or @copilot on an issue/PR).

3. Give it this task:

Apply vault-image-workbench-update.patch from fix/studio-controls-regression-recovery-2026-10-31, commit the resulting changes to a new branch, validate them, and open a pull request targeting the default branch.

4. Link or mention the patch file URL in the task.

Alternatively, the repository can be cloned locally and run:

git switch fix/studio-controls-regression-recovery-2026-10-31
git apply vault-image-workbench-update.patch
git switch -c fix/apply-vault-image-workbench-update
git add -A
git commit -m "Apply Vault image workbench update"
git push -u origin fix/apply-vault-image-workbench-update
gh pr create --base fix/studio-controls-regression-recovery-2026-10-31 --head fix/apply-vault-image-workbench-update --fill
git switch fix/studio-controls-regression-recovery-2026-10-31
git apply vault-image-workbench-update.patch
git switch -c fix/apply-vault-image-workbench-update
git add -A
git commit -m "Apply Vault image workbench update"
git push -u origin fix/apply-vault-image-workbench-update
gh pr create --base fix/studio-controls-regression-recovery-2026-10-31 --head fix/apply-vault-image-workbench-update --fill

# My Agent

---
name: patch-runner
description: Apply repository patch files, validate changes, and open focused pull requests.
---

Apply the requested patch using `git apply`, run the repository’s available tests/build, commit the changes to a new branch, push it, and open a pull diff --git a/src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx b/src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx
index be5e687..797e7e4 100644
--- a/src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx
+++ b/src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx
@@ -65,7 +65,7 @@ import {
   StudioSplitStepper,
 } from "../../studio-ui/primitives/StudioControls"
 import { StudioPanelAccordion } from "../../studio-ui/primitives/StudioPanelAccordion"
-import { StudioDoubleSplitWordCounter } from "../../studio-ui/primitives/StudioValueToggles"
+import { StudioDoubleSplitWordCounter, StudioDoubleSideTextCounter } from "../../studio-ui/primitives/StudioValueToggles"
 import { StudioSplitAccordion } from "../../studio-ui/primitives/StudioSplitAccordion"
 import { StudioCalendarEventChip, StudioCalendarMultiDayBar, StudioCalendarThumbnailEventChip, StudioCalendarMediaRail } from "../../studio-ui/primitives/StudioCalendarPrimitives"
 import { StudioDropdown } from "../../studio-ui/primitives/StudioDropdown"
@@ -303,6 +303,7 @@ const conciseFamilyHeaders: Record<string, string> = {
   "StudioSideCounter · Supreme + Standard + Compact + Mini + Micro": "Side Counter",
   "StudioSideTextCounter · Editable Text + Numeric Stepper · Five Sizes": "Side Text Counter",
   "StudioSideTextCounterIcon · Editable Text + Single Icon Rail · Five Sizes": "Side Text + Icon",
+  "StudioDoubleSideTextCounter · Two Editable Counters in the Double Side Toggle Layout · Five Sizes": "Double Side Text Counter",
   "StudioSplitTextInput · Left / Right / Double · Five Sizes": "Split Text Input",
   "StudioSplitLeftTextInput · Five Sizes": "Split Left Input",
   "StudioSplitRightTextInput · Five Sizes": "Split Right Input",
@@ -732,6 +733,35 @@ const ConfirmedStudioSideTextCounterFamily: React.FC = () => {
 
 
 
+const ConfirmedStudioDoubleSideTextCounterFamily: React.FC = () => {
+  const [lefts, setLefts] = React.useState(["120", "120", "120", "120", "120"])
+  const [rights, setRights] = React.useState(["64", "64", "64", "64", "64"])
+  const sizes = ["supreme", "standard", "compact", "mini", "micro"] as const
+  const labels = ["60px SUPREME", "44px STANDARD", "28px COMPACT", "20px MINI", "12px MICRO"]
+  const updateAt = (setter: React.Dispatch<React.SetStateAction<string[]>>, index: number, next: string) =>
+    setter(current => current.map((value, item) => item === index ? next : value))
+  return (
+    <Family title="StudioDoubleSideTextCounter · Two Editable Counters in the Double Side Toggle Layout · Five Sizes"
+      nonDefaultSettings={[
+        "Uses the Double Side Toggle frame: the left half keeps its up/down rail on the outer left edge, the right half on the outer right edge, and the two editable text faces meet at the centre divider.",
+        "Each half is a full StudioSideTextCounter, so typing, hold-to-repeat and min/max clamping match the single counter.",
+        "V1 draws the centre divider and V2 omits it, matching StudioDoubleSideToggle. Used for paired values such as X / Y and Width / Height.",
+      ]}
+      provenance={<Provenance primitive="StudioDoubleSideTextCounter" tsx="src/studio-ui/primitives/StudioValueToggles.tsx" css="src/styles/studio-control-value-toggles.css + src/styles/studio-control-system.css" tokens="60px / 44px / 28px / 20px / 12px · two editable text faces · outer left and right square counter rails · V1 / V2 divider." imports={["src/studio-ui/primitives/StudioValueToggles.tsx", "src/studio-ui/primitives/StudioControls.tsx"]} />}
+    >
+      <div className="vt-confirmed-variant is-full-row" data-vt-library-component="StudioDoubleSideTextCounter">
+        <div className="vt-confirmed-counter-size-rows">
+          {sizes.map((size, index) => <div className="vt-confirmed-counter-size-row" key={size}><small>{labels[index]}</small>
+            <StudioDoubleSideTextCounter size={size} ariaLabel={`${size} double side text counter`}
+              left={{ value: lefts[index], onValueChange: next => updateAt(setLefts, index, next), min: 0, max: 9999, step: 1, ariaLabel: `${size} left value`, inputMode: "numeric" }}
+              right={{ value: rights[index], onValueChange: next => updateAt(setRights, index, next), min: 0, max: 9999, step: 1, ariaLabel: `${size} right value`, inputMode: "numeric" }} />
+          </div>)}
+        </div>
+      </div>
+    </Family>
+  )
+}
+
 const ConfirmedStudioSideTextCounterIconFamily: React.FC = () => {
   const [values, setValues] = React.useState(["36", "36", "36", "36", "36"])
   const [actionCount, setActionCount] = React.useState(0)
@@ -1836,6 +1866,7 @@ export const StudioHubConfirmedPrimitiveCatalog: React.FC = () => {
     <ConfirmedStudioSideCounterFamily />
     <ConfirmedStudioSideTextCounterFamily />
     <ConfirmedStudioSideTextCounterIconFamily />
+    <ConfirmedStudioDoubleSideTextCounterFamily />
     <ConfirmedStudioSplitTextInputFamily />
     <ConfirmedStudioSplitLeftTextInputFamily />
     <ConfirmedStudioSplitRightTextInputFamily />
diff --git a/src/components/studio-hub/confirmedCatalogTaxonomy.ts b/src/components/studio-hub/confirmedCatalogTaxonomy.ts
index 6a93fb8..7231e54 100644
--- a/src/components/studio-hub/confirmedCatalogTaxonomy.ts
+++ b/src/components/studio-hub/confirmedCatalogTaxonomy.ts
@@ -61,6 +61,7 @@ export const CONFIRMED_CATALOG_MODULE_INVENTORY: ReadonlyArray<{ title: string;
   { title: "Calendar Event Chips & Multi-day Bars · Mini Representatives", family: "calendar" },
   { title: "Studio Spectrum + Metric Icons · Semantic Icon System", family: "tags-status" },
   { title: "StudioSideTextCounter · Editable Text + Numeric Stepper · Five Sizes", family: "split-text-fields" },
+  { title: "StudioDoubleSideTextCounter · Two Editable Counters in the Double Side Toggle Layout · Five Sizes", family: "split-text-fields" },
   { title: "Studio Numeric Steppers · Inline + Split", family: "steppers-sliders" },
   { title: "Panel Accordion · StudioPanelAccordion · Standard + Compact", family: "accordions-layout" },
   { title: "Panel Accordion", family: "accordions-layout" },
@@ -104,7 +105,7 @@ export const CONFIRMED_CATALOG_REQUIRED_EXPORTS: readonly string[] = [
   "StudioButton", "StudioNumberInput", "StudioInput", "StudioTextInput", "StudioTextArea", "StudioTextBox",
   "Studioarea", "Studiotoggle", "Studioswitch",
   "StudioWordToggle", "StudioVerticalWordToggle", "StudioSwitch", "StudioRadio", "StudioCheckbox", "StudioXCheckbox",
-  "StudioCounter", "StudioSideCounter", "StudioSideTextCounter", "StudioSideTextCounterIcon", "StudioLeftCounter",
+  "StudioCounter", "StudioSideCounter", "StudioSideTextCounter", "StudioSideTextCounterIcon", "StudioDoubleSideTextCounter", "StudioLeftCounter",
   "StudioLeftWordCounter", "StudioLeftWordSlider", "StudioInlineStepper", "StudioSplitStepper", "StudioDoubleSplitSlider",
   "StudioArrowToggle", "StudioSideToggle", "StudioDoubleSideToggle", "StudioBarToggle", "StudioDoubleSplitWordCounter",
   "StudioTwoLineButton", "StudioSplitTwoLineButton", "StudioActionButton", "StudioSquareIconButton",
diff --git a/src/services/vaultImageWorkbench.test.ts b/src/services/vaultImageWorkbench.test.ts
index 76ef623..52a5a24 100644
--- a/src/services/vaultImageWorkbench.test.ts
+++ b/src/services/vaultImageWorkbench.test.ts
@@ -61,3 +61,44 @@ describe("Vault image workbench transform contracts", () => {
     })
   })
 })
+
+import {
+  applyVaultImageAdjustments,
+  mapVaultImagePointFromView,
+  mapVaultImagePointToView,
+  mapVaultImageRectFromView,
+  mapVaultImageRectToView,
+  vaultImageViewSize,
+} from "./vaultImageWorkbench"
+
+describe("Vault image workbench live-preview contracts", () => {
+  it("round-trips points and rects between source and view space for every orientation", () => {
+    for (const rotation of [0, 90, 180, 270] as const) {
+      for (const flipHorizontal of [false, true]) {
+        for (const flipVertical of [false, true]) {
+          const o = { rotation, flipHorizontal, flipVertical }
+          const p = mapVaultImagePointFromView(mapVaultImagePointToView({ x: 120, y: 40 }, 400, 300, o), 400, 300, o)
+          expect(p.x).toBeCloseTo(120)
+          expect(p.y).toBeCloseTo(40)
+          const r = mapVaultImageRectFromView(mapVaultImageRectToView({ x: 10, y: 20, width: 100, height: 50 }, 400, 300, o), 400, 300, o)
+          expect([r.x, r.y, r.width, r.height].map(Math.round)).toEqual([10, 20, 100, 50])
+        }
+      }
+    }
+    expect(vaultImageViewSize(400, 300, 90)).toEqual({ width: 300, height: 400 })
+  })
+
+  it("applies bipolar adjustments and leaves identity untouched", () => {
+    const base = () => new Uint8ClampedArray([100, 120, 140, 255])
+    const identity = base()
+    applyVaultImageAdjustments(identity, 1, 1, { brightness: 0, contrast: 0, saturation: 0, warmth: 0, tint: 0, sharpness: 0, noise: 0 }, 1)
+    expect(Array.from(identity)).toEqual([100, 120, 140, 255])
+    const bright = base()
+    applyVaultImageAdjustments(bright, 1, 1, { brightness: 50, contrast: 0, saturation: 0, warmth: 0, tint: 0, sharpness: 0, noise: 0 }, 1)
+    expect(bright[0]).toBeGreaterThan(100)
+    const warm = base()
+    applyVaultImageAdjustments(warm, 1, 1, { brightness: 0, contrast: 0, saturation: 0, warmth: 50, tint: 0, sharpness: 0, noise: 0 }, 1)
+    expect(warm[0]).toBeGreaterThan(100)
+    expect(warm[2]).toBeLessThan(140)
+  })
+})
diff --git a/src/services/vaultImageWorkbench.ts b/src/services/vaultImageWorkbench.ts
index 5a6f4b0..df74220 100644
--- a/src/services/vaultImageWorkbench.ts
+++ b/src/services/vaultImageWorkbench.ts
@@ -20,8 +20,20 @@ export interface VaultImageTransform {
   brightness?: number
   contrast?: number
   saturation?: number
+  /** Cool (-100) to warm (+100) colour temperature. */
+  warmth?: number
+  /** Green (-100) to magenta (+100) tint. */
+  tint?: number
+  /** Soften (-100) to sharpen (+100). */
+  sharpness?: number
+  /** Reduce noise (-100) to add film grain (+100). */
+  noise?: number
 }
 
+export const VAULT_IMAGE_ADJUSTMENT_KEYS = ["brightness", "contrast", "saturation", "warmth", "tint", "sharpness", "noise"] as const
+export type VaultImageAdjustmentKey = typeof VAULT_IMAGE_ADJUSTMENT_KEYS[number]
+export type VaultImageAdjustments = Record<VaultImageAdjustmentKey, number>
+
 export interface VaultImageDimensions {
   width: number
   height: number
@@ -80,6 +92,40 @@ export const resolveVaultImageOutputDimensions = (
   return { width: positiveInteger((requestedHeight as number) * ratio, 1), height: requestedHeight as number }
 }
 
+/** Clamps a crop rectangle to the source bounds; always at least 1 x 1 pixel. */
+export const normalizeVaultImageCrop = (
+  crop: VaultImageCrop,
+  sourceWidth: number,
+  sourceHeight: number,
+): VaultImageCrop => {
+  const width = positiveInteger(sourceWidth, 1)
+  const height = positiveInteger(sourceHeight, 1)
+  const x = Math.max(0, Math.min(width - 1, Math.round(Number.isFinite(crop.x) ? crop.x : 0)))
+  const y = Math.max(0, Math.min(height - 1, Math.round(Number.isFinite(crop.y) ? crop.y : 0)))
+  return {
+    x,
+    y,
+    width: Math.max(1, Math.min(width - x, Math.round(Number.isFinite(crop.width) ? crop.width : width))),
+    height: Math.max(1, Math.min(height - y, Math.round(Number.isFinite(crop.height) ? crop.height : height))),
+  }
+}
+
+const clampAdjustment = (value: number | undefined): number =>
+  Math.max(-100, Math.min(100, Number.isFinite(value) ? value as number : 0))
+
+export const vaultImageAdjustmentsOf = (transform: Partial<Pick<VaultImageTransform, VaultImageAdjustmentKey>>): VaultImageAdjustments => ({
+  brightness: clampAdjustment(transform.brightness),
+  contrast: clampAdjustment(transform.contrast),
+  saturation: clampAdjustment(transform.saturation),
+  warmth: clampAdjustment(transform.warmth),
+  tint: clampAdjustment(transform.tint),
+  sharpness: clampAdjustment(transform.sharpness),
+  noise: clampAdjustment(transform.noise),
+})
+
+export const hasVaultImageAdjustments = (transform: Partial<Pick<VaultImageTransform, VaultImageAdjustmentKey>>): boolean =>
+  VAULT_IMAGE_ADJUSTMENT_KEYS.some((key) => vaultImageAdjustmentsOf(transform)[key] !== 0)
+
 export const normalizeVaultImageTransform = (
   transform: VaultImageTransform,
   sourceWidth: number,
@@ -87,18 +133,7 @@ export const normalizeVaultImageTransform = (
 ): VaultImageTransform => {
   const width = positiveInteger(sourceWidth, 1)
   const height = positiveInteger(sourceHeight, 1)
-  const crop = transform.crop
-    ? (() => {
-        const x = Math.max(0, Math.min(width - 1, Math.round(Number.isFinite(transform.crop?.x) ? transform.crop.x : 0)))
-        const y = Math.max(0, Math.min(height - 1, Math.round(Number.isFinite(transform.crop?.y) ? transform.crop.y : 0)))
-        return {
-          x,
-          y,
-          width: Math.max(1, Math.min(width - x, Math.round(Number.isFinite(transform.crop?.width) ? transform.crop.width : width))),
-          height: Math.max(1, Math.min(height - y, Math.round(Number.isFinite(transform.crop?.height) ? transform.crop.height : height))),
-        }
-      })()
-    : null
+  const crop = transform.crop ? normalizeVaultImageCrop(transform.crop, width, height) : null
 
   const outputFormat = SUPPORTED_OUTPUT_FORMATS.includes(transform.outputFormat)
     ? transform.outputFormat
@@ -118,9 +153,7 @@ export const normalizeVaultImageTransform = (
     preserveAspectRatio: transform.preserveAspectRatio !== false,
     outputFormat,
     quality: Math.max(0.1, Math.min(1, Number.isFinite(transform.quality) ? transform.quality : 0.92)),
-    brightness: Math.max(-100, Math.min(100, Number.isFinite(transform.brightness) ? transform.brightness as number : 0)),
-    contrast: Math.max(-100, Math.min(100, Number.isFinite(transform.contrast) ? transform.contrast as number : 0)),
-    saturation: Math.max(-100, Math.min(100, Number.isFinite(transform.saturation) ? transform.saturation as number : 0)),
+    ...vaultImageAdjustmentsOf(transform),
   }
 }
 
@@ -155,8 +188,13 @@ export const transformVaultImage = async (
     const transform = normalizeVaultImageTransform(requestedTransform, bitmap.width, bitmap.height)
     const crop = transform.crop || { x: 0, y: 0, width: bitmap.width, height: bitmap.height }
     const cropped = createCanvas(crop.width, crop.height)
-    cropped.context.filter = `brightness(${100 + (transform.brightness || 0)}%) contrast(${100 + (transform.contrast || 0)}%) saturate(${100 + (transform.saturation || 0)}%)`
     cropped.context.drawImage(bitmap, crop.x, crop.y, crop.width, crop.height, 0, 0, crop.width, crop.height)
+    if (hasVaultImageAdjustments(transform)) {
+      // Pixel adjustments (not ctx.filter) so the output matches the live preview and works in every browser.
+      const image = cropped.context.getImageData(0, 0, crop.width, crop.height)
+      applyVaultImageAdjustments(image.data, crop.width, crop.height, vaultImageAdjustmentsOf(transform), vaultImageDetailRadius(bitmap.width, bitmap.height))
+      cropped.context.putImageData(image, 0, 0)
+    }
 
     const swapsAxes = transform.rotation === 90 || transform.rotation === 270
     const rotatedWidth = swapsAxes ? crop.height : crop.width
@@ -207,4 +245,323 @@ export const DEFAULT_VAULT_IMAGE_TRANSFORM: VaultImageTransform = {
   brightness: 0,
   contrast: 0,
   saturation: 0,
+  warmth: 0,
+  tint: 0,
+  sharpness: 0,
+  noise: 0,
+}
+
+// ---------------------------------------------------------------------------
+// Pixel adjustments (shared by the live preview and the exported output)
+// ---------------------------------------------------------------------------
+
+/**
+ * Blur / grain scale in source pixels. Large photos use a proportionally larger
+ * radius so sharpness, denoise and grain look the same at any resolution.
+ */
+export const vaultImageDetailRadius = (sourceWidth: number, sourceHeight: number): number =>
+  Math.max(1, Math.min(8, Math.round(Math.max(sourceWidth, sourceHeight) / 1600)))
+
+const clamp255 = (value: number): number => value < 0 ? 0 : value > 255 ? 255 : value
+
+/** Separable box blur of the RGB channels with edge clamping; alpha is copied unchanged. */
+const boxBlurRgb = (source: Uint8ClampedArray, width: number, height: number, radius: number): Uint8ClampedArray => {
+  const size = radius * 2 + 1
+  const temp = new Uint8ClampedArray(source.length)
+  const output = new Uint8ClampedArray(source.length)
+  for (let y = 0; y < height; y += 1) {
+    const row = y * width * 4
+    for (let channel = 0; channel < 3; channel += 1) {
+      let sum = 0
+      for (let k = -radius; k <= radius; k += 1) sum += source[row + Math.min(width - 1, Math.max(0, k)) * 4 + channel]
+      for (let x = 0; x < width; x += 1) {
+        temp[row + x * 4 + channel] = sum / size
+        sum += source[row + Math.min(width - 1, x + radius + 1) * 4 + channel] - source[row + Math.max(0, x - radius) * 4 + channel]
+      }
+    }
+  }
+  const stride = width * 4
+  for (let x = 0; x < width; x += 1) {
+    for (let channel = 0; channel < 3; channel += 1) {
+      const column = x * 4 + channel
+      let sum = 0
+      for (let k = -radius; k <= radius; k += 1) sum += temp[Math.min(height - 1, Math.max(0, k)) * stride + column]
+      for (let y = 0; y < height; y += 1) {
+        output[y * stride + column] = sum / size
+        sum += temp[Math.min(height - 1, y + radius + 1) * stride + column] - temp[Math.max(0, y - radius) * stride + column]
+      }
+    }
+  }
+  for (let index = 3; index < source.length; index += 4) output[index] = source[index]
+  return output
+}
+
+/** Deterministic 0..1 hash so grain is stable between renders and slider moves. */
+const grainHash = (x: number, y: number): number => {
+  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263)
+  h = Math.imul(h ^ (h >>> 13), 1274126177)
+  return ((h ^ (h >>> 16)) >>> 0) / 4294967295
+}
+
+/**
+ * Applies the vault image adjustments to RGBA pixel data in place.
+ * Order: brightness, contrast, saturation, warmth, tint, denoise, sharpness, grain.
+ * Brightness, contrast and saturation use the same formulas as the CSS filter functions.
+ */
+export const applyVaultImageAdjustments = (
+  data: Uint8ClampedArray,
+  width: number,
+  height: number,
+  adjustments: Partial<VaultImageAdjustments>,
+  radius = 1,
+): void => {
+  const adj = vaultImageAdjustmentsOf(adjustments)
+  const blurRadius = Math.max(1, Math.round(radius))
+  const brightness = 1 + adj.brightness / 100
+  const contrast = 1 + adj.contrast / 100
+  const saturation = 1 + adj.saturation / 100
+  const warm = adj.warmth * 0.4
+  const tint = adj.tint * 0.3
+  const hasColor = adj.brightness !== 0 || adj.contrast !== 0 || adj.saturation !== 0 || adj.warmth !== 0 || adj.tint !== 0
+
+  if (hasColor) {
+    const lr = 0.2126
+    const lg = 0.7152
+    const lb = 0.0722
+    const m00 = lr + (1 - lr) * saturation; const m01 = lg - lg * saturation; const m02 = lb - lb * saturation
+    const m10 = lr - lr * saturation; const m11 = lg + (1 - lg) * saturation; const m12 = lb - lb * saturation
+    const m20 = lr - lr * saturation; const m21 = lg - lg * saturation; const m22 = lb + (1 - lb) * saturation
+    for (let index = 0; index < data.length; index += 4) {
+      let r = clamp255(data[index] * brightness)
+      let g = clamp255(data[index + 1] * brightness)
+      let b = clamp255(data[index + 2] * brightness)
+      r = clamp255((r - 127.5) * contrast + 127.5)
+      g = clamp255((g - 127.5) * contrast + 127.5)
+      b = clamp255((b - 127.5) * contrast + 127.5)
+      const sr = clamp255(m00 * r + m01 * g + m02 * b)
+      const sg = clamp255(m10 * r + m11 * g + m12 * b)
+      const sb = clamp255(m20 * r + m21 * g + m22 * b)
+      data[index] = sr + warm + tint * 0.35
+      data[index + 1] = sg - tint
+      data[index + 2] = sb - warm + tint * 0.35
+    }
+  }
+
+  if (adj.noise < 0) {
+    // Edge-aware denoise: blend toward the blur only where the local difference is small.
+    const amount = -adj.noise / 100
+    const blurred = boxBlurRgb(data, width, height, blurRadius)
+    for (let index = 0; index < data.length; index += 4) {
+      const dr = blurred[index] - data[index]
+      const dg = blurred[index + 1] - data[index + 1]
+      const db = blurred[index + 2] - data[index + 2]
+      const difference = Math.max(Math.abs(dr), Math.abs(dg), Math.abs(db))
+      const weight = amount * Math.max(0, 1 - difference / 48)
+      data[index] += dr * weight
+      data[index + 1] += dg * weight
+      data[index + 2] += db * weight
+    }
+  }
+
+  if (adj.sharpness !== 0) {
+    const blurred = boxBlurRgb(data, width, height, blurRadius)
+    if (adj.sharpness > 0) {
+      const amount = (adj.sharpness / 100) * 1.5
+      for (let index = 0; index < data.length; index += 4) {
+        data[index] += (data[index] - blurred[index]) * amount
+        data[index + 1] += (data[index + 1] - blurred[index + 1]) * amount
+        data[index + 2] += (data[index + 2] - blurred[index + 2]) * amount
+      }
+    } else {
+      const mix = -adj.sharpness / 100
+      for (let index = 0; index < data.length; index += 4) {
+        data[index] += (blurred[index] - data[index]) * mix
+        data[index + 1] += (blurred[index + 1] - data[index + 1]) * mix
+        data[index + 2] += (blurred[index + 2] - data[index + 2]) * mix
+      }
+    }
+  }
+
+  if (adj.noise > 0) {
+    const strength = (adj.noise / 100) * 48
+    for (let y = 0; y < height; y += 1) {
+      const cellY = Math.floor(y / blurRadius)
+      for (let x = 0; x < width; x += 1) {
+        const grain = (grainHash(Math.floor(x / blurRadius), cellY) - 0.5) * 2 * strength
+        const index = (y * width + x) * 4
+        data[index] += grain
+        data[index + 1] += grain
+        data[index + 2] += grain
+      }
+    }
+  }
+}
+
+// ---------------------------------------------------------------------------
+// Source <-> preview coordinate mapping (crop lives in source pixels; the
+// preview shows the image after rotation and flips)
+// ---------------------------------------------------------------------------
+
+export interface VaultImagePoint { x: number; y: number }
+
+type VaultImageOrientation = Pick<VaultImageTransform, "rotation" | "flipHorizontal" | "flipVertical">
+
+/** Dimensions of the image after rotation (flips never change them). */
+export const vaultImageViewSize = (sourceWidth: number, sourceHeight: number, rotation: number): VaultImageDimensions => {
+  const turn = normalizeRotation(rotation)
+  return turn === 90 || turn === 270
+    ? { width: sourceHeight, height: sourceWidth }
+    : { width: sourceWidth, height: sourceHeight }
+}
+
+/** Maps a source-pixel point to the rotated/flipped view; matches the canvas order used by transformVaultImage. */
+export const mapVaultImagePointToView = (
+  point: VaultImagePoint,
+  sourceWidth: number,
+  sourceHeight: number,
+  orientation: VaultImageOrientation,
+): VaultImagePoint => {
+  const fx = orientation.flipHorizontal ? sourceWidth - point.x : point.x
+  const fy = orientation.flipVertical ? sourceHeight - point.y : point.y
+  switch (normalizeRotation(orientation.rotation)) {
+    case 90: return { x: sourceHeight - fy, y: fx }
+    case 180: return { x: sourceWidth - fx, y: sourceHeight - fy }
+    case 270: return { x: fy, y: sourceWidth - fx }
+    default: return { x: fx, y: fy }
+  }
+}
+
+/** Inverse of mapVaultImagePointToView. */
+export const mapVaultImagePointFromView = (
+  point: VaultImagePoint,
+  sourceWidth: number,
+  sourceHeight: number,
+  orientation: VaultImageOrientation,
+): VaultImagePoint => {
+  let fx: number
+  let fy: number
+  switch (normalizeRotation(orientation.rotation)) {
+    case 90: fx = point.y; fy = sourceHeight - point.x; break
+    case 180: fx = sourceWidth - point.x; fy = sourceHeight - point.y; break
+    case 270: fx = sourceWidth - point.y; fy = point.x; break
+    default: fx = point.x; fy = point.y
+  }
+  return {
+    x: orientation.flipHorizontal ? sourceWidth - fx : fx,
+    y: orientation.flipVertical ? sourceHeight - fy : fy,
+  }
+}
+
+const rectFromCorners = (a: VaultImagePoint, b: VaultImagePoint): VaultImageCrop => ({
+  x: Math.min(a.x, b.x),
+  y: Math.min(a.y, b.y),
+  width: Math.abs(a.x - b.x),
+  height: Math.abs(a.y - b.y),
+})
+
+export const mapVaultImageRectToView = (
+  rect: VaultImageCrop,
+  sourceWidth: number,
+  sourceHeight: number,
+  orientation: VaultImageOrientation,
+): VaultImageCrop => rectFromCorners(
+  mapVaultImagePointToView({ x: rect.x, y: rect.y }, sourceWidth, sourceHeight, orientation),
+  mapVaultImagePointToView({ x: rect.x + rect.width, y: rect.y + rect.height }, sourceWidth, sourceHeight, orientation),
+)
+
+export const mapVaultImageRectFromView = (
+  rect: VaultImageCrop,
+  sourceWidth: number,
+  sourceHeight: number,
+  orientation: VaultImageOrientation,
+): VaultImageCrop => rectFromCorners(
+  mapVaultImagePointFromView({ x: rect.x, y: rect.y }, sourceWidth, sourceHeight, orientation),
+  mapVaultImagePointFromView({ x: rect.x + rect.width, y: rect.y + rect.height }, sourceWidth, sourceHeight, orientation),
+)
+
+// ---------------------------------------------------------------------------
+// Live preview rendering (browser canvas)
+// ---------------------------------------------------------------------------
+
+export interface VaultImagePreviewProxy {
+  canvas: HTMLCanvasElement
+  sourceWidth: number
+  sourceHeight: number
+}
+
+export const VAULT_IMAGE_PREVIEW_MAX_SIZE = 1600
+
+/** Decodes the source once and keeps a downscaled copy that the live preview is rendered from. */
+export const createVaultImagePreviewProxy = async (
+  source: Blob,
+  maxSize = VAULT_IMAGE_PREVIEW_MAX_SIZE,
+): Promise<VaultImagePreviewProxy> => {
+  if (typeof document === "undefined") throw new Error("Image editing requires a browser environment.")
+  const bitmap = await createImageBitmap(source)
+  try {
+    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
+    const { canvas, context } = createCanvas(Math.max(1, Math.round(bitmap.width * scale)), Math.max(1, Math.round(bitmap.height * scale)))
+    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
+    return { canvas, sourceWidth: bitmap.width, sourceHeight: bitmap.height }
+  } finally {
+    bitmap.close()
+  }
+}
+
+export interface VaultImagePreviewOptions {
+  /** Draw the untouched source (no adjustments, rotation, flips or resize). */
+  original?: boolean
+  /** Reflect the requested resize aspect ratio. Off while the crop area is being edited. */
+  applyResize?: boolean
+}
+
+/**
+ * Draws the live preview into `target` and returns the size of the shown image
+ * in source pixels (after rotation), which is the coordinate space for the crop overlay.
+ */
+export const renderVaultImagePreview = (
+  target: HTMLCanvasElement,
+  proxy: VaultImagePreviewProxy,
+  requested: VaultImageTransform,
+  options: VaultImagePreviewOptions = {},
+): VaultImageDimensions => {
+  const { sourceWidth, sourceHeight } = proxy
+  const targetContext = target.getContext("2d")
+  if (!targetContext) throw new Error("Canvas rendering is unavailable in this browser.")
+  if (options.original) {
+    target.width = proxy.canvas.width
+    target.height = proxy.canvas.height
+    targetContext.drawImage(proxy.canvas, 0, 0)
+    return { width: sourceWidth, height: sourceHeight }
+  }
+
+  const transform = normalizeVaultImageTransform({ ...requested, crop: null }, sourceWidth, sourceHeight)
+  const scale = proxy.canvas.width / sourceWidth
+  const adjusted = createCanvas(proxy.canvas.width, proxy.canvas.height)
+  adjusted.context.drawImage(proxy.canvas, 0, 0)
+  if (hasVaultImageAdjustments(transform)) {
+    const image = adjusted.context.getImageData(0, 0, adjusted.canvas.width, adjusted.canvas.height)
+    const radius = Math.max(1, Math.round(vaultImageDetailRadius(sourceWidth, sourceHeight) * scale))
+    applyVaultImageAdjustments(image.data, adjusted.canvas.width, adjusted.canvas.height, vaultImageAdjustmentsOf(transform), radius)
+    adjusted.context.putImageData(image, 0, 0)
+  }
+
+  const view = vaultImageViewSize(adjusted.canvas.width, adjusted.canvas.height, transform.rotation)
+  const rotated = createCanvas(view.width, view.height)
+  rotated.context.translate(view.width / 2, view.height / 2)
+  rotated.context.rotate((transform.rotation * Math.PI) / 180)
+  rotated.context.scale(transform.flipHorizontal ? -1 : 1, transform.flipVertical ? -1 : 1)
+  rotated.context.drawImage(adjusted.canvas, -adjusted.canvas.width / 2, -adjusted.canvas.height / 2)
+
+  const targetWidth = view.width
+  let targetHeight = view.height
+  if (options.applyResize) {
+    const viewInSource = vaultImageViewSize(sourceWidth, sourceHeight, transform.rotation)
+    const output = resolveVaultImageOutputDimensions(viewInSource.width, viewInSource.height, transform)
+    targetHeight = Math.max(1, Math.round(view.width * (output.height / output.width)))
+  }
+  target.width = targetWidth
+  target.height = targetHeight
+  targetContext.drawImage(rotated.canvas, 0, 0, targetWidth, targetHeight)
+  return vaultImageViewSize(sourceWidth, sourceHeight, transform.rotation)
 }
diff --git a/src/studio-ui/index.ts b/src/studio-ui/index.ts
index 9bf0aa7..7da2ea4 100644
--- a/src/studio-ui/index.ts
+++ b/src/studio-ui/index.ts
@@ -129,10 +129,10 @@ export type {
   StudioCloseableBadgeProps,
   StudioTagEditorProps,
 } from "./primitives/StudioControls"
-export { StudioArrowToggle, StudioSideToggle, StudioDoubleSideToggle, StudioBarToggle, StudioDoubleSplitWordCounter } from "./primitives/StudioValueToggles";
+export { StudioArrowToggle, StudioSideToggle, StudioDoubleSideToggle, StudioDoubleSideTextCounter, StudioBarToggle, StudioDoubleSplitWordCounter } from "./primitives/StudioValueToggles";
 export { StudioPanelAccordion } from "./primitives/StudioPanelAccordion";
 export type { StudioPanelAccordionProps, StudioPanelAccordionItem } from "./primitives/StudioPanelAccordion";
-export type { StudioArrowToggleProps, StudioSideToggleProps, StudioDoubleSideToggleProps, StudioDoubleSplitWordCounterProps, StudioToggleAppearance } from "./primitives/StudioValueToggles";
+export type { StudioArrowToggleProps, StudioSideToggleProps, StudioDoubleSideToggleProps, StudioDoubleSideTextCounterProps, StudioDoubleSideTextCounterSide, StudioDoubleSplitWordCounterProps, StudioToggleAppearance } from "./primitives/StudioValueToggles";
 export { StudioComponentGrid, StudioComponentGridCell, StudioComponentGridRow } from "./primitives/StudioComponentGrid"
 export { StudioLayoutBuilder, STUDIO_LAYOUT_BUILDER_ENTRIES } from "./primitives/StudioLayoutBuilder"
 export {
diff --git a/src/studio-ui/primitives/StudioControls.tsx b/src/studio-ui/primitives/StudioControls.tsx
index 0555241..1fec849 100644
--- a/src/studio-ui/primitives/StudioControls.tsx
+++ b/src/studio-ui/primitives/StudioControls.tsx
@@ -2476,11 +2476,13 @@ export interface StudioSideTextCounterProps extends Omit<
   className?: string;
   inputClassName?: string;
   inputStyle?: React.CSSProperties;
+  /** Which edge carries the up/down rail. Default "right"; "left" is used by StudioDoubleSideTextCounter. */
+  railSide?: "left" | "right";
 }
 
 export const StudioSideTextCounter = React.forwardRef<HTMLInputElement, StudioSideTextCounterProps>(({
   value, onValueChange, min = 0, max = 100, step = 1,
-  size = "standard", disabled = false, ariaLabel = "Value",
+  size = "standard", disabled = false, ariaLabel = "Value", railSide = "right",
   className, inputClassName, inputStyle, ...inputProps
 }, ref) => {
   const interactionFocus = useStudioInteractionFocus();
@@ -2509,17 +2511,19 @@ export const StudioSideTextCounter = React.forwardRef<HTMLInputElement, StudioSi
     1, current, min, max, safeStep, adjust,
     disabled || !validBounds || !isAdjustable || current >= max,
   );
+  const rail = <span className="vt-studio-side-counter__actions" data-size={size}>
+    <button type="button" className={increment.isHolding ? "is-holding" : undefined} data-press-holding={increment.isHolding ? "true" : undefined} aria-label={`Increase ${ariaLabel}`} disabled={disabled || !validBounds || !isAdjustable || current >= max} {...increment.events} onClick={event => { increment.events.onClick(event); interactionFocus.pulse(); }}><ChevronUp aria-hidden="true" focusable="false" /></button>
+    <button type="button" className={decrement.isHolding ? "is-holding" : undefined} data-press-holding={decrement.isHolding ? "true" : undefined} aria-label={`Decrease ${ariaLabel}`} disabled={disabled || !validBounds || !isAdjustable || current <= min} {...decrement.events} onClick={event => { decrement.events.onClick(event); interactionFocus.pulse(); }}><ChevronDown aria-hidden="true" focusable="false" /></button>
+  </span>;
   return (
     <StudioSplitShell
-      layout="right"
+      layout={railSide}
       fieldSlot
       sizeVariant={size}
       className={studioClasses("vt-studio-side-counter", "vt-studio-side-text-counter", interactionFocus.active && "is-interaction-focus", `is-${size}`, className)}
-      railClassName="vt-studio-side-counter__rail"
-      rightRailContent={<span className="vt-studio-side-counter__actions" data-size={size}>
-        <button type="button" className={increment.isHolding ? "is-holding" : undefined} data-press-holding={increment.isHolding ? "true" : undefined} aria-label={`Increase ${ariaLabel}`} disabled={disabled || !validBounds || !isAdjustable || current >= max} {...increment.events} onClick={event => { increment.events.onClick(event); interactionFocus.pulse(); }}><ChevronUp aria-hidden="true" focusable="false" /></button>
-        <button type="button" className={decrement.isHolding ? "is-holding" : undefined} data-press-holding={decrement.isHolding ? "true" : undefined} aria-label={`Decrease ${ariaLabel}`} disabled={disabled || !validBounds || !isAdjustable || current <= min} {...decrement.events} onClick={event => { decrement.events.onClick(event); interactionFocus.pulse(); }}><ChevronDown aria-hidden="true" focusable="false" /></button>
-      </span>}
+      railClassName={railSide === "left" ? "vt-studio-left-counter__rail" : "vt-studio-side-counter__rail"}
+      leftRailContent={railSide === "left" ? rail : undefined}
+      rightRailContent={railSide === "right" ? rail : undefined}
       shellProps={{
         "data-vt-interaction-focus": interactionFocus.active ? "true" : undefined,
         onPointerDownCapture: interactionFocus.start,
@@ -2530,6 +2534,7 @@ export const StudioSideTextCounter = React.forwardRef<HTMLInputElement, StudioSi
         "data-vt-studio-control-family": "counter",
         "data-vt-studio-control-kind": "studio-side-text-counter",
         "data-vt-library-component": "StudioSideTextCounter",
+        "data-rail-side": railSide,
       }}
     >
       <StudioTextInput
@@ -3582,5 +3587,5 @@ export const StudioSplitStepper: React.FC<StudioSplitStepperProps> = ({
 StudioSplitStepper.displayName = "StudioSplitStepper"
 
 
-export { StudioArrowToggle, StudioSideToggle, StudioDoubleSideToggle, StudioBarToggle, STUDIO_VALUE_TOGGLE_VARIANTS } from "./StudioValueToggles";
-export type { StudioToggleAppearance, StudioArrowToggleProps, StudioSideToggleProps, StudioDoubleSideToggleProps, StudioBarToggleProps } from "./StudioValueToggles";
+export { StudioArrowToggle, StudioSideToggle, StudioDoubleSideToggle, StudioDoubleSideTextCounter, StudioBarToggle, STUDIO_VALUE_TOGGLE_VARIANTS } from "./StudioValueToggles";
+export type { StudioToggleAppearance, StudioArrowToggleProps, StudioSideToggleProps, StudioDoubleSideToggleProps, StudioDoubleSideTextCounterProps, StudioDoubleSideTextCounterSide, StudioBarToggleProps } from "./StudioValueToggles";
diff --git a/src/studio-ui/primitives/StudioValueToggles.tsx b/src/studio-ui/primitives/StudioValueToggles.tsx
index 81b9a95..419d60a 100644
--- a/src/studio-ui/primitives/StudioValueToggles.tsx
+++ b/src/studio-ui/primitives/StudioValueToggles.tsx
@@ -2,7 +2,7 @@ import React, { useCallback, useEffect, useRef } from "react";
 import "../../styles/studio-control-entry.css";
 import "../../styles/studio-control-value-toggles.css";
 import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
-import { StudioSplitShell, STUDIO_LEFT_WORD_OPTIONS } from "./StudioControls";
+import { StudioSplitShell, StudioSideTextCounter, STUDIO_LEFT_WORD_OPTIONS, type StudioSideTextCounterProps } from "./StudioControls";
 import { STUDIO_GLOBAL_DEFAULTS, STUDIO_CONTROL_SIZE_BASE, STUDIO_FOCUS_INTERACTION_TOKENS, type StudioControlSize } from "../tokens";
 
 export type StudioToggleAppearance = {
@@ -139,6 +139,45 @@ export function StudioDoubleSideToggle({ left, right, variant = "v1", rightAppea
   </div>;
 }
 
+/** Per-side props of a Double Side Text Counter: every StudioSideTextCounter prop except the shared ones. */
+export type StudioDoubleSideTextCounterSide = Omit<StudioSideTextCounterProps, "size" | "railSide" | "disabled" | "className">;
+
+export type StudioDoubleSideTextCounterProps = {
+  left: StudioDoubleSideTextCounterSide;
+  right: StudioDoubleSideTextCounterSide;
+  /** v1 draws the centre divider; v2 omits it, matching StudioDoubleSideToggle. */
+  variant?: "v1" | "v2";
+  size?: StudioControlSize;
+  disabled?: boolean;
+  /** Accessible name of the whole pair, for example "Crop position". */
+  ariaLabel?: string;
+  className?: string;
+};
+
+/**
+ * Two editable numeric text counters in the Double Side Toggle layout: the
+ * left half keeps its up/down rail on the outer left edge, the right half on
+ * the outer right edge, and the two text fields meet at the centre divider.
+ * Each half is a full StudioSideTextCounter, so typing, hold-to-repeat and
+ * min/max clamping behave exactly like the single counter.
+ */
+export function StudioDoubleSideTextCounter({ left, right, variant = "v1", size = "standard", disabled = false, ariaLabel = "Value pair", className }: StudioDoubleSideTextCounterProps) {
+  const noDivider = variant === "v2";
+  return <div className={["vt-studio-value-toggle", "vt-studio-value-toggle--double", "vt-studio-double-side-text-counter", className].filter(Boolean).join(" ")}
+    role="group" aria-label={ariaLabel} aria-disabled={disabled || undefined}
+    data-vt-studio-control="true" data-vt-studio-value-toggle="double-text-counter" data-vt-studio-control-family="counter"
+    data-vt-studio-control-kind="studio-double-side-text-counter" data-vt-library-component="StudioDoubleSideTextCounter"
+    data-variant={variant} data-size={size} style={focusModeStyle(size)}>
+    <div className="vt-studio-value-toggle__double-side">
+      <StudioSideTextCounter {...left} size={size} disabled={disabled} railSide="left" className="vt-studio-value-toggle--nested" />
+    </div>
+    {!noDivider && <span className="vt-studio-value-toggle__divider" aria-hidden="true" />}
+    <div className="vt-studio-value-toggle__double-side">
+      <StudioSideTextCounter {...right} size={size} disabled={disabled} railSide="right" className="vt-studio-value-toggle--nested" />
+    </div>
+  </div>;
+}
+
 export type StudioBarToggleProps = {
   value: number;
   onValueChange: (value: number) => void;
diff --git a/src/views/vault/VaultImageWorkbench.tsx b/src/views/vault/VaultImageWorkbench.tsx
index e2b8138..5f78060 100644
--- a/src/views/vault/VaultImageWorkbench.tsx
+++ b/src/views/vault/VaultImageWorkbench.tsx
@@ -1,21 +1,38 @@
 import React from "react"
 import { Image as ImageIcon, RotateCcw } from "lucide-react"
-import { StudioSideTextCounter, StudioSquareIconButton, StudioTextBox } from "../../studio-ui/primitives/StudioControls"
-import { SubToolboxInnerActionButton } from "../../components/Toolbox"
 import {
-  SubToolboxInput,
-  SubToolboxSelect,
-  SubToolboxStatePanel,
-} from "../../components/subtoolbox/SubToolboxPrimitives"
+  StudioCheckbox,
+  StudioDoubleSideTextCounter,
+  StudioDoubleSplitSlider,
+  StudioSideTextCounter,
+  StudioSideToggle,
+  StudioSplitLeftDropdown,
+  StudioSquareIconButton,
+  StudioTextBox,
+  StudioWordToggle,
+} from "../../studio-ui/primitives/StudioControls"
+import { SubToolboxInnerActionButton } from "../../components/Toolbox"
+import { SubToolboxStatePanel } from "../../components/subtoolbox/SubToolboxPrimitives"
 import { createImportedVaultAsset } from "../../services/vaultAdapter"
 import { createVaultOperation, transitionVaultOperation } from "../../services/vaultOperationLedger"
 import { resolveVaultMediaOperationPlan } from "../../services/vaultMediaOperations"
 import { computeVaultImagePalette } from "../../services/vaultImagePalette"
 import {
   DEFAULT_VAULT_IMAGE_TRANSFORM,
+  VAULT_IMAGE_ADJUSTMENT_KEYS,
+  createVaultImagePreviewProxy,
+  mapVaultImageRectFromView,
+  mapVaultImageRectToView,
+  normalizeVaultImageCrop,
+  renderVaultImagePreview,
+  resolveVaultImageOutputDimensions,
   transformVaultImage,
+  vaultImageAdjustmentsOf,
+  vaultImageViewSize,
+  type VaultImageAdjustmentKey,
   type VaultImageCrop,
   type VaultImageOutputFormat,
+  type VaultImagePreviewProxy,
   type VaultImageTransform,
   type VaultImageTransformResult,
 } from "../../services/vaultImageWorkbench"
@@ -38,73 +55,203 @@ export interface VaultImageWorkbenchProps {
   onOperationUpdated?: () => void
 }
 
+const ADJUSTMENT_CONTROLS: ReadonlyArray<{ key: VaultImageAdjustmentKey; label: string; hint: string }> = [
+  { key: "brightness", label: "Brightness", hint: "dark ↔ light" },
+  { key: "contrast", label: "Contrast", hint: "flat ↔ punchy" },
+  { key: "saturation", label: "Saturation", hint: "grey ↔ vivid" },
+  { key: "warmth", label: "Warmth / Temp", hint: "cool ↔ warm" },
+  { key: "tint", label: "Tint", hint: "green ↔ magenta" },
+  { key: "sharpness", label: "Sharpness", hint: "soft ↔ sharp" },
+  { key: "noise", label: "Noise", hint: "reduce ↔ add grain" },
+]
+
+const ROTATION_OPTIONS = ["0°", "90°", "180°", "270°"] as const
+
+const FORMAT_OPTIONS: Array<{ value: VaultImageOutputFormat; label: string }> = [
+  { value: "image/png", label: "PNG" },
+  { value: "image/jpeg", label: "JPEG" },
+  { value: "image/webp", label: "WEBP" },
+]
+
+const parseCount = (value: string): number | null => {
+  if (value.trim() === "") return null
+  const parsed = Number(value)
+  return Number.isFinite(parsed) ? parsed : null
+}
+
+const FieldLabel: React.FC<{ children: React.ReactNode; hint?: string; htmlFor?: string }> = ({ children, hint, htmlFor }) => (
+  <div className="flex items-baseline justify-between gap-2">
+    <label htmlFor={htmlFor} className="text-xs font-black uppercase">{children}</label>
+    {hint ? <span className="truncate text-[10px] font-bold uppercase opacity-55">{hint}</span> : null}
+  </div>
+)
+
+const CheckRow: React.FC<{ checked: boolean; label: string; onChange: (checked: boolean) => void }> = ({ checked, label, onChange }) => (
+  <label className="flex min-w-0 items-center gap-2 text-xs font-black uppercase">
+    <StudioCheckbox sizeVariant="compact" checked={checked} aria-label={label} onClick={() => onChange(!checked)} />
+    <span className="min-w-0 truncate">{label}</span>
+  </label>
+)
+
 export const VaultImageWorkbench: React.FC<VaultImageWorkbenchProps> = ({ asset, onDerivativeCreated, onOperationUpdated }) => {
   const [transform, setTransform] = React.useState<VaultImageTransform>({ ...DEFAULT_VAULT_IMAGE_TRANSFORM })
   const [cropEnabled, setCropEnabled] = React.useState(false)
   const [crop, setCrop] = React.useState<VaultImageCrop>({ x: 0, y: 0, width: 1, height: 1 })
   const [sourceDimensions, setSourceDimensions] = React.useState({ width: 1, height: 1 })
   const [result, setResult] = React.useState<VaultImageTransformResult | null>(null)
-  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null)
   const [busy, setBusy] = React.useState(false)
   const [error, setError] = React.useState("")
   const [message, setMessage] = React.useState("")
   const [savedDerivativeId, setSavedDerivativeId] = React.useState<string | null>(null)
   const [palette, setPalette] = React.useState<string[]>([])
   const [focalPoint, setFocalPoint] = React.useState({ x: 50, y: 50 })
-  const [cropDragStart, setCropDragStart] = React.useState<{ x: number; y: number } | null>(null)
+  const [showOriginal, setShowOriginal] = React.useState(false)
+  const [proxyVersion, setProxyVersion] = React.useState(0)
+  const [previewStatus, setPreviewStatus] = React.useState<"loading" | "ready" | "failed">("loading")
+  const [viewSize, setViewSize] = React.useState({ width: 1, height: 1 })
+  const [canvasSize, setCanvasSize] = React.useState({ width: 1, height: 1 })
+  const proxyRef = React.useRef<VaultImagePreviewProxy | null>(null)
+  const previewCanvasRef = React.useRef<HTMLCanvasElement | null>(null)
+  const stageRef = React.useRef<HTMLDivElement | null>(null)
+  const dragRef = React.useRef<
+    | { mode: "draw"; origin: { x: number; y: number } }
+    | { mode: "move"; offset: { x: number; y: number }; size: { width: number; height: number } }
+    | null
+  >(null)
 
   React.useEffect(() => {
     let cancelled = false
-    const loadDimensions = async () => {
+    proxyRef.current = null
+    setPreviewStatus("loading")
+    const load = async () => {
       const sourceUrl = asset.url || asset.previewUrl
       if (!sourceUrl) {
         setError("This image has no readable source URL. Re-import the original image to edit it.")
+        setPreviewStatus("failed")
         return
       }
       try {
         const response = await fetch(sourceUrl)
         if (!response.ok) throw new Error(`Image source returned HTTP ${response.status}.`)
-        const blob = await response.blob()
-        const bitmap = await createImageBitmap(blob)
-        if (cancelled) {
-          bitmap.close()
-          return
-        }
-        const dimensions = { width: bitmap.width, height: bitmap.height }
-        bitmap.close()
+        const proxy = await createVaultImagePreviewProxy(await response.blob())
+        if (cancelled) return
+        proxyRef.current = proxy
+        const dimensions = { width: proxy.sourceWidth, height: proxy.sourceHeight }
         setSourceDimensions(dimensions)
+        setViewSize(dimensions)
         setCrop({ x: 0, y: 0, ...dimensions })
         setTransform((current) => ({ ...current, crop: null }))
         setError("")
+        setPreviewStatus("ready")
+        setProxyVersion((value) => value + 1)
       } catch {
-        if (!cancelled) setError("The source image cannot be read by this browser. Check its access/CORS permissions or import a local copy.")
+        if (cancelled) return
+        setError("The source image cannot be read by this browser. Check its access/CORS permissions or import a local copy.")
+        setPreviewStatus("failed")
       }
     }
-    void loadDimensions()
+    void load()
     return () => {
       cancelled = true
     }
   }, [asset.id, asset.url, asset.previewUrl])
 
-  React.useEffect(() => () => {
-    if (previewUrl) URL.revokeObjectURL(previewUrl)
-  }, [previewUrl])
+  // Live preview: re-render whenever an edit, the crop mode or Show Original changes.
+  React.useEffect(() => {
+    const proxy = proxyRef.current
+    const canvas = previewCanvasRef.current
+    if (!proxy || !canvas || previewStatus !== "ready") return
+    const frame = window.requestAnimationFrame(() => {
+      try {
+        const view = renderVaultImagePreview(canvas, proxy, transform, { original: showOriginal, applyResize: !cropEnabled })
+        setViewSize((current) => current.width === view.width && current.height === view.height ? current : view)
+        const drawn = { width: canvas.width, height: canvas.height }
+        setCanvasSize((current) => current.width === drawn.width && current.height === drawn.height ? current : drawn)
+      } catch (caught) {
+        setError(caught instanceof Error ? caught.message : "The live preview could not be drawn.")
+      }
+    })
+    return () => window.cancelAnimationFrame(frame)
+  }, [proxyVersion, previewStatus, transform, cropEnabled, showOriginal])
 
-  const invalidatePreview = () => {
+  const invalidateResult = () => {
     setResult(null)
     setSavedDerivativeId(null)
-    setPreviewUrl((previous) => {
-      if (previous) URL.revokeObjectURL(previous)
-      return null
-    })
   }
 
   const patchTransform = (patch: Partial<VaultImageTransform>) => {
     setTransform((current) => ({ ...current, ...patch }))
-    invalidatePreview()
+    invalidateResult()
+    setMessage("")
+  }
+
+  const updateCrop = (next: VaultImageCrop) => {
+    setCrop(normalizeVaultImageCrop(next, sourceDimensions.width, sourceDimensions.height))
+    invalidateResult()
     setMessage("")
   }
 
+  const orientation = {
+    rotation: transform.rotation,
+    flipHorizontal: transform.flipHorizontal,
+    flipVertical: transform.flipVertical,
+  }
+  const cropOnView = mapVaultImageRectToView(crop, sourceDimensions.width, sourceDimensions.height, orientation)
+  const basis = cropEnabled ? crop : sourceDimensions
+  const turned = vaultImageViewSize(basis.width, basis.height, transform.rotation)
+  const outputDimensions = resolveVaultImageOutputDimensions(turned.width, turned.height, transform)
+  const cropIsPartial = crop.x > 0 || crop.y > 0 || crop.width < sourceDimensions.width || crop.height < sourceDimensions.height
+
+  const pointerToView = (event: React.PointerEvent<HTMLDivElement>) => {
+    const bounds = event.currentTarget.getBoundingClientRect()
+    return {
+      x: Math.max(0, Math.min(viewSize.width, (event.clientX - bounds.left) / Math.max(1, bounds.width) * viewSize.width)),
+      y: Math.max(0, Math.min(viewSize.height, (event.clientY - bounds.top) / Math.max(1, bounds.height) * viewSize.height)),
+    }
+  }
+
+  const commitViewRect = (rect: VaultImageCrop) => {
+    updateCrop(mapVaultImageRectFromView(rect, sourceDimensions.width, sourceDimensions.height, orientation))
+  }
+
+  const onStagePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
+    if (!cropEnabled || showOriginal || previewStatus !== "ready") return
+    const point = pointerToView(event)
+    const inside = cropIsPartial
+      && point.x >= cropOnView.x && point.x <= cropOnView.x + cropOnView.width
+      && point.y >= cropOnView.y && point.y <= cropOnView.y + cropOnView.height
+    event.currentTarget.setPointerCapture(event.pointerId)
+    if (inside) {
+      dragRef.current = { mode: "move", offset: { x: point.x - cropOnView.x, y: point.y - cropOnView.y }, size: { width: cropOnView.width, height: cropOnView.height } }
+    } else {
+      dragRef.current = { mode: "draw", origin: point }
+      commitViewRect({ x: point.x, y: point.y, width: 1, height: 1 })
+    }
+  }
+
+  const onStagePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
+    const drag = dragRef.current
+    if (!drag) return
+    const point = pointerToView(event)
+    if (drag.mode === "draw") {
+      commitViewRect({
+        x: Math.min(drag.origin.x, point.x),
+        y: Math.min(drag.origin.y, point.y),
+        width: Math.max(1, Math.abs(point.x - drag.origin.x)),
+        height: Math.max(1, Math.abs(point.y - drag.origin.y)),
+      })
+    } else {
+      commitViewRect({
+        x: Math.max(0, Math.min(viewSize.width - drag.size.width, point.x - drag.offset.x)),
+        y: Math.max(0, Math.min(viewSize.height - drag.size.height, point.y - drag.offset.y)),
+        width: drag.size.width,
+        height: drag.size.height,
+      })
+    }
+  }
+
+  const endStageDrag = () => { dragRef.current = null }
+
   const apply = async () => {
     setBusy(true)
     setError("")
@@ -125,16 +272,10 @@ export const VaultImageWorkbench: React.FC<VaultImageWorkbenchProps> = ({ asset,
         }],
       })
       if (!plan.allowed) throw new Error(plan.reason || "Image transformation is not available for this asset.")
-      const nextTransform = { ...transform, crop: cropEnabled ? crop : null }
-      const transformed = await transformVaultImage(sourceBlob, nextTransform)
+      const transformed = await transformVaultImage(sourceBlob, { ...transform, crop: cropEnabled ? crop : null })
       setSavedDerivativeId(null)
-      const nextUrl = URL.createObjectURL(transformed.blob)
-      setPreviewUrl((previous) => {
-        if (previous) URL.revokeObjectURL(previous)
-        return nextUrl
-      })
       setResult(transformed)
-      setMessage("Preview generated from real image bytes. The source asset has not been changed.")
+      setMessage("Output rendered from real image bytes. The source asset has not been changed.")
     } catch (caught) {
       setError(caught instanceof Error ? caught.message : "The image transformation failed.")
     } finally {
@@ -168,12 +309,10 @@ export const VaultImageWorkbench: React.FC<VaultImageWorkbenchProps> = ({ asset,
     setFocalPoint({ x: 50, y: 50 })
     setPalette([])
     setCropEnabled(false)
+    setShowOriginal(false)
     setCrop({ x: 0, y: 0, ...sourceDimensions })
     setResult(null)
-    setPreviewUrl((previous) => {
-      if (previous) URL.revokeObjectURL(previous)
-      return null
-    })
+    setSavedDerivativeId(null)
     setError("")
     setMessage("Operation settings reset. The source asset remains unchanged.")
   }
@@ -190,6 +329,7 @@ export const VaultImageWorkbench: React.FC<VaultImageWorkbenchProps> = ({ asset,
 
   const saveToVault = async () => {
     if (!result) return
+    const adjustments = vaultImageAdjustmentsOf(transform)
     const operationRecord = createVaultOperation({
       type: "image-transform",
       label: "Image derivative · " + asset.name,
@@ -203,6 +343,7 @@ export const VaultImageWorkbench: React.FC<VaultImageWorkbenchProps> = ({ asset,
         resizeHeight: transform.resizeHeight,
         outputFormat: result.mimeType,
         quality: transform.quality,
+        ...adjustments,
       },
     })
     transitionVaultOperation(operationRecord.id, "queued")
@@ -236,9 +377,7 @@ export const VaultImageWorkbench: React.FC<VaultImageWorkbenchProps> = ({ asset,
             preserveAspectRatio: transform.preserveAspectRatio,
             outputFormat: result.mimeType,
             quality: transform.quality,
-            brightness: transform.brightness || 0,
-            contrast: transform.contrast || 0,
-            saturation: transform.saturation || 0,
+            ...adjustments,
           },
           focalPoint,
           extractedPalette: palette,
@@ -270,198 +409,215 @@ export const VaultImageWorkbench: React.FC<VaultImageWorkbenchProps> = ({ asset,
     return <StudioTextBox size="standard" role="status" aria-live="polite">Select one image asset to use the Image Workbench.</StudioTextBox>
   }
 
+  const adjustments = vaultImageAdjustmentsOf(transform)
+  const stageAspect = canvasSize.width / Math.max(1, canvasSize.height)
+  const editedCount = VAULT_IMAGE_ADJUSTMENT_KEYS.filter((key) => adjustments[key] !== 0).length
+  const cropPercent = (value: number, total: number) => `${(value / Math.max(1, total)) * 100}%`
+
   return (
     <section className="flex min-w-0 flex-col gap-3 rounded-md border-2 border-current p-3" data-vault-image-workbench aria-label="Image Workbench">
       <header className="flex items-start gap-2">
         <ImageIcon aria-hidden="true" className="mt-0.5 shrink-0" />
         <div>
           <h3 className="text-sm font-black uppercase">Image Workbench</h3>
-          <p className="text-xs font-bold opacity-65">Non-destructive crop, transform, resize, optimize, and derivative preview</p>
+          <p className="text-xs font-bold opacity-65">Non-destructive live edits, crop, resize, optimize, and derivative output</p>
         </div>
       </header>
-        <div className="flex flex-wrap items-center gap-2">
-          <span className="text-xs font-black uppercase">Source: {asset.name}</span>
-          <span className="text-xs font-bold opacity-65">{sourceDimensions.width} × {sourceDimensions.height}</span>
-          <span className="text-xs font-bold opacity-65">{Math.ceil((asset.metadata?.byteSize as number || 0) / 1024)} KB source metadata</span>
-        </div>
-
-        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
-          <div className="flex flex-col gap-1">
-            <label className="text-xs font-black uppercase" htmlFor="vault-image-rotation">Rotate</label>
-            <SubToolboxSelect id="vault-image-rotation" value={String(transform.rotation)} onChange={(event) => patchTransform({ rotation: Number(event.target.value) })}>
-              <option value="0">0°</option><option value="90">90°</option><option value="180">180°</option><option value="270">270°</option>
-            </SubToolboxSelect>
-          </div>
-          <div className="flex flex-col gap-1">
-            <label className="text-xs font-black uppercase" htmlFor="vault-image-format">Output format</label>
-            <SubToolboxSelect id="vault-image-format" value={transform.outputFormat} onChange={(event) => patchTransform({ outputFormat: event.target.value as VaultImageOutputFormat })}>
-              <option value="image/png">PNG · lossless</option><option value="image/jpeg">JPEG · compressed</option><option value="image/webp">WebP · compact</option>
-            </SubToolboxSelect>
-          </div>
-        </div>
 
-        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
-          <label className="flex items-center gap-2 text-xs font-black uppercase">
-            <input type="checkbox" checked={transform.flipHorizontal} onChange={(event) => patchTransform({ flipHorizontal: event.target.checked })} /> Flip horizontal
-          </label>
-          <label className="flex items-center gap-2 text-xs font-black uppercase">
-            <input type="checkbox" checked={transform.flipVertical} onChange={(event) => patchTransform({ flipVertical: event.target.checked })} /> Flip vertical
-          </label>
-          <label className="flex items-center gap-2 text-xs font-black uppercase">
-            <input type="checkbox" checked={transform.preserveAspectRatio} onChange={(event) => patchTransform({ preserveAspectRatio: event.target.checked })} /> Preserve aspect ratio
-          </label>
-          <label className="flex items-center gap-2 text-xs font-black uppercase">
-            <input type="checkbox" checked={cropEnabled} onChange={(event) => { setCropEnabled(event.target.checked); invalidatePreview(); setMessage("") }} /> Enable pixel crop
-          </label>
+      <div data-vault-image-preview className="sticky top-0 z-10 flex min-w-0 flex-col gap-2 rounded-md border-2 border-current bg-white p-2">
+        <div className="flex flex-wrap items-center justify-between gap-2">
+          <span className="min-w-0 truncate text-xs font-black uppercase" title={asset.name}>{asset.name}</span>
+          <StudioWordToggle
+            size="28"
+            aria-label="Preview mode"
+            data-vault-image-preview-toggle
+            words={["SHOW EDITS", "SHOW ORIGINAL"]}
+            value={showOriginal}
+            onValueChange={setShowOriginal}
+          />
         </div>
-
-        {cropEnabled ? (
-          <>
-          <div className="flex flex-col gap-1">
-            <p className="text-xs font-black uppercase">Drag on the source image to set the crop area</p>
+        <div
+          className="flex w-full justify-center rounded border-2 border-current"
+          style={{ backgroundImage: "conic-gradient(#d8d8d8 25%, #f4f4f4 0 50%, #d8d8d8 0 75%, #f4f4f4 0)", backgroundSize: "16px 16px" }}
+        >
+          {previewStatus === "failed" ? (
+            asset.previewUrl || asset.url
+              ? <img src={asset.previewUrl || asset.url || ""} alt={`Source image: ${asset.name}`} className="max-h-[42vh] w-full object-contain" />
+              : <div className="p-6 text-xs font-black uppercase">No preview available</div>
+          ) : (
             <div
-              className="relative w-full touch-none select-none overflow-hidden rounded border-2 border-current"
-              style={{ aspectRatio: sourceDimensions.width + " / " + sourceDimensions.height }}
-              onPointerDown={(event) => {
-                const bounds = event.currentTarget.getBoundingClientRect()
-                const x = Math.max(0, Math.min(sourceDimensions.width - 1, Math.round((event.clientX - bounds.left) / bounds.width * sourceDimensions.width)))
-                const y = Math.max(0, Math.min(sourceDimensions.height - 1, Math.round((event.clientY - bounds.top) / bounds.height * sourceDimensions.height)))
-                event.currentTarget.setPointerCapture(event.pointerId)
-                setCropDragStart({ x, y })
-                invalidatePreview()
-                setCrop({ x, y, width: 1, height: 1 })
-              }}
-              onPointerMove={(event) => {
-                if (!cropDragStart) return
-                const bounds = event.currentTarget.getBoundingClientRect()
-                const x = Math.max(0, Math.min(sourceDimensions.width, Math.round((event.clientX - bounds.left) / bounds.width * sourceDimensions.width)))
-                const y = Math.max(0, Math.min(sourceDimensions.height, Math.round((event.clientY - bounds.top) / bounds.height * sourceDimensions.height)))
-                invalidatePreview()
-                setCrop({ x: Math.min(cropDragStart.x, x), y: Math.min(cropDragStart.y, y), width: Math.max(1, Math.abs(x - cropDragStart.x)), height: Math.max(1, Math.abs(y - cropDragStart.y)) })
-              }}
-              onPointerUp={() => setCropDragStart(null)}
-              onPointerCancel={() => setCropDragStart(null)}
+              ref={stageRef}
+              data-vault-image-stage
+              data-crop-active={cropEnabled && !showOriginal ? "true" : undefined}
+              className={`relative overflow-hidden touch-none select-none ${cropEnabled && !showOriginal ? "cursor-crosshair" : ""}`}
+              style={{ overflow: "hidden", width: `min(100%, ${(42 * stageAspect).toFixed(3)}vh)`, aspectRatio: `${canvasSize.width} / ${canvasSize.height}` }}
+              onPointerDown={onStagePointerDown}
+              onPointerMove={onStagePointerMove}
+              onPointerUp={endStageDrag}
+              onPointerCancel={endStageDrag}
             >
-              <img src={asset.previewUrl || asset.url || ""} alt="Source crop selection" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full object-fill" />
-              <div className="pointer-events-none absolute border-2 border-dashed border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.35)]" style={{ left: (crop.x / sourceDimensions.width * 100) + "%", top: (crop.y / sourceDimensions.height * 100) + "%", width: (crop.width / sourceDimensions.width * 100) + "%", height: (crop.height / sourceDimensions.height * 100) + "%" }} />
-            </div>
-          </div>
-        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
-            {(["x", "y", "width", "height"] as const).map((key) => (
-              <label className="flex min-w-0 flex-col gap-1 text-xs font-black uppercase" key={key}>
-                {key}
-                <StudioSideTextCounter
-                  ariaLabel={`Crop ${key}`}
-                  value={crop[key]}
-                  min={key === "width" || key === "height" ? 1 : 0}
-                  max={key === "x" ? sourceDimensions.width - 1 : key === "y" ? sourceDimensions.height - 1 : 16384}
-                  step={1}
-                  inputMode="numeric"
-                  onValueChange={(value) => { invalidatePreview(); setCrop((current) => ({ ...current, [key]: value.trim() === "" ? (key === "width" || key === "height" ? 1 : 0) : Number(value) })) }}
+              <canvas
+                ref={previewCanvasRef}
+                role="img"
+                aria-label={showOriginal ? `Original image: ${asset.name}` : `Live edited preview of ${asset.name}`}
+                className="pointer-events-none absolute inset-0 block h-full w-full"
+              />
+              {cropEnabled && !showOriginal ? (
+                <div
+                  data-vault-image-crop-overlay
+                  className="pointer-events-none absolute border-2 border-dashed border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]"
+                  style={{
+                    left: cropPercent(cropOnView.x, viewSize.width),
+                    top: cropPercent(cropOnView.y, viewSize.height),
+                    width: cropPercent(cropOnView.width, viewSize.width),
+                    height: cropPercent(cropOnView.height, viewSize.height),
+                  }}
                 />
-              </label>
-            ))}
-          </div>
-          </>
-        ) : null}
-
-        <div className="grid grid-cols-2 gap-2">
-          <div className="flex min-w-0 flex-col gap-1 text-xs font-black uppercase">
-            <label htmlFor="vault-image-resize-width">Resize width</label>
-            <div className="flex min-w-0 items-stretch gap-1">
-              <div className="min-w-0 flex-1">
-                <StudioSideTextCounter id="vault-image-resize-width" ariaLabel="Resize width" value={transform.resizeWidth ?? ""} min={1} max={16384} step={1} inputMode="numeric" placeholder="Original" onValueChange={(value) => patchTransform({ resizeWidth: value.trim() ? Number(value) : null })} />
-              </div>
-              <StudioSquareIconButton label="Reset resize width to original" tooltip={`Original width: ${sourceDimensions.width}px`} icon={<RotateCcw aria-hidden="true" size={14} />} sizeVariant="compact" onClick={() => patchTransform({ resizeWidth: sourceDimensions.width })} />
+              ) : null}
+              {previewStatus === "loading" ? <div className="absolute inset-0 grid place-items-center bg-white/70 text-xs font-black uppercase">Loading preview…</div> : null}
             </div>
-          </div>
-          <div className="flex min-w-0 flex-col gap-1 text-xs font-black uppercase">
-            <label htmlFor="vault-image-resize-height">Resize height</label>
-            <div className="flex min-w-0 items-stretch gap-1">
-              <div className="min-w-0 flex-1">
-                <StudioSideTextCounter id="vault-image-resize-height" ariaLabel="Resize height" value={transform.resizeHeight ?? ""} min={1} max={16384} step={1} inputMode="numeric" placeholder="Original" onValueChange={(value) => patchTransform({ resizeHeight: value.trim() ? Number(value) : null })} />
-              </div>
-              <StudioSquareIconButton label="Reset resize height to original" tooltip={`Original height: ${sourceDimensions.height}px`} icon={<RotateCcw aria-hidden="true" size={14} />} sizeVariant="compact" onClick={() => patchTransform({ resizeHeight: sourceDimensions.height })} />
-            </div>
-          </div>
+          )}
         </div>
-        <div className="grid grid-cols-3 gap-2">
-          <label className="flex min-w-0 flex-col gap-1 text-xs font-black uppercase">
-            Brightness (-100 to 100)
-            <StudioSideTextCounter ariaLabel="Brightness" value={transform.brightness ?? 0} min={-100} max={100} step={1} inputMode="decimal" onValueChange={(value) => patchTransform({ brightness: value.trim() === "" ? 0 : Number(value) })} />
-          </label>
-          <label className="flex min-w-0 flex-col gap-1 text-xs font-black uppercase">
-            Contrast (-100 to 100)
-            <StudioSideTextCounter ariaLabel="Contrast" value={transform.contrast ?? 0} min={-100} max={100} step={1} inputMode="decimal" onValueChange={(value) => patchTransform({ contrast: value.trim() === "" ? 0 : Number(value) })} />
-          </label>
-          <label className="flex min-w-0 flex-col gap-1 text-xs font-black uppercase">
-            Saturation (-100 to 100)
-            <StudioSideTextCounter ariaLabel="Saturation" value={transform.saturation ?? 0} min={-100} max={100} step={1} inputMode="decimal" onValueChange={(value) => patchTransform({ saturation: value.trim() === "" ? 0 : Number(value) })} />
-          </label>
+        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold uppercase opacity-70" aria-live="polite">
+          <span>Source {sourceDimensions.width} × {sourceDimensions.height}</span>
+          <span>Output {outputDimensions.width} × {outputDimensions.height}</span>
+          <span>{showOriginal ? "Showing original" : editedCount || transform.rotation || transform.flipHorizontal || transform.flipVertical || cropEnabled ? "Live edits" : "No edits yet"}</span>
+          {cropEnabled && !showOriginal ? <span>Drag the image to set the crop · drag inside the box to move it</span> : null}
         </div>
+      </div>
 
-        <div className="grid grid-cols-3 gap-2">
-          <label className="flex min-w-0 flex-col gap-1 text-xs font-black uppercase">
-            Focal point X (%)
-            <StudioSideTextCounter ariaLabel="Focal point X" value={focalPoint.x} min={0} max={100} step={1} inputMode="decimal" onValueChange={(value) => { invalidatePreview(); setFocalPoint((current) => ({ ...current, x: Math.max(0, Math.min(100, value.trim() === "" ? 0 : Number(value))) })) }} />
-          </label>
-          <label className="flex min-w-0 flex-col gap-1 text-xs font-black uppercase">
-            Focal point Y (%)
-            <StudioSideTextCounter ariaLabel="Focal point Y" value={focalPoint.y} min={0} max={100} step={1} inputMode="decimal" onValueChange={(value) => { invalidatePreview(); setFocalPoint((current) => ({ ...current, y: Math.max(0, Math.min(100, value.trim() === "" ? 0 : Number(value))) })) }} />
-          </label>
-          <label className="flex min-w-0 flex-col gap-1 text-xs font-black uppercase">
-            JPEG / WebP quality
-            <StudioSideTextCounter ariaLabel="JPEG / WebP quality" value={transform.quality} min={0.1} max={1} step={0.05} inputMode="decimal" onValueChange={(value) => patchTransform({ quality: value.trim() === "" ? DEFAULT_VAULT_IMAGE_TRANSFORM.quality : Number(value) })} />
-          </label>
-          <div className="col-span-3 flex flex-wrap items-end gap-2">
-            <SubToolboxInnerActionButton label="Thumbnail Preset" iconName="image" tone="orange" onClick={() => patchTransform({ resizeWidth: 1280, resizeHeight: 720, preserveAspectRatio: true })} disabled={busy} />
-            <SubToolboxInnerActionButton label="Web Optimize" iconName="refresh" tone="green" onClick={() => patchTransform({ resizeWidth: 1920, resizeHeight: 1080, preserveAspectRatio: true, outputFormat: "image/webp", quality: 0.82 })} disabled={busy} />
+      <div className="grid grid-cols-1 gap-3 md:grid-cols-2" data-vault-image-adjustments>
+        {ADJUSTMENT_CONTROLS.map(({ key, label, hint }) => (
+          <div key={key} className="flex min-w-0 flex-col gap-1">
+            <FieldLabel hint={hint}>{label}</FieldLabel>
+            <StudioDoubleSplitSlider
+              ariaLabel={label}
+              value={adjustments[key]}
+              min={-100}
+              max={100}
+              step={1}
+              onValueChange={(value) => patchTransform({ [key]: value })}
+            />
           </div>
+        ))}
+      </div>
+
+      <div className="grid grid-cols-2 gap-3" data-vault-image-rotate-format-row>
+        <div className="flex min-w-0 flex-col gap-1">
+          <FieldLabel>Rotate</FieldLabel>
+          <StudioSideToggle
+            ariaLabel="Rotate"
+            options={ROTATION_OPTIONS}
+            value={`${transform.rotation}°`}
+            onValueChange={(value) => patchTransform({ rotation: parseInt(value, 10) || 0 })}
+          />
         </div>
-        <div className="flex flex-wrap gap-2">
-          <SubToolboxInnerActionButton label={busy ? "Processing…" : "Apply & Preview"} iconName="image" tone="cyan" onClick={() => void apply()} disabled={busy} />
-          <SubToolboxInnerActionButton label="Extract Palette" iconName="palette" tone="purple" onClick={() => void extractPalette()} disabled={busy} />
-          <SubToolboxInnerActionButton label="Reset" iconName="refresh" tone="yellow" onClick={reset} disabled={busy} />
+        <div className="flex min-w-0 flex-col gap-1">
+          <FieldLabel>Output format</FieldLabel>
+          <StudioSplitLeftDropdown
+            ariaLabel="Output format"
+            options={FORMAT_OPTIONS}
+            value={transform.outputFormat}
+            onChange={(value) => patchTransform({ outputFormat: value as VaultImageOutputFormat })}
+          />
         </div>
-        {palette.length ? (
-          <div className="flex flex-wrap items-center gap-2" aria-label="Extracted image palette">
-            <span className="text-xs font-black uppercase">Palette</span>
-            {palette.map((color) => (
-              <div key={color} className="flex items-center gap-1 rounded border border-current p-1 text-xs font-black">
-                <span aria-hidden="true" className="inline-block h-5 w-5 rounded-sm border border-black/20" style={{ backgroundColor: color }} />
-                {color}
-              </div>
-            ))}
+      </div>
+
+      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
+        <CheckRow checked={transform.flipHorizontal} label="Flip horizontal" onChange={(checked) => patchTransform({ flipHorizontal: checked })} />
+        <CheckRow checked={transform.flipVertical} label="Flip vertical" onChange={(checked) => patchTransform({ flipVertical: checked })} />
+        <CheckRow checked={transform.preserveAspectRatio} label="Preserve aspect ratio" onChange={(checked) => patchTransform({ preserveAspectRatio: checked })} />
+        <CheckRow checked={cropEnabled} label="Enable pixel crop" onChange={(checked) => { setCropEnabled(checked); invalidateResult(); setMessage("") }} />
+      </div>
+
+      {cropEnabled ? (
+        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" data-vault-image-crop-controls>
+          <div className="flex min-w-0 flex-col gap-1">
+            <FieldLabel hint="px">Crop position · X / Y</FieldLabel>
+            <StudioDoubleSideTextCounter
+              ariaLabel="Crop position"
+              left={{ ariaLabel: "Crop X", value: crop.x, min: 0, max: sourceDimensions.width - 1, step: 1, inputMode: "numeric", onValueChange: (value) => updateCrop({ ...crop, x: parseCount(value) ?? 0 }) }}
+              right={{ ariaLabel: "Crop Y", value: crop.y, min: 0, max: sourceDimensions.height - 1, step: 1, inputMode: "numeric", onValueChange: (value) => updateCrop({ ...crop, y: parseCount(value) ?? 0 }) }}
+            />
           </div>
-        ) : null}
-
-        {error ? <SubToolboxStatePanel level="l1" state="error" message={error} /> : null}
-        {message ? <SubToolboxStatePanel level="l1" state="ready" message={message} /> : null}
-
-        {result && previewUrl ? (
-          <section className="flex min-w-0 flex-col gap-3 rounded-md border-2 border-current p-3" aria-label="Image transformation result">
-            <div className="text-xs font-black uppercase">Result · {result.width} × {result.height} · {(result.byteSize / 1024).toFixed(1)} KB · {result.mimeType}</div>
-            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
-              <figure className="min-w-0">
-                <figcaption className="mb-1 text-xs font-black uppercase">Source</figcaption>
-                <img src={asset.previewUrl || asset.url || ""} alt={`Source image: ${asset.name}`} className="max-h-72 w-full object-contain" />
-              </figure>
-              <figure className="min-w-0">
-                <figcaption className="mb-1 text-xs font-black uppercase">Before / After</figcaption>
-                <img src={previewUrl} alt={`Transformed preview of ${asset.name}`} className="max-h-72 w-full object-contain" />
-              </figure>
-            </div>
-            <div className="flex flex-wrap gap-2">
-              <SubToolboxInnerActionButton label="Download Output" iconName="download" tone="green" onClick={download} />
-              {result.byteSize <= MAX_INLINE_VAULT_DERIVATIVE_BYTES ? (
-                <SubToolboxInnerActionButton label={savedDerivativeId ? "Derivative Saved" : "Save Derivative to Vault"} iconName="database" tone="purple" onClick={() => void saveToVault()} disabled={Boolean(savedDerivativeId)} />
-              ) : (
-                <p className="text-xs font-bold">Output exceeds the safe inline Vault limit. Download it and import it through Import &amp; Tags to avoid exhausting local storage.</p>
-              )}
+          <div className="flex min-w-0 flex-col gap-1">
+            <FieldLabel hint="px">Crop size · Width / Height</FieldLabel>
+            <StudioDoubleSideTextCounter
+              ariaLabel="Crop size"
+              left={{ ariaLabel: "Crop width", value: crop.width, min: 1, max: Math.max(1, sourceDimensions.width - crop.x), step: 1, inputMode: "numeric", onValueChange: (value) => updateCrop({ ...crop, width: parseCount(value) ?? 1 }) }}
+              right={{ ariaLabel: "Crop height", value: crop.height, min: 1, max: Math.max(1, sourceDimensions.height - crop.y), step: 1, inputMode: "numeric", onValueChange: (value) => updateCrop({ ...crop, height: parseCount(value) ?? 1 }) }}
+            />
+          </div>
+        </div>
+      ) : null}
+
+      <div className="flex min-w-0 flex-col gap-1">
+        <FieldLabel hint="px · blank keeps original">Resize · Width / Height</FieldLabel>
+        <div className="flex min-w-0 items-stretch gap-2">
+          <div className="min-w-0 flex-1">
+            <StudioDoubleSideTextCounter
+              ariaLabel="Resize"
+              left={{ ariaLabel: "Resize width", value: transform.resizeWidth ?? "", min: 1, max: 16384, step: 1, inputMode: "numeric", placeholder: String(outputDimensions.width), onValueChange: (value) => patchTransform({ resizeWidth: parseCount(value) }) }}
+              right={{ ariaLabel: "Resize height", value: transform.resizeHeight ?? "", min: 1, max: 16384, step: 1, inputMode: "numeric", placeholder: String(outputDimensions.height), onValueChange: (value) => patchTransform({ resizeHeight: parseCount(value) }) }}
+            />
+          </div>
+          <StudioSquareIconButton label="Reset resize to original size" tooltip={`Original: ${basis.width} × ${basis.height}px`} icon={<RotateCcw aria-hidden="true" size={14} />} onClick={() => patchTransform({ resizeWidth: null, resizeHeight: null })} />
+        </div>
+      </div>
+
+      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
+        <div className="flex min-w-0 flex-col gap-1">
+          <FieldLabel hint="%">Focal point · X / Y</FieldLabel>
+          <StudioDoubleSideTextCounter
+            ariaLabel="Focal point"
+            left={{ ariaLabel: "Focal point X", value: focalPoint.x, min: 0, max: 100, step: 1, inputMode: "numeric", onValueChange: (value) => { invalidateResult(); setFocalPoint((current) => ({ ...current, x: Math.max(0, Math.min(100, parseCount(value) ?? 0)) })) } }}
+            right={{ ariaLabel: "Focal point Y", value: focalPoint.y, min: 0, max: 100, step: 1, inputMode: "numeric", onValueChange: (value) => { invalidateResult(); setFocalPoint((current) => ({ ...current, y: Math.max(0, Math.min(100, parseCount(value) ?? 0)) })) } }}
+          />
+        </div>
+        <div className="flex min-w-0 flex-col gap-1">
+          <FieldLabel hint="0.1 – 1">JPEG / WebP quality</FieldLabel>
+          <StudioSideTextCounter ariaLabel="JPEG / WebP quality" value={transform.quality} min={0.1} max={1} step={0.05} inputMode="decimal" onValueChange={(value) => patchTransform({ quality: parseCount(value) ?? DEFAULT_VAULT_IMAGE_TRANSFORM.quality })} />
+        </div>
+      </div>
+
+      <div className="flex flex-wrap items-end gap-2">
+        <SubToolboxInnerActionButton label="Thumbnail Preset" iconName="image" tone="orange" onClick={() => patchTransform({ resizeWidth: 1280, resizeHeight: 720, preserveAspectRatio: true })} disabled={busy} />
+        <SubToolboxInnerActionButton label="Web Optimize" iconName="refresh" tone="green" onClick={() => patchTransform({ resizeWidth: 1920, resizeHeight: 1080, preserveAspectRatio: true, outputFormat: "image/webp", quality: 0.82 })} disabled={busy} />
+      </div>
+      <div className="flex flex-wrap gap-2">
+        <SubToolboxInnerActionButton label={busy ? "Processing…" : "Render Output"} iconName="image" tone="cyan" onClick={() => void apply()} disabled={busy || previewStatus === "failed"} />
+        <SubToolboxInnerActionButton label="Extract Palette" iconName="palette" tone="purple" onClick={() => void extractPalette()} disabled={busy} />
+        <SubToolboxInnerActionButton label="Reset" iconName="refresh" tone="yellow" onClick={reset} disabled={busy} />
+      </div>
+      {palette.length ? (
+        <div className="flex flex-wrap items-center gap-2" aria-label="Extracted image palette">
+          <span className="text-xs font-black uppercase">Palette</span>
+          {palette.map((color) => (
+            <div key={color} className="flex items-center gap-1 rounded border border-current p-1 text-xs font-black">
+              <span aria-hidden="true" className="inline-block h-5 w-5 rounded-sm border border-black/20" style={{ backgroundColor: color }} />
+              {color}
             </div>
-          </section>
-        ) : null}
-        <p className="text-xs font-bold opacity-60">The source is never overwritten. Larger outputs are downloaded instead of being embedded in browser storage. Smart crop suggestions are intentionally omitted until a real vision provider is configured.</p>
+          ))}
+        </div>
+      ) : null}
+
+      {error ? <SubToolboxStatePanel level="l1" state="error" message={error} /> : null}
+      {message ? <SubToolboxStatePanel level="l1" state="ready" message={message} /> : null}
+
+      {result ? (
+        <section className="flex min-w-0 flex-col gap-3 rounded-md border-2 border-current p-3" aria-label="Image transformation result">
+          <div className="text-xs font-black uppercase">Output · {result.width} × {result.height} · {(result.byteSize / 1024).toFixed(1)} KB · {result.mimeType}</div>
+          <div className="flex flex-wrap gap-2">
+            <SubToolboxInnerActionButton label="Download Output" iconName="download" tone="green" onClick={download} />
+            {result.byteSize <= MAX_INLINE_VAULT_DERIVATIVE_BYTES ? (
+              <SubToolboxInnerActionButton label={savedDerivativeId ? "Derivative Saved" : "Save Derivative to Vault"} iconName="database" tone="purple" onClick={() => void saveToVault()} disabled={Boolean(savedDerivativeId)} />
+            ) : (
+              <p className="text-xs font-bold">Output exceeds the safe inline Vault limit. Download it and import it through Import &amp; Tags to avoid exhausting local storage.</p>
+            )}
+          </div>
+        </section>
+      ) : null}
+      <p className="text-xs font-bold opacity-60">The source is never overwritten. The preview is a screen-size copy; Render Output applies the same edits at full resolution. Larger outputs are downloaded instead of being embedded in browser storage. Smart crop suggestions are intentionally omitted until a real vision provider is configured.</p>
     </section>
   )
 }




Describe what your agent does here.
