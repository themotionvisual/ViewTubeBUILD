import type { KnowledgeReviewAction, KnowledgeReviewEntry } from "./ChannelKnowledgeReview"

export const MAX_KNOWLEDGE_STATEMENT_LENGTH = 1000

/**
 * A request, never a write. The caller routes it to the existing owners: edit creates a
 * superseding claim, retire calls undoBrainMemoryClaim, confirm asks for review. Nothing here
 * promotes knowledge; promoteBrainClaim and reflectBrainOutcome still decide.
 */
export type KnowledgeActionRequest =
 | { kind: "confirm"; recordId: string; channelId: string }
 | { kind: "retire"; recordId: string; channelId: string }
 | { kind: "edit"; recordId: string; channelId: string; statement: string }

export type KnowledgeActionResult =
 | { ok: true; request: KnowledgeActionRequest }
 | { ok: false; reason: string }

const normalizeStatement = (value: string | undefined): string => String(value ?? "").trim().replace(/\s+/g, " ")

export const buildKnowledgeActionRequest = (
 entry: KnowledgeReviewEntry,
 action: KnowledgeReviewAction,
 options: { expectedChannelId: string | null | undefined; statement?: string },
): KnowledgeActionResult => {
 const expected = String(options.expectedChannelId ?? "").trim()
 if (!expected) return { ok: false, reason: "A channel scope is required." }
 if (entry.record.channelId !== expected) return { ok: false, reason: "This entry belongs to another channel." }
 if (!entry.actions.includes(action)) return { ok: false, reason: `${action} is not available for ${entry.section} entries.` }

 const base = { recordId: entry.record.id, channelId: expected }
 if (action === "confirm") return { ok: true, request: { kind: "confirm", ...base } }
 if (action === "retire") return { ok: true, request: { kind: "retire", ...base } }

 const statement = normalizeStatement(options.statement)
 if (!statement) return { ok: false, reason: "An edited statement cannot be empty." }
 if (statement.length > MAX_KNOWLEDGE_STATEMENT_LENGTH) {
  return { ok: false, reason: `An edited statement is limited to ${MAX_KNOWLEDGE_STATEMENT_LENGTH} characters.` }
 }
 if (statement === normalizeStatement(entry.record.statement)) return { ok: false, reason: "The statement is unchanged." }
 return { ok: true, request: { kind: "edit", ...base, statement } }
}
