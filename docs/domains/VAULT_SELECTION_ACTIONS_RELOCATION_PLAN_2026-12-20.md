# Vault Selection Actions — Removal and Contextual Relocation Plan

**Date:** 2026-12-20  
**Status:** UI removal implemented on a feature branch; contextual replacements are planned, not implemented.  
**Domain authority:** `docs/domains/VAULT.md`

## Decision

Remove the global action surface that appears when one or more Vault assets are selected. The large selection-dependent panel mixed navigation, exports, editing destinations, identity utilities, grouping, metadata, compare and bulk operations into one dense control cluster. It is not being replaced by another global toolbar.

Asset selection remains available for selection-dependent workflows that still have a clear owner. This change removes the action panel and its current group/tools launch panels; it does not delete canonical asset records, asset IDs, metadata, tags, groups, project relationships, lineage records, or backend service capabilities.

## UI features removed from the global selection surface

The following entries are removed from the selection-triggered action cluster:

- Send to ViewTube destination launcher and its destination buttons:
  - Thumbnail Studio
  - Community Posts
  - Storyboard Studio
  - VT_E1 Video Editor
- Export Selected Metadata JSON and Export Selected Metadata CSV.
- Open Quick Look.
- Open Filmstrip.
- Open Lineage.
- Copy Asset ID.
- Open Inspector.
- Selected count label as part of the action toolbar.
- Group action and its selection-driven group/project assignment panel.
- Add / Add to Collection quick assignment control.
- Compare.
- Metadata.
- Export selection manifest.
- Send to ViewTube.
- Clear selection action button in that toolbar.

The global selection action bar and the separate selection-driven “Send to ViewTube…” and group-builder panels are removed. Selection state and asset-card selection affordances remain; do not interpret this as permission to remove selection, group membership, project association, compare/history, metadata export, inspector, preview, lineage or handoff services.

## Replacement direction: contextual asset modules

Reintroduce valuable operations as small, explicit actions in the relevant asset module, not as a second global toolbar. Each module should show only actions valid for that asset kind, current state and permissions.

| Capability | Preferred owner / placement | Proposed interaction |
|---|---|---|
| Quick Look / preview | Asset module preview region | Click preview or a compact Preview affordance; preserve keyboard activation. |
| Open Inspector / Metadata | Asset module details area | One Details action opens the canonical Inspector; avoid duplicate metadata editors. |
| Copy Asset ID | Asset module identity/details row | Small copy icon with accessible label and confirmation feedback. |
| Open Filmstrip | Video asset module | Contextual Filmstrip action only for compatible video assets. |
| Open Lineage | Asset module provenance/history section | Show only when lineage exists or can be meaningfully inspected. |
| Compare | Asset module/version history | Compare entry on versioned/compatible assets; multi-asset compare belongs in a dedicated compare workflow, not a toolbar. |
| Metadata JSON / CSV export | Inspector export menu or dedicated Export workflow | Export current asset from Inspector; multi-asset export should use a deliberate export selection/review step. |
| Send to ViewTube | Asset module “Use in…” / handoff section | Show only compatible destinations for that asset kind; require explicit destination and preserve existing handoff service. |
| Group membership | Asset module organization section | Display current groups; add/remove membership through a compact group picker. |
| Project association | Asset module relationships section | Attach/detach canonical Projects without treating projects as folders. |
| Clear selection | Not a persistent asset action | Escape or deselect the active card; avoid a global Clear button. |

## Implementation sequence

1. Keep selection as a card-level interaction, but remove the selection toolbar and the separate selection-driven group/tools panels.
2. Keep one asset module as the canonical contextual action owner for a selected asset. Do not duplicate controls across cards, Inspector and workbenches.
3. Add Preview, Details, Copy ID and compatible Edit actions to the asset module using the Studio Controls system.
4. Add provenance/version actions only where the data exists.
5. Move exports into Inspector or a dedicated export review flow with explicit format and scope.
6. Reintroduce handoffs in an asset-kind-aware “Use in…” area, using the existing Vault tool launcher and capability checks.
7. Reintroduce group and project membership inside the asset’s Organization/Relationships section, preserving current IDs and membership services.
8. Add behavior tests for each contextual action, disabled/incompatible states, permissions, keyboard/touch operation and data integrity before enabling it.

## Studio Controls requirements

- Tags input and every Tags module action use canonical Studio Controls primitives.
- Vault search uses the canonical double-split text input: magnifier on the left, clear (X) action on the right.
- Do not introduce page-local styled buttons or native text fields for these controls.
- Workspace layout settings remain available but move out of the top Toolbox header into the Library toolbar as a compact Studio Button.

## Explicit non-goals / safeguards

- Do not delete canonical Vault assets or asset IDs.
- Do not delete tag, group, project, metadata, lineage, compare, export or handoff service logic solely because the global action entry point is removed.
- Do not restore a new global selected-asset action cluster under another name.
- Do not make Projects behave as folders; group placement and project association remain distinct.
- Do not imply contextual replacements are complete until their individual modules and tests ship.
- Do not remove selection capability itself.

## Acceptance criteria

- No global selection action toolbar appears after selecting an asset.
- No separate selection-driven group builder or “Send to ViewTube…” action panel appears.
- Asset selection still works and does not mutate or delete assets.
- Tags input, Add/Save Tag and Edit/Done use Studio Controls.
- Search is a StudioDoubleSplitTextInput with magnifier-left and clear-right actions.
- Workspace settings are reachable from the Library toolbar; no Workspace button remains above the Vault content.
- This document remains the decision record for contextual reintroduction and is updated as each replacement ships.
