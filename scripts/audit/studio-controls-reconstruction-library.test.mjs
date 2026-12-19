import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync("src/views/DevelopmentPage.tsx", "utf8");
const libraryPath = "src/views/development/StudioControlsReconstructionLibrary.tsx";
const library = readFileSync(libraryPath, "utf8");

test("Development page mounts the fourth Studio Controls reconstruction library", () => {
  assert.match(page, /StudioControlsReconstructionLibrary/);
  assert.match(page, /<StudioControlsReconstructionLibrary\s*\/>/);
  assert.match(page, /4 development library modules/);
});

test("reconstruction library exposes all six design kinds and the canonical binary-controls contract", () => {
  for (const kind of ["Primitives", "Elements", "Combinations", "Compounds", "Compositions", "Tools"]) {
    assert.ok(library.includes(kind), `missing library section: ${kind}`);
  }
  assert.match(library, /Binary Controls/);
  assert.match(library, /20 specimens/);
  assert.match(library, /round switch/i);
  assert.match(library, /rectangular switch/i);
  assert.match(library, /X checkbox/i);
});

test("CPL starts with the requested group modules and nested design families", () => {
  const expected = [
    ["Text Fields", ["Text Inputs", "Text Areas", "Text Boxes"]],
    ["Buttons", []],
    ["Controls", ["Binary Controls", "Word Toggles", "Counters", "Sliders", "Dropdowns", "Toggles"]],
    ["Compositions", ["Publishing Cards", "Tag Editors"]],
    ["Modules", ["Button Groups", "Segmented Controls", "Split Accordions"]],
    ["Elements", []],
    ["Compounds", []],
    ["Experiments", ["Beta Button Group"]],
  ];
  for (const [group, children] of expected) {
    assert.ok(library.includes(`title: "${group}"`) || library.includes(`label: "${group}"`), `missing CPL group: ${group}`);
    for (const child of children) {
      assert.ok(library.includes(`"${child}"`), `missing ${child} under ${group}`);
    }
  }
  assert.match(library, /data-vt-cpl-group/);
  assert.match(library, /data-vt-cpl-module/);
});

test("reconstruction library keeps migration and certification states distinct", () => {
  for (const status of ["Not inventoried", "Inventoried", "Implementation underway", "Visual verification passed", "Certified", "Quarantined"]) {
    assert.ok(library.includes(status), `missing migration status: ${status}`);
  }
  assert.match(library, /production implementation/i);
  assert.match(library, /proposed corrected design/i);
});
