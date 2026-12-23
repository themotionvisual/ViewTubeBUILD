import React, { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowRight, BarChart3, BookOpen, Clapperboard, Compass, Search, Target } from "lucide-react"
import { BRAIN_CAPABILITY_REGISTRY } from "../services/brain/BrainCapabilityRegistry"
import { capabilityPromptFor, filterBrainCapabilities } from "../components/brain/BrainCapabilityBrowser"
import { StudioInterModule, StudioSplitTwoLineButton, StudioTextInput } from "../studio-ui"

const PRESENTATION: Record<string, { title: string; description: string; group: string }> = {
  "channel-profile": { title: "Understand your channel", description: "Bring your channel identity, topics and goals into the conversation.", group: "Understand your channel" },
  "signal-anomaly-intelligence": { title: "Spot unusual changes", description: "Investigate meaningful shifts in the channel information available to Brain.", group: "Understand your channel" },
  "statistics-intelligence": { title: "Make sense of your numbers", description: "Explore performance measures, coverage and what the available data can support.", group: "Understand your channel" },
  "algorithm-intelligence": { title: "Explore channel opportunities", description: "Connect channel patterns and current priorities to useful next steps.", group: "Understand your channel" },
  "analytics-diagnosis": { title: "Diagnose performance", description: "Look for explanations in the channel and video performance information available.", group: "Understand your channel" },
  "top-performer-mining": { title: "Learn from your strongest videos", description: "Look for repeatable patterns in videos with proven performance.", group: "Understand your channel" },
  "audience-promise": { title: "Clarify your audience promise", description: "Connect your topics and formats to a clear payoff for viewers.", group: "Plan your next move" },
  "goal-coach": { title: "Work toward your goals", description: "Shape recommendations around the outcome you have said matters.", group: "Plan your next move" },
  "daily-oracle": { title: "Choose today's priority", description: "Find one priority, one quick win and one measurable action.", group: "Plan your next move" },
  "niche-knowledge": { title: "Explore your niche", description: "Add relevant public subject knowledge to a channel-aware discussion.", group: "Plan your next move" },
  "current-grounding": { title: "Research what's current", description: "Bring current public information into timely questions when needed.", group: "Plan your next move" },
  "seo-opportunity": { title: "Find search opportunities", description: "Explore channel-relevant topics, titles and search angles.", group: "Create better content" },
  "content-generation": { title: "Create content drafts", description: "Prepare scripts, hooks, titles, descriptions, tags and other creator assets.", group: "Create better content" },
  "journal-memory": { title: "Keep useful context", description: "Use confirmed notes, preferences, style and decisions in future work.", group: "Keep your Brain in context" },
}

const GROUPS = [
  { title: "Understand your channel", description: "Get clearer about performance, audience and the signals in your channel.", icon: <BarChart3 aria-hidden="true" /> },
  { title: "Plan your next move", description: "Turn goals, audience understanding and research into a useful direction.", icon: <Target aria-hidden="true" /> },
  { title: "Create better content", description: "Move from an idea to a stronger, more complete creator asset.", icon: <Clapperboard aria-hidden="true" /> },
  { title: "Keep your Brain in context", description: "Bring confirmed knowledge and decisions into your ongoing work.", icon: <BookOpen aria-hidden="true" /> },
]

export const BrainCapabilityWorkspace: React.FC = () => {
  const navigate = useNavigate()
  const [query, setQuery] = useState("")
  const capabilities = useMemo(
    () => filterBrainCapabilities(BRAIN_CAPABILITY_REGISTRY, query),
    [query],
  )
  const grouped = GROUPS.map(group => ({
    ...group,
    items: capabilities.filter(capability => PRESENTATION[capability.id]?.group === group.title),
  })).filter(group => group.items.length > 0)

  const prepare = (capability: typeof BRAIN_CAPABILITY_REGISTRY[number]) => {
    navigate(`/ai-brain?draft=${encodeURIComponent(capabilityPromptFor(capability))}`)
  }

  return (
    <main data-vt-brain-capability-workspace="true" className="mx-auto grid w-full min-w-0 max-w-[1440px] gap-4 px-2 pb-12 sm:px-4">
      <header className="grid min-w-0 gap-2 border-[3px] border-black bg-[#CCFF00] p-4 shadow-[5px_5px_0_0_#000] sm:p-6">
        <p className="text-[10px] font-[1000] uppercase tracking-[0.18em]">VIEWTUBE BRAIN / YOUR WORKSPACE</p>
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center border-[3px] border-black bg-white"><Compass size={24} aria-hidden="true" /></span>
          <div className="min-w-0">
            <h1 className="text-2xl font-[1000] uppercase leading-none tracking-tight sm:text-4xl">What can Brain help you do?</h1>
            <p className="mt-2 max-w-3xl text-sm font-bold leading-5">Explore practical ways to work with your channel, plan your next move and create. Choose a starting point and Brain will help you shape the request.</p>
          </div>
        </div>
      </header>

      <section className="grid min-w-0 gap-2" aria-label="Search Brain help">
        <label htmlFor="brain-capability-search" className="text-[10px] font-[1000] uppercase tracking-wide">FIND A WAY TO WORK</label>
        <StudioTextInput
          id="brain-capability-search"
          data-vt-brain-capability-search="true"
          type="search"
          sizeVariant="standard"
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="Search what you want help with"
          aria-label="Search what you want help with"
          className="w-full min-w-0"
        />
        <p className="text-xs font-semibold leading-5" role="status" aria-live="polite">{capabilities.length} ways to get started. Choose one to prepare a request in Brain chat.</p>
      </section>

      {grouped.map(group => (
        <StudioInterModule
          key={group.title}
          title={group.title}
          description={group.description}
          startIcon={group.icon}
          sizeVariant="supreme"
          defaultOpen
        >
          <div className="grid min-w-0 grid-cols-1 gap-3 p-2 sm:grid-cols-2 sm:p-3 xl:grid-cols-3">
            {group.items.map(capability => {
              const presentation = PRESENTATION[capability.id]
              return (
                <article key={capability.id} className="grid min-w-0 content-start gap-2 border-2 border-black bg-white p-3">
                  <h2 className="text-sm font-[1000] uppercase leading-4">{presentation.title}</h2>
                  <p className="min-h-10 text-xs font-semibold leading-5 text-black/70">{presentation.description}</p>
                  <StudioSplitTwoLineButton
                    type="button"
                    sizeVariant="standard"
                    icon={<ArrowRight aria-hidden="true" />}
                    firstLine="PREPARE"
                    secondLine="REQUEST"
                    data-vt-brain-capability-action="true"
                    className="w-full"
                    onClick={() => prepare(capability)}
                  />
                </article>
              )
            })}
          </div>
        </StudioInterModule>
      ))}

      {grouped.length === 0 ? (
        <p className="border-2 border-black bg-white p-4 text-sm font-bold" role="status">No matches. Try a different topic or goal.</p>
      ) : null}

      <aside className="grid min-w-0 gap-2 border-2 border-black bg-white p-3">
        <h2 className="text-sm font-[1000] uppercase">A note about availability</h2>
        <p className="text-xs font-semibold leading-5">The Brain checks your access and available information when you send a request. Some help depends on channel information, a project, or connected services. Nothing runs just because you open this page.</p>
        <StudioSplitTwoLineButton
          type="button"
          sizeVariant="standard"
          icon={<Search aria-hidden="true" />}
          firstLine="ASK"
          secondLine="BRAIN"
          className="w-full sm:max-w-[280px]"
          onClick={() => navigate("/ai-brain")}
        />
      </aside>
    </main>
  )
}

export default BrainCapabilityWorkspace
