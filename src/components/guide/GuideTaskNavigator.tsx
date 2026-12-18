import React from "react"
import {
  BarChart3,
  CircleHelp,
  Database,
  Film,
  Gauge,
  Lightbulb,
  MessageSquareText,
  Search,
  Upload,
  WandSparkles,
} from "lucide-react"

const TASKS = [
 { label: "Connect my channel", detail: "Account and Google authorization", href: "#guide-connect", icon: Gauge, className: "bg-[#CCFF00]" },
 { label: "Find a metric", detail: "Definitions, sources and aliases", href: "#metrics", icon: Search, className: "bg-[#FFB86B]" },
 { label: "Find a dataset", detail: "Synced tables and ownership", href: "#datasets", icon: Database, className: "bg-[#40C6E9]" },
 { label: "Understand performance", detail: "Analytics and Intelligence", href: "#guide-analytics", icon: BarChart3, className: "bg-[#40C6E9]" },
 { label: "Understand a chart", detail: "Visual encodings and module encyclopedia", href: "#visuals", icon: BarChart3, className: "bg-[#CCFF00]" },
 { label: "Plan a video", detail: "Projects, ideas, hooks and storyboards", href: "#guide-create", icon: Lightbulb, className: "bg-[#FF8AAF]" },
 { label: "Use AI Brain", detail: "Channel-grounded analysis", href: "#create", icon: WandSparkles, className: "bg-[#FF8AAF]" },
 { label: "Work with comments", detail: "Audience and engagement tools", href: "#widgets", icon: MessageSquareText, className: "bg-[#72E6B1]" },
 { label: "Edit a video", detail: "Timeline, clips and transitions", href: "#guide-editor", icon: Film, className: "bg-[#FFD84D]" },
 { label: "Publish a video", detail: "Packaging and metadata", href: "#guide-publish", icon: Upload, className: "bg-[#B79CFF]" },
 { label: "Fix a problem", detail: "Connection, data, tool, render", href: "#guide-help", icon: CircleHelp, className: "bg-[#E5E7EB]" },
] as const

export const GuideTaskNavigator: React.FC = () => (
 <div className="min-w-0 overflow-hidden rounded-lg border-[2px] border-black bg-white">
  <div className="grid min-w-0 sm:grid-cols-2 xl:grid-cols-3">
   {TASKS.map(({ label, detail, href, icon: Icon, className }) => (
    <a
     key={label}
     href={href}
     className="group flex min-w-0 items-center gap-2.5 border-b-[2px] border-black p-2.5 last:border-b-0 hover:bg-[#F7F7F5] sm:[&:nth-last-child(-n+2)]:border-b-0 xl:[&:nth-child(3n)]:border-r-0 xl:[&:nth-last-child(-n+3)]:border-b-0 xl:[&:not(:nth-child(3n))]:border-r-[2px]"
    >
     <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md border-[2px] border-black ${className}`}>
      <Icon size={16} strokeWidth={3} />
     </span>
     <span className="min-w-0 flex-1">
      <strong className="block truncate text-[12px] font-black uppercase leading-tight">{label}</strong>
      <span className="mt-0.5 block truncate text-[10px] font-bold leading-snug text-black/55">{detail}</span>
     </span>
     <span aria-hidden="true" className="shrink-0 text-sm font-black transition-transform group-hover:translate-x-0.5">→</span>
    </a>
   ))}
  </div>
 </div>
)
