import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import {
  auditEvidenceRegistry,
  parseCoverage,
  parseEvidenceOwners,
  validateEvidenceRegistry,
} from './evidence-registry-governance.mjs'

const makeRoot = (files) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'evidence-registry-'))
  for (const [relative, content] of Object.entries(files)) {
    const absolute = path.join(root, relative)
    fs.mkdirSync(path.dirname(absolute), { recursive: true })
    fs.writeFileSync(absolute, content)
  }
  return root
}

const coverageLine = (owner, status, id, extra = '') =>
  ' "' + owner + '": { status: "' + status + '", registryId: "' + id + '"' + extra + ', reason: "because" },'

test('parses owners and coverage entries', () => {
  const owners = parseEvidenceOwners('const EVIDENCE_OWNERS: readonly EvidenceOwner[] = [\n "analytics-canon", "project",\n]')
  assert.deepEqual(owners, ['analytics-canon', 'project'])
  const coverage = parseCoverage(coverageLine('project', 'live', 'EV-06', ', producerFile: "a.ts", testFile: "b.ts"'))
  assert.equal(coverage.length, 1)
  assert.equal(coverage[0].producerFile, 'a.ts')
  assert.equal(coverage[0].testFile, 'b.ts')
  assert.equal(coverage[0].reason, 'because')
})

test('flags an owner with no coverage decision', () => {
  const { issues } = validateEvidenceRegistry({ owners: ['project', 'vault'], coverage: parseCoverage(coverageLine('project', 'deferred', 'EV-06')), registryDoc: '| EV-06 | x | project |' })
  assert.ok(issues.some((issue) => issue.includes('vault has no coverage decision')))
})

test('flags live owners whose producer or test file is missing', () => {
  const root = makeRoot({})
  const coverage = parseCoverage(coverageLine('project', 'live', 'EV-06', ', producerFile: "nope.ts", testFile: "nope.test.ts"'))
  const { issues } = validateEvidenceRegistry({ owners: ['project'], coverage, registryDoc: '| EV-06 | x | project |', rootDir: root })
  assert.ok(issues.some((issue) => issue.includes('producer file is missing')))
  assert.ok(issues.some((issue) => issue.includes('producer test is missing')))
})

test('flags duplicate registry ids and rows that name another owner', () => {
  const lines = [coverageLine('project', 'deferred', 'EV-06'), coverageLine('vault', 'deferred', 'EV-06')].join('\n')
  const { issues } = validateEvidenceRegistry({ owners: ['project', 'vault'], coverage: parseCoverage(lines), registryDoc: '| EV-06 | x | project |' })
  assert.ok(issues.some((issue) => issue.includes('used by more than one owner')))
  assert.ok(issues.some((issue) => issue.includes('does not mention owner vault')))
})

test('reports unresolved doc anchors as warnings, not failures', () => {
  const { issues, warnings } = validateEvidenceRegistry({ owners: ['project'], coverage: parseCoverage(coverageLine('project', 'deferred', 'EV-06')), registryDoc: '| EV-06 | x | project | src/missing/file.ts', rootDir: makeRoot({}) })
  assert.deepEqual(issues, [])
  assert.ok(warnings.some((warning) => warning.includes('src/missing/file.ts')))
})

test('the repository evidence registry passes its own audit', () => {
  const result = auditEvidenceRegistry(path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'))
  assert.deepEqual(result.issues, [])
  assert.equal(result.summary.ownerCount, 11)
})
