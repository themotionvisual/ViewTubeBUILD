import React from "react"

/**
 * Flags a one-line module header title when its copy no longer fits so CSS can
 * migrate it to the canonical two-line style. The resize target should be the
 * fixed header box, not the title, so changing the title's type scale does not
 * retrigger measurement.
 */
export function useStudioTwoLineOverflow<TTitle extends HTMLElement, TResize extends HTMLElement>(
  enabled: boolean,
  titleRef: React.RefObject<TTitle | null>,
  resizeRef: React.RefObject<TResize | null>,
  dependency: unknown,
) {
  React.useLayoutEffect(() => {
    const title = titleRef.current
    if (!enabled || !title) return

    const measure = () => {
      title.removeAttribute("data-two-line")
      if (title.scrollWidth > title.clientWidth + 1) title.setAttribute("data-two-line", "true")
    }

    measure()

    const resizeTarget = resizeRef.current
    if (typeof ResizeObserver === "undefined" || !resizeTarget) return

    const observer = new ResizeObserver(measure)
    observer.observe(resizeTarget)
    return () => observer.disconnect()
  }, [enabled, titleRef, resizeRef, dependency])
}
