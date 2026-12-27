import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import {
 getCompatibleHandoffTargets,
 getViewTubeToolCapability,
 persistViewTubeActionPacket,
 routeWithPacket,
 type ViewTubeActionPacket,
} from "../services/viewTubeToolChains"
import { getWorkflowRecipesForTool, recipeToSuggestedToolChain } from "../services/viewTubeWorkflowRecipes"
import { appendViewTubeAuditEvent } from "../services/viewTubeUserControls"
import { buildWorkflowSelectionSignals, rankWorkflowTargets, recordWorkflowPreferenceSignal } from "../services/viewTubeWorkflowLearning"

type Props = {
 packet: ViewTubeActionPacket
 compact?: boolean
 onSend?: (targetId: string, packet: ViewTubeActionPacket) => void
}

type MenuPosition = { top: number; left: number; width: number; maxHeight: number }

const VIEWPORT_PADDING = 12
const MENU_GAP = 10

const measureMenuPosition = (anchor: HTMLElement, menu: HTMLElement | null): MenuPosition => {
 const rect = anchor.getBoundingClientRect()
 const width = Math.min(360, Math.max(240, window.innerWidth * 0.88))
 const viewportMax = Math.max(180, window.innerHeight - VIEWPORT_PADDING * 2)
 const estimatedHeight = Math.min(menu?.scrollHeight || menu?.getBoundingClientRect().height || 360, viewportMax)
 const roomBelow = window.innerHeight - rect.bottom - VIEWPORT_PADDING
 const roomAbove = rect.top - VIEWPORT_PADDING
 const openBelow = roomBelow >= estimatedHeight || roomBelow >= roomAbove
 const available = Math.max(180, (openBelow ? roomBelow : roomAbove) - MENU_GAP)
 const maxHeight = Math.min(viewportMax, available)
 const unclampedTop = openBelow
  ? rect.bottom + MENU_GAP
  : rect.top - MENU_GAP - maxHeight
 const top = Math.min(
  Math.max(VIEWPORT_PADDING, unclampedTop),
  Math.max(VIEWPORT_PADDING, window.innerHeight - VIEWPORT_PADDING - maxHeight),
 )
 const idealLeft = rect.right - width
 const left = Math.min(
  Math.max(VIEWPORT_PADDING, idealLeft),
  Math.max(VIEWPORT_PADDING, window.innerWidth - VIEWPORT_PADDING - width),
 )
 return { top, left, width, maxHeight }
}

export const SendToMenu: React.FC<Props> = ({ packet, compact = false, onSend }) => {
 const [open, setOpen] = useState(false)
 const [sentTo, setSentTo] = useState<string | null>(null)
 const [position, setPosition] = useState<MenuPosition | null>(null)
 const triggerRef = useRef<HTMLButtonElement>(null)
 const menuRef = useRef<HTMLDivElement>(null)
 const compatible = useMemo(() => getCompatibleHandoffTargets(packet), [packet])
 const chains = useMemo(
  () => getWorkflowRecipesForTool(packet.sourceToolId).map(recipeToSuggestedToolChain),
  [packet.sourceToolId],
 )
 const ranked = useMemo(() => {
  const preferredIds = packet.suggestedTargets.filter((id) => compatible.some((tool) => tool.id === id))
  const remainingIds = compatible.map((tool) => tool.id).filter((id) => !preferredIds.includes(id))
  const learnedIds = rankWorkflowTargets(packet.sourceToolId, packet.payloadKind, [...preferredIds, ...remainingIds], packet.channelId)
  return learnedIds.map((id) => getViewTubeToolCapability(id)).filter((tool): tool is NonNullable<typeof tool> => Boolean(tool))
 }, [compatible, packet])

 const send = (targetId: string) => {
  const target = getViewTubeToolCapability(targetId)
  if (!target) return
  persistViewTubeActionPacket({ ...packet, suggestedTargets: [targetId, ...packet.suggestedTargets.filter((id) => id !== targetId)] })
  buildWorkflowSelectionSignals({
   sourceToolId: packet.sourceToolId,
   payloadKind: packet.payloadKind,
   rankedTargetIds: ranked.map((tool) => tool.id),
   chosenTargetId: targetId,
   channelId: packet.channelId,
   projectId: packet.projectId,
  }).forEach((signal) => recordWorkflowPreferenceSignal(signal))
  appendViewTubeAuditEvent({ action: "internal-tool-handoff", allowed: true, reason: `${packet.sourceToolId} → ${targetId}`, metadata: { packetId: packet.id, payloadKind: packet.payloadKind } })
  setSentTo(target.label)
  setOpen(false)
  onSend?.(targetId, packet)
  if (typeof window !== "undefined") window.location.assign(routeWithPacket(target.route, packet.id, packet.sourceToolId))
 }

 useLayoutEffect(() => {
  if (!open || !triggerRef.current) return
  const sync = () => {
   if (!triggerRef.current) return
   setPosition(measureMenuPosition(triggerRef.current, menuRef.current))
  }
  sync()
  const frame = window.requestAnimationFrame(sync)
  return () => window.cancelAnimationFrame(frame)
 }, [open, ranked.length, chains.length])

 useEffect(() => {
  if (!open) return
  const onPointerDown = (event: MouseEvent) => {
   const target = event.target as Node | null
   if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return
   setOpen(false)
  }
  const onKeyDown = (event: KeyboardEvent) => {
   if (event.key === "Escape") setOpen(false)
  }
  const onReposition = () => {
   if (!triggerRef.current) return
   setPosition(measureMenuPosition(triggerRef.current, menuRef.current))
  }
  window.addEventListener("mousedown", onPointerDown)
  window.addEventListener("keydown", onKeyDown)
  window.addEventListener("resize", onReposition)
  window.addEventListener("scroll", onReposition, true)
  return () => {
   window.removeEventListener("mousedown", onPointerDown)
   window.removeEventListener("keydown", onKeyDown)
   window.removeEventListener("resize", onReposition)
   window.removeEventListener("scroll", onReposition, true)
  }
 }, [open])

 const menu = open && position && typeof document !== "undefined"
  ? createPortal(
   <div
    ref={menuRef}
    data-vt-send-to-menu="portal"
    role="menu"
    aria-label="Send to another ViewTube tool"
    className="flex flex-col overflow-hidden rounded-2xl border-[3px] border-black bg-white font-black uppercase shadow-[7px_7px_0_#000]"
    style={{
     position: "fixed",
     top: position.top,
     left: position.left,
     width: position.width,
     maxHeight: position.maxHeight,
     zIndex: 1200,
    }}
   >
    <div className="shrink-0 border-b-[3px] border-black bg-[#FA618A] px-4 py-3">
     <div className="text-[10px] tracking-[.18em]">Recommended handoff</div>
     <div className="mt-1 text-sm normal-case leading-tight">Keep this {packet.payloadKind.replace("-", " ")} moving without losing its context or evidence.</div>
    </div>
    <div className="min-h-0 flex-1 overflow-y-auto p-2">
     {ranked.map((tool, index) => (
      <button type="button" key={tool.id} onClick={() => send(tool.id)} className="mb-2 flex w-full items-center justify-between gap-3 rounded-xl border-2 border-black bg-white px-3 py-3 text-left hover:bg-[#F5F5F5]">
       <span><span className="block text-[9px] tracking-[.15em] opacity-50">{index === 0 ? "BEST NEXT" : tool.kind}</span><span className="block text-sm">{tool.label}</span><span className="mt-0.5 block text-[10px] font-bold normal-case leading-tight opacity-60">{tool.description}</span></span>
       <span className="text-xl">→</span>
      </button>
     ))}
     {chains.length > 0 && <div className="mt-3 border-t-2 border-black pt-3"><div className="px-1 pb-2 text-[9px] tracking-[.18em] opacity-50">Suggested chains</div>{chains.slice(0, 3).map((chain) => <div key={chain.id} className="mb-2 rounded-lg bg-[#F1F1F1] px-3 py-2"><div className="text-[10px]">{chain.title}</div><div className="mt-1 text-[9px] font-bold normal-case opacity-60">{chain.steps.map((step) => getViewTubeToolCapability(step.toolId)?.label || step.toolId).join(" → ")}</div></div>)}</div>}
    </div>
   </div>,
   document.body,
  )
  : null

 return (
  <div className="relative inline-flex flex-col items-end font-black uppercase">
   <button
    ref={triggerRef}
    type="button"
    onClick={() => setOpen((value) => !value)}
    className={`border-[3px] border-black bg-[#B7F52A] text-black shadow-[4px_4px_0_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[2px_2px_0_#000] ${compact ? "rounded-lg px-3 py-1.5 text-[10px]" : "rounded-xl px-4 py-2 text-xs"}`}
    aria-expanded={open}
    aria-haspopup="menu"
   >
    {sentTo ? `SENT → ${sentTo}` : "SEND TO / NEXT →"}
   </button>
   {menu}
  </div>
 )
}

export default SendToMenu
