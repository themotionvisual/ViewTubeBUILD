#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { buildRegistry } from "./studio-primitive-registry.mjs";

const ALIASES = {
  StudioInput: "StudioTextInput",
  Studioarea: "StudioTextArea",
  StudioSwitch: "Studioswitch",
  StudioWordToggle: "Studiotoggle",
};

const GROUP_RULES = [
  // More specific structural groups must precede broad name-family matches.
  { test: (name) => name === "StudioSplitLeftBadgeSwitch" || name === "StudioCheckboxCard", group: "Compounds", module: "Compounds", kind: () => "compound" },
  { test: (name) => name === "StudioBetaButtonDesignModule" || name === "StudioBetaButtonGroup", group: "Experiments", module: "Beta Button Group", kind: () => "tool" },
  { test: (name) => /Studio(SquareIconButtonGroup|SegmentedControls|SegmentedToggle)/.test(name), group: "Modules", module: (name) => /Segmented/.test(name) ? "Segmented Controls" : "Button Groups", kind: () => "combination" },
  { test: (name) => /Studio(SplitAccordion|SnapAccordion)/.test(name), group: "Modules", module: "Split Accordions", kind: () => "combination" },
  { test: (name) => /Studio(SplitIconSection|BarToggleTooltip|Tooltip|Popover|Modal|Drawer|Alert|ToastStack|SpectrumIcon|IconBadge|MetricIcon|BrainStatusBadge|BrainStatusIndicator|LedBadgeTab)/.test(name), group: "Elements", module: "Elements", kind: () => "element" },
  { test: (name) => name === "StudioChoice", group: "Elements", module: "Elements", kind: () => "element" },
  { test: (name) => /^(StudioTextInput|StudioNumberInput|StudioInput|StudioTextArea|Studioarea|StudioTextBox|StudioSplitLeftTextInput|StudioSplitRightTextInput|StudioSplitTextInput)/.test(name), group: "Text Fields", module: "Text Inputs", kind: (name) => /Split/.test(name) ? "combination" : "primitive" },
  { test: (name) => /Studio(Button|SplitLeftButton|SplitRightButton|DoubleSplitButton|TwoLineButton|SplitTwoLineButton|PlayPauseButton|ActionButton|ResourceSplitButton|SquareIconButton|CircleIconButton)/.test(name), group: "Buttons", module: "Buttons", kind: (name) => /Split|Group/.test(name) ? "combination" : "primitive" },
  { test: (name) => /Studio(Switch|switch|Radio|Checkbox|XCheckbox|Choice|ThreePositionSwitch)/.test(name), group: "Controls", module: "Binary Controls", kind: () => "primitive" },
  { test: (name) => name === "StudioLabeledDoubleSideToggle", group: "Controls", module: "Toggles", kind: () => "combination" },
  { test: (name) => /Studio(WordToggle|VerticalWordToggle|toggle|ArrowToggle|SideToggle|DoubleSideToggle|LabeledDoubleSideToggle|BarToggle|DoubleSplitBarToggle)/.test(name), group: "Controls", module: "Word Toggles", kind: (name) => /Labeled|DoubleSplit/.test(name) ? "combination" : "primitive" },
  { test: (name) => /Studio(Counter|SideTextCounter|SideTextCounterIcon|DoubleSideTextCounter|LeftWordCounter|DoubleSplitWordCounter|DoubleSplitSideTextCounter|DoubleSplitSideCounter)/.test(name), group: "Controls", module: "Counters", kind: (name) => /Side|DoubleSplit/.test(name) ? "combination" : "primitive" },
  { test: (name) => /Studio(Slider|DoubleSplitSlider)/.test(name), group: "Controls", module: "Sliders", kind: (name) => /DoubleSplit/.test(name) ? "combination" : "primitive" },
  { test: (name) => /Studio(Dropdown|SplitLeftDropdown|LegendMultiDropdown|ChevronLeftDropdown|ChevronRightDropdown|IconChevronDropdown|VideoCatalogDropdown|VideoStandIn)/.test(name), group: "Controls", module: "Dropdowns", kind: (name) => /VideoCatalog/.test(name) ? "composition" : /SplitLeft/.test(name) ? "combination" : "primitive" },
  { test: (name) => name === "StudioPublishingCard", group: "Compositions", module: "Publishing Cards", kind: () => "composition" },
  { test: (name) => /Studio(TagEditor|TagEditorBox|TagInputEditor|SpectrumTag|SplitLeftSpectrumTag|CloseableBadge|EditableCloseableBadge)/.test(name), group: "Compositions", module: "Tag Editors", kind: (name) => name === "StudioTagInputEditor" ? "composition" : /SplitLeft/.test(name) ? "combination" : "primitive" },
  { test: (name) => /Studio(InteractiveChecklist|DataVisualModule|ComponentGrid|ComponentGridCell|ComponentGridRow|MultiSectionModule|ScriptAssemblyModule|TopSplitModule|CollapsingSplitModule|CollapsingTwoLineModule|InterModule|DailyOracleModule|SpectrumSurface|ToneIconTitleModule|PanelModule|UploadFrame|LayoutBuilder|ResourceChecklist|Calendar)/.test(name), group: "Compositions", module: "Compositions", kind: (name) => /LayoutBuilder/.test(name) ? "tool" : "composition" },
];

export function classifyStudioDesign(name) {
  const rule = GROUP_RULES.find((candidate) => candidate.test(name));
  if (!rule) return { group: "Unclassified", module: "Review required", kind: "unclassified", status: "review-required" };
  return {
    group: rule.group,
    module: typeof rule.module === "function" ? rule.module(name) : rule.module,
    kind: rule.kind(name),
    status: "classified",
  };
}

function transitiveStyles(sourceFile, sourceImportEdges, stylesheetImports, cssImportEdges) {
  if (!sourceFile) return [];
  const sourceByImporter = new Map();
  for (const edge of sourceImportEdges ?? []) {
    const edges = sourceByImporter.get(edge.importer) ?? [];
    if (edge.resolved) edges.push(edge.resolved);
    sourceByImporter.set(edge.importer, edges);
  }
  const styleByImporter = new Map();
  for (const edge of stylesheetImports ?? []) {
    const edges = styleByImporter.get(edge.importer) ?? [];
    if (edge.exists && edge.resolved) edges.push(edge.resolved);
    styleByImporter.set(edge.importer, edges);
  }
  const visitedSource = new Set();
  const queue = [sourceFile];
  const styles = new Set();
  while (queue.length) {
    const current = queue.shift();
    if (visitedSource.has(current)) continue;
    visitedSource.add(current);
    for (const style of styleByImporter.get(current) ?? []) styles.add(style);
    for (const next of sourceByImporter.get(current) ?? []) {
      if (!visitedSource.has(next)) queue.push(next);
    }
  }

  const cssByImporter = new Map();
  for (const edge of cssImportEdges ?? []) {
    if (!edge.exists || !edge.resolved || edge.external) continue;
    const edges = cssByImporter.get(edge.importer) ?? [];
    edges.push(edge.resolved);
    cssByImporter.set(edge.importer, edges);
  }
  const cssQueue = [...styles];
  while (cssQueue.length) {
    const current = cssQueue.shift();
    for (const next of cssByImporter.get(current) ?? []) {
      if (!styles.has(next)) {
        styles.add(next);
        cssQueue.push(next);
      }
    }
  }
  return [...styles].sort();
}

export function buildStage2Inventory(report) {
  const declarationsByName = new Map();
  for (const declaration of report.sourceDeclarations ?? []) {
    const rows = declarationsByName.get(declaration.name) ?? [];
    rows.push(declaration);
    declarationsByName.set(declaration.name, rows);
  }
  const consumersByName = new Map((report.consumers ?? []).map((row) => [row.name, row]));
  const designs = (report.publicExports ?? []).map((entry) => {
    const classification = classifyStudioDesign(entry.name);
    const implementation = entry.implementationFile;
    const declaration = (declarationsByName.get(entry.origin) ?? declarationsByName.get(entry.name) ?? [])
      .find((row) => row.file === implementation) ?? null;
    const consumer = consumersByName.get(entry.name) ?? { productionConsumers: [], testConsumers: [], consumerCount: 0 };
    const status = classification.status === "classified" && implementation ? "inventoried" : "review-required";
    return {
      name: entry.name,
      origin: entry.origin,
      aliasOf: ALIASES[entry.name] ?? null,
      ...classification,
      status,
      sourceFile: implementation,
      declarationKind: declaration?.kind ?? null,
      exportChain: entry.exportChain ?? [],
      directCssDependencies: (report.stylesheetImports ?? []).filter((edge) => edge.importer === implementation && edge.exists).map((edge) => edge.resolved).sort(),
      cssDependencies: transitiveStyles(implementation, report.sourceImportEdges, report.stylesheetImports, report.cssImportEdges),
      cssDependencyScope: "transitive source-module graph; aggregate implementation files may include shared styles used by sibling exports",
      productionConsumers: consumer.productionConsumers ?? [],
      testConsumers: consumer.testConsumers ?? [],
      consumerImportCount: consumer.consumerCount ?? 0,
      catalog: {
        status: entry.status,
        representativeMarker: Boolean(entry.representativeMarker),
        rendered: Boolean(entry.rendered),
      },
      classificationEvidence: classification.status === "classified"
        ? "Explicit Stage 2 name-family rule; review against rendered anatomy before any implementation migration."
        : "No matching classification rule; human disposition required.",
    };
  });

  const supportDeclarations = (report.sourceDeclarations ?? [])
    .filter((row) => !designs.some((design) => design.name === row.name || design.origin === row.name))
    .map((row) => ({ ...row, role: row.typeOnly ? "type-contract" : "support-or-internal-export" }));

  const internalDesigns = (report.catalogOnlyUnexportedSymbols ?? []).map((entry) => {
    const classification = classifyStudioDesign(entry.name);
    const sourceFile = entry.source;
    const consumer = consumersByName.get(entry.name) ?? { productionConsumers: [], testConsumers: [], consumerCount: 0 };
    return {
      name: entry.name,
      origin: entry.name,
      aliasOf: null,
      ...classification,
      status: sourceFile ? "internal-inventory" : "review-required",
      sourceFile,
      declarationKind: (declarationsByName.get(entry.name) ?? []).find((row) => row.file === sourceFile)?.kind ?? null,
      exportChain: [],
      directCssDependencies: (report.stylesheetImports ?? []).filter((edge) => edge.importer === sourceFile && edge.exists).map((edge) => edge.resolved).sort(),
      cssDependencies: transitiveStyles(sourceFile, report.sourceImportEdges, report.stylesheetImports, report.cssImportEdges),
      cssDependencyScope: "transitive source-module graph; aggregate implementation files may include shared styles used by sibling exports",
      productionConsumers: consumer.productionConsumers ?? [],
      testConsumers: consumer.testConsumers ?? [],
      consumerImportCount: consumer.consumerCount ?? 0,
      catalog: { status: "catalog-only-internal", representativeMarker: Boolean(entry.representativeMarker), rendered: Boolean(entry.rendered) },
      classificationEvidence: classification.status === "classified" ? "Internal catalog dependency; architecture kind inferred by explicit name-family rule." : "Internal catalog dependency requiring human classification.",
    };
  });

  const findings = [];
  for (const row of [...designs, ...internalDesigns]) {
    if (!row.sourceFile) findings.push({ type: "unresolved-public-implementation", name: row.name });
    if (row.status === "review-required") findings.push({ type: "classification-review", name: row.name, group: row.group, sourceFile: row.sourceFile });
  }
  const studioUnresolvedImports = (report.unresolvedLocalImports ?? []).filter((edge) =>
    edge.importer.startsWith("src/studio-ui/") || edge.importer.startsWith("src/components/studio-hub/")
  );
  for (const edge of studioUnresolvedImports) {
    findings.push({ type: "unresolved-local-import", importer: edge.importer, specifier: edge.specifier });
  }

  const allDesigns = [...designs, ...internalDesigns];
  const groups = [...new Set(allDesigns.map((row) => row.group))].sort().map((group) => ({
    name: group,
    designs: allDesigns.filter((row) => row.group === group).map((row) => row.name),
  }));
  return {
    schemaVersion: 1,
    generatedFrom: "scripts/audit/studio-primitive-registry.mjs",
    inventoryPolicy: "Every Studio-prefixed public value export is retained; unknowns are review-required, never silently omitted.",
    summary: {
      publicExports: designs.length,
      inventoriedDesigns: designs.filter((row) => row.status === "inventoried").length,
      classifiedDesigns: allDesigns.filter((row) => row.group !== "Unclassified").length,
      internalCatalogDesigns: internalDesigns.length,
      reviewRequired: allDesigns.filter((row) => row.status === "review-required").length,
      withResolvedSource: designs.filter((row) => Boolean(row.sourceFile)).length,
      withCssDependencies: designs.filter((row) => row.cssDependencies.length > 0).length,
      withProductionConsumers: designs.filter((row) => row.productionConsumers.length > 0).length,
      representedInCatalog: designs.filter((row) => row.catalog.representativeMarker && row.catalog.rendered).length,
      supportDeclarations: supportDeclarations.length,
      unresolvedLocalImports: studioUnresolvedImports.length,
      scannedSourceFiles: report.summary?.scannedSourceFiles ?? null,
      sourceImportEdges: (report.sourceImportEdges ?? []).length,
      stylesheetImportEdges: report.summary?.stylesheetImportEdges ?? (report.stylesheetImports ?? []).length,
      unresolvedStylesheetImports: report.summary?.unresolvedStylesheetImports ?? (report.stylesheetImports ?? []).filter((edge) => !edge.exists).length,
      cssFiles: report.summary?.cssFiles ?? (report.cssRows ?? []).length,
      cssImportEdges: report.summary?.cssImportEdges ?? (report.cssImportEdges ?? []).length,
      unresolvedCssImports: report.summary?.unresolvedCssImports ?? (report.cssImportEdges ?? []).filter((edge) => !edge.exists).length,
      duplicateSelectorPropertyPairs: report.summary?.duplicateSelectorPropertyPairs ?? (report.duplicateSelectorPropertyPairs ?? []).length,
    },
    groups,
    designs,
    internalDesigns,
    supportDeclarations,
    catalogModules: report.catalogModules ?? [],
    findings,
  };
}

export function renderStage2Markdown(inventory) {
  const summary = Object.entries(inventory.summary).map(([key, value]) => `- ${key}: ${value}`).join("\n");
  const rows = inventory.designs.map((row) =>
    `| ${row.name} | ${row.group} / ${row.module} | ${row.kind} | ${row.sourceFile ?? "UNRESOLVED"} | ${row.cssDependencies.length} | ${row.productionConsumers.length} | ${row.testConsumers.length} | ${row.catalog.status} |`
  ).join("\n");
  const groupRows = inventory.groups.map((group) => `### ${group.name} ( ${group.designs.length} )\n\n${group.designs.map((name) => `- ${name}`).join("\n")}`).join("\n\n");
  const findings = inventory.findings.map((row) => `- ${row.type}: ${row.name ?? row.importer ?? "unknown"} ${row.specifier ?? ""}`).join("\n") || "- None";
  return `# Stage 2 — Studio Controls Production Inventory & Dependency Map

**Generated:** source-derived by \`scripts/audit/studio-controls-stage2-inventory.mjs\`
**Policy:** Every Studio-prefixed public value export is retained in the inventory. Unknown classifications and unresolved edges remain visible for review; no source implementation is deleted by this stage.

## Summary

${summary}

## CPL group index

${groupRows}

## Public design inventory

| Public export | CPL group / module | Architectural kind | Implementation source | CSS dependencies | Production consumers | Test consumers | CPL status |
|---|---|---|---|---:|---:|---:|---|
${rows}

## Support declarations

These exported declarations are recorded separately from visual designs (types, hooks, tokens, helpers, and support symbols).

| Symbol | Declaration kind | Type-only | Source |
|---|---|---:|---|
${inventory.supportDeclarations.map((row) => `| ${row.name} | ${row.kind} | ${row.typeOnly ? "yes" : "no"} | ${row.file} |`).join("\n")}

## Catalog-reachable specimen modules

${inventory.catalogModules.map((file) => `- ${file}`).join("\n")}

## Findings requiring review

${findings}
`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const root = process.cwd();
  const registry = buildRegistry(root);
  const inventory = buildStage2Inventory(registry);
  const output = path.join(root, "reports/studio-controls-stage2");
  fs.mkdirSync(output, { recursive: true });
  fs.writeFileSync(path.join(output, "studio-controls-inventory.json"), JSON.stringify(inventory, null, 2) + "\n");
  fs.writeFileSync(path.join(output, "studio-controls-inventory.md"), renderStage2Markdown(inventory));
  console.log(JSON.stringify(inventory.summary, null, 2));
  if (inventory.designs.some((row) => !row.sourceFile) || inventory.summary.unresolvedLocalImports > 0) process.exitCode = 1;
}
