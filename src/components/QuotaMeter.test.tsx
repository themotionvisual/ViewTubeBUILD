import { describe, expect, it } from "vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { QuotaMeterPresentation } from "./QuotaMeter"
import { QUOTA_BAND_LABELS } from "./quotaMeterLabels"
import { summarizeQuotaBudget } from "../services/youtube/quotaPlan"

describe("QuotaMeterPresentation", () => {
  it("renders band, bar width and figures for a healthy budget", () => {
    const html = renderToStaticMarkup(
      <QuotaMeterPresentation summary={summarizeQuotaBudget(2000)} note="estimate" />,
    )
    expect(html).toContain('data-vt-quota-meter=""')
    expect(html).toContain('data-level="ok"')
    expect(html).toContain('data-vt-quota-bar=""')
    expect(html).toContain("width:20%")
    expect(html).toContain("2,000 / 10,000 units used")
    expect(html).toContain("8,000 left")
  })

  it("labels watch and critical bands and clamps over-limit width", () => {
    expect(QUOTA_BAND_LABELS.watch).toBe("WATCH")
    expect(QUOTA_BAND_LABELS.critical).toBe("CRITICAL")
    const over = renderToStaticMarkup(
      <QuotaMeterPresentation summary={summarizeQuotaBudget(12000)} />,
    )
    expect(over).toContain('data-level="critical"')
    expect(over).toContain("width:100%")
  })
})
