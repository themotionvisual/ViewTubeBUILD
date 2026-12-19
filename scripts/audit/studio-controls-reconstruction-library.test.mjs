import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const page = readFileSync("src/views/DevelopmentPage.tsx", "utf8");
const libraryPath = "src/views/development/StudioControlsReconstructionLibrary.tsx";
const library = readFileSync(libraryPath, "utf8");
const specimens = readFileSync("src/views/development/StudioControlsCplSpecimens.tsx", "utf8");
const innerSectionCss = readFileSync("src/styles/studio-inter-module.css", "utf8");
const recoveryCss = readFileSync("src/styles/studio-control-recovery-overrides.css", "utf8");

test("Development page mounts the fourth Studio Controls reconstruction library", () => {
  assert.match(page, /StudioControlsReconstructionLibrary/);
  assert.match(page, /<StudioControlsReconstructionLibrary\s*\/>/);
  assert.match(page, /4 development library modules/);
});

test("reconstruction toolbox interior contains only the requested CPL group modules", () => {
  for (const group of ["Text Fields", "Buttons", "Controls", "Compositions", "Modules", "Elements", "Compounds", "Experiments"]) {
    assert.ok(library.includes(`title: "${group}"`), `missing production family module: ${group}`);
  }
  for (const subsection of [
    "Text Inputs", "Text Areas", "Text Boxes",
    "Binary Controls", "Word Toggles", "Counters", "Sliders", "Dropdowns", "Toggles",
    "Publishing Cards", "Tag Editors",
    "Button Groups", "Segmented Controls", "Split Accordions",
    "Beta Button Group",
  ]) {
    assert.ok(library.includes(`"${subsection}"`), `missing requested inner section: ${subsection}`);
  }
  assert.match(library, /<StudioCollapsingSplitModule[\s\S]*?sizeVariant="standard"/);
  assert.match(library, /<StudioInterModule[\s\S]*?sizeVariant="compact"/);
  assert.match(library, /sizeVariant="standard"/);
  assert.match(library, /data-vt-cpl-production-primitives/);
  assert.match(library, /data-vt-cpl-subsection/);
  assert.match(library, /data-vt-cpl-direct-group=\{group\.id\}/);
  assert.match(library, /\{ id: "buttons", title: "Buttons", subsections: \[\] \}/);
  assert.match(library, /\{ id: "elements", title: "Elements", subsections: \[\] \}/);
  assert.match(library, /\{ id: "compounds", title: "Compounds", subsections: \[\] \}/);

  assert.doesNotMatch(library, /<h3 className="border-b border-black pb-2 text-\[10px\] font-black uppercase">\{subsection\}<\/h3>/);
});

test("family modules list real production designs with export, source, CSS and consumer evidence", () => {
  for (const design of [
    "StudioTextInput", "StudioTextArea", "StudioTextBox",
    "StudioResourceSplitButton", "StudioSwitch", "StudioRadio", "StudioCheckbox", "StudioXCheckbox", "StudioSplitSwitchRow", "StudioCounterSideToggleDesign", "StudioMeterRow", "StudioProgressBar",
    "StudioWordToggle", "StudioLabeledDoubleSideToggle", "StudioCounter", "StudioSlider", "StudioDropdown", "StudioVideoCatalogDropdown",
    "StudioPublishingCard", "StudioTagEditorBox", "StudioTagInputEditor",
    "StudioSquareIconButtonGroup", "StudioSegmentedButton", "StudioSegmentedMultiSelect", "StudioSplitLeftSegmentedButton", "StudioSplitLeftSegmentedMultiSelect", "StudioSplitAccordion",
    "StudioSplitIconSection", "StudioBarToggleTooltip",
    "StudioSplitLeftBadgeSwitch", "StudioCheckboxCard", "StudioBetaButtonDesignModule",
  ]) {
    assert.match(library, new RegExp(`name: "${design}"`), `missing production inventory record: ${design}`);
  }
  assert.match(library, /exportStatus:/);
  assert.match(library, /source: "src\/studio-ui\//);
  assert.match(library, /css: \[/);
  assert.match(library, /consumerEvidence:/);
  assert.match(library, /name: "StudioTagEditorBox", kind: "composition"/);
  assert.match(library, /name: "StudioSplitLeftSpectrumTag", kind: "combination"/);
  assert.match(library, /name: "StudioCounterSideToggleDesign", kind: "combination"/);
  assert.match(library, /StudioCplTextFieldsSpecimen/);
  assert.match(library, /StudioCplButtonsSpecimen/);
  assert.match(specimens, /data-vt-library-component="StudioSquareIconButton"/);
  assert.match(specimens, /<StudioResourceSplitButton\b/);
  assert.match(specimens, /data-vt-library-component="StudioVideoCatalogDropdown"/);
  assert.match(specimens, /<StudioSquareIconButton\b/);

  assert.match(library, /StudioCplBinaryControlsSpecimen/);
  assert.match(library, /StudioCplCheckboxCardSpecimen/);
  assert.match(library, /StudioCplPublishingCardSpecimen/);
  assert.match(library, /StudioCplTagInputEditorSpecimen/);
  assert.match(library, /StudioCplSegmentedControlsSpecimen/);
  assert.match(library, /StudioCplBadgeSwitchSpecimen/);
  assert.match(library, /StudioCplBetaButtonSpecimen/);
  assert.match(library, /StudioCplLayoutEntrySpecimen/);
  assert.match(library, /StudioCplSplitSwitchRowSpecimen/);
  assert.match(library, /StudioCplCounterSideToggleDesignSpecimen/);
  assert.match(library, /StudioCplMeterRowSpecimen/);
  assert.match(library, /StudioCplProgressBarSpecimen/);
  assert.match(library, /StudioCplLabeledToggleSpecimen/);
  assert.match(library, /StudioCplBarToggleTooltipSpecimen/);
  assert.match(library, /StudioCplTagEditorBoxSpecimen/);
  assert.match(library, /StudioCplSpectrumTagSpecimen/);
});

test("CPL family modules render actual production specimen components", () => {
  for (const [component, productionName] of [
    ["StudioCplLabeledToggleSpecimen", "StudioLabeledDoubleSideToggle"],
    ["StudioCplBarToggleTooltipSpecimen", "StudioBarToggleTooltip"],
    ["StudioCplTagEditorBoxSpecimen", "StudioTagEditorBox"],
    ["StudioCplSpectrumTagSpecimen", "StudioSplitLeftSpectrumTag"],
  ]) {
    assert.match(library, new RegExp(component));
    assert.match(specimens, new RegExp(`export const ${component}`));
    assert.ok(specimens.includes(`data-vt-library-component="${productionName}"`), `${productionName} has no stable specimen marker`);
    assert.match(specimens, new RegExp(`data-vt-library-component="${productionName}"`));
    assert.match(specimens, new RegExp(`<${productionName}\\b`));
  }
});

test("all remaining Controls modules render live production specimens", () => {
  for (const component of [
    "StudioCplWordTogglesSpecimen",
    "StudioCplCountersSpecimen",
    "StudioCplSlidersSpecimen",
    "StudioCplDropdownsSpecimen",
  ]) {
    assert.match(specimens, new RegExp(`export const ${component}`));
    assert.match(library, new RegExp(component));
  }
  for (const [subsection, component] of [
    ["Word Toggles", "StudioCplWordTogglesSpecimen"],
    ["Counters", "StudioCplCountersSpecimen"],
    ["Sliders", "StudioCplSlidersSpecimen"],
    ["Dropdowns", "StudioCplDropdownsSpecimen"],
  ]) {
    assert.match(library, new RegExp(`subsection === "${subsection}"[\\s\\S]*${component}`));
  }
});

test("individual CPL designs use compact non-collapsing inner sections with full-width header rules", () => {
  assert.ok(library.includes("<StudioInterModule") && library.includes("sizeVariant=\"compact\""));
  assert.match(library, /collapsible=\{false\}/);
  assert.match(library, /className="vt-studio-inter-host--bleed"/);
  assert.match(library, /data-vt-cpl-inner-module/);
  assert.ok(!library.includes("<StudioCollapsingSplitModule\n                  key={subsection}"), "inner sections must not be collapsing modules");
  assert.ok(innerSectionCss.includes("border-top: var(--vt-im-stroke) solid #000;"));
  assert.ok(innerSectionCss.includes("border-bottom: var(--vt-im-stroke) solid #000;"));
  assert.ok(recoveryCss.includes(".vt-studio-inter-host--bleed { width: calc(100% + 16px); max-width: none; margin-inline: -8px; }"));
});

test("Binary Controls combines the five 44px designs into one aligned variant matrix", () => {
  const binary = specimens.slice(
    specimens.indexOf("export const StudioCplBinaryControlsSpecimen"),
    specimens.indexOf("export const StudioCplCheckboxCardSpecimen"),
  );
  for (const label of ["ROUND", "RECTANGULAR", "RADIO", "CHECK", "XBOX", "SOLID", "COLOR SWAP", "BLACK", "WHITE"]) {
    assert.ok(binary.includes(label), `missing Binary Controls label: ${label}`);
  }
  assert.match(binary, /44PX STUDIOSWITCH/);
  assert.match(binary, /44PX STUDIORADIO/);
  assert.match(binary, /grid-cols-4/);
  assert.match(binary, /BINARY_SKINS/);
  for (const name of ["StudioSwitch", "StudioRadio", "StudioCheckbox", "StudioXCheckbox"]) {
    assert.match(binary, new RegExp(`data-vt-library-component="${name}"`));
    assert.match(binary, new RegExp(`<${name}\\b`));
  }
  assert.match(binary, /designs\.map\(\(design\) =>/);
  assert.equal((binary.match(/id: "(?:round|rectangular|radio|check|xbox)"/g) ?? []).length, 5);
  assert.match(specimens, /skin: "solid"/);
  assert.match(specimens, /skin: "color-swap"/);
  assert.match(specimens, /skin: "black-indicator"/);
  assert.match(specimens, /skin: "white-indicator"/);


  assert.match(binary, /sizeVariant="standard"/);
  assert.equal((binary.match(/skin\.label/g) ?? []).length, 1, "skin labels should be declared once above the four columns");
  assert.match(binary, /id: "round"/);
  assert.match(binary, /id: "rectangular"/);
  assert.match(binary, /id: "radio"/);
  assert.match(binary, /id: "check"/);
  assert.match(binary, /id: "xbox"/);
});

test("every true-import representative is imported and rendered as its real production component", () => {
  const start = library.indexOf("DIRECT_IMPORT_REPRESENTATIVES = new Set([");
  const end = library.indexOf("])", start);
  const directNames = [...library.slice(start, end).matchAll(/"([^"]+)"/g)].map((match) => match[1]);
  const importNames = new Set([...specimens.matchAll(/import\s*\{([^}]+)\}\s*from/g)]
    .flatMap((match) => match[1].split(",").map((name) => name.trim().split(/\s+as\s+/)[0])));
  assert.ok(directNames.length >= 40);
  for (const name of directNames) {
    assert.ok(importNames.has(name), `${name} is marked direct-import but is not imported by the specimen module`);
    assert.match(specimens, new RegExp(`<${name}\\b`), `${name} is not rendered by the specimen module`);
  }
});

test("settings and source panels disclose true import provenance and global-default compliance", () => {
  assert.match(library, /TRUE IMPORT REPRESENTATIVE/);
  assert.match(library, /PRODUCTION RENDER ENTRY/);
  assert.match(library, /Global defaults followed/);
  assert.match(library, /Global defaults broken/);
  assert.match(library, /data-vt-cpl-settings-source/);
  assert.match(library, /data-vt-cpl-global-default-status/);
  assert.match(library, /DIRECT_IMPORT_REPRESENTATIVES/);
  assert.match(library, /Production component rendered directly; no catalog geometry wrapper/);
  assert.match(library, /Not yet verified for this design/);
  assert.match(library, /Approved variant overrides/);
  assert.match(library, /DEFAULTS PARTIAL/);
  assert.match(library, /75\.68px × 44px/);
  assert.match(library, /border: 0/);


});

test("each source-backed CPL record resolves to a real implementation and CSS dependency", () => {
  const seed = library.slice(library.indexOf("const PRODUCTION_DESIGNS"), library.indexOf("const PREVIEW_ENTRY_IDS"));
  const records = [...seed.matchAll(/\{ groupId: "([^"]+)", module: "([^"]+)", name: "([^"]+)", kind: "([^"]+)", exportStatus: "[^"]+", source: "([^"]+)", css: \[([^\]]*)\]/g)];
  assert.ok(records.length >= 50, "expected the complete first source-backed CPL population");
  for (const record of records) {
    const [, group, module, name, kind, source, cssList] = record;
    assert.ok(existsSync(source), `${name} (${group} / ${module} / ${kind}) source is missing: ${source}`);
    const cssFiles = [...cssList.matchAll(/"(src\/styles\/[^"]+\.css)"/g)].map((match) => match[1]);
    assert.ok(cssFiles.length > 0, `${name} has no recorded stylesheet dependency`);
    for (const css of cssFiles) assert.ok(existsSync(css), `${name} stylesheet is missing: ${css}`);
  }
});

test("the only repeated CPL implementation name is the two-shape StudioSwitch specimen", () => {
  const seed = library.slice(library.indexOf("const PRODUCTION_DESIGNS"), library.indexOf("const PREVIEW_ENTRY_IDS"));
  const names = [...seed.matchAll(/name: "([^"]+)"/g)].map((match) => match[1]);
  assert.equal(names.length, 53);
  assert.equal(new Set(names).size, 52);
  assert.equal(names.filter((name) => name === "StudioSwitch").length, 2);
  assert.equal(names.filter((name) => name !== "StudioSwitch").length, new Set(names.filter((name) => name !== "StudioSwitch")).size);
});

test("each CPL family module is a standard collapsing split module", () => {
  assert.match(library, /CPL_GROUPS\.map\(\(group\) =>/);
  assert.match(library, /<StudioCollapsingSplitModule[\s\S]*?sizeVariant="standard"/);
  assert.match(library, /<StudioInterModule[\s\S]*?sizeVariant="compact"/);
  assert.match(library, /data-vt-cpl-group=\{group\.id\}/);
});

test("reconstruction library interior contains no unrelated workbench content", () => {
  assert.doesNotMatch(library, /<h3 className="border-b border-black pb-2 text-\[10px\] font-black uppercase">\{subsection\}<\/h3>/);
  assert.match(library, /Production family modules/);
});
