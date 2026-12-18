// @vitest-environment jsdom

import React, { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRoot, type Root } from "react-dom/client";

import { MobileSnapNavigation } from "./MobileSnapNavigation";
import { PRIMARY_NAV_ITEMS } from "./navigationContract";

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

const pointer = (type: string, init: { clientX?: number; clientY?: number } = {}) => {
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    clientX: init.clientX ?? 0,
    clientY: init.clientY ?? 0,
  });
  Object.defineProperty(event, "pointerType", { value: "mouse" });
  Object.defineProperty(event, "pointerId", { value: 1 });
  return event;
};

const tap = (element: HTMLElement) => {
  element.dispatchEvent(pointer("pointerdown", { clientX: 30 }));
  element.dispatchEvent(pointer("pointerup", { clientX: 30 }));
};

describe("MobileSnapNavigation", () => {
  let host: HTMLDivElement;
  let root: Root;

  const render = (props: Partial<React.ComponentProps<typeof MobileSnapNavigation>> = {}) => {
    const merged = {
      pathname: "/",
      onNavigate: vi.fn(),
      onOpenMenu: vi.fn(),
      menuOpen: false,
      ...props,
    };
    act(() => {
      root.render(<MobileSnapNavigation {...merged} />);
    });
    return merged;
  };

  const primarySections = () =>
    Array.from(host.querySelectorAll<HTMLElement>(".vt-mobile-snap__pages .vt-snap-accordion__section"));
  const accountSections = () =>
    Array.from(host.querySelectorAll<HTMLElement>(".vt-mobile-snap__account .vt-snap-accordion__section"));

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

  it("renders every primary page in contract order", () => {
    render();
    expect(primarySections().map((section) => section.getAttribute("aria-label"))).toEqual(
      PRIMARY_NAV_ITEMS.map((item) => item.label),
    );
  });

  it("opens the section for the current route and marks it current", () => {
    render({ pathname: "/projects" });
    const current = host.querySelectorAll('.vt-mobile-snap__pages [aria-current="page"]');
    expect(current).toHaveLength(1);
    expect(current[0]?.getAttribute("aria-label")).toBe("Projects");
  });

  it("resets the open section when the route changes outside the bar", () => {
    const props = render({ pathname: "/" });
    act(() => {
      root.render(<MobileSnapNavigation {...props} pathname="/vault" />);
    });
    const current = host.querySelector('.vt-mobile-snap__pages [aria-current="page"]');
    expect(current?.getAttribute("aria-label")).toBe("Vault");
  });

  it("navigates once on a tap", () => {
    const props = render();
    const studio = primarySections().find((section) => section.getAttribute("aria-label") === "Studio")!;
    act(() => tap(studio));
    expect(props.onNavigate).toHaveBeenCalledTimes(1);
    expect(props.onNavigate).toHaveBeenCalledWith("/studio");
  });

  it("does not navigate on a drag", () => {
    const props = render();
    const viewport = host.querySelector<HTMLElement>(".vt-mobile-snap__pages .vt-snap-accordion__viewport")!;
    const studio = primarySections().find((section) => section.getAttribute("aria-label") === "Studio")!;
    act(() => {
      studio.dispatchEvent(pointer("pointerdown", { clientX: 160 }));
      viewport.dispatchEvent(pointer("pointermove", { clientX: 80 }));
      studio.dispatchEvent(pointer("pointerup", { clientX: 80 }));
    });
    expect(props.onNavigate).not.toHaveBeenCalled();
  });

  it("prefetches the page as soon as a section opens", () => {
    const props = render({ onPrefetch: vi.fn() });
    const analytics = primarySections().find((section) => section.getAttribute("aria-label") === "Analytics")!;
    act(() => tap(analytics));
    expect(props.onPrefetch).toHaveBeenCalledWith("/local-analytics");
  });

  it("opens the drawer from the menu section", () => {
    const props = render();
    const menu = host.querySelector<HTMLButtonElement>(".vt-mobile-snap__action--menu")!;
    act(() => menu.click());
    expect(props.onOpenMenu).toHaveBeenCalledTimes(1);
    expect(menu.getAttribute("aria-expanded")).toBe("false");

    act(() => {
      root.render(
        <MobileSnapNavigation {...props} menuOpen />,
      );
    });
    expect(menu.getAttribute("aria-expanded")).toBe("true");
    expect(host.querySelector(".vt-mobile-snap")?.getAttribute("data-menu-open")).toBe("true");
  });

  it("switches to the account view and back", () => {
    const props = render();
    const profile = host.querySelector<HTMLButtonElement>(".vt-mobile-snap__action--profile")!;
    const accountLayer = host.querySelector<HTMLElement>(".vt-mobile-snap__account")!;
    expect(accountLayer.getAttribute("aria-hidden")).toBe("true");

    act(() => profile.click());
    expect(host.querySelector(".vt-mobile-snap")?.getAttribute("data-view")).toBe("account");
    expect(accountLayer.hasAttribute("aria-hidden")).toBe(false);

    const back = accountSections().find((section) => section.getAttribute("aria-label") === "Back to pages")!;
    act(() => tap(back));
    expect(host.querySelector(".vt-mobile-snap")?.getAttribute("data-view")).toBe("primary");
    expect(props.onNavigate).not.toHaveBeenCalled();
  });

  it("offers the account destinations from the application menu contract", () => {
    render();
    expect(accountSections().map((section) => section.getAttribute("aria-label"))).toEqual([
      "Back to pages",
      "Account & Channel",
      "Billing & Credits",
      "Settings",
      "Data & Privacy",
      "AI & Integrations",
    ]);
  });

  it("navigates to the account destination path", () => {
    const props = render();
    const billing = accountSections().find((section) => section.getAttribute("aria-label") === "Billing & Credits")!;
    act(() => tap(billing));
    expect(props.onNavigate).toHaveBeenCalledWith("/account?panel=billing");
  });

  it("routes the AI integrations destination to its handler", () => {
    const onOpenGeminiSettings = vi.fn();
    const props = render({ onOpenGeminiSettings });
    const integrations = accountSections().find(
      (section) => section.getAttribute("aria-label") === "AI & Integrations",
    )!;
    act(() => tap(integrations));
    expect(onOpenGeminiSettings).toHaveBeenCalledTimes(1);
    expect(props.onNavigate).not.toHaveBeenCalled();
  });

  it("reports view changes so the shell can keep the bar revealed", () => {
    const onViewChange = vi.fn();
    render({ onViewChange });
    expect(onViewChange).toHaveBeenLastCalledWith("primary");
    const profile = host.querySelector<HTMLButtonElement>(".vt-mobile-snap__action--profile")!;
    act(() => profile.click());
    expect(onViewChange).toHaveBeenLastCalledWith("account");
  });

  it("sends the logo to the dashboard", () => {
    const props = render();
    const logo = host.querySelector<HTMLButtonElement>(".vt-mobile-snap__logo button")!;
    act(() => logo.click());
    expect(props.onNavigate).toHaveBeenCalledWith("/");
  });
});
