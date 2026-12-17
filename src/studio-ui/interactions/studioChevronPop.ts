import "../../styles/studio-chevron-pop.css"

/**
 * One delegated pointerdown listener gives every chevron button the same click pop (scale 1 -> 1.24 -> 1,
 * 180ms, defined in studio-chevron-pop.css): the stacked up/down rails, the left/right bar-toggle chevron
 * buttons, dropdown / chevron-dropdown / legend triggers and the collapsing module head. It marks only the
 * chevron glyphs inside the pressed button, never its thumbnail or other icons.
 */
const HOST = "button, summary, [role='button']"
const CHEVRON = [
  "svg.lucide-chevron-up",
  "svg.lucide-chevron-down",
  "svg.lucide-chevron-left",
  "svg.lucide-chevron-right",
  "svg.lucide-chevrons-up-down",
  ".vt-studio-dropdown-chevron svg",
  ".vt-studio-chevron-dropdown__rail--chevron svg",
  ".vt-studio-legend-chevron svg",
  "[data-vt-studio-dropdown-chevron] svg",
  "[data-rail='end'] svg",
  ".vt-studio-collapsing-split-module__disclosure svg",
].join(",")
const ATTR = "data-vt-chevron-pop"
const POP_MS = 220

let installed = false

export function installStudioChevronPop(): void {
  if (installed || typeof document === "undefined") return
  installed = true
  document.addEventListener(
    "pointerdown",
    event => {
      const target = event.target as Element | null
      const host = target?.closest?.(HOST) as HTMLElement | null
      if (!host) return
      if ((host as HTMLButtonElement).disabled || host.getAttribute("aria-disabled") === "true") return
      const glyphs = host.querySelectorAll<SVGElement>(CHEVRON)
      if (!glyphs.length) return
      glyphs.forEach(glyph => {
        glyph.removeAttribute(ATTR)
        void glyph.getBoundingClientRect()
        glyph.setAttribute(ATTR, "true")
        window.setTimeout(() => glyph.removeAttribute(ATTR), POP_MS)
      })
    },
    { capture: true, passive: true },
  )
}

installStudioChevronPop()
