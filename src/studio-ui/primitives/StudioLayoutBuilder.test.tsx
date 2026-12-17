import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { STUDIO_LAYOUT_BUILDER_ENTRIES } from "./StudioLayoutBuilder";

const sizes = ["supreme", "standard", "compact", "mini", "micro"] as const;

describe("Studio Layout Builder registry", () => {
  it("keeps component IDs unique and labels non-empty", () => {
    const ids = STUDIO_LAYOUT_BUILDER_ENTRIES.map(entry => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(STUDIO_LAYOUT_BUILDER_ENTRIES.every(entry => entry.label.trim().length > 0)).toBe(true);
  });

  it("renders every registered primitive at all five global size brackets", () => {
    for (const entry of STUDIO_LAYOUT_BUILDER_ENTRIES) {
      for (const size of sizes) {
        expect(() => renderToStaticMarkup(entry.render(size))).not.toThrow();
      }
    }
  });
});
