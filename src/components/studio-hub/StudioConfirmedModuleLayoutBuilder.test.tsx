import React from "react";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { StudioConfirmedModuleLayoutBuilder } from "./StudioConfirmedModuleLayoutBuilder";

describe("confirmed primitive module layout builder", () => {
  it("renders component, size, and column-width selectors with add and new-row actions", () => {
    const html = renderToStaticMarkup(<StudioConfirmedModuleLayoutBuilder />);
    expect(html).toContain("COMPONENT / PRIMITIVE");
    expect(html).toContain("COLUMN WIDTH");
    expect(html).toContain("Add selected component to current row");
    expect(html).toContain("NEW ROW");
  });
});
