import type { CommentModerationReceipt } from "../../services/youtube/commentModerationClient"

export const COMMENT_MODERATION_EVIDENCE_STORAGE_KEY = "vt_comment_moderation_evidence_v1"
export const COMMENT_MODERATION_EVIDENCE_KIND = "comment-moderation" as const
export const COMMENT_MODERATION_EVIDENCE_EVENT = "vt-comment-moderation-evidence"

export interface CommentModerationEvidenceRecord {
  id: string
  kind: typeof COMMENT_MODERATION_EVIDENCE_KIND
  commentId: string
  action: CommentModerationReceipt["action"]
  ok: boolean
  moderationStatus?: CommentModerationReceipt["moderationStatus"]
  banAuthor?: boolean
  errorMessage?: string
  recordedAt: string
  channelId: string | null
  videoId: string | null
  /** Always false: moderation is never a Comment Responder reply. */
  treatedAsReply: false
}

export interface RecordCommentModerationEvidenceInput {
  receipts: CommentModerationReceipt[]
  channelId?: string | null
  videoId?: string | null
  recordedAt?: string
}

const canUseStorage = (): boolean => typeof localStorage !== "undefined"

const evidenceIdFor = (receipt: CommentModerationReceipt, recordedAt: string): string =>
  `comment-moderation:${receipt.commentId}:${receipt.action}:${receipt.ok ? "ok" : "fail"}:${recordedAt}`

export const toCommentModerationEvidenceRecord = (
  receipt: CommentModerationReceipt,
  input: Omit<RecordCommentModerationEvidenceInput, "receipts"> = {},
): CommentModerationEvidenceRecord | null => {
  const commentId = String(receipt.commentId || "").trim()
  if (!commentId) return null
  const recordedAt = input.recordedAt || new Date().toISOString()
  return {
    id: evidenceIdFor(receipt, recordedAt),
    kind: COMMENT_MODERATION_EVIDENCE_KIND,
    commentId,
    action: receipt.action,
    ok: receipt.ok === true,
    moderationStatus: receipt.moderationStatus,
    banAuthor: receipt.banAuthor,
    errorMessage: receipt.error?.message,
    recordedAt,
    channelId: input.channelId ? String(input.channelId) : null,
    videoId: input.videoId ? String(input.videoId) : null,
    treatedAsReply: false,
  }
}

export const readCommentModerationEvidence = (): CommentModerationEvidenceRecord[] => {
  if (!canUseStorage()) return []
  try {
    const raw = localStorage.getItem(COMMENT_MODERATION_EVIDENCE_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((record): record is CommentModerationEvidenceRecord => (
      record
      && record.kind === COMMENT_MODERATION_EVIDENCE_KIND
      && typeof record.commentId === "string"
      && record.treatedAsReply === false
    ))
  } catch {
    return []
  }
}

const writeCommentModerationEvidence = (records: CommentModerationEvidenceRecord[]): void => {
  if (!canUseStorage()) return
  localStorage.setItem(COMMENT_MODERATION_EVIDENCE_STORAGE_KEY, JSON.stringify(records.slice(-200)))
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(COMMENT_MODERATION_EVIDENCE_EVENT))
  }
}

export const recordCommentModerationEvidence = (
  input: RecordCommentModerationEvidenceInput,
): CommentModerationEvidenceRecord[] => {
  const recordedAt = input.recordedAt || new Date().toISOString()
  const nextRecords = input.receipts
    .map((receipt) => toCommentModerationEvidenceRecord(receipt, { ...input, recordedAt }))
    .filter((record): record is CommentModerationEvidenceRecord => Boolean(record))
  if (!nextRecords.length) return []
  const existing = readCommentModerationEvidence()
  writeCommentModerationEvidence([...existing, ...nextRecords])
  return nextRecords
}

export const listCommentModerationEvidenceForPulse = (input: {
  channelId?: string | null
  videoId?: string | null
} = {}): CommentModerationEvidenceRecord[] => {
  const channelId = input.channelId ? String(input.channelId) : ""
  const videoId = input.videoId ? String(input.videoId) : ""
  return readCommentModerationEvidence()
    .filter((record) => {
      if (channelId && record.channelId && record.channelId !== channelId) return false
      if (videoId && record.videoId && record.videoId !== videoId) return false
      return true
    })
    .slice()
    .reverse()
}

export const describeCommentModerationEvidence = (record: CommentModerationEvidenceRecord): string => {
  if (!record.ok) {
    return `Moderation failed for comment ${record.commentId}${record.errorMessage ? `: ${record.errorMessage}` : "."}`
  }
  if (record.action === "markSpam") {
    return `Comment ${record.commentId} was marked as spam. This is a moderation outcome, not a reply.`
  }
  const status = record.moderationStatus || "updated"
  const ban = record.banAuthor ? " Author banned." : ""
  return `Comment ${record.commentId} moderation status is ${status}.${ban} This is a moderation outcome, not a reply.`
}

export const isModerationEvidenceReply = (_record: CommentModerationEvidenceRecord): false => false
