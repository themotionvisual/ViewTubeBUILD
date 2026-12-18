import { describe, expect, it } from "vitest";

import {
  computeLayout,
  criticalStep,
  easeSnap,
  followerChain,
  followerTau,
  inverseEaseSnap,
  magnetWarp,
  sectionOffsets,
  settlePlan,
  snapPanelWidth,
  snapScroll,
} from "./snapAccordionEngine";

const layoutFor = (count: number, innerWidth: number) =>
  computeLayout({ count, innerWidth, iconSize: 24, stroke: 2, maxLabelWidth: 132 });

describe("easeSnap", () => {
  it("is monotonic and pinned at both ends", () => {
    expect(easeSnap(0)).toBe(0);
    expect(easeSnap(1)).toBe(1);
    let previous = -1;
    for (let step = 0; step <= 100; step += 1) {
      const value = easeSnap(step / 100);
      expect(value).toBeGreaterThanOrEqual(previous);
      previous = value;
    }
  });

  it("round-trips through its inverse", () => {
    for (const value of [0, 0.1, 0.35, 0.5, 0.72, 0.93, 1]) {
      expect(inverseEaseSnap(easeSnap(value))).toBeCloseTo(value, 3);
    }
  });
});

describe("criticalStep", () => {
  it("converges on the target and never overshoots", () => {
    let position = 0;
    let velocity = 0;
    let previous = 0;
    for (let frame = 0; frame < 400; frame += 1) {
      [position, velocity] = criticalStep(position, velocity, 3, 2 / 0.09, 1 / 60);
      expect(position).toBeGreaterThanOrEqual(previous - 1e-9);
      expect(position).toBeLessThanOrEqual(3 + 1e-9);
      previous = position;
    }
    expect(position).toBeCloseTo(3, 3);
    expect(Math.abs(velocity)).toBeLessThan(1e-2);
  });
});

describe("computeLayout", () => {
  it("measures an overflowing phone rail as scrollable", () => {
    const layout = layoutFor(12, 390);
    expect(layout.scrollable).toBe(true);
    expect(layout.total).toBeGreaterThan(390);
    expect(layout.labelPanel).toBeGreaterThan(0);
  });

  it("fills the remainder when every section fits", () => {
    const layout = layoutFor(3, 900);
    expect(layout.scrollable).toBe(false);
    expect(layout.total).toBeCloseTo(900, 5);
  });

  it("is empty rather than negative with no sections", () => {
    expect(computeLayout({ count: 0, innerWidth: 300, iconSize: 24, stroke: 2, maxLabelWidth: 100 }).total).toBe(0);
  });
});

describe("sectionOffsets", () => {
  it("starts at the rail edge and advances monotonically", () => {
    const layout = layoutFor(5, 390);
    const offsets = sectionOffsets(layout, 0);
    expect(offsets[0]).toBe(0);
    for (let index = 1; index < offsets.length; index += 1) {
      expect(offsets[index]).toBeGreaterThan(offsets[index - 1]);
    }
  });

  it("opens one panel and leaves the rest collapsed at rest", () => {
    const layout = layoutFor(5, 390);
    const open = sectionOffsets(layout, 2);
    // A section's panel follows it, so the revealed gap is the one after the open section.
    const collapsedGap = open[1] - open[0];
    const revealedGap = open[3] - open[2];
    expect(collapsedGap).toBeCloseTo(layout.iconSize + layout.stroke, 5);
    expect(revealedGap).toBeCloseTo(layout.iconSize + 2 * layout.stroke + layout.labelPanel, 5);
    expect(revealedGap).toBeGreaterThan(collapsedGap + layout.labelPanel);
  });
});

describe("scroll and panels", () => {
  it("never scrolls past either end", () => {
    const layout = layoutFor(12, 390);
    expect(snapScroll(layout, -5)).toBe(0);
    expect(snapScroll(layout, 0)).toBe(0);
    expect(snapScroll(layout, 99)).toBeCloseTo(Math.max(0, layout.total - 390), 5);
  });

  it("gives every panel a non-negative width", () => {
    const layout = layoutFor(12, 390);
    const lefts = sectionOffsets(layout, 4);
    const scroll = snapScroll(layout, 4);
    for (let index = 0; index < layout.count; index += 1) {
      const width = snapPanelWidth(layout, index, lefts[index] - scroll, (lefts[index + 1] ?? 0) - scroll, scroll);
      expect(width).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("settlePlan", () => {
  const base = { position: 2.1, velocity: 0, count: 6 };

  it("glides to the nearest section from rest", () => {
    expect(settlePlan({ ...base, mode: "glide" })).toEqual({
      kind: "rest",
      target: 2,
      stiffness: 8.5,
      damping: 1,
    });
  });

  it("uses velocity to pick the destination", () => {
    expect(settlePlan({ ...base, position: 2.4, velocity: 1.4, mode: "glide" }).target).toBe(3);
  });

  it("rolls back under paged when the move is small", () => {
    expect(settlePlan({ ...base, position: 2.1, velocity: 0.1, mode: "paged", origin: 2 }).target).toBe(2);
  });

  it("advances under paged past the threshold", () => {
    expect(settlePlan({ ...base, position: 2.4, velocity: 0.1, mode: "paged", origin: 2 }).target).toBe(3);
  });

  it("reports momentum separately and stays in range", () => {
    const plan = settlePlan({ ...base, position: 99, velocity: 2, mode: "momentum" });
    expect(plan.kind).toBe("momentum");
    expect(plan.target).toBe(5);
  });
});

describe("follower lags", () => {
  it("increases with distance from the leader", () => {
    const chain = followerChain(6, 0.6);
    expect(chain[0]).toBe(0);
    const base = 0.09;
    const near = followerTau(1, 6, base, 1, chain);
    const far = followerTau(4, 6, base, 1, chain);
    expect(far).toBeGreaterThan(near);
  });

  it("is zero for the leading icon", () => {
    expect(followerTau(0, 6, 0.09, 1)).toBe(0);
  });
});

describe("magnetWarp", () => {
  it("is the identity at whole and half sections", () => {
    expect(magnetWarp(0)).toBeCloseTo(0, 6);
    expect(magnetWarp(0.5)).toBeCloseTo(0.5, 6);
    expect(magnetWarp(2)).toBeCloseTo(2, 6);
  });
});
