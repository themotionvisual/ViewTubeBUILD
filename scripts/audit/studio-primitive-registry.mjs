#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import postcss from "postcss";

const SOURCE_EXTENSIONS = /\.(?:tsx?|jsx?)$/;
const STUDIO_MODULE = /\/src\/studio-ui(?:\/|$)/;

export function analyzeSource(source, fileName = "unknown.tsx") {
  const file = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const imports = [];
  const exports = [];
  const declarations = [];
  const stylesheets = [];
  const jsxTags = new Set();
  const librarySpecimens = [];
  const librarySpecimenWrappers = [];

  const jsxTagName = (tag) => {
    if (ts.isIdentifier(tag)) return tag.text;
    if (ts.isPropertyAccessExpression(tag) && ts.isIdentifier(tag.expression)) return tag.expression.text + "." + tag.name.text;
    return null;
  };

  const collectDescendantTags = (node, result = []) => {
    if (ts.isJsxElement(node)) {
      const name = jsxTagName(node.openingElement.tagName);
      if (name) result.push(name);
      for (const child of node.children) collectDescendantTags(child, result);
      return result;
    }
    if (ts.isJsxSelfClosingElement(node)) {
      const name = jsxTagName(node.tagName);
      if (name) result.push(name);
      return result;
    }
    ts.forEachChild(node, (child) => collectDescendantTags(child, result));
    return result;
  };

  for (const statement of file.statements) {
    if (ts.isImportDeclaration(statement) && ts.isStringLiteral(statement.moduleSpecifier)) {
      const specifier = statement.moduleSpecifier.text;
      if (/\.(?:css|scss|sass|less)(?:\?.*)?$/i.test(specifier)) {
        stylesheets.push(specifier);
        continue;
      }
      const clause = statement.importClause;
      const bindings = [];
      if (clause?.name) bindings.push({ imported: "default", local: clause.name.text, typeOnly: Boolean(clause.isTypeOnly) });
      if (clause?.namedBindings && ts.isNamedImports(clause.namedBindings)) {
        for (const element of clause.namedBindings.elements) {
          bindings.push({
            imported: element.propertyName?.text ?? element.name.text,
            local: element.name.text,
            typeOnly: Boolean(clause.isTypeOnly || element.isTypeOnly),
          });
        }
      }
      if (clause?.namedBindings && ts.isNamespaceImport(clause.namedBindings)) {
        bindings.push({ imported: "*", local: clause.namedBindings.name.text, typeOnly: Boolean(clause.isTypeOnly) });
      }
      imports.push({ source: statement.moduleSpecifier.text, bindings, typeOnly: Boolean(clause?.isTypeOnly) });
    }

    const modifiers = ts.canHaveModifiers(statement) ? ts.getModifiers(statement) : undefined;
    const isExportedDeclaration = Boolean(modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword));
    if (isExportedDeclaration) {
      const addDeclaration = (name, kind, typeOnly = false) => {
        if (name) declarations.push({ name, kind, typeOnly });
      };
      if (ts.isFunctionDeclaration(statement) || ts.isClassDeclaration(statement) || ts.isInterfaceDeclaration(statement)
        || ts.isTypeAliasDeclaration(statement) || ts.isEnumDeclaration(statement)) {
        addDeclaration(statement.name?.text, ts.isFunctionDeclaration(statement) ? "function"
          : ts.isClassDeclaration(statement) ? "class"
          : ts.isInterfaceDeclaration(statement) ? "interface"
          : ts.isTypeAliasDeclaration(statement) ? "type"
          : "enum", ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement));
      } else if (ts.isVariableStatement(statement)) {
        for (const declaration of statement.declarationList.declarations) {
          if (ts.isIdentifier(declaration.name)) addDeclaration(declaration.name.text, "variable", false);
        }
      }
    }

    if (ts.isExportDeclaration(statement) && statement.exportClause && ts.isNamedExports(statement.exportClause)) {
      for (const element of statement.exportClause.elements) {
        exports.push({
          exported: element.name.text,
          origin: element.propertyName?.text ?? element.name.text,
          typeOnly: Boolean(statement.isTypeOnly || element.isTypeOnly),
          source: statement.moduleSpecifier && ts.isStringLiteral(statement.moduleSpecifier) ? statement.moduleSpecifier.text : null,
        });
      }
    }
  }

  const visit = (node) => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const name = jsxTagName(node.tagName);
      if (name) jsxTags.add(name);
    }

    if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
      const opening = ts.isJsxElement(node) ? node.openingElement : node;
      const readMarker = (attributeName) => {
        const marker = opening.attributes.properties.find((property) =>
          ts.isJsxAttribute(property) && property.name.getText(file) === attributeName
        );
        const markerValue = marker?.initializer;
        return markerValue && ts.isStringLiteral(markerValue)
          ? markerValue.text
          : markerValue && ts.isJsxExpression(markerValue) && markerValue.expression && ts.isStringLiteral(markerValue.expression)
            ? markerValue.expression.text
            : null;
      };
      const tags = ts.isJsxElement(node)
        ? node.children.flatMap((child) => collectDescendantTags(child))
        : collectDescendantTags(node);
      const component = readMarker("data-vt-library-component");
      const specimen = readMarker("data-vt-library-specimen");
      if (component) librarySpecimens.push({ component, tags: [...new Set(tags)] });
      if (specimen) librarySpecimenWrappers.push({ component: specimen, tags: [...new Set(tags)] });
    }

    ts.forEachChild(node, visit);
  };
  visit(file);

  return { imports, exports, declarations, stylesheets, jsxTags: [...jsxTags], librarySpecimens, librarySpecimenWrappers, parseDiagnostics: file.parseDiagnostics.map((item) => ts.flattenDiagnosticMessageText(item.messageText, "\n")) };
}


export function analyzeCss(source, fileName = "unknown.css") {
  const root = postcss.parse(source, { from: fileName });
  const rules = [];
  const imports = [];
  const customProperties = new Set();
  const variableReferences = new Set();
  let declarationCount = 0;
  let importantDeclarations = 0;

  root.walkAtRules("import", (rule) => {
    const match = rule.params.match(/^(?:url\()?\s*["']?([^"'\s)]+)["']?\s*\)?/i);
    if (match?.[1]) imports.push(match[1]);
  });

  root.walkDecls((declaration) => {
    declarationCount += 1;
    if (declaration.important) importantDeclarations += 1;
    if (declaration.prop.startsWith("--")) customProperties.add(declaration.prop);
    for (const match of declaration.value.matchAll(/var\(\s*(--[\w-]+)/g)) variableReferences.add(match[1]);
  });

  root.walkRules((rule) => {
    const declarations = [];
    rule.walkDecls((declaration) => {
      declarations.push({
        property: declaration.prop,
        value: declaration.value,
        important: declaration.important,
        line: declaration.source?.start?.line ?? null,
      });
    });
    if (declarations.length) {
      const atRules = [];
      let parent = rule.parent;
      while (parent && !parent.type?.includes("root")) {
        if (parent.type === "atrule") atRules.unshift(`@${parent.name} ${parent.params}`.trim());
        parent = parent.parent;
      }
      rules.push({
        selector: rule.selector,
        line: rule.source?.start?.line ?? null,
        atRules,
        declarations,
      });
    }
  });

  return {
    rules,
    imports,
    declarationCount,
    importantDeclarations,
    customProperties: [...customProperties].sort(),
    variableReferences: [...variableReferences].sort(),
    parseDiagnostics: [],
  };
}

function walkSource(root) {
  const result = [];
  const visit = (directory) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const full = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== "node_modules" && entry.name !== "__tests__fixtures__") visit(full);
      } else if (SOURCE_EXTENSIONS.test(entry.name)) result.push(full);
    }
  };
  visit(path.join(root, "src"));
  return result;
}


function walkCssFiles(root) {
  const result = [];
  const visit = (directory) => {
    if (!fs.existsSync(directory)) return;
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const full = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== "node_modules" && entry.name !== "__tests__fixtures__") visit(full);
      } else if (entry.name.endsWith(".css")) result.push(full);
    }
  };
  visit(path.join(root, "src"));
  return result;
}

function compilerOptions(root) {
  const config = ts.findConfigFile(root, ts.sys.fileExists, "tsconfig.app.json")
    ?? ts.findConfigFile(root, ts.sys.fileExists, "tsconfig.json");
  if (!config) return { moduleResolution: ts.ModuleResolutionKind.Bundler, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX, allowJs: true };
  const parsed = ts.readConfigFile(config, ts.sys.readFile);
  return ts.parseJsonConfigFileContent(parsed.config, ts.sys, path.dirname(config)).options;
}

function relative(root, file) {
  return path.relative(root, file).split(path.sep).join("/");
}

function isStudioModule(file) {
  return STUDIO_MODULE.test(file.split(path.sep).join("/"));
}

export function buildRegistry(root = process.cwd()) {
  const options = compilerOptions(root);
  const sourceFiles = walkSource(root);
  const consumers = new Map();
  const sourceImportEdges = [];
  const unresolved = [];
  const parsedFiles = new Map();

  for (const filePath of sourceFiles) {
    const source = fs.readFileSync(filePath, "utf8");
    const parsed = analyzeSource(source, filePath);
    parsedFiles.set(filePath, parsed);
    for (const item of parsed.imports) {
      if (!item.source.startsWith(".") && !item.source.startsWith("/")) continue;
      const resolved = ts.resolveModuleName(item.source, filePath, options, ts.sys).resolvedModule?.resolvedFileName;
      if (/\.(?:css|scss|sass|less|svg|png|jpe?g|webp|gif|woff2?|ttf)(?:\?.*)?$/i.test(item.source)) continue;
      const importer = relative(root, filePath);
      if (!resolved) {
        unresolved.push({ importer, specifier: item.source });
        sourceImportEdges.push({ importer, specifier: item.source, resolved: null, bindings: item.bindings });
        continue;
      }
      sourceImportEdges.push({
        importer,
        specifier: item.source,
        resolved: relative(root, resolved),
        bindings: item.bindings,
      });
      const resolvedRelative = relative(root, resolved);
      if (!isStudioModule(resolved) && !resolvedRelative.startsWith("src/components/studio-hub/")) continue;
      for (const binding of item.bindings.filter((entry) => /^Studio/.test(entry.imported) && entry.imported !== "default")) {
        const list = consumers.get(binding.imported) ?? [];
        list.push({
          file: relative(root, filePath),
          module: relative(root, resolved),
          localName: binding.local,
          typeOnly: binding.typeOnly,
          rendered: parsed.jsxTags.includes(binding.local),
          testFile: /\.(?:test|spec)\.[jt]sx?$/.test(filePath),
        });
        consumers.set(binding.imported, list);
      }
    }
  }

  const catalogPath = path.join(root, "src/components/studio-hub/StudioHubConfirmedPrimitiveCatalog.tsx");
  const reconstructionLibraryPath = path.join(root, "src/views/development/StudioControlsReconstructionLibrary.tsx");
  const catalogRootPaths = [catalogPath, reconstructionLibraryPath].filter((filePath) => fs.existsSync(filePath));
  const barrelPath = path.join(root, "src/studio-ui/index.ts");
  const barrel = parsedFiles.get(barrelPath) ?? analyzeSource(fs.readFileSync(barrelPath, "utf8"), barrelPath);

  // Follow both the established Studio Hub catalog and the new grouped CPL. A specimen nested
  // inside a family module counts as represented only when its production component is rendered.
  const catalogModulePaths = new Set(catalogRootPaths);
  const catalogQueue = [...catalogRootPaths];
  while (catalogQueue.length) {
    const currentPath = catalogQueue.shift();
    const current = parsedFiles.get(currentPath);
    if (!current) continue;
    for (const item of current.imports) {
      if (!item.source.startsWith(".")) continue;
      const resolved = ts.resolveModuleName(item.source, currentPath, options, ts.sys).resolvedModule?.resolvedFileName;
      if (!resolved || !parsedFiles.has(resolved)) continue;
      const resolvedRelative = relative(root, resolved);
      if (!resolvedRelative.startsWith("src/components/studio-hub/") && !resolvedRelative.startsWith("src/views/development/")) continue;
      if (!catalogModulePaths.has(resolved)) {
        catalogModulePaths.add(resolved);
        catalogQueue.push(resolved);
      }
    }
  }
  const catalogModuleRecords = [...catalogModulePaths].map((filePath) => ({
    file: relative(root, filePath),
    parsed: parsedFiles.get(filePath),
  })).filter((item) => item.parsed);
  const catalogJsxTags = new Set(catalogModuleRecords.flatMap((item) => item.parsed.jsxTags));
  const catalogSpecimens = catalogModuleRecords.flatMap((item) => [
    ...item.parsed.librarySpecimens,
    ...item.parsed.librarySpecimenWrappers,
  ].map((specimen) => ({ ...specimen, file: item.file })));
  const catalogBindings = catalogModuleRecords.flatMap(({ file, parsed }) => parsed.imports.flatMap((item) => {
    const resolved = item.source.startsWith(".")
      ? ts.resolveModuleName(item.source, path.join(root, file), options, ts.sys).resolvedModule?.resolvedFileName
      : null;
    const resolvedRelative = resolved ? relative(root, resolved) : "";
    if (!resolved || (!isStudioModule(resolved) && !resolvedRelative.startsWith("src/components/studio-hub/"))) return [];
    return item.bindings.filter((binding) => /^Studio/.test(binding.imported) && !binding.typeOnly)
      .map((binding) => ({ ...binding, module: relative(root, resolved), importer: file }));
  }));

  const resolveExportSource = (filePath, symbolName, seen = new Set()) => {
    const key = filePath + "::" + symbolName;
    if (seen.has(key)) return null;
    seen.add(key);
    const parsed = parsedFiles.get(filePath);
    if (!parsed) return null;
    const declaration = parsed.declarations.find((item) => item.name === symbolName);
    if (declaration) return {
      implementationFile: relative(root, filePath),
      declarationKind: declaration.kind,
      exportChain: [relative(root, filePath)],
    };

    const reexport = parsed.exports.find((item) => item.exported === symbolName);
    if (!reexport) return null;
    if (reexport.source) {
      const resolved = ts.resolveModuleName(reexport.source, filePath, options, ts.sys).resolvedModule?.resolvedFileName;
      if (!resolved) return null;
      const nested = resolveExportSource(resolved, reexport.origin, seen);
      return nested ? { ...nested, exportChain: [relative(root, filePath), ...nested.exportChain] } : null;
    }

    const imported = parsed.imports.flatMap((item) => item.bindings.map((binding) => ({ ...binding, source: item.source })))
      .find((item) => item.local === reexport.origin);
    if (!imported || !imported.source.startsWith(".") && !imported.source.startsWith("/")) return null;
    const resolved = ts.resolveModuleName(imported.source, filePath, options, ts.sys).resolvedModule?.resolvedFileName;
    if (!resolved) return null;
    const nested = resolveExportSource(resolved, imported.imported, seen);
    return nested ? { ...nested, exportChain: [relative(root, filePath), ...nested.exportChain] } : null;
  };

  const publicExports = barrel.exports.filter((entry) => /^Studio/.test(entry.exported) && !entry.typeOnly);
  const publicRows = publicExports.map((entry) => {
    const bindings = catalogBindings.filter((item) => item.imported === entry.exported);
    // A specimen marker counts only when the matching imported production component
    // is actually rendered inside that marked wrapper. A marker elsewhere in the catalog
    // must not certify an unrelated JSX instance.
    const marker = bindings.some((binding) =>
      catalogSpecimens.some((specimen) =>
        specimen.component === entry.exported && specimen.tags.includes(binding.local)
      )
    );
    const rendered = bindings.some((binding) => catalogJsxTags.has(binding.local))
      || marker;
    const implementation = resolveExportSource(barrelPath, entry.exported);
    return {
      name: entry.exported,
      origin: entry.origin,
      source: entry.source,
      implementationFile: implementation?.implementationFile ?? null,
      declarationKind: implementation?.declarationKind ?? null,
      exportChain: implementation?.exportChain ?? [relative(root, barrelPath)],
      catalogImport: bindings.length > 0,
      representativeMarker: marker,
      rendered,
      status: marker && rendered ? "public-represented" : bindings.length ? "public-imported-without-representative" : "public-not-imported",
    };
  });
  const catalogOnlyRows = [...new Map(catalogBindings
    .filter((item) => !publicExports.some((entry) => entry.exported === item.imported) && !item.typeOnly)
    .map((item) => [item.imported + "::" + item.local + "::" + item.module, {
      name: item.imported,
      localName: item.local,
      source: item.module,
      status: "not-exported-from-public-barrel-owner-disposition-required",
      representativeMarker: catalogSpecimens.some((specimen) =>
        specimen.component === item.imported && specimen.tags.includes(item.local)
      ),
      rendered: catalogJsxTags.has(item.local),
    }])).values()];

  const sourceDeclarations = [...parsedFiles.entries()]
    .filter(([filePath]) => isStudioModule(filePath) || relative(root, filePath).startsWith("src/components/studio-hub/"))
    .flatMap(([filePath, parsed]) => parsed.declarations
      .filter((declaration) => /^Studio/.test(declaration.name))
      .map((declaration) => ({ ...declaration, file: relative(root, filePath) })))
    .sort((a, b) => a.name.localeCompare(b.name) || a.file.localeCompare(b.file));

  const stylesheetImports = [...parsedFiles.entries()].flatMap(([filePath, parsed]) => parsed.stylesheets.map((specifier) => {
    const resolvedPath = path.resolve(path.dirname(filePath), specifier.split("?")[0]);
    return {
      importer: relative(root, filePath),
      specifier,
      resolved: relative(root, resolvedPath),
      exists: fs.existsSync(resolvedPath),
    };
  })).sort((a, b) => a.importer.localeCompare(b.importer) || a.specifier.localeCompare(b.specifier));

  const cssFiles = walkCssFiles(root);
  const cssRows = cssFiles.map((filePath) => {
    const source = fs.readFileSync(filePath, "utf8");
    try {
      return { file: relative(root, filePath), ...analyzeCss(source, filePath) };
    } catch (error) {
      return { file: relative(root, filePath), rules: [], imports: [], declarationCount: 0,
        importantDeclarations: 0, customProperties: [], variableReferences: [],
        parseDiagnostics: [error instanceof Error ? error.message : String(error)] };
    }
  });
  const cssImportEdges = cssRows.flatMap((row) => row.imports.map((specifier) => {
    const external = /^(?:https?:|data:|\/\/)/i.test(specifier);
    const resolvedPath = external ? null : path.resolve(path.dirname(path.join(root, row.file)), specifier.split("?")[0]);
    return {
      importer: row.file,
      specifier,
      resolved: resolvedPath ? relative(root, resolvedPath) : null,
      external,
      exists: external ? true : Boolean(resolvedPath && fs.existsSync(resolvedPath)),
    };
  }));
  const cssDeclarationOwners = new Map();
  for (const row of cssRows) {
    for (const rule of row.rules) {
      for (const declaration of rule.declarations) {
        const key = rule.selector + "\\u0000" + declaration.property;
        const owners = cssDeclarationOwners.get(key) ?? [];
        owners.push({ file: row.file, line: declaration.line, value: declaration.value, important: declaration.important, atRules: rule.atRules });
        cssDeclarationOwners.set(key, owners);
      }
    }
  }
  const duplicateSelectorPropertyPairs = [...cssDeclarationOwners.entries()]
    .filter(([, owners]) => owners.length > 1)
    .map(([key, owners]) => {
      const [selector, property] = key.split("\\u0000");
      const contexts = new Set(owners.map((owner) => JSON.stringify(owner.atRules)));
      return {
        selector,
        property,
        occurrences: owners.length,
        contextCount: contexts.size,
        scope: contexts.size === 1 ? "same-context-overlap" : "cross-context-variant-or-overlap",
        owners,
      };
    })
    .sort((a, b) => a.selector.localeCompare(b.selector) || a.property.localeCompare(b.property));

  const consumerRows = [...consumers.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([name, uses]) => ({
    name,
    consumerCount: uses.length,
    productionConsumers: uses.filter((use) => !use.testFile).map((use) => use.file).filter((value, index, all) => all.indexOf(value) === index).sort(),
    testConsumers: uses.filter((use) => use.testFile).map((use) => use.file).filter((value, index, all) => all.indexOf(value) === index).sort(),
    uses,
  }));

  return {
    target: "Studio Hub catalog + Development Studio Controls Reconstruction Library",
    catalogRoots: catalogRootPaths.map((filePath) => relative(root, filePath)),
    summary: {
      scannedSourceFiles: sourceFiles.length,
      publicStudioValueExports: publicRows.length,
      publicExportsWithRepresentatives: publicRows.filter((row) => row.status === "public-represented").length,
      publicExportGaps: publicRows.filter((row) => row.status !== "public-represented").length,
      publicExportsWithResolvedImplementation: publicRows.filter((row) => Boolean(row.implementationFile)).length,
      reachableCatalogModules: catalogModulePaths.size,
      reachableCatalogSpecimens: catalogSpecimens.length,
      unresolvedPublicExportImplementations: publicRows.filter((row) => !row.implementationFile).length,
      catalogOnlyUnexportedSymbols: catalogOnlyRows.length,
      symbolsWithConsumers: consumerRows.length,
      unresolvedLocalImports: unresolved.length,
      studioExportedDeclarations: sourceDeclarations.length,
      stylesheetImportEdges: stylesheetImports.length,
      unresolvedStylesheetImports: stylesheetImports.filter((edge) => !edge.exists).length,
      cssFiles: cssRows.length,
      cssRules: cssRows.reduce((sum, row) => sum + row.rules.length, 0),
      cssDeclarations: cssRows.reduce((sum, row) => sum + row.declarationCount, 0),
      cssImportantDeclarations: cssRows.reduce((sum, row) => sum + row.importantDeclarations, 0),
      cssImportEdges: cssImportEdges.length,
      unresolvedCssImports: cssImportEdges.filter((edge) => !edge.exists).length,
      duplicateSelectorPropertyPairs: duplicateSelectorPropertyPairs.length,
      sameContextCssOverlaps: duplicateSelectorPropertyPairs.filter((row) => row.scope === "same-context-overlap").length,
      crossContextCssVariants: duplicateSelectorPropertyPairs.filter((row) => row.scope === "cross-context-variant-or-overlap").length,
      cssParseErrors: cssRows.reduce((sum, row) => sum + row.parseDiagnostics.length, 0),
    },
    publicExports: publicRows,
    catalogModules: catalogModuleRecords.map((item) => item.file).sort(),
    catalogSpecimens,
    catalogBindings: catalogBindings.map(({ imported, local, module, importer }) => ({ imported, local, module, importer })),
    sourceDeclarations,
    stylesheetImports,
    sourceImportEdges,
    cssRows,
    cssImportEdges,
    duplicateSelectorPropertyPairs,
    catalogOnlyUnexportedSymbols: catalogOnlyRows,
    consumers: consumerRows,
    unresolvedLocalImports: unresolved,
  };
}

export function renderMarkdown(report) {
  const publicRows = report.publicExports.map((row) => "| `" + row.name + "` | " + row.status + " | " + (row.implementationFile ?? "unresolved") + " | " + row.exportChain.join(" → ") + " | " + (row.representativeMarker ? "yes" : "no") + " | " + (row.rendered ? "yes" : "no") + " |").join("\n");
  const catalogModuleRows = report.catalogModules.map((file) => "- `"+file+"`").join("\n") || "- None";
  const internalRows = report.catalogOnlyUnexportedSymbols.map((row) => `| \`${row.name}\` | ${row.status} | \`${row.source}\` | ${row.representativeMarker ? "yes" : "no"} |`).join("\n") || "| — | None | — | — |";
  const consumerRows = report.consumers.map((row) => `| \`${row.name}\` | ${row.consumerCount} | ${row.productionConsumers.map((file) => `\`${file}\``).join(", ") || "—"} | ${row.testConsumers.length} |`).join("\n");
  const declarationRows = report.sourceDeclarations.map((row) => "| `" + row.name + "` | " + row.kind + " | " + (row.typeOnly ? "yes" : "no") + " | `" + row.file + "` |").join("\n");
  const stylesheetRows = report.stylesheetImports.map((row) => "| `" + row.importer + "` | `" + row.specifier + "` | `" + row.resolved + "` | " + (row.exists ? "yes" : "no") + " |").join("\n");
  const cssImportRows = report.cssImportEdges.map((row) => "| `" + row.importer + "` | `" + row.specifier + "` | " + (row.resolved ? "`" + row.resolved + "`" : "external") + " | " + (row.exists ? "yes" : "no") + " |").join("\n");
  const cssConflictRows = report.duplicateSelectorPropertyPairs.map((row) => "| `" + row.selector + "` | `" + row.property + "` | " + row.occurrences + " | " + row.scope + " | " + row.owners.map((owner) => "`" + owner.file + ":" + (owner.line ?? "?") + "` = " + owner.value + (owner.important ? " !important" : "")).join("<br>") + " |").join("\n");
  const cssErrorRows = report.cssRows.filter((row) => row.parseDiagnostics.length).map((row) => "| `" + row.file + "` | " + row.parseDiagnostics.join("; ") + " |").join("\n") || "| — | None | — |";
  return `# Studio Primitive Registry Audit\n\nGenerated from the current source tree. This report is derived from production imports and the Confirmed Primitive Library; it is not a second hand-maintained registry.\n\n## Summary\n\n${Object.entries(report.summary).map(([key, value]) => `- ${key}: ${value}`).join("\n")}\n\n## Public Studio exports\n\n| Export | Status | Resolved implementation | Re-export chain | Catalog marker | Rendered in catalog |\n|---|---|---|---|---|---|\n${publicRows}\n\n## Reachable catalog specimen modules\n\n${catalogModuleRows}\n\n## Source-defined Studio declarations

This section includes locally exported Studio symbols, not only re-exports from the public barrel. It provides the source inventory needed to classify visual components separately from types, tokens, hooks, and helpers.

| Symbol | Declaration kind | Type-only | Source file |
|---|---|---:|---|
${declarationRows}

## Stylesheet import graph

| Importing source | Stylesheet specifier | Resolved path | Exists |
|---|---|---|---:|
${stylesheetRows}

## CSS cascade and override inventory

The CSS scan reports syntactic overlaps, not a computed-browser cascade verdict. Duplicate selector/property pairs are potential conflicts; actual precedence still depends on selector specificity, stylesheet load order, media/support conditions, cascade layers, and runtime DOM.

| CSS files | Rules | Declarations | !important declarations | CSS imports | Unresolved CSS imports | Duplicate selector/property pairs | Parse errors |
|---:|---:|---:|---:|---:|---:|---:|---:|
| ${report.summary.cssFiles} | ${report.summary.cssRules} | ${report.summary.cssDeclarations} | ${report.summary.cssImportantDeclarations} | ${report.summary.cssImportEdges} | ${report.summary.unresolvedCssImports} | ${report.summary.duplicateSelectorPropertyPairs} | ${report.summary.cssParseErrors} |

### CSS @import edges

| Importing stylesheet | Import | Resolved path | Exists |
|---|---|---|---:|
${cssImportRows || "| — | None | — | — |"}

### Potential selector/property collisions

| Selector | Property | Occurrences | Scope | Source declarations |
|---|---|---:|---|---|
${cssConflictRows || "| — | None | — | — | —"}

### CSS parse errors

| File | Error |
|---|---|
${cssErrorRows}

## Catalog symbols not exported from the public barrel\n\nThese symbols are catalog imports but are not currently public-barrel exports. This is a classification queue, not an assumption that they should become public.\n\n| Symbol | Status | Implementation module | Catalog marker |\n|---|---|---|---|\n${internalRows}\n\n## Production consumers\n\n| Symbol | Import uses | Production files | Test files |\n|---|---:|---|---:|\n${consumerRows}\n`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const root = process.cwd();
  const report = buildRegistry(root);
  const output = path.join(root, "reports/studio-primitive-registry");
  fs.mkdirSync(output, { recursive: true });
  fs.writeFileSync(path.join(output, "studio-primitive-registry.json"), JSON.stringify(report, null, 2) + "\n");
  fs.writeFileSync(path.join(output, "studio-primitive-registry.md"), renderMarkdown(report));
  console.log(JSON.stringify(report.summary, null, 2));
  if (report.summary.unresolvedLocalImports > 0) process.exitCode = 1;
}
