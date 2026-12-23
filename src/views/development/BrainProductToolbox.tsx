import React from "react"
import { Link } from "react-router-dom"
import {
  ArrowUpRight,
  BookOpen,
  Brain,
  Database,
  MessageSquareText,
  PlugZap,
  Search,
  SlidersHorizontal,
  Sparkles,
  Wrench,
} from "lucide-react"
import { StudioInterModule } from "../../studio-ui"

type Destination = {
  title: string
  description: string
  to: string
  icon: React.ReactNode
  action: string
}

const DestinationCard: React.FC<{ destination: Destination }> = ({ destination }) => (
  <Link
    to={destination.to}
    className="group flex min-h-[112px] min-w-0 items-start gap-3 border-2 border-black bg-white p-3 text-black shadow-[3px_3px_0_0_#000] transition-[background-color,transform,box-shadow] duration-150 hover:translate-x-[1px] hover:translate-y-[1px] hover:bg-[#EAF5FF] hover:shadow-[2px_2px_0_0_#000] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-black"
  >
    <span className="flex size-10 shrink-0 items-center justify-center border-2 border-black bg-[#CCFF00]">
      {destination.icon}
    </span>
    <span className="flex min-w-0 flex-1 flex-col gap-1">
      <span className="text-[12px] font-[1000] uppercase leading-4">{destination.title}</span>
      <span className="text-[10px] font-semibold leading-4 text-black/65">{destination.description}</span>
      <span className="mt-auto inline-flex items-center gap-1 pt-2 text-[9px] font-[1000] uppercase tracking-[0.08em]">
        {destination.action}
        <ArrowUpRight size={12} aria-hidden="true" />
      </span>
    </span>
  </Link>
)

const DestinationGroup: React.FC<{ title: string; destinations: Destination[] }> = ({ title, destinations }) => (
  <StudioInterModule
    title={title}
    sizeVariant="standard"
    collapsible
    defaultOpen
    className="w-full min-w-0"
  >
    <div className="grid w-full min-w-0 grid-cols-1 gap-2 p-2 sm:grid-cols-2">
      {destinations.map((destination) => (
        <DestinationCard key={destination.title} destination={destination} />
      ))}
    </div>
  </StudioInterModule>
)

/**
 * Product-facing Brain toolbox concept.
 *
 * This is a navigation and experience layer over existing canonical Brain
 * destinations. It deliberately does not create replacement chat, memory,
 * prompt, evidence, settings, or tool stores.
 */
export const BrainProductToolbox: React.FC = () => {
  const workDestinations: Destination[] = [
    {
      title: "Chat & workspace",
      description: "Think, plan, ask questions and continue your Brain conversations.",
      to: "/ai-brain",
      icon: <MessageSquareText size={19} strokeWidth={2.5} aria-hidden="true" />,
      action: "Start a conversation",
    },
    {
      title: "Capabilities",
      description: "Discover the kinds of work and assistance available from your Brain.",
      to: "/capabilities",
      icon: <Sparkles size={19} strokeWidth={2.5} aria-hidden="true" />,
      action: "Explore capabilities",
    },
    {
      title: "Prompts & instructions",
      description: "Open the Brain workspace to work with its prompt and instruction features.",
      to: "/ai-brain",
      icon: <BookOpen size={19} strokeWidth={2.5} aria-hidden="true" />,
      action: "Open prompt workspace",
    },
  ]

  const knowledgeDestinations: Destination[] = [
    {
      title: "Research & knowledge",
      description: "Research topics and bring useful information into your work.",
      to: "/research-lab",
      icon: <Search size={19} strokeWidth={2.5} aria-hidden="true" />,
      action: "Open research",
    },
    {
      title: "Evidence & sources",
      description: "Review information, source context and the data available to the Brain.",
      to: "/data-transparency",
      icon: <Database size={19} strokeWidth={2.5} aria-hidden="true" />,
      action: "Review information and sources",
    },
  ]

  const toolsDestinations: Destination[] = [
    {
      title: "Tools & workflows",
      description: "Explore available tools and the workspaces that help you get things done.",
      to: "/tools",
      icon: <Wrench size={19} strokeWidth={2.5} aria-hidden="true" />,
      action: "Explore available tools",
    },
    {
      title: "Connected services",
      description: "Connect the services and accounts used by your creator workspace.",
      to: "/account/connect",
      icon: <PlugZap size={19} strokeWidth={2.5} aria-hidden="true" />,
      action: "Manage connections",
    },
  ]

  const personalizationDestinations: Destination[] = [
    {
      title: "Brain preferences",
      description: "Manage your Brain preferences, behavior controls and data access.",
      to: "/brain-controls",
      icon: <SlidersHorizontal size={19} strokeWidth={2.5} aria-hidden="true" />,
      action: "Personalize your Brain",
    },
    {
      title: "Your creator workspace",
      description: "Return to your conversations, creator context and ongoing work.",
      to: "/ai-brain",
      icon: <Brain size={19} strokeWidth={2.5} aria-hidden="true" />,
      action: "Open the workspace",
    },
  ]

  return (
    <section
      aria-labelledby="brain-product-toolbox-title"
      data-vt-brain-product-toolbox="true"
      className="grid w-full min-w-0 gap-3"
    >
      <header className="grid w-full min-w-0 gap-3 border-[3px] border-black bg-[#CCFF00] p-4 shadow-[5px_5px_0_0_#000] sm:p-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-12 shrink-0 items-center justify-center border-[3px] border-black bg-white">
            <Brain size={27} strokeWidth={2.8} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[9px] font-[1000] uppercase tracking-[0.18em]">Your personal AI workspace</p>
            <h2 id="brain-product-toolbox-title" className="text-2xl font-[1000] uppercase leading-none tracking-[-0.04em] sm:text-3xl">
              YOUR AI BRAIN
            </h2>
          </div>
        </div>
        <p className="max-w-3xl text-[11px] font-bold leading-5 sm:text-xs">
          Work with, teach and configure your Brain from one place. Start a conversation, explore its capabilities, build knowledge and shape how it helps you.
        </p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Link
            to="/ai-brain"
            className="flex min-h-11 items-center justify-center gap-2 border-2 border-black bg-black px-3 py-2 text-center text-[11px] font-[1000] uppercase text-white transition-colors hover:bg-[#17324D] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            <MessageSquareText size={16} aria-hidden="true" />
            Start a conversation
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
          <Link
            to="/brain-controls"
            className="flex min-h-11 items-center justify-center gap-2 border-2 border-black bg-white px-3 py-2 text-center text-[11px] font-[1000] uppercase text-black transition-colors hover:bg-[#EAF5FF] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            <SlidersHorizontal size={16} aria-hidden="true" />
            Personalize your Brain
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </header>

      <StudioInterModule
        title="WORK WITH YOUR BRAIN"
        description="Your everyday starting points for thinking, planning and creating."
        sizeVariant="supreme"
        collapsible
        defaultOpen
        className="w-full min-w-0"
      >
        <div className="grid w-full min-w-0 gap-2 p-2">
          <DestinationGroup title="START HERE" destinations={workDestinations} />
        </div>
      </StudioInterModule>

      <StudioInterModule
        title="KNOWLEDGE & RESEARCH"
        description="Explore information, sources and the context behind your work."
        sizeVariant="supreme"
        collapsible
        defaultOpen
        className="w-full min-w-0"
      >
        <div className="grid w-full min-w-0 gap-2 p-2">
          <DestinationGroup title="LEARN & VERIFY" destinations={knowledgeDestinations} />
        </div>
      </StudioInterModule>

      <StudioInterModule
        title="TOOLS & CONNECTIONS"
        description="Find useful tools and connect the services your workspace relies on."
        sizeVariant="supreme"
        collapsible
        defaultOpen
        className="w-full min-w-0"
      >
        <div className="grid w-full min-w-0 gap-2 p-2">
          <DestinationGroup title="EXTEND YOUR WORKSPACE" destinations={toolsDestinations} />
        </div>
      </StudioInterModule>

      <StudioInterModule
        title="PERSONALIZE YOUR BRAIN"
        description="Choose how your Brain works and return to your ongoing creator context."
        sizeVariant="supreme"
        collapsible
        defaultOpen
        className="w-full min-w-0"
      >
        <div className="grid w-full min-w-0 gap-2 p-2">
          <DestinationGroup title="YOUR SETTINGS & CONTEXT" destinations={personalizationDestinations} />
        </div>
      </StudioInterModule>
    </section>
  )
}

export default BrainProductToolbox
