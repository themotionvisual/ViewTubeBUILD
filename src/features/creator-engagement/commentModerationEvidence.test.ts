// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import {
  COMMENT_MODERATION_EVIDENCE_STORAGE_KEY,
  describeCommentModerationEvidence,
  isModerationEvidenceReply,
  listCommentModerationEvidenceForPulse,
  readCommentModerationEvidence,
  recordCommentModerationEvidence,
} from "./commentModerationEvidence"
import { buildAudiencePulseSignals, projectCommentThreadsToAudienceFeedback } from "./audiencePulse"

describe("comment moderation evidence", () => {
  beforeEach(() => {
    localStorage.removeItem(COMMENT_MODERATION_EVIDENCE_STORAGE_KEY)
  })

  afterEach(() => {
    localStorage.removeItem(COMMENT_MODERATION_EVIDENCE_STORAGE_KEY)
  })

  it("records confirmed moderation receipts as reviewable evidence, never as replies", () => {
    const recorded = recordCommentModerationEvidence({
      receipts: [{
        commentId: "comment-1",
        action: "moderate",
        ok: true,
        moderationStatus: "heldForReview",
        banAuthor: false,
      }],
      channelId: "channel-1",
      videoId: "video-1",
      recordedAt: "2026-12-27T00:00:00.000Z",
    })

    expect(recorded).toHaveLength(1)
    expect(recorded[0].treatedAsReply).toBe(false)
    expect(recorded[0].kind).toBe("comment-moderation")
    expect(isModerationEvidenceReply(recorded[0])).toBe(false)
    expect(describeCommentModerationEvidence(recorded[0])).toContain("not a reply")
    expect(listCommentModerationEvidenceForPulse({ channelId: "channel-1" })).toHaveLength(1)
  })

  it("keeps failed receipts reviewable without inventing a successful moderation", () => {
    recordCommentModerationEvidence({
      receipts: [{
        commentId: "comment-2",
        action: "markSpam",
        ok: false,
        error: { code: "SCOPE_REQUIRED", message: "Missing comment scope.", status: 403, reconnectRequired: false },
      }],
      recordedAt: "2026-12-27T00:00:01.000Z",
    })
    const [record] = readCommentModerationEvidence()
    expect(record.ok).toBe(false)
    expect(describeCommentModerationEvidence(record)).toContain("Moderation failed")
  })

  it("does not feed moderation outcomes into Audience Pulse intent clustering", () => {
    recordCommentModerationEvidence({
      receipts: [{
        commentId: "comment-1",
        action: "moderate",
        ok: true,
        moderationStatus: "rejected",
        banAuthor: true,
      }],
      recordedAt: "2026-12-27T00:00:02.000Z",
    })
    const commentRecords = projectCommentThreadsToAudienceFeedback([{
      id: "thread-1",
      snippet: {
        videoId: "video-1",
        topLevelComment: {
          id: "comment-1",
          snippet: { textOriginal: "Could you explain this?", publishedAt: "2026-12-01T00:00:00Z" },
        },
      },
    }], "channel-1")
    const signals = buildAudiencePulseSignals(commentRecords)
    expect(signals.every((signal) => signal.sourceKinds.every((kind) => kind === "comment"))).toBe(true)
    expect(JSON.stringify(signals)).not.toContain("heldForReview")
    expect(JSON.stringify(signals)).not.toContain("comment-moderation")
  })
})
