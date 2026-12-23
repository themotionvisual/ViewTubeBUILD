import React from "react";
import { STUDIO_FOCUS_INTERACTION_TOKENS } from "../tokens";
/* Registers the shared chevron click pop. Every Studio control imports this file, whereas src/studio-ui/index.ts
   is skipped by consumers that import primitives directly (the catalog and most views). */
import "../interactions/studioChevronPop";

/**
 * Shared in-use dwell ("focus mode"): active immediately, then remains active until the shared
 * hold (STUDIO_FOCUS_INTERACTION_TOKENS.holdMs) expires. State-driven rather than :focus-based so
 * it also works where browsers do not focus buttons on tap (Safari / iOS).
 */
export function useStudioInteractionFocus(holdMs: number = STUDIO_FOCUS_INTERACTION_TOKENS.holdMs) {
  const [active, setActive] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const clear = React.useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);
  const pulse = React.useCallback(() => {
    setActive(true);
    clear();
    timer.current = setTimeout(() => { setActive(false); timer.current = null; }, holdMs);
  }, [clear, holdMs]);
  const start = React.useCallback(() => { setActive(true); clear(); }, [clear]);
  const end = React.useCallback(() => {
    clear();
    timer.current = setTimeout(() => { setActive(false); timer.current = null; }, holdMs);
  }, [clear, holdMs]);
  React.useEffect(() => () => clear(), [clear]);
  return { active, pulse, start, end };
}

/** Shell props that attach the shared focus mode to a control's outer element. */
export function studioInteractionFocusShellProps(focus: ReturnType<typeof useStudioInteractionFocus>) {
  return {
    "data-vt-interaction-focus": focus.active ? "true" : undefined,
    onPointerDownCapture: focus.start,
    onPointerUpCapture: focus.end,
    onPointerCancelCapture: focus.end,
    onClickCapture: focus.pulse,
  } as const;
}
