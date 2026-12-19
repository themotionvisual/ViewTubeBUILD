import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const page = readFileSync("src/views/DevelopmentPage.tsx", "utf8");
const libraryPath = "src/views/development/StudioControlsReconstructionLibrary.tsx";
const library = readFileSync(libraryPath, "utf8");

test("Development page mounts the fourth Studio Controls reconstruction library", () => {
  assert.match(page, /StudioControlsReconstructionLibrary/);
  assert.match(page, /<StudioControlsReconstructionLibrary\s*\/>/);
  assert.match(page, /4 development library modules/);
});

test("reconstruction toolbox interior contains the requested CPL groups and nested modules", () => {
  for (const group of ["Text Fields", "Buttons", "Controls", "Compositions", "Modules", "Elements", "Compounds", "Experiments"]) {
    assert.ok(library.includes(`title: "${group}"`), `missing CPL group: ${group}`);
  }
  for (const subsection of [
    "Text Inputs", "Text Areas", "Text Boxes",
    "Binary Controls", "Word Toggles", "Counters", "Sliders", "Dropdowns", "Toggles",
    "Publishing Cards", "Tag Editors",
    "Button Groups", "Segmented Controls", "Split Accordions",
    "Beta Button Group",
  ]) {
    assert.ok(library.includes(`"${subsection}"`), `missing CPL module: ${subsection}`);
  }
  assert.match(library, /StudioCollapsingSplitModule/);
  assert.match(library, /sizeVariant="standard"/);
  assert.match(library, /data-vt-cpl-production-primitives/);
  assert.match(library, /data-vt-cpl-module-section/);
  assert.match(library, /data-vt-cpl-production-design/);
});

test("CPL seeds every listed production specimen once with a real source and stylesheet owner", () => {
  const names = [...library.matchAll(/name: "([^"]+)"/g)].map((match) => match[1]);
  assert.ok(names.length >= 35, "expected the initial production-backed family seed");
  assert.equal(names.length, new Set(names).size, "a design must appear in only one CPL group");
  for (const name of [
    "StudioTextInput", "StudioTextArea", "StudioTextBox",
    "StudioButton", "StudioSwitch", "StudioRadio", "StudioCheckbox", "StudioXCheckbox",
    "StudioArrowToggle", "StudioLabeledDoubleSideToggle", "StudioSplitSwitchRow",
    "StudioCounter", "StudioSlider", "StudioDropdown", "StudioPublishingCard",
    "StudioTagEditorBox", "StudioTagInputEditor", "StudioSegmentedControls",
    "StudioSplitAccordion", "StudioSplitLeftBadgeSwitch", "StudioCheckboxCard",
    "StudioBarToggleTooltip", "StudioBetaButtonDesignModule",
  ]) {
    assert.ok(names.includes(name), `missing source-backed design: ${name}`);
  }
  assert.match(library, /source: "src\/studio-ui\//);
  assert.match(library, /css: \[/);
  assert.match(library, /groupId: "elements", module: "Elements", name: "StudioBarToggleTooltip"/);
  assert.equal((library.match(/name: "StudioBarToggleTooltip"/g) ?? []).length, 1);
  assert.match(library, /name: "StudioSplitSwitchRow", kind: "combination"/);
  assert.match(library, /name: "StudioTagEditorBox", kind: "composition"/);
  assert.match(library, /Export name:/);
  assert.match(library, /Implementation owner:/);
  assert.match(library, /CSS dependencies:/);
  assert.match(library, /production consumers, test consumers, export chains and unresolved edges/);
});

test("each CPL family module renders specimens inside its matching module section", () => {
  assert.match(library, /design\.groupId === group\.id && design\.module === subsection/);
  assert.match(library, /group\.subsections\.length > 0/);
  assert.match(library, /data-vt-cpl-module-section=/);
});
test("every visible CPL seed points to an existing production source and CSS file", () => {
  const records = [...library.matchAll(/\{ groupId: "([^"]+)", module: "([^"]+)", name: "([^"]+)", kind: "([^"]+)", source: "([^"]+)", css: \[([^\]]*)\]/g)];
  assert.ok(records.length >= 35, "expected the initial source-backed CPL specimen set");
  for (const record of records) {
    const [, group, module, name, kind, source, cssList] = record;
    assert.ok(existsSync(source), `${name} (${group} / ${module} / ${kind}) source is missing: ${source}`);
    const cssFiles = [...cssList.matchAll(/"(src\/styles\/[^"]+\.css)"/g)].map((match) => match[1]);
    assert.ok(cssFiles.length > 0, `${name} has no recorded stylesheet dependency`);
    for (const css of cssFiles) assert.ok(existsSync(css), `${name} stylesheet is missing: ${css}`);
  }
});

test("each CPL family module is a standard collapsing split module", () => {
  assert.match(library, /CPL_GROUPS\.map\(\(group\) =>/);
  assert.match(library, /<StudioCollapsingSplitModule[\s\S]*?sizeVariant="standard"/);
  assert.match(library, /data-vt-cpl-group=\{group\.id\}/);
});

test("reconstruction library interior contains no unrelated workbench content", () => {
  assert.doesNotMatch(library, /Working contract|Existing system|Target system|Architecture and migration workstreams|Binary Controls · locked target|Shared migration status vocabulary/);
  assert.match(library, /Production family modules/);
});
