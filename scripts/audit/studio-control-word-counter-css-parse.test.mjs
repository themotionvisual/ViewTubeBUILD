import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import postcss from "postcss";

const stylesheetPath = path.resolve(
  process.cwd(),
  "src/styles/studio-control-word-counter.css",
);

test("word-counter stylesheet is valid CSS", () => {
  const css = fs.readFileSync(stylesheetPath, "utf8");
  assert.doesNotThrow(
    () => postcss.parse(css, { from: stylesheetPath }),
    "the word-counter stylesheet must parse before Tailwind builds it",
  );
});
