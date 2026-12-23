import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync("docs/recovery/task-index/ViewTube-Task-Index.html", "utf8");
const backupStart = html.indexOf("document.getElementById('backupBtn')");
const restoreStart = html.indexOf("document.getElementById('loadBtn')", backupStart);
const handler = html.slice(backupStart, html.indexOf("document.getElementById('reviewBtn')", restoreStart));

test("Task Index backup contains a versioned wrapper and the complete persisted workspace payload", () => {
  const encode = html.slice(html.indexOf("function encodeState"), html.indexOf("function decodeState"));
  for (const field of ["statuses:state", "badges", "flags", "collapsed", "customizations", "settings", "aiBackendReference", "aiDebugLog", "embeddedAgentSkill", "sessionChangeLog"]) {
    assert.ok(encode.includes(field), `backup payload must preserve ${field}`);
  }
  assert.match(handler, /type:'ViewTube Task Index Backup'/);
  assert.match(handler, /version:CANONICAL_SCHEMA_VERSION/);
  assert.match(handler, /payload:decodeState\(encodeState\(\)\)/);
});

test("Task Index backup validates wrapper metadata, supported schema and status payload before restore", () => {
  assert.match(html, /function validateTaskIndexBackup\s*\(/);
  assert.match(html, /j\.type\s*!==\s*['"]ViewTube Task Index Backup['"]/);
  assert.match(html, /j\.version\s*>\s*CANONICAL_SCHEMA_VERSION/);
  assert.match(html, /payload\.statuses/);
  assert.match(handler, /const payload=validateTaskIndexBackup\(j\)/);
  assert.match(handler, /applyImported\(payload\)/);
});

test("Task Index backup download defers object URL revocation until after the browser consumes the click", () => {
  assert.match(handler, /a\.click\(\);setTimeout\(\(\)=>URL\.revokeObjectURL\(url\),1000\)/);
  assert.doesNotMatch(handler, /a\.click\(\);URL\.revokeObjectURL\(url\)/);
});

test("Task Index restore reports file read failures and allows selecting the same backup again", () => {
  assert.match(handler, /r\.onerror\s*=/);
  assert.match(handler, /input\.value\s*=\s*['"]['"]/);
});
