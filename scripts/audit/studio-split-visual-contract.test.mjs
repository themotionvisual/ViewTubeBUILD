import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import postcss from "postcss";

const read = (path) => readFileSync(path, "utf8");
const entry = read("src/styles/studio-control-entry.css");
const geometry = read("src/styles/studio-split-button-geometry.css");
const controls = read("src/studio-ui/primitives/StudioControls.tsx");
const fields = read("src/styles/studio-control-fields.css");
const catalog = read("src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx");

test("all split button layouts use the shared StudioSplitShell composition", () => {
  for (const layout of ["left", "right", "double"]) {
    const start = controls.indexOf(`export const Studio${layout === "left" ? "SplitLeft" : layout === "right" ? "SplitRight" : "DoubleSplit"}Button`);
    assert.notEqual(start, -1, `missing ${layout} button export`);
    const block = controls.slice(start, controls.indexOf("Studio" + (layout === "left" ? "SplitLeft" : layout === "right" ? "SplitRight" : "DoubleSplit") + "Button.displayName", start));
    assert.match(block, new RegExp(`<StudioSplitShell layout="${layout}"`));
    assert.match(block, /faceOnly/);
  }
  assert.match(controls, /const StudioSplitBadgeBase[\s\S]*?<StudioSplitShell layout=\{layout\}/);
});

test("split buttons have one root perimeter and a borderless, contained face", () => {
  assert.ok(entry.indexOf("studio-split-button-geometry.css") > entry.indexOf("studio-split-icon-section.css"));
  assert.match(geometry, /button\[data-vt-studio-button="true"\]:is\(\[data-vt-studio-split\], \[data-split-left="true"\]\)\s*\{[^}]*border:\s*var\(--vt-studio-control-stroke, 3px\) solid #000/s);
  assert.match(geometry, /button\[data-vt-studio-button="true"\]:is\(\[data-vt-studio-split\], \[data-split-left="true"\]\)\s*\{[^}]*overflow:\s*hidden/s);
  assert.match(geometry, /button\[data-vt-studio-button="true"\]:is\(\[data-vt-studio-split\], \[data-split-left="true"\]\) > \[data-vt-studio-button-face\]\s*\{[^}]*box-sizing:\s*border-box[^}]*border:\s*0/s);
  assert.match(geometry, /button\[data-vt-studio-button="true"\]:is\(\[data-vt-studio-split\], \[data-split-left="true"\]\) > \[data-vt-studio-button-face\]\s*\{[^}]*height:\s*100%/s);
  assert.doesNotMatch(geometry, /button\[data-vt-studio-button="true"\].*split-right-button[\s\S]*?\{[^}]*border:\s*var\(--vt-studio-control-stroke/s);
});

test("split text field hosts and resting inputs cover the entire editable face with field fill", () => {
  for (const selector of [".vt-studio-side-text-counter", ".vt-studio-side-text-input", ".vt-studio-split-text-input"]) {
    assert.ok(geometry.includes(selector), `missing field family ${selector}`);
  }
  assert.match(geometry, /background:\s*var\(--vt-field-fill-rest[\s\S]*?!important/);
  assert.match(geometry, /:not\(:focus\):not\(:focus-visible\)/);
  assert.match(fields, /--vt-field-fill-rest/);
});

test("confirmed primitive library documents the shared shell and all split button/badge representatives", () => {
  assert.match(catalog, /Split Button Family[\s\S]*?StudioSplitShell/);
  for (const name of ["StudioSplitLeftButton", "StudioSplitRightButton", "StudioDoubleSplitButton", "StudioSplitLeftBadge", "StudioSplitRightBadge", "StudioDoubleSplitBadge"]) {
    assert.ok(catalog.includes(name), `missing confirmed catalog representative ${name}`);
  }
});

test("split button geometry stylesheet parses as valid CSS", () => {
  assert.doesNotThrow(() => postcss.parse(geometry));
});
