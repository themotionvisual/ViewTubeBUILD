import React, { useCallback, useEffect, useMemo, useState } from "react"
import { useUnifiedAccount } from "../../context/UnifiedAccountContext"
import { updateUnifiedOnboarding } from "../../services/account/accountCoordinator"
import {
  CHANNEL_PERMISSION_EXPLANATIONS,
  advanceFirstRun,
  chooseSampleMode,
  completeChannelConnection,
  deserializeFirstRunState,
  firstRunProgress,
  goToFirstRunStep,
  hasFirstRunChannelConnection,
  isFirstRunComplete,
  resumeFirstRunState,
  serverOnboardingPayload,
  type FirstRunState,
} from "../../services/onboarding/firstRunState"
import { GuidedCreatorConversation } from "./GuidedCreatorConversation"

/**
 * Task 16 — the first-run flow.
 *
 * Progress is written to the server after every step (so it resumes on another
 * device) and mirrored to localStorage (so a reload before sign-in does not
 * restart it). Declining a permission is a supported path, and using sample
 * data is offered explicitly and labelled everywhere afterwards.
 */

export const FIRST_RUN_DRAFT_KEY = "vt_first_run_draft_v1"

const readDraft = (): FirstRunState | null => {
  try {
    return deserializeFirstRunState(JSON.parse(window.localStorage.getItem(FIRST_RUN_DRAFT_KEY) || "null"))
  } catch {
    return null
  }
}

const writeDraft = (state: FirstRunState) => {
  try {
    window.localStorage.setItem(FIRST_RUN_DRAFT_KEY, JSON.stringify(state))
  } catch {
    /* storage full or blocked: server copy is still authoritative */
  }
}

export const clearFirstRunDraft = () => {
  try {
    window.localStorage.removeItem(FIRST_RUN_DRAFT_KEY)
  } catch {
    /* ignore */
  }
}

export interface FirstRunOnboardingProps {
  /** Called when the flow ends, with the mode it ended in. */
  onFinish?: (mode: "connected" | "sample") => void
  className?: string
}

export const FirstRunOnboarding: React.FC<FirstRunOnboardingProps> = ({ onFinish, className }) => {
  const account = useUnifiedAccount()
  const [state, setState] = useState<FirstRunState>(() =>
    resumeFirstRunState(readDraft(), account.snapshot.onboarding ?? null),
  )
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Persist on every step change. Failures are surfaced, not swallowed: a
  // creator whose progress did not save should know before they close the tab.
  useEffect(() => {
    writeDraft(state)
    if (!account.snapshot.viewtubeUserId) return
    let cancelled = false
    updateUnifiedOnboarding(serverOnboardingPayload(state)).catch(() => {
      if (!cancelled) setError("We could not save your progress just now. It is kept on this device.")
    })
    return () => {
      cancelled = true
    }
  }, [account.snapshot.viewtubeUserId, state])

  const progress = useMemo(() => firstRunProgress(state), [state])

  const go = useCallback((next: FirstRunState) => {
    setError(null)
    setState(next)
  }, [])

  useEffect(() => {
    if (!isFirstRunComplete(state)) return
    onFinish?.(state.mode === "sample" ? "sample" : "connected")
  }, [onFinish, state])

  // The OAuth return is the proof of connection. Never mark the creator as
  // connected merely because they clicked the button.
  useEffect(() => {
    if (state.step !== "channel" || !hasFirstRunChannelConnection(account.snapshot.google.channelId)) return
    go(completeChannelConnection(state))
  }, [account.snapshot.google.channelId, go, state])

  const startSignIn = useCallback(async () => {
    setBusy(true)
    try {
      await account.start("sign_up")
      go(advanceFirstRun(state))
    } finally {
      setBusy(false)
    }
  }, [account, go, state])

  const finishWithSample = useCallback(() => {
    go(chooseSampleMode(state))
  }, [go, state])

  const updateGuidedState = useCallback((guidedState: NonNullable<FirstRunState["guidedState"]>) => {
    go({ ...state, guidedState })
  }, [go, state])

  const finishGuidedConversation = useCallback((guidedState: NonNullable<FirstRunState["guidedState"]>) => {
    go({ ...advanceFirstRun({ ...state, guidedState }), guidedState })
  }, [go, state])

  const finishWithChannel = useCallback(async () => {
    if (hasFirstRunChannelConnection(account.snapshot.google.channelId)) {
      go(completeChannelConnection(state))
      return
    }
    setBusy(true)
    setError(null)
    try {
      // Return to the app after Google consent. The resumed flow completes
      // only after the session contains a real YouTube channel ID.
      await account.start("connect_channel", "/?onboarding=welcome")
    } catch {
      setError("We could not start YouTube connection. Please try again.")
    } finally {
      setBusy(false)
    }
  }, [account, go, state])

  if (state.step === "creator_conversation") {
    const channelId = account.snapshot.google.channelId || ""
    return (
      <div className={className}>
        <GuidedCreatorConversation
          channelId={channelId}
          initialState={state.guidedState}
          onStateChange={updateGuidedState}
          onComplete={finishGuidedConversation}
        />
        {error && <p className="mt-3 text-xs text-amber-400">{error}</p>}
      </div>
    )
  }

  if (isFirstRunComplete(state)) {
    return (
      <div className={className}>
        <h1 className="text-xl font-semibold text-slate-100">You are set up</h1>
        <p className="mt-2 text-sm text-slate-400">
          {state.mode === "sample"
            ? "You are exploring with sample data. Every chart that uses it is labelled Sample."
            : "Your channel is connected."}
        </p>
      </div>
    )
  }

  return (
    <div className={className} data-first-run-step={state.step}>
      <p className="text-xs uppercase tracking-wide text-slate-500">
        Step {progress.current} of {progress.total} · {progress.label}
      </p>

      {state.step === "welcome" && (
        <section className="mt-4">
          <h1 className="text-xl font-semibold text-slate-100">Welcome to ViewTube</h1>
          <p className="mt-2 text-sm text-slate-400">
            About two minutes: sign in, choose what ViewTube may read, then connect your channel or look
            around with sample data first. You can stop at any point and pick up where you left off.
          </p>
          <button className="mt-4 rounded bg-sky-600 px-4 py-2 text-sm text-white" onClick={() => go(advanceFirstRun(state))}>
            Get started
          </button>
        </section>
      )}

      {state.step === "sign_in" && (
        <section className="mt-4">
          <h1 className="text-xl font-semibold text-slate-100">Sign in</h1>
          <p className="mt-2 text-sm text-slate-400">
            Signing in creates your ViewTube account and is what lets your progress follow you to another
            device. No channel access is requested yet.
          </p>
          <button
            className="mt-4 rounded bg-sky-600 px-4 py-2 text-sm text-white disabled:opacity-50"
            disabled={busy}
            onClick={startSignIn}
          >
            Continue with Google
          </button>
          <button className="ml-3 mt-4 text-sm text-slate-400 underline" onClick={() => go(advanceFirstRun(state))}>
            Skip for now
          </button>
        </section>
      )}

      {state.step === "permissions" && (
        <section className="mt-4">
          <h1 className="text-xl font-semibold text-slate-100">What ViewTube will ask for</h1>
          <p className="mt-2 text-sm text-slate-400">
            Each permission is requested separately. Declining any of them is fine, and the app says what
            stays empty instead of showing zeros.
          </p>
          <ul className="mt-4 space-y-3">
            {CHANNEL_PERMISSION_EXPLANATIONS.map((permission) => (
              <li key={permission.scope} className="rounded border border-slate-700 p-3">
                <p className="text-sm font-medium text-slate-100">
                  {permission.title}
                  {!permission.required && <span className="ml-2 text-xs text-slate-500">optional</span>}
                </p>
                <p className="mt-1 text-xs text-slate-400">{permission.grants}</p>
                <p className="mt-1 text-xs text-slate-400">Used for: {permission.usedFor}</p>
                <p className="mt-1 text-xs text-slate-500">If you decline: {permission.ifDeclined}</p>
              </li>
            ))}
          </ul>
          <label className="mt-4 flex cursor-pointer items-start gap-3 rounded border border-slate-700 bg-slate-800/60 p-3">
            <input
              type="checkbox"
              className="mt-1"
              checked={state.commentReadConsent === true}
              onChange={(event) => go({ ...state, commentReadConsent: event.target.checked })}
            />
            <span>
              <span className="block text-sm font-medium text-slate-100">Include audience comment threads in my first Brain analysis</span>
              <span className="mt-1 block text-xs text-slate-400">If selected, ViewTube can read available top-level comments and replies on your selected videos to identify recurring questions and audience interests. You can change comment access in ViewTube controls. This does not authorize the Brain to post or reply.</span>
            </span>
          </label>
          <button className="mt-4 rounded bg-sky-600 px-4 py-2 text-sm text-white" onClick={() => go(advanceFirstRun(state))}>
            Got it
          </button>
        </section>
      )}

      {state.step === "channel" && (
        <section className="mt-4">
          <h1 className="text-xl font-semibold text-slate-100">Connect your channel</h1>
          <p className="mt-2 text-sm text-slate-400">
            Connect YouTube to see your own numbers. Or look around with sample data and connect later from
            Settings.
          </p>
          <button className="mt-4 rounded bg-sky-600 px-4 py-2 text-sm text-white disabled:opacity-50" disabled={busy} onClick={finishWithChannel}>
            {busy ? "Connecting…" : "Connect YouTube"}
          </button>
          <button className="ml-3 mt-4 text-sm text-slate-400 underline" onClick={finishWithSample}>
            Use sample data instead
          </button>
        </section>
      )}

      {error && <p className="mt-3 text-xs text-amber-400">{error}</p>}

      {state.step !== "welcome" && state.step !== "creator_conversation" && (
        <button
          className="mt-6 block text-xs text-slate-500 underline"
          onClick={() => go(goToFirstRunStep(state, state.step === "channel" ? "permissions" : "welcome"))}
        >
          Back
        </button>
      )}
    </div>
  )
}

export default FirstRunOnboarding
