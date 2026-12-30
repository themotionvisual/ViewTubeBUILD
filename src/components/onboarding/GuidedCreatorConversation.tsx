import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useUnifiedAccount } from "../../context/UnifiedAccountContext"
import {
  advanceGuided,
  createGuidedState,
  questionsComplete,
  recordAnswer,
  setGuidedQuestions,
  type GuidedOnboardingState,
} from "../../services/onboarding/guidedOnboarding"
import {
  buildGuidedCreatorProfile,
  prepareGuidedQuestions,
  type GuidedGamePlan,
  type GuidedQuestionSet,
} from "../../services/onboarding/guidedCreatorConversation"
import type { CreatorOnboardingProfile } from "../../services/brain/CreatorOnboardingProfile"

interface GuidedCreatorConversationProps {
  channelId: string
  initialState?: GuidedOnboardingState
  onStateChange: (state: GuidedOnboardingState) => void
  onComplete: (state: GuidedOnboardingState) => void
}

const claimRows: Array<{ key: keyof CreatorOnboardingProfile; label: string }> = [
  { key: "creatorType", label: "Creator identity" },
  { key: "channel", label: "Channel" },
  { key: "contentStyle", label: "Content style" },
  { key: "audience", label: "Audience" },
  { key: "goals", label: "Your goals" },
]

const confidenceLabel = (value?: string) =>
  value === "high" ? "Strong evidence" : value === "medium" ? "Some evidence" : "Early read"

export const GuidedCreatorConversation: React.FC<GuidedCreatorConversationProps> = ({
  channelId,
  initialState,
  onStateChange,
  onComplete,
}) => {
  const account = useUnifiedAccount()
  const initializedFor = useRef("")
  const [session, setSession] = useState<GuidedOnboardingState | null>(null)
  const [questionSet, setQuestionSet] = useState<GuidedQuestionSet | null>(null)
  const [channelTitle, setChannelTitle] = useState("your channel")
  const [channelSummary, setChannelSummary] = useState("")
  const [sourceVideoCount, setSourceVideoCount] = useState(0)
  const [draft, setDraft] = useState("")
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const autoResumeAttempted = useRef(false)

  const persist = useCallback((next: GuidedOnboardingState) => {
    setSession(next)
    onStateChange(next)
  }, [onStateChange])

  useEffect(() => {
    if (!channelId) {
      setLoading(false)
      setError("A connected YouTube channel is required to start this conversation.")
      return
    }
    if (initializedFor.current === channelId) return
    initializedFor.current = channelId
    let cancelled = false
    const prepare = async () => {
      setLoading(true)
      setError(null)
      try {
        if (initialState?.channelId === channelId && initialState.questions?.length) {
          const saved = { ...initialState, channelId }
          if (!cancelled) {
            setSession(saved)
            setChannelTitle(saved.artifacts?.channelTitle || account.snapshot.google.channelTitle || "your channel")
            setChannelSummary(saved.artifacts?.channelSummary || "")
            setSourceVideoCount(Number(saved.artifacts?.sourceVideoCount || 0))
            setQuestionSet({
              greeting: saved.greeting || "Welcome. Let's build a useful first picture of your channel.",
              nextStepLine: saved.nextStepLine || "A few quick questions will help the Brain understand what matters to you.",
              questions: saved.questions || [],
              source: "fallback",
            })
            setLoading(false)
          }
          return
        }
        const prepared = await prepareGuidedQuestions({ channelId })
        if (cancelled) return
        setQuestionSet(prepared.questions)
        setChannelTitle(prepared.channelTitle)
        setChannelSummary(prepared.channelSummary)
        setSourceVideoCount(prepared.sourceVideoCount)
        const base = createGuidedState("connected", new Date().toISOString(), channelId)
        const withQuestions = setGuidedQuestions(base, prepared.questions.questions.map(question => question.questionId))
        const next: GuidedOnboardingState = {
          ...withQuestions,
          step: "questions",
          syncStatus: prepared.syncStatus,
          greeting: prepared.questions.greeting,
          nextStepLine: prepared.questions.nextStepLine,
          questions: prepared.questions.questions,
        }
        persist(next)
      } catch (cause) {
        if (!cancelled) setError(cause instanceof Error ? cause.message : "We couldn't prepare your creator conversation.")
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void prepare()
    return () => { cancelled = true }
  }, [account.snapshot.google.channelTitle, channelId, initialState, persist])

  const answeredIds = useMemo(() => new Set((session?.answers || []).map(answer => answer.questionId)), [session])
  const currentQuestion = session?.questions?.find(question => !answeredIds.has(question.questionId)) || null
  const currentNumber = (session?.answers.length || 0) + 1
  const profile = session?.artifacts?.profile as CreatorOnboardingProfile | undefined
  const gamePlan = session?.artifacts?.gamePlan as GuidedGamePlan | undefined
  const audienceAnalytics = session?.artifacts?.audienceAnalytics as Array<{ id: string; label: string; summary: string; confidence: string }> | undefined
  const profileSync = session?.artifacts?.profileSync as { status: string; message?: string; revision?: number } | undefined
  const facts = session?.artifacts?.facts as {
    videoCount?: number; uploadsLast30d?: number; daysSinceLastUpload?: number | null;
    trajectory?: string;
    channelStats?: { lifetimeViews: number | null; subscribers: number | null; totalVideos: number | null };
    topVideos?: Array<{ videoId: string; title: string; views?: number; thumbnailUrl?: string }>;
    recentVideos?: Array<{ videoId: string; title: string; views?: number; thumbnailUrl?: string }>;
  } | undefined

  const generateReport = useCallback(async (answered: GuidedOnboardingState) => {
    setGenerating(true)
    setError(null)
    persist({ ...answered, step: "profile" })
    try {
      const questionText = Object.fromEntries((answered.questions || []).map(question => [question.questionId, question.text]))
      const built = await buildGuidedCreatorProfile({
        channelId,
        answers: answered.answers,
        questionText,
      })
      const next: GuidedOnboardingState = {
        ...answered,
        step: "report",
        profileId: built.result.profile.id,
        artifacts: {
          profile: built.result.profile,
          facts: { ...built.result.facts, channelStats: built.channelStats },
          audienceAnalytics: built.audienceAnalytics,
          profileSync: built.profileSync,
          gamePlan: built.gamePlan,
          profileSource: built.result.source,
          gamePlanSource: built.gamePlanSource,
          generatedAt: new Date().toISOString(),
          channelTitle,
          channelSummary,
          sourceVideoCount,
        },
      }
      persist(next)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "We couldn't assemble your first creator profile.")
    } finally {
      setGenerating(false)
    }
  }, [channelId, persist])

  useEffect(() => {
    if (!session || generating || autoResumeAttempted.current) return
    const needsResume =
      (session.step === "questions" && questionsComplete(session)) ||
      session.step === "profile" ||
      (session.step === "report" && (!profile || !gamePlan))
    if (!needsResume) return
    autoResumeAttempted.current = true
    void generateReport({ ...session, step: "questions" })
  }, [gamePlan, generateReport, generating, profile, session])

  const submitAnswer = useCallback((value: string, skipped = false) => {
    if (!session || !currentQuestion || generating) return
    try {
      const next = recordAnswer(session, {
        questionId: currentQuestion.questionId,
        value,
        skipped,
        answeredAt: new Date().toISOString(),
      })
      setDraft("")
      if (questionsComplete(next)) void generateReport(next)
      else persist(next)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Please add an answer or skip this question.")
    }
  }, [currentQuestion, generateReport, generating, persist, session])

  const finish = useCallback(() => {
    if (!session || !profile || !gamePlan) return
    const done = advanceGuided({ ...session, step: "report" })
    onComplete({ ...done, step: "done" })
  }, [gamePlan, onComplete, profile, session])

  if (loading) {
    return (
      <section className="space-y-4" aria-live="polite">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-300">ViewTube AI Brain</p>
        <h1 className="text-2xl font-semibold text-white">Getting to know your channel</h1>
        <p className="text-sm text-slate-300">I'm gathering your channel profile and the available video and audience evidence before asking anything.</p>
        <div className="h-2 overflow-hidden rounded-full bg-slate-700"><div className="h-full w-2/3 animate-pulse rounded-full bg-sky-400" /></div>
        <p className="text-xs text-slate-500">This can continue with partial data. Missing sources will be identified rather than treated as zero.</p>
      </section>
    )
  }

  if (error && !session) {
    return (
      <section className="space-y-4">
        <h1 className="text-xl font-semibold text-white">Your creator conversation is ready to retry</h1>
        <p className="text-sm text-amber-300">{error}</p>
        <button className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-white" onClick={() => { initializedFor.current = ""; setError(null); setLoading(true) }}>Try again</button>
      </section>
    )
  }

  if (session?.step === "profile") {
    return (
      <section className="space-y-4" aria-live="polite">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-300">Creator profile</p>
        <h1 className="text-2xl font-semibold text-white">Putting your channel picture together</h1>
        <p className="text-sm text-slate-300">I'm checking every claim against the channel evidence and separating observed facts from hypotheses.</p>
        <div className="h-2 overflow-hidden rounded-full bg-slate-700"><div className="h-full w-4/5 animate-pulse rounded-full bg-sky-400" /></div>
        {error && <div className="space-y-2"><p className="text-sm text-amber-300">{error}</p><button className="rounded-lg border border-slate-600 px-3 py-2 text-xs text-white" onClick={() => session && void generateReport(session)}>Retry profile generation</button></div>}
      </section>
    )
  }

  if (session?.step === "report" && profile && gamePlan) {
    const claims = claimRows.map(row => ({ label: row.label, claim: profile[row.key] as { text: string; confidence: string; evidenceIds: string[]; isHypothesis?: boolean } }))
    return (
      <section className="space-y-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-300">Your first creator intelligence profile</p>
          <h1 className="mt-2 text-2xl font-semibold text-white">{channelTitle}</h1>
          <p className="mt-2 text-sm text-slate-300">{channelSummary || "Your initial channel evidence has been collected. Some datasets may still be incomplete."}</p>
          <p className="mt-2 text-xs text-slate-500">
            {sourceVideoCount} representative video records in Brain evidence · {facts?.videoCount ?? sourceVideoCount} videos in the current catalog · Profile: {session.artifacts?.profileSource || "fallback"} · Game plan: {session.artifacts?.gamePlanSource || "fallback"}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {[
            { label: "Subscribers", value: facts?.channelStats?.subscribers },
            { label: "Lifetime views", value: facts?.channelStats?.lifetimeViews },
            { label: "Channel videos", value: facts?.channelStats?.totalVideos ?? facts?.videoCount },
            { label: "Recent uploads · 30 days", value: facts?.uploadsLast30d },
          ].map(metric => (
            <div key={metric.label} className="rounded-lg border border-slate-700 bg-slate-800/70 p-3">
              <p className="text-xs text-slate-400">{metric.label}</p>
              <p className="mt-1 text-xl font-semibold text-white">{typeof metric.value === "number" ? metric.value.toLocaleString() : "—"}</p>
            </div>
          ))}
          <div className="rounded-lg border border-slate-700 bg-slate-800/70 p-3">
            <p className="text-xs text-slate-400">Channel trajectory</p>
            <p className="mt-1 text-lg font-semibold capitalize text-white">{(facts?.trajectory || "insufficient data").replace(/_/g, " ")}</p>
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-white">What I've understood so far</h2>
          {claims.map(({ label, claim }) => (
            <article key={label} className="rounded-lg border border-slate-700 bg-slate-800/50 p-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-100">{label}</h3>
                <span className="text-[10px] uppercase tracking-wide text-slate-400">{confidenceLabel(claim.confidence)}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{claim.text}</p>
              {claim.isHypothesis && <p className="mt-2 text-xs text-amber-300">This is an early interpretation, not a verified fact.</p>}
              <p className="mt-2 text-[10px] text-slate-500">{claim.evidenceIds.length} evidence reference(s)</p>
            </article>
          ))}
        </div>

        {audienceAnalytics?.length ? (
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-white">Audience signals from YouTube Analytics</h2>
            <div className="space-y-2">
              {audienceAnalytics.map(signal => (
                <article key={signal.id} className="rounded-lg border border-slate-700 bg-slate-800/50 p-3">
                  <h3 className="text-xs font-semibold text-slate-100">{signal.label}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">{signal.summary}</p>
                </article>
              ))}
            </div>
          </div>
        ) : null}

        {facts?.topVideos?.length ? (
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-white">Videos shaping this first read</h2>
            <div className="grid grid-cols-2 gap-2">
              {facts.topVideos.slice(0, 4).map(video => (
                <article key={video.videoId} className="overflow-hidden rounded-lg border border-slate-700 bg-slate-800/50">
                  {video.thumbnailUrl && <img src={video.thumbnailUrl} alt="" className="aspect-video w-full object-cover" />}
                  <p className="p-2 text-xs font-medium text-slate-200">{video.title}</p>
                </article>
              ))}
            </div>
          </div>
        ) : null}

        <div className="rounded-lg border border-slate-700 bg-slate-800/50 p-3">
          <h2 className="text-xs font-semibold text-slate-100">Channel context sync</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-300">
            {profileSync?.status === "synced"
              ? `Your creator profile is saved to the channel's shared Brain context (revision ${profileSync.revision ?? "current"}).`
              : profileSync?.status === "queued" || profileSync?.status === "offline"
                ? "Your channel context update is saved locally and queued for sync."
                : profileSync?.status === "conflict"
                  ? "A newer channel context exists. Your guided profile is preserved here and needs conflict review before replacing it."
                  : "Your guided profile is preserved in onboarding, but the shared channel context has not confirmed a sync yet."}
          </p>
          {profileSync?.message && <p className="mt-1 text-[10px] text-slate-500">{profileSync.message}</p>}
        </div>

        <div className="space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-white">Your starter game plan</h2>
            <p className="mt-1 text-xs text-slate-400">{gamePlan.summaryLine}</p>
          </div>
          {gamePlan.steps.map((step, index) => (
            <article key={step.id} className="rounded-lg border border-sky-900/70 bg-sky-950/30 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-sky-300">Step {index + 1} · Review in {step.checkInDays} days</p>
              <h3 className="mt-1 text-sm font-semibold text-white">{step.title}</h3>
              <p className="mt-2 text-sm text-slate-300">{step.action}</p>
              <p className="mt-2 text-xs text-slate-400">{step.whyItMatters}</p>
              <p className="mt-2 text-xs text-sky-200">Measure: {step.successMetric}</p>
            </article>
          ))}
        </div>

        {gamePlan.limitations.length > 0 && (
          <p className="text-xs text-slate-500">{gamePlan.limitations.join(" ")}</p>
        )}
        <button className="w-full rounded-lg bg-sky-500 px-4 py-3 text-sm font-semibold text-white hover:bg-sky-400" onClick={finish}>
          Finish setup and open my Brain
        </button>
      </section>
    )
  }

  if (!session || !questionSet || !currentQuestion) {
    return <p className="text-sm text-slate-300">Your creator conversation is being restored. Please wait a moment.</p>
  }

  return (
    <section className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-300">A quick conversation · {channelTitle}</p>
        <h1 className="mt-2 text-2xl font-semibold text-white">{questionSet.greeting}</h1>
        <p className="mt-2 text-sm text-slate-300">{questionSet.nextStepLine}</p>
        {channelSummary && <p className="mt-3 rounded-lg border border-slate-700 bg-slate-800/50 p-3 text-xs leading-relaxed text-slate-400">My first impression: {channelSummary}</p>}
        {session.syncStatus === "partial" && <p className="mt-2 text-xs text-amber-300">Some channel data is still missing. I'll mark those gaps rather than guessing.</p>}
        {session.syncStatus === "failed" && <p className="mt-2 text-xs text-amber-300">The analytics sync isn't ready yet. You can still share your goals, and the profile will clearly show what evidence is missing.</p>}
      </div>

      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>Question {Math.min(currentNumber, session.questionIds.length)} of {session.questionIds.length}</span>
        <span>{session.answers.length} answered</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-700">
        <div className="h-full rounded-full bg-sky-400 transition-all" style={{ width: `${Math.min(100, (session.answers.length / session.questionIds.length) * 100)}%` }} />
      </div>

      <div className="space-y-3" aria-live="polite">
        {session.answers.map(answer => {
          const question = session.questions?.find(item => item.questionId === answer.questionId)
          return (
            <div key={answer.questionId} className="ml-8 rounded-xl rounded-br-sm bg-sky-700/40 p-3 text-sm text-slate-100">
              <p className="text-[10px] uppercase tracking-wide text-sky-200">{question?.text || answer.questionId}</p>
              <p className="mt-1">{answer.skipped ? "Skipped for now" : answer.value}</p>
            </div>
          )
        })}
        <div className="mr-5 rounded-xl rounded-bl-sm border border-slate-700 bg-slate-800 p-4">
          <p className="text-[10px] uppercase tracking-wide text-sky-300">ViewTube AI Brain</p>
          <p className="mt-2 text-sm leading-relaxed text-white">{currentQuestion.text}</p>
        </div>
      </div>

      {currentQuestion.chips.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {currentQuestion.chips.map(chip => (
            <button key={chip} type="button" className="rounded-full border border-slate-600 px-3 py-1.5 text-xs text-slate-200 hover:border-sky-400 hover:text-white" onClick={() => setDraft(chip)}>
              {chip}
            </button>
          ))}
        </div>
      )}
      <label className="block">
        <span className="sr-only">Your answer</span>
        <textarea
          value={draft}
          onChange={event => setDraft(event.target.value)}
          rows={3}
          maxLength={4000}
          placeholder="Type your answer in your own words…"
          className="w-full resize-y rounded-lg border border-slate-600 bg-slate-950 px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20"
        />
      </label>
      {error && <p className="text-xs text-amber-300">{error}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" className="text-xs text-slate-400 underline" disabled={generating} onClick={() => submitAnswer("", true)}>Skip this question</button>
        <button
          type="button"
          className="rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
          disabled={!draft.trim() || generating}
          onClick={() => submitAnswer(draft)}
        >
          {generating ? "Building your profile…" : session.answers.length + 1 === session.questionIds.length ? "Build my creator profile" : "Send answer"}
        </button>
      </div>
    </section>
  )
}

export default GuidedCreatorConversation
