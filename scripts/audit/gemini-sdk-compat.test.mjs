import assert from "node:assert/strict";
import test from "node:test";
import {
  assessSdkCompat,
  buildReport,
  findInteractionsCallers,
  inspectModelCatalogue,
  parseSemver,
  readDeclaredRequirements,
  readInstalledSdkVersion,
} from "./gemini-sdk-compat.mjs";

const requirements = {
  package: "@google/genai",
  minimumForGenerateContent: "1.46.0",
  minimumForInteractionsApi: "3.8.0",
};

test("parses versions leniently and compares them numerically", () => {
  assert.deepEqual(parseSemver("1.46.0"), [1, 46, 0]);
  assert.deepEqual(parseSemver("^3.8.2"), [3, 8, 2]);
  assert.equal(parseSemver("latest"), null);
});

test("blocks the Interactions API below the floor and fails closed on junk", () => {
  assert.equal(assessSdkCompat("1.46.0", requirements).status, "interactions_api_blocked");
  assert.equal(assessSdkCompat("3.7.9", requirements).status, "interactions_api_blocked");
  assert.equal(assessSdkCompat("3.8.0", requirements).status, "ok");
  assert.deepEqual(assessSdkCompat("3.8.0", requirements).supportedApis, ["generateContent", "interactions"]);
  assert.equal(assessSdkCompat("unknown", requirements).status, "unsupported");
  assert.deepEqual(assessSdkCompat("", requirements).supportedApis, []);
});

test("declared SDK requirements are readable from the governance module", () => {
  const declared = readDeclaredRequirements();
  assert.equal(declared.package, "@google/genai");
  assert.equal(declared.minimumForGenerateContent, "1.46.0");
  assert.equal(declared.minimumForInteractionsApi, "3.8.0");
  assert.ok(parseSemver(readInstalledSdkVersion()), "the installed SDK must report a parseable x.y.z version");
});

test("candidate models are catalogued and kept out of the UI projection", () => {
  const catalogue = inspectModelCatalogue();
  assert.ok(catalogue.candidateCount > 0);
  assert.equal(catalogue.candidateFactoryPinsSelectableFalse, true);
  assert.equal(catalogue.projectionFiltersSelectable, true);
  assert.deepEqual(catalogue.leakedIntoProjection, []);
});

test("no source file calls the Interactions API while the installed SDK is below the floor", () => {
  const report = buildReport();
  if (report.compat.status === "interactions_api_blocked") {
    assert.deepEqual(findInteractionsCallers(), [], "Interactions callers require an SDK at or above the floor");
  }
  assert.equal(report.ok, true, JSON.stringify(report.issues, null, 2));
});
