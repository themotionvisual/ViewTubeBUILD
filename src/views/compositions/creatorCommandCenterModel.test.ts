import { describe, expect, it } from "vitest"
import { buildCreatorCommandCenterModel } from "./creatorCommandCenterModel"

describe("buildCreatorCommandCenterModel", () => {
  it("keeps disconnected channel metrics unavailable instead of showing false zeroes", () => {
    const model = buildCreatorCommandCenterModel({
      authenticated: false,
      projects: [],
      builds: [],
      todayTaskCount: 0,
      upcomingTaskCount: 0,
      recentUploadCount: 0,
      alerts: ["Connect your channel to enable live analytics sync."],
    })

    expect(model.connectionState).toBe("disconnected")
    expect(model.metrics.channelUploads.value).toBe("—")
    expect(model.metrics.projects.value).toBe("0")
  })

  it("summarizes active builds and their blockers from ContentBuild records", () => {
    const model = buildCreatorCommandCenterModel({
      authenticated: true,
      projects: [{ id: "p-1", name: "Austerlitz" }],
      builds: [
        { id: "b-1", stage: "script", workflow: { blockerIds: ["asset-1", "approval-1"] } },
        { id: "b-2", stage: "published", workflow: { blockerIds: [] } },
      ],
      todayTaskCount: 2,
      upcomingTaskCount: 3,
      recentUploadCount: 1,
      alerts: [],
    })

    expect(model.metrics.projects.value).toBe("1")
    expect(model.metrics.activeBuilds.value).toBe("1")
    expect(model.metrics.blockers.value).toBe("2")
    expect(model.metrics.channelUploads.value).toBe("1")
    expect(model.operationalState).toBe("healthy")
  })

  it("does not label a workspace healthy while source alerts remain", () => {
    const model = buildCreatorCommandCenterModel({
      authenticated: true,
      projects: [],
      builds: [],
      todayTaskCount: 0,
      upcomingTaskCount: 0,
      recentUploadCount: 0,
      alerts: ["Analytics sync is stale."],
    })

    expect(model.operationalState).toBe("attention")
    expect(model.alerts).toEqual(["Analytics sync is stale."])
  })
})
