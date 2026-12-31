// @vitest-environment jsdom
import React, { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { CommentModerationClientError } from "../../services/youtube/commentModerationClient"
import { CommentModerationActions, describeModerationIntent } from "./CommentModerationActions"

const moderateComment = vi.fn()
const markCommentAsSpam = vi.fn()
const moderateCommentsBatch = vi.fn()
const markCommentsAsSpamBatch = vi.fn()

vi.mock("../../services/youtube/commentModerationClient", async () => {
  const actual = await vi.importActual<typeof import("../../services/youtube/commentModerationClient")>(
    "../../services/youtube/commentModerationClient",
  )
  return {
    ...actual,
    moderateComment: (...args: unknown[]) => moderateComment(...args),
    markCommentAsSpam: (...args: unknown[]) => markCommentAsSpam(...args),
    moderateCommentsBatch: (...args: unknown[]) => moderateCommentsBatch(...args),
    markCommentsAsSpamBatch: (...args: unknown[]) => markCommentsAsSpamBatch(...args),
  }
})

const waitFor = async (assertion: () => void, timeoutMs = 1000) => {
  const started = Date.now()
  let lastError: unknown
  while (Date.now() - started < timeoutMs) {
    try {
      assertion()
      return
    } catch (error) {
      lastError = error
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 20))
      })
    }
  }
  throw lastError
}

const clickButton = async (container: HTMLElement, label: string) => {
  const button = Array.from(container.querySelectorAll("button")).find((item) => item.textContent?.includes(label))
  expect(button).toBeTruthy()
  await act(async () => {
    button?.click()
  })
}

describe("CommentModerationActions", () => {
  let container: HTMLDivElement
  let root: Root

  beforeEach(() => {
    ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement("div")
    document.body.appendChild(container)
    root = createRoot(container)
    moderateComment.mockReset()
    markCommentAsSpam.mockReset()
    moderateCommentsBatch.mockReset()
    markCommentsAsSpamBatch.mockReset()
  })

  afterEach(() => {
    act(() => root.unmount())
    container.remove()
  })

  it("does not write to YouTube until the creator confirms", async () => {
    moderateComment.mockResolvedValue({
      commentId: "comment-1",
      action: "moderate",
      ok: true,
      moderationStatus: "heldForReview",
      banAuthor: false,
    })

    await act(async () => {
      root.render(<CommentModerationActions commentId="comment-1" />)
    })
    await clickButton(container, "Hold")
    expect(moderateComment).not.toHaveBeenCalled()
    expect(container.querySelector("[data-comment-moderation-confirm]")).toBeTruthy()

    await clickButton(container, "Confirm")
    await waitFor(() => {
      expect(moderateComment).toHaveBeenCalledWith("comment-1", "heldForReview", false)
    })
    expect(container.textContent).toContain("heldForReview")
  })

  it("emits per-comment receipts after confirmation without treating them as replies", async () => {
    const onReceipts = vi.fn()
    moderateComment.mockResolvedValue({
      commentId: "comment-1",
      action: "moderate",
      ok: true,
      moderationStatus: "heldForReview",
      banAuthor: false,
    })

    await act(async () => {
      root.render(<CommentModerationActions commentId="comment-1" onReceipts={onReceipts} />)
    })
    await clickButton(container, "Hold")
    expect(onReceipts).not.toHaveBeenCalled()
    await clickButton(container, "Confirm")
    await waitFor(() => {
      expect(onReceipts).toHaveBeenCalledWith([expect.objectContaining({
        commentId: "comment-1",
        ok: true,
        moderationStatus: "heldForReview",
      })])
    })
  })

  it("shows the ban-author checkbox only after Reject is chosen", async () => {
    await act(async () => {
      root.render(<CommentModerationActions commentId="comment-1" />)
    })
    await clickButton(container, "Hold")
    expect(container.querySelector('[aria-label="Ban author"]')).toBeNull()

    await clickButton(container, "Cancel")
    await clickButton(container, "Reject")
    expect(container.querySelector('[aria-label="Ban author"]')).toBeTruthy()
  })

  it("sends banAuthor only with a confirmed reject", async () => {
    moderateComment.mockResolvedValue({
      commentId: "comment-1",
      action: "moderate",
      ok: true,
      moderationStatus: "rejected",
      banAuthor: true,
    })

    await act(async () => {
      root.render(<CommentModerationActions commentId="comment-1" />)
    })
    await clickButton(container, "Reject")
    const ban = container.querySelector('[aria-label="Ban author"]') as HTMLButtonElement
    await act(async () => {
      ban.click()
    })
    await clickButton(container, "Confirm")
    await waitFor(() => {
      expect(moderateComment).toHaveBeenCalledWith("comment-1", "rejected", true)
    })
  })

  it("runs sequential batch moderation and displays partial-failure receipts", async () => {
    moderateCommentsBatch.mockResolvedValue([
      { commentId: "comment-a", action: "moderate", ok: true, moderationStatus: "published", banAuthor: false },
      {
        commentId: "comment-b",
        action: "moderate",
        ok: false,
        moderationStatus: "published",
        banAuthor: false,
        error: { code: "SCOPE_REQUIRED", message: "Reconnect Google to grant YouTube comment access.", status: 403, reconnectRequired: false },
      },
    ])

    await act(async () => {
      root.render(<CommentModerationActions commentIds={["comment-a", "comment-b"]} />)
    })
    await clickButton(container, "Publish")
    expect(moderateCommentsBatch).not.toHaveBeenCalled()
    await clickButton(container, "Confirm")
    await waitFor(() => {
      expect(moderateCommentsBatch).toHaveBeenCalledWith([
        { id: "comment-a", moderationStatus: "published", banAuthor: false },
        { id: "comment-b", moderationStatus: "published", banAuthor: false },
      ])
    })
    expect(container.querySelector("[data-comment-moderation-receipts]")?.textContent).toContain("comment-a")
    expect(container.querySelector("[data-comment-moderation-receipts]")?.textContent).toContain("comment-b")
    expect(container.textContent).toContain("YouTube comment access")
  })

  it("shows reconnect recovery for a 401 moderation failure", async () => {
    const onReconnect = vi.fn()
    moderateComment.mockRejectedValue(new CommentModerationClientError("Google authorization expired; reconnect required.", {
      code: "RECONNECT_REQUIRED",
      status: 401,
      reconnectRequired: true,
    }))

    await act(async () => {
      root.render(<CommentModerationActions commentId="comment-1" onReconnect={onReconnect} />)
    })
    await clickButton(container, "Publish")
    await clickButton(container, "Confirm")
    await waitFor(() => {
      expect(container.textContent).toContain("Reconnect Google")
    })
    await clickButton(container, "Reconnect Google")
    expect(onReconnect).toHaveBeenCalledTimes(1)
    expect(moderateComment).toHaveBeenCalledTimes(1)
  })

  it("never auto-moderates from Comment Responder AI actions", () => {
    const view = readFileSync(resolve(process.cwd(), "src/components/CommentResponder.tsx"), "utf8")
    const controller = readFileSync(resolve(process.cwd(), "src/features/creator-engagement/useCommentResponderController.ts"), "utf8")
    expect(view).toContain("CommentModerationActions")
    expect(view).toContain("data-comment-message=\"original\"")
    expect(controller).not.toContain("moderateComment")
    expect(controller).not.toContain("markCommentAsSpam")
    expect(view).not.toContain("moderateComment(")
    expect(describeModerationIntent({ kind: "markSpam" }, 1)).toContain("confirm")
  })
})
