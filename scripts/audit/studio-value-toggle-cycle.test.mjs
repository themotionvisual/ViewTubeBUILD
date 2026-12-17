import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), "utf8");

test("value-toggle public API is exported by its owning module, not re-exported through StudioControls", () => {
  const controls = read("src/studio-ui/primitives/StudioControls.tsx");
  const toggles = read("src/studio-ui/primitives/StudioValueToggles.tsx");
  const barrel = read("src/studio-ui/index.ts");

  assert.doesNotMatch(
    controls,
    /export\s+(?:\{[^}]*\}|type\s+\{[^}]*\})\s+from\s+["']\.\/StudioValueToggles["']/s,
    "StudioControls must not re-export StudioValueToggles; that back-edge creates a module cycle"
  );

  for (const name of [
    "StudioArrowToggle",
    "StudioSideToggle",
    "StudioDoubleSideToggle",
    "StudioBarToggle",
    "StudioDoubleSplitBarToggle",
    "StudioDoubleSplitWordCounter",
    "StudioArrowToggleProps",
    "StudioSideToggleProps",
    "StudioDoubleSideToggleProps",
    "StudioBarToggleProps",
    "StudioDoubleSplitBarToggleProps",
    "StudioDoubleSplitWordCounterProps",
    "StudioToggleAppearance",
  ]) {
    assert.match(
      barrel,
      new RegExp(`\\b${name}\\b`),
      `${name} must remain available from the public studio-ui barrel`
    );
  }

  assert.match(
    toggles,
    /import\s*\{\s*StudioSplitShell\s*\}\s*from\s*["']\.\/StudioControls["']/,
    "StudioSplitShell remains an internal dependency of the value-toggle implementation"
  );
});
