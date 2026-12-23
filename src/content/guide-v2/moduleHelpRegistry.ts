/**
 * Help copy for Toolbox and SubToolbox `?` panels.
 *
 * The key is the pair of level and rendered module title. Copy lives here, not
 * in component props, so a module gains a help panel without every call site
 * repeating the same text. Source review copy:
 * docs/plans/HELP_COPY_LIBRARY_2026-12-18.md
 */
export type ModuleHelpLevel = "toolbox" | "subtoolbox"

export interface ModuleHelpEntry {
  level: ModuleHelpLevel
  title: string
  summary: string
  nextAction: string
  /** Guide article page id. Only set when the page has a rendered article. */
  guidePageId?: string
}

export const MODULE_HELP: readonly ModuleHelpEntry[] = Object.freeze([
  // Toolbox-level modules, user-facing.
  {
    level: "toolbox",
    title: "AI Brain",
    summary: "Ask Brain about your channel and keep the answer tied to the project you are working in.",
    nextAction: "Open the Create guide for prompt patterns and limits.",
    guidePageId: "create",
  },
  {
    level: "toolbox",
    title: "ViewTube Vault",
    summary: "Store and reuse creator assets so work survives tool and project changes.",
    nextAction: "Start with the asset library, then check asset health.",
    guidePageId: "create",
  },
  {
    level: "toolbox",
    title: "CHANNEL",
    summary: "Choose the channel and date window that every graph on this page should use.",
    nextAction: "Set the window first, then compare one graph at a time.",
    guidePageId: "analytics",
  },
  {
    level: "toolbox",
    title: "CHANNEL DATA",
    summary: "Older channel data panels kept for previous Performance Hub links.",
    nextAction: "Use Analytics for current data and open this only for archived views.",
    guidePageId: "analytics",
  },
  {
    level: "toolbox",
    title: "Comment Responder",
    summary: "Draft on-brand replies to comments and plan a pinned comment.",
    nextAction: "Review tone before posting and pin one comment per video.",
    guidePageId: "create",
  },
  {
    level: "toolbox",
    title: "Community Posts",
    summary: "Draft community tab posts that promote a video and keep engagement active.",
    nextAction: "Schedule posts around publishing, not after it.",
    guidePageId: "publish",
  },
  {
    level: "toolbox",
    title: "CONCEPT + SCENE STUDIO",
    summary: "Define the viewer promise, compare concepts and design scenes in one connected workflow.",
    nextAction: "Lock the creative direction before designing scenes.",
    guidePageId: "create",
  },
  {
    level: "toolbox",
    title: "CONTENT ANALYSIS",
    summary: "Analyze a script or video file for pacing and retention problems.",
    nextAction: "Fix the earliest drop-off before rewriting the ending.",
    guidePageId: "analytics",
  },
  {
    level: "toolbox",
    title: "DATA VISUALS",
    summary: "Configure the charts built from your synced channel data.",
    nextAction: "Pick metrics that answer one question at a time.",
    guidePageId: "analytics",
  },
  {
    level: "toolbox",
    title: "DATA VISUALS 2",
    summary: "Additional chart controls for the synced data workspace.",
    nextAction: "Check the dataset badge before comparing visuals.",
    guidePageId: "analytics",
  },
  {
    level: "toolbox",
    title: "End-Screen Architect",
    summary: "Design the end-screen flow and write an outro that sends viewers to the next video.",
    nextAction: "Preview the flow at player size.",
    guidePageId: "publish",
  },
  {
    level: "toolbox",
    title: "HOOK GENERATOR",
    summary: "Generate hook options from an idea or a script intro.",
    nextAction: "Test the first ten seconds against the promise.",
    guidePageId: "create",
  },
  {
    level: "toolbox",
    title: "INTELLIGENCE HUB",
    summary: "Configure the evidence, reports and signals shown in Intelligence Hub.",
    nextAction: "Open the underlying evidence before acting on a signal.",
    guidePageId: "analytics",
  },
  {
    level: "toolbox",
    title: "MASTER DATA TABLES",
    summary: "Inspect and export the source tables behind this page.",
    nextAction: "Confirm the date window before exporting.",
    guidePageId: "data",
  },
  {
    level: "toolbox",
    title: "METADATA MASTER",
    summary: "Generate, compare and package publication metadata before publishing.",
    nextAction: "Hand the package to Video Publisher and edit live videos in Video Manager.",
    guidePageId: "publish",
  },
  {
    level: "toolbox",
    title: "PRE-LAUNCH PRIMING",
    summary: "Plan rollout teasers and warm-up posts before publishing.",
    nextAction: "Work backward from the publish date.",
    guidePageId: "publish",
  },
  {
    level: "toolbox",
    title: "PROJECT PLANNING",
    summary: "Plan projects, dates and production steps in one place.",
    nextAction: "Set the deadline, then build the checklist.",
    guidePageId: "create",
  },
  {
    level: "toolbox",
    title: "RESOURCE LIBRARY",
    summary: "Browse creator-facing references stored as Markdown.",
    nextAction: "Search by the question you have, not the document name.",
    guidePageId: "help",
  },
  {
    level: "toolbox",
    title: "SCRIPT ARCHITECT",
    summary: "Assemble a script from your own pieces, marking each as Lock, Improve or Inspire.",
    nextAction: "Fill only the fields you have; every field is optional.",
    guidePageId: "create",
  },
  {
    level: "toolbox",
    title: "SEO GENERATOR",
    summary: "Create a metadata package with titles, descriptions, tags and packaging prompts.",
    nextAction: "Check the title promise against the script.",
    guidePageId: "publish",
  },
  {
    level: "toolbox",
    title: "STORYBOARD STUDIO",
    summary: "Turn a script into scenes, shots and a visual plan.",
    nextAction: "Lock the script before storyboarding.",
    guidePageId: "create",
  },
  {
    level: "toolbox",
    title: "SYNC CONTROL + PROGRESS",
    summary: "Run syncs and watch progress for the datasets this page needs.",
    nextAction: "Resolve the first failed step before retrying.",
    guidePageId: "data",
  },
  {
    level: "toolbox",
    title: "Tactics Engine",
    summary: "Turn channel evidence into a ranked set of tactics.",
    nextAction: "Pick one tactic you can finish this week.",
    guidePageId: "analytics",
  },
  {
    level: "toolbox",
    title: "THUMBNAIL STUDIO",
    summary: "Build thumbnail concepts with overlay text, visual direction and composition prompts.",
    nextAction: "Check legibility at feed size.",
    guidePageId: "create",
  },
  {
    level: "toolbox",
    title: "Video Director",
    summary: "Direct camera, image, motion, audio and graphics settings, or start with a brief.",
    nextAction: "Lock the brief before generating variants.",
    guidePageId: "create",
  },
  {
    level: "toolbox",
    title: "VIDEO MANAGER",
    summary: "Find, filter and manage published videos and their settings.",
    nextAction: "Changes here affect live videos immediately.",
    guidePageId: "publish",
  },
  {
    level: "toolbox",
    title: "VIDEO PUBLISHER",
    summary: "Package and publish a video with its metadata and checklist.",
    nextAction: "Resolve preflight blockers before scheduling.",
    guidePageId: "publish",
  },

  // SubToolbox sections with reviewed copy.
  {
    level: "subtoolbox",
    title: "CONCEPT FORGE",
    summary: "Define the viewer promise and the constraints for every generated direction.",
    nextAction: "Write the promise first, then generate directions.",
    guidePageId: "create",
  },
  {
    level: "subtoolbox",
    title: "DIRECTION DECK",
    summary: "Compare creative directions and choose the parent direction for every scene.",
    nextAction: "Select one direction before designing scenes.",
    guidePageId: "create",
  },
  {
    level: "subtoolbox",
    title: "PRODUCTION HANDOFF",
    summary: "Send the shared action packet and production context to the next tool.",
    nextAction: "Review the packet before navigating away.",
    guidePageId: "create",
  },
  {
    level: "subtoolbox",
    title: "SCENE DESIGN STUDIO",
    summary: "Design scenes as production blueprints with intent, shots, prompts and continuity.",
    nextAction: "Lock intent and continuity before generating prompts.",
    guidePageId: "create",
  },
  {
    level: "subtoolbox",
    title: "Widget Visibility",
    summary: "Choose which supported and preview widgets appear on the Dashboard.",
    nextAction: "Hide a widget here, then set its size on the Dashboard.",
    guidePageId: "start",
  },
  {
    level: "subtoolbox",
    title: "RESOURCE INDEX",
    summary: "Search creator references by question, task, topic or metric.",
    nextAction: "Start with your question, then narrow by learning path.",
    guidePageId: "help",
  },
  {
    level: "subtoolbox",
    title: "Advanced Account",
    summary: "Connection recovery controls separated from routine account settings.",
    nextAction: "Use recovery only after routine settings are ruled out.",
    guidePageId: "connect",
  },
  {
    level: "subtoolbox",
    title: "Creator Identity",
    summary: "Your ViewTube identity and the YouTube channel currently connected.",
    nextAction: "Confirm the connected channel before changing identity details.",
    guidePageId: "connect",
  },
  {
    level: "subtoolbox",
    title: "Public Channel Mode",
    summary: "Connect a public channel by handle without signing in or supplying an API key.",
    nextAction: "Use this for public page and RSS data only.",
    guidePageId: "connect",
  },
  {
    level: "subtoolbox",
    title: "API Key / BYOK",
    summary: "Use your own provider quota and billing for Gemini requests.",
    nextAction: "Use a restricted key and avoid shared devices.",
    guidePageId: "connect",
  },
  {
    level: "subtoolbox",
    title: "Creator Brain",
    summary: "Creator context that powers recommendations, packaging and coaching.",
    nextAction: "Review what Brain knows before relying on its advice.",
    guidePageId: "start",
  },
  {
    level: "subtoolbox",
    title: "Model Runtime",
    summary: "The current model selector and its runtime cost context.",
    nextAction: "Check cost and capability before switching models.",
    guidePageId: "start",
  },
  {
    level: "subtoolbox",
    title: "Change Plan",
    summary: "Compare and change your ViewTube plan one option at a time.",
    nextAction: "Review one plan before confirming the change.",
    guidePageId: "connect",
  },
  {
    level: "subtoolbox",
    title: "Plan + Credits",
    summary: "Plan state, credit capacity and secure billing actions.",
    nextAction: "Check remaining credits before starting a large run.",
    guidePageId: "connect",
  },
  {
    level: "subtoolbox",
    title: "Analytics Source",
    summary: "Choose where analytics and master tables read their data.",
    nextAction: "Confirm the source before comparing reports.",
    guidePageId: "data",
  },
  {
    level: "subtoolbox",
    title: "Danger Zone",
    summary: "Permanent account deletion, isolated behind a confirmation step.",
    nextAction: "Read the confirmation carefully; deletion is permanent.",
    guidePageId: "data",
  },
  {
    level: "subtoolbox",
    title: "Recovery",
    summary: "Local recovery controls separated from everyday data settings.",
    nextAction: "Try the least destructive recovery step first.",
    guidePageId: "data",
  },
  {
    level: "subtoolbox",
    title: "Help + Legal",
    summary: "Open the exact guide lane or policy you need without leaving Settings.",
    nextAction: "Open the page that matches your question.",
    guidePageId: "help",
  },
  {
    level: "subtoolbox",
    title: "System Readiness",
    summary: "Account, YouTube, billing and Creator Brain readiness in one check.",
    nextAction: "Fix the first incomplete check before using dependent tools.",
    guidePageId: "start",
  },
  {
    level: "subtoolbox",
    title: "Workspace Summary",
    summary: "A compact view of the values owned by creator, billing and data controls.",
    nextAction: "Open the control that owns the value you want to change.",
    guidePageId: "start",
  },
  {
    level: "subtoolbox",
    title: "Desktop Navigation",
    summary: "Choose the desktop navigation arrangement and optional keyboard behavior.",
    nextAction: "Choose an arrangement, then test it on this screen.",
    guidePageId: "start",
  },
  {
    level: "subtoolbox",
    title: "Mobile Navigation",
    summary: "Phone navigation controls that save screen space without changing your data.",
    nextAction: "Check the phone layout after changing navigation.",
    guidePageId: "start",
  },
  {
    level: "subtoolbox",
    title: "Quick Switcher",
    summary: "Global destination search plus local recent and pinned items.",
    nextAction: "Clear recent items if shared-device privacy matters.",
    guidePageId: "start",
  },
  {
    level: "subtoolbox",
    title: "Workspace Continuity",
    summary: "Choose which parts of the workspace remember position, focus and open state.",
    nextAction: "Disable restore for surfaces you want to open fresh.",
    guidePageId: "start",
  },
])

const keyFor = (level: ModuleHelpLevel, title: string) => `${level}:${title.trim().toLowerCase()}`

const MODULE_HELP_BY_KEY = new Map(
  MODULE_HELP.map((entry) => [keyFor(entry.level, entry.title), entry]),
)

export const moduleHelpFor = (
  level: ModuleHelpLevel,
  title: string,
): ModuleHelpEntry | undefined => MODULE_HELP_BY_KEY.get(keyFor(level, title))
