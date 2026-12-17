import fs from "node:fs";
import path from "node:path";
import { buildResourceDirectory } from "./resource-directory.mjs";

const root = process.cwd();
const registryPath = path.join(root, "docs/registry.json");
const outputPath = path.join(root, "docs/generated/RESOURCE_DIRECTORY.md");
const registry = JSON.parse(fs.readFileSync(registryPath, "utf8"));
const generated = buildResourceDirectory(registry);

if (process.argv.includes("--check")) {
  if (!fs.existsSync(outputPath)) throw new Error("Generated resource directory is missing. Run npm run generate:resource-directory.");
  const existing = fs.readFileSync(outputPath, "utf8");
  if (existing !== generated) throw new Error("Generated resource directory is stale. Run npm run generate:resource-directory and commit the result.");
  console.log("Registry-generated resource directory is current.");
} else {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, generated);
  console.log(`Generated resource directory for ${registry.entries.length} registered documents.`);
}
