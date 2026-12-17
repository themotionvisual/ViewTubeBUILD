const AUTHORITY_CLASSES = new Set([
  'CONSTITUTION',
  'PRODUCT_ARCHITECTURE',
  'PROGRAM',
  'DOMAIN_AUTHORITY',
]);
const REQUIRED_FIELDS = ['id', 'path', 'class', 'status', 'concern', 'owner'];
const humanize = (value) => value.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
const escapeLabel = (value) => String(value).replaceAll('|', '\\|').replaceAll('[', '\\[').replaceAll(']', '\\]');
const linkTarget = (repositoryPath) => {
  const normalized = repositoryPath.replaceAll('\\', '/').replace(/^\/+/, '');
  const relative = normalized.startsWith('docs/') ? '../' + normalized.slice('docs/'.length) : '../../' + normalized;
  return relative.split('/').map(encodeURIComponent).join('/');
};
const documentLink = (entry) => '[' + escapeLabel(entry.id) + '](' + linkTarget(entry.path) + ')';

const validateRegistry = (registry) => {
  if (!registry || typeof registry !== 'object' || Array.isArray(registry) || registry.schemaVersion !== 1) {
    throw new Error('Document registry must be a schemaVersion 1 object.');
  }
  if (!Array.isArray(registry.entries) || registry.entries.length === 0) {
    throw new Error('Document registry must contain at least one entry.');
  }
  const ids = new Set();
  for (const entry of registry.entries) {
    for (const field of REQUIRED_FIELDS) {
      if (typeof entry?.[field] !== 'string' || !entry[field].trim()) {
        throw new Error('Document registry entry requires non-empty ' + field + '.');
      }
    }
    if (ids.has(entry.id)) throw new Error('Duplicate document id: ' + entry.id);
    ids.add(entry.id);
  }
};

export const buildResourceDirectory = (registry) => {
  validateRegistry(registry);
  const generatedEntry = registry.entries.find((entry) => entry.path === 'docs/generated/RESOURCE_DIRECTORY.md');
  if (!generatedEntry) throw new Error('Document registry must register docs/generated/RESOURCE_DIRECTORY.md.');

  const groups = new Map();
  for (const entry of registry.entries) {
    const records = groups.get(entry.concern) || [];
    records.push(entry);
    groups.set(entry.concern, records);
  }
  const concerns = [...groups.keys()].sort((a, b) => a.localeCompare(b));
  const sections = concerns.map((concern) => {
    const records = groups.get(concern).slice().sort((a, b) => a.class.localeCompare(b.class) || a.id.localeCompare(b.id));
    const authorities = records.filter((entry) => entry.status === 'ACTIVE' && AUTHORITY_CLASSES.has(entry.class));
    if (authorities.length > 1) {
      throw new Error('Concern "' + concern + '" has multiple ACTIVE primary authorities: ' + authorities.map((entry) => entry.id).join(', '));
    }
    const authority = authorities[0] || null;
    const supporting = records.filter((entry) => entry !== authority);
    let section = '## ' + humanize(concern) + '\n\n';
    if (authority) {
      section += '**Primary authority:** ' + documentLink(authority) + ' — ' + authority.class + ' · ' + authority.status + ' · Owner: ' + escapeLabel(authority.owner) + '\n\n';
    } else {
      section += '**Primary authority:** No ACTIVE primary authority is registered for this concern.\n\n';
    }
    if (supporting.length) {
      section += '**Supporting documents and provenance:**\n\n';
      for (const entry of supporting) {
        section += '- ' + documentLink(entry) + ' — ' + entry.class + ' · ' + entry.status + ' · Owner: ' + escapeLabel(entry.owner) + '\n';
      }
      section += '\n';
    }
    return section;
  });

  const related = (generatedEntry.relatedAuthorities || []).map((value) => '[' + value + ']').join('; ') || 'None';
  const supersedes = (generatedEntry.supersedes || []).map((value) => '[' + value + ']').join('; ') || 'None';
  const lines = [
    '# Registry-Generated Resource Directory',
    '',
    '> GENERATED from docs/registry.json. Do not hand-edit this file; update the registry and regenerate.',
    '',
    '**Production Date:** ' + generatedEntry.productionDate + '  ',
    '**Last Edited:** ' + generatedEntry.lastEdited + '  ',
    '**Class:** GENERATED  ',
    '**Status:** ' + generatedEntry.status + '  ',
    '**Concern:** ' + generatedEntry.concern + '  ',
    '**Owner:** ' + generatedEntry.owner + '  ',
    '**Registry ID:** ' + generatedEntry.id + '  ',
    '**Last Audited Main SHA:** ' + (generatedEntry.lastAuditedMainSha || 'N/A') + '  ',
    '**Supersedes:** ' + supersedes + '  ',
    '**Related Authorities:** ' + related,
    '',
    '**Registered documents:** ' + registry.entries.length + '  ',
    '**Concerns:** ' + concerns.length + '  ',
    '**Primary authorities:** ' + registry.entries.filter((entry) => entry.status === 'ACTIVE' && AUTHORITY_CLASSES.has(entry.class)).length,
    '',
    '## Categories',
    '',
    ...concerns.map((concern) => {
      const records = groups.get(concern);
      const authority = records.find((entry) => entry.status === 'ACTIVE' && AUTHORITY_CLASSES.has(entry.class));
      const slug = humanize(concern).toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, '-');
      return '- [' + humanize(concern) + '](#' + slug + ') — ' + records.length + ' document(s)' + (authority ? ' · authority: ' + authority.id : ' · no active authority');
    }),
    '',
    ...sections,
  ];
  return lines.join('\n').trimEnd() + '\n';
};
