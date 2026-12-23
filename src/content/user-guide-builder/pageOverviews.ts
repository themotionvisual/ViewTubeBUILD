import type { GuidePageModule } from "./index"

type Overview = GuidePageModule["overview"]

const page = (whatItIs: string, howToUse: string, fn: string): Overview => ({ whatItIs, howToUse, function: fn })

/** Page overviews drafted from the page registry. None are checked against the page source yet. */
export const PAGE_OVERVIEWS: Readonly<Record<string, Overview>> = {
  "/": page(
    `The Dashboard is your starting page. It puts widgets for your channel on one screen.`,
    `Scan the widgets, then open the page or tool that a widget points to.`,
    `It shows where your channel stands and sends you to the right tool for the next step.`,
  ),
  "/performance": page(
    `Performance Hub collects how your channel and videos are performing.`,
    `Open the section for the result you want to review, then compare it with your earlier results.`,
    `It shows what is working so you can decide what to make next.`,
  ),
  "/local-analytics": page(
    `Analytics is your main analytics page. The addresses /analytics and /vt-sync-local open the same page.`,
    `Choose the measure you want to study and read it against a period you know.`,
    `It turns your channel data into numbers and charts you can act on.`,
  ),
  "/graphs": page(
    `Graphs shows your channel data as charts.`,
    `Pick a chart, read the trend, then open the page that explains it.`,
    `It helps you see change over time at a glance.`,
  ),
  "/graphs/shorts-retention": page(
    `Shorts Retention charts how viewers keep watching your Shorts.`,
    `Open a Short's chart and find where viewers leave.`,
    `It shows which moments hold viewers in short videos.`,
  ),
  "/intelligence": page(
    `Intelligence Hub gathers analysis and recommendations drawn from your channel data.`,
    `Read a finding, check the evidence behind it, then take it to a tool in Studio Hub.`,
    `It turns data into the next thing to try.`,
  ),
  "/research-lab": page(
    `Research Lab is the page for researching before you make a video.`,
    `Start with a question about your topic or audience, then collect what you find.`,
    `It helps you decide what to make from evidence instead of guesses.`,
  ),
  "/strategy": page(
    `Strategy is where you plan the direction of your channel.`,
    `Set your goals first, then check that your next videos support them.`,
    `It keeps single videos tied to a larger plan.`,
  ),
  "/algorithm-architect": page(
    `Algorithm Architect is a planning tool for how your videos reach viewers.`,
    `Describe your video and your goal, then read the plan it returns.`,
    `It helps you shape a video for discovery before you publish.`,
  ),
  "/packaging-lab-pro": page(
    `Packaging Lab Pro is for packaging a video, so its title and thumbnail work together.`,
    `Build your options side by side, then choose the pair that promises the most.`,
    `It helps you decide how a video is presented before it goes live.`,
  ),
  "/seo-generator": page(
    `SEO Generator writes search-focused metadata for a video.`,
    `Enter your topic, review the options it returns and keep the ones that match your video.`,
    `It helps people find your video in search.`,
  ),
  "/editor": page(
    `Editor is the page where you edit video.`,
    `Open a project, make your edits, then export the result.`,
    `It takes you from raw footage to a finished video.`,
  ),
  "/vault": page(
    `Vault is where your saved assets live, such as images, video, audio and documents.`,
    `Browse or search your assets, then open one to use it.`,
    `It keeps your creative files in one place for every tool to use.`,
  ),
  "/resources": page(
    `Resource Library holds source-grounded creator guides, references, playbooks and reusable learning resources.`,
    `Find a resource for the job you are doing, then follow it step by step.`,
    `It teaches you how to do the work, separate from the tools that do it.`,
  ),
  "/ai-brain": page(
    `AI Brain is the page for Brain, which holds the context about your channel that other tools use.`,
    `Review what Brain knows, correct anything wrong, then use the tools.`,
    `It makes every tool answer with your channel in mind.`,
  ),
  "/brain-controls": page(
    `Brain Controls is the settings page for Brain.`,
    `Change a setting, then check how Brain's answers change.`,
    `It lets you control how Brain behaves.`,
  ),
  "/account": page(
    `Account shows your ViewTube account.`,
    `Open it to review your details.`,
    `It is the home for your account information.`,
  ),
  "/account/connect": page(
    `Connect Account links your YouTube channel to ViewTube.`,
    `Start the connection and approve access when YouTube asks.`,
    `It lets tools such as Comment Responder read and act on your channel.`,
  ),
  "/settings": page(
    `Settings holds your preferences and your connection keys, such as your Gemini key.`,
    `Add or change a value, then return to the tool you were using.`,
    `It is where tools that need a key get theirs.`,
  ),
  "/subscribe": page(
    `Subscribe is where you manage your ViewTube plan.`,
    `Compare the plans and choose one.`,
    `It controls what you can use.`,
  ),
  "/data-transparency": page(
    `Data & Privacy explains what data ViewTube uses and how.`,
    `Read a section to learn what is collected and what you control.`,
    `It lets you decide with full information.`,
  ),
  "/user-guide": page(
    `User Guide is the guide to ViewTube for creators.`,
    `Find your page, then open the tool you need and follow its steps.`,
    `It teaches each page and tool in plain language.`,
  ),
  "/about": page(
    `About describes ViewTube and what it is for.`,
    `Read it to learn what ViewTube does.`,
    `It tells new visitors what ViewTube is.`,
  ),
  "/development": page(
    `Development is the developer workbench: component libraries and a complete route directory.`,
    `Open a section to browse a component, a route or the guide builder.`,
    `It supports the people building ViewTube. It is not part of the creator experience.`,
  ),
  "/hook-generator": page(
    `Hook Generator opens on its own page. The same tool also sits in Studio Hub.`,
    `Open the tool entry below and follow its steps.`,
    `It turns a script intro into hook options.`,
  ),
  "/script-architect": page(
    `Script Architect opens on its own page. The same tool also sits in Studio Hub.`,
    `Open the tool entry below and follow its steps.`,
    `It assembles a timed script from the pieces you have.`,
  ),
  "/video-publisher": page(
    `Video Publisher opens on its own page. The same tool also sits in Studio Hub.`,
    `Open the tool entry below.`,
    `It packages a video with its metadata and checklist for publishing.`,
  ),
  "/thumbnail-studio": page(
    `Thumbnail Studio opens on its own page. The same tool also sits in Studio Hub.`,
    `Open the tool entry below.`,
    `It builds thumbnail concepts with overlay text and visual direction.`,
  ),
  "/video-manager": page(
    `Video Manager opens on its own page. The same tool also sits in Studio Hub.`,
    `Open the tool entry below.`,
    `It finds, filters and manages published videos and their settings.`,
  ),
  "/media-analyzer": page(
    `Media Analyzer opens on its own page. The same analysis tool also sits in Studio Hub as Content Analysis.`,
    `Open the tool entry below.`,
    `It analyzes a script or video file for pacing and retention problems.`,
  ),
  "/storyboard-studio": page(
    `Storyboard Studio opens on its own page. The same tool also sits on the Projects page.`,
    `Open the tool entry below.`,
    `It turns a script into scenes, shots and a visual plan.`,
  ),
}

/** Pages that show an existing tool entry instead of new copy. */
export const PAGE_TOOL_LINKS: Readonly<Record<string, readonly string[]>> = {
  "/hook-generator": ["hook-generator"],
  "/script-architect": ["script-architect"],
  "/video-publisher": ["video-publisher"],
  "/thumbnail-studio": ["thumbnail-studio"],
  "/video-manager": ["video-manager"],
  "/storyboard-studio": ["storyboard-studio"],
  "/media-analyzer": ["content-analysis"],
}
