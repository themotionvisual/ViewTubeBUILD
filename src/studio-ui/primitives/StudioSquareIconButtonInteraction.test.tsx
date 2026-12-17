// @vitest-environment jsdom

import React, { act } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { createRoot, type Root } from "react-dom/client"
import { StudioSquareIconButton, StudioSquareIconButtonGroup } from "./StudioControls"

describe("StudioSquareIconButton interactions", () => {
  let host: HTMLDivElement
  let root: Root

  beforeEach(() => {
    ;(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
    host = document.createElement("div")
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it("does not pop on mount, then replays opt-in pop feedback on activation", async () => {
    await act(async () => {
      root.render(<StudioSquareIconButton label="Refresh" icon={<span>↻</span>} animate />)
    })

    const button = host.querySelector("button")
    expect(button).not.toBeNull()
    expect(button?.hasAttribute("data-pop")).toBe(false)

    await act(async () => {
      button?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    })

    expect(button?.getAttribute("data-pop")).toBe("true")
  })

  it("keeps notification feedback quiet on mount and replays it after count changes", async () => {
    await act(async () => {
      root.render(
        <StudioSquareIconButton
          label="Pending notifications"
          icon={<span>●</span>}
          effect="notification"
          badge={2}
        />,
      )
    })

    const button = host.querySelector("button")
    expect(button?.getAttribute("data-has-badge")).toBe("true")
    expect(button?.hasAttribute("data-notification-pulse")).toBe(false)

    await act(async () => {
      root.render(
        <StudioSquareIconButton
          label="Pending notifications"
          icon={<span>●</span>}
          effect="notification"
          badge={3}
        />,
      )
    })

    expect(button?.getAttribute("data-notification-pulse")).toBe("true")
    expect(host.querySelector("[data-vt-square-badge]")?.textContent).toBe("3")

    await act(async () => {
      root.render(
        <StudioSquareIconButton
          label="Pending notifications"
          icon={<span>●</span>}
          effect="notification"
        />,
      )
    })

    expect(button?.hasAttribute("data-notification-pulse")).toBe(false)
    expect(host.querySelector("[data-vt-square-badge]")).toBeNull()
  })

  it("toggles the V3 selectable skin and emits the next selection state", async () => {
    const onSelectedChange = vi.fn()
    await act(async () => {
      root.render(
        <StudioSquareIconButton
          label="Select mode"
          icon={<span>✓</span>}
          variant="v3"
          onSelectedChange={onSelectedChange}
        />,
      )
    })

    const button = host.querySelector("button")
    expect(button?.getAttribute("aria-pressed")).toBe("false")

    await act(async () => {
      button?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    })

    expect(button?.getAttribute("aria-pressed")).toBe("true")
    expect(button?.getAttribute("data-selected")).toBe("true")
    expect(onSelectedChange).toHaveBeenCalledWith(true)
  })

  it("does not invoke actions or animation when disabled", async () => {
    const onClick = vi.fn()
    const onSelectedChange = vi.fn()
    await act(async () => {
      root.render(
        <StudioSquareIconButton
          label="Disabled mode"
          icon={<span>↻</span>}
          variant="v3"
          animate
          disabled
          onClick={onClick}
          onSelectedChange={onSelectedChange}
        />,
      )
    })

    const button = host.querySelector("button")
    await act(async () => {
      button?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }))
    })

    expect(onClick).not.toHaveBeenCalled()
    expect(onSelectedChange).not.toHaveBeenCalled()
    expect(button?.getAttribute("aria-pressed")).toBe("false")
    expect(button?.hasAttribute("data-pop")).toBe(false)
  })

  it("connects contextual tooltip text to the control for assistive technology", async () => {
    await act(async () => {
      root.render(
        <StudioSquareIconButton
          label="Edit item"
          icon={<span>✎</span>}
          effect="tooltip"
          tooltip="Edit this item"
        />,
      )
    })

    const button = host.querySelector("button")
    const tooltip = host.querySelector('[role="tooltip"]')
    expect(button?.getAttribute("aria-label")).toBe("Edit item")
    expect(button?.getAttribute("aria-describedby")).toBe(tooltip?.getAttribute("id"))
    expect(tooltip?.textContent).toBe("Edit this item")
  })

  it("does not change selection when the activation event is cancelled", async () => {
    await act(async () => {
      root.render(
        <StudioSquareIconButton
          label="Cancelled mode"
          icon={<span>✓</span>}
          variant="v3"
          onClick={(event) => event.preventDefault()}
        />,
      )
    })

    const button = host.querySelector("button")
    await act(async () => {
      button?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }))
    })

    expect(button?.getAttribute("aria-pressed")).toBe("false")
  })
  it("replays temporary heart activation without retaining selected state", async () => {
    await act(async () => {
      root.render(<StudioSquareIconButton label="Favorite" icon={<svg viewBox="0 0 24 24"><path d="M12 21 3 12a5 5 0 0 1 7-7l2 2 2-2a5 5 0 0 1 7 7z" /></svg>} effect="pop-on-activation" />)
    })
    const button = host.querySelector("button")
    expect(button?.getAttribute("aria-pressed")).toBeNull()
    await act(async () => { button?.dispatchEvent(new MouseEvent("click", { bubbles: true })) })
    expect(button?.getAttribute("data-pop")).toBe("true")
    expect(button?.getAttribute("aria-pressed")).toBeNull()
    expect(button?.getAttribute("data-icon-effect")).toBe("pop-on-activation")
  })

  it("increments the like counter on every activation", async () => {
    await act(async () => {
      root.render(<StudioSquareIconButton label="Like" icon={<span>👍</span>} effect="like" />)
    })
    const button = host.querySelector("button")
    expect(host.querySelector("[data-vt-square-badge]")?.textContent).toBe("0")
    await act(async () => { button?.dispatchEvent(new MouseEvent("click", { bubbles: true })) })
    expect(host.querySelector("[data-vt-square-badge]")?.textContent).toBe("1")
    await act(async () => { button?.dispatchEvent(new MouseEvent("click", { bubbles: true })) })
    expect(host.querySelector("[data-vt-square-badge]")?.textContent).toBe("2")
  })

  it("uses the alternate face for unlock and download completion states", async () => {
    await act(async () => {
      root.render(<>
        <StudioSquareIconButton label="Unlock" icon={<span>🔒</span>} activeIcon={<span>🔓</span>} effect="unlock" />
        <StudioSquareIconButton label="Download" icon={<span>↓</span>} activeIcon={<span>✓</span>} effect="download" />
      </>)
    })
    expect(host.querySelectorAll("[data-vt-square-morph-inner]")).toHaveLength(2)
    const buttons = host.querySelectorAll("button")
    await act(async () => { buttons[0]?.dispatchEvent(new MouseEvent("click", { bubbles: true })) })
    await act(async () => { buttons[1]?.dispatchEvent(new MouseEvent("click", { bubbles: true })) })
    expect(buttons[0]?.getAttribute("aria-pressed")).toBe("true")
    expect(buttons[1]?.getAttribute("aria-pressed")).toBe("true")
  })

  it("provides canonical Lucide icon presets without placeholder glyphs", async () => {
    await act(async () => {
      root.render(<>
        <StudioSquareIconButton label="Favorite" iconPreset="heart" effect="heart-pop" />
        <StudioSquareIconButton label="Notifications" iconPreset="bell" effect="bell-ring" />
        <StudioSquareIconButton label="Theme" iconPreset="sun-moon" effect="sun-moon" />
        <StudioSquareIconButton label="Unlock" iconPreset="lock-unlock" effect="lock-unlock" />
        <StudioSquareIconButton label="Download" iconPreset="download-check" effect="download-success" success />
        <StudioSquareIconButton label="Refresh" iconPreset="refresh" effect="refresh" />
        <StudioSquareIconButton label="Like" iconPreset="like" effect="like" />
      </>)
    })
    const buttons = [...host.querySelectorAll("button")]
    expect(buttons.map(button => button.getAttribute("data-icon-preset"))).toEqual([
      "heart", "bell", "sun-moon", "lock-unlock", "download-check", "refresh", "like",
    ])
    expect(buttons.every(button => button.querySelector("svg"))).toBe(true)
    expect(buttons[2]?.querySelector('[data-vt-square-morph-face="back"] [data-vt-sun-moon-glyph="moon"] [data-vt-sun-moon-disc="true"]')?.getAttribute("d")).toContain("A6.5 6.5")
    expect(buttons[2]?.querySelector('[data-vt-square-morph-face="front"] [data-vt-sun-moon-disc="true"]')?.getAttribute("r")).toBe("6.5")
    expect(buttons[3]?.querySelector('[data-vt-lock-body="true"]')).not.toBeNull()
    expect(buttons[3]?.querySelector('[data-vt-lock-shackle="true"]')).not.toBeNull()
    expect(buttons[4]?.querySelector('[data-vt-square-morph-face="back"] svg')).not.toBeNull()
    expect(buttons[4]?.getAttribute("data-success")).toBe("true")
  })

  it("replays the heart, bell, and refresh animation hooks on activation", async () => {
    await act(async () => {
      root.render(<>
        <StudioSquareIconButton label="Favorite" iconPreset="heart" effect="heart-pop" />
        <StudioSquareIconButton label="Notifications" iconPreset="bell" effect="bell-ring" />
        <StudioSquareIconButton label="Refresh" iconPreset="refresh" effect="refresh" />
      </>)
    })
    const buttons = [...host.querySelectorAll("button")]
    for (const button of buttons) {
      await act(async () => { button.dispatchEvent(new MouseEvent("click", { bubbles: true })) })
      expect(button.getAttribute("data-pop")).toBe("true")
    }
    expect(buttons[0]?.className).toContain("is-effect-heart-pop")
    expect(buttons[1]?.className).toContain("is-effect-bell-ring")
    expect(buttons[1]?.querySelector("[data-vt-square-alert-dot]")).not.toBeNull()
    expect(buttons[2]?.className).toContain("is-effect-refresh")
  })

})


describe("StudioSquareIconButtonGroup exclusive selection", () => {
  let host: HTMLDivElement
  let root: Root

  beforeEach(() => {
    ;(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
    host = document.createElement("div")
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it("lays out supplied buttons in one horizontal group and permits only one selected face", async () => {
    await act(async () => {
      root.render(<StudioSquareIconButtonGroup aria-label="Exclusive actions">
        <StudioSquareIconButton label="One" icon={<span>1</span>} variant="v3" defaultSelected />
        <StudioSquareIconButton label="Two" icon={<span>2</span>} variant="v3" />
        <StudioSquareIconButton label="Three" icon={<span>3</span>} variant="v3" />
      </StudioSquareIconButtonGroup>);
    });
    const group = host.querySelector('[data-vt-studio-square-icon-button-group="true"]');
    const buttons = [...(group?.querySelectorAll("button") ?? [])];
    expect(group?.classList.contains("vt-studio-square-icon-button-group")).toBe(true);
    expect(buttons.filter(button => button.getAttribute("aria-pressed") === "true")).toHaveLength(1);
    await act(async () => { buttons[1]?.dispatchEvent(new MouseEvent("click", { bubbles: true })) });
    expect(buttons.map(button => button.getAttribute("aria-pressed"))).toEqual(["false", "true", "false"]);
    await act(async () => { buttons[1]?.dispatchEvent(new MouseEvent("click", { bubbles: true })) });
    expect(buttons.map(button => button.getAttribute("aria-pressed"))).toEqual(["false", "true", "false"]);
    await act(async () => { buttons[2]?.dispatchEvent(new MouseEvent("click", { bubbles: true })) });
    expect(buttons.map(button => button.getAttribute("aria-pressed"))).toEqual(["false", "false", "true"]);
  });
});
