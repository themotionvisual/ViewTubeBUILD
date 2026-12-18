# ViewTube Help Copy Library — Toolbox, SubToolbox and Widget ? Panels

**ACTIVE REFERENCE**

| Field | Value |
| --- | --- |
| Production date | 2026-12-18 |
| Status | Draft for review |
| Class | Copy library |
| Concern | User guide, contextual help, front-end copy |
| Owner | Documentation and product design |
| Audited branch | docs/user-guide-contextual-help-plan-2026-12-18 |
| Related authorities | `docs/plans/VIEWTUBE_USER_GUIDE_CONTEXTUAL_HELP_UPDATE_AND_REDESIGN_PLAN_2026-12-18.md`, `docs/plans/USER_GUIDE_COPY_DECK_2026-12-18.md`, `docs/ui/STUDIO_CONTROLS_AUTHORING_GUIDE.md` |

## 1. What this document is

This is the single consolidated source for the copy that appears behind every `?` control in ViewTube: the Toolbox header help panel, the SubToolbox header help panel, and the Dashboard widget help entry. It replaces copy scattered across component props and widget description maps.

The library is built from the live source inventory, not from memory. Every section listed here exists in `src` at the audited branch. Sections are grouped by the level of the `?` control they belong to:

| Level | Control | Where the panel opens | Copy shape |
| --- | --- | --- | --- |
| Toolbox | `ToolboxHeaderHelpButton` in the Toolbox header | Inline help panel at the top of the toolbox | One outcome sentence plus one next action |
| SubToolbox | `ToolboxHeaderHelpButton` in the SubToolbox header | Inline help panel at the top of the section | One scope sentence plus one next action |
| Widget | Dashboard card help affordance | Widget help entry | What the widget shows plus how to read it |

## 2. Coverage at a glance

| Level | Surfaces found | Copy in this library | Still needed |
| --- | --- | --- | --- |
| Toolbox, user-facing | 27 | 27 final entries | 0 |
| Toolbox, internal and reference labs | 14 | Excluded by design | 0 user-facing |
| SubToolbox, user-facing with existing copy | 24 | 24 consolidated entries | 0, pending rewrite pass |
| SubToolbox, user-facing without copy | 118 | Inventoried in section 4.3 | 118 |
| Dashboard widgets | 69 | 69 final entries | 0 |

Counts come from parsing every `Toolbox`, `ToolboxScaffold` and `SubToolbox` opening in `src`, deduplicating by title, and reading `DASHBOARD_WIDGET_REGISTRY` plus the new widget set.

Two findings change the scope:

1. Only 45 of the 190 distinct toolbox and subtoolbox sections have any help copy today. The 118 subtoolbox sections without copy are a real content backlog, not a formatting problem. Section 4.3 lists every one so the work can be estimated and assigned.
2. Internal reference labs (chart catalogs, widget labs, spec grids, benchmark surfaces and the development path list) are excluded. They are engineering tools, not creator surfaces, and should not receive user-facing `?` copy.

## 3. Toolbox help copy

These are the final entries for every user-facing Toolbox and ToolboxScaffold surface. Each summary is written to fit a help panel without scrolling and each entry ends with a next action. Existing copy was tightened, not replaced blindly.

| Surface | Help title | Help summary | Next action |
| --- | --- | --- | --- |
| AI Brain | AI Brain | Ask Brain about your channel and keep the answer tied to the project you are working in. | Open the Brain guide for prompt patterns and limits. |
| ViewTube Vault | ViewTube Vault | Store and reuse creator assets so work survives tool and project changes. | Start with the asset library, then check asset health. |
| CHANNEL | Channel graphs | Choose the channel and date window that every graph on this page should use. | Set the window first, then compare one graph at a time. |
| CHANNEL DATA | Channel data | Older channel data panels kept for previous Performance Hub links. | Use Analytics for current data and open this only for archived views. |
| Comment Responder | Comment Responder | Draft on-brand replies to comments and plan a pinned comment. | Review tone before posting and pin one comment per video. |
| Community Posts | Community Posts | Draft community tab posts that promote a video and keep engagement active. | Schedule posts around publishing, not after it. |
| CONCEPT + SCENE STUDIO | Concept and Scene Studio | Define the viewer promise, compare concepts and design scenes in one connected workflow. | Lock the creative direction before designing scenes. |
| CONTENT ANALYSIS | Content analysis | Analyze a script or video file for pacing and retention problems. | Fix the earliest drop-off before rewriting the ending. |
| DATA VISUALS | Data visuals | Configure the charts built from your synced channel data. | Pick metrics that answer one question at a time. |
| DATA VISUALS 2 | Data visuals, second workspace | Additional chart controls for the synced data workspace. | Check the dataset badge before comparing visuals. |
| End-Screen Architect | End-Screen Architect | Design the end-screen flow and write an outro that sends viewers to the next video. | Preview the flow at player size. |
| HOOK GENERATOR | Hook Generator | Generate hook options from an idea or a script intro. | Test the first ten seconds against the promise. |
| INTELLIGENCE HUB | Intelligence Hub | Configure the evidence, reports and signals shown in Intelligence Hub. | Open the underlying evidence before acting on a signal. |
| MASTER DATA TABLES | Master data tables | Inspect and export the source tables behind this page. | Confirm the date window before exporting. |
| METADATA MASTER | Metadata Master | Generate, compare and package publication metadata before publishing. | Hand the package to Video Publisher and edit live videos in Video Manager. |
| PRE-LAUNCH PRIMING | Pre-launch priming | Plan rollout teasers and warm-up posts before publishing. | Work backward from the publish date. |
| PROJECT PLANNING | Project planning | Plan projects, dates and production steps in one place. | Set the deadline, then build the checklist. |
| RESOURCE LIBRARY | Resource Library | Browse creator-facing references stored as Markdown. | Search by the question you have, not the document name. |
| SCRIPT ARCHITECT | Script Architect | Assemble a script from your own pieces, marking each as Lock, Improve or Inspire. | Fill only the fields you have; every field is optional. |
| SEO GENERATOR | SEO Generator | Create a metadata package with titles, descriptions, tags and packaging prompts. | Check the title promise against the script. |
| STORYBOARD STUDIO | Storyboard Studio | Turn a script into scenes, shots and a visual plan. | Lock the script before storyboarding. |
| SYNC CONTROL + PROGRESS | Sync control | Run syncs and watch progress for the datasets this page needs. | Resolve the first failed step before retrying. |
| Tactics Engine | Tactics Engine | Turn channel evidence into a ranked set of tactics. | Pick one tactic you can finish this week. |
| THUMBNAIL STUDIO | Thumbnail Studio | Build thumbnail concepts with overlay text, visual direction and composition prompts. | Check legibility at feed size. |
| Video Director | Video Director | Direct camera, image, motion, audio and graphics settings, or start with a brief. | Lock the brief before generating variants. |
| VIDEO MANAGER | Video Manager | Find, filter and manage published videos and their settings. | Changes here affect live videos immediately. |
| VIDEO PUBLISHER | Video Publisher | Package and publish a video with its metadata and checklist. | Resolve preflight blockers before scheduling. |

### 3.1 Copy collisions found during consolidation

`SEO GENERATOR` and `VIDEO PUBLISHER` currently share the same help sentence: "Create a full metadata package for your video. Generate titles, descriptions, tags, and packaging prompts from your concept." The two tools do different jobs. The table above separates them: SEO Generator creates the package, Video Publisher packages and publishes it. Apply this correction when the props are next edited.

`CHANNEL DATA`, `DATA VISUALS 2` and `INTELLIGENCE HUB` describe older or secondary surfaces. Their copy points to the current surface instead of pretending the older panel is the primary path.

## 4. SubToolbox help copy

### 4.1 Consolidated entries

These 24 sections already carry help copy. The text below is the current copy, consolidated and lightly cleaned for punctuation and sentence case. It is marked for a rewrite pass under workstream W2.5 so the final wording matches the toolbox standard of one scope sentence plus one next action.

| Surface | Section | Existing help copy |
| --- | --- | --- |
| ConceptSceneStudio | CONCEPT FORGE | This brief is the constraint system for every generated direction. It is saved locally and carried into the shared ContentBuild handoff. |
| ConceptSceneStudio | DIRECTION DECK | The selected concept becomes the parent creative direction for every scene. Selecting a different card does not silently overwrite existing scenes. |
| ConceptSceneStudio | PRODUCTION HANDOFF | Each handoff records a shared action packet, generation artifact, workflow chain, and ContentBuild event before navigating to the destination. |
| ConceptSceneStudio | SCENE DESIGN STUDIO | Scenes are production blueprints, not just script paragraphs. Every scene carries intent, shot grammar, prompt material, asset needs, timing, transition, and continuity. |
| DashboardWidgetsSettingsSection | Widget Visibility | Choose which supported and preview widgets appear on the Dashboard. Size and position stay editable on the Dashboard itself. |
| ResourceLibrary | RESOURCE INDEX | Search by creator question, task, topic, or metric. Select a learning path to narrow the index. |
| SettingsAccountPanel | Advanced Account | Connection recovery controls are separated from routine account settings. |
| SettingsAccountPanel | Creator Identity | Your ViewTube identity and current YouTube channel connection. |
| SettingsAccountPanel | Public Channel Mode | Connect a public channel by handle without signing in or supplying a YouTube Data API key. Public page and RSS data only; private analytics and video statistics are not available. |
| SettingsAiPanel | API Key / BYOK | Gemini BYOK uses your own provider quota and billing. The key is stored in this browser's local storage; do not use this for a shared or untrusted device. |
| SettingsAiPanel | Creator Brain | Creator context powers recommendations, packaging, publishing plans and coaching. |
| SettingsAiPanel | Model Runtime | Keep the current model selector while presenting its runtime cost context in the shared Settings system. |
| SettingsBillingPanel | Change Plan | Choose one plan, review only that plan, then act. |
| SettingsBillingPanel | Plan + Credits | Server-owned plan state, credit capacity and secure billing actions. |
| SettingsDataPrivacyPanel | Analytics Source | Choose where canonical analytics and master tables read their data. |
| SettingsDataPrivacyPanel | Danger Zone | Permanent account deletion remains isolated and confirmation-protected. |
| SettingsDataPrivacyPanel | Recovery | Local recovery controls are separated from everyday data settings. |
| SettingsHelpSection | Help + Legal | Open the exact guide lane or policy you need without leaving Settings structure. |
| SettingsOverviewPanel | System Readiness | Account, YouTube, billing and Creator Brain readiness. |
| SettingsOverviewPanel | Workspace Summary | Jump directly to the creator, billing or data control that owns each value. |
| WorkspaceExperienceSettingsSection | Desktop Navigation | Choose the desktop navigation arrangement and optional keyboard behavior. |
| WorkspaceExperienceSettingsSection | Mobile Navigation | Phone navigation controls that save screen space without changing projects or data. |
| WorkspaceExperienceSettingsSection | Quick Switcher | Control global destination search plus its local recent and pinned convenience data. |
| WorkspaceExperienceSettingsSection | Workspace Continuity | Choose which parts of the workspace remember position, focus and open state. |

Internal workbench sections were removed from this table because they are engineering surfaces. They remain in the source inventory but should not ship a creator-facing help panel.

### 4.2 Rewrite notes for consolidated entries

- The four Concept and Scene Studio entries are strong on intent but long. Trim each to one scope sentence and move the constraint detail into the page guide.
- The settings entries explain why a control is separated. Keep that reasoning, then add the action the creator should take.
- `Widget Visibility` is the only widget-related settings entry with copy. Match its structure when writing the other Dashboard settings panels.

### 4.3 SubToolbox sections without help copy

Every section below renders a SubToolbox header with no help panel content. They are grouped by source file so a writer can work one surface at a time. This is the complete backlog of 118 sections.

**ActionableTactics** (src/views/ActionableTactics.tsx)

- Strategy Params

**CanonicalMetadataSections** (src/components/metadata/CanonicalMetadataSections.tsx)

- METADATA

**CommentResponder** (src/components/CommentResponder.tsx)

- Audience Pulse
- Comment Responder
- Received Image

**CommunityPostGenerator** (src/components/CommunityPostGenerator.tsx)

- Linked Video
- Poll Options
- Post Media
- Post Preview
- Post Workspace

**CreatorVaultOS** (src/views/CreatorVaultOS.tsx)

- Activity
- Asset Health
- Asset Library
- Compare Assets
- Image Workbench
- Import & Tags
- Inspector
- Similarity & Usage Review
- Text Editor
- Video Workbench
- Workspace Layout
- Workspace Notes

**DataTransparencyCenter** (src/views/DataTransparencyCenter.tsx)

- Coverage
- Formula Registry
- Full Export
- Ingest Mode
- Local Data Inspector
- Master Tables
- Naming Governance
- Plan Tiers
- Sync Diagnostics
- Sync Merge Policy
- Video Stats Verification
- What Is Influencing My Tables?

**EducationTimestampNotes** (src/components/metadata/EducationTimestampNotes.tsx)

- EDUCATION QUESTIONS & PHRASES

**EndScreenTool** (src/components/EndScreenTool.tsx)

- Concept & Layout
- Palette
- Text & Copy

**GraphsPage** (src/views/GraphsPage.tsx)

- DATA VISUALIZATIONS
- EXTENDED VISUALS

**HookGenerator** (src/views/HookGenerator.tsx)

- Input Data

**MediaAnalyzer** (src/views/MediaAnalyzer.tsx)

- ANALYSIS DIRECTIVE
- CONTENT OVERVIEW
- SCRIPT
- STRATEGIC ANALYSIS
- VIDEO
- VIDEO INFO

**MetadataMaster** (src/views/MetadataMaster.tsx)

- 01 CONTEXT + OPTIMIZATION BRIEF
- 02 GENERATE + OPTIMIZE
- 03 PUBLICATION PACKAGE CANVAS
- 04 EVALUATE + COMPARE
- 05 HANDOFF + PUBLISHING CONTROL
- 06 SAVED PACKAGES
- 07 CHANGE + OUTCOME HISTORY

**ProjectBriefSubtoolbox** (src/components/projects/ProjectBriefSubtoolbox.tsx)

- PROJECT BRIEF

**ProjectBuilder** (src/components/projects/ProjectBuilder.tsx)

- ASSET ENGINE
- PROJECT IDENTITY
- VIDEO PACKAGE

**ProjectPackagingSubtoolbox** (src/components/projects/ProjectPackagingSubtoolbox.tsx)

- PACKAGING

**ProjectPublishingPackageSummary** (src/components/projects/ProjectPublishingPackageSummary.tsx)

- PUBLISHING PACKAGE

**ProjectScheduleContextSubtoolbox** (src/components/projects/ProjectScheduleContextSubtoolbox.tsx)

- SCHEDULE CONTEXT

**ProjectStudio** (src/components/ProjectStudio.tsx)

- CHANNEL GOALS
- CHANNEL TO-DO LIST
- Checklist
- Description
- Notes
- STRATEGY ENGINE
- Script
- VISUAL STORYBOARD

**ProjectStudioCanonical** (src/components/projects/ProjectStudioCanonical.tsx)

- PROJECT DETAILS
- PROJECT SELECTOR

**ProjectStudioDailyPlanner** (src/components/projects/ProjectStudioDailyPlanner.tsx)

- DAILY PLANNER

**ProjectStudioWorkflow** (src/components/projects/ProjectStudioWorkflow.tsx)

- PROJECT CHECKLIST

**PublisherMetadataPackageOptions** (src/components/PublisherMetadataPackageOptions.tsx)

- Saved Metadata Sets

**PublishingControls** (src/components/metadata/PublishingControls.tsx)

- PUBLISHING CONTROLS

**ScriptArchitect** (src/views/ScriptArchitect.tsx)

- Assemble
- Assumptions & Grounding
- Format & Pacing
- Full Script
- Length Check
- The Brief
- Visual Outline
- Visual Suggestions

**SeoGenerator** (src/views/SeoGenerator.tsx)

- Generate Assets
- Video Info
- Video Script
- Video Upload

**SettingsAccountPanel** (src/views/settings/SettingsAccountPanel.tsx)

- Account Preferences

**SettingsBillingPanel** (src/views/settings/SettingsBillingPanel.tsx)

- Referral Rewards
- Top Up Credits

**SettingsDataPrivacyPanel** (src/views/settings/SettingsDataPrivacyPanel.tsx)

- Export + Transparency

**SettingsHelpSection** (src/views/settings/SettingsHelpSection.tsx)

- Reference + Policies

**StoryboardStudio** (src/views/StoryboardStudio.tsx)

- THE BLUEPRINT
- THE ORACLE
- VISUAL CANVAS

**StudioHubProductionButtonCatalog** (src/components/studio-hub/StudioHubProductionButtonCatalog.tsx)

- Production Button Primitives

**StudioPublishingCockpit** (src/components/studio-hub/StudioPublishingCockpit.tsx)

- Publishing Package

**SystemStatisticsSubToolbox** (src/components/SystemStatisticsSubToolbox.tsx)

- Data Coverage Reference

**ThumbnailStudio** (src/views/ThumbnailStudio.tsx)

- Concept
- Expression
- Hook Text
- Images
- Palette (60-30-10)
- Styles

**VideoDirector** (src/views/VideoDirector.tsx)

- Catalog Digest
- Director Brief
- Director Readiness
- Director Settings
- Generation Plan
- Prompt Inspector
- Recipe Library
- Storyboard & Scope
- Variation Matrix

**VideoPublisher** (src/views/VideoPublisher.tsx)

- 10-Step Transaction
- ADVANCED METADATA INTELLIGENCE
- Generated Assets
- Manual Publish Recovery
- Publishing Control

## 5. Dashboard widget help copy

Every widget in `DASHBOARD_WIDGET_REGISTRY` is listed with the copy for its `?` panel. "What it shows" states the data on the card. "How to read it" gives the judgment call or the next step, so the panel teaches instead of restating the title.

| Widget | What it shows | How to read it |
| --- | --- | --- |
| About VIEWTUBE | A first-visit map of the creator loop, tools and trust model. | Use it to find the surface that owns a job, then leave it behind. |
| Channel Overview | Subscribers, views, watch hours, revenue, click-through rate and average view duration. | Use it for a health check, then open Analytics for the evidence behind a number. |
| Social Channels | Follower counts across your connected platforms. | Compare reach by platform, but check posting cadence before calling one channel weaker. |
| Mini Calendar | Your next two weeks of scheduled production. | Spot open slots and deadline collisions before they become late uploads. |
| Task Stack | Today's production queue. | Clear or reschedule the top task before adding new work. |
| Quick Actions | Shortcuts to the main tools. | Use it when you know the destination and want to skip navigation. |
| Recent Uploads | Your latest three videos with core performance. | Compare videos of similar age and topic before judging a thumbnail. |
| Top Performer | The video with the most views in the current window. | Open it to see which traffic source is carrying it. |
| Alerts Feed | Milestones, spikes and policy events. | Check the timestamp, because an old alert can look current. |
| AI Prompt Box | A fast way to ask Brain a strategy question. | Give channel context and one clear question. |
| Revenue Momentum | Four weeks of revenue direction. | Separate volume changes from CPM changes before reacting. |
| Superfan Card | A spotlight on one of your most engaged viewers. | Use it for community gestures, not unapproved outreach. |
| Settings | Dashboard, data, AI and account controls in one compact switchboard. | Use the Dashboard page for layout, Data for sync and Account for connection. |
| Upload Cadence | A 30-day heat map of publishing activity. | Look for gaps before assuming the algorithm changed. |
| Goals Tracker | Progress toward your channel targets. | Update a target when strategy changes, not when one week is slow. |
| News Ticker | Rolling system and channel updates. | Treat it as a headline feed and open the source for detail. |
| Tag Generator | Keyword clusters pulled from your content. | Check relevance before copying, because volume is not intent. |
| Revenue Tracker | Daily and weekly ad revenue. | Compare complete weeks, since single days swing on CPM. |
| Community Post | A draft post for the community tab. | Review tone and links before publishing. |
| Thumb AI | Thumbnail analysis and generated variations. | Judge each option at feed size, not full screen. |
| Description Editor | Templated video descriptions. | Keep the first two lines specific and let the template handle the rest. |
| Realtime | Views from the last 48 hours and the last 60 minutes. | Use it during a launch, not for trend decisions. |
| Keyword Engine | Top keywords ranked by view yield. | Pair it with Keyword Overlap to avoid competing with your own titles. |
| Keyword Overlap | A Venn map of keyword value across your titles. | Look for overlap that splits your own audience. |
| Published Momentum | A heat map of when published videos perform. | Check your own cadence before copying a time slot. |
| Traffic Sources | Where viewers found your videos. | Compare source mix across videos of similar age. |
| Retention Dip | Audience retention with drop-off points. | Read the shape rather than one dip, then check that moment in the video. |
| Long vs Short | Performance across video formats. | Compare rate metrics, not raw views. |
| Comment Responder | Comments that are waiting for a reply. | Answer questions first and let reactions wait. |
| Reach Funnel | Impressions through click-through. | Find the stage that leaks before changing the thumbnail. |
| Algo Benchmark | Relative performance against platform patterns. | Use it as context, not as a target. |
| The Ad Stack | Revenue, monetized playbacks and CPM. | Separate demand changes from your own publishing changes. |
| Audience Matrix | Geography, device, traffic and sharing segments. | Look for the one segment that explains the aggregate. |
| Bridge Efficiency | How impressions turn into interactions across videos. | Use it to judge cross-promotion, not discovery. |
| Ask Me | A chat for channel questions. | Ask one question with a clear time window. |
| Daily Oracle | Today's highest-leverage action, ranked from evidence. | Do the top item before adding new work. |
| Publishing Command | Preflight, readiness and launch control. | Resolve blockers before scheduling. |
| Image Generator | Thumbnail and end-screen images. | Check text legibility at small size. |
| Video Uploader | Upload and publish a new video. | Prepare metadata first, because publishing is the last step. |
| Video Manager | Published video metadata and monetization settings. | Changes here affect live videos immediately. |
| Title Rewriter | Title alternatives for click-through. | Keep the promise that the video actually delivers. |
| Retention Simulator | Predicted drop-off from the current structure. | Use it to compare edits, not to predict exact numbers. |
| Upload Scheduler | A seven-day upload queue. | Balance cadence with the production time you actually have. |
| Hashtag Analyzer | Hashtag reach and competition. | Prefer specific tags over broad ones. |
| Burnout Monitor | Pacing and workload signals. | Treat sustained overload as a production problem, not a motivation problem. |
| Collab Matchmaker | Peer suggestions and pitch drafts. | Verify fit before sending anything. |
| AI Journal | A log of experiments and decisions. | Record the hypothesis so the result means something later. |
| Brain Hub | Brain memory, directives and strategic advice. | Check the evidence behind advice before acting. |
| UI Reference Library | Component and style references. | Use it to inspect patterns, not to change channel data. |
| Video Autopsy | A deep diagnosis of one video's performance. | Start from traffic and retention, then review packaging. |
| A/B Thumbnail Test | Two thumbnail variants side by side. | Compare on the same audience and the same time window. |
| Algorithm Benchmark | Channel pace against the algorithm curve. | Read direction over weeks, not a single day. |
| CPM by Geography | Top-earning territories by CPM. | Compare with audience size, since high CPM in a tiny market moves little. |
| Device Matrix | Mobile versus desktop viewing. | Check whether retention differs by device before changing the edit. |
| Guest Ratio | Subscriber-to-guest viewing ratio. | A high guest share means discovery works, and retention tells you whether it converts. |
| Playback Origins | Search, browse and suggested traffic origins. | Look for the source that changed, not the biggest source. |
| Premium Pulse | YouTube Premium engagement and member signals. | Use it as a revenue mix signal, not a growth metric. |
| Sharing DNA | Where viewers share your videos. | Compare shares with traffic to see what travels. |
| Video Comment Operator | Per-video comment operations. | Work newest first, because old threads rarely need a reply. |
| Channel Progress | Trajectory against current channel targets. | Check whether the trend changed or the target did. |
| Next Best Action | The highest-value move from current evidence. | Do it, or dismiss it with a reason. |
| Anomaly Radar | Spikes and drops outside the recent baseline. | Open the contributing video before reacting. |
| Opportunity Radar | Follow-up and refresh candidates. | Pick one with evidence you can act on this week. |
| Content Pipeline | The pulse of work from idea to published video. | Find the stage where work is piling up. |
| Audience Requests | Viewer requests turned into opportunities. | Cluster duplicates before choosing what to make. |
| Video Director | Direct, storyboard, vary and execute generated video. | Lock the brief before generating variants. |
| Video Asset Engine | Package, inspect and hand off production assets. | Check provenance before reuse. |
| Shorts Multiplier | Repost-ready Shorts variants with trim and schedule plans. | Review the trim before scheduling. |
| Longform Optimizer | Guided package changes with measured follow-through. | Change one variable per test. |

### 5.1 Widget copy rules applied

- State the data, not the widget's importance. "Subscribers, views and watch hours" beats "essential channel vitals".
- Never repeat the widget title in the first clause.
- Every entry ends with a judgment or action, so the panel answers "what do I do with this".
- Widgets with no live data map to the same copy. The empty state handles the absence, not the help panel.

## 6. Implementation mapping

| Copy set | Source of truth today | Destination |
| --- | --- | --- |
| Toolbox summaries | `helpTitle`, `helpText`, `helpGuide` props on `Toolbox` and `ToolboxScaffold` | Keep the props for the first pass, then move to a typed help map keyed by surface |
| SubToolbox summaries | `helpText` props on `SubToolbox`, mostly absent | Same typed help map, keyed by surface and section |
| Widget summaries | `WIDGET_DESCRIPTIONS` short and detailed text in `WidgetRegistryBase.ts`, subtitles in `newWidgetSet.ts` | A widget help field derived from the registry so copy ships with the widget |
| Guide hand-off | `helpGuide` target | Resolve to a `guidePageRegistry` page, never to a raw anchor |

The copy in this document is the review source. When it is approved, the destination column defines where each line lands. Do not duplicate the text in both a data file and a component prop.

## 7. QA checklist for this library

- [ ] Every user-facing Toolbox surface in section 3 exists in `src` and the title matches the rendered title.
- [ ] No summary in section 3 exceeds 140 characters.
- [ ] Section 4.1 text matches the current prop value, with punctuation changes only.
- [ ] Section 4.3 contains every section that lacks `helpText`, and no section that already has it.
- [ ] Every widget in section 5 appears in `DASHBOARD_WIDGET_REGISTRY`, and no retired widget is listed.
- [ ] No new entry in sections 3 and 5 uses a forbidden term from the copy deck: registry, canonical, projection, derived, experimental, legacy, simply, just, obviously. Section 4.1 is quoted existing copy and is exempt until its rewrite pass.
- [ ] No entry uses an exclamation mark or second-person plural.
- [ ] Every entry has a next action or a reading instruction.
