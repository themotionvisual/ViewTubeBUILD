import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { StudioButton, StudioTextArea, StudioTextInput } from "../../studio-ui"
import { CHANNEL_CONTEXT_QUESTIONS, type ChannelContextQuestion } from "../../context/channelContextQuestions"
import type { ChannelContextProfile } from "../../context/ChannelContextProfile"
import { scoreContext } from "../../context/ChannelContextScoring"
import { copyLegacyAiBrainContextToChannel, getLegacyAiBrainContext, loadAiBrainContext, saveChannelContextProfile } from "../../services/aiBrainContext"
import { createCreatorProfileSyncClient, type CreatorProfileEnvelope, type CreatorProfileSyncResult } from "../../services/brain/creatorProfileSync"

const CATEGORIES = [
  ["identity", "Channel identity"],
  ["goals", "Goals & outcomes"],
  ["audience", "Audience"],
  ["content", "Content strategy"],
  ["brand", "Brand voice"],
  ["intelligence", "Brain intelligence"],
] as const

const readField = (profile: ChannelContextProfile, path: string): unknown =>
  path.split(".").reduce<unknown>((value, key) =>
    value && typeof value === "object" ? (value as Record<string, unknown>)[key] : undefined, profile)

const writeField = (profile: ChannelContextProfile, path: string, value: unknown): ChannelContextProfile => {
  const [section, field] = path.split(".")
  const current = profile[section as keyof ChannelContextProfile]
  return { ...profile, [section]: { ...current, [field]: value } } as ChannelContextProfile
}

const displayValue = (value: unknown): string =>
  Array.isArray(value) ? value.join(", ") : value === undefined || value === null ? "" : String(value)

const parseAnswer = (question: ChannelContextQuestion, value: string): unknown => {
  if (["subNiches", "competitors", "priorityRanking", "offers", "segments", "types", "bestFormats", "priorityThemes", "blockedThemes", "influences", "sources", "capabilities"].includes(question.contextField.split(".")[1])) {
    return value.split(",").map((item) => item.trim()).filter(Boolean)
  }
  if (question.contextField === "brand.creativity") {
    if (!value.trim()) return undefined
    const parsed = Number(value)
    return Number.isFinite(parsed) ? Math.max(1, Math.min(10, parsed)) : undefined
  }
  return value
}

const profileHasAnswers = (profile: ChannelContextProfile): boolean =>
  Object.values(profile).some((section) =>
    section && typeof section === "object" && Object.values(section).some((value) =>
      Array.isArray(value) ? value.length > 0 : typeof value === "number" ? Number.isFinite(value) : String(value || "").trim().length > 0,
    ),
  )

const profilesMatch = (left: ChannelContextProfile, right: ChannelContextProfile): boolean => JSON.stringify(left) === JSON.stringify(right)

const findLegacyProfileSource = (sourceChannelIds: Array<string | null | undefined>) => {
  const unscoped = getLegacyAiBrainContext()
  if (unscoped && profileHasAnswers(unscoped.channelContext)) {
    return { sourceChannelId: null as string | null, sourceLabel: "unscoped device profile" }
  }
  for (const sourceChannelId of sourceChannelIds) {
    if (!sourceChannelId) continue
    const legacy = getLegacyAiBrainContext(sourceChannelId)
    if (legacy && profileHasAnswers(legacy.channelContext)) {
      return { sourceChannelId, sourceLabel: "profile saved under " + sourceChannelId }
    }
  }
  return null
}

const syncStatusLabel = (result: CreatorProfileSyncResult): string => {
  switch (result.status) {
    case "idle": return "No pending server changes."
    case "synced": return result.envelope?.durable === false ? "Saved on this device; durable server storage is unavailable." : "Synced with your Creator Brain profile."
    case "queued":
    case "pending": return "Changes are saved on this device and waiting to sync."
    case "offline": return "Offline. Your edits are saved on this device and will remain queued."
    case "sign-in-required": return "Sign in to sync this channel. Your local edits are preserved."
    case "channel-unavailable": return "This channel is not available to this account. Your local edits are preserved."
    case "conflict": return "A newer server profile exists. Review the two versions before choosing."
    case "error": return result.message || "Profile sync could not be completed. Your local edits are preserved."
  }
}

export const ChannelContextSettingsSection: React.FC<{
  channelId?: string | null
  legacySourceChannelIds?: Array<string | null | undefined>
}> = ({ channelId, legacySourceChannelIds = [] }) => {
  const [profile, setProfile] = useState<ChannelContextProfile>(() => loadAiBrainContext(channelId).channelContext)
  const [legacyMigrationAvailable, setLegacyMigrationAvailable] = useState(false)
  const [legacySourceChannelId, setLegacySourceChannelId] = useState<string | null>(null)
  const [legacySourceLabel, setLegacySourceLabel] = useState("unscoped device profile")
  const [legacyMigrationReview, setLegacyMigrationReview] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [syncStatus, setSyncStatus] = useState(channelId ? "Checking server profile…" : "Device-local only · connect a channel to sync.")
  const [conflictEnvelope, setConflictEnvelope] = useState<CreatorProfileEnvelope | null>(null)
  const [serverRevision, setServerRevision] = useState<number | null>(null)
  const generationRef = useRef(0)
  const syncTimerRef = useRef<number | null>(null)
  const syncClient = useMemo(() => createCreatorProfileSyncClient(), [])
  const score = useMemo(() => scoreContext(profile), [profile])
  const legacySourceIdsKey = JSON.stringify(legacySourceChannelIds.filter(Boolean))
  const stableLegacySourceChannelIds = useMemo(
    () => JSON.parse(legacySourceIdsKey) as string[],
    [legacySourceIdsKey],
  )
  const updateLegacyMigrationCandidate = useCallback(() => {
    const candidate = findLegacyProfileSource(stableLegacySourceChannelIds)
    setLegacyMigrationAvailable(Boolean(candidate))
    setLegacySourceChannelId(candidate?.sourceChannelId ?? null)
    setLegacySourceLabel(candidate?.sourceLabel ?? "unscoped device profile")
  }, [stableLegacySourceChannelIds])

  useEffect(() => () => {
    if (syncTimerRef.current !== null) window.clearTimeout(syncTimerRef.current)
  }, [])

  useEffect(() => {
    const generation = ++generationRef.current
    if (syncTimerRef.current !== null) window.clearTimeout(syncTimerRef.current)
    syncTimerRef.current = null
    let active = true
    const localContext = loadAiBrainContext(channelId)
    setProfile(localContext.channelContext)
    setLegacyMigrationAvailable(false)
    setLegacySourceChannelId(null)
    setLegacySourceLabel("unscoped device profile")
    setLegacyMigrationReview(false)
    setSaved(false)
    setSaveError(null)
    setConflictEnvelope(null)
    setServerRevision(null)
    if (!channelId) {
      setSyncStatus("Device-local only · connect a channel to sync.")
      return () => { active = false }
    }

    setSyncStatus("Checking server profile…")
    void (async () => {
      const hydrated = await syncClient.hydrate(channelId)
      if (!active || generation !== generationRef.current) return
      if (hydrated.revision !== undefined) setServerRevision(hydrated.revision)
      if (hydrated.status === "sign-in-required" || hydrated.status === "channel-unavailable" || hydrated.status === "offline" || hydrated.status === "error") {
        if (!profileHasAnswers(localContext.channelContext)) updateLegacyMigrationCandidate()
        if (profileHasAnswers(localContext.channelContext) && !syncClient.getPending(channelId)) {
          try { syncClient.queueProfile(channelId, localContext.channelContext, hydrated.revision ?? 0) } catch { /* Local profile remains saved in the canonical browser store. */ }
        }
        setSyncStatus(syncStatusLabel(hydrated))
        return
      }

      const envelope = hydrated.envelope
      if (hydrated.status === "pending") {
        setLegacyMigrationAvailable(false)
        const synced = await syncClient.sync(channelId)
        if (!active || generation !== generationRef.current) return
        if (synced.revision !== undefined) setServerRevision(synced.revision)
        setConflictEnvelope(synced.envelope || null)
        setSyncStatus(syncStatusLabel(synced))
        return
      }

      if (!envelope) {
        if (!profileHasAnswers(localContext.channelContext)) updateLegacyMigrationCandidate()
        setSyncStatus("Server profile is unavailable. Your local profile remains intact.")
        return
      }

      const localHasAnswers = profileHasAnswers(localContext.channelContext)
      const serverHasAnswers = Boolean(envelope.profile && profileHasAnswers(envelope.profile))
      const sameProfile = Boolean(envelope.profile && profilesMatch(localContext.channelContext, envelope.profile))

      // Client timestamps are advisory only. If both sides contain different
      // creator answers, require an explicit choice rather than inferring which
      // copy is authoritative from device clocks.
      if (localHasAnswers && serverHasAnswers && !sameProfile && envelope.profile) {
        try {
          syncClient.queueProfile(channelId, localContext.channelContext, Math.max(0, envelope.revision - 1))
          setConflictEnvelope(envelope)
          setSyncStatus("Your local and server profiles differ. Choose which version to keep; neither copy was overwritten.")
        } catch (error) {
          setSyncStatus(error instanceof Error ? error.message : "Both profile versions need review; local data remains intact.")
        }
        return
      }

      if (serverHasAnswers && envelope.profile) {
        setLegacyMigrationAvailable(false)
        setLegacySourceChannelId(null)
        setProfile(envelope.profile)
        saveChannelContextProfile(envelope.profile, channelId)
        setSyncStatus(syncStatusLabel(hydrated))
        return
      }

      if (localHasAnswers) {
        setLegacyMigrationAvailable(false)
        setLegacySourceChannelId(null)
        try {
          syncClient.queueProfile(channelId, localContext.channelContext, envelope.revision)
          setSyncStatus("Local profile queued · syncing to server…")
          const synced = await syncClient.sync(channelId)
          if (!active || generation !== generationRef.current) return
          if (synced.revision !== undefined) setServerRevision(synced.revision)
          setConflictEnvelope(synced.envelope || null)
          setSyncStatus(syncStatusLabel(synced))
          return
        } catch (error) {
          setSyncStatus(error instanceof Error ? error.message : "Local profile remains on this device.")
          return
        }
      }

      updateLegacyMigrationCandidate()
      setSyncStatus(envelope.durable === false ? "No server profile yet · device-local only." : "No saved profile yet · ready to sync.")
    })()

    return () => { active = false }
  }, [channelId, syncClient, updateLegacyMigrationCandidate])

  const persist = (nextProfile: ChannelContextProfile) => {
    try {
      saveChannelContextProfile(nextProfile, channelId)
      setSaved(true)
      setSaveError(null)
    } catch (error) {
      setSaved(false)
      setSaveError(error instanceof Error ? error.message : "Local save failed. Check browser storage availability and try again.")
      return
    }
    setConflictEnvelope(null)
    if (!channelId) {
      setSyncStatus("Device-local only · connect a channel to sync.")
      return
    }
    try {
      const generation = generationRef.current
      syncClient.queueProfile(channelId, nextProfile, serverRevision ?? 0)
      if (serverRevision === null) {
        setSyncStatus("Saved locally · queued until the server profile can be checked.")
        return
      }
      if (syncTimerRef.current !== null) window.clearTimeout(syncTimerRef.current)
      setSyncStatus("Saved locally · sync queued…")
      syncTimerRef.current = window.setTimeout(() => {
        syncTimerRef.current = null
        void syncClient.sync(channelId).then((result) => {
          if (generation !== generationRef.current) return
          if (result.revision !== undefined) setServerRevision(result.revision)
          setConflictEnvelope(result.envelope || null)
          setSyncStatus(syncStatusLabel(result))
        })
      }, 650)
    } catch (error) {
      setSyncStatus(error instanceof Error ? `Saved locally · sync queue unavailable: ${error instanceof Error ? error.message : "unknown error"}` : "Saved locally · sync queue unavailable.")
    }
  }

  const retryProfileSync = async () => {
    if (!channelId) return
    const generation = generationRef.current
    setSyncStatus("Checking server profile…")
    const hydrated = await syncClient.hydrate(channelId)
    if (generation !== generationRef.current) return
    if (hydrated.revision !== undefined) setServerRevision(hydrated.revision)
    if (hydrated.status === "sign-in-required" || hydrated.status === "channel-unavailable" || hydrated.status === "offline" || hydrated.status === "error") {
      setSyncStatus(syncStatusLabel(hydrated))
      return
    }
    if (hydrated.status === "conflict" && hydrated.envelope) {
      setConflictEnvelope(hydrated.envelope)
      setSyncStatus(syncStatusLabel(hydrated))
      return
    }
    const pending = syncClient.getPending(channelId)
    if (pending) {
      const result = await syncClient.sync(channelId)
      if (generation !== generationRef.current) return
      if (result.revision !== undefined) setServerRevision(result.revision)
      setConflictEnvelope(result.envelope || null)
      setSyncStatus(syncStatusLabel(result))
      return
    }
    if (hydrated.envelope?.profile) {
      setProfile(hydrated.envelope.profile)
      saveChannelContextProfile(hydrated.envelope.profile, channelId)
    }
    setSyncStatus(syncStatusLabel(hydrated))
  }

  const resolveProfileConflict = (resolution: "keep-local" | "use-server") => {
    if (!channelId || !conflictEnvelope) return
    const generation = generationRef.current
    try {
      const resolved = syncClient.resolveConflict(channelId, resolution, conflictEnvelope)
      setServerRevision(conflictEnvelope.revision)
      setConflictEnvelope(null)
      if (resolution === "use-server" && resolved && "identity" in resolved) {
        setProfile(resolved)
        saveChannelContextProfile(resolved, channelId)
        setSyncStatus("Using the latest server profile · synced.")
        return
      }
      setSyncStatus("Keeping your local profile · syncing…")
      void syncClient.sync(channelId).then((result) => {
        if (generation !== generationRef.current) return
        if (result.revision !== undefined) setServerRevision(result.revision)
        setConflictEnvelope(result.envelope || null)
        setSyncStatus(syncStatusLabel(result))
      })
    } catch (error) {
      setSyncStatus(error instanceof Error ? error.message : "Conflict resolution failed. Both versions remain available.")
    }
  }

  const update = (question: ChannelContextQuestion, value: string) => {
    const nextProfile = writeField(profile, question.contextField, parseAnswer(question, value))
    setProfile(nextProfile)
    // Keep the single existing Creator Brain profile current on every edit.
    // This also synchronizes the legacy intake fields consumed by older surfaces.
    persist(nextProfile)
  }

  const save = () => persist(profile)

  const confirmLegacyProfileCopy = () => {
    if (!channelId) return
    const copied = copyLegacyAiBrainContextToChannel(channelId, true, legacySourceChannelId)
    if (!copied) {
      setSyncStatus("Legacy profile was not copied. Existing channel data and the original profile remain unchanged.")
      return
    }
    setLegacyMigrationAvailable(false)
    setLegacySourceChannelId(null)
    setLegacyMigrationReview(false)
    setProfile(copied.channelContext)
    persist(copied.channelContext)
  }

  return (
    <section className="min-w-0 space-y-4" aria-labelledby="channel-context-title">
      <header className="space-y-2">
        <p className="text-xs font-black uppercase tracking-widest">Creator Brain · Context</p>
        <h2 id="channel-context-title" className="text-2xl font-black uppercase">Teach the Brain your channel</h2>
        <p className="max-w-3xl text-sm">Set the strategy, audience, content boundaries, and intelligence preferences that should shape future assistance. Every answer is saved to this browser's existing Creator Brain profile for the active channel as you type. When signed in, it also syncs through the authenticated channel profile service.</p>
        <p className="max-w-3xl border-l-2 border-black pl-3 text-sm">These answers personalize recommendations; they do not independently grant tool access, change privacy controls, or enable unavailable capabilities.</p>
        <div className="flex flex-wrap items-center gap-3" aria-live="polite">
          <strong className="text-lg tabular-nums">{score.completionScore}%</strong>
          <span className="text-sm">required context complete · {score.requiredCount - score.missingFields.length} of {score.requiredCount} required answers</span>
          <div className="h-2 min-w-28 flex-1 overflow-hidden rounded-full border border-black" role="progressbar" aria-label="Required context completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={score.completionScore}>
            <div className="h-full bg-[var(--pair-a)]" style={{ width: `${score.completionScore}%` }} />
          </div>
        </div>
      </header>
      {channelId && legacyMigrationAvailable ? (
        <section className="space-y-3 border-2 border-black p-3 sm:p-4" aria-label="Unassigned legacy Creator Brain profile">
          <h3 className="text-base font-black uppercase">Saved profile needs channel confirmation</h3>
          <p className="text-sm">An older Creator Brain profile exists ({legacySourceLabel}) without verified channel ownership. A matching display name is not enough to assign it automatically. The original profile will be retained.</p>
          {legacyMigrationReview ? (
            <div className="space-y-2" role="group" aria-label="Confirm legacy profile assignment">
              <p className="text-sm">Copy the saved profile to connected channel <strong>{channelId}</strong>? This will not delete or alter the original record.</p>
              <div className="flex flex-wrap gap-2">
                <StudioButton onClick={confirmLegacyProfileCopy}>Confirm copy to this channel</StudioButton>
                <StudioButton onClick={() => setLegacyMigrationReview(false)}>Cancel</StudioButton>
              </div>
            </div>
          ) : (
            <StudioButton onClick={() => setLegacyMigrationReview(true)}>Review saved profile assignment</StudioButton>
          )}
        </section>
      ) : null}
      {CATEGORIES.map(([category, title]) => (
        <section key={category} className="min-w-0 space-y-3 border-2 border-black p-3 sm:p-4" aria-labelledby={`channel-context-${category}`}>
          <h3 id={`channel-context-${category}`} className="text-base font-black uppercase">{title}</h3>
          <div className="grid min-w-0 grid-cols-1 gap-3 lg:grid-cols-2">
            {CHANNEL_CONTEXT_QUESTIONS.filter((question) => question.category === category).map((question) => {
              const value = displayValue(readField(profile, question.contextField))
              const missing = question.required && score.missingFields.includes(question.contextField)
              const arrayField = ["subNiches", "competitors", "priorityRanking", "offers", "segments", "types", "bestFormats", "priorityThemes", "blockedThemes", "influences", "sources", "capabilities"].includes(question.contextField.split(".")[1])
              return (
                <label key={question.id} className="min-w-0 space-y-1">
                  {question.description ? <span className="block text-xs opacity-75">{question.description}</span> : null}
                  <span className="flex items-start gap-2 text-sm font-bold">
                    <span className="min-w-0 flex-1">{question.title}</span>
                    {question.required ? <span aria-label="Required" className="shrink-0 text-xs">REQUIRED</span> : <span className="shrink-0 text-xs opacity-60">OPTIONAL</span>}
                  </span>
                  {["identity.description", "goals.successDefinition", "audience.idealViewer", "audience.problem", "audience.transformation", "brand.voice", "content.recurringSeriesDescription", "content.biggestWeakness", "content.mostSuccessfulVideo", "intelligence.signupReason"].includes(question.contextField) ? (
                    <StudioTextArea
                      sizeVariant="standard"
                      rows={3}
                      value={value}
                      onChange={(event) => update(question, event.currentTarget.value)}
                      placeholder="Add a little detail so the Brain can give more relevant help"
                      aria-invalid={missing}
                      aria-describedby={missing ? `${question.id}-required` : undefined}
                    />
                  ) : (
                    <StudioTextInput
                      sizeVariant="standard"
                      value={value}
                      onChange={(event) => update(question, event.currentTarget.value)}
                      placeholder={arrayField ? "Separate items with commas" : question.contextField === "brand.creativity" ? "1–10" : "Add your answer"}
                      type={question.contextField === "brand.creativity" ? "number" : "text"}
                      min={question.contextField === "brand.creativity" ? 1 : undefined}
                      max={question.contextField === "brand.creativity" ? 10 : undefined}
                      aria-invalid={missing}
                      aria-describedby={missing ? `${question.id}-required` : undefined}
                    />
                  )}
                  {missing ? <span id={`${question.id}-required`} className="block text-xs font-bold">Add an answer to complete required context.</span> : null}
                </label>
              )
            })}
          </div>
        </section>
      ))}
      <footer className="flex flex-wrap items-center justify-between gap-3 border-2 border-black p-3">
        <p className="text-sm" role="status" aria-live="polite">
          {saveError || (saved ? "Saved locally as you type." : "Your answers have not been saved yet.")}
          <span className="block text-xs">{syncStatus}</span>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {conflictEnvelope?.profile ? (
            <>
              <StudioButton onClick={() => resolveProfileConflict("keep-local")}>Keep my edits</StudioButton>
              <StudioButton onClick={() => resolveProfileConflict("use-server")}>Use server version</StudioButton>
            </>
          ) : null}
          {channelId && !syncStatus.includes("Synced") && !syncStatus.includes("synced") ? (
            <StudioButton onClick={() => void retryProfileSync()}>Retry sync</StudioButton>
          ) : null}
          <StudioButton onClick={save}>Save channel context</StudioButton>
        </div>
      </footer>
    </section>
  )
}

export default ChannelContextSettingsSection
