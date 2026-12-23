import React, { useCallback, useState } from "react"
import { useUnifiedAccount } from "../../context/UnifiedAccountContext"
import { FirstRunOnboarding } from "./FirstRunOnboarding"

/**
 * Decides whether first run is due and hosts it as an overlay.
 *
 * It opens only for a signed-in account whose server onboarding row is
 * `not_started`, and a dismissal is remembered for the session so the flow
 * cannot trap someone who wants to look around first. It never opens for an
 * account that already finished or skipped it (see `resumeFirstRunState`).
 */

const DISMISS_KEY = "vt_first_run_dismissed"

const readDismissed = (): boolean => {
  try {
    return window.sessionStorage.getItem(DISMISS_KEY) === "1"
  } catch {
    return false
  }
}

export const FirstRunOnboardingHost: React.FC = () => {
  const account = useUnifiedAccount()
  const [dismissed, setDismissed] = useState(readDismissed)
  const [finished, setFinished] = useState(false)

  const dismiss = useCallback(() => {
    setDismissed(true)
    try {
      window.sessionStorage.setItem(DISMISS_KEY, "1")
    } catch {
      /* ignore */
    }
  }, [])

  const onboarding = account.snapshot.onboarding
  const due =
    !dismissed &&
    !finished &&
    Boolean(account.snapshot.viewtubeUserId) &&
    (onboarding?.status ?? "not_started") === "not_started"

  if (!due) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Set up ViewTube"
    >
      <div className="relative w-full max-w-2xl overflow-y-auto rounded-xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
        <button
          className="absolute right-4 top-4 text-xs text-slate-500 underline"
          onClick={dismiss}
        >
          Remind me later
        </button>
        <FirstRunOnboarding onFinish={() => setFinished(true)} />
      </div>
    </div>
  )
}

export default FirstRunOnboardingHost
