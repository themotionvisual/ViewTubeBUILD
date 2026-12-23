# User Guide Domain Authority

**Production Date:** 2026-12-18  
**Last Edited:** 2026-12-18  
**Class:** DOMAIN_AUTHORITY  
**Status:** ACTIVE — build plan drafted; Phase 0 not started  
**Concern:** user-guide-content, guide-copy, contextual-help-copy, guide-builder  
**Owner:** Documentation  
**Registry ID:** DOC-DOMAIN-USER-GUIDE  
**Supersedes:** None  
**Related Authorities:** docs/governance/DOCUMENTATION.md; docs/governance/TASK_AUTHORITY.md; docs/governance/VERIFICATION.md; docs/plans/HELP_COPY_LIBRARY_2026-12-18.md; docs/plans/USER_GUIDE_COPY_DECK_2026-12-18.md; docs/plans/VIEWTUBE_USER_GUIDE_CONTEXTUAL_HELP_UPDATE_AND_REDESIGN_PLAN_2026-12-18.md

## Purpose

This is the bounded domain authority for the ViewTube user guide: the written explanation of every page, tool, toolbox, subtoolbox and dashboard widget, the contextual `?` help copy that points into it, and the User Guide Builder toolbox on the Development page where the guide is authored.

User Guide is an independent sibling domain under the ViewTube Sovereign Master System. It inherits the Master System's governance. It does not create a second governance, task, evidence or agent-coordination system.

## Ownership boundary

User Guide owns:

- The guide build plan and the approved copy for each surface.
- The typed guide entry model and the User Guide Builder toolbox.
- Brief descriptions, tutorials, recipes and workflow chain maps, and their verification status.
- Guide voice rules, as recorded in the copy deck.

User Guide does not own:

- The tools, pages and widgets it describes. Each stays with its own domain; the guide reads from them.
- The Toolbox / SubToolbox shell, tokens or controls (Studio Controls).
- Brain behavior, billing, analytics storage or sync state.
- Task lifecycle or status. Those remain with Task Authority and the Task Index.

## Canonical documents

| Concern | Source |
| --- | --- |
| Build plan and Studio / Projects copy | `docs/domains/user-guide/USER_GUIDE_BUILD_PLAN.md` (`DOC-PLAN-USER-GUIDE-BUILD`) |
| Voice, vocabulary, depths, lifecycle labels | `docs/plans/USER_GUIDE_COPY_DECK_2026-12-18.md` |
| Toolbox, subtoolbox and widget `?` copy | `docs/plans/HELP_COPY_LIBRARY_2026-12-18.md` |
| Redesign and contextual help plan | `docs/plans/VIEWTUBE_USER_GUIDE_CONTEXTUAL_HELP_UPDATE_AND_REDESIGN_PLAN_2026-12-18.md` |
| Existing guide registries | `src/content/guide-v2/` |
| Authoring host | `src/views/DevelopmentPage.tsx` |

The copy deck and help library stay as the review sources for their copy. The build plan references them and does not duplicate their text, except where an entry is copied into a guide entry so both read from one source.

## Authoring invariants

1. One typed entry per surface. The `?` panel, guide and search read the same entry.
2. Every tutorial step states the action and what the reader should see.
3. Every entry records its status: Not started, Brief written, Tutorial drafted, Verified against source, Approved. Verified means checked against the component source on a named date.
4. Beginner copy follows the copy deck: no forbidden terms, 25 words or fewer for Quick copy, 140 characters or fewer for help summaries, and a next action at the end of every brief.
5. Do not describe controls that are not shown in the interface.
6. Internal reference labs get no creator-facing copy.

## Current scope and status

| Area | Status |
| --- | --- |
| Studio page (15 tools) | Briefs written. Tutorials verified for Hook Generator and Script Architect (partial). 13 tutorials pending. |
| Projects page (3 modules) | Project Builder tutorial verified for page-level controls, Project Identity, Video Package and Asset Engine. Project Board and Storyboard Studio drafted. |
| Dashboard (69 widgets) | Help copy exists. Guide entries not started. |
| All other pages | Not started. |
| User Guide Builder toolbox | Not started. Phase 0 spike pending. |

## Completion gates

- [ ] Phase 0 manifest lists every page, widget, toolbox and user-facing subtoolbox.
- [ ] User Guide Builder toolbox mounted on the Development page.
- [ ] Coverage test fails on any missing or mismatched entry.
- [ ] Studio and Projects entries reach Verified against source.
- [ ] Dashboard, then all remaining pages reach Verified.
- [ ] Approved entries feed `/user-guide` and the `?` panels from one source.
- [ ] `docs/registry.json` entries added for this domain and the build plan.
- [ ] Task Index and Task Authority records reconciled through their authorized process.

## Master System relationship

This domain is a sibling of every other registered domain and inherits shared governance from the Master Sovereign System. Record domain-to-domain dependencies only where they exist. Known dependency: the Ask the guide phase relies on the AI Platform & Monetization and Brain domains.
