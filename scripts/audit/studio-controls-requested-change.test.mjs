import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = path => readFileSync(path, "utf8");
const controls = read("src/studio-ui/primitives/StudioControls.tsx");
const barrel = read("src/studio-ui/index.ts");
const toggleSource = read("src/studio-ui/primitives/StudioValueToggles.tsx");
const controlCss = read("src/styles/studio-control-system.css");
const toggleCss = read("src/styles/studio-control-value-toggles.css");
const builder = read("src/components/studio-hub/StudioConfirmedModuleLayoutBuilder.tsx");
const catalog = read("src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx");
const taxonomy = read("src/components/studio-hub/confirmedCatalogTaxonomy.ts");
test("standalone StudioIconButton API and generic icon-only hooks are removed", () => {
  for (const source of [controls, barrel]) assert.doesNotMatch(source, /StudioIconButton/);
  assert.doesNotMatch(controlCss, /data-vt-studio-icon-button|data-icon-only/);
  assert.match(controlCss, /data-vt-studio-square-icon-button/);
});
test("square icon button has a fixed one-by-one size-tier footprint", () => {
  const start = controlCss.indexOf('button[data-vt-studio-square-icon-button="true"].vt-studio-square-icon-button');
  const rule = controlCss.slice(start, controlCss.indexOf("}", start));
  assert.ok(start >= 0);
  assert.match(rule, /width:\s*var\(--vt-studio-control-height\)/);
  assert.match(rule, /height:\s*var\(--vt-studio-control-height\)/);
  assert.match(rule, /aspect-ratio:\s*1\s*\/\s*1/);
});
test("Studio Check and Studio X boxes default to square faces", () => {
  assert.match(controls, /shape = kind === "checkbox" \? "rect" : "round"/);
  assert.match(controlCss, /button\.vt-studio-44-choice\.is-checkbox[\s\S]*?aspect-ratio:\s*1\s*\/\s*1/);
});
test("four value toggles consume shared global Focus Mode defaults", () => {
  assert.match(toggleSource, /STUDIO_GLOBAL_DEFAULTS/);
  assert.match(toggleSource, /STUDIO_FOCUS_INTERACTION_TOKENS/);
  assert.equal((toggleSource.match(/focusModeStyle\(/g) ?? []).length, 4);
  assert.match(toggleCss, /\.vt-studio-value-toggle--double:focus-within/);
  assert.match(toggleCss, /\.vt-studio-value-toggle:not\(\.vt-studio-value-toggle--double\):not\(\.vt-studio-value-toggle--nested\):focus-within/);
});
test("value toggles, counters, bar toggle and sliders share one black-text + secondary-outline focus source", () => {
  const shared = read("src/styles/studio-control-shared-focus-contract.css");
  assert.match(toggleCss, /outline:\s*var\(--vt-studio-focus-outline-stroke\)\s*solid var\(--vt-studio-focus-outline-color\)/);
  assert.doesNotMatch(toggleCss, /Focus fill: every value toggle/, "no text-field fill on value toggles");
  for (const sel of [".vt-studio-value-toggle--bar:focus-within", ".vt-studio-counter:focus-within", ".vt-studio-word-counter:focus-within", ".vt-studio-double-split-slider:focus-within", ".vt-studio-left-word-slider:focus-within"]) assert.ok(shared.includes(sel), `shared focus contract missing ${sel}`);
  assert.match(shared, /--vt-studio-focus-text-color/);
});
test("confirmed module builder composes registered primitives with size and fractional columns", () => {
  for (const value of ["COMPONENT / PRIMITIVE", "SIZE", "COLUMN WIDTH", "Full width · 1/1", "Half width · 1/2", "One-third · 1/3", "One-fourth · 1/4", "addComponent", "addRow", "NEW ROW"]) assert.ok(builder.includes(value), `missing builder capability: ${value}`);
  assert.ok(builder.includes("gridColumn: `span ${widthGridSpan[item.width]}`"));
  assert.match(catalog, /<StudioConfirmedModuleLayoutBuilder\s*\/>/);
  assert.match(taxonomy, /Module Layout Builder · Compose with Confirmed Components/);
});
test("layout builder dropdown lists every confirmed component family from one shared registry", () => {
  const registry = read("src/studio-ui/primitives/StudioLayoutBuilder.tsx");
  for (const name of [
    "StudioButton", "StudioSplitLeftButton", "StudioDoubleSplitButton", "StudioTwoLineButton", "StudioPlayPauseButton",
    "StudioSquareIconButton", "StudioCircleIconButton", "StudioSquareIconButtonGroup",
    "StudioTextInput", "StudioNumberInput", "StudioTextArea", "StudioTextBox", "StudioSideTextCounter", "StudioSideTextCounterIcon",
    "StudioDropdown", "StudioSplitLeftDropdown", "StudioLegendMultiDropdown",
    "StudioSwitch", "StudioRadio", "StudioCheckbox", "StudioXCheckbox", "StudioWordToggle", "StudioVerticalWordToggle",
    "StudioArrowToggle", "StudioSideToggle", "StudioDoubleSideToggle", "StudioBarToggle",
    "StudioCounter", "StudioLeftWordCounter", "StudioDoubleSplitWordCounter", "StudioSlider",
    "StudioSplitLeftBadge", "StudioSplitRightBadge", "StudioDoubleSplitBadge", "StudioCloseableBadge", "StudioBrainStatusBadge", "StudioSpectrumTag", "StudioTagEditor",
    "StudioTopSplitModule", "StudioCollapsingSplitModule", "StudioCollapsingTwoLineModule", "StudioInterModule", "StudioUploadFrame",
    "StudioPanelModule", "StudioSplitAccordion", "StudioComponentGrid",
  ]) assert.match(registry, new RegExp(`<${name}[\\s>]`), `layout builder registry is missing ${name}`);
  assert.match(builder, /STUDIO_LAYOUT_BUILDER_ENTRIES/);
  assert.doesNotMatch(builder, /case "button"|function Preview/);
});

test("video catalog dropdown is exported, in the library family and in the reps section with divider-only rows", () => {
  const component = read("src/studio-ui/primitives/StudioVideoCatalogDropdown.tsx");
  const css = read("src/styles/studio-video-catalog-dropdown.css");
  assert.match(barrel, /StudioVideoCatalogDropdown/);
  assert.match(taxonomy, /"StudioVideoCatalogDropdown"/);
  assert.match(component, /StudioSplitLeftTextInput/);
  assert.match(component, /<Search /);
  assert.match(css, /--vt-video-thumb-track:[^;]*16\s*\/\s*9/);
  assert.match(css, /-webkit-line-clamp:\s*2/);
  assert.match(css, /option \+ \.vt-studio-video-catalog-option\s*\{\s*border-top/);
  assert.equal((catalog.match(/data-vt-library-component="StudioVideoCatalogDropdown"/g) ?? []).length, 2, "one reps row and one family specimen");
  assert.match(catalog, /Studio Video Catalog Dropdown · Search \+ 16:9 Thumbnail Rows/);
});

test("value toggles have one focus-outline owner and textarea focus fill is not outranked by the rest fill", () => {
  const toggles = read("src/styles/studio-control-value-toggles.css");
  assert.doesNotMatch(toggles, /--vt-toggle-focus-outline\b/, "removed broken var(--pair-b)-only outline block");
  assert.equal((toggles.match(/^\.vt-studio-value-toggle--bar:focus-within \{/gm) ?? []).length, 0, "bar outline comes from the shared focus-within rule");
  assert.match(toggles, /\.vt-studio-value-toggle button:focus-visible \{ outline: none; \}/);
  for (const file of ["studio-control-system.css", "studio-control-fields.css"]) {
    assert.doesNotMatch(read(`src/styles/${file}`), /\[data-vt-studio-control="true"\]:is\(\s*input:not\(\[type="checkbox"\]\):not\(\[type="radio"\]\):not\(\[type="range"\]\),\s*textarea\s*\) \{/,
      `${file}: :is() carries input:not()x3 specificity and outranks textarea focus rules; use :where()`);
  }
});

test("tag input editor composes text input + square icon button and sizes tags to the bracket", () => {
  const src = read("src/studio-ui/primitives/StudioTagInputEditor.tsx");
  assert.match(src, /StudioTextInput/);
  assert.match(src, /StudioSquareIconButton/);
  assert.match(src, /<StudioCloseableBadge label=\{tag\} sizeVariant=\{controlSize\}/, "closeable tags take the selected tier");
  assert.match(src, /<StudioSpectrumTag label=\{`\$\{tag\} ×`\} spectrumKey=\{tag\} size=\{tagSize\}/, "spectrum tags keep their own height");
  assert.match(src, /tagSize === "20px" \? "mini" : "micro"/, "controls follow the spectrum tag height");
  assert.match(barrel, /StudioTagInputEditor/);
  assert.match(taxonomy, /"StudioTagInputEditor"/);
  assert.equal((catalog.match(/<StudioTagInputEditor /g) ?? []).length >= 4, true, "reps row + tier map + two spectrum specimens");
});

test("catalog family components classified by name keep a stable displayName (production minifies function names)", () => {
  const taxonomy = read("src/components/studio-hub/confirmedCatalogTaxonomy.ts");
  const catalogSrc = read("src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx");
  const names = [...taxonomy.matchAll(/componentNames:\s*\[([^\]]*)\]/g)].flatMap((m) => [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]));
  assert.ok(names.length >= 15);
  for (const name of names) assert.ok(catalogSrc.includes(`${name}.displayName = "${name}"`), `${name} needs an explicit displayName`);
});
