import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { StudioSnapAccordion } from "./StudioSnapAccordion";

const items = [
  { id: "dashboard", accessibleLabel: "Dashboard", icon: <span>D</span>, label: "Dashboard", color: "#FA618A", pairColor: "#FF7F6B" },
  { id: "studio", accessibleLabel: "Studio", icon: <span>S</span>, label: "Studio", color: "#FF7F6B", pairColor: "#FFA85C" },
  { id: "menu", accessibleLabel: "Open navigation", icon: <span>M</span>, color: "#3FEE56" },
] as const;

describe("StudioSnapAccordion", () => {
  it("renders navigation semantics, not tabs", () => {
    const html = renderToStaticMarkup(<StudioSnapAccordion items={items} accessibleLabel="Primary" />);
    expect(html).toContain('role="navigation"');
    expect(html).toContain('aria-label="Primary"');
    expect(html).not.toContain("tablist");
    expect(html).not.toContain("tabpanel");
  });

  it("marks only the current route with aria-current, independently of the open section", () => {
    const html = renderToStaticMarkup(
      <StudioSnapAccordion items={items} accessibleLabel="Primary" openIndex={1} currentIndex={0} />,
    );
    expect(html.match(/aria-current="page"/g)).toHaveLength(1);
    expect(html).toContain('data-open="true"');
  });

  it("reveals one section at a time", () => {
    const html = renderToStaticMarkup(
      <StudioSnapAccordion items={items} accessibleLabel="Primary" defaultOpenIndex={1} />,
    );
    expect(html.match(/data-open="true"/g)).toHaveLength(1);
    expect(html.match(/data-open="false"/g)).toHaveLength(2);
  });

  it("keeps the label decorative so the accessible name comes from one place", () => {
    const html = renderToStaticMarkup(<StudioSnapAccordion items={items} accessibleLabel="Primary" />);
    expect(html).toContain('class="vt-snap-accordion__label" aria-hidden="true"');
    expect(html).toContain('aria-label="Dashboard"');
    expect(html).toContain('class="vt-snap-accordion__icon" aria-hidden="true"');
  });

  it("renders anchors for href items and buttons otherwise", () => {
    const html = renderToStaticMarkup(
      <StudioSnapAccordion
        items={[{ ...items[0], href: "/studio" }, items[1]]}
        accessibleLabel="Primary"
      />,
    );
    expect(html).toContain('href="/studio"');
    expect(html).toContain("<button");
  });

  it("removes disabled sections from the tab order", () => {
    const html = renderToStaticMarkup(
      <StudioSnapAccordion items={[{ ...items[0], disabled: true }, items[1]]} accessibleLabel="Primary" />,
    );
    expect(html).toContain('aria-disabled="true"');
    expect(html).toContain('tabindex="-1"');
  });

  it("carries size, variant, border, and full-bleed state on the root", () => {
    const html = renderToStaticMarkup(
      <StudioSnapAccordion
        items={items}
        accessibleLabel="Primary"
        sizeVariant="compact"
        variant="black"
        borderTone="white"
        fullBleed
      />,
    );
    expect(html).toContain('data-size="compact"');
    expect(html).toContain('data-variant="black"');
    expect(html).toContain('data-border="white"');
    expect(html).toContain("vt-snap-accordion--full-bleed");
  });

  it("does not touch window while rendering on the server", () => {
    const html = renderToStaticMarkup(<StudioSnapAccordion items={items} accessibleLabel="Primary" />);
    expect(html).toContain("vt-snap-accordion__track");
  });
});
