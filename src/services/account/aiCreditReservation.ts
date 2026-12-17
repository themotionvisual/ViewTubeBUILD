import {
  quoteUnifiedAiCredits,
  releaseUnifiedAiCreditReservation,
  reserveUnifiedAiCredits,
  settleUnifiedAiCreditReservation,
  type AiCreditQuote,
} from "./accountCoordinator"

/**
 * Task 10 follow-up — reserve before the provider call, settle after.
 *
 * The original implementation quoted and charged after generation completed.
 * That left the balance unguarded for the duration of the request and made the
 * charge the first thing the server heard about the call. A reservation is the
 * server's ceiling: the balance is debited before the provider is contacted and
 * settlement can only move the charge downwards.
 *
 * What this still does not prove: the token counts come from the browser's view
 * of the provider response. A caller that lies can only under-pay within its own
 * ceiling, never exceed it, because the server refuses settlement above the
 * reserved amount (see `settleAiCreditReservation`). Closing that remaining gap
 * requires server-side provider execution, which this repository does not have
 * yet.
 */

/** Headroom over the pre-flight estimate so a normal call settles under its ceiling. */
export const RESERVATION_INPUT_HEADROOM = 1.5
export const RESERVATION_OUTPUT_HEADROOM = 2
export const RESERVATION_MIN_OUTPUT_TOKENS = 512

const headroom = (value: number, multiplier: number, minimum = 1): number =>
  Math.max(minimum, Math.ceil(Math.max(0, Number(value) || 0) * multiplier))

export interface AiCreditReservation {
  reservationId: string
  ceiling: AiCreditQuote
  /** Tokens the server has already been asked to hold. */
  reservedInputTokens: number
  reservedOutputTokens: number
  settle: (usage: {
    modelId: string
    inputTokens: number
    outputTokens: number
    metadata?: Record<string, unknown>
  }) => Promise<void>
  release: (reason?: string) => Promise<void>
}

const newIdempotencyKey = (prefix: string): string =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`

export const beginAiCreditReservation = async (input: {
  modelId: string
  capability?: string
  inputTokens: number
  outputTokens: number
}): Promise<AiCreditReservation> => {
  const reservedInputTokens = headroom(input.inputTokens, RESERVATION_INPUT_HEADROOM)
  const reservedOutputTokens = headroom(
    input.outputTokens,
    RESERVATION_OUTPUT_HEADROOM,
    RESERVATION_MIN_OUTPUT_TOKENS,
  )
  const ceiling = await quoteUnifiedAiCredits({
    modelId: input.modelId,
    capability: input.capability,
    inputTokens: reservedInputTokens,
    outputTokens: reservedOutputTokens,
  })
  const reservationKey = newIdempotencyKey("resv")
  const snapshot = await reserveUnifiedAiCredits({
    quote: ceiling,
    idempotencyKey: reservationKey,
    metadata: { modelId: input.modelId, capability: input.capability ?? null },
  })
  const reservationId = (snapshot as unknown as { reservationId?: string }).reservationId
  if (!reservationId) throw new Error("AI credit reservation was not acknowledged by the server.")

  let settled = false

  return {
    reservationId,
    ceiling,
    reservedInputTokens,
    reservedOutputTokens,
    settle: async (usage) => {
      if (settled) return
      // Clamp to the ceiling: settlement may never exceed what was reserved.
      const inputTokens = Math.min(Math.max(0, Math.round(usage.inputTokens)), reservedInputTokens)
      const outputTokens = Math.min(Math.max(0, Math.round(usage.outputTokens)), reservedOutputTokens)
      const quote = await quoteUnifiedAiCredits({
        modelId: usage.modelId,
        inputTokens,
        outputTokens,
        capability: input.capability,
      })
      await settleUnifiedAiCreditReservation({
        reservationId,
        quote,
        idempotencyKey: `${reservationKey}:settle`,
        metadata: {
          ...(usage.metadata ?? {}),
          reservedInputTokens,
          reservedOutputTokens,
          reportedInputTokens: usage.inputTokens,
          reportedOutputTokens: usage.outputTokens,
        },
      })
      settled = true
    },
    release: async (reason) => {
      if (settled) return
      await releaseUnifiedAiCreditReservation({
        reservationId,
        idempotencyKey: `${reservationKey}:release`,
      })
      settled = true
      void reason
    },
  }
}
