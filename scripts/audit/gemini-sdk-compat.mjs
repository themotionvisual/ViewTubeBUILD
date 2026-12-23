#!/usr/bin/env node
// Task 11 audit — Gemini model catalogue and provider SDK compatibility.
//
// The registry gate in src/services/geminiModelGovernance.ts can only be
// trusted if something checks it against the repository it ships in. This
// audit answers three questions with no network access:
//
//   1. Does the installed @google/genai version still support the API surface
//      the production callers use, and is it below the Interactions API floor?
//   2. Does any source file call an Interactions-only surface while the
//      installed SDK is below the floor?
//   3. Are candidate models catalogued (so they are not re-invented) while
//      staying unselectable, unpriced and out of the UI catalogue?
//
// Exit code 1 on a violation, 0 otherwise. `--json` prints the report.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..", "..");

export const parseSemver = (value) => {
  const match = /^(\d+)\.(\d+)\.(\d+)/.exec(String(value ?? "").trim().replace(/^[^\d]*/, ""));
  return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : null;
};

export const compareSemver = (left, right) => {
  const a = parseSemver(left);
  const b = parseSemver(right);
  if (!a || !b) return Number.NaN;
  for (let index = 0; index < 3; index += 1) {
    if (a[index] !== b[index]) return a[index] < b[index] ? -1 : 1;
  }
  return 0;
};

/** Fails closed: an unparseable version is never compatible. */
export const assessSdkCompat = (installed, requirements) => {
  const version = String(installed ?? "").trim();
  const order = compareSemver(version, requirements.minimumForInteractionsApi);
  if (Number.isNaN(order)) {
    return {
      status: "unsupported",
      installed: version,
      required: requirements.minimumForGenerateContent,
      supportedApis: [],
    };
  }
  if (order < 0) {
    return {
      status: "interactions_api_blocked",
      installed: version,
      required: requirements.minimumForInteractionsApi,
      supportedApis: ["generateContent"],
    };
  }
  return { status: "ok", installed: version, supportedApis: ["generateContent", "interactions"] };
};

export const readInstalledSdkVersion = (root = ROOT) => {
  const pkgPath = path.join(root, "node_modules", "@google", "genai", "package.json");
  if (!fs.existsSync(pkgPath)) return null;
  return JSON.parse(fs.readFileSync(pkgPath, "utf8")).version ?? null;
};

export const readDeclaredRequirements = (root = ROOT) => {
  const source = fs.readFileSync(path.join(root, "src", "services", "geminiModelGovernance.ts"), "utf8");
  const block = /const SDK_REQUIREMENTS = Object\.freeze\(\{([\s\S]*?)\}\)/.exec(source)?.[1] ?? "";
  const read = (key) => new RegExp(`${key}:\\s*"([^"]+)"`).exec(block)?.[1] ?? null;
  return {
    package: read("package") ?? "@google/genai",
    minimumForGenerateContent: read("minimumForGenerateContent"),
    minimumForInteractionsApi: read("minimumForInteractionsApi"),
  };
};

const INTERACTIONS_CALL_PATTERN = /\b(ai|genai|client)\.interactions\b|\bInteractionsClient\b/;

export const findInteractionsCallers = (root = ROOT) => {
  const found = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
        walk(full);
        continue;
      }
      if (!/\.(ts|tsx|mts)$/.test(entry.name)) continue;
      if (/\.test\.(ts|tsx|mts)$/.test(entry.name)) continue;
      const relative = path.relative(root, full).split(path.sep).join("/");
      if (INTERACTIONS_CALL_PATTERN.test(fs.readFileSync(full, "utf8"))) found.push(relative);
    }
  };
  const srcDir = path.join(root, "src");
  if (fs.existsSync(srcDir)) walk(srcDir);
  return found.sort();
};

export const inspectModelCatalogue = (root = ROOT) => {
  const registry = fs.readFileSync(path.join(root, "src", "services", "geminiModelGovernance.ts"), "utf8");
  const candidateBlock = /export const GEMINI_CANDIDATE_MODELS[^=]*= Object\.freeze\(\{([\s\S]*?)\n\}\)/.exec(registry)?.[1] ?? "";

  const candidateIds = [...candidateBlock.matchAll(/^\s*"([^"]+)":\s*candidate\(/gm)].map((match) => match[1]);
  const projection = fs.readFileSync(path.join(root, "src", "config", "aiConfig.ts"), "utf8");

  // The projection must filter on selectability; a literal candidate id in the
  // UI catalogue would mean the filter was bypassed.
  const leakedIntoProjection = candidateIds.filter((id) => projection.includes(`"${id}"`));
  // The shared factory must pin every candidate off, so a new record added by
  // copying a line cannot accidentally become selectable.
  const factory = /const candidate = \(([\s\S]*?)\n\}\)/.exec(registry)?.[1] ?? "";
  const candidateFactoryPinsSelectableFalse =
    /lifecycle:\s*"candidate"/.test(factory) && /selectable:\s*false/.test(factory);
  const candidatesDeclaringSelectable = [...candidateBlock.matchAll(/selectable:\s*true/g)].length;

  return {
    candidateIds,
    candidateCount: candidateIds.length,
    candidateFactoryPinsSelectableFalse,
    candidatesDeclaringSelectable,
    projectionFiltersSelectable: /isGeminiModelSelectable/.test(projection),
    leakedIntoProjection,
  };
};

export const buildReport = (root = ROOT) => {
  const requirements = readDeclaredRequirements(root);
  const installed = readInstalledSdkVersion(root);
  const compat = installed
    ? assessSdkCompat(installed, requirements)
    : { status: "unsupported", installed: null, required: requirements.minimumForGenerateContent, supportedApis: [] };

  const interactionsCallers = findInteractionsCallers(root);
  const catalogue = inspectModelCatalogue(root);

  const issues = [];
  if (compat.status === "unsupported") {
    issues.push({
      code: "gemini-sdk-unresolved",
      message: installed
        ? `Installed ${requirements.package}@${installed} is not a parseable semver version.`
        : `Could not resolve ${requirements.package} from node_modules.`,
    });
  }
  if (!requirements.minimumForGenerateContent || !requirements.minimumForInteractionsApi) {
    issues.push({ code: "gemini-requirements-unreadable", message: "SDK requirements block could not be parsed from geminiModelGovernance.ts." });
  }
  if (compat.status === "interactions_api_blocked" && interactionsCallers.length > 0) {
    issues.push({
      code: "gemini-interactions-below-floor",
      message: `${requirements.package}@${compat.installed} is below ${requirements.minimumForInteractionsApi} but ${interactionsCallers.length} file(s) call the Interactions API.`,
      files: interactionsCallers,
    });
  }
  if (catalogue.candidateCount === 0) {
    issues.push({ code: "gemini-catalogue-empty", message: "No candidate models are catalogued; the 3.8/4 and media families are missing." });
  }
  if (catalogue.candidatesDeclaringSelectable > 0) {
    issues.push({
      code: "gemini-candidate-selectable-record",
      message: `${catalogue.candidatesDeclaringSelectable} candidate record(s) declare selectable: true.`,
    });
  }
  if (!catalogue.candidateFactoryPinsSelectableFalse) {
    issues.push({ code: "gemini-candidate-selectable", message: "A candidate model is not pinned to selectable: false." });
  }
  if (!catalogue.projectionFiltersSelectable) {
    issues.push({ code: "gemini-projection-unfiltered", message: "aiConfig.ts does not filter on isGeminiModelSelectable." });
  }
  if (catalogue.leakedIntoProjection.length > 0) {
    issues.push({
      code: "gemini-candidate-leaked",
      message: "Candidate model IDs appear in the UI catalogue.",
      files: catalogue.leakedIntoProjection,
    });
  }

  return { requirements, installed, compat, interactionsCallers, catalogue, issues, ok: issues.length === 0 };
};

const main = () => {
  const asJson = process.argv.includes("--json");
  const report = buildReport();
  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`Gemini SDK: ${report.requirements.package}@${report.installed ?? "unresolved"} → ${report.compat.status}`);
    console.log(`Interactions API floor: ${report.requirements.minimumForInteractionsApi}`);
    console.log(`Candidate models catalogued: ${report.catalogue.candidateCount}`);
    console.log(`Interactions API callers: ${report.interactionsCallers.length}`);
    for (const problem of report.issues) {
      console.log(`\n[${problem.code}] ${problem.message}`);
      for (const file of problem.files ?? []) console.log(`  - ${file}`);
    }
    console.log(report.ok ? "\nOK" : `\n${report.issues.length} issue(s)`);
  }
  process.exit(report.ok ? 0 : 1);
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
