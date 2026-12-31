import { markSimpleCommentAsSpam, moderateSimpleComment } from "../simpleYouTubeApi"

export const COMMENT_MODERATION_STATUSES = ["published", "heldForReview", "rejected"] as const

export type CommentModerationStatus = typeof COMMENT_MODERATION_STATUSES[number]

export type CommentModerationErrorCode =
  | "RECONNECT_REQUIRED"
  | "SCOPE_REQUIRED"
  | "VALIDATION"
  | "REQUEST_FAILED"

export type CommentModerationAction = "moderate" | "markSpam"

export interface CommentModerationRequest {
  id: string
  moderationStatus: CommentModerationStatus
  banAuthor?: boolean
}

export interface CommentModerationErrorDetails {
  code: CommentModerationErrorCode
  message: string
  status: number
  reconnectRequired: boolean
}

export interface CommentModerationReceipt {
  commentId: string
  action: CommentModerationAction
  ok: boolean
  moderationStatus?: CommentModerationStatus
  banAuthor?: boolean
  error?: CommentModerationErrorDetails
}

type SimpleApiError = Error & { code?: string; status?: number }

const SCOPE_CODES = new Set([
  "MISSING_GOOGLE_SCOPE",
  "GOOGLE_SCOPE_REQUIRED",
  "GOOGLE_SCOPE_POLICY_REQUIRED",
  "GOOGLE_SCOPE_POLICY_UNMAPPED",
])

export class CommentModerationClientError extends Error {
  readonly code: CommentModerationErrorCode
  readonly status: number
  readonly reconnectRequired: boolean
  readonly retryable: boolean

  constructor(
    message: string,
    options: {
      code: CommentModerationErrorCode
      status: number
      reconnectRequired?: boolean
      retryable?: boolean
    },
  ) {
    super(message)
    this.name = "CommentModerationClientError"
    this.code = options.code
    this.status = options.status
    this.reconnectRequired = options.reconnectRequired === true
    this.retryable = options.retryable === true
  }
}

export const isCommentModerationClientError = (error: unknown): error is CommentModerationClientError =>
  error instanceof CommentModerationClientError

export const isCommentModerationStatus = (value: unknown): value is CommentModerationStatus =>
  COMMENT_MODERATION_STATUSES.includes(value as CommentModerationStatus)

const asString = (value: unknown): string => String(value ?? "").trim()

const readSimpleApiError = (error: unknown): SimpleApiError => {
  if (error instanceof Error) return error as SimpleApiError
  return new Error("YouTube comment moderation request failed.") as SimpleApiError
}

export const mapCommentModerationError = (error: unknown): CommentModerationClientError => {
  if (error instanceof CommentModerationClientError) return error

  const source = readSimpleApiError(error)
  const status = Number(source.status || 0)
  const upstreamCode = asString(source.code)
  const message = source.message || "YouTube comment moderation request failed."

  if (status === 401 || upstreamCode === "RECONNECT_REQUIRED" || upstreamCode === "SIGNED_OUT") {
    return new CommentModerationClientError(message || "Reconnect Google to moderate YouTube comments.", {
      code: "RECONNECT_REQUIRED",
      status: status || 401,
      reconnectRequired: true,
    })
  }

  if (status === 403 || SCOPE_CODES.has(upstreamCode)) {
    return new CommentModerationClientError(message, {
      code: "SCOPE_REQUIRED",
      status: status || 403,
    })
  }

  if (status === 400 || status === 404 || status === 422) {
    return new CommentModerationClientError(message, {
      code: "VALIDATION",
      status,
    })
  }

  return new CommentModerationClientError(message, {
    code: "REQUEST_FAILED",
    status: status || 500,
    retryable: status === 429 || status === 502 || status === 503 || status === 504,
  })
}

const validationError = (message: string): CommentModerationClientError =>
  new CommentModerationClientError(message, { code: "VALIDATION", status: 400 })

const requireCommentId = (value: string): string => {
  const id = asString(value)
  if (!id) throw validationError("Comment id is required.")
  return id
}

const requireModerationStatus = (value: unknown): CommentModerationStatus => {
  if (!isCommentModerationStatus(value)) {
    throw validationError("moderationStatus must be published, heldForReview, or rejected.")
  }
  return value
}

export const assertBanAuthorAllowed = (
  moderationStatus: CommentModerationStatus,
  banAuthor = false,
): void => {
  if (banAuthor && moderationStatus !== "rejected") {
    throw validationError("banAuthor is only allowed when moderationStatus is rejected.")
  }
}

const toErrorDetails = (error: CommentModerationClientError): CommentModerationErrorDetails => ({
  code: error.code,
  message: error.message,
  status: error.status,
  reconnectRequired: error.reconnectRequired,
})

const wrap = async <T>(operation: () => Promise<T>): Promise<T> => {
  try {
    return await operation()
  } catch (error) {
    throw mapCommentModerationError(error)
  }
}

export const moderateComment = async (
  id: string,
  moderationStatus: CommentModerationStatus,
  banAuthor = false,
): Promise<CommentModerationReceipt> => {
  const commentId = requireCommentId(id)
  const status = requireModerationStatus(moderationStatus)
  assertBanAuthorAllowed(status, banAuthor)
  return wrap(async () => {
    await moderateSimpleComment(commentId, status, banAuthor)
    return {
      commentId,
      action: "moderate",
      ok: true,
      moderationStatus: status,
      banAuthor,
    }
  })
}

export const markCommentAsSpam = async (id: string): Promise<CommentModerationReceipt> => {
  const commentId = requireCommentId(id)
  return wrap(async () => {
    await markSimpleCommentAsSpam(commentId)
    return {
      commentId,
      action: "markSpam",
      ok: true,
    }
  })
}

const receiptFromFailure = (
  commentId: string,
  action: CommentModerationAction,
  error: unknown,
  extras: Pick<CommentModerationReceipt, "moderationStatus" | "banAuthor"> = {},
): CommentModerationReceipt => {
  const mapped = mapCommentModerationError(error)
  return {
    commentId,
    action,
    ok: false,
    ...extras,
    error: toErrorDetails(mapped),
  }
}

export const moderateCommentsBatch = async (
  requests: CommentModerationRequest[],
): Promise<CommentModerationReceipt[]> => {
  const receipts: CommentModerationReceipt[] = []
  for (const request of requests) {
    const commentId = asString(request?.id)
    try {
      receipts.push(await moderateComment(request.id, request.moderationStatus, request.banAuthor === true))
    } catch (error) {
      receipts.push(receiptFromFailure(commentId, "moderate", error, {
        moderationStatus: isCommentModerationStatus(request?.moderationStatus)
          ? request.moderationStatus
          : undefined,
        banAuthor: request?.banAuthor === true,
      }))
    }
  }
  return receipts
}

export const markCommentsAsSpamBatch = async (ids: string[]): Promise<CommentModerationReceipt[]> => {
  const receipts: CommentModerationReceipt[] = []
  for (const id of ids) {
    const commentId = asString(id)
    try {
      receipts.push(await markCommentAsSpam(id))
    } catch (error) {
      receipts.push(receiptFromFailure(commentId, "markSpam", error))
    }
  }
  return receipts
}
