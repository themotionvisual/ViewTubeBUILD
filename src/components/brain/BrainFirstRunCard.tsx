import React, { useMemo } from "react"
import { useGeminiKey } from "../../context/GeminiKeyContext"
import { GeminiKeySettings } from "../GeminiKeySettings"
import {
  certifyBrainFirstRun,
  keyStateFromValidation,
  type BrainEvidenceSummary,
} from "../../services/brain/firstRunCertification"

/**
 * Task 19 — the first-run card for the Brain.
 *
 * It renders the certified state instead of a generic "something went wrong":
 * missing key, rejected key, exhausted quota, and thin evidence each get their
 * own instruction, and the starter question is only offered when the evidence
 * can actually support an answer.
 */
export const BrainFirstRunCard: React.FC<{
  evidence: BrainEvidenceSummary
  creditsAvailable?: boolean
  onAsk?: (question: string) => void
  onDismiss?: () => void
  className?: string
}> = ({ evidence, creditsAvailable, onAsk, onDismiss, className }) => {
  const { apiKey, validationError, validationFailureClass, keyStatus } = useGeminiKey()

  const certification = useMemo(
    () =>
      certifyBrainFirstRun({
        keyState: keyStateFromValidation({
          hasKey: Boolean(apiKey),
          validationError,
          failureClass: validationFailureClass,
          keyStatus,
        }),
        evidence,
        creditsAvailable,
      }),
    [apiKey, creditsAvailable, evidence, keyStatus, validationError, validationFailureClass],
  )

  return (
    <section
      className={className}
      data-brain-state={certification.state}
      aria-live="polite"
    >
      <h2 className="text-base font-semibold text-slate-100">{certification.headline}</h2>
      <p className="mt-1 text-sm text-slate-400">{certification.detail}</p>

      {certification.state === "ready" && certification.starterQuestion && onAsk ? (
        <button
          className="mt-3 rounded bg-sky-600 px-3 py-2 text-sm text-white"
          onClick={() => onAsk(certification.starterQuestion as string)}
        >
          {certification.starterQuestion}
        </button>
      ) : (
        <p className="mt-2 text-sm text-slate-300">{certification.action}</p>
      )}

      {(certification.state === "no_key" || certification.state === "invalid_key" || certification.state === "permission_denied") && (
        <div className="mt-3">
          <GeminiKeySettings
            trigger={
              <button className="rounded border border-slate-600 px-3 py-2 text-sm text-slate-200">
                Open key settings
              </button>
            }
          />
        </div>
      )}

      {onDismiss && (
        <button className="mt-3 text-xs text-slate-500 underline" onClick={onDismiss}>
          Hide this
        </button>
      )}
    </section>
  )
}

export default BrainFirstRunCard
