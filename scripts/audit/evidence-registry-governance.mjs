import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const RECORD_FILE = 'src/services/brain/EvidenceRecord.ts'
const COVERAGE_FILE = 'src/services/brain/EvidenceProducerRegistry.ts'
const REGISTRY_DOC = 'docs/brain/EVIDENCE_SOURCES_REGISTRY.md'
const STATUSES = new Set(['live', 'adapter-ready', 'deferred'])

const read = (root, relativePath) => {
  const absolute = path.resolve(root, relativePath)
  if (!absolute.startsWith(path.resolve(root) + path.sep) || !fs.existsSync(absolute)) return null
  return fs.readFileSync(absolute, 'utf8')
}

export const parseEvidenceOwners = (source) => {
  const match = (source || '').match(/const EVIDENCE_OWNERS:[^=]*=\s*\[([\s\S]*?)\]/)
  return match ? [...match[1].matchAll(/"([a-z-]+)"/g)].map((item) => item[1]) : []
}

export const parseCoverage = (source) => {
  const entries = []
  const linePattern = /^\s*"([a-z-]+)":\s*\{\s*status:\s*"([a-z-]+)",\s*registryId:\s*"(EV-\d+)"(.*)\},?\s*$/
  for (const line of (source || '').split('\n')) {
    const match = line.match(linePattern)
    if (!match) continue
    const rest = match[4]
    entries.push({
      owner: match[1],
      status: match[2],
      registryId: match[3],
      producerFile: (rest.match(/producerFile:\s*"([^"]+)"/) || [])[1] || null,
      testFile: (rest.match(/testFile:\s*"([^"]+)"/) || [])[1] || null,
      reason: (rest.match(/reason:\s*"([^"]*)"/) || [])[1] || '',
    })
  }
  return entries
}

export const validateEvidenceRegistry = ({ owners, coverage, registryDoc, rootDir = ROOT }) => {
  const issues = []
  const warnings = []
  const byOwner = new Map()
  const ids = new Set()

  if (!owners.length) issues.push('no EvidenceOwner values were parsed from ' + RECORD_FILE)
  if (!coverage.length) issues.push('no coverage entries were parsed from ' + COVERAGE_FILE)

  for (const entry of coverage) {
    if (byOwner.has(entry.owner)) issues.push('duplicate coverage entry for owner ' + entry.owner)
    byOwner.set(entry.owner, entry)
    if (ids.has(entry.registryId)) issues.push('registry id ' + entry.registryId + ' is used by more than one owner')
    ids.add(entry.registryId)
    if (!STATUSES.has(entry.status)) issues.push(entry.owner + ' has unknown status ' + entry.status)
    if (!owners.includes(entry.owner)) issues.push('coverage declares unknown owner ' + entry.owner)
    if (!entry.reason.trim()) issues.push(entry.owner + ' has no reason')

    if (entry.status === 'live' || entry.status === 'adapter-ready') {
      if (!entry.producerFile || !read(rootDir, entry.producerFile)) {
        issues.push(entry.owner + ' is ' + entry.status + ' but its producer file is missing: ' + (entry.producerFile || '(none)'))
      }
      if (!entry.testFile || !read(rootDir, entry.testFile)) {
        issues.push(entry.owner + ' is ' + entry.status + ' but its producer test is missing: ' + (entry.testFile || '(none)'))
      }
    }

    const row = (registryDoc || '').split('\n').find((line) => line.startsWith('| ' + entry.registryId + ' |'))
    if (!row) issues.push(entry.owner + ': registry row ' + entry.registryId + ' is missing from ' + REGISTRY_DOC)
    else if (!row.includes(entry.owner)) issues.push(entry.registryId + ' row does not mention owner ' + entry.owner)
  }

  for (const owner of owners) {
    if (!byOwner.has(owner)) issues.push('EvidenceOwner ' + owner + ' has no coverage decision')
  }

  const anchors = new Set((registryDoc || '').match(/\bsrc\/[A-Za-z0-9_\-./]+\.(?:ts|tsx)\b/g) || [])
  for (const anchor of anchors) {
    if (!read(rootDir, anchor)) warnings.push('registry anchor does not resolve: ' + anchor)
  }

  return { issues, warnings }
}

export const auditEvidenceRegistry = (rootDir = ROOT) => {
  const owners = parseEvidenceOwners(read(rootDir, RECORD_FILE))
  const coverage = parseCoverage(read(rootDir, COVERAGE_FILE))
  const { issues, warnings } = validateEvidenceRegistry({ owners, coverage, registryDoc: read(rootDir, REGISTRY_DOC) || '', rootDir })
  return {
    issues,
    warnings,
    summary: {
      ownerCount: owners.length,
      live: coverage.filter((entry) => entry.status === 'live').length,
      adapterReady: coverage.filter((entry) => entry.status === 'adapter-ready').length,
      deferred: coverage.filter((entry) => entry.status === 'deferred').length,
    },
  }
}

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : ''
if (invokedPath === fileURLToPath(import.meta.url)) {
  const result = auditEvidenceRegistry(process.cwd())
  process.stdout.write(JSON.stringify(result, null, 2) + '\n')
  if (result.issues.length) process.exitCode = 1
}
