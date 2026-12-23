# Registry merge note — Phase 0 Brain source map

**This branch does not modify `docs/registry.json`.**

## Landed files

- `docs/brain/BRAIN_FRONTEND_CAPABILITY_SOURCE_MAP.md` — AUDIT (Phase 0 source map)
- `docs/brain/REGISTRY_ENTRY_PHASE0_SOURCE_MAP.json` — entry to insert into the registry on the target branch

## After merge (or in a follow-up commit on this PR)

1. Open the intact `docs/registry.json` on the target branch.
2. Insert the JSON object from `REGISTRY_ENTRY_PHASE0_SOURCE_MAP.json` into `entries` immediately after `DOC-DOMAIN-BRAIN`.
3. Set top-level `lastEdited` to `2026-12-23`.
4. Validate JSON and unique id `DOC-AUDIT-BRAIN-FRONTEND-CAPABILITY-SOURCE-MAP`.
