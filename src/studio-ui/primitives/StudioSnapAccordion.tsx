import React from "react";

import "../../styles/studio-control-entry.css";
import "../../styles/studio-snap-accordion.css";

import {
  computeLayout,
  criticalStep,
  easeSnap,
  followerTau,
  magnetWarp,
  settlePlan,
  snapIconOffset,
  snapPanelWidth,
  snapScroll,
  type SnapLayout,
  type SnapMotionMode,
} from "../motion/snapAccordionEngine";

export type StudioSnapAccordionSize = "standard" | "compact";

/** Visual treatments ported from the snap-accordion library; see studio-snap-accordion.css. */
export type StudioSnapAccordionVariant =
  | "saturated"
  | "inset"
  | "black"
  | "reversed"
  | "glow"
  | "soft"
  | "blackInset"
  | "tinted";

export type StudioSnapAccordionMotion = SnapMotionMode;

export type StudioSnapAccordionArrows = "none" | "chevron" | "double" | "long" | "triangle" | "chevronBar";

export type StudioSnapAccordionBorder = "black" | "white" | "transparent";

export interface StudioSnapAccordionItem {
  id: string;
  accessibleLabel: string;
  icon: React.ReactNode;
  /** Uppercase label revealed when this section opens. Omit for a label-less action section. */
  label?: string;
  /** Icon surface colour. */
  color?: string;
  /** Open label fill colour. Falls back to the item colour. */
  pairColor?: string;
  /** Renders an anchor instead of a button. */
  href?: string;
  /** Runs on a single click, tap, or Enter. Navigation: revealing a section never calls this. */
  onActivate?: () => void;
  disabled?: boolean;
}

export interface StudioSnapAccordionProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  items: readonly StudioSnapAccordionItem[];
  sizeVariant?: StudioSnapAccordionSize;
  variant?: StudioSnapAccordionVariant;
  motion?: StudioSnapAccordionMotion;
  arrows?: StudioSnapAccordionArrows;
  borderTone?: StudioSnapAccordionBorder;
  /** The revealed section. Changed by drag, wheel, hover, and arrow keys; never by activation alone. */
  openIndex?: number;
  defaultOpenIndex?: number;
  onOpenIndexChange?: (index: number) => void;
  /** The section matching the live route, drawn with the current-page treatment. */
  currentIndex?: number;
  /** Open the hovered section with a mouse. Defaults to true; touch and pen are unaffected. */
  openOnHover?: boolean;
  /**
   * What a tap does on touch and pen. "navigate" activates immediately, like a mouse click. "reveal" opens the
   * section first and leaves navigation to a second tap on the now-open section, which stops a finger scroll or a
   * near-miss from landing on the wrong page.
   */
  touchActivation?: "navigate" | "reveal";
  hoverIntentMs?: number;
  /** Multiplier for the follower lag chain. 0 moves every icon together. Defaults to 1. */
  separation?: 0 | 0.6 | 1 | 1.7;
  /** Base follower lag in milliseconds. Defaults to 90. */
  motionDurationMs?: number;
  accessibleLabel: string;
  /** Square corners and no side strokes, for a bar that spans the viewport. */
  fullBleed?: boolean;
  disabled?: boolean;
}

const ARROW_PATHS = [
  "M2 2l6 18-6 18",
  "M1 6l4 14-4 14M6 6l4 14-4 14",
  "M2 1l5 19-5 19",
  "M2 3l6 17-6 17z",
  "M1.5 2l6 18-6 18M9 2v36",
];

const ARROW_VIEW_BOXES = ["0 0 10 40", "0 0 11 40", "0 0 9 40", "0 0 10 40", "0 0 10 40"];

const ARROW_INDEX: Record<Exclude<StudioSnapAccordionArrows, "none">, number> = {
  chevron: 0,
  double: 1,
  long: 2,
  triangle: 3,
  chevronBar: 4,
};

const DRAG_THRESHOLD = 4;
const WHEEL_SETTLE_MS = 140;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const prefersReducedMotion = () =>
  typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
const clampIndex = (value: number, count: number) => clamp(value, 0, Math.max(0, count - 1));

function nextIndex(items: readonly StudioSnapAccordionItem[], from: number, step: number): number {
  let index = from;
  for (let hop = 0; hop < items.length; hop += 1) {
    index = clampIndex(index + step, items.length);
    if (!items[index]?.disabled) return index;
    if (index === 0 || index === items.length - 1) break;
  }
  return clampIndex(from, items.length);
}

function springStep(
  position: number,
  velocity: number,
  target: number,
  stiffness: number,
  damping: number,
  dt: number,
): [number, number] {
  if (damping >= 1) return criticalStep(position, velocity, target, stiffness, dt);
  const steps = Math.max(1, Math.ceil(dt / 0.008));
  const slice = dt / steps;
  let p = position;
  let v = velocity;
  for (let index = 0; index < steps; index += 1) {
    v += (-stiffness * stiffness * (p - target) - 2 * damping * stiffness * v) * slice;
    p += v * slice;
  }
  return [p, v];
}

/** Roving render of one snap accordion. Animation is imperative; React owns structure and state. */
export function StudioSnapAccordion({
  items,
  sizeVariant = "standard",
  variant = "saturated",
  motion = "glide",
  arrows = "none",
  borderTone = "black",
  openIndex,
  defaultOpenIndex = 0,
  onOpenIndexChange,
  currentIndex,
  openOnHover = true,
  touchActivation = "navigate",
  hoverIntentMs = 70,
  separation = 1,
  motionDurationMs = 90,
  accessibleLabel,
  fullBleed = false,
  disabled = false,
  className,
  ...rest
}: StudioSnapAccordionProps) {
  const count = items.length;
  const controlled = openIndex !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(() => clampIndex(defaultOpenIndex, count));
  const revealed = clampIndex(controlled ? (openIndex as number) : uncontrolledOpen, count);

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const railRef = React.useRef<HTMLDivElement | null>(null);
  const viewportRef = React.useRef<HTMLDivElement | null>(null);
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const sectionRefs = React.useRef<Array<HTMLElement | null>>([]);
  const panelRefs = React.useRef<Array<HTMLSpanElement | null>>([]);
  const labelRefs = React.useRef<Array<HTMLSpanElement | null>>([]);
  const measureRef = React.useRef<HTMLDivElement | null>(null);

  const layoutRef = React.useRef<SnapLayout | null>(null);
  const positionRef = React.useRef(0);
  const velocityRef = React.useRef(0);
  const followerPositionRef = React.useRef<number[]>([]);
  const followerVelocityRef = React.useRef<number[]>([]);
  const restRef = React.useRef<{ target: number; stiffness: number; damping: number } | null>(null);
  const momentumRef = React.useRef(false);
  const draggingRef = React.useRef(false);
  const dragStartXRef = React.useRef(0);
  const dragStartPositionRef = React.useRef(0);
  const pointerPositionRef = React.useRef(0);
  const movedRef = React.useRef(false);
  const downIndexRef = React.useRef<number | null>(null);
  const downPointerTypeRef = React.useRef<string>("mouse");
  const downWasOpenRef = React.useRef(false);
  const rafRef = React.useRef<number | null>(null);
  const lastFrameRef = React.useRef(0);
  const wheelTimerRef = React.useRef<number | null>(null);
  const wheelFollowRef = React.useRef(false);
  const hoverTimerRef = React.useRef<number | null>(null);
  const hoverOriginRef = React.useRef<{ x: number; y: number } | null>(null);
  const revealedRef = React.useRef(revealed);
  const paintedRevealedRef = React.useRef(-1);

  revealedRef.current = revealed;

  const announce = React.useCallback(
    (index: number) => {
      const bounded = clampIndex(index, count);
      if (!controlled) setUncontrolledOpen(bounded);
      onOpenIndexChange?.(bounded);
    },
    [controlled, count, onOpenIndexChange],
  );

  const paint = React.useCallback(() => {
    const layout = layoutRef.current;
    if (!layout || layout.count === 0) return;
    const position = positionRef.current;
    const scroll = snapScroll(layout, position);
    const offsets: number[] = [];
    for (let index = 0; index < layout.count; index += 1) {
      offsets.push(snapIconOffset(layout, index, followerPositionRef.current[index] ?? position));
    }
    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(${(-scroll).toFixed(3)}px, 0, 0)`;
    }
    for (let index = 0; index < layout.count; index += 1) {
      const panel = panelRefs.current[index];
      if (panel) {
        const width = snapPanelWidth(layout, index, offsets[index], offsets[index + 1] ?? 0, scroll);
        panel.style.width = `${Math.max(0, width).toFixed(3)}px`;
        const label = labelRefs.current[index];
        if (label) {
          const enough = width > layout.iconSize * 0.55;
          label.style.opacity = enough ? "1" : "0";
        }
      }
    }
    const openNow = clampIndex(Math.round(position), layout.count);
    if (openNow !== paintedRevealedRef.current) {
      paintedRevealedRef.current = openNow;
      for (let index = 0; index < layout.count; index += 1) {
        sectionRefs.current[index]?.setAttribute("data-open", index === openNow ? "true" : "false");
      }
    }
  }, []);

  const step = React.useCallback(
    (dt: number): boolean => {
      const layout = layoutRef.current;
      if (!layout) return false;
      let busy = false;
      const countNow = layout.count;

      if (momentumRef.current) {
        const speed = Math.abs(velocityRef.current);
        const weight = 1 - Math.min(1, speed / 2.2);
        velocityRef.current *= Math.exp(-dt * 2.4);
        velocityRef.current +=
          ((-60 * weight * Math.sin(2 * Math.PI * positionRef.current)) / (2 * Math.PI) - 12 * weight * velocityRef.current) *
          dt;
        positionRef.current += velocityRef.current * dt;
        if (positionRef.current < 0 || positionRef.current > countNow - 1) {
          positionRef.current = clampIndex(positionRef.current, countNow);
          velocityRef.current = 0;
        }
        if (speed < 0.04 && Math.abs(positionRef.current - Math.round(positionRef.current)) < 0.003) {
          positionRef.current = Math.round(positionRef.current);
          velocityRef.current = 0;
          momentumRef.current = false;
        } else {
          busy = true;
        }
      } else if (restRef.current) {
        const { target, stiffness, damping } = restRef.current;
        [positionRef.current, velocityRef.current] = springStep(
          positionRef.current,
          velocityRef.current,
          target,
          stiffness,
          damping,
          dt,
        );
        positionRef.current = clamp(positionRef.current, -0.3, countNow - 1 + 0.3);
        if (Math.abs(positionRef.current - target) < 5e-4 && Math.abs(velocityRef.current) < 5e-3) {
          positionRef.current = target;
          velocityRef.current = 0;
          restRef.current = null;
        } else {
          busy = true;
        }
      } else if (draggingRef.current) {
        [positionRef.current, velocityRef.current] = criticalStep(
          positionRef.current,
          velocityRef.current,
          clampIndex(motion === "magnet" ? magnetWarp(pointerPositionRef.current) : pointerPositionRef.current, countNow),
          30,
          dt,
        );
        busy = true;
      } else if (wheelFollowRef.current) {
        [positionRef.current, velocityRef.current] = criticalStep(
          positionRef.current,
          velocityRef.current,
          clampIndex(motion === "magnet" ? magnetWarp(pointerPositionRef.current) : pointerPositionRef.current, countNow),
          30,
          dt,
        );
        busy = true;
      }

      const blend = clamp(velocityRef.current / 0.7, -1, 1);
      const baseTau = (motionDurationMs * separation) / 1000;
      for (let index = 0; index < countNow; index += 1) {
        const tau = followerTau(index, countNow, baseTau, blend);
        if (tau < 0.004) {
          followerPositionRef.current[index] = positionRef.current;
          followerVelocityRef.current[index] = 0;
          continue;
        }
        const [position, velocity] = criticalStep(
          followerPositionRef.current[index] ?? positionRef.current,
          followerVelocityRef.current[index] ?? 0,
          positionRef.current,
          2 / tau,
          dt,
        );
        followerPositionRef.current[index] = position;
        followerVelocityRef.current[index] = velocity;
        if (Math.abs(position - positionRef.current) > 0.0015 || Math.abs(velocity) > 0.003) busy = true;
      }

      paint();
      return busy;
    },
    [motion, motionDurationMs, paint, separation],
  );

  const kick = React.useCallback(() => {
    if (rafRef.current !== null) return;
    lastFrameRef.current = 0;
    const frame = (now: number) => {
      rafRef.current = null;
      const previous = lastFrameRef.current || now;
      lastFrameRef.current = now;
      const dt = Math.min(0.05, Math.max(0.001, (now - previous) / 1000));
      const busy = step(dt);
      if (busy || draggingRef.current || wheelFollowRef.current || restRef.current || momentumRef.current) {
        rafRef.current = requestAnimationFrame(frame);
      }
    };
    rafRef.current = requestAnimationFrame(frame);
  }, [step]);

  const settle = React.useCallback(
    (origin?: number) => {
      const plan = settlePlan({
        mode: motion,
        position: positionRef.current,
        velocity: velocityRef.current,
        count,
        origin,
      });
      if (plan.kind === "momentum" && !prefersReducedMotion()) {
        momentumRef.current = true;
        restRef.current = null;
      } else {
        momentumRef.current = false;
        if (prefersReducedMotion()) {
          positionRef.current = plan.target;
          velocityRef.current = 0;
          restRef.current = null;
          paint();
        } else {
          restRef.current = { target: plan.target, stiffness: plan.stiffness, damping: plan.damping };
        }
      }
      announce(plan.target);
      kick();
    },
    [announce, count, kick, motion, paint],
  );

  const reveal = React.useCallback(
    (index: number) => {
      const bounded = clampIndex(index, count);
      momentumRef.current = false;
      if (prefersReducedMotion()) {
        positionRef.current = bounded;
        velocityRef.current = 0;
        restRef.current = null;
        paint();
      } else {
        restRef.current = { target: bounded, stiffness: 6.2, damping: 1 };
      }
      announce(bounded);
      kick();
    },
    [announce, count, kick, paint],
  );

  /* Measurement: rail width, icon size, stroke, and the widest label. */
  React.useLayoutEffect(() => {
    if (count === 0) return;
    const viewport = viewportRef.current;
    const rail = railRef.current;
    if (!viewport || !rail) return;

    const measure = () => {
      const firstIcon = sectionRefs.current[0]?.querySelector<HTMLElement>(".vt-snap-accordion__icon");
      const iconSize = firstIcon?.offsetWidth || 0;
      const stroke = parseFloat(getComputedStyle(rail).getPropertyValue("--vt-snap-stroke")) || 2;
      let maxLabelWidth = 0;
      const measurer = measureRef.current;
      if (measurer) {
        for (const child of Array.from(measurer.children)) {
          maxLabelWidth = Math.max(maxLabelWidth, (child as HTMLElement).offsetWidth);
        }
      }
      const layout = computeLayout({ count, innerWidth: viewport.clientWidth, iconSize, stroke, maxLabelWidth });
      layoutRef.current = layout;
      positionRef.current = clampIndex(positionRef.current, count);
      if (followerPositionRef.current.length !== count) {
        followerPositionRef.current = Array.from({ length: count }, () => positionRef.current);
        followerVelocityRef.current = Array.from({ length: count }, () => 0);
      }
      paint();
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    void document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, [count, paint]);

  /* Follow the controlled open index. */
  React.useEffect(() => {
    if (!layoutRef.current) return;
    if (Math.abs(positionRef.current - revealed) < 0.002 && !restRef.current) return;
    restRef.current = { target: revealed, stiffness: 6.2, damping: 1 };
    momentumRef.current = false;
    kick();
  }, [kick, revealed]);

  React.useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (wheelTimerRef.current !== null) window.clearTimeout(wheelTimerRef.current);
      if (hoverTimerRef.current !== null) window.clearTimeout(hoverTimerRef.current);
    },
    [],
  );

  const pointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0) return;
    restRef.current = null;
    momentumRef.current = false;
    draggingRef.current = true;
    wheelFollowRef.current = false;
    movedRef.current = false;
    dragStartXRef.current = event.clientX;
    dragStartPositionRef.current = positionRef.current;
    pointerPositionRef.current = positionRef.current;
    const target = event.target as HTMLElement | null;
    const section = target?.closest<HTMLElement>("[data-index]");
    downIndexRef.current = section ? Number(section.dataset.index) : null;
    downWasOpenRef.current = section?.getAttribute("data-open") === "true";
    downPointerTypeRef.current = event.pointerType || "mouse";
    event.currentTarget.setPointerCapture?.(event.pointerId);
    kick();
  };

  const pointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const layout = layoutRef.current;
    if (!layout) return;
    const dx = event.clientX - dragStartXRef.current;
    if (Math.abs(dx) > DRAG_THRESHOLD) {
      movedRef.current = true;
    }
    pointerPositionRef.current = clampIndex(
      dragStartPositionRef.current - dx / Math.max(1, layout.pitch),
      count,
    );
    kick();
  };

  const pointerUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    const downIndex = downIndexRef.current;
    const coarse = downPointerTypeRef.current === "touch" || downPointerTypeRef.current === "pen";
    downIndexRef.current = null;
    if (movedRef.current) {
      settle(dragStartPositionRef.current);
      return;
    }
    settle();
    kick();
    if (downIndex !== null && Number.isFinite(downIndex)) {
      if (coarse && touchActivation === "reveal" && !downWasOpenRef.current) reveal(downIndex);
      else activate(downIndex);
    }
  };

  const onWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    const layout = layoutRef.current;
    if (!layout) return;
    event.preventDefault();
    restRef.current = null;
    momentumRef.current = false;
    if (!wheelFollowRef.current) {
      pointerPositionRef.current = positionRef.current;
    }
    wheelFollowRef.current = true;
    pointerPositionRef.current = clampIndex(
      pointerPositionRef.current + event.deltaX / Math.max(1, layout.pitch) / 1.2,
      count,
    );
    kick();
    if (wheelTimerRef.current !== null) window.clearTimeout(wheelTimerRef.current);
    wheelTimerRef.current = window.setTimeout(() => {
      wheelFollowRef.current = false;
      settle();
    }, WHEEL_SETTLE_MS);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const target = event.target as HTMLElement;
    const index = Number(target.closest<HTMLElement>("[data-index]")?.dataset.index ?? revealed);
    if (event.key === "Enter" || event.key === " ") {
      const item = items[index];
      if (!item || item.disabled || disabled) return;
      // Anchors keep their native Enter behaviour; everything else activates once, in place.
      if (item.href && event.key === "Enter") return;
      event.preventDefault();
      activate(index);
      return;
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      const next = nextIndex(items, index, 1);
      reveal(next);
      sectionRefs.current[next]?.focus();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      const previous = nextIndex(items, index, -1);
      reveal(previous);
      sectionRefs.current[previous]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      const first = nextIndex(items, 0, 0);
      reveal(first);
      sectionRefs.current[first]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      const last = nextIndex(items, count - 1, 0);
      reveal(last);
      sectionRefs.current[last]?.focus();
    }
  };

  const hoverIntent = (index: number) => (event: React.PointerEvent<HTMLElement>) => {
    if (!openOnHover || disabled || event.pointerType !== "mouse") return;
    if (items[index]?.disabled) return;
    // Opening a section scrolls the rail under a still cursor, which fires pointerenter on whichever section
    // arrives under it. Without this guard that cascades through the whole list, so a section is only eligible
    // for hover intent once the pointer has actually moved away from the point that triggered the last open.
    const origin = hoverOriginRef.current;
    if (origin && Math.abs(origin.x - event.clientX) < 2 && Math.abs(origin.y - event.clientY) < 2) return;
    if (hoverTimerRef.current !== null) window.clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = window.setTimeout(() => {
      hoverOriginRef.current = { x: event.clientX, y: event.clientY };
      restRef.current = { target: index, stiffness: 6.2, damping: 1 };
      momentumRef.current = false;
      announce(index);
      kick();
    }, hoverIntentMs);
  };

  const cancelHoverIntent = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  // Pointer capture on the viewport retargets the browser's synthetic click, so activation is driven from
  // pointerup rather than onClick. That keeps drag suppression exact and works the same for touch and mouse.
  const activate = (index: number) => {
    const item = items[index];
    if (disabled || !item || item.disabled) return;
    if (item.href) {
      // Anchor sections keep real link behaviour: hand off to the native click so the browser navigates.
      sectionRefs.current[index]?.click();
      return;
    }
    reveal(index);
    item.onActivate?.();
  };

  const arrowIndex = arrows === "none" ? -1 : ARROW_INDEX[arrows];
  const showArrows = arrowIndex >= 0;
  const rootClassName = [
    "vt-snap-accordion",
    fullBleed ? "vt-snap-accordion--full-bleed" : "",
    disabled ? "vt-snap-accordion--disabled" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const arrowButton = (direction: "l" | "r") => (
    <button
      type="button"
      className={`vt-snap-accordion__arrow vt-snap-accordion__arrow--${direction}`}
      data-visible={direction === "l" ? revealed > 0 : revealed < count - 1}
      aria-label={direction === "l" ? "Previous section" : "Next section"}
      tabIndex={-1}
      onClick={() => reveal(clampIndex(revealed + (direction === "l" ? -1 : 1), count))}
    >
      <span>
        <svg viewBox={ARROW_VIEW_BOXES[arrowIndex]} aria-hidden="true">
          <path d={ARROW_PATHS[arrowIndex]} />
        </svg>
      </span>
    </button>
  );

  return (
    <div
      {...rest}
      ref={rootRef}
      className={rootClassName}
      data-size={sizeVariant}
      data-variant={variant}
      data-motion={motion}
      data-arrows={arrows}
      data-border={borderTone}
      data-disabled={disabled ? "true" : undefined}
      role="navigation"
      aria-label={accessibleLabel}
      onKeyDown={onKeyDown}
    >
      <div className="vt-snap-accordion__rail" ref={railRef}>
        <div
          className="vt-snap-accordion__viewport"
          ref={viewportRef}
          onPointerDown={pointerDown}
          onPointerMove={pointerMove}
          onPointerUp={pointerUp}
          onPointerCancel={pointerUp}
          onWheel={onWheel}
          onPointerLeave={cancelHoverIntent}
        >
          <div className="vt-snap-accordion__track" ref={trackRef}>
            {items.map((item, index) => {
              const Tag = (item.href ? "a" : "button") as React.ElementType;
              const isCurrent = currentIndex === index;
              const style = {
                "--vt-snap-pair": item.color ?? "transparent",
                "--vt-snap-pair-alt": item.pairColor ?? item.color ?? "transparent",
              } as React.CSSProperties;
              return (
                <Tag
                  key={item.id}
                  href={item.href}
                  type={item.href ? undefined : "button"}
                  className="vt-snap-accordion__section"
                  data-index={index}
                  data-current={isCurrent ? "true" : undefined}
                  data-open={index === revealed ? "true" : "false"}
                  aria-current={isCurrent ? "page" : undefined}
                  aria-label={item.accessibleLabel}
                  aria-disabled={item.disabled ? "true" : undefined}
                  tabIndex={item.disabled ? -1 : 0}
                  style={style}
                  ref={(node: HTMLElement | null) => {
                    sectionRefs.current[index] = node;
                  }}
                  onPointerEnter={hoverIntent(index)}
                >
                  <span className="vt-snap-accordion__icon" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="vt-snap-accordion__panel" ref={(node) => { panelRefs.current[index] = node; }}>
                    <span
                      className="vt-snap-accordion__label"
                      aria-hidden="true"
                      ref={(node) => {
                        labelRefs.current[index] = node;
                      }}
                    >
                      {item.label ?? ""}
                    </span>
                  </span>
                </Tag>
              );
            })}
          </div>
          {showArrows ? arrowButton("l") : null}
          {showArrows ? arrowButton("r") : null}
        </div>
      </div>
      <div className="vt-snap-accordion__measure" aria-hidden="true" ref={measureRef}>
        {items.map((item) => (
          <span key={`${item.id}-measure`}>{item.label ?? ""}</span>
        ))}
      </div>
    </div>
  );
}

export { easeSnap };
