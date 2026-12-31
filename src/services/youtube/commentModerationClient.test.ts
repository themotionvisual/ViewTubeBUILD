import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import {
  CommentModerationClientError,
  isCommentModerationClientError,
  markCommentAsSpam,
  markCommentsAsSpamBatch,
  moderateComment,
  moderateCommentsBatch,
} from "./commentModerationClient"

const jsonResponse = (status: number, payload: unknown) =>
  new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  })

const apiError = (status: number, code: string, message: string) =>
  jsonResponse(status, { error: { code, message } })

describe("commentModerationClient", () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("publishes a held comment through the existing moderate route", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, {}))
    vi.stubGlobal("fetch", fetchMock)

    await expect(moderateComment("comment-1", "published")).resolves.toEqual({
      commentId: "comment-1",
      action: "moderate",
      ok: true,
      moderationStatus: "published",
      banAuthor: false,
    })
    expect(fetchMock).toHaveBeenCalledWith("/api/youtube/comments/moderate", expect.objectContaining({
      method: "POST",
      body: JSON.stringify({ id: "comment-1", moderationStatus: "published", banAuthor: false }),
    }))
  })

  it("holds a comment for review and rejects with an optional author ban", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonResponse(200, {}))
      .mockResolvedValueOnce(jsonResponse(200, {}))
    vi.stubGlobal("fetch", fetchMock)

    await expect(moderateComment("comment-2", "heldForReview")).resolves.toMatchObject({
      ok: true,
      moderationStatus: "heldForReview",
    })
    await expect(moderateComment("comment-3", "rejected", true)).resolves.toMatchObject({
      ok: true,
      moderationStatus: "rejected",
      banAuthor: true,
    })
    expect(JSON.parse(String(fetchMock.mock.calls[1]?.[1]?.body))).toEqual({
      id: "comment-3",
      moderationStatus: "rejected",
      banAuthor: true,
    })
  })

  it("marks a comment as spam through the existing spam route", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, {}))
    vi.stubGlobal("fetch", fetchMock)

    await expect(markCommentAsSpam("comment-spam")).resolves.toEqual({
      commentId: "comment-spam",
      action: "markSpam",
      ok: true,
    })
    expect(fetchMock).toHaveBeenCalledWith("/api/youtube/comments/mark-spam", expect.objectContaining({
      method: "POST",
      body: JSON.stringify({ id: "comment-spam" }),
    }))
  })

  it("rejects banAuthor unless the moderation status is rejected", async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal("fetch", fetchMock)

    await expect(moderateComment("comment-1", "published", true)).rejects.toMatchObject({
      code: "VALIDATION",
      status: 400,
      message: "banAuthor is only allowed when moderationStatus is rejected.",
    })
    await expect(moderateComment("comment-1", "heldForReview", true)).rejects.toBeInstanceOf(CommentModerationClientError)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("rejects an invalid moderation status and an empty comment id", async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal("fetch", fetchMock)

    await expect(moderateComment("comment-1", "spam" as "published")).rejects.toMatchObject({
      code: "VALIDATION",
    })
    await expect(moderateComment("  ", "rejected")).rejects.toMatchObject({
      code: "VALIDATION",
      message: "Comment id is required.",
    })
    await expect(markCommentAsSpam("")).rejects.toMatchObject({ code: "VALIDATION" })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("maps 401 reconnect failures into a structured reconnect error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(apiError(401, "RECONNECT_REQUIRED", "Google authorization expired; reconnect required.")))

    await expect(moderateComment("comment-1", "rejected")).rejects.toSatisfy((error: unknown) => {
      expect(isCommentModerationClientError(error)).toBe(true)
      expect(error).toMatchObject({
        name: "CommentModerationClientError",
        code: "RECONNECT_REQUIRED",
        status: 401,
        reconnectRequired: true,
      })
      return true
    })
  })

  it("maps 403 scope failures into a structured scope error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(apiError(403, "MISSING_GOOGLE_SCOPE", "Reconnect Google to grant YouTube comment access.")))

    await expect(markCommentAsSpam("comment-1")).rejects.toMatchObject({
      code: "SCOPE_REQUIRED",
      status: 403,
      reconnectRequired: false,
    })
  })

  it("executes moderation batches sequentially and returns a receipt per comment", async () => {
    const order: string[] = []
    const fetchMock = vi.fn().mockImplementation(async (_url: string, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body || "{}")) as { id: string }
      order.push(`start:${body.id}`)
      await Promise.resolve()
      order.push(`end:${body.id}`)
      return jsonResponse(200, {})
    })
    vi.stubGlobal("fetch", fetchMock)

    const receipts = await moderateCommentsBatch([
      { id: "comment-a", moderationStatus: "published" },
      { id: "comment-b", moderationStatus: "heldForReview" },
      { id: "comment-c", moderationStatus: "rejected", banAuthor: true },
    ])

    expect(order).toEqual([
      "start:comment-a",
      "end:comment-a",
      "start:comment-b",
      "end:comment-b",
      "start:comment-c",
      "end:comment-c",
    ])
    expect(receipts).toEqual([
      { commentId: "comment-a", action: "moderate", ok: true, moderationStatus: "published", banAuthor: false },
      { commentId: "comment-b", action: "moderate", ok: true, moderationStatus: "heldForReview", banAuthor: false },
      { commentId: "comment-c", action: "moderate", ok: true, moderationStatus: "rejected", banAuthor: true },
    ])
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it("keeps sequential batch receipts when some comments fail validation or the API", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonResponse(200, {}))
      .mockResolvedValueOnce(apiError(403, "MISSING_GOOGLE_SCOPE", "Reconnect Google to grant YouTube comment access."))
      .mockResolvedValueOnce(jsonResponse(200, {}))
    vi.stubGlobal("fetch", fetchMock)

    const receipts = await moderateCommentsBatch([
      { id: "comment-ok", moderationStatus: "published" },
      { id: "comment-ban", moderationStatus: "published", banAuthor: true },
      { id: "comment-scope", moderationStatus: "rejected" },
      { id: "comment-after", moderationStatus: "heldForReview" },
    ])

    expect(receipts).toHaveLength(4)
    expect(receipts[0]).toMatchObject({ commentId: "comment-ok", ok: true })
    expect(receipts[1]).toMatchObject({
      commentId: "comment-ban",
      ok: false,
      error: { code: "VALIDATION", status: 400 },
    })
    expect(receipts[2]).toMatchObject({
      commentId: "comment-scope",
      ok: false,
      error: { code: "SCOPE_REQUIRED", status: 403 },
    })
    expect(receipts[3]).toMatchObject({ commentId: "comment-after", ok: true })
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it("returns sequential spam receipts with partial failures", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(jsonResponse(200, {}))
      .mockResolvedValueOnce(apiError(401, "SIGNED_OUT", "ViewTube sign-in required."))
    vi.stubGlobal("fetch", fetchMock)

    const receipts = await markCommentsAsSpamBatch(["spam-ok", "spam-auth"])
    expect(receipts[0]).toMatchObject({ commentId: "spam-ok", action: "markSpam", ok: true })
    expect(receipts[1]).toMatchObject({
      commentId: "spam-auth",
      ok: false,
      error: { code: "RECONNECT_REQUIRED", status: 401, reconnectRequired: true },
    })
  })
})
