import React from "react"
import { FileAudio, FileText, Image as ImageIcon, MoreHorizontal } from "lucide-react"
import { StudioTopSplitModule, StudioSquareIconButton, StudioSplitLeftBadge } from "../primitives/StudioControls"
export type StudioAssetModuleLayout = "media" | "square" | "tall" | "half"
export type StudioAssetModuleKind = "image" | "video" | "audio" | "document" | "script" | "archive"
export interface StudioAssetModuleProps { title: string; layout?: StudioAssetModuleLayout; kind?: StudioAssetModuleKind; subtitle?: string; preview?: React.ReactNode; tags?: string[]; count?: number; selected?: boolean; onSelect?: () => void; className?: string }
/** Studio asset card composition; distinct from the existing production VaultAssetModule. */
export function StudioAssetModule({ title, layout = "media", kind = "image", subtitle, preview, tags = [], count, selected = false, onSelect, className }: StudioAssetModuleProps) {
 const Icon = kind === "audio" ? FileAudio : kind === "document" || kind === "script" || kind === "archive" ? FileText : ImageIcon
 const body = <div className="vt-studio-asset-module__body"><div className="vt-studio-asset-module__preview" data-layout={layout}>{preview ?? <span className="vt-studio-asset-module__placeholder"><Icon size={layout === "half" ? 24 : 34} /><span>{kind.toUpperCase()} ASSET</span></span>}</div>{subtitle ? <p className="vt-studio-asset-module__subtitle">{subtitle}</p> : null}{tags.length ? <div className="vt-studio-asset-module__tags">{tags.map(tag => <span key={tag}>{tag}</span>)}</div> : null}</div>
 const titleBar = <div className="vt-studio-asset-module__title"><span>{title}</span>{count != null ? <span className="vt-studio-asset-module__count" data-vt-studio-width="content">{count}</span> : null}<StudioSquareIconButton sizeVariant="compact" label="Asset actions" icon={<MoreHorizontal size={16} />} onClick={event => event.stopPropagation()} /></div>
 if (layout === "tall") return <article className={["vt-studio-asset-module", "is-tall", className].filter(Boolean).join(" ")} data-vt-library-component="StudioAssetModule" data-layout="tall" data-selected={selected || undefined} onClick={onSelect}>{body}{titleBar}</article>
 if (layout === "half") return <article className={["vt-studio-asset-module", "is-half", className].filter(Boolean).join(" ")} data-vt-library-component="StudioAssetModule" data-layout="half" data-kind={kind} data-selected={selected || undefined} onClick={onSelect}>{titleBar}{body}</article>
 return <StudioTopSplitModule title={titleBar} split="double" startIcon={<Icon size={16} />} endIcon={<span className="vt-studio-asset-module__status" aria-label={selected ? "Selected" : "Not selected"}>{selected ? "✓" : "·"}</span>} sizeVariant="standard" className={["vt-studio-asset-module", className].filter(Boolean).join(" ")} data-vt-library-component="StudioAssetModule" data-layout={layout} onClick={onSelect}>{body}<StudioSplitLeftBadge icon={<Icon size={12} />} sizeVariant="compact">{kind.toUpperCase()}</StudioSplitLeftBadge></StudioTopSplitModule>
}
StudioAssetModule.displayName = "StudioAssetModule"
