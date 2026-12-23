# ViewTube User Guide — Build Plan and Studio / Projects Copy

**Production Date:** 2026-12-18  
**Class:** PLAN  
**Status:** DRAFT — Phase 0 not started; copy in progress (Studio and Projects only)  
**Concern:** user-guide-build, guide-copy  
**Owner:** Documentation  
**Registry ID:** DOC-PLAN-USER-GUIDE-BUILD  
**Domain:** User Guide — `docs/domains/USER_GUIDE.md`  
**Related Authorities:** `docs/plans/HELP_COPY_LIBRARY_2026-12-18.md`; `docs/plans/USER_GUIDE_COPY_DECK_2026-12-18.md`; `docs/plans/VIEWTUBE_USER_GUIDE_CONTEXTUAL_HELP_UPDATE_AND_REDESIGN_PLAN_2026-12-18.md`; `src/content/guide-v2/`

## 1. Purpose and scope

Build a new user guide for the whole application. The guide is authored inside a new **User Guide Builder** toolbox on the Development page (`src/views/DevelopmentPage.tsx`), then promoted to `/user-guide` and to the `?` panels.

The toolbox holds one collapsible **page module** per site page (standard-height SubToolbox). Inside each page module:

1. A **page overview** at the top: what the page is for, which tools and features it holds, and the function of the page as a whole.
2. One **intersection** per unit of the page (compact SubToolbox), titled with the tool or toolbox name.
   - Dashboard: one per widget.
   - Projects and Studio: one per tool or toolbox.
   - Every other page: one per tool or feature that owns a toolbox.
3. Each intersection opens with a **brief description**, then a **full tutorial** for the toolbox and for each of its subtoolboxes, features and functions.

First delivery scope: the **Projects** page and the **Studio** page. All other pages follow in later phases.

## 2. Documents (sources this plan builds on)

| Source | Used for |
| --- | --- |
| `docs/plans/HELP_COPY_LIBRARY_2026-12-18.md` | Brief descriptions. Final entries exist for 27 user-facing toolboxes and 69 dashboard widgets. 24 subtoolbox entries are consolidated pending a rewrite pass. 118 subtoolbox sections have no copy yet. |
| `docs/plans/USER_GUIDE_COPY_DECK_2026-12-18.md` | Voice rules, approved vocabulary, forbidden beginner terms, Quick / Learn / Technical depths, lifecycle labels, copy QA checklist. |
| `docs/plans/VIEWTUBE_USER_GUIDE_CONTEXTUAL_HELP_UPDATE_AND_REDESIGN_PLAN_2026-12-18.md` | Companion redesign plan named by both documents above. |
| `src/content/guide-v2/` | Existing guide registries (pages, widgets, tools, metrics, datasets, module help). |
| `src/views/DevelopmentPage.tsx`, `src/components/Toolbox.tsx` | Host page and the Toolbox / SubToolbox shells used by the builder. |

Rule from the help library: do not approve or store the same copy in two places. A brief description lives in one typed entry and is read by both the `?` panel and this guide.

## 3. Approved ideas included in this build

| # | Idea | Where it lands |
| --- | --- | --- |
| 1 | Single entry per surface | Each tool has one typed guide entry. The `?` panel, the guide intro, and search read it. Phase 1. |
| 3 | Task-first recipes | A Recipes group per page module, written after the tool entries. Studio and Projects starters are in section 8.4. Phase 2. |
| 4 | Quick / Learn / Technical depths | Every entry carries the three depths from the copy deck. Quick shows by default. Phase 1. |
| 5 | Expected result on every step | Tutorial steps use the form: action, then what you should see. Section 5. |
| 6 | Two-way deep links | Stable anchors per entry. The `?` panel opens its entry, and each entry offers Open this tool. Phase 1 and Phase 5. |
| 11 | Workflow chains | A chain map per page module showing how tools hand work to each other. Studio starter in section 8.4. Phase 3. |
| 19 | Example inputs | Each tutorial that takes text input carries a sample the reader can paste. First sample is in the Hook Generator tutorial. |
| 20 | Ask the guide | Brain answers only from guide entries and cites the entry it used. Phase 6, after content exists. Depends on the AI Platform domain. |

## 4. Architecture on the Development page

- **Mount:** a collapsible `ToolboxScaffold` titled User Guide Builder, with its own `persistenceId`, in `DevelopmentPage.tsx`.
- **Page modules:** generated from the page registry so no page is missed. Internal reference labs are listed in a separate Internal group and get no creator-facing copy.
- **Intersections:** compact SubToolboxes nested in the page module. Dashboard widgets come from `DASHBOARD_WIDGET_REGISTRY`.
- **Status chips** on every module and intersection: Not started, Brief written, Tutorial drafted, Verified against source, Approved.
- **Coverage test** in the style of `guideRegistry.test.ts`: fails when a page, widget, toolbox or user-facing subtoolbox has no entry, or when an entry title does not match the rendered title.
- **Open spike (Phase 0):** confirm that a compact SubToolbox renders correctly inside a standard SubToolbox, including palette cycling and persisted open state.

## 5. Content model

Each intersection holds one entry with these fields.

| Field | Rule |
| --- | --- |
| Title | The tool or toolbox name exactly as it renders. |
| Brief | One outcome sentence plus one next action. Help summary 140 characters or fewer. Does not repeat the title in the first clause. |
| Quick | 25 words or fewer. |
| Learn | The full tutorial, in the template below. |
| Technical | Sources, limits, and the owning authority. Hidden from beginner view. |
| Lifecycle | Live, Beta, Preview, Planned or Retired. |
| Verified against | Source file and the date it was read. |

**Tutorial template (Learn):**

1. Before you start.
2. Numbered steps. Each step states the action, then what you should see.
3. One walkthrough per subtoolbox and feature: its scope, its controls, and its result.
4. Where the output goes next.
5. Common mistakes and the first thing to check.
6. Related tools.
7. Example input, when the tool takes text.

**Voice:** follow the copy deck. Second person, present tense, active voice. No exclamation marks and none of the forbidden beginner terms.

## 6. Surface inventory for the first delivery

### 6.1 Studio page (`/studio`, `src/views/StudioHub.tsx`)

Fifteen tools, in page order.

| # | Tool | Copy status |
| --- | --- | --- |
| 1 | Video Manager | Brief written |
| 2 | Concept and Scene Studio | Brief written |
| 3 | Video Director | Brief written |
| 4 | Studio Publishing Cockpit | Not in the help library. Read source first. |
| 5 | Video Publisher | Brief written |
| 6 | Metadata Master | Brief written |
| 7 | Content Analysis (Media Analyzer) | Brief written |
| 8 | Thumbnail Studio | Brief written |
| 9 | Community Posts | Brief written |
| 10 | Comment Responder | Brief written |
| 11 | End-Screen Architect | Brief written |
| 12 | Pre-Launch Priming | Brief written |
| 13 | Hook Generator | Tutorial drafted, verified against source |
| 14 | Tactics Engine | Brief written |
| 15 | Script Architect | Tutorial drafted, verified against source for the input sections and Assemble. Result sections pending. |

SEO Generator is not on this page and belongs in its own page module.

### 6.2 Projects page (`/projects`, also `/project-calendar`, `src/views/ProjectCalendarPage.tsx`)

Three modules.

| Module | Contents | Copy status |
| --- | --- | --- |
| Project Builder | Scope toggle (Project, Channel). Project scope: Active project selector, Project Identity, Schedule Context, Project Brief, Packaging, Video Package, planning subtoolboxes, Publishing Package, Asset Engine. Channel scope: channel planning subtoolboxes. | Tutorial drafted, verified against source for the page-level controls, Project Identity, Video Package and Asset Engine. Other subtoolboxes pending. |
| Project Board | Board and Calendar views, switched in the header. | Brief written. Tutorial drafted at control level. Column and card detail pending. |
| Storyboard Studio | Collapsed by default. Sections: The Blueprint, The Oracle, Visual Canvas. | Brief written. Tutorial pending. |

## 7. Build phases

| Phase | Work | Done when |
| --- | --- | --- |
| 0. Spike and manifest | Script lists every page, widget, toolbox and subtoolbox. Test nested SubToolbox rendering. Decide whether Studio Publishing Cockpit is creator-facing. | Manifest committed. Nesting confirmed. |
| 1. Shell | Builder toolbox, page-module and intersection renderers, status chips, typed entry model, anchors, coverage test. | Empty skeleton renders for every page. |
| 2. Studio and Projects | Finish tutorials for every tool on both pages and write the Recipes group. | Both page modules at Verified against source. |
| 3. Dashboard | 69 widget intersections, then chain maps. | Every widget has an entry. |
| 4. Remaining pages | Analytics, Editor, Vault, Settings, Publish and the rest of the page registry. | Every page has a module. |
| 5. Promote | Feed approved entries to `/user-guide` and the `?` panels. Add Open this tool and `?` deep links. | Guide live. Builder remains editable. |
| 6. Ask the guide | Brain answers from entries only and cites the entry. | Answers cite an entry or decline. |

## 8. Copy — Studio and Projects

Status key: **Verified** means the steps were checked against the component source on 2026-12-18. **Draft** means written from the help library without reading the full tool source. Re-verify every Draft entry before approval.

### 8.1 Studio page overview

**What this page is.** Studio Hub is where you make and ship a video. It holds fifteen tools in one collapsible stack, grouped by job: manage published videos, shape the concept and script, direct and package the video, and keep viewers engaged around launch.

**How to use it.** Pick the job first, then open the tool that does it. Each tool opens in its own section, so you can keep one open at a time and collapse the rest.

**What the page does as a whole.** It turns a finding or an idea into a finished, packaged video and supports the days around the launch.

### 8.2 Studio tool briefs (Draft)

Each brief is the help library entry. The brief and the `?` panel must stay identical.

| Tool | Brief | Next action |
| --- | --- | --- |
| Video Manager | Find, filter and manage published videos and their settings. | Changes here affect live videos immediately. |
| Concept and Scene Studio | Define the viewer promise, compare concepts and design scenes in one connected workflow. | Lock the creative direction before designing scenes. |
| Video Director | Direct camera, image, motion, audio and graphics settings, or start with a brief. | Lock the brief before generating variants. |
| Studio Publishing Cockpit | Brief pending. Not in the help library. | Read the source, then write the brief. |
| Video Publisher | Package and publish a video with its metadata and checklist. | Resolve preflight blockers before scheduling. |
| Metadata Master | Generate, compare and package publication metadata before publishing. | Hand the package to Video Publisher and edit live videos in Video Manager. |
| Content Analysis | Analyze a script or video file for pacing and retention problems. | Fix the earliest drop-off before rewriting the ending. |
| Thumbnail Studio | Build thumbnail concepts with overlay text, visual direction and composition prompts. | Check legibility at feed size. |
| Community Posts | Draft community tab posts that promote a video and keep engagement active. | Schedule posts around publishing, not after it. |
| Comment Responder | Draft on-brand replies to comments and plan a pinned comment. | Review tone before posting and pin one comment per video. |
| End-Screen Architect | Design the end-screen flow and write an outro that sends viewers to the next video. | Preview the flow at player size. |
| Pre-Launch Priming | Plan rollout teasers and warm-up posts before publishing. | Work backward from the publish date. |
| Hook Generator | Generate hook options from an idea or a script intro. | Test the first ten seconds against the promise. |
| Tactics Engine | Turn channel evidence into a ranked set of tactics. | Pick one tactic you can finish this week. |
| Script Architect | Assemble a script from your own pieces, marking each as Lock, Improve or Inspire. | Fill only the fields you have; every field is optional. |

### 8.3 Studio tutorials

#### Hook Generator — Verified

**Quick.** Paste your script intro and get several hook options, each with the opening line and instructions for assembling it.

**Before you start.** Have your script intro or concept ready. Hook Generator works on the opening, not the whole script.

**Steps.**

1. Open Studio Hub and expand Hook Generator. You should see an Input Data section on the left and a Ready to Tune panel on the right.
2. Paste your intro or concept into Script Intro / Concept. The Generate Hooks button stays disabled until the box has text.
3. Select Generate Hooks. The button changes to Tuning Hooks and the right panel shows Analyzing Retention Patterns.
4. Read each hook card. The header shows the hook style and a one-line explanation. The Script holds the opening line. Assembly Instructions tells you how to build the hook.
5. Choose one hook and rewrite your intro with it. Check that the first ten seconds deliver what the title promises.
6. Answer the reflection prompt under the results if you want Brain to learn from your choice.

**Where the output goes.** Each hook is saved as a candidate hook in your assets. When a project is active, the hooks attach to that project's content build.

**Common mistakes.**

- Pasting the full script. Paste the intro only.
- Generating with an empty box. A message asks you to enter a script intro first.
- Seeing a failure message. Run Generate Hooks again.

**Example input (sample, safe to paste).** Most people edit their videos in the wrong order. Today I will show you the three-pass edit that cut my editing time in half.

**Related.** Script Architect, Thumbnail Studio.

**Technical.** The generator calls the Gemini service with the intro text and Brain context. Image and video generation handlers exist in the component but are not shown in the interface, so this entry does not document them. Source: `src/views/HookGenerator.tsx`.

#### Script Architect — Verified (input sections and Assemble)

**Quick.** Fill in any pieces you have, set a target length, and assemble a timed script with visuals. Every field is optional.

**Before you start.** You need nothing but a topic. Everything you add narrows the result. Everything you leave empty is inferred.

**Steps.**

1. Expand Script Architect. You should see inputs on the left and Assemble on the right.
2. Open The Brief. Enter Topic, Angle, Channel niche and Ideal audience, then choose Tone / voice and Goal / CTA from the lists. Leave any field empty to let the engine decide.
3. Open Format & Pacing. Set Target length with the minus and plus buttons (1 to 90 minutes). Choose a Pacing option. Turn Hook and Outro / CTA on or off. The Words, WPM and Sections tiles update as you change length.
4. Open Chapter Builder and select Add chapter for each part of the video. Name the chapter, describe what it covers, and set its runtime weight. A larger weight gives the chapter more of the body. Use the arrows to reorder. Each chapter shows its word count and time.
5. Open References to add a link and notes for each source. With no references, the script avoids specific statistics and quotes.
6. Open Your Script Pieces and select Add script piece for any lines you already wrote. Label the piece and choose a mode: Lock keeps it word-for-word, Improve rewrites it, Inspire uses it as direction only. Use Pin to section to attach it to a chapter.
7. In Assemble, check the timeline bar. Allocated time and target time sit under it, with the headroom shown. If locked pieces exceed the word budget, a warning appears. Raise the target length or switch a piece from Lock to Improve.
8. Select Assemble Script. The status line reports progress and the results appear below.
9. Open Assumptions & Grounding to see what the engine inferred for you and which claims your references did not support. Open Visual Outline to see the section skeleton before the prose.

**Script Vault.** Your work autosaves as you type. Name a draft and select Save to keep a copy. Select New to clear the workspace. Saved drafts stay untouched. Select a saved draft to load it, or the trash button to delete it.

**Common mistakes.**

- Marking too many pieces Lock. Locked words count against the budget and can push you over it.
- Leaving chapter weights at the default for a chapter that needs more time.
- Treating Inferred for you items as facts. Check each one.

**Pending.** Full Script, Length Check and Visual Suggestions result sections, and the import control. Read the rest of `src/views/ScriptArchitect.tsx` before writing them.

**Related.** Hook Generator, Storyboard Studio.

**Technical.** State and assembly live in `src/features/script-architect/useScriptArchitect`. Time budgeting uses `src/services/scriptBudget`.

#### Remaining Studio tools — Pending

Tutorials for the other thirteen tools are not written. Phase 2 order: Video Manager, Metadata Master, Video Publisher, Thumbnail Studio, Concept and Scene Studio, then the rest.

### 8.4 Starters: recipes and chain map

**Recipes (draft titles).**

- I have an idea and need a script: create a project, fill its brief, then build the script in Script Architect.
- I need to open with a stronger hook: paste the intro into Hook Generator and compare the options.
- I want to schedule a video: set the publish target in Project Identity, then place it on the Project Board calendar.
- I want to publish a finished video: package it in Metadata Master, then hand it to Video Publisher.

**Studio chain map (proposed, confirm against the Concept and Scene Studio production handoff before approval).** Tactics Engine, then Concept and Scene Studio, then Script Architect, then Hook Generator, then Storyboard Studio, then Thumbnail Studio, then Metadata Master, then Video Publisher, then Video Manager.

### 8.5 Projects page overview

**What this page is.** Projects is the planning and tracking page. Project Builder holds your channel planning and the content for one video from idea through publishing. Project Board shows where each project sits in production and holds the page's only publishing calendar. Storyboard Studio shapes the visual story before editing.

**How to use it.** Create or pick a project in Project Builder. Fill in its identity, brief and package. Use Project Board to move it through stages and set its date. Open Storyboard Studio when you are ready to plan scenes.

**What the page does as a whole.** It keeps every video's plan, dates and handoffs in one place.

### 8.6 Projects tutorials

#### Project Builder — Verified (page-level controls, Project Identity, Video Package, Asset Engine)

**Brief.** Plan your channel and build one video's content from idea through publishing. Next: set the deadline, then build the checklist.

**Quick.** Choose Project or Channel scope. In Project scope, pick a project and fill in its identity, brief, package and assets.

**Steps.**

1. Use the Project and Channel toggle in the header to choose scope. Project scope works on one video. Channel scope works on channel tasks and goals, which use your connected channel profile plus Brain context.
2. In Project scope, choose a project in Active project. Select New to create one. When you finish creating it, the builder switches to Project scope.
3. With no project, you see Create a project to start a content build. Select Create project.
4. Open Project Identity. Set the Project name and the Publish target date. Choose a Format: long-form video, YouTube Short, live or premiere, or other. Choose a Status: ideation, planned, scripting, production, review, ready or published. Pick a color from the twelve swatches. The color becomes the module color for this project.
5. Open Video Package to hold the working title, tags, description, script and notes for the video.
6. Open Asset Engine and choose Simple or Full. Simple shows lifecycle controls. Full shows the complete content build asset system.

**Pending subtoolboxes.** Project Build command, Schedule Context, Project Brief, Packaging, the planning subtoolboxes, Publishing Package, and the Channel scope subtoolboxes. Read their source files before writing steps.

**Common mistakes.**

- Changing Status without changing the publish target, so the Project Board and your plan disagree.
- Working in Channel scope when you meant to edit one video.

**Technical.** Sources: `src/components/projects/ProjectBuilder.tsx` and `ProjectBuilderModule.tsx`. Each project receives a content build identity when it is opened.

#### Project Board — Draft

**Brief.** Track production stages and schedule publication dates. Next: use Board for stages and Calendar for dates.

**Quick.** Switch between Board and Calendar in the header. Board tracks pipeline stages. Calendar schedules publishing.

**Steps (control level only).**

1. Find the Board and Calendar toggle in the Project Board header.
2. Choose Board to see projects by production stage.
3. Choose Calendar to see the publishing schedule. Selecting a project from the calendar opens it.

**Pending.** Stage names, how cards move, and how dates are set. Read `EmbeddedProjectKanbanWorkspace.tsx` and `EmbeddedPublishingSchedule.tsx`.

#### Storyboard Studio — Draft

**Brief.** Turn a script into scenes, shots and a visual plan. Next: lock the script before storyboarding.

**Pending.** Tutorial for The Blueprint, The Oracle and Visual Canvas. Storyboard Studio opens collapsed on the Projects page.

## 9. Open questions

1. Is Studio Publishing Cockpit creator-facing? It has no help library entry.
2. Does a compact SubToolbox nest cleanly in a standard SubToolbox? Phase 0 answers this.
3. The 118 subtoolbox sections without copy need an owner and an order. Studio and Projects sections go first.
4. The `docs/registry.json` entry for the User Guide domain and this plan is not yet added.

## 10. Copy QA checklist

- [ ] No forbidden beginner terms and no exclamation marks.
- [ ] Quick copy is 25 words or fewer. Brief summaries are 140 characters or fewer.
- [ ] Every brief ends with a next action.
- [ ] Every tutorial step states what you should see.
- [ ] Entry titles match the rendered titles and the page registry.
- [ ] Every Verified entry names its source file and date.
- [ ] Every Draft entry is re-verified before approval.
- [ ] Brief text is identical in the guide and in the `?` panel.
