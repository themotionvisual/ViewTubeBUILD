import { describe, expect, it } from "vitest"
import { describePlaylistMembershipVisibility } from "./videoManagerPlaylistVisibility"

describe("Video Manager playlist membership visibility", () => {
  const playlists = [
    { id: "pl-1", title: "Series A" },
    { id: "pl-2", title: "Series B" },
  ]

  it("shows a loading state instead of an empty membership list", () => {
    expect(describePlaylistMembershipVisibility({
      state: "loading",
      membershipPlaylistIds: [],
      playlists,
    }).headline).toBe("Loading playlist membership…")
  })

  it("keeps membership failure distinct from an empty playlist set", () => {
    const visibility = describePlaylistMembershipVisibility({
      state: "error",
      membershipPlaylistIds: [],
      playlists,
    })
    expect(visibility.headline).toContain("could not be loaded")
    expect(visibility.warning).toContain("unknown")
    expect(visibility.headline).not.toContain("not in any")
  })

  it("lists current playlist titles when membership is ready", () => {
    const visibility = describePlaylistMembershipVisibility({
      state: "ready",
      membershipPlaylistIds: ["pl-2"],
      playlists,
    })
    expect(visibility.headline).toContain("1 playlist")
    expect(visibility.titles).toEqual(["Series B"])
  })
})
