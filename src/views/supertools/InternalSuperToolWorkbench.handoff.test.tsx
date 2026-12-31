// @vitest-environment jsdom
import React, { act } from "react"
import { createRoot } from "react-dom/client"
import { MemoryRouter } from "react-router-dom"
import { afterEach, describe, expect, it, vi } from "vitest"
import { fallbackContext, GlobalDataContext } from "../../context/GlobalDataContextTypes"
import { persistViewTubeActionPacket, createViewTubeActionPacket } from "../../services/viewTubeToolChains"
import { PackagingLabProRoute } from "../PackagingLabPro"

describe("Packaging Lab Pro handoff intake", () => {
  afterEach(() => {
    document.body.innerHTML = ""
    window.localStorage.clear()
    window.history.replaceState({}, "", "/")
  })

  it("loads a Packaging Intelligence handoff into the workbench notes", async () => {
    const packet = createViewTubeActionPacket({
      sourceToolId: "packaging-intelligence",
      sourceKind: "widget",
      payloadKind: "analysis",
      title: "Cavalry packaging intelligence",
      summary: "CTR is trailing impressions.",
      payload: {
        videoId: "video-1",
        diagnosis: "low-ctr",
        headline: "Tighten the cavalry promise",
        rationale: "Impressions are healthy but the click is weak.",
        metrics: { impressions: 12000, ctr: 2.1, avp: 41, views: 860 },
        package: {
          titleVariants: 3,
          selectedTitleLabel: "Cavalry explained",
          thumbnailVariants: 2,
          selectedThumbnailLabel: "Charge still",
          openBlockers: 1,
        },
        missingEvidence: ["thumbnail contrast"],
      },
      channelId: "channel-1",
      videoId: "video-1",
      evidence: ["video-1"],
      provenance: ["Packaging Intelligence"],
      suggestedTargets: ["packaging-lab-pro"],
    })
    persistViewTubeActionPacket(packet)
    window.history.replaceState({}, "", `/packaging-lab-pro?handoff=${encodeURIComponent(packet.id)}`)

    const host = document.body.appendChild(document.createElement("div"))
    const root = createRoot(host)
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true)
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={[`/packaging-lab-pro?handoff=${encodeURIComponent(packet.id)}`]}>
          <GlobalDataContext.Provider value={fallbackContext}>
            <PackagingLabProRoute />
          </GlobalDataContext.Provider>
        </MemoryRouter>,
      )
    })
    await act(async () => {
      await Promise.resolve()
    })

    expect(host.textContent).toContain("Incoming ViewTube handoff")
    expect(host.textContent).toContain("Cavalry packaging intelligence")
    const notes = host.querySelector<HTMLTextAreaElement>("#packaging-lab-pro-notes")
    expect(notes?.value).toContain("Diagnosis: low-ctr")
    expect(notes?.value).toContain("Tighten the cavalry promise")
    expect(notes?.value).toContain("thumbnail contrast")
    expect(notes?.value).toContain("impressions 12000")

    await act(async () => root.unmount())
    host.remove()
    vi.unstubAllGlobals()
  })
})
