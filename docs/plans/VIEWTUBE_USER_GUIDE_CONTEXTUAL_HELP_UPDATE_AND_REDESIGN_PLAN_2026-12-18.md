# ViewTube User Guide & Contextual Help — Consolidated Update, Copy and Redesign Plan

**Production Date:** 2026-12-18
**Status:** ACTIVE PLAN
**Class:** IMPLEMENTATION PLAN
**Concern:** user-guide-and-contextual-help-update-redesign
**Owner:** Documentation + Studio UI
**Audited branch:** `fix/studio-controls-regression-recovery-2026-10-31` @ `be093c3bf9ab74899335f35d0c3efd0710710dae`
**Copy deck:** `docs/plans/USER_GUIDE_COPY_DECK_2026-12-18.md`
**Related authorities:**
- `docs/user-guide-v2/VIEWTUBE_USER_GUIDE_V2_MASTER_RESOURCE.md` — guide information architecture and registry rules
- `docs/architecture/PRODUCT_ARCHITECTURE.md#user-guide-opportunities` — canonical guide opportunity catalog
- `docs/ui/STUDIO_DESIGN_SYSTEM_REFERENCE_MAP.md` — page redesign workflow and design-system ownership boundaries
- `docs/ui/STUDIO_CONTROLS_AUTHORING_GUIDE.md` — primitive authoring procedure
- `docs/VIEWTUBE_UNFINISHED_WORK_MASTER_RESOURCE_2026-09-11.md` §46 — original task statement
- `docs/plans/VIEWTUBE_BETA_LAUNCH_PLAN.md` — help as a beta acceptance surface

---

## 1. Objective

Consolidate every existing plan that touches the User Guide, its page front end, and contextual `?` help into one governed execution plan, then deliver four linked outcomes:

1. **Content truth** — one guide content system derived from canonical registries, with the legacy guide retired as a UI source.
2. **Correct copy** — a complete, reviewed copy deck using one voice, one vocabulary, and one article template.
3. **Working contextual help** — a real `?` help system (button, popover, panel, deep links) built on guide registry IDs, not dead imports.
4. **Correct front-end design** — the User Guide page rebuilt from Studio Controls primitives, modules and compositions, with no hand-rolled control chrome.

The guide may teach, route and explain. It must not become a parallel product, analytics or lifecycle authority.

## 2. Every existing plan found, and what this plan does with it

This is the consolidation inventory. Each row is an existing document that either plans, governs or constrains this work.

| Existing document | Status | What it contributes | Disposition in this plan |
| --- | --- | --- | --- |
| `docs/VIEWTUBE_UNFINISHED_WORK_MASTER_RESOURCE_2026-09-11.md` §46 "Rebuild the User Guide around production pages with contextual help" | Active backlog item | The original scope: organize by page, collapse page sections, finish current-route/tool copy, centralize `?` help content and reusable help panels, add first-use/replayable guidance | Absorbed as the plan's primary scope. Workstreams W1–W5 map directly to its five clauses |
| Same doc §47 (Resource Library cross-links from tool help) | Active backlog item | Tool help should deep-link into canonical resources | Absorbed into W5 cross-surface integration, limited to links (no new library authority) |
| Same doc §49 (help/support surfaces) | Active backlog item | Error explainers, feedback, About/Access, support paths | Only the help-surface overlap is in scope; diagnostics/feedback stay with their owners |
| Same doc, "User Guide / contextual help" system guide | Reference | States the target model: page-organized docs, feature registries, concise `?` panels, deeper Resource Library links | Adopted as the target architecture statement |
| `docs/user-guide-v2/VIEWTUBE_USER_GUIDE_V2_MASTER_RESOURCE.md` | Canonical living authority | Registry-projection rule, canonical sources, lifecycle vocabulary, route coverage, governance expectations, IDEA-GUIDE-001…010 opportunity intake | Governing authority. This plan implements its rules; it does not replace them. Opportunity ideas are explicitly deferred (see §4, D8) |
| `docs/architecture/PRODUCT_ARCHITECTURE.md#user-guide-opportunities` | Canonical opportunity catalog | Canonical IDs and descriptions for IDEA-GUIDE-001…010 | Referenced, not duplicated. Contextual Help Mode (IDEA-GUIDE-002) is the only idea promoted into this plan |
| `docs/user-guide-v2/PHASE_1_2_AUDIT_AND_TRUTH_REGISTRY.md` | Historical evidence | Original discovery: routes, lifecycle, dataset/tool truth, why the legacy guide was obsolete | Kept as history. No new decisions derive from it beyond what the master resource already absorbed |
| `docs/plans/VIEWTUBE_STUDIO_HUB_FRONTEND_COMPONENT_LAYOUT_IMPLEMENTATION_PLAN_2026-10-10.md` | Active plan (Studio Hub) | Defines "contextual help / Learn More" in tool headers and contextual inline help inside SubToolbox sections; establishes layout rules (no duplicate titles, one primary action, stack before clipping) | Supplies the cross-surface placement contract for `?` entry points in W3/W5. The guide page adopts the same header/body discipline |
| `docs/plans/VIEWTUBE_BETA_LAUNCH_PLAN.md` | Active plan (beta) | Help/feedback/privacy is a beta acceptance surface; APP-11 requires users to understand state, privacy and support | Supplies release gating. W6 includes beta acceptance evidence |
| `tasks/documentation-backlog-integration/plan.md` + `todo.md` | Active plan (docs governance) | Requires reconciling Auth/Deployment/User Guide/Resource Library authorities; one authority per bounded concern | Satisfied by §4 D1 and by registering this plan's outputs. No authority duplication introduced |
| `.github/workflows/user-guide-v2-screenshots.yml` | Active verification contract | Captures desktop/mobile guide screenshots and section crops on PRs touching guide files; runs `guideRegistry.test.ts` | Extended in W6 with new states and sections; remains the visual regression gate |
| `src/content/userGuideContent.ts` (protocol v2.4) | Legacy content, still exported | Rich per-tool how-to, troubleshooting and QA copy for 13 sections | Treated as a **copy donor**, not a UI source. Harvest useful troubleshooting prose into the new article registry, then retire it from product surfaces |
| `docs/DOCUMENTATION_GOVERNANCE.md` / `docs/governance/DOCUMENTATION.md` | Canonical governance | Metadata, lifecycle and supersession rules for docs | This plan follows them; outputs are registered as active-plan/reference as appropriate |
| `docs/ui/STUDIO_DESIGN_SYSTEM_REFERENCE_MAP.md` | Maintained navigation authority | Page redesign workflow, ownership boundaries (page CSS = layout only), primitive-change workflow | Governs W4. The redesign follows its six-step page workflow exactly |
| `docs/ui/STUDIO_CONTROLS_AUTHORING_GUIDE.md` | Active specification | Find-before-build, canonical files, size contracts (44/28), palette rules, governance tests | Governs any new help primitive in W3/W4 |

**No other guide-specific plan exists in the repository.** Searches across `docs/`, `tasks/`, `ideas/` and root plan files found no additional user-guide redesign, "?"-button or guide-copy plan beyond the rows above. The root `tasks/plan.md`/`todo.md` describe an unrelated Settings redesign and are out of scope.

## 3. Current-state findings (evidence)

These findings justify the work and are the baseline the plan must move.

### 3.1 The contextual `?` help system is unfinished

Copy inventory: 190 distinct Toolbox and SubToolbox sections exist in `src`; only 45 carry help text, and 14 of the platforms' toolbox-level surfaces are internal engineering labs. The consolidated review source is `docs/plans/HELP_COPY_LIBRARY_2026-12-18.md`.

- `src/app/AppShell.tsx` imports `CircleHelp` and `contextHelpForRoute` but never renders either. The shell-level help affordance was planned and partially wired, then abandoned.
- `contextHelpForRoute` is imported by `AppShell.tsx` but never called, so the route-level help lookup is effectively dead code.
- `CONTEXT_HELP` covers 6 entries, while `GUIDE_FEATURES` documents 28 features. Coverage is roughly 21%.
- There is no help popover, help panel, or per-control help entry model. Help is a route summary string only.
- Help copy stops at one sentence ("Understand the home dashboard and where to go next.") with no next action, no deep link contract, and no way to reach the relevant guide section.

### 3.2 The guide page front end bypasses the design system

`src/views/UserGuide.tsx` and the guide components hand-roll nearly every control with Tailwind utilities: `border-[4px] border-black`, `shadow-[6px_6px_0_0_#000]`, custom buttons, custom cards, custom stat tiles, custom sticky nav, custom article panels. This conflicts with the design-system rule that page code composes approved primitives and owns layout only, not primitive anatomy, color, stroke, typography or interaction.

Consequences:
- guide controls do not inherit Studio sizes (44px standard / 28px compact), focus treatment, motion or palette pairs;
- the page cannot pass Studio visual certification;
- every guide control is a second implementation that drifts independently.

### 3.3 Search and navigation deep links are partly broken

- Search results for guide pages build `href: "#guide-${page.id}"`. Only pages with an article render `id="guide-${page.id}"`. Reference pages (`widgets`, `metrics`, `datasets`) render `#widgets`, `#metrics`, `#datasets` instead, so those results navigate nowhere.
- The domain filter applies to the product map and search results only. It does not filter deep guides, the explorer sections or the page list, so the control's promise is inconsistent.
- The search field displays a `GUIDE` keyboard hint, but no keyboard shortcut exists.

### 3.4 Copy defects are visible on the page

- Two sections are both numbered "09" ("09 · Workflows" and "09 · Connection").
- Section headings and eyebrows use internal framing ("VT-SYNC is the data spine", "Find the broken layer") rather than creator outcomes.
- Lifecycle badges print raw registry values (`experimental`, `legacy`, `planned`) with no humanized label or explanation.
- The hero promises "Learn ViewTube by doing" but the page is read-only; nothing is interactive or replayable.

### 3.5 Content coverage is uneven

- 12 guide pages are registered; 9 have articles.
- `widgets`, `metrics` and `datasets` pages declare guide depths but have no article bodies; they rely entirely on explorer components.
- Only 5 of 9 articles include technical depth, and `metrics`/`datasets` pages declare a technical depth they cannot serve.
- The legacy guide (v2.4) contains troubleshooting and QA copy that the new registry does not carry, so retirement would lose real content unless it is harvested.
- The legacy guide is still imported by `SettingsHelpSection.tsx` for version strings only, so its module cannot simply be deleted.

### 3.6 No help or copy verification exists

`guideRegistry.test.ts` verifies IDs, route coverage, dataset/visual/metric integrity and widget teaching. Nothing verifies:
- help-entry coverage or link validity;
- copy length, voice or forbidden terms;
- anchor integrity for search/deep links;
- absence of hand-rolled control chrome in the guide;
- rendered help states.

## 4. Decisions

**D1 — Guide V2 registries are the only guide content truth.** `src/content/guide-v2/**` governs. `src/content/userGuideContent.ts` becomes a donor: harvest troubleshooting/QA prose, move version metadata into a small guide metadata export, then remove it from product surfaces. No second guide inventory.

**D2 — One unified help model keyed by canonical IDs.** Replace the ad-hoc `ContextHelpEntry` shape with a help registry whose entries carry: `id`, `surface` (`route` | `control` | `widget` | `metric` | `workflow`), `targetId`, `title`, `summary`, `body` (optional), `guidePageId`, `guideAnchor`, `resourceLinks`, `status`. Route entries are projections, not hand-copied route lists.

**D3 — One canonical `?` affordance.** Build a single `GuideHelpButton` (`StudioCircleIconButton` trigger + `StudioPopover`) and one `GuideHelpPanel`. No page-local help buttons. The shell mounts the route-level affordance; tool headers and field labels mount the control-level affordance.

**D4 — One copy voice and vocabulary.** Plain, second person, outcome-first, present tense, no internal system names in beginner copy. Lifecycle values are humanized in the UI. Full rules and approved strings live in the copy deck.

**D5 — The guide page composes Studio Controls.** Page CSS is limited to layout and responsive arrangement. No page-level redefinition of color, stroke, radius, typography, motion or focus. If a needed capability is missing, follow the primitive-change workflow rather than building a lookalike.

**D6 — No new design system.** Any new help composition extends `src/studio-ui/**` and is exported from `src/studio-ui/index.ts` with catalog specimens and governance tests, per the authoring guide.

**D7 — Registry-derived data is never hand-copied.** Datasets, tools, widgets, metrics and visuals stay derived. Copy may add teaching text keyed by canonical ID only.

**D8 — Opportunity ideas stay deferred.** IDEA-GUIDE-001/003–010 are not in this plan's scope. Only IDEA-GUIDE-002 (Contextual Help Mode) is promoted, and only at the button/popover/panel level. Academy, Brain Q&A, tours and System Doctor remain future intake.

**D9 — Guide page is reachable and identifiable.** The route stays `/user-guide`; the page gains a stable page header with a single primary action and no duplicate nested titles, matching the Studio Hub layout discipline.

## 5. Workstreams

Sequencing: W0 → W1 → (W2 ∥ W3) → W4 → W5 → W6. W2 and W3 may run in parallel because copy keys are registry IDs. W4 depends on W3 because the help affordance is part of the page composition.

### W0 — Baseline, governance and safety net

| # | Task | Files | Acceptance |
| --- | --- | --- | --- |
| W0.1 | Record baseline: current page screenshot set, registry counts, test results | `.github/workflows/user-guide-v2-screenshots.yml` artifacts | Baseline stored; counts match §3 (28 features, 12 pages, 9 articles, 6 help entries) |
| W0.2 | Register this plan and the copy deck in documentation metadata | `docs/registry.json`, `docs/DOCUMENTATION_REGISTRY.md` | Both docs registered as active-plan / reference with correct relationships |
| W0.3 | Freeze legacy guide edits; add a donor note at the top of `userGuideContent.ts` pointing to this plan | `src/content/userGuideContent.ts` | No new copy lands in the legacy array after freeze |
| W0.4 | Add failing governance tests for the gaps in §3 (anchor integrity, help coverage, copy rules, no hand-rolled chrome) as `it.todo` or skipped specs committed with the plan | `src/content/guide-v2/*.test.ts` | Tests exist and are intentionally pending until their workstream lands |

### W1 — Content architecture and registry completion

| # | Task | Files | Acceptance |
| --- | --- | --- | --- |
| W1.1 | Extend `GuidePageDefinition` with `summary`, `outcome`, `primaryAction`, `helpId` so pages carry their own intro copy and help link | `src/content/guide-v2/guidePageRegistry.ts` | Every page has non-empty summary and helpId; uniqueness test passes |
| W1.2 | Give `widgets`, `metrics`, `datasets` real article entries, including the technical depth their page definitions already promise | `src/content/guide-v2/articleRegistry.ts` | 12/12 pages have articles; every declared depth has content |
| W1.3 | Harvest legacy v2.4 troubleshooting, steps and QA checks into article blocks keyed by page/feature ID; record a harvest map | `articleRegistry.ts`, `docs/user-guide-v2/LEGACY_GUIDE_HARVEST_MAP.md` | No unique legacy troubleshooting topic is lost; harvest map lists source section → destination |
| W1.4 | Add technical-depth blocks for pages that declare technical depth but lack it (`metrics`, `datasets`, and any others found) | `articleRegistry.ts` | Declared depths == rendered depths for all 12 pages |
| W1.5 | Retire the legacy content module from product surfaces: move `GUIDE_PROTOCOL_VERSION` / `GUIDE_LAST_UPDATED` into a small `guideMetadata.ts`, update `SettingsHelpSection`, then delete or quarantine the legacy array | `src/content/guideMetadata.ts`, `src/views/settings/SettingsHelpSection.tsx`, `src/content/userGuideContent.ts` | `userGuideContent` has no product imports; settings still shows version/date |
| W1.6 | Extend `guideRegistry.test.ts`: every page has summary/helpId/article; every article depth matches page depth; help targets resolve | `guideRegistry.test.ts` | Tests fail before W1 content lands, pass after |

### W2 — Copy rewrite

| # | Task | Files | Acceptance |
| --- | --- | --- | --- |
| W2.1 | Lock voice, vocabulary, sentence limits and lifecycle labels from the copy deck | `docs/plans/USER_GUIDE_COPY_DECK_2026-12-18.md` | Copy deck approved; no unresolved `TBD` strings |
| W2.2 | Apply shell copy: title, subtitle, search placeholder/empty state, stat labels, nav labels, section eyebrows/titles, quick-start cards, article panel labels | `src/views/UserGuide.tsx`, guide components | Page renders deck strings verbatim; duplicate section numbering gone |
| W2.3 | Apply page intro copy for all 12 pages | `guidePageRegistry.ts` | Every page summary matches deck; no internal jargon in beginner fields |
| W2.4 | Rewrite the two gold-standard articles in the deck (Start Here, Analytics) into the registry, then use them as the template for the remaining pages | `articleRegistry.ts` | Both match deck; template documented |
| W2.5 | Review and finalize the consolidated `?` help library: all 27 user-facing Toolbox panels, all 69 widget panels and the 24 SubToolbox panels that already carry copy | `docs/plans/HELP_COPY_LIBRARY_2026-12-18.md` | Every entry ≤ 140 characters for summary, has a next action, links to a real guide anchor |
| W2.5a | Write help copy for the 118 user-facing SubToolbox sections that render a header with no help text, working one source surface at a time | `docs/plans/HELP_COPY_LIBRARY_2026-12-18.md` section 4.3, then `helpRegistry.ts` (after W3.1) | Every listed section has a scope sentence and a next action; section 4.3 backlog reaches zero |
| W2.5b | Apply the approved help library to the `helpTitle`, `helpText` and `helpGuide` props, then migrate those props to the typed help registry | Toolbox and SubToolbox call sites, `helpRegistry.ts` (after W3.1) | Rendered copy matches the library; no duplicate copy in props and registry |
| W2.6 | Add copy lint test: forbidden terms (`VT-SYNC` outside technical blocks, `simply`, `just`, `obviously`, exclamation marks), max lengths, required fields | `src/content/guide-v2/guideCopy.test.ts` | Test passes; violations enumerated in failure output |

### W3 — Contextual help system

| # | Task | Files | Acceptance |
| --- | --- | --- | --- |
| W3.1 | Replace `contextHelpRegistry.ts` with `helpRegistry.ts` implementing D2's entry model; derive route entries from `PAGE_REGISTRY` + `GUIDE_FEATURES` instead of hand-copying | `src/content/guide-v2/helpRegistry.ts`, `index.ts` | Route help coverage ≥ every production navigation route with a guide feature; uniqueness and resolution tests pass |
| W3.2 | Build `GuideHelpButton` on canonical Studio primitives (`StudioCircleIconButton` + `StudioPopover`), with accessible name, keyboard support, Escape/focus return, reduced-motion respect | `src/components/guide/GuideHelpButton.tsx` | Keyboard and screen-reader behavior verified; renders only production primitives |
| W3.3 | Build `GuideHelpPanel` for the expanded state: title, summary, 2–4 short body lines, "Open the full guide" deep link, optional resource links | `src/components/guide/GuideHelpPanel.tsx` | Panel renders any help entry by ID; deep link resolves to an existing anchor |
| W3.4 | Mount the route-level `?` affordance in the shell using `contextHelpForRoute`-equivalent lookup; remove dead imports or use them | `src/app/AppShell.tsx` | On every documented route, `?` opens the correct entry; no dead imports remain |
| W3.5 | Add control-level help slots: tool header (Studio Hub discipline) and field-label help for high-confusion controls (sync windows, metric scope, lifecycle badges) | `src/components/guide/*`, consuming tool headers | At least the agreed pilot surfaces mount control help; no duplicate help buttons |
| W3.6 | Add deep-link contract: `?help=<id>` opens the panel; help links use guide page slug + anchor, both validated | `GuideHelpButton.tsx`, router/search handling | Deep link opens correct panel and anchor; invalid IDs fall back safely |
| W3.7 | Add help telemetry hooks (open, expand, deep-link click) with no PII | `GuideHelpButton.tsx` | Events fire once per action in tests |

### W4 — Guide page front-end redesign on Studio Controls

Follow the page redesign workflow in `STUDIO_DESIGN_SYSTEM_REFERENCE_MAP.md`.

| # | Task | Files | Acceptance |
| --- | --- | --- | --- |
| W4.1 | Map every current guide control to a public Studio export using Appendix B; record gaps and resolve per primitive-change workflow | `docs/user-guide-v2/GUIDE_STUDIO_COMPONENT_MAP.md` | Every control has either a mapped primitive or an approved, registered exception; zero unmapped controls |
| W4.2 | Rebuild the page shell: page header, stats, search, domain filter, sticky section nav using Studio primitives and layout only | `src/views/UserGuide.tsx` | No `border-[`/`shadow-[`/custom control chrome remains in guide page files |
| W4.3 | Rebuild section modules: quick starts, product map, explorers wrappers, deep guides, analytics, metrics, workflow, connection, help using Studio modules/compositions | `src/views/UserGuide.tsx`, `src/components/guide/**` | Modules use `StudioPanelModule`/`StudioSplitAccordion`/`StudioTopSplitModule` etc. per Appendix B |
| W4.4 | Rebuild article panel on Studio disclosure primitives (`StudioCollapsingSplitModule` or `StudioSplitAccordion`) with Quick/Learn/Technical as segmented control | `src/components/guide/GuideArticlePanel.tsx` | No hand-rolled chevron buttons; depth state announced to assistive tech |
| W4.5 | Fix navigation and deep links: one anchor per page (`guide-<pageId>`), search results resolve, domain filter applies consistently or is relabeled | `UserGuide.tsx` | Anchor integrity test passes; filter behavior matches its label |
| W4.6 | Responsive and state pass: 390px, 768px, 1440px; loading/empty/error; long titles; reduced motion; focus visibility | guide components | Screenshot review shows no clipping, overlap or contrast failures; mobile stacks before shrinking |
| W4.7 | Add design governance test: guide files may not import raw control chrome patterns or re-declare primitive colors/strokes | `src/components/guide/guideDesignGovernance.test.ts` | Test fails on hand-rolled control markup and passes on the rebuild |

### W5 — Cross-surface integration

| # | Task | Files | Acceptance |
| --- | --- | --- | --- |
| W5.1 | Add "Learn more" / `?` entry points to page headers using the same `GuideHelpButton` | page header component(s) | Every production page with a guide feature shows a help entry; no layout shift |
| W5.2 | Link tool help into Resource Library entries where a canonical resource exists | `helpRegistry.ts` resource links | Links resolve; no new library content invented |
| W5.3 | Align `SettingsHelpSection` with the new help model (version, full guide link, legal) | `src/views/settings/SettingsHelpSection.tsx` | Uses `guideMetadata`; links to `/user-guide`; no legacy imports |
| W5.4 | First-use handoff: onboarding's final step deep-links into the relevant guide page | onboarding host | New users can reach the guide from onboarding in one action |

### W6 — Verification and release

| # | Task | Files | Acceptance |
| --- | --- | --- | --- |
| W6.1 | Extend screenshot workflow: guide page desktop/mobile, help closed/open/expanded, article depths, 390/768/1440 | `.github/workflows/user-guide-v2-screenshots.yml` | Artifacts cover all states; PR fails on render errors |
| W6.2 | Add accessibility verification: keyboard traversal, focus return, names/roles, contrast, reduced motion | tests + manual checklist | No critical a11y findings |
| W6.3 | Content QA: every registry ID has copy; every help link resolves; no orphan or duplicate pages | automated tests | Zero orphans; zero broken links |
| W6.4 | Beta acceptance evidence for APP-11 help surface | beta evidence doc | Evidence attached to beta plan |
| W6.5 | Publish a short guide changelog entry (Release & Change Center projection if present; otherwise changelog note) | changelog | Entry references this plan |

## 6. Front-end design specification

### 6.1 Page structure

```text
UserGuidePage
├─ GuidePageHeader (Studio module)
│  ├─ eyebrow: Guide
│  ├─ title + one-line outcome
│  ├─ GuideHelpButton (page-level)
│  └─ GuideStats (Studio metrics layout, 4 items)
├─ GuideSearch (StudioSplitLeftTextInput or StudioTextInput + StudioSquareIconButton)
│  └─ results list (StudioPanelModule items or SubToolboxStack rows)
├─ GuideDomainFilter (StudioSegmentedControls / StudioSquareIconButtonGroup)
├─ GuideSectionNav (StudioSplitAccordion, sizeVariant="compact", sticky)
├─ GuideSection × n
│  ├─ section eyebrow/title (one shared SectionHeading composition)
│  └─ content module:
│     ├─ quick starts → StudioComponentGrid (2×2) of StudioTopSplitModule cards
│     ├─ product map → StudioComponentGrid of StudioTopSplitModule, lifecycle as StudioSpectrumTag
│     ├─ explorers → existing explorer content inside StudioPanelModule / StudioSplitAccordion
│     ├─ deep guides → StudioCollapsingSplitModule per article
│     └─ help → StudioSplitLeftButton links into help registry
└─ GuideFooter (GuideHelpButton + full-guide actions)
```

### 6.2 Control mapping summary

Full mapping with per-control detail is Appendix B and must be materialized as `docs/user-guide-v2/GUIDE_STUDIO_COMPONENT_MAP.md` in W4.1.

| Guide element today | Studio Controls replacement |
| --- | --- |
| Hand-rolled sticky section nav buttons | `StudioSplitAccordion` (compact) or `StudioSegmentedControls` |
| Search input with custom border | `StudioSplitLeftTextInput` or `StudioTextInput` + `StudioSquareIconButton` |
| Stat tiles | `SubToolboxMetrics` layout with Studio metric/text primitives |
| Quick-start cards | `StudioComponentGrid` + `StudioTopSplitModule` |
| Product map cards | `StudioTopSplitModule` with `StudioSpectrumTag` lifecycle badge |
| Lifecycle pill | `StudioSpectrumTag` with humanized label |
| Article open/collapse button | `StudioCollapsingSplitModule` or `StudioSplitAccordion` |
| Quick/Learn/Technical tabs | `StudioSegmentedControls` |
| Section headings | Shared composition built from Studio text/heading primitives; no raw `h2` styling |
| Help popover | `GuideHelpButton` = `StudioCircleIconButton` + `StudioPopover` |
| Callout blocks | `StudioPanelModule` or a registered Studio notice composition |

### 6.3 Design constraints

- Standard size 44px, compact 28px; strokes 3px / 2px per the authoring guide. Do not introduce other sizes.
- Colors come from Studio palette tokens and pair variables. No black widget text, strokes or borders.
- Page CSS owns layout, spacing, responsive arrangement and grid placement only.
- No inline visual overrides on Studio primitives.
- Motion respects reduced-motion; focus is always visible; touch targets meet 44px on mobile.
- Sticky navigation must not cover anchor targets; every anchor uses a shared scroll-margin token.
- One primary action per module; supporting actions visually secondary.

### 6.4 Required states

For every guide module: default, hover, focus-visible, active/selected, disabled (where applicable), loading skeleton, empty, error, long-content, and 390px mobile. The help system adds: closed, open popover, expanded panel, deep-linked, and missing-entry fallback.

## 7. Copy specification

The full approved copy is in `docs/plans/USER_GUIDE_COPY_DECK_2026-12-18.md`. Rules that govern it:

1. Second person, present tense, active voice. Address the creator as "you".
2. Lead with the outcome, then the mechanism: "See which videos earn attention" before "Analytics reads synced datasets".
3. Beginner copy never uses internal system names (`VT-SYNC`, `analytics-canon`, `PAGE_REGISTRY`, `Simple Auth V1`). Those belong in technical depth.
4. One idea per sentence. Quick copy ≤ 25 words. Help summary ≤ 140 characters. Section intros ≤ 2 sentences.
5. Name surfaces exactly as the navigation names them. No synonyms for the same product object.
6. Lifecycle labels are human: Live, Beta, Preview, Planned, Retired. Never print raw registry values.
7. No exclamation marks, no "simply/just/obviously", no blame, no hype adjectives.
8. Every page follows the same article shape: Quick (what + why), Learn (when to use, first steps, what good looks like, common mistakes), Technical (where truth lives, limits, owning authority).
9. Every help entry ends in a next action: a deep link, a step, or a route.
10. Copy is keyed by canonical registry ID. No copy may introduce a product object that the registries do not contain.

## 8. Test and verification plan

| Layer | Test | Owner workstream |
| --- | --- | --- |
| Registry | IDs unique; production routes covered; page features resolve; article depth matches page depth | W1 |
| Content | Every page has summary/helpId/article; every help entry resolves to page + anchor | W1, W3 |
| Copy | Forbidden terms, max lengths, required fields, no raw lifecycle values | W2 |
| Links | Every search href, help deep link and resource link resolves to an existing anchor/route | W3, W4 |
| Design | Guide files contain no hand-rolled control chrome or primitive re-declarations | W4 |
| Visual | Playwright screenshots at 390/768/1440 for closed/open/expanded help and all depths | W6 |
| Accessibility | Keyboard, focus return, names/roles, contrast, reduced motion | W6 |
| Build | Typecheck + production build | W6 |

## 9. Sequencing and PR slicing

1. **PR 1 — W0 + W1:** governance, registry completion, legacy harvest, metadata. No visual change yet.
2. **PR 2 — W2:** copy deck application and copy lint. Page still old design.
3. **PR 3 — W3:** help registry, `GuideHelpButton`, `GuideHelpPanel`, shell mount. Help works on the old page.
4. **PR 4 — W4:** Studio Controls redesign of the guide page and article panel.
5. **PR 5 — W5:** cross-surface entry points and settings/onboarding links.
6. **PR 6 — W6:** verification, screenshots, beta evidence, changelog.

Each PR must keep `guideRegistry.test.ts` green and include the screenshot workflow result when guide files change.

## 10. Risks and mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Studio primitives lack a needed guide pattern (e.g., help popover) | Redesign stalls or page forks the design system | W4.1 gap register; add composition in `src/studio-ui/**` per authoring guide, never in page CSS |
| Legacy content retirement loses troubleshooting knowledge | Users lose real answers | W1.3 harvest map with explicit no-loss check before deletion |
| Copy rewrite scope expands to all product microcopy | Plan never closes | Copy scope limited to guide shell, page intros, articles, help strings |
| Help system becomes a second documentation store | Authority drift | D2: entries are projections keyed to registries; body text capped at 4 short lines; full detail lives in guide articles |
| Two content systems persist during migration | Conflicting copy ships | W0.3 freeze + W1.5 retirement in the same sequence |
| Screenshot workflow is brittle (it already hides diagnostic overlays) | False failures | Treat as evidence, not sole gate; add explicit state selectors in W6.1 |

## 11. Definition of done

- One guide content system; legacy array has no product imports.
- 12/12 pages have summary, help entry, article and every declared depth.
- Every production navigation route has help coverage; every help link resolves.
- `?` help works from the shell, page headers and pilot controls, with keyboard and deep-link support.
- The guide page contains zero hand-rolled control chrome and passes the design governance test.
- All copy matches the approved deck and passes copy lint.
- Desktop, tablet and mobile renders pass visual review with no clipping, overlap or contrast failures.
- Accessibility checks pass.
- Beta help acceptance evidence recorded.
- This plan's status updated to COMPLETE with an evidence receipt.

---

## Appendix A — Legacy section → guide destination map (for W1.3 harvest)

| Legacy `userGuideContent` section | Guide page / feature destination |
| --- | --- |
| `dashboard` | page `start`, feature `dashboard`, widgets encyclopedia |
| `projects` | page `create`, feature `projects` |
| `ai-brain` | page `create`, feature `ai-brain` |
| `vt-sync` | page `analytics`, feature `analytics`, datasets/metrics pages |
| `performance` | feature `performance-hub` (legacy, technical only) |
| `studio` | page `create`, features `studio` and individual tools |
| `graphs` | page `analytics`, feature `graphs` |
| `billing` | page `connect`, feature `account` |
| `sync` | page `data`, feature `analytics` |
| `editor` | page `editor`, feature `editor` |
| `troubleshooting` | page `help` |
| `resource-library` references | feature `resource-library`, W5.2 links |

## Appendix B — Control mapping register (to be completed in W4.1)

| Guide control | Current implementation | Studio target | Size | States to verify | Gap? |
| --- | --- | --- | --- | --- | --- |
| Section nav | custom buttons | `StudioSplitAccordion` | compact | default/selected/focus/mobile | TBD |
| Search field | custom input | `StudioSplitLeftTextInput` | standard | default/focus/disabled/error | TBD |
| Search clear/submit | none | `StudioSquareIconButton` | standard | default/focus/disabled | TBD |
| Domain filter | custom buttons | `StudioSegmentedControls` | compact | selected/focus/scroll | TBD |
| Stat tiles | custom divs | `SubToolboxMetrics` | standard | long values/mobile | TBD |
| Quick-start card | custom anchor card | `StudioTopSplitModule` | standard | hover/focus/long copy | TBD |
| Product card | custom card | `StudioTopSplitModule` | standard | hover/focus/lifecycle variants | TBD |
| Lifecycle badge | custom pill | `StudioSpectrumTag` | compact | all lifecycle labels/contrast | TBD |
| Article disclosure | custom button | `StudioCollapsingSplitModule` | standard | open/closed/focus/reduced motion | TBD |
| Depth switcher | custom buttons | `StudioSegmentedControls` | compact | selected/keyboard/mobile | TBD |
| Help button | dead import | `GuideHelpButton` (new composition) | standard/compact | closed/open/expanded/deep link | Yes — new composition |
| Help panel | none | `GuideHelpPanel` | standard | long copy/missing entry | Yes — new composition |
| Callout | custom div | registered Studio notice composition | standard | long text/contrast | TBD |
| Section headings | custom h2 | shared heading composition | standard | long titles/mobile | TBD |
