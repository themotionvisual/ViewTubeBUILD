import React from "react"
import { useNavigate } from "react-router-dom"
import {
  Activity,
  BookOpen,
  Brain,
  Cable,
  Compass,
  Database,
  FolderKanban,
  MessageSquare,
  Search,
  Settings2,
  Sparkles,
  Wrench,
} from "lucide-react"
import { StudioInterModule, StudioSplitTwoLineButton } from "../studio-ui"
import { TOOLBOX_PALETTE } from "../styles/toolboxPalette"

type BrainDestination = {
  title: string
  description: string
  firstLine: string
  secondLine: string
  path: string
  icon: React.ReactNode
  palette: number
}

const DESTINATIONS: Array<{ title: string; description: string; items: BrainDestination[] }> = [
  {
    title: "WORK WITH YOUR BRAIN",
    description: "Ask questions, explore capabilities and work through ideas with your AI partner.",
    items: [
      { title: "Brain conversation", description: "Think, plan, create and solve problems in one continuous workspace.", firstLine: "OPEN", secondLine: "BRAIN CHAT", path: "/ai-brain", icon: <MessageSquare aria-hidden="true" />, palette: 5 },
      { title: "Capability discovery", description: "Explore practical ways Brain can help with your channel, plans and creative work.", firstLine: "DISCOVER", secondLine: "WHAT BRAIN CAN DO", path: "/brain/toolbox/capabilities", icon: <Sparkles aria-hidden="true" />, palette: 7 },
      { title: "Tools & workflows", description: "Open the tools and specialist workspaces available in ViewTube.", firstLine: "EXPLORE", secondLine: "TOOLS & WORKFLOWS", path: "/tools", icon: <Wrench aria-hidden="true" />, palette: 8 },
      { title: "Research & evidence", description: "Explore what your Brain can help with through research, source discovery and grounded answers.", firstLine: "OPEN", secondLine: "RESEARCH", path: "/research-lab", icon: <Search aria-hidden="true" />, palette: 9 },
    ],
  },
  {
    title: "TEACH & PERSONALIZE",
    description: "Choose what your Brain can use and how it should work with your information.",
    items: [
      { title: "Knowledge & memory", description: "Review creator context and the information available to support Brain responses.", firstLine: "REVIEW", secondLine: "BRAIN CONTEXT", path: "/brain/toolbox/knowledge", icon: <BookOpen aria-hidden="true" />, palette: 11 },
      { title: "Personalization", description: "Choose how your Brain works with your information, learning choices and approvals.", firstLine: "MANAGE", secondLine: "PREFERENCES", path: "/brain-controls", icon: <Settings2 aria-hidden="true" />, palette: 3 },
      { title: "Connected services", description: "Connect the services you want your Brain to use, with access you control.", firstLine: "MANAGE", secondLine: "CONNECTIONS", path: "/account/connect", icon: <Cable aria-hidden="true" />, palette: 1 },
    ],
  },
  {
    title: "YOUR CREATOR WORKSPACE",
    description: "Bring Brain assistance into the work and information you already manage in ViewTube.",
    items: [
      { title: "Channel insights", description: "Explore channel performance and the analytics available to your workspace.", firstLine: "VIEW", secondLine: "ANALYTICS", path: "/analytics", icon: <Activity aria-hidden="true" />, palette: 6 },
      { title: "Projects", description: "Continue work across your projects and their connected content.", firstLine: "OPEN", secondLine: "PROJECTS", path: "/projects", icon: <FolderKanban aria-hidden="true" />, palette: 8 },
      { title: "Knowledge sources", description: "Explore the research and source material available across your workspace.", firstLine: "EXPLORE", secondLine: "SOURCES", path: "/research-lab", icon: <Database aria-hidden="true" />, palette: 4 },
    ],
  },
]

const controlAccent = (index: number): React.CSSProperties =>
  ({ "--vt-studio-control-accent": TOOLBOX_PALETTE[index % TOOLBOX_PALETTE.length] }) as React.CSSProperties

const DestinationButton: React.FC<{ item: BrainDestination }> = ({ item }) => {
  const navigate = useNavigate()
  return (
    <article className="min-w-0">
      <div className="mb-1 flex min-w-0 items-center gap-2">
        <span className="grid h-7 w-7 shrink-0 place-items-center border-2 border-black bg-white" aria-hidden="true">{item.icon}</span>
        <div className="min-w-0">
          <h3 className="truncate text-[11px] font-[1000] uppercase tracking-wide">{item.title}</h3>
          <p className="text-[10px] font-semibold leading-4 text-black/65">{item.description}</p>
        </div>
      </div>
      <StudioSplitTwoLineButton
        type="button"
        sizeVariant="standard"
        icon={item.icon}
        iconSizeVariant="large"
        firstLine={item.firstLine}
        secondLine={item.secondLine}
        className="w-full"
        data-vt-brain-destination={item.path}
        style={controlAccent(item.palette)}
        onClick={() => navigate(item.path)}
      />
    </article>
  )
}

export const BrainUserToolbox: React.FC = () => {
  const navigate = useNavigate()
  return (
    <main data-vt-brain-user-toolbox="true" className="mx-auto flex w-full min-w-0 max-w-[1440px] flex-col gap-4 px-2 pb-12 sm:px-4">
      <header className="min-w-0 border-[3px] border-black bg-[#CCFF00] p-4 shadow-[5px_5px_0_0_#000] sm:p-6">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center border-[3px] border-black bg-white"><Brain size={28} strokeWidth={3} aria-hidden="true" /></span>
          <div className="min-w-0">
            <p className="text-[10px] font-[1000] uppercase tracking-[0.2em]">VIEWTUBE BRAIN</p>
            <h1 className="break-words text-3xl font-[1000] uppercase leading-[0.95] tracking-[-0.055em] sm:text-5xl">YOUR AI WORKSPACE</h1>
            <p className="mt-2 max-w-3xl text-sm font-bold leading-5">A place to think, create, research and manage the information your Brain can use. Start a conversation or choose an area to work in.</p>
          </div>
        </div>
        <div className="mt-4">
          <StudioSplitTwoLineButton
            type="button"
            sizeVariant="standard"
            icon={<Sparkles aria-hidden="true" />}
            iconSizeVariant="large"
            firstLine="START A"
            secondLine="CONVERSATION"
            className="w-full sm:max-w-[360px]"
            data-vt-brain-destination="/ai-brain"
            style={controlAccent(0)}
            onClick={() => navigate("/ai-brain")}
          />
        </div>
      </header>

      <StudioInterModule
        title="START HERE"
        description="What would you like to work on?"
        startIcon={<Compass size={18} aria-hidden="true" />}
        sizeVariant="supreme"
        defaultOpen
        collapsible={false}
      >
        <div className="grid min-w-0 gap-2 p-2 sm:p-3">
          <p className="text-xs font-semibold leading-5">Your Brain can help you plan content, explore your channel, investigate questions and organize creative work. Tell it what you want to accomplish in your own words.</p>
          <StudioSplitTwoLineButton
            type="button"
            sizeVariant="standard"
            icon={<MessageSquare aria-hidden="true" />}
            iconSizeVariant="large"
            firstLine="OPEN"
            secondLine="BRAIN CHAT"
            className="w-full"
            data-vt-brain-destination="/ai-brain"
            style={controlAccent(5)}
            onClick={() => navigate("/ai-brain")}
          />
        </div>
      </StudioInterModule>

      {DESTINATIONS.map((group, groupIndex) => (
        <StudioInterModule
          key={group.title}
          title={group.title}
          description={group.description}
          startIcon={groupIndex === 0 ? <Wrench size={18} aria-hidden="true" /> : groupIndex === 1 ? <BookOpen size={18} aria-hidden="true" /> : <FolderKanban size={18} aria-hidden="true" />}
          sizeVariant="supreme"
          defaultOpen
        >
          <div className="grid min-w-0 grid-cols-1 gap-3 p-2 sm:grid-cols-2 sm:p-3 lg:grid-cols-3">
            {group.items.map((item) => <DestinationButton key={item.title} item={item} />)}
          </div>
        </StudioInterModule>
      ))}

      <StudioInterModule
        title="YOUR BRAIN, YOUR CHOICES"
        description="Understand and control how your information is used."
        startIcon={<Settings2 size={18} aria-hidden="true" />}
        sizeVariant="standard"
        defaultOpen
      >
        <div className="grid min-w-0 gap-2 p-3">
          <p className="text-xs font-semibold leading-5">You remain in control of personalization, connected services and approvals for external actions. A connected service or available capability does not automatically mean every action is enabled.</p>
          <StudioSplitTwoLineButton
            type="button"
            sizeVariant="standard"
            icon={<Settings2 aria-hidden="true" />}
            iconSizeVariant="large"
            firstLine="MANAGE"
            secondLine="BRAIN SETTINGS"
            className="w-full sm:max-w-[360px]"
            data-vt-brain-destination="/brain-controls"
            style={controlAccent(3)}
            onClick={() => navigate("/brain-controls")}
          />
        </div>
      </StudioInterModule>
    </main>
  )
}

export default BrainUserToolbox
