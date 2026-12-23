# ViewTube Vault

**Production Date:** 2026-09-26  
**Last Edited:** 2026-12-09  
**Class:** REFERENCE  
**Status:** ACTIVE — navigation overview; domain authority is `docs/domains/VAULT.md`  
**Concern:** creator asset and media library  
**Owner:** Vault Domain  
**Registry ID:** DOC-VAULT-OVERVIEW  
**Related Authorities:** docs/domains/VAULT.md; docs/vault/VAULT_ASSET_WORKBENCH_MASTER.md; tasks/viewtube-vault/plan.md

## Purpose

Vault is the creator-facing place to import, organize, find, inspect, manage, edit and prepare the files that become YouTube content.

Its current product direction is to consolidate the asset library, import flow, tags, groups, search, sorting and filters into a focused, easy-to-use experience. Vault is not a second Projects system, Asset Engine, AI platform or video editor.

## Start here

- **[Vault Domain Authority](domains/VAULT.md)** — purpose, scope, ownership, user workflows, Groups/Tags contracts, 60 improvement ideas and simplification rules.
- **[Vault Implementation Plan](../tasks/viewtube-vault/plan.md)** — current execution order, phases, acceptance criteria, risks and deferred work.
- **[Vault / Asset Workbench Technical Reference](vault/VAULT_ASSET_WORKBENCH_MASTER.md)** — detailed technical capability contracts, operation model, lineage, permissions and workbench architecture.
- **[Vault Task Collection](../tasks/viewtube-vault/todo.md)** — existing historical lane ledger; canonical task identity and lifecycle remain governed by Task Authority.

## Existing implementation audits

- [Phases 0–2: canonical source, identity/selection, adaptive host](vault/VAULT_PHASES_0_1_2_IMPLEMENTATION_AUDIT.md)
- [Phases 3–6: inspection, operation receipts, media preflight, compare and governance](vault/VAULT_PHASES_3_4_5_6_IMPLEMENTATION_AUDIT.md)
- [Phases 7–10: cross-system workflow, authenticated operation records, batch operations and release gates](vault/VAULT_PHASES_7_8_9_10_IMPLEMENTATION_AUDIT.md)

These are evidence snapshots. Their claims must be checked against the exact target commit, tests, runtime, storage configuration, authorization and deployed behavior before being treated as current.

## Ownership

Vault owns the creator-facing asset library and supported asset-management workflows. Asset Engine, Projects/ContentBuild, BrainRuntime, Editor, ActionPacket/Handoff, Account and Analytics retain their canonical responsibilities. See the Vault Domain Authority for the complete boundary map.

