import test from 'node:test';
import assert from 'node:assert/strict';
import { buildResourceDirectory } from './resource-directory.mjs';

const registry = {
  schemaVersion: 1,
  entries: [
    { id: 'DOC-SUPPORT', path: 'docs/specs/support.md', class: 'SPECIFICATION', status: 'ACTIVE', concern: 'sample-system', owner: 'System Team' },
    { id: 'DOC-AUTH', path: 'docs/domains/sample.md', class: 'DOMAIN_AUTHORITY', status: 'ACTIVE', concern: 'sample-system', owner: 'System Team' },
    { id: 'DOC-OLD', path: 'docs/archive/old.md', class: 'HISTORICAL', status: 'HISTORICAL', concern: 'legacy-system', owner: 'Archive' },
    { id: 'DOC-GEN-RESOURCE-DIRECTORY', path: 'docs/generated/RESOURCE_DIRECTORY.md', class: 'GENERATED', status: 'ACTIVE', concern: 'documentation-resource-directory', owner: 'Documentation Governance', productionDate: '2026-12-11', lastEdited: '2026-12-11', lastAuditedMainSha: null, supersedes: [], relatedAuthorities: ['docs/registry.json'] },
  ],
};

test('buildResourceDirectory groups documents by concern and distinguishes authority from supporting docs', () => {
  const output = buildResourceDirectory(registry);
  assert.match(output, /## sample system/);
  assert.match(output, /Primary authority:\*\* \[DOC-AUTH\]\(/);
  assert.match(output, /Supporting documents/);
  assert.match(output, /\[DOC-SUPPORT\]/);
  assert.match(output, /## legacy system/);
  assert.match(output, /No ACTIVE primary authority is registered/);
  assert.match(output, /Registry ID:\*\* DOC-GEN-RESOURCE-DIRECTORY/);
});

test('buildResourceDirectory is deterministic and sorts concerns and documents', () => {
  const reversed = { ...registry, entries: [...registry.entries].reverse() };
  assert.equal(buildResourceDirectory(registry), buildResourceDirectory(reversed));
  const output = buildResourceDirectory(registry);
  assert.ok(output.indexOf('## legacy system') < output.indexOf('## sample system'));
});

test('buildResourceDirectory rejects multiple ACTIVE primary authorities for one concern', () => {
  const invalid = { ...registry, entries: [...registry.entries, {
    id: 'DOC-AUTH-2', path: 'docs/domains/other.md', class: 'PROGRAM', status: 'ACTIVE', concern: 'sample-system', owner: 'Other Team',
  }] };
  assert.throws(() => buildResourceDirectory(invalid), /multiple ACTIVE primary authorities/i);
});

test('buildResourceDirectory rejects malformed registries and duplicate IDs', () => {
  assert.throws(() => buildResourceDirectory({ schemaVersion: 1, entries: [] }), /at least one entry/i);
  assert.throws(() => buildResourceDirectory({ ...registry, entries: [registry.entries[0], registry.entries[0]] }), /duplicate document id/i);
});
