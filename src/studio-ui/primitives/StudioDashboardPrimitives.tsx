import React from "react"
import {
  Activity, BarChart3, Bookmark, CalendarDays, Clock3, DollarSign,
  Eye, Heart, MessageCircle, MousePointerClick, Play, Share2, ThumbsUp,
  Timer, TrendingUp, Users, type LucideIcon,
} from "lucide-react"
import { STUDIO_CONTROL_SIZE_BASE, type StudioControlSize } from "../tokens"
import "../../styles/studio-control-entry.css"
import "../../styles/studio-dashboard-primitives.css"

export type StudioSpectrumName =
  | "rose" | "coral" | "orange" | "yellow" | "lime" | "green"
  | "teal" | "cyan" | "royal" | "purple" | "magenta" | "pink"

export const STUDIO_SPECTRUM_COLORS: Readonly<Record<StudioSpectrumName, string>> = {
  rose: "#FA618A", coral: "#FF7F6B", orange: "#FFA85C", yellow: "#FFDA47",
  lime: "#C0F240", green: "#3FEE56", teal: "#4EE4BE", cyan: "#36E0F6",
  royal: "#528FFA", purple: "#A467F4", magenta: "#F55EFC", pink: "#FF7AC8",
}

export type StudioMetricKey =
  | "views" | "engagedViews" | "watchTime" | "subscribers" | "revenue"
  | "comments" | "avp" | "avd" | "likes" | "rpm" | "shares" | "playlistSaves"

export const STUDIO_METRIC_ICON_SET: Readonly<Record<StudioMetricKey, {
  label: string
  spectrum: StudioSpectrumName
  icon: LucideIcon
}>> = {
  views: { label: "Views", spectrum: "rose", icon: Eye },
  engagedViews: { label: "Engaged views", spectrum: "coral", icon: Activity },
  watchTime: { label: "Watch time", spectrum: "orange", icon: Clock3 },
  subscribers: { label: "Subscribers", spectrum: "yellow", icon: Users },
  revenue: { label: "Revenue", spectrum: "lime", icon: DollarSign },
  comments: { label: "Comments", spectrum: "green", icon: MessageCircle },
  avp: { label: "Average percentage viewed", spectrum: "teal", icon: TrendingUp },
  avd: { label: "Average view duration", spectrum: "cyan", icon: Timer },
  likes: { label: "Likes", spectrum: "royal", icon: ThumbsUp },
  rpm: { label: "Revenue per mille", spectrum: "purple", icon: BarChart3 },
  shares: { label: "Shares", spectrum: "magenta", icon: Share2 },
  playlistSaves: { label: "Playlist saves", spectrum: "pink", icon: Bookmark },
}

export interface StudioSpectrumIconProps {
  icon: React.ReactNode
  spectrum: StudioSpectrumName
  size?: StudioControlSize
  shape?: "square" | "circle" | "plain"
  label?: string
  className?: string
}

export function StudioSpectrumIcon({
  icon, spectrum, size = "standard", shape = "square", label, className,
}: StudioSpectrumIconProps) {
  const sizeTokens = STUDIO_CONTROL_SIZE_BASE[size]
  const iconStyle = {
    "--studio-icon-dimension": `${sizeTokens.height}px`,
    "--studio-icon-stroke": `${sizeTokens.stroke}px`,
    "--studio-icon-radius": `${sizeTokens.radius}px`,
    "--studio-icon-glyph-size": `${sizeTokens.iconSize}px`,
    "--studio-icon-glyph-stroke": sizeTokens.iconStroke,
  } as React.CSSProperties
  return (
    <span
      style={iconStyle}
      className={["vt-studio-spectrum-icon", className].filter(Boolean).join(" ")}
      data-vt-studio-spectrum-icon="true"
      data-spectrum={spectrum}
      data-size={size}
      data-shape={shape}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <span aria-hidden="true">{icon}</span>
    </span>
  )
}

export interface StudioIconBadgeProps extends StudioSpectrumIconProps {
  children?: React.ReactNode
}

export function StudioIconBadge({ children, ...props }: StudioIconBadgeProps) {
  return (
    <span className="vt-studio-icon-badge" data-vt-studio-icon-badge="true">
      <StudioSpectrumIcon {...props} />
      {children ? <span className="vt-studio-icon-badge__label">{children}</span> : null}
    </span>
  )
}

export interface StudioMetricIconProps {
  metric: StudioMetricKey
  size?: StudioControlSize
  shape?: "square" | "circle" | "plain"
  label?: string
  className?: string
}

export function StudioMetricIcon({
  metric, size = "standard", shape = "square", label, className,
}: StudioMetricIconProps) {
  const definition = STUDIO_METRIC_ICON_SET[metric]
  const Icon = definition.icon
  return (
    <StudioSpectrumIcon
      icon={<Icon aria-hidden="true" />}
      spectrum={definition.spectrum}
      size={size}
      shape={shape}
      label={label ?? definition.label}
      className={className}
    />
  )
}

export const STUDIO_DASHBOARD_MIGRATION_PRIMITIVES = {
  spectrumIcon: StudioSpectrumIcon,
  iconBadge: StudioIconBadge,
  metricIcon: StudioMetricIcon,
} as const
