# ViewTube User Guide — Copy Deck

**Production Date:** 2026-12-18
**Status:** ACTIVE REFERENCE (approved copy source for the guide redesign)
**Class:** COPY SPECIFICATION
**Concern:** user-guide-copy
**Owner:** Documentation
**Companion plan:** `docs/plans/VIEWTUBE_USER_GUIDE_CONTEXTUAL_HELP_UPDATE_AND_REDESIGN_PLAN_2026-12-18.md`
**Applies to:** guide shell, guide page intros, guide articles, contextual help, guide microcopy

This deck is the single approved source for guide copy. Registry files must match these strings. If a string needs to change, change it here first, then apply it in the registry.

---

## 1. Voice rules

1. Second person, present tense, active voice. Address the creator as "you".
2. Lead with the outcome, then the mechanism.
3. One idea per sentence. Quick copy ≤ 25 words. Help summary ≤ 140 characters.
4. Name surfaces exactly as the navigation names them.
5. Beginner copy avoids internal system names. Those belong in Technical depth.
6. No exclamation marks. No "simply", "just", "obviously". No blame. No hype adjectives.
7. Every help entry ends with a next action.
8. Lifecycle labels are human, never raw registry values.

### Forbidden in beginner copy

`VT-SYNC`, `analytics-canon`, `PAGE_REGISTRY`, `SUPER_TOOLS`, `Simple Auth V1`, `registry`, `projection`, `derived`, `canonical` (as a user-facing adjective), `experimental`, `legacy`, `planned` (as a printed badge), `simply`, `just`, `obviously`, `!`.

### Approved vocabulary

| Use | Instead of |
| --- | --- |
| channel | account (when meaning the YouTube channel) |
| synced data / dataset | VT-SYNC table |
| dashboard widget | dashboard module |
| metric | KPI, stat (unless quoting a widget) |
| project | workspace |
| asset | media item, file |
| package | metadata bundle |
| publish | push, upload (except where the button says Upload) |
| guide | documentation, docs |

### Lifecycle labels

| Registry value | User-facing label | Meaning shown to users |
| --- | --- | --- |
| `live` | Live | Available now |
| `beta` | Beta | Available, still changing |
| `experimental` | Preview | Early look, may change or be removed |
| `planned` | Planned | Not available yet |
| `legacy` | Retired | Kept for older workflows; use the replacement |

## 2. Guide shell copy

| Key | Approved copy |
| --- | --- |
| Page eyebrow | Guide |
| Page title | Learn ViewTube by doing. |
| Page subtitle | Find the right surface, understand what it shows, and finish the task. |
| Stat labels | Features · Datasets · Metrics · Tools |
| Search placeholder | Search guides, tools, metrics and widgets |
| Search keyboard hint | *(remove — no shortcut exists)* |
| Search empty state | No matches. Try a tool name, a metric, or a task like "connect channel". |
| Search clear label | Clear search |
| Domain filter label | Filter by area |
| Domain filter options | All · Start · Analytics · Create · Editor · Publish · Data · Reference · Help |
| Section nav label | Guide sections |
| Article open action | Open guide |
| Article close action | Close guide |
| Depth labels | Quick · Learn · Technical |
| Missing technical copy | No technical notes for this page. |
| Missing article copy | This guide page is being written. Open the related tool to keep working. |
| Back to top | Back to top |

### Section headings

Numeric prefixes are removed. They caused a duplicate "09" and will drift again.

| Eyebrow | Title | Intro |
| --- | --- | --- |
| Start here | Choose your starting point | Four common ways into ViewTube. Pick the one closest to what you need now. |
| Find a task | What are you trying to do? | Start from the task, not the tool. Each path names the surfaces involved. |
| Product map | Every surface in ViewTube | Each card is a real destination. The label tells you whether it is live, in beta, in preview, planned or retired. |
| Widgets | Dashboard widget encyclopedia | Every widget, what it shows, how to read it, and which controls change it. |
| Deep guides | Choose how deep to go | Quick answers first. Open Learn for workflow and judgment. Open Technical for sources and limits. |
| Analytics | Your data has a paper trail | Every number comes from a synced dataset. Open a dataset to see its source, columns and freshness. |
| Visuals | What each chart shows | Chart types, the encoding they use, and the mistake each one helps you avoid. |
| Reference | Metric dictionary | One definition, one source and one reading for every metric in ViewTube. |
| Workflows | Create, edit, publish | The production path from a finding to a published video. |
| Connection | Connect your channel in three steps | One connection, one confirmed channel, then the data you need. |
| Help | Troubleshoot in order | Start with the earliest layer that could fail. A sync problem will look like an analytics problem further down. |

### Quick-start cards

| Title | Copy | Destination |
| --- | --- | --- |
| Connect your channel | Authorize Google, confirm the channel, then run your first sync. | Guide: Connect |
| Read your analytics | Pick a dataset, set a window, and compare what changed. | Guide: Analytics |
| Make something | Turn a finding into a hook, title, thumbnail or storyboard. | Guide: Create |
| Edit a video | Build the timeline, check the preview, then render. | Guide: Editor |

### Workflow cards

| Title | Copy |
| --- | --- |
| Create | Ideas, audience signals, projects, hooks, thumbnails and storyboards. |
| Edit | Timeline, clips, transitions, preview, captions and rendering. |
| Publish | Titles, packaging, upload preparation and post-publish learning. |

### Connection steps

| Step | Title | Copy |
| --- | --- | --- |
| 1 | Connect Google | Use the Google account that manages the channel. |
| 2 | Confirm your channel | Choose the channel ViewTube should read. |
| 3 | Sync your data | Run the datasets you need, then check freshness. |

### Troubleshooting cards

| Title | Copy | First check |
| --- | --- | --- |
| Connection | Sign-in or channel access is failing. | Settings → Account |
| Sync and data | A chart is empty, stale or missing a dataset. | Analytics → Sync status |
| Tool output | A generation is empty, failed or ignores your input. | The tool's own status and history |
| Editor and render | The preview or export does not match the timeline. | Render queue and source assets |

## 3. Guide page intros

These populate `GuidePageDefinition.summary` (W1.1) and the page's opening paragraph.

| Page ID | Title | Approved summary |
| --- | --- | --- |
| `start` | Start Here | ViewTube turns channel data into better creative decisions. Connect your channel, follow the evidence, and finish with a published video. |
| `connect` | Connect Your Channel | Connect the Google account that manages your channel, then confirm which channel ViewTube should read. |
| `app-map` | ViewTube at a Glance | One connected workspace: analyze performance, decide what to make, produce the video, publish it, then learn from the result. |
| `widgets` | Widget Encyclopedia | Each dashboard widget shows one part of your channel at a glance. Learn what it displays, how to read it, and which controls change it. |
| `analytics` | Analytics | Analytics turns synced YouTube data into evidence you can act on. Choose a dataset, set a time window, and compare signals that share a source. |
| `metrics` | Metrics Encyclopedia | Every metric has one definition, one source and one way to read it. Check the definition before comparing numbers across surfaces. |
| `datasets` | Dataset Encyclopedia | A dataset is one table of synced YouTube data. Learn what each table contains, which metrics it supports, and when to use it. |
| `create` | Create | Move from evidence to a concrete idea. Start with the outcome you want, then choose the tool that produces it. |
| `editor` | ViewTube Editor | The editor turns clips, assets and captions into a finished video on a timeline. Learn the timeline, preview, transport and render flow. |
| `publish` | Publish | Publishing is packaging plus delivery. Prepare the metadata, check the package, then publish or schedule with an explicit approval step. |
| `data` | Data, Sync & Privacy | You stay in control of your data. Learn what ViewTube syncs, where it is stored, how long it is kept, and how to remove it. |
| `help` | Troubleshooting | When something looks wrong, isolate the layer before changing settings. Work from connection to data to tool to output. |

## 4. Gold-standard articles

These two articles define the required shape and quality. Rewrite the remaining pages to this standard.

### 4.1 Start Here (`start`)

**Quick**
> ViewTube follows one loop: connect your channel, sync trustworthy data, understand what it shows, decide what to make, produce the video, publish it, then learn from the result. Every surface supports that loop.

**Learn**

*Start with a connection*
Connect the Google account that manages your channel. ViewTube reads channel data through that connection, and you can disconnect it at any time in Settings.
1. Open Settings and choose Account.
2. Connect Google and approve the YouTube permissions.
3. Confirm the channel ViewTube should use.

*Sync before you analyze*
Analytics, widgets and AI answers are only as good as the data behind them. Run the datasets you need, then check sync status before trusting a number.
> An empty chart usually means data has not synced yet, not that your channel has no activity.

*Read before you make*
Use Analytics and Intelligence Hub to find what changed and why it matters. Bring one clear finding into Studio instead of starting from a blank page.

*Produce and publish*
Projects hold the plan, Vault holds the assets, and the Editor turns them into the video. Packaging and publishing come last, with an explicit approval step.

*Close the loop*
After publishing, the same surfaces show what happened. Compare the result with the decision you made, then adjust the next one.

**Technical**

*Where the truth lives*
Routes and lifecycle come from the page registry. Datasets come from the visible table definitions. Tools come from the super-tool registry. The guide projects these sources and never copies them.

*What the guide does not own*
The guide explains and routes. It does not own analytics storage, generation state, billing or diagnostics. Those links point to their owning surfaces.

### 4.2 Analytics (`analytics`)

**Quick**
> Analytics shows what your channel did and which evidence supports it. Choose a dataset, set a time window, and compare metrics that share the same source.

**Learn**

*Choose the dataset first*
Each dataset is one table of synced data, such as videos or traffic sources. Pick the dataset that contains the question you are asking.
1. Open Analytics.
2. Choose the dataset that matches your question.
3. Check the last sync time before reading values.

*Set the window before comparing*
A metric means little without its date range. Keep the same window when comparing two periods, and check freshness before drawing a conclusion.

*Separate volume from rate*
Views, impressions and watch time are volume. Click-through rate, retention and average view duration are rates. A rate can rise while volume falls, and that is often the useful signal.

*Check provenance*
Every table shows its source and last sync. If the source is stale, fix the sync before you act on the number.
> A stale dataset answers a question about the past, not about now.

*Take one finding into creation*
Write the finding as a sentence, then choose the tool that acts on it: hook, title, thumbnail, storyboard or project.

**Technical**

*Canonical source*
Analytics datasets derive from the visible table definitions in the sync layer. Guide entries reuse canonical dataset IDs and never restate columns by hand.

*Known limits*
Coverage depends on which datasets have synced and on YouTube API quotas. Performance Hub remains a legacy surface; prefer the canonical analytics routes.

*Owning authority*
See `docs/analytics/VIEWTUBE_ANALYTICS_VT_SYNC_MASTER_RESOURCE.md` for architecture and migration detail.

## 5. Contextual help copy

Model: `{ title, summary (≤140 chars), nextAction, guidePageId, guideAnchor }`. Every entry gets a real anchor.

### 5.1 Route-level help (pilot set)

| Help ID | Title | Summary | Next action |
| --- | --- | --- | --- |
| `help.dashboard` | Your channel at a glance | Widgets summarize channel state. Arrange, resize and hide them without changing your data. | Open the Dashboard guide |
| `help.analytics` | Evidence from synced data | Datasets, time windows and provenance explain every number you see here. | Open the Analytics guide |
| `help.ai-brain` | Analysis grounded in your channel | Brain answers from your synced data and the context you give it. Check its evidence before acting. | Open the Brain guide |
| `help.editor` | Build the video on a timeline | Clips, assets, captions and transitions live on one timeline. Preview before you render. | Open the Editor guide |
| `help.projects` | Plan work in one place | Projects hold the plan, dates and handoffs for a video or campaign. | Open the Create guide |
| `help.studio` | Tools that turn evidence into ideas | Studio groups creation tools by outcome. Pick the outcome, then the tool. | Open the Create guide |
| `help.vault` | Your reusable assets | Vault stores media and project-linked assets. Nothing is published from here. | Open the Create guide |
| `help.settings` | Account, channel and billing | Connection, plan and privacy controls live here. Changes apply to the whole workspace. | Open the Connect guide |
| `help.graphs` | Specialized chart views | Graphs focus on one comparison at a time. Check the window and dataset before reading. | Open the Analytics guide |
| `help.intelligence` | Reports built from your data | Intelligence Hub summarizes channel evidence into reports and diagnoses. | Open the Analytics guide |
| `help.data-transparency` | What ViewTube stores | See what is synced, where it lives and how to remove it. | Open the Data guide |
| `help.resources` | Guides beyond the product | The Resource Library holds longer playbooks and references grounded in published sources. | Open the Resource Library guide |
| `help.user-guide` | How to use this guide | Start with a task, open a page guide, or search for a tool, metric or widget. | Open Start Here |

### 5.2 Control-level help (pilot set)

These attach to a control by ID and open a short panel. Body copy is capped at four short lines.

| Help ID | Control | Title | Body |
| --- | --- | --- | --- |
| `help.control.sync-window` | Analytics time window | What the time window changes | The window filters every metric on the surface to the dates you choose. Compare periods with the same window length, or the comparison will mislead you. |
| `help.control.dataset-source` | Dataset source label | Where this dataset comes from | The label names the synced table and its last update. If it is stale, run a sync before you trust the numbers. |
| `help.control.lifecycle-badge` | Lifecycle badge | What the label means | Live is available now. Beta is available and still changing. Preview is an early look. Planned is not available yet. Retired means use the replacement. |
| `help.control.metric-definition` | Metric info icon | How this metric is calculated | The definition names the source, scope and calculation. Two metrics with different definitions are not directly comparable. |
| `help.control.publish-approval` | Publish approval step | Why approval is required | ViewTube prepares the package but does not publish until you approve it. Review the title, thumbnail, visibility and schedule first. |

### 5.3 Help panel microcopy

| Key | Copy |
| --- | --- |
| Panel close | Close help |
| Panel expand | More detail |
| Panel guide link | Open the full guide |
| Panel resource link | Related resource |
| Panel missing entry | Help is not available for this item yet. Open the guide to browse related topics. |
| Panel deep-link error | That help topic no longer exists. Showing the guide instead. |

### 5.4 Consolidated Toolbox, SubToolbox and widget help copy

All `?` panel copy is consolidated in `docs/plans/HELP_COPY_LIBRARY_2026-12-18.md`. That document is the review source for this section; do not approve help copy from more than one place.

| Level | Surfaces | Copy status |
| --- | --- | --- |
| Toolbox, user-facing | 27 | Final entries written: help title, summary, next action |
| SubToolbox, user-facing with existing copy | 24 | Consolidated as-is, rewrite pass pending |
| SubToolbox, user-facing without copy | 118 | Inventoried by source file; copy not written |
| Dashboard widgets | 69 | Final entries written: what it shows, how to read it |

The copy follows three level-specific shapes:

- Toolbox: one outcome sentence, then one next action. Example for SEO Generator: "Create a metadata package with titles, descriptions, tags and packaging prompts." Next action: "Check the title promise against the script."
- SubToolbox: one scope sentence, then one next action. Example for Analytics Source: "Choose where analytics and master tables read their data." Next action: "Confirm the source before comparing reports."
- Widget: what the card shows, then how to read it. Example for Retention Dip: "Audience retention with drop-off points." Read it by following the shape rather than one dip, then checking that moment in the video.

Rules that apply at every level:

1. Do not repeat the surface title in the first clause.
2. Name the data or the task, not the feature's importance.
3. End with an action or a reading instruction, never a summary of the summary.
4. Do not invent a capability. If the control is an older or secondary path, say so and point to the current one.
5. Keep help copy free of the forbidden beginner terms, including internal names for data layers and registries.

Two collisions were found and corrected in the library: SEO Generator and Video Publisher shared identical help text, and several older Performance Hub panels implied they were the current data path.

## 6. Empty, loading and error copy

| State | Copy |
| --- | --- |
| Search loading | Searching the guide… |
| Search no results | No matches. Try a tool name, a metric, or a task like "connect channel". |
| Explorer empty | Nothing to show yet. Sync a dataset to populate this encyclopedia. |
| Explorer error | This section could not load. Reload the page or open the related tool directly. |
| Help unavailable | Help is not available here yet. Open the User Guide to browse topics. |
| Article missing | This guide page is being written. Open the related tool to keep working. |

## 7. Copy QA checklist

- [ ] No forbidden terms in beginner fields.
- [ ] Quick copy ≤ 25 words; help summaries ≤ 140 characters.
- [ ] Every help entry has a next action and a resolving anchor.
- [ ] Lifecycle labels humanized everywhere.
- [ ] No duplicate section numbering or repeated headings.
- [ ] No promises the product does not keep (for example, a keyboard shortcut that does not exist).
- [ ] Page titles and navigation names match the page registry.
- [ ] Technical blocks name an owning authority.
- [ ] Every string is keyed to a canonical registry ID.
