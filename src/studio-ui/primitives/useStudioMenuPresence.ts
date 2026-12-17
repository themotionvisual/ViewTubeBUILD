import React from "react";

/**
 * Keeps a menu mounted long enough to play the shared split-menu closing animation,
 * so every Studio menu opens with the same reveal and closes with the same reverse.
 *
 * The returned object drives the menu render:
 *   mounted  — render the panel while true
 *   closing  — the panel is unmounting; expose it as `data-state="closed"`
 */
export function useStudioMenuPresence(open: boolean, closeDurationMs = 180) {
  const [mounted, setMounted] = React.useState(open);
  const [closing, setClosing] = React.useState(false);
  const mountedRef = React.useRef(open);
  mountedRef.current = mounted;

  React.useEffect(() => {
    if (open) {
      setMounted(true);
      setClosing(false);
      return;
    }
    if (!mountedRef.current) return;
    setClosing(true);
    const timer = setTimeout(() => {
      setMounted(false);
      setClosing(false);
    }, closeDurationMs);
    return () => clearTimeout(timer);
  }, [open, closeDurationMs]);

  return { mounted, closing, state: closing ? "closed" : "open" } as const;
}

export type StudioMenuState = "open" | "closed";
