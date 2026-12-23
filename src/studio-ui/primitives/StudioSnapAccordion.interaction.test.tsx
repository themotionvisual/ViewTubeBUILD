// @vitest-environment jsdom

import React, { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRoot, type Root } from "react-dom/client";

import { StudioSnapAccordion } from "./StudioSnapAccordion";

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

const items = [
  { id: "dashboard", accessibleLabel: "Dashboard", icon: <span>D</span>, label: "Dashboard" },
  { id: "studio", accessibleLabel: "Studio", icon: <span>S</span>, label: "Studio" },
  { id: "projects", accessibleLabel: "Projects", icon: <span>P</span>, label: "Projects" },
] as const;

const pointer = (type: string, init: { clientX?: number; clientY?: number; pointerType?: string } = {}) => {
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    clientX: init.clientX ?? 0,
    clientY: init.clientY ?? 0,
  });
  Object.defineProperty(event, "pointerType", { value: init.pointerType ?? "mouse" });
  Object.defineProperty(event, "pointerId", { value: 1 });
  return event;
};

const tap = (element: HTMLElement) => {
  element.dispatchEvent(pointer("pointerdown", { clientX: 40 }));
  element.dispatchEvent(pointer("pointerup", { clientX: 40 }));
};

describe("StudioSnapAccordion interactions", () => {
  let host: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    vi.stubGlobal("ResizeObserver", ResizeObserverStub);
    host = document.createElement("div");
    document.body.appendChild(host);
    root = createRoot(host);
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  });

  const sections = () => Array.from(host.querySelectorAll<HTMLElement>(".vt-snap-accordion__section"));

  it("navigates once on a tap and opens the tapped section", async () => {
    const onActivate = vi.fn();
    const onOpenIndexChange = vi.fn();
    await act(async () => {
      root.render(
        <StudioSnapAccordion
          items={items.map((item, index) => (index === 1 ? { ...item, onActivate } : item))}
          accessibleLabel="Primary"
          onOpenIndexChange={onOpenIndexChange}
        />,
      );
    });

    await act(async () => {
      tap(sections()[1]);
      // The browser also dispatches a click after pointerup; it must not fire a second navigation.
      sections()[1].dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });

    expect(onActivate).toHaveBeenCalledTimes(1);
    expect(onOpenIndexChange).toHaveBeenCalledWith(1);
    expect(sections()[1].getAttribute("data-open")).toBe("true");
  });

  it("does not navigate while dragging, even past several sections", async () => {
    const onActivate = vi.fn();
    const onOpenIndexChange = vi.fn();
    await act(async () => {
      root.render(
        <StudioSnapAccordion
          items={[items[0], { ...items[1], onActivate }, items[2]]}
          accessibleLabel="Primary"
          onOpenIndexChange={onOpenIndexChange}
          motion="paged"
        />,
      );
    });

    const viewport = host.querySelector<HTMLElement>(".vt-snap-accordion__viewport")!;
    await act(async () => {
      viewport.dispatchEvent(pointer("pointerdown", { clientX: 200 }));
      viewport.dispatchEvent(pointer("pointermove", { clientX: 120 }));
      viewport.dispatchEvent(pointer("pointerup", { clientX: 120 }));
    });

    expect(onActivate).not.toHaveBeenCalled();
    expect(onOpenIndexChange).toHaveBeenCalled();
  });

  it("reveals on the first touch and navigates on the second", async () => {
    const onActivate = vi.fn();
    const onOpenIndexChange = vi.fn();
    await act(async () => {
      root.render(
        <StudioSnapAccordion
          items={[items[0], { ...items[1], onActivate }, items[2]]}
          accessibleLabel="Primary"
          touchActivation="reveal"
          onOpenIndexChange={onOpenIndexChange}
        />,
      );
    });

    await act(async () => {
      sections()[1].dispatchEvent(pointer("pointerdown", { clientX: 30, pointerType: "touch" }));
      sections()[1].dispatchEvent(pointer("pointerup", { clientX: 30, pointerType: "touch" }));
    });
    expect(onActivate).not.toHaveBeenCalled();
    expect(onOpenIndexChange).toHaveBeenCalledWith(1);
    expect(sections()[1].getAttribute("data-open")).not.toBe("false");

    await act(async () => {
      sections()[1].dispatchEvent(pointer("pointerdown", { clientX: 30, pointerType: "touch" }));
      sections()[1].dispatchEvent(pointer("pointerup", { clientX: 30, pointerType: "touch" }));
    });
    expect(onActivate).toHaveBeenCalledTimes(1);
  });

  it("still navigates on a mouse click even when touch reveal is on", async () => {
    const onActivate = vi.fn();
    await act(async () => {
      root.render(
        <StudioSnapAccordion
          items={[{ ...items[0], onActivate }, items[1], items[2]]}
          accessibleLabel="Primary"
          touchActivation="reveal"
        />,
      );
    });

    await act(async () => {
      sections()[0].dispatchEvent(pointer("pointerdown", { clientX: 30 }));
      sections()[0].dispatchEvent(pointer("pointerup", { clientX: 30 }));
    });
    expect(onActivate).toHaveBeenCalledTimes(1);
  });

  it("does not navigate when a drag ends on a section", async () => {
    const onActivate = vi.fn();
    await act(async () => {
      root.render(
        <StudioSnapAccordion items={[{ ...items[0], onActivate }, items[1], items[2]]} accessibleLabel="Primary" />,
      );
    });

    const viewport = host.querySelector<HTMLElement>(".vt-snap-accordion__viewport")!;
    await act(async () => {
      sections()[0].dispatchEvent(pointer("pointerdown", { clientX: 200 }));
      viewport.dispatchEvent(pointer("pointermove", { clientX: 150 }));
      sections()[0].dispatchEvent(pointer("pointerup", { clientX: 150 }));
    });

    expect(onActivate).not.toHaveBeenCalled();
  });

  it("opens on hover without navigating", async () => {
    vi.useFakeTimers();
    const onActivate = vi.fn();
    const onOpenIndexChange = vi.fn();
    await act(async () => {
      root.render(
        <StudioSnapAccordion
          items={[items[0], { ...items[1], onActivate }, items[2]]}
          accessibleLabel="Primary"
          onOpenIndexChange={onOpenIndexChange}
          hoverIntentMs={10}
        />,
      );
    });

    await act(async () => {
      sections()[1].dispatchEvent(pointer("pointerover", { pointerType: "mouse" }));
      vi.advanceTimersByTime(20);
    });

    expect(onOpenIndexChange).toHaveBeenCalledWith(1);
    expect(onActivate).not.toHaveBeenCalled();
    vi.useRealTimers();
  });

  it("ignores hover intent triggered by the rail shifting under a still cursor", async () => {
    vi.useFakeTimers();
    const onOpenIndexChange = vi.fn();
    await act(async () => {
      root.render(
        <StudioSnapAccordion
          items={items}
          accessibleLabel="Primary"
          onOpenIndexChange={onOpenIndexChange}
          hoverIntentMs={10}
        />,
      );
    });

    await act(async () => {
      sections()[1].dispatchEvent(pointer("pointerover", { clientX: 60, clientY: 20 }));
      vi.advanceTimersByTime(20);
    });
    expect(onOpenIndexChange).toHaveBeenLastCalledWith(1);

    await act(async () => {
      // A different section slides under the untouched cursor and reports an enter at the same coordinates.
      sections()[2].dispatchEvent(pointer("pointerover", { clientX: 60, clientY: 20 }));
      vi.advanceTimersByTime(20);
    });
    expect(onOpenIndexChange).toHaveBeenLastCalledWith(1);

    await act(async () => {
      sections()[2].dispatchEvent(pointer("pointerover", { clientX: 180, clientY: 20 }));
      vi.advanceTimersByTime(20);
    });
    expect(onOpenIndexChange).toHaveBeenLastCalledWith(2);
    vi.useRealTimers();
  });

  it("keeps the current-page marker on the live route while another section is open", async () => {
    await act(async () => {
      root.render(<StudioSnapAccordion items={items} accessibleLabel="Primary" currentIndex={0} defaultOpenIndex={0} />);
    });

    await act(async () => {
      tap(sections()[2]);
    });

    const current = host.querySelectorAll('[aria-current="page"]');
    expect(current).toHaveLength(1);
    expect(current[0]?.getAttribute("aria-label")).toBe("Dashboard");
    expect(sections()[2].hasAttribute("aria-current")).toBe(false);
  });

  it("navigates with Enter and Space", async () => {
    const onActivate = vi.fn();
    await act(async () => {
      root.render(
        <StudioSnapAccordion items={[{ ...items[0], onActivate }, items[1], items[2]]} accessibleLabel="Primary" />,
      );
    });

    await act(async () => {
      sections()[0].dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      sections()[0].dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    });

    expect(onActivate).toHaveBeenCalledTimes(2);
  });

  it("browses with arrow keys without navigating", async () => {
    const onActivate = vi.fn();
    const onOpenIndexChange = vi.fn();
    await act(async () => {
      root.render(
        <StudioSnapAccordion
          items={items.map((item, index) => (index === 2 ? { ...item, onActivate } : item))}
          accessibleLabel="Primary"
          onOpenIndexChange={onOpenIndexChange}
        />,
      );
    });

    await act(async () => {
      sections()[0].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    });

    expect(onOpenIndexChange).toHaveBeenCalledWith(1);
    expect(onActivate).not.toHaveBeenCalled();
  });

  it("moves to the ends with Home and End", async () => {
    const onOpenIndexChange = vi.fn();
    await act(async () => {
      root.render(
        <StudioSnapAccordion items={items} accessibleLabel="Primary" onOpenIndexChange={onOpenIndexChange} />,
      );
    });

    await act(async () => {
      sections()[0].dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }));
    });
    expect(onOpenIndexChange).toHaveBeenLastCalledWith(2);

    await act(async () => {
      sections()[2].dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    });
    expect(onOpenIndexChange).toHaveBeenLastCalledWith(0);
  });
});
