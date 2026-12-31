import React, { useEffect, useMemo, useState } from "react"
import { StudioButton, StudioCheckbox } from "../../studio-ui"
import {
  mapCommentModerationError,
  markCommentAsSpam,
  markCommentsAsSpamBatch,
  moderateComment,
  moderateCommentsBatch,
  type CommentModerationReceipt,
  type CommentModerationStatus,
} from "../../services/youtube/commentModerationClient"

export type CommentModerationIntent =
  | { kind: "moderate"; status: CommentModerationStatus; banAuthor: boolean }
  | { kind: "markSpam" }

export interface CommentModerationActionsProps {
  commentId?: string
  commentIds?: string[]
  disabled?: boolean
  onReconnect?: () => void
  onReceipts?: (receipts: CommentModerationReceipt[]) => void
}

const STATUS_LABELS: Record<CommentModerationStatus, string> = {
  published: "Publish",
  heldForReview: "Hold",
  rejected: "Reject",
}

const uniqueIds = (commentId?: string, commentIds?: string[]): string[] => {
  const values = [...(commentIds || []), commentId || ""]
    .map((value) => String(value || "").trim())
    .filter(Boolean)
  return Array.from(new Set(values))
}

export const describeModerationIntent = (intent: CommentModerationIntent, count: number): string => {
  const target = count === 1 ? "this comment" : `${count} comments`
  if (intent.kind === "markSpam") return `Mark ${target} as spam? This writes to YouTube immediately after you confirm.`
  if (intent.status === "rejected" && intent.banAuthor) {
    return `Reject ${target} and ban the author? This writes to YouTube immediately after you confirm.`
  }
  return `${STATUS_LABELS[intent.status]} ${target}? This writes to YouTube immediately after you confirm.`
}

export const CommentModerationActions: React.FC<CommentModerationActionsProps> = ({
  commentId,
  commentIds,
  disabled = false,
  onReconnect,
  onReceipts,
}) => {
  const ids = useMemo(() => uniqueIds(commentId, commentIds), [commentId, commentIds])
  const idsKey = ids.join("|")
  const batchMode = ids.length > 1
  const [selectedIds, setSelectedIds] = useState<string[]>(ids)
  const [pending, setPending] = useState<CommentModerationIntent | null>(null)
  const [banAuthor, setBanAuthor] = useState(false)
  const [busy, setBusy] = useState(false)
  const [receipts, setReceipts] = useState<CommentModerationReceipt[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setSelectedIds(ids)
    setPending(null)
    setBanAuthor(false)
    setReceipts([])
    setError(null)
  }, [ids, idsKey])

  const activeIds = batchMode ? selectedIds.filter((id) => ids.includes(id)) : ids
  const canAct = !disabled && !busy && activeIds.length > 0

  const requestIntent = (intent: CommentModerationIntent) => {
    if (!canAct) return
    setError(null)
    setPending(intent.kind === "moderate" && intent.status !== "rejected"
      ? { ...intent, banAuthor: false }
      : intent)
    if (intent.kind !== "moderate" || intent.status !== "rejected") setBanAuthor(false)
  }

  const cancelPending = () => {
    setPending(null)
    setBanAuthor(false)
  }

  const confirmPending = async () => {
    if (!pending || !canAct) return
    const intent = pending.kind === "moderate"
      ? { ...pending, banAuthor: pending.status === "rejected" ? banAuthor : false }
      : pending
    setBusy(true)
    setError(null)
    try {
      let nextReceipts: CommentModerationReceipt[]
      if (intent.kind === "markSpam") {
        nextReceipts = activeIds.length === 1
          ? [await markCommentAsSpam(activeIds[0])]
          : await markCommentsAsSpamBatch(activeIds)
      } else if (activeIds.length === 1) {
        nextReceipts = [await moderateComment(activeIds[0], intent.status, intent.banAuthor)]
      } else {
        nextReceipts = await moderateCommentsBatch(activeIds.map((id) => ({
          id,
          moderationStatus: intent.status,
          banAuthor: intent.banAuthor,
        })))
      }
      setReceipts(nextReceipts)
      onReceipts?.(nextReceipts)
      const reconnect = nextReceipts.find((receipt) => receipt.error?.reconnectRequired)
      if (reconnect?.error) setError(reconnect.error.message)
      const scope = nextReceipts.find((receipt) => receipt.error?.code === "SCOPE_REQUIRED")
      if (scope?.error) setError(scope.error.message)
      setPending(null)
      setBanAuthor(false)
    } catch (cause) {
      const mapped = mapCommentModerationError(cause)
      setError(mapped.message)
      const failedReceipts: CommentModerationReceipt[] = [{
        commentId: activeIds[0] || "",
        action: intent.kind === "markSpam" ? "markSpam" : "moderate",
        ok: false,
        moderationStatus: intent.kind === "moderate" ? intent.status : undefined,
        banAuthor: intent.kind === "moderate" ? intent.banAuthor : undefined,
        error: {
          code: mapped.code,
          message: mapped.message,
          status: mapped.status,
          reconnectRequired: mapped.reconnectRequired,
        },
      }]
      setReceipts(failedReceipts)
      onReceipts?.(failedReceipts)
    } finally {
      setBusy(false)
    }
  }

  if (!ids.length) return null

  const reconnectNeeded = receipts.some((receipt) => receipt.error?.reconnectRequired)
    || /reconnect|sign-in required/i.test(error || "")
  const scopeNeeded = receipts.some((receipt) => receipt.error?.code === "SCOPE_REQUIRED")
    || /scope|permission/i.test(error || "")

  return (
    <div
      data-comment-moderation-actions
      data-comment-id={ids.length === 1 ? ids[0] : undefined}
      data-batch={batchMode ? "true" : "false"}
      className="mt-2 space-y-2 rounded-lg border-2 border-black bg-white p-2"
    >
      <p className="text-[9px] font-black uppercase tracking-wide opacity-50">
        {batchMode ? "Batch moderation" : "Moderation"}
      </p>
      <p className="text-[10px] font-bold opacity-70">
        Actions write to YouTube only after you confirm. AI drafts never moderate comments.
      </p>

      {batchMode ? (
        <ul className="space-y-1" aria-label="Comments selected for batch moderation">
          {ids.map((id) => {
            const checked = selectedIds.includes(id)
            return (
              <li key={id} className="flex items-center gap-2">
                <StudioCheckbox
                  sizeVariant="compact"
                  checked={checked}
                  aria-label={`Select comment ${id}`}
                  onClick={() => setSelectedIds((current) => (
                    current.includes(id) ? current.filter((value) => value !== id) : [...current, id]
                  ))}
                />
                <span className="truncate text-[10px] font-bold">{id}</span>
              </li>
            )
          })}
        </ul>
      ) : null}

      <div role="group" aria-label={batchMode ? "Batch comment moderation actions" : "Comment moderation actions"} className="grid grid-cols-2 gap-1 sm:grid-cols-4">
        <StudioButton type="button" sizeVariant="compact" tone="warning" disabled={!canAct} onClick={() => requestIntent({ kind: "moderate", status: "heldForReview", banAuthor: false })}>
          Hold
        </StudioButton>
        <StudioButton type="button" sizeVariant="compact" tone="danger" disabled={!canAct} onClick={() => requestIntent({ kind: "moderate", status: "rejected", banAuthor: false })}>
          Reject
        </StudioButton>
        <StudioButton type="button" sizeVariant="compact" tone="success" disabled={!canAct} onClick={() => requestIntent({ kind: "moderate", status: "published", banAuthor: false })}>
          Publish
        </StudioButton>
        <StudioButton type="button" sizeVariant="compact" tone="neutral" disabled={!canAct} onClick={() => requestIntent({ kind: "markSpam" })}>
          Mark as Spam
        </StudioButton>
      </div>

      {pending ? (
        <div data-comment-moderation-confirm className="space-y-2 rounded-md border-2 border-black bg-[#FFF9E8] p-2">
          <p className="text-[10px] font-black">{describeModerationIntent(
            pending.kind === "moderate" ? { ...pending, banAuthor: pending.status === "rejected" ? banAuthor : false } : pending,
            activeIds.length,
          )}</p>
          {pending.kind === "moderate" && pending.status === "rejected" ? (
            <label className="flex items-center gap-2 text-[10px] font-black uppercase">
              <StudioCheckbox
                sizeVariant="compact"
                checked={banAuthor}
                aria-label="Ban author"
                onClick={() => setBanAuthor((value) => !value)}
              />
              Ban author
            </label>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <StudioButton type="button" sizeVariant="compact" tone="accent" disabled={busy} onClick={() => void confirmPending()}>
              Confirm
            </StudioButton>
            <StudioButton type="button" sizeVariant="compact" tone="neutral" disabled={busy} onClick={cancelPending}>
              Cancel
            </StudioButton>
          </div>
        </div>
      ) : null}

      {error ? (
        <div role="alert" className="space-y-2 rounded-md border-2 border-black bg-[#FFB158] p-2 text-[10px] font-black">
          <p>{error}</p>
          {reconnectNeeded && onReconnect ? (
            <StudioButton type="button" sizeVariant="compact" tone="accent" onClick={onReconnect}>
              Reconnect Google
            </StudioButton>
          ) : null}
          {scopeNeeded && onReconnect ? (
            <StudioButton type="button" sizeVariant="compact" tone="accent" onClick={onReconnect}>
              Grant comment access
            </StudioButton>
          ) : null}
        </div>
      ) : null}

      {receipts.length ? (
        <ul data-comment-moderation-receipts className="space-y-1">
          {receipts.map((receipt) => (
            <li
              key={`${receipt.commentId}-${receipt.action}-${receipt.ok ? "ok" : "fail"}`}
              data-receipt-ok={receipt.ok ? "true" : "false"}
              className={"rounded-md border px-2 py-1 text-[10px] font-bold " + (receipt.ok ? "border-black bg-[#DDF4FF]" : "border-black bg-[#FFB158]")}
            >
              {receipt.commentId}: {receipt.ok
                ? receipt.action === "markSpam"
                  ? "marked as spam"
                  : `${receipt.moderationStatus}${receipt.banAuthor ? " · author banned" : ""}`
                : receipt.error?.message || "failed"}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

export default CommentModerationActions
