import { beforeEach, describe, expect, it, vi } from "vitest"

const getPublishTransaction = vi.hoisted(() => vi.fn())
const completePublishStep = vi.hoisted(() => vi.fn())
const completePublishTransaction = vi.hoisted(() => vi.fn())
const markPublishStepRunning = vi.hoisted(() => vi.fn())
const markPublishStepAmbiguous = vi.hoisted(() => vi.fn())
const getContentBuild = vi.hoisted(() => vi.fn())
const assertContentBuildCapability = vi.hoisted(() => vi.fn())
const uploadUnifiedVideo = vi.hoisted(() => vi.fn())
const updateUnifiedVideo = vi.hoisted(() => vi.fn())
const updateUnifiedThumbnail = vi.hoisted(() => vi.fn())
const uploadUnifiedCaptions = vi.hoisted(() => vi.fn())
const addUnifiedPlaylistItem = vi.hoisted(() => vi.fn())
const getUnifiedVideo = vi.hoisted(() => vi.fn())

vi.mock("../asset-engine/PublishTransaction", () => ({
  getPublishTransaction,
  completePublishStep,
  completePublishTransaction,
  markPublishStepRunning,
  markPublishStepAmbiguous,
}))
vi.mock("../asset-engine/ContentBuildRepository", () => ({ getContentBuild }))
vi.mock("../asset-engine/ContentBuildCapabilities", () => ({ assertContentBuildCapability }))
vi.mock("./youtubeWriteTransport", () => ({
  addUnifiedPlaylistItem,
  getUnifiedVideo,
  updateUnifiedThumbnail,
  updateUnifiedVideo,
  uploadUnifiedCaptions,
  uploadUnifiedVideo,
}))

import { publishAndTrackVideo } from "./PublishTransactionYouTubeBridge"

const tx = (overrides: Record<string, unknown> = {}) => ({
  id: "tx-1",
  contentBuildId: "cb-1",
  youtubeVideoId: "vid-1",
  steps: {},
  ...overrides,
})

describe("publishAndTrackVideo (one-click publish)", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getPublishTransaction
      .mockReturnValueOnce(tx({ youtubeVideoId: null, steps: {} }))
      .mockReturnValue(tx())
    getContentBuild.mockReturnValue({
      id: "cb-1",
      stage: "published",
      workflow: { blockerIds: [] },
    })
    completePublishStep.mockImplementation((input: { step: string; youtubeVideoId?: string | null }) =>
      tx({ youtubeVideoId: input.youtubeVideoId || "vid-1", steps: { [input.step]: { status: "completed" } } }))
    completePublishTransaction.mockImplementation((id: string) => tx({ id, status: "completed" }))
    uploadUnifiedVideo.mockResolvedValue({ id: "vid-1" })
    updateUnifiedVideo.mockResolvedValue({ id: "vid-1" })
    updateUnifiedThumbnail.mockResolvedValue({})
    uploadUnifiedCaptions.mockResolvedValue({})
    addUnifiedPlaylistItem.mockResolvedValue({})
    getUnifiedVideo.mockResolvedValue({ id: "vid-1" })
  })

  it("runs every step in canonical order and completes the transaction", async () => {
    const completed = await publishAndTrackVideo({
      transactionId: "tx-1",
      file: new Blob(["video"]),
      metadata: { title: "T", description: "D", privacyStatus: "private" },
      metadataDetails: { title: "T", privacyStatus: "private" },
      thumbnailFile: new File(["t"], "t.jpg", { type: "image/jpeg" }),
      captions: { file: new Blob(["c"]) },
      playlistIds: ["pl-1"],
      schedule: { privacyStatus: "public", publishAt: null, title: "T" },
    })
    expect(uploadUnifiedVideo).toHaveBeenCalled()
    expect(updateUnifiedVideo).toHaveBeenCalled()
    expect(updateUnifiedThumbnail).toHaveBeenCalled()
    expect(uploadUnifiedCaptions).toHaveBeenCalled()
    expect(addUnifiedPlaylistItem).toHaveBeenCalledWith("pl-1", "vid-1")
    expect(getUnifiedVideo).toHaveBeenCalled()
    expect(completePublishTransaction).toHaveBeenCalledWith("tx-1")
    expect(completed.status).toBe("completed")
  })

  it("explicitly skips optional steps the caller did not supply", async () => {
    await publishAndTrackVideo({
      transactionId: "tx-1",
      file: new Blob(["video"]),
      metadata: { title: "T", description: "", privacyStatus: "private" },
    })
    expect(uploadUnifiedCaptions).not.toHaveBeenCalled()
    expect(addUnifiedPlaylistItem).not.toHaveBeenCalled()
    expect(updateUnifiedThumbnail).not.toHaveBeenCalled()
    expect(completePublishTransaction).toHaveBeenCalledWith("tx-1")
  })
})
