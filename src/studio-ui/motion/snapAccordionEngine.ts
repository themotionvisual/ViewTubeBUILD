/* Geometry and motion for StudioSnapAccordion.
 *
 * Extracted from the snap-accordion navigation library, where one smoothly integrated position `p` drives the
 * finger, the glide, and a keyboard move. Each icon follows `p` through its own critically damped lag, and the lag
 * grows with distance from the open panel, so icons separate while `p` moves and gather back as it docks left.
 *
 * Pure functions only: no DOM, no React, no timers. The component owns the frame loop.
 */

export interface SnapLayoutInput {
  /** Number of sections. */
  count: number;
  /** Interior width of the rail in CSS pixels (viewport width minus the rail's strokes). */
  innerWidth: number;
  /** Width of one icon face, which is also the height of the rail's interior. */
  iconSize: number;
  /** Rail stroke / divider width. */
  stroke: number;
  /** Widest revealed label in CSS pixels, measured by the consumer. */
  maxLabelWidth: number;
}

export interface SnapLayout {
  count: number;
  iconSize: number;
  stroke: number;
  innerWidth: number;
  /** Distance between two collapsed icons: one icon face plus one divider. */
  pitch: number;
  /** Width of the revealed label panel. */
  labelPanel: number;
  /** Total track width. Greater than `innerWidth` means the rail scrolls. */
  total: number;
  /** True when the track is wider than the rail. */
  scrollable: boolean;
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const clampIndex = (value: number, count: number) => clamp(value, 0, Math.max(0, count - 1));

/** The donor's easing: slow start, fast middle, long drift. */
export function easeSnap(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - Math.pow(x, 1.8), 4);
}

/** Inverse of {@link easeSnap} by bisection; used where a visual position must map back to progress. */
export function inverseEaseSnap(y: number): number {
  const target = clamp(y, 0, 1);
  let low = 0;
  let high = 1;
  for (let index = 0; index < 24; index += 1) {
    const mid = (low + high) / 2;
    if (easeSnap(mid) < target) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

/**
 * One exact critically damped step toward `target`, stable for any stiffness. Returns the new position and
 * velocity, so a follower can advance without overshoot at any frame length.
 */
export function criticalStep(
  position: number,
  velocity: number,
  target: number,
  omega: number,
  dt: number,
): [number, number] {
  const offset = position - target;
  const slope = velocity + omega * offset;
  const decay = Math.exp(-omega * dt);
  return [target + (offset + slope * dt) * decay, (slope - omega * (offset + slope * dt)) * decay];
}

/** Gentle sine detent that makes whole sections a little sticky while dragging. */
export function magnetWarp(value: number): number {
  return value - (0.45 * Math.sin(2 * Math.PI * value)) / (2 * Math.PI);
}

/**
 * The donor's layout measurement, including the rule that decides what happens when the sections do not all fit.
 *
 * When everything fits, the last panel fills the remaining width. When it does not, the leftover width is a whole
 * number of icon pitches plus half an icon, so at rest both rail edges cut through the middle of an icon rather
 * than through a lone divider.
 */
export function computeLayout(input: SnapLayoutInput): SnapLayout {
  const count = Math.max(0, Math.floor(input.count));
  const iconSize = Math.max(0, input.iconSize);
  const stroke = Math.max(0, input.stroke);
  const innerWidth = Math.max(0, input.innerWidth);
  if (count === 0) {
    return { count, iconSize, stroke, innerWidth, pitch: iconSize + stroke, labelPanel: 0, total: 0, scrollable: false };
  }

  const pitch = iconSize + stroke;
  const labelNeed = Math.max(0, input.maxLabelWidth) + 0.6 * (iconSize + 2 * stroke);
  const preferred = Math.min(
    labelNeed,
    Math.max(2 * iconSize, innerWidth - iconSize - 2 * stroke - Math.min(2, count - 1) * pitch),
  );

  const fill = innerWidth - count * pitch;
  let labelPanel: number;
  if (fill >= preferred) {
    labelPanel = fill;
  } else {
    // Half an icon of slack at the trailing edge keeps the cut through an icon, not a divider.
    const halfIcon = stroke + iconSize / 2;
    const wholePitches = Math.floor((innerWidth - preferred - halfIcon) / pitch);
    labelPanel = wholePitches >= 0 ? innerWidth - wholePitches * pitch - halfIcon : preferred;
  }

  const total = count * iconSize + count * stroke + labelPanel;
  return {
    count,
    iconSize,
    stroke,
    innerWidth,
    pitch,
    labelPanel,
    total,
    scrollable: total > innerWidth + 0.5,
  };
}

/** Left edge of every section at an integrated position. Negative means scrolled past the rail's left edge. */
export function sectionOffsets(layout: SnapLayout, position: number): number[] {
  const { count, iconSize, stroke, labelPanel } = layout;
  const p = clampIndex(position, count);
  const lefts: number[] = [];
  let cursor = 0;
  for (let index = 0; index < count; index += 1) {
    const closeness = Math.max(0, 1 - Math.abs(index - p));
    const openness = closeness * closeness * (3 - 2 * closeness);
    const last = index === count - 1;
    const leadingStroke = last ? 0 : stroke;
    lefts.push(cursor);
    cursor += iconSize + leadingStroke + (stroke + labelPanel + (last ? 0 : stroke) - leadingStroke) * openness;
  }
  return lefts;
}

/** Track scroll offset in CSS pixels: one icon pitch per unit of `p`, clamped to the rail. */
export function snapScroll(layout: SnapLayout, position: number): number {
  const p = clampIndex(position, layout.count);
  const travel = Math.max(0, layout.total - layout.innerWidth);
  return clamp(p * layout.pitch, 0, travel);
}

/** A single section's left edge in its own frame, relative to the current scroll. */
export function snapIconOffset(layout: SnapLayout, index: number, position: number): number {
  const lefts = sectionOffsets(layout, position);
  return (lefts[index] ?? 0) - snapScroll(layout, position);
}

/**
 * Width of the panel following one section. Consecutive sections may be sampled at different lagged positions,
 * which is what makes the panels breathe open and closed instead of snapping as a block.
 */
export function snapPanelWidth(
  layout: SnapLayout,
  index: number,
  selfOffset: number,
  nextOffset: number,
  scroll: number,
): number {
  const { count, iconSize, stroke, total } = layout;
  if (index >= count - 1) {
    return Math.max(0, total - scroll - selfOffset - iconSize);
  }
  return Math.max(stroke, nextOffset - selfOffset - iconSize);
}

export type SnapMotionMode = "glide" | "magnet" | "spring" | "momentum" | "paged";

export interface SnapSettlePlan {
  kind: "rest" | "momentum";
  /** Section index the rail settles on. */
  target: number;
  stiffness: number;
  /** 1 is critically damped; below 1 overshoots slightly. */
  damping: number;
}

/**
 * Where a release, wheel settle, or arrow move should come to rest. Mirrors the donor's per-mode settle, including
 * the paged rule that uses the position the gesture started from rather than where the finger ended.
 */
export function settlePlan(input: {
  mode: SnapMotionMode;
  position: number;
  velocity: number;
  count: number;
  /** Position at the start of a paged gesture. Defaults to the current position. */
  origin?: number;
}): SnapSettlePlan {
  const { mode, velocity, count } = input;
  const position = clampIndex(input.position, count);
  const last = Math.max(0, count - 1);

  if (mode === "momentum") {
    return { kind: "momentum", target: clamp(Math.round(position), 0, last), stiffness: 0, damping: 1 };
  }

  if (mode === "paged") {
    const base = clamp(Math.round(clampIndex(input.origin ?? position, count)), 0, last);
    const distance = position - base;
    const advance = Math.abs(distance) > 0.22 || Math.abs(velocity) > 0.7;
    const direction = distance + velocity * 0.3 > 0 ? 1 : -1;
    return {
      kind: "rest",
      target: clamp(advance ? base + direction : base, 0, last),
      stiffness: 7,
      damping: 1,
    };
  }

  const stiffness = mode === "magnet" ? 7 : mode === "spring" ? 10 : 8.5;
  return {
    kind: "rest",
    target: clamp(Math.round(position + velocity * 0.26), 0, last),
    stiffness,
    damping: mode === "spring" ? 0.72 : 1,
  };
}

/**
 * Cumulative lag multipliers for a chain of followers. Each icon lags more than the one before it, so a moving
 * panel pulls its neighbours apart and then gathers them back.
 */
export function followerChain(count: number, ratio = 0.6): number[] {
  const chain = [0];
  for (let index = 1; index < count; index += 1) {
    chain.push(chain[index - 1] + Math.pow(ratio, index - 1));
  }
  return chain;
}

/**
 * Lag for one follower, blended between the two travel orderings so a change of drag direction never jumps.
 * `directionBlend` is -1 for a leftward leader, 0 for either, and 1 for a rightward one.
 */
export function followerTau(
  index: number,
  count: number,
  baseTau: number,
  directionBlend = 0,
  chain: number[] = followerChain(count),
): number {
  if (baseTau <= 0 || count <= 0) return 0;
  const weight = (1 + clamp(directionBlend, -1, 1)) / 2;
  const forward = chain[index] ?? 0;
  const backward = chain[count - 1 - index] ?? 0;
  return baseTau * (weight * forward + (1 - weight) * backward);
}
