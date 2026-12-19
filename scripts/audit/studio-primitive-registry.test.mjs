import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { analyzeCss, analyzeSource, buildRegistry, renderMarkdown } from "./studio-primitive-registry.mjs";

test("parses aliased named imports, type-only imports, re-exports, and JSX local names", () => {
  const parsed = analyzeSource(`
    import { StudioButton as Button, type StudioButtonProps } from "../studio-ui";
    export { StudioTextInput as PublicTextInput } from "./fields";
    export type { StudioTextInputProps } from "./fields";
    export function Example() { return <><Button /><StudioTextInput /></>; }
  `, "/repo/src/views/example.tsx");
  assert.deepEqual(parsed.imports[0].bindings, [
    { imported: "StudioButton", local: "Button", typeOnly: false },
    { imported: "StudioButtonProps", local: "StudioButtonProps", typeOnly: true },
  ]);
  assert.deepEqual(parsed.exports, [
    { exported: "PublicTextInput", origin: "StudioTextInput", typeOnly: false, source: "./fields" },
    { exported: "StudioTextInputProps", origin: "StudioTextInputProps", typeOnly: true, source: "./fields" },
  ]);
  assert.deepEqual(parsed.jsxTags.sort(), ["Button", "StudioTextInput"]);
});



test("parses CSS selectors, declarations, important overrides, custom properties and imports", () => {
  const report = analyzeCss(`
    @import "./tokens.css";
    .field, .field input { --field-fill: pink; background: var(--field-fill); }
    html body .field { background: transparent !important; }
  `, "src/styles/field.css");

  assert.equal(report.imports[0], "./tokens.css");
  assert.equal(report.declarationCount, 3);
  assert.equal(report.importantDeclarations, 1);
  assert.ok(report.variableReferences.includes("--field-fill"));
  assert.ok(report.customProperties.includes("--field-fill"));
  assert.deepEqual(report.rules.map(rule => rule.selector), [".field, .field input", "html body .field"]);
});


test("preserves media/support context so responsive variants are not mislabeled as same-scope conflicts", () => {
  const report = analyzeCss(`
    .field { color: red; }
    @media (max-width: 600px) {
      .field { color: blue; }
    }
    @supports (display: grid) {
      .field { display: grid; }
    }
  `, "src/styles/responsive.css");

  assert.deepEqual(report.rules[0].atRules, []);
  assert.deepEqual(report.rules[1].atRules, ["@media (max-width: 600px)"]);
  assert.deepEqual(report.rules[2].atRules, ["@supports (display: grid)"]);
});

test("inventories locally exported Studio declarations and stylesheet dependencies", () => {
  const parsed = analyzeSource(`
    import "./field.css";
    import { StudioButton } from "./StudioButton";
    export interface StudioButtonProps { label: string }
    export type StudioControlSize = "mini" | "standard";
    export function StudioField() { return <StudioButton />; }
    export const STUDIO_FIELD_TOKEN = "field";
    export const InternalHelper = () => null;
  `, "/repo/src/studio-ui/primitives/StudioField.tsx");

  assert.deepEqual(parsed.stylesheets, ["./field.css"]);
  assert.deepEqual(parsed.declarations.filter(item => item.name.startsWith("Studio")), [
    { name: "StudioButtonProps", kind: "interface", typeOnly: true },
    { name: "StudioControlSize", kind: "type", typeOnly: true },
    { name: "StudioField", kind: "function", typeOnly: false },
  ]);
});

test("records CSS imports separately from source-module imports", () => {
  const parsed = analyzeSource(`
    import React from "react";
    import "../styles/field.css";
    import "./nested.css";
    export const StudioField = () => <div />;
  `, "/repo/src/studio-ui/primitives/StudioField.tsx");
  assert.deepEqual(parsed.stylesheets, ["../styles/field.css", "./nested.css"]);
  assert.deepEqual(parsed.imports.map(item => item.source), ["react"]);
});

test("builds a derived public-export and consumer graph from the existing catalog and barrel", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "studio-primitive-registry-"));
  const write = (relativePath, content) => {
    const fullPath = path.join(root, relativePath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content);
  };
  try {
    write("tsconfig.json", JSON.stringify({ compilerOptions: { moduleResolution: "bundler", module: "esnext", jsx: "react-jsx" } }));
    write("src/studio-ui/index.ts", 'export { StudioButton } from "./primitives/StudioButton";');
    write("src/studio-ui/primitives/StudioButton.tsx", "export const StudioButton = () => null;");
    write("src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx",
      'import { StudioButton } from "../../studio-ui"; export const StudioHubTestModule = () => null; export const Catalog = () => <><div data-vt-library-component="StudioButton"><StudioButton /></div><div data-vt-library-component="StudioGhost"><StudioButton /></div></>;');
    write("src/views/Consumer.tsx",
      'import { StudioButton as Button } from "../studio-ui"; import { StudioHubTestModule } from "../components/studio-hub/StudioHubConfirmedPrimitiveCatalog"; export const Consumer = () => <><Button /><StudioHubTestModule /></>;');

    const report = buildRegistry(root);
    assert.equal(report.summary.publicStudioValueExports, 1);
    assert.equal(report.publicExports[0].status, "public-represented");
    assert.equal(report.publicExports[0].representativeMarker, true);
    assert.equal(report.publicExports[0].rendered, true);
    const button = report.consumers.find((row) => row.name === "StudioButton");
    assert.ok(button);
    assert.ok(button.productionConsumers.includes("src/views/Consumer.tsx"));
    assert.ok(button.productionConsumers.includes("src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx"));
    const hubModule = report.consumers.find((row) => row.name === "StudioHubTestModule");
    assert.ok(hubModule?.productionConsumers.includes("src/views/Consumer.tsx"));
    assert.ok(report.sourceDeclarations.some((item) => item.name === "StudioHubTestModule" && item.file === "src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx"));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});


test("real repository registry includes source declarations and CSS ownership edges", () => {
  const report = buildRegistry(process.cwd());
  assert.ok(report.summary.studioExportedDeclarations > 0);
  assert.equal(report.summary.unresolvedPublicExportImplementations, 0);
  assert.ok(report.summary.stylesheetImportEdges > 0);
  assert.ok(report.sourceImportEdges.length > 0);
  assert.ok(report.sourceImportEdges.some(edge => edge.importer.endsWith("StudioControls.tsx") && edge.resolved?.endsWith("StudioTextInput.tsx")));
  assert.ok(report.sourceDeclarations.some(item => item.name === "StudioBarToggleTooltip"));
  assert.ok(report.sourceDeclarations.some(item => item.name === "StudioTagEditorBox"));
  assert.ok(report.catalogModules.includes("src/views/development/StudioControlsReconstructionLibrary.tsx"));
  assert.ok(report.catalogRoots.includes("src/views/development/StudioControlsReconstructionLibrary.tsx"));
  assert.ok(report.catalogModules.includes("src/views/development/StudioControlsCplSpecimens.tsx"));
  const developmentSource = fs.readFileSync(path.join(process.cwd(), "src/views/development/StudioControlsCplSpecimens.tsx"), "utf8");
  const parsedDevelopment = analyzeSource(developmentSource, "src/views/development/StudioControlsCplSpecimens.tsx");
  const directBarTooltip = parsedDevelopment.librarySpecimens.find((item) => item.component === "StudioBarToggleTooltip");
  assert.ok(directBarTooltip, JSON.stringify(parsedDevelopment.librarySpecimens));
  assert.ok(directBarTooltip.tags.includes("StudioBarToggleTooltip"), JSON.stringify(directBarTooltip));
  const developmentSpecimens = report.catalogSpecimens.filter((item) => item.file === "src/views/development/StudioControlsCplSpecimens.tsx");
  assert.ok(developmentSpecimens.length > 0, JSON.stringify({ catalogModules: report.catalogModules, developmentSpecimens }));
  const barTooltipSpecimens = report.catalogSpecimens.filter((item) => item.component === "StudioBarToggleTooltip");
  assert.ok(barTooltipSpecimens.length > 0, "StudioBarToggleTooltip specimen marker should be present in the catalog graph");
  assert.ok(barTooltipSpecimens.some((item) => item.tags.includes("StudioBarToggleTooltip")), JSON.stringify(barTooltipSpecimens));
  assert.ok(report.catalogBindings.some((item) => item.imported === "StudioBarToggleTooltip" && item.local === "StudioBarToggleTooltip"), "the nested specimen import binding should be present");
  const barTooltip = report.publicExports.find((item) => item.name === "StudioBarToggleTooltip");
  assert.equal(barTooltip?.status, "public-represented");
  assert.ok(report.stylesheetImports.some(item =>
    item.importer.endsWith("StudioBarToggleTooltip.tsx") && item.specifier.includes("studio-bar-toggle-tooltip.css")
  ));
  assert.ok(report.summary.cssFiles > 0);
  assert.ok(report.summary.cssRules > 0);
  assert.ok(report.summary.cssDeclarations > 0);
  assert.ok(report.summary.cssImportantDeclarations > 0);
  assert.ok(report.duplicateSelectorPropertyPairs.length > 0);
});


test("resolves a public export through an intermediate barrel to its implementation source", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "studio-export-chain-"));
  const write = (relativePath, source) => {
    const fullPath = path.join(root, relativePath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, source);
  };
  try {
    write("tsconfig.json", JSON.stringify({ compilerOptions: { moduleResolution: "bundler", module: "esnext", jsx: "react-jsx" } }));
    write("src/studio-ui/index.ts", 'export { StudioButton as StudioPublicButton } from "./barrel";');
    write("src/studio-ui/barrel.ts", 'export { StudioButton } from "./primitives/StudioButton";');
    write("src/studio-ui/primitives/StudioButton.tsx", "export function StudioButton() { return null; }");
    write("src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx",
      'import { StudioPublicButton } from "../../studio-ui"; export const Catalog = () => <div data-vt-library-component="StudioPublicButton"><StudioPublicButton /></div>;');

    const report = buildRegistry(root);
    const entry = report.publicExports.find(item => item.name === "StudioPublicButton");
    assert.equal(entry?.implementationFile, "src/studio-ui/primitives/StudioButton.tsx");
    assert.deepEqual(entry?.exportChain, ["src/studio-ui/index.ts", "src/studio-ui/barrel.ts", "src/studio-ui/primitives/StudioButton.tsx"]);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});


test("renders the full source and CSS audit report without missing report fields", () => {
  const report = buildRegistry(process.cwd());
  const markdown = renderMarkdown(report);
  assert.match(markdown, /Source-defined Studio declarations/);
  assert.match(markdown, /CSS cascade and override inventory/);
  assert.match(markdown, /Potential selector\/property collisions/);
  assert.match(markdown, /StudioTagEditorBox/);
});

test("target branch controls already in the barrel are classified as public exports", () => {
  const root = process.cwd();
  const report = buildRegistry(root);
  const names = report.publicExports.map((row) => row.name);
  for (const name of ["StudioNumberInput", "StudioVerticalWordToggle", "StudioBrainStatusIndicator", "StudioSplitLeftDropdown", "StudioSlider"]) {
    assert.ok(names.includes(name), `${name} should be recognized as a public barrel export`);
  }
  assert.equal(report.catalogOnlyUnexportedSymbols.every((row) => row.status === "not-exported-from-public-barrel-owner-disposition-required"), true);
});

test("a library marker must wrap the matching primitive, not merely coexist elsewhere in the catalog", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "studio-primitive-marker-"));
  const write = (relativePath, source) => {
    const fullPath = path.join(root, relativePath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, source);
  };
  try {
    write("tsconfig.json", JSON.stringify({ compilerOptions: { moduleResolution: "bundler", module: "esnext", jsx: "react-jsx" } }));
    write("src/studio-ui/index.ts", 'export { StudioButton } from "./primitives/StudioButton";');
    write("src/studio-ui/primitives/StudioButton.tsx", "export const StudioButton = () => null;");
    write("src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx",
      'import { StudioButton } from "../../studio-ui"; export const Catalog = () => <><div data-vt-library-component="StudioButton"><span>Missing primitive</span></div><div><StudioButton /></div></>;');
    const report = buildRegistry(root);
    assert.equal(report.publicExports[0].representativeMarker, false);
    assert.equal(report.publicExports[0].rendered, true);
    assert.equal(report.publicExports[0].status, "public-imported-without-representative");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});


test("follows child specimen modules and distinguishes wrapper identity from component-root identity", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "studio-transitive-specimen-"));
  const write = (relativePath, content) => {
    const fullPath = path.join(root, relativePath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content);
  };
  try {
    write("tsconfig.json", JSON.stringify({ compilerOptions: { moduleResolution: "bundler", module: "esnext", jsx: "react-jsx" } }));
    write("src/studio-ui/index.ts", 'export { StudioButton } from "./primitives/StudioButton";');
    write("src/studio-ui/primitives/StudioButton.tsx",
      'export const StudioButton = () => <button data-vt-library-component="StudioButton" />;');
    write("src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx",
      'import { NewSpecimen } from "./NewSpecimen"; export const Catalog = () => <NewSpecimen />;');
    write("src/components/studio-hub/NewSpecimen.tsx",
      'import { StudioButton } from "../../studio-ui"; export const NewSpecimen = () => <div data-vt-library-specimen="StudioButton"><StudioButton /></div>;');

    const report = buildRegistry(root);
    const button = report.publicExports.find((row) => row.name === "StudioButton");
    assert.ok(button);
    assert.equal(button.representativeMarker, true);
    assert.equal(button.rendered, true);
    assert.equal(button.status, "public-represented");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});


test("real repository registry resolves nested new-design specimens through the catalog module graph", () => {
  const report = buildRegistry(process.cwd());
  assert.ok(report.catalogModules.includes("src/components/studio-hub/StudioConfirmedNewDesignSpecimens.tsx"));
  for (const name of ["StudioLabeledDoubleSideToggle", "StudioBarToggleTooltip", "StudioTagEditorBox"]) {
    const row = report.publicExports.find((item) => item.name === name);
    assert.ok(row, name + " should be present in the public export report");
    assert.equal(row.status, "public-represented", name + " should resolve through its nested specimen module");
    assert.equal(row.representativeMarker, true, name + " should have a specimen-wrapper marker");
    assert.equal(row.rendered, true, name + " should be rendered by a reachable catalog module");
  }
});
