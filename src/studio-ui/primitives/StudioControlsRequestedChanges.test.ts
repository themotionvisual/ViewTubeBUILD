import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { StudioCheckbox, StudioSquareIconButton, StudioXCheckbox } from "./StudioControls";

const source = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
describe("Studio controls geometry and global toggle focus defaults", () => {
  it("removes the standalone icon button export and implementation", () => {
    expect(source("src/studio-ui/primitives/StudioControls.tsx")).not.toContain("StudioIconButton");
    expect(source("src/studio-ui/index.ts")).not.toContain("StudioIconButton");
  });
  it("locks square icon buttons and checkbox faces to a 1:1 footprint", () => {
    const css = source("src/styles/studio-control-system.css");
    expect(css).toContain("aspect-ratio: 1 / 1");
    expect(css).toContain("button.vt-studio-44-choice.is-checkbox");
    expect(source("src/studio-ui/primitives/StudioControls.tsx")).toContain('shape = kind === "checkbox" ? "rect" : "round"');
    const check = renderToStaticMarkup(React.createElement(StudioCheckbox, { checked: false }));
    const xbox = renderToStaticMarkup(React.createElement(StudioXCheckbox, { checked: false }));
    expect(check).toContain("is-rect");
    expect(xbox).toContain("is-rect");
    expect(check).not.toContain("is-round");
    expect(xbox).not.toContain("is-round");
    const squareIcon = renderToStaticMarkup(React.createElement(StudioSquareIconButton, { label: "Square", icon: React.createElement("span", null, "+") }));
    expect(squareIcon).toContain('data-vt-studio-square-icon-button="true"');
  });
  it("imports global focus defaults for the four value toggle families", () => {
    const toggles = source("src/studio-ui/primitives/StudioValueToggles.tsx");
    expect(toggles).toContain("STUDIO_GLOBAL_DEFAULTS");
    expect(toggles).toContain("STUDIO_FOCUS_INTERACTION_TOKENS");
    const css = source("src/styles/studio-control-value-toggles.css");
    expect(css).toContain(".vt-studio-value-toggle--double:focus-within");
    expect(css).toContain(".vt-studio-split-shell.vt-studio-value-toggle:not(.vt-studio-value-toggle--nested):focus-within");
  });
});
