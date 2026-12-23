export type GuideStatus = "not-started" | "brief" | "drafted" | "verified"

export interface GuideStep { action: string; result: string }
export interface GuideSection { title: string; text: string }

export interface GuideEntry {
  id: string
  title: string
  status: GuideStatus
  brief: string
  next: string
  quick?: string
  beforeYouStart?: string
  steps?: readonly GuideStep[]
  sections?: readonly GuideSection[]
  mistakes?: readonly string[]
  example?: string
  related?: readonly string[]
  pending?: string
  technical?: string
  verifiedAgainst?: string
}

export interface GuidePageModule {
  id: string
  title: string
  route: string
  overview: { whatItIs: string; howToUse: string; function: string }
  entries: readonly GuideEntry[]
}

export const GUIDE_STATUS_LABEL: Record<GuideStatus, string> = {
  "not-started": "Not started",
  brief: "Brief written",
  drafted: "Tutorial drafted",
  verified: "Verified against source",
}

const VERIFIED_ON = "2026-12-18"

const briefOnly = (id: string, title: string, brief: string, next: string, pending: string): GuideEntry => ({
  id,
  title,
  status: "brief",
  brief,
  next,
  pending,
})

const STUDIO_ENTRIES: readonly GuideEntry[] = [
  briefOnly(
    `video-manager`,
    `Video Manager`,
    `Find, filter and manage published videos and their settings.`,
    `Changes here affect live videos immediately.`,
    `Tutorial not written. Read src/views/VideoManager.tsx first.`,
  ),
  briefOnly(
    `concept-scene-studio`,
    `Concept and Scene Studio`,
    `Define the viewer promise, compare concepts and design scenes in one connected workflow.`,
    `Lock the creative direction before designing scenes.`,
    `Tutorial not written. Sections to document: Concept Forge, Direction Deck, Scene Design Studio, Production Handoff.`,
  ),
  briefOnly(
    `video-director`,
    `Video Director`,
    `Direct camera, image, motion, audio and graphics settings, or start with a brief.`,
    `Lock the brief before generating variants.`,
    `Tutorial not written. Sections to document: Director Brief, Director Readiness, Director Settings, Generation Plan, Prompt Inspector, Recipe Library, Storyboard and Scope, Variation Matrix, Catalog Digest.`,
  ),
  {
    id: `studio-publishing-cockpit`,
    title: `Studio Publishing Cockpit`,
    status: `not-started`,
    brief: `Brief pending. This tool has no help copy yet.`,
    next: `Read the source, then write the brief.`,
    pending: `Read src/components/studio-hub/StudioPublishingCockpit.tsx. Section to document: Publishing Package. Decide whether this tool is creator-facing.`,
  },
  briefOnly(
    `video-publisher`,
    `Video Publisher`,
    `Package and publish a video with its metadata and checklist.`,
    `Resolve preflight blockers before scheduling.`,
    `Tutorial not written. Sections to document: 10-Step Transaction, Publishing Control, Generated Assets, Advanced Metadata Intelligence, Manual Publish Recovery.`,
  ),
  briefOnly(
    `metadata-master`,
    `Metadata Master`,
    `Generate, compare and package publication metadata before publishing.`,
    `Hand the package to Video Publisher and edit live videos in Video Manager.`,
    `Tutorial not written. Sections to document: 01 Context and Optimization Brief, 02 Generate and Optimize, 03 Publication Package Canvas, 04 Evaluate and Compare, 05 Handoff and Publishing Control, 06 Saved Packages, 07 Change and Outcome History.`,
  ),
  briefOnly(
    `content-analysis`,
    `Content Analysis`,
    `Analyze a script or video file for pacing and retention problems.`,
    `Fix the earliest drop-off before rewriting the ending.`,
    `Tutorial not written. Sections to document: Analysis Directive, Content Overview, Script, Video, Video Info, Strategic Analysis.`,
  ),
  briefOnly(
    `thumbnail-studio`,
    `Thumbnail Studio`,
    `Build thumbnail concepts with overlay text, visual direction and composition prompts.`,
    `Check legibility at feed size.`,
    `Tutorial not written. Sections to document: Concept, Expression, Hook Text, Images, Palette (60-30-10), Styles.`,
  ),
  {
    id: `community-posts`,
    title: `Community Posts`,
    status: `verified`,
    brief: `Draft community tab posts that promote a video and keep engagement active.`,
    next: `Schedule posts around publishing, not after it.`,
    quick: `Choose a post type, write or generate the copy, preview it, then copy it to YouTube.`,
    beforeYouStart: `ViewTube prepares the post. It does not publish it. You copy the text and post it on your channel's Community tab.`,
    steps: [
      { action: `Expand Community Posts and choose a post type: Text, Image, Poll, Image Poll or Video.`, result: `The sections on the page change to match the type you chose.` },
      { action: `Choose a mode: Write to refine your own text, or Create to generate a post from a prompt.`, result: `The next section is titled Write Post or AI Creator.` },
      { action: `In Write mode, type your post in Post Copy and select Refine Post. In Create mode, describe the post in Creation Prompt, choose a Writing Style and select Generate Post.`, result: `The button reads Working while it runs, then the post appears in Post Preview. The button stays disabled while the box is empty.` },
      { action: `For a poll, fill in the Poll Options. For an Image Poll, select Add Image on each option.`, result: `Each option shows its text, and Add Image changes to Replace Image after you upload.` },
      { action: `For Image or Image Poll, open Post Media and paste an Image URL or select Browse Files. For Video, open Linked Video, search by title or video ID and select one.`, result: `An image shows a preview, or the chosen video is highlighted.` },
      { action: `Check Post Preview, then select Save Draft to keep it or Copy Post to copy it.`, result: `The status line reads Post copied. Saved drafts appear in Draft Vault with a count.` },
      { action: `Select Go to Channel and paste the post into your Community tab.`, result: `Your channel opens in a new tab. If your channel is not connected, the button reads Connect Channel.` },
    ],
    sections: [
      { title: `Draft Vault`, text: `Lists saved drafts with their post type. Select a draft to load it back into the editor, or the trash button to delete it.` },
    ],
    mistakes: [
      `Expecting a Publish button. Copy the post and publish it on YouTube.`,
      `Leaving Post Copy or Creation Prompt empty. The Generate and Refine button stays disabled.`,
    ],
    related: [`Pre-Launch Priming`, `Comment Responder`],
    technical: `Post logic lives in the creator-engagement feature (useCommunityPostController). No scheduling control exists in this tool.`,
    verifiedAgainst: `src/components/CommunityPostGenerator.tsx, ${VERIFIED_ON}`,
  },
  {
    id: `comment-responder`,
    title: `Comment Responder`,
    status: `verified`,
    brief: `Read a viewer's comment thread, then write, refine or generate a reply and post it to YouTube.`,
    next: `Review tone before you post.`,
    quick: `Pick a comment, write or generate a reply, then post it to YouTube. Audience Pulse shows patterns across your comments.`,
    beforeYouStart: `Connect your YouTube channel. Without a connection, the tool shows Connect your YouTube channel to load comments.`,
    steps: [
      { action: `Expand Comment Responder. If you see Connect YouTube Channel, select it.`, result: `Your comments load and the status line shows a position such as 1 of 12.` },
      { action: `Choose a queue: New for comments you have not answered, or Old / Replied for earlier conversations.`, result: `The chosen button is highlighted and its count shows the number of comments.` },
      { action: `Use Previous and Next to move through the queue. Select the refresh button to reload.`, result: `The thread changes. The refresh icon spins while comments load.` },
      { action: `Read the thread.`, result: `You see the video thumbnail and title with an Open on YouTube link, the original comment, and any replies. Your own replies are marked You.` },
      { action: `Write a reply in the Reply box, or select Generate to draft one. Select Refine to rewrite text you already typed.`, result: `The draft appears in the Reply box. Refine stays disabled until the box has text.` },
      { action: `Select Suggest Videos if you want a video suggestion to go with the reply.`, result: `The suggestion is added to your draft. Check it before you post.` },
      { action: `Press Enter, or select the send button, to post. Use Shift and Enter for a new line.`, result: `The reply posts to YouTube. If the button reads Reconnect channel, reconnect first.` },
    ],
    sections: [
      { title: `Reuse an earlier reply`, text: `Select one of your own earlier replies in the thread to load it into the Reply box as a new draft.` },
      { title: `Audience Pulse`, text: `A read-only list of patterns found in the loaded comments. Each card shows the inferred intent, how many comments support it, a pattern confidence figure, the evidence and the source dates. The intent is inferred, not verified. Select Queue review proposal to send a card for review. This does not post a reply, a community post or anything publicly.` },
      { title: `Received Image`, text: `Appears only when an image link was passed into the tool. It shows the link with a Copy URL button.` },
    ],
    mistakes: [
      `Treating an Audience Pulse intent as fact. Open the comments behind it first.`,
      `Posting a generated reply without reading it.`,
    ],
    related: [`Community Posts`, `Hook Generator`],
    pending: `The help library says this tool plans a pinned comment. No pinned-comment control exists in the component. Correct the library entry or add the feature. Confirm what Suggest Videos inserts.`,
    technical: `Behavior lives in the creator-engagement feature (useCommentResponderController).`,
    verifiedAgainst: `src/components/CommentResponder.tsx, ${VERIFIED_ON}`,
  },
  {
    id: `end-screen-architect`,
    title: `End-Screen Architect`,
    status: `verified`,
    brief: `Generate an end-screen template image with placeholders for your videos and a subscribe button.`,
    next: `Check the result at player size.`,
    quick: `Pick a layout, describe the look, choose styles and colors, then generate an end-screen template image.`,
    beforeYouStart: `Add your Gemini key in Settings. Without it, the generate button is replaced by Missing API Key: Settings.`,
    steps: [
      { action: `Expand End-Screen Architect and open Concept and Layout. Select one of the six Layout Structures.`, result: `The chosen layout card turns orange. The layouts are 2 Videos, 1 Video + 1 Subscribe + 1 Video, 1 Subscribe + 1 Video, 1 Video + 1 Subscribe, 2 Videos (Stacked) + 1 Subscribe, and 1 Subscribe + 2 Videos (Stacked).` },
      { action: `Describe the overall visual theme in the box. Select Auto-Refine if you want the description rewritten.`, result: `The box shows the refined description. The button reads Refreshing while it works.` },
      { action: `Open Styles and choose up to four of the twelve styles.`, result: `Selected styles are highlighted. A fifth choice is ignored until you clear one.` },
      { action: `Open Text and Copy and enter a title and a subtitle.`, result: `Both lines are sent with the design request.` },
      { action: `Open Palette and set Color 1 and Color 2. Add up to three optional colors.`, result: `The generated design is asked to use only these colors.` },
      { action: `Select Generate Template.`, result: `The button reads Creating, then the image appears in the large canvas. The button stays disabled while the theme box is empty.` },
      { action: `Select any thumbnail above the form to bring back an earlier result.`, result: `The canvas and the theme box both return to that version.` },
    ],
    mistakes: [
      `Leaving the theme box empty. Nothing generates without it.`,
      `Expecting uploaded reference images to change the result. See the note below.`,
      `Forgetting the API key, then looking for the Generate Template button.`,
    ],
    related: [`Thumbnail Studio`, `Video Publisher`],
    pending: `The Images section accepts reference images, but the generate call does not send them. Confirm whether this is intended before documenting it as a control. The help library says this tool also writes an outro. No outro control exists in the component, so correct the library entry or add the feature. Layout, styles and palette are sent as written requirements in the prompt. History lasts only while the page is open.`,
    technical: `Generation uses generateEndScreenImage at 16:9, 1K. Concept refinement uses generateEndScreenConcept.`,
    verifiedAgainst: `src/components/EndScreenTool.tsx, ${VERIFIED_ON}`,
  },
  briefOnly(
    `pre-launch-priming`,
    `Pre-Launch Priming`,
    `Plan rollout teasers and warm-up posts before publishing.`,
    `Work backward from the publish date.`,
    `Tutorial not written. Read src/components/PreLaunchPriming.tsx first.`,
  ),
  {
    id: `hook-generator`,
    title: `Hook Generator`,
    status: `verified`,
    brief: `Generate hook options from an idea or a script intro.`,
    next: `Test the first ten seconds against the promise.`,
    quick: `Paste your script intro and get several hook options, each with the opening line and instructions for assembling it.`,
    beforeYouStart: `Have your script intro or concept ready. Hook Generator works on the opening, not the whole script.`,
    steps: [
      { action: `Open Studio Hub and expand Hook Generator.`, result: `An Input Data section appears on the left and a Ready to Tune panel on the right.` },
      { action: `Paste your intro or concept into Script Intro / Concept.`, result: `The Generate Hooks button becomes available. It stays disabled while the box is empty.` },
      { action: `Select Generate Hooks.`, result: `The button reads Tuning Hooks and the right panel shows Analyzing Retention Patterns.` },
      { action: `Read each hook card.`, result: `The header shows the hook style and a one-line explanation. The Script holds the opening line. Assembly Instructions explains how to build the hook.` },
      { action: `Choose one hook and rewrite your intro with it.`, result: `Your first ten seconds open with the hook and still deliver what the title promises.` },
    ],
    sections: [
      { title: `Where the output goes`, text: `Each hook is saved as a candidate hook in your assets. When a project is active, the hooks attach to that project's content build.` },
      { title: `Reflection`, text: `A reflection prompt from Brain appears under the results.` },
    ],
    mistakes: [
      `Pasting the full script. Paste the intro only.`,
      `Generating with an empty box. A message asks you to enter a script intro first.`,
      `Seeing a failure message. Run Generate Hooks again.`,
    ],
    example: `Most people edit their videos in the wrong order. Today I will show you the three-pass edit that cut my editing time in half.`,
    related: [`Script Architect`, `Thumbnail Studio`],
    technical: `Calls the Gemini service with the intro text and Brain context. Image and video generation handlers exist in the component but are not shown in the interface, so they are not documented.`,
    verifiedAgainst: `src/views/HookGenerator.tsx, ${VERIFIED_ON}`,
  },
  briefOnly(
    `tactics-engine`,
    `Tactics Engine`,
    `Turn channel evidence into a ranked set of tactics.`,
    `Pick one tactic you can finish this week.`,
    `Tutorial not written. Read src/views/ActionableTactics.tsx first. Section to document: Strategy Params.`,
  ),
  {
    id: `script-architect`,
    title: `Script Architect`,
    status: `verified`,
    brief: `Assemble a script from your own pieces, marking each as Lock, Improve or Inspire.`,
    next: `Fill only the fields you have; every field is optional.`,
    quick: `Fill in any pieces you have, set a target length, and assemble a timed script with visuals. Every field is optional.`,
    beforeYouStart: `You need nothing but a topic. Everything you add narrows the result. Everything you leave empty is inferred.`,
    steps: [
      { action: `Expand Script Architect.`, result: `Inputs appear on the left and Assemble on the right.` },
      { action: `Open The Brief. Enter Topic, Angle, Channel niche and Ideal audience. Choose Tone / voice and Goal / CTA.`, result: `Empty fields are filled in by the engine.` },
      { action: `Open Format and Pacing. Set Target length with the minus and plus buttons (1 to 90 minutes), choose a Pacing option, and turn Hook and Outro / CTA on or off.`, result: `The Words, WPM and Sections tiles update as you change the length.` },
      { action: `Open Chapter Builder and select Add chapter for each part. Name it, describe it and set its runtime weight. Use the arrows to reorder.`, result: `Each chapter shows its word count and time. A larger weight gives it more of the body.` },
      { action: `Open References and add a link and notes for each source.`, result: `With no references, the script avoids specific statistics and quotes.` },
      { action: `Open Your Script Pieces and select Add script piece. Label it and choose a mode: Lock keeps it word-for-word, Improve rewrites it, Inspire uses it as direction only. Use Pin to section to attach it to a chapter.`, result: `The piece header takes the color of its mode.` },
      { action: `In Assemble, check the timeline bar, then select Assemble Script.`, result: `Allocated and target time show under the bar with the headroom. The status line reports progress and the results appear below.` },
      { action: `Open Assumptions and Grounding and Visual Outline.`, result: `You see what the engine inferred, which claims your references did not support, and the section skeleton before the prose.` },
    ],
    sections: [
      { title: `Script Vault`, text: `Your work autosaves as you type. Name a draft and select Save to keep a copy. Select New to clear the workspace. Saved drafts stay untouched. Select a saved draft to load it, or the trash button to delete it.` },
      { title: `Locked pieces over budget`, text: `If locked pieces exceed the word budget, a warning appears. Raise the target length or switch a piece from Lock to Improve.` },
    ],
    mistakes: [
      `Marking too many pieces Lock. Locked words count against the budget.`,
      `Treating the Inferred for you items as facts. Check each one.`,
    ],
    related: [`Hook Generator`, `Storyboard Studio`],
    pending: `Document the Full Script, Length Check and Visual Suggestions result sections and the import control. Read the rest of src/views/ScriptArchitect.tsx.`,
    technical: `State and assembly live in src/features/script-architect/useScriptArchitect. Time budgeting uses src/services/scriptBudget.`,
    verifiedAgainst: `src/views/ScriptArchitect.tsx (input sections and Assemble), ${VERIFIED_ON}`,
  },
]

const PROJECTS_ENTRIES: readonly GuideEntry[] = [
  {
    id: `project-builder`,
    title: `Project Builder`,
    status: `verified`,
    brief: `Plan your channel and build one video's content from idea through publishing.`,
    next: `Set the deadline, then build the checklist.`,
    quick: `Choose Project or Channel scope. In Project scope, pick a project and fill in its identity, brief, package and assets.`,
    steps: [
      { action: `Use the Project and Channel toggle in the header.`, result: `Project scope works on one video. Channel scope works on channel tasks and goals, using your connected channel profile and Brain context.` },
      { action: `In Project scope, choose a project in Active project, or select New.`, result: `The builder shows that project. After you create one, it switches to Project scope.` },
      { action: `With no project, select Create project.`, result: `The message Create a project to start a content build is replaced by the project form.` },
      { action: `Open Project Identity. Set the Project name and Publish target. Choose a Format and a Status. Pick one of the twelve colors.`, result: `Formats are long-form video, YouTube Short, live or premiere, and other. Statuses run from ideation to published. The color becomes this project's module color.` },
      { action: `Open Video Package.`, result: `It holds the working title, tags, description, script and notes for the video.` },
      { action: `Open Asset Engine and choose Simple or Full.`, result: `Simple shows lifecycle controls. Full shows the complete content build asset system.` },
    ],
    mistakes: [
      `Changing Status without changing the publish target, so the board and your plan disagree.`,
      `Working in Channel scope when you meant to edit one video.`,
    ],
    related: [`Project Board`, `Script Architect`],
    pending: `Document Project Build command, Schedule Context, Project Brief, Packaging, the planning subtoolboxes, Publishing Package and the Channel scope subtoolboxes.`,
    technical: `Each project receives a content build identity when it is opened.`,
    verifiedAgainst: `src/components/projects/ProjectBuilder.tsx and ProjectBuilderModule.tsx (page-level controls, Project Identity, Video Package, Asset Engine), ${VERIFIED_ON}`,
  },
  {
    id: `project-board`,
    title: `Project Board`,
    status: `drafted`,
    brief: `Track production stages and schedule publication dates.`,
    next: `Use Board for stages and Calendar for dates.`,
    quick: `Switch between Board and Calendar in the header. Board tracks pipeline stages. Calendar schedules publishing.`,
    steps: [
      { action: `Find the Board and Calendar toggle in the Project Board header.`, result: `One of the two views is highlighted.` },
      { action: `Choose Board.`, result: `You see your projects by production stage.` },
      { action: `Choose Calendar.`, result: `You see the publishing schedule. Selecting a project from it opens that project.` },
    ],
    pending: `Document stage names, how cards move and how dates are set. Read EmbeddedProjectKanbanWorkspace.tsx and EmbeddedPublishingSchedule.tsx.`,
    verifiedAgainst: `src/components/projects/ProjectBoardWorkspace.tsx (toggle only), ${VERIFIED_ON}`,
  },
  briefOnly(
    `storyboard-studio`,
    `Storyboard Studio`,
    `Turn a script into scenes, shots and a visual plan.`,
    `Lock the script before storyboarding.`,
    `Tutorial not written. It opens collapsed on the Projects page. Sections to document: The Blueprint, The Oracle, Visual Canvas.`,
  ),
]

export const GUIDE_PAGE_MODULES: readonly GuidePageModule[] = [
  {
    id: `studio`,
    title: `Studio`,
    route: `/studio`,
    overview: {
      whatItIs: `Studio Hub is where you make and ship a video. It holds fifteen tools in one collapsible stack, grouped by job: manage published videos, shape the concept and script, direct and package the video, and keep viewers engaged around launch.`,
      howToUse: `Pick the job first, then open the tool that does it. Each tool opens in its own section, so you can keep one open at a time and collapse the rest.`,
      function: `It turns a finding or an idea into a finished, packaged video and supports the days around the launch.`,
    },
    entries: STUDIO_ENTRIES,
  },
  {
    id: `projects`,
    title: `Projects`,
    route: `/projects`,
    overview: {
      whatItIs: `Projects is the planning and tracking page. Project Builder holds your channel planning and the content for one video from idea through publishing. Project Board shows where each project sits in production and holds the page's only publishing calendar. Storyboard Studio shapes the visual story before editing.`,
      howToUse: `Create or pick a project in Project Builder. Fill in its identity, brief and package. Use Project Board to move it through stages and set its date. Open Storyboard Studio when you are ready to plan scenes.`,
      function: `It keeps every video's plan, dates and handoffs in one place.`,
    },
    entries: PROJECTS_ENTRIES,
  },
]
