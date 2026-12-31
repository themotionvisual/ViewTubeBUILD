# Beta release: hidden modules plan

**Status:** Draft for review
**Date:** 2026-12-30
**Scope:** Which tools and toolboxes are hidden from the beta release until the next release. Audited pages: Projects, Studio Hub, Analytics, Dashboard, AI Brain hub, Vault.

Rows marked *specified* were named by the owner. Rows marked *suggested* are audit recommendations and need sign-off. Vault rows and the AI Brain chat screen were not read in source (Vault names come from docs/plans/HELP_COPY_LIBRARY_2026-12-18.md).

## Relationship to existing beta mode

`src/config/betaMode.ts` gates unreleased surfaces so that only allowlisted users in non-production environments can reach them (`lifecycle: "beta"`). This plan is the opposite case: a beta release that hides unfinished modules from everyone. Do not reuse `lifecycle: "beta"` for it. Hidden pages stay reachable by direct URL under `isRouteVisible`, so hidden modules need their own gate and a redirect.

## Projects (src/views/ProjectCalendarPage.tsx)

| Item | Action |
|---|---|
| Storyboard Studio section (#storyboard-studio) | Hide (specified) |
| VISUAL STORYBOARD subtoolbox in ProjectStudio | Hide (suggested) |
| Project Builder, Project Board | Keep |

## Studio Hub (src/views/StudioHub.tsx)

| Module | Action |
|---|---|
| Metadata Master | Hide (specified) |
| Video Director and Jobs Drawer | Hide (specified) |
| Pre-Launch Priming | Hide (specified) |
| Concept + Scene Studio | Hide (suggested) |
| Studio Publishing Cockpit | Hide (suggested) |
| Media Analyzer, Hook Generator, Actionable Tactics, Script Architect, End-Screen Architect | Hide (suggested) |
| Video Publisher: ADVANCED METADATA INTELLIGENCE subtoolbox | Hide (suggested) |
| Video Manager, Video Publisher, Thumbnail Studio, Community Posts, Comment Responder | Keep |

Verify Video Publisher works without Metadata Master (its help text hands the package to Video Publisher).

## Analytics (src/features/vt-sync-local/shell/VtSyncLocalAnalyticsPage.tsx)

| Section | Action |
|---|---|
| Intelligence Hub (VtSyncIntelligenceHubGate) | Hide (specified) |
| Data Visuals (VtSyncDataVisualsGate) | Hide (specified) |
| Causal Intelligence boundary card, BrainEvidenceHandoff | Hide (suggested) |
| DATA VISUALS 2, CHANNEL DATA toolboxes | Hide if present (suggested) |
| Creator hero, Sync toolbox, master data table | Keep |

## Dashboard (src/views/dashboard)

- Hide widgets: Video Director, Video Asset Engine, Shorts Multiplier, Daily Oracle, Next Best Action, Anomaly Radar, Opportunity Radar, Audience Requests (suggested).
- Hide preview-tier and internal widgets (Retention Simulator, Video Autopsy, Brain Hub, UI Reference Library, Collab Matchmaker, Burnout Monitor, AI Journal) once their release tiers are confirmed.
- Disable the Widget Visibility option that enables preview-tier widgets.
- Remove daily-oracle from the Focus preset in dashboardPresetModel.ts.
- Filter Quick Actions and saved layouts (storage.ts) against the hidden list.

## AI Brain hub (src/views/BrainUserToolbox.tsx)

| Destination | Action |
|---|---|
| Brain conversation, Knowledge & memory, Personalization, Connected services, Channel insights, Projects | Keep |
| Capability discovery (/brain/toolbox/capabilities) | Hide (suggested) |
| Tools & workflows (/tools) | Hide |
| Research & evidence, Knowledge sources (/research-lab) | Hide (suggested) |

Filter hidden modules out of brainAnswerModuleSelection.ts and BrainCommandCenter.tsx so Brain does not recommend them. Check the prompt library for prompts that name hidden tools.

## Vault (src/views/CreatorVaultOS.tsx)

| Section | Action |
|---|---|
| Asset Library, Import & Tags, Inspector, Asset Health, Workspace Notes | Keep |
| Image Workbench, Video Workbench, Text Editor | Hide (suggested) |
| Compare Assets, Similarity & Usage Review, Activity, Workspace Layout | Hide (suggested) |
| VaultAiMediaActionBar | Hide (suggested) |
| Send-to targets | Remove hidden destinations |

## Implementation

1. Add one registry (for example src/config/betaHiddenModules.ts) holding hidden module IDs, driven by an env flag. Clearing it ships the next release.
2. Gate each module at its render site with a single helper.
3. Remove every other entry point: routes and nav (AppRoutes.tsx, featureRegistry.ts, studioHubCapabilityMap.ts), deep links (#metadata-master, #concept-scene-studio, #script-architect, ?workflow=opportunity-to-story), Quick Switcher, Brain handoffs, dashboard widgets, and help copy (moduleHelpRegistry.ts).
4. Update governance tests (ProjectsShellGovernance.test.ts, SubToolboxDesignGovernance.test.ts).
5. Smoke-test all six pages: no empty frames or broken accordions, and Video Publisher still publishes.
