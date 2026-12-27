export type PlaylistMembershipVisibilityState = "idle" | "loading" | "ready" | "error"

export interface PlaylistMembershipVisibility {
  state: PlaylistMembershipVisibilityState
  headline: string
  titles: string[]
  warning: string | null
}

export const describePlaylistMembershipVisibility = (input: {
  state: PlaylistMembershipVisibilityState
  membershipPlaylistIds: string[]
  playlists: Array<{ id: string; title: string }>
}): PlaylistMembershipVisibility => {
  if (input.state === "loading") {
    return {
      state: "loading",
      headline: "Loading playlist membership…",
      titles: [],
      warning: null,
    }
  }
  if (input.state === "error") {
    return {
      state: "error",
      headline: "Playlist membership could not be loaded.",
      titles: [],
      warning: "Video details are still available. Playlist membership is unknown until it reloads.",
    }
  }
  if (input.state === "idle") {
    return {
      state: "idle",
      headline: "Select a video to see playlist membership.",
      titles: [],
      warning: null,
    }
  }

  const titles = input.membershipPlaylistIds
    .map((playlistId) => input.playlists.find((playlist) => playlist.id === playlistId)?.title || playlistId)
    .filter(Boolean)

  return {
    state: "ready",
    headline: titles.length
      ? `This video is in ${titles.length} playlist${titles.length === 1 ? "" : "s"}.`
      : "This video is not in any channel playlist.",
    titles,
    warning: null,
  }
}
