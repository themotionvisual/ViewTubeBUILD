import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const STRATEGY_FILES = [
  "src/services/brain/assetStrategies/communityPost.ts",
  "src/services/brain/assetStrategies/commentReply.ts",
  "src/services/brain/assetStrategies/educationalTimestamps.ts",
  "src/services/brain/assetStrategies/conceptScene.ts",
  "src/services/brain/assetStrategies/thumbnailAnalysis.ts",
  "src/services/brain/assetStrategies/tagSuggestions.ts",
  "src/services/brain/assetStrategies/videoPublisherSeo.ts",
  "src/services/brain/assetStrategies/publisherMetadataField.ts",
];

const read = (root, relativePath) => {
  const absolute = path.resolve(root, relativePath);
  if (!absolute.startsWith(path.resolve(root) + path.sep) || !fs.existsSync(absolute)) return null;
  return fs.readFileSync(absolute, "utf8");
};

const escapeRegExp = (value) => value.replace(/[.*+?^|[\]\\]/g, "\\$&").replace(/\$/g, "\\$");

const exportedSymbolExists = (source, symbol) => {
  if (!source || !symbol) return false;
  const name = escapeRegExp(symbol);
  return new RegExp("\\bexport\\s+(?:async\\s+)?(?:const|let|var|function|class)\\s+" + name + "\\b").test(source);
};

const addIssue = (issues, message) => issues.push(message);

export const validatePromptRegistry = (registry, rootDir = ROOT) => {
  const issues = [];
  const ids = new Set();
  const prompts = Array.isArray(registry.legacyPromptConstants) ? registry.legacyPromptConstants : [];
  const gemini = Array.isArray(registry.legacyGeminiExports) ? registry.legacyGeminiExports : [];
  const strategies = Array.isArray(registry.governedAssetStrategies) ? registry.governedAssetStrategies : [];

  for (const sourcePath of registry.sources || []) {
    if (!read(rootDir, sourcePath)) addIssue(issues, "registered source " + sourcePath + " does not exist");
  }

  for (const entry of [...prompts, ...gemini, ...strategies]) {
    if (!entry?.id) {
      addIssue(issues, "registry entry is missing an id");
      continue;
    }
    if (ids.has(entry.id)) addIssue(issues, "duplicate registry id: " + entry.id);
    ids.add(entry.id);
  }

  const promptIds = new Set(prompts.map((entry) => entry.id));
  for (const entry of prompts) {
    const source = read(rootDir, entry.source);
    if (!source) {
      addIssue(issues, entry.id + " source " + entry.source + " does not exist");
      continue;
    }
    if (!exportedSymbolExists(source, entry.id)) {
      addIssue(issues, entry.id + " export symbol is missing from " + entry.source);
    }
    if (entry.kind === "alias") {
      if (!entry.aliasOf || !promptIds.has(entry.aliasOf)) {
        addIssue(issues, entry.id + " alias target " + (entry.aliasOf || "(empty)") + " is not registered");
      }
    } else if (entry.aliasOf != null) {
      addIssue(issues, entry.id + " is not an alias but declares aliasOf");
    }
  }

  const geminiSource = read(rootDir, "src/services/gemini.ts");
  const geminiExports = [...(geminiSource || "").matchAll(/export\s+(?:async\s+)?(?:const|function)\s+([A-Za-z_$][\w$]*)/g)]
    .map((match) => match[1]);
  const registeredGemini = new Set(gemini.map((entry) => entry.id));
  for (const name of geminiExports) {
    if (!registeredGemini.has(name)) addIssue(issues, "Gemini export " + name + " is not classified in legacyGeminiExports");
  }
  for (const entry of gemini) {
    if (!exportedSymbolExists(geminiSource, entry.id)) {
      addIssue(issues, "registered Gemini export " + entry.id + " is missing from src/services/gemini.ts");
    }
  }

  const strategySources = new Set(strategies.map((entry) => entry.source).filter(Boolean));
  for (const strategyPath of STRATEGY_FILES) {
    if (!strategySources.has(strategyPath)) {
      addIssue(issues, "strategy coverage missing registry record for " + strategyPath);
    }
  }
  for (const entry of strategies) {
    const source = read(rootDir, entry.source);
    if (!source) {
      addIssue(issues, entry.id + " strategy source " + (entry.source || "(empty)") + " does not exist");
      continue;
    }
    if (!exportedSymbolExists(source, entry.sourceSymbol)) {
      addIssue(issues, entry.id + " strategy export " + (entry.sourceSymbol || "(empty)") + " is missing from " + entry.source);
    }
    const literalPromptVersionDeclared =
      source.includes('promptVersion: "' + entry.id + '"') ||
      source.includes("promptVersion: '" + entry.id + "'");
    // Some governed strategies intentionally specialize one source factory into
    // several field-specific prompt versions; the registry records that template.
    const patternedPromptVersionDeclared = Boolean(
      entry.promptVersionPattern &&
      source.includes("promptVersion: \`" + entry.promptVersionPattern + "\`")
    );
    if (!entry.id || (!literalPromptVersionDeclared && !patternedPromptVersionDeclared)) {
      addIssue(issues, entry.id + " prompt version is not declared by " + entry.source);
    }
  }

  return issues;
};

export const auditPromptRegistry = (rootDir = ROOT) => {
  const registryPath = path.join(rootDir, "docs/specifications/prompt-registry.json");
  const registryText = fs.readFileSync(registryPath, "utf8");
  const registry = JSON.parse(registryText);
  const issues = validatePromptRegistry(registry, rootDir);
  const geminiSource = read(rootDir, "src/services/gemini.ts") || "";
  return {
    issues,
    summary: {
      legacyPromptConstantCount: registry.legacyPromptConstants?.length || 0,
      legacyGeminiRegistryCount: registry.legacyGeminiExports?.length || 0,
      geminiExportCount: [...geminiSource.matchAll(/export\s+(?:async\s+)?(?:const|function)\s+([A-Za-z_$][\w$]*)/g)].length,
      governedAssetStrategyRecordCount: registry.governedAssetStrategies?.length || 0,
      assetStrategyFileCount: STRATEGY_FILES.length,
      registeredSourceCount: registry.sources?.length || 0,
    },
  };
};

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : "";
if (invokedPath === fileURLToPath(import.meta.url)) {
  const result = auditPromptRegistry(process.cwd());
  process.stdout.write(JSON.stringify(result, null, 2) + "\n");
  if (result.issues.length) process.exitCode = 1;
}
