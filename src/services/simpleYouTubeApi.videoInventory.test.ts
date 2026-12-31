import { beforeEach, describe, expect, it, vi } from "vitest"

import { fetchSimpleVideoBundle, fetchSimpleVideoInventory } from "./simpleYouTubeApi"

describe("simpleYouTubeApi video inventory cache", () => {
 beforeEach(() => {
  vi.restoreAllMocks()
 })

 it("reuses full inventory metadata when a selected video is opened", async () => {
  const inventoryItem = {
   id: "video-123",
   snippet: {
    title: "Inventory title",
    description: "Inventory description",
    tags: ["napoleon", "history"],
    categoryId: "27",
    publishedAt: "2026-09-01T12:00:00Z",
    thumbnails: { high: { url: "https://example.test/thumb.jpg" } },
   },
   statistics: { viewCount: "101", likeCount: "12", commentCount: "3" },
   contentDetails: { duration: "PT2M5S" },
   status: { privacyStatus: "public" },
  }

  const fetchMock = vi.fn().mockResolvedValue({
   ok: true,
   status: 200,
   json: async () => ({ items: [inventoryItem] }),
  })
  vi.stubGlobal("fetch", fetchMock)

  await fetchSimpleVideoInventory()
  const bundle = await fetchSimpleVideoBundle("video-123")

  expect(fetchMock).toHaveBeenCalledTimes(1)
  expect(fetchMock).toHaveBeenCalledWith("/api/youtube/videos", expect.any(Object))
  expect(bundle.details).toMatchObject({
   videoId: "video-123",
   title: "Inventory title",
   description: "Inventory description",
   tags: ["napoleon", "history"],
   categoryId: "27",
   privacyStatus: "public",
  })
  expect(bundle.stats).toMatchObject({
   views: "101",
   likes: "12",
   comments: "3",
   duration: "PT2M5S",
  })
 })

 it("shares one in-flight owned-video inventory request between concurrent callers", async () => {
  const inventoryItem = {
   id: "video-concurrent",
   snippet: { title: "Concurrent inventory", publishedAt: "2026-12-23T12:00:00Z" },
  }
  let resolveResponse!: (value: any) => void
  const responsePromise = new Promise((resolve) => { resolveResponse = resolve })
  const fetchMock = vi.fn(() => responsePromise)
  vi.stubGlobal("fetch", fetchMock)

  const first = fetchSimpleVideoInventory()
  const second = fetchSimpleVideoInventory()

  expect(fetchMock).toHaveBeenCalledTimes(1)
  resolveResponse({
   ok: true,
   status: 200,
   json: async () => ({ items: [inventoryItem] }),
  })

  const [firstResult, secondResult] = await Promise.all([first, second])
  expect(firstResult.videos).toEqual(secondResult.videos)
  expect(firstResult.videos[0]?.videoId).toBe("video-concurrent")
 })
})
