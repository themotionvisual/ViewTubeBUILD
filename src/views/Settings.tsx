import React, { useEffect, useMemo, useRef, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { useBrain } from "../context/useBrain"
import { useGeminiKey } from "../context/GeminiKeyContext"
import { useUnifiedAccount } from "../context/UnifiedAccountContext"
import {
  createBillingPortalSession,
  createCheckoutSession,
  fetchEntitlementFromServer,
  getCurrentEntitlement,
  isOwnerEmail,
  setCustomReferralCodeOnce,
  syncReferralCodeToChannelHandle,
} from "../services/billingEntitlement"
import { loadAiBrainContext } from "../services/aiBrainContext"
import { downloadExportBundle } from "../services/dataExport"
import { googleService } from "../services/googleService"
import { GEMINI_KEY_UPDATED_EVENT, getVaultSnapshot } from "../services/keyVault"
import {
  clearAnalyticsStateForFreshSync,
  clearCachedDataSoft,
  factoryResetAll,
} from "../services/localDataReset"
import {
  getStoredIngestMode,
  setStoredIngestMode,
  type IngestMode,
} from "../services/productArchitecture"
import { fetchPublicChannelSnapshot, persistPublicHandleForIngestion, resolvePublicChannel } from "../services/publicHandleMode"
import type { SubscriptionPlanId } from "../services/subscriptionPlans"
import { SettingsHelpSection } from "./settings/SettingsHelpSection"
import { ChannelContextSettingsSection } from "./settings/ChannelContextSettingsSection"
import { SettingsConfirmationDialog, type SettingsConfirmationKind } from "./settings/SettingsConfirmationDialog"
import { SettingsWorkspace } from "./settings/SettingsWorkspace"
import { DashboardWidgetsSettingsSection } from "./settings/DashboardWidgetsSettingsSection"
import { UnifiedAccountSettingsSection } from "./settings/UnifiedAccountSettingsSection"
import {
  resolveSettingsPanel,
  resolveSettingsReadiness,
  type SettingsPanel,
} from "./settings/settingsControlDeck"

const isTopupStripeConfigError = (message: string): boolean => {
  const lower = String(message || "").toLowerCase()
  return lower.includes("missing stripe price env for top-up") || lower.includes("missing stripe price env for topup") || lower.includes("no such price")
}

const Settings: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const account = useUnifiedAccount()
  const { validateAndSaveKey, readValidationError } = useGeminiKey()
  const { authState, channelConnection, channelIdentity, connectChannel, disconnectChannel } = useBrain()
  const isAuth = account.snapshot.authentication.status === "authenticated" || authState.isAuthenticated

  const [geminiKey, setGeminiKey] = useState("")
  const [showKey, setShowKey] = useState(false)
  const [settingsSaveStatus, setSettingsSaveStatus] = useState<string | null>(null)
  const [handleInput, setHandleInput] = useState("")
  const [handleStatus, setHandleStatus] = useState<string | null>(null)
  const [ingestMode, setIngestMode] = useState<IngestMode>(() => getStoredIngestMode())
  const [exportStatus, setExportStatus] = useState<string | null>(null)
  const [dataResetStatus, setDataResetStatus] = useState<string | null>(null)
  const [loadingPlan, setLoadingPlan] = useState<SubscriptionPlanId | null>(null)
  const [billingStatus, setBillingStatus] = useState<string | null>(null)
  const [currentEmail, setCurrentEmail] = useState("")
  const [hasByokPermission, setHasByokPermission] = useState(false)
  const [customReferralCode, setCustomReferralCode] = useState("")
  const [notifyBilling, setNotifyBilling] = useState(() => localStorage.getItem("vt.settings.billing-alerts") !== "off")
  const [confirmation, setConfirmation] = useState<SettingsConfirmationKind | null>(null)
  const [confirmationText, setConfirmationText] = useState("")
  const confirmationTriggerRef = useRef<HTMLElement | null>(null)

  const query = new URLSearchParams(location.search)
  const activePanel = resolveSettingsPanel(query.get("panel"))
  const entitlement = getCurrentEntitlement()
  const canViewGeminiKey = hasByokPermission
  const showInternalOpsLink = isOwnerEmail(currentEmail)
  const profileName = account.snapshot.profile.displayName || authState.channelName || ""
  const profileHandle = account.snapshot.google.channelHandle || authState.channelHandle || ""
  const displayedChannelHandle = handleInput
  const connected = account.snapshot.google.status === "connected" || channelConnection.isConnected
  const activeChannelId = account.snapshot.google.channelId || channelIdentity.channelId || null
  const brainContext = loadAiBrainContext(activeChannelId)
  const readiness = resolveSettingsReadiness(
    account.snapshot,
    connected,
    Boolean(brainContext.completedAt || brainContext.audienceNiche || brainContext.whatNext),
  )

  const meterTotal = useMemo(
    () => Math.max(1, Math.floor(entitlement.rolloverCap || entitlement.monthlyCreditGrant || entitlement.creditBalance || 1)),
    [entitlement.creditBalance, entitlement.monthlyCreditGrant, entitlement.rolloverCap],
  )
  const meterLeft = useMemo(() => Math.max(0, Math.floor(entitlement.creditBalance || 0)), [entitlement.creditBalance])
  const meterUsed = Math.max(0, meterTotal - meterLeft)
  const meterPct = entitlement.tier === "large" ? 100 : Math.max(0, Math.min(100, Math.round((meterLeft / meterTotal) * 100)))

  useEffect(() => {
    const syncGeminiKey = () => setGeminiKey(getVaultSnapshot().gemini || "")
    syncGeminiKey()
    window.addEventListener(GEMINI_KEY_UPDATED_EVENT, syncGeminiKey)
    window.addEventListener("storage", syncGeminiKey)
    return () => {
      window.removeEventListener(GEMINI_KEY_UPDATED_EVENT, syncGeminiKey)
      window.removeEventListener("storage", syncGeminiKey)
    }
  }, [])

  useEffect(() => {
    let active = true
    const configuredBase = import.meta.env.VITE_ACCOUNT_API_BASE as string | undefined
    const apiBase = (configuredBase || window.location.origin).replace(/\/$/, "")
    if (!isAuth) {
      setHasByokPermission(false)
      return () => { active = false }
    }
    fetch(`${apiBase}/api/account/ai-permissions`, {
      credentials: "include",
      headers: { Accept: "application/json" },
    })
      .then(async (response) => response.ok ? response.json() : null)
      .then((payload) => {
        if (active) setHasByokPermission(payload?.permissions?.byok === true)
      })
      .catch(() => { if (active) setHasByokPermission(false) })
    return () => { active = false }
  }, [isAuth, account.snapshot.profile.email])


  useEffect(() => {
    const snapshotEmail = account.snapshot.profile.email?.toLowerCase()
    if (snapshotEmail) setCurrentEmail(snapshotEmail)
  }, [account.snapshot.profile.email])

  useEffect(() => {
    if (!authState.channelHandle) return
    syncReferralCodeToChannelHandle(authState.channelHandle)
  }, [authState.channelHandle])

  useEffect(() => {
    if (!profileHandle) return
    setHandleInput((current) => current || `@${String(profileHandle).replace(/^@+/, "")}`)
  }, [profileHandle])

  useEffect(() => {
    const syncBilling = async () => {
      if (!isAuth) {
        setBillingStatus("Connect to sync billing entitlements.")
        return
      }
      try {
        if (!account.serverEnabled) {
          const userInfo = await googleService.getUserInfo()
          setCurrentEmail((userInfo.email || "").toLowerCase())
        }
        await fetchEntitlementFromServer()
        setBillingStatus("Entitlements synced with server.")
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        if (message.toLowerCase().includes("not authenticated")) {
          setBillingStatus("Connect to sync billing entitlements.")
          return
        }
        console.error("Billing sync failed", error)
        setBillingStatus("Failed to sync billing.")
      }
    }
    void syncBilling()
  }, [account.serverEnabled, isAuth])

  const changePanel = (panel: SettingsPanel) => {
    const next = new URLSearchParams(location.search)
    next.set("panel", panel)
    navigate(`${location.pathname}?${next.toString()}${location.hash}`, { replace: true })
    requestAnimationFrame(() => document.getElementById(`settings-panel-${panel}`)?.focus())
  }

  const handleAccountAction = async () => {
    if (account.serverEnabled) {
      if (account.intent !== "manage_account") await account.start(account.intent, `${location.pathname}${location.search}${location.hash}`)
      return
    }
    await clearAnalyticsStateForFreshSync()
    await connectChannel()
  }

  const handleDisconnectAccountChannel = async () => {
    if (account.serverEnabled) await account.disconnectGoogle()
    disconnectChannel()
  }

  const handleSaveGeminiKey = async () => {
    setSettingsSaveStatus("Validating Gemini API key...")
    const valid = await validateAndSaveKey(geminiKey)
    if (!valid) {
      setSettingsSaveStatus("Gemini key validation failed. Review the key and try again.")
      return
    }
    setGeminiKey("")
    setSettingsSaveStatus(
      readValidationError()
        || "Gemini API key validated and saved in this browser's key vault.",
    )
    window.dispatchEvent(new Event("yt_settings_updated"))
  }

  const handlePublicResolve = async () => {
    setHandleStatus("Resolving channel...")
    try {
      const snapshot = await fetchPublicChannelSnapshot(handleInput)
      const result = snapshot
        ? { resolvedChannelId: snapshot.channelId, resolvedHandle: snapshot.handle, channelTitle: snapshot.title, reason: null }
        : await resolvePublicChannel(handleInput)
      if (!result.resolvedChannelId) {
        const pendingHandle = persistPublicHandleForIngestion(handleInput)
        if (pendingHandle) {
          setIngestMode("public_handle")
          setStoredIngestMode("public_handle")
          setHandleStatus(
            `Saved ${pendingHandle} as the public ingestion source. Channel metadata could not be resolved yet: ${result.reason || "public resolver unavailable"}. No login is required; retry Resolve when the public-page resolver is available. No channel ID or analytics were fabricated.`,
          )
          return
        }
        setHandleStatus(result.reason || "Enter a valid YouTube handle or channel URL.")
        return
      }
      setIngestMode("public_handle")
      setStoredIngestMode("public_handle")
      localStorage.setItem("vt_public_channel_id", result.resolvedChannelId)
      if (result.resolvedHandle) localStorage.setItem("vt_public_channel_handle", result.resolvedHandle)
      localStorage.setItem("vt_public_channel_input", handleInput.trim())
      if (snapshot) localStorage.setItem("vt_public_channel_snapshot", JSON.stringify(snapshot))
      setHandleStatus(
        `Selected public channel: ${result.channelTitle || "Channel"} · ${snapshot?.topVideos.length || 0} recent public videos ingested. ${snapshot?.source === "public_page" ? "No login or YouTube Data API key used." : result.reason || "Public source only."}`,
      )
    } catch (error) {
      setHandleStatus(`Resolve failed: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  const handleExport = async () => {
    setExportStatus("Building export bundle...")
    try {
      const manifest = await downloadExportBundle(ingestMode, "lifetime")
      setExportStatus(`Export complete at ${manifest.generatedAt}.`)
    } catch (error) {
      setExportStatus(`Export failed: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  const handleChoosePlan = async (planId: SubscriptionPlanId) => {
    if (planId === "basic") {
      setBillingStatus("Downgrades are managed securely through the billing portal.")
      return
    }
    try {
      setLoadingPlan(planId)
      setBillingStatus("Creating secure checkout session...")
      const session = await createCheckoutSession({
        planId,
        successUrl: `${window.location.origin}/account?panel=billing`,
        cancelUrl: `${window.location.origin}/account?panel=billing`,
      })
      window.location.href = session.checkoutUrl
    } catch (error) {
      setBillingStatus(`Checkout failed: ${error instanceof Error ? error.message : String(error)}`)
    } finally {
      setLoadingPlan(null)
    }
  }

  const handleOpenBillingPortal = async () => {
    try {
      setBillingStatus("Opening secure billing portal...")
      const { portalUrl } = await createBillingPortalSession(`${window.location.origin}/account?panel=billing`)
      window.location.assign(portalUrl)
    } catch (error) {
      setBillingStatus(`Billing portal failed: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  const handleTopup = async (topupSku: string) => {
    try {
      setBillingStatus("Creating top-up checkout session...")
      const session = await createCheckoutSession({
        planId: "creator_plus",
        successUrl: `${window.location.origin}/account?panel=billing`,
        cancelUrl: `${window.location.origin}/account?panel=billing`,
        mode: "topup",
        topupSku,
      })
      window.location.href = session.checkoutUrl
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      setBillingStatus(isTopupStripeConfigError(message) ? "Top-up checkout is not configured yet." : `Top-up failed: ${message}`)
    }
  }


  const openConfirmation = (kind: SettingsConfirmationKind) => {
    confirmationTriggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setConfirmationText("")
    setConfirmation(kind)
  }

  const closeConfirmation = () => {
    setConfirmation(null)
    setConfirmationText("")
    requestAnimationFrame(() => confirmationTriggerRef.current?.focus())
  }

  const runConfirmedAction = async () => {
    const kind = confirmation
    if (!kind) return
    closeConfirmation()
    try {
      if (kind === "cache") {
        await clearCachedDataSoft()
        setDataResetStatus("Site data and cached analytics cleared.")
      } else if (kind === "factory") {
        await factoryResetAll()
        setDataResetStatus("Factory reset complete.")
      } else {
        await account.deleteAccount()
        await clearCachedDataSoft()
        navigate("/", { replace: true })
      }
    } catch (error) {
      setDataResetStatus(`Action failed: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  const confirmationRequiredText = confirmation === "delete" ? "DELETE" : confirmation === "factory" ? "RESET" : "CLEAR"
  const confirmationReady = confirmationText.trim().toUpperCase() === confirmationRequiredText

  return (
    <div className="animate-fade-in">
      <SettingsWorkspace
        activePanel={activePanel}
        readiness={readiness}
        onPanelChange={changePanel}
      >
      <UnifiedAccountSettingsSection
        activePanel={activePanel}
        billingStatus={billingStatus}
        canResolvePublicHandle={true}
        canViewGeminiKey={canViewGeminiKey}
        channelConnection={{ ...channelConnection, isConnected: connected, settingsLabel: account.label, state: account.pending ? "authorizing" : channelConnection.state }}
        currentEmail={currentEmail}
        currentHandleValue={displayedChannelHandle}
        customReferralCode={customReferralCode}
        dataResetStatus={dataResetStatus}
        entitlement={entitlement}
        exportStatus={exportStatus}
        geminiKey={geminiKey}
        ingestMode={ingestMode}
        loadingPlan={loadingPlan}
        meterLeft={meterLeft}
        meterPct={meterPct}
        meterTotal={meterTotal}
        meterUsed={meterUsed}
        notifyBilling={notifyBilling}
        onChoosePlan={handleChoosePlan}
        onConnectChannel={handleAccountAction}
        onCustomReferralCodeChange={setCustomReferralCode}
        onDeleteAccount={() => openConfirmation("delete")}
        onDisconnectChannel={() => void handleDisconnectAccountChannel()}
        onExport={() => void handleExport()}
        onHandleInputChange={setHandleInput}
        onIngestModeChange={(mode) => { setIngestMode(mode); setStoredIngestMode(mode) }}
        onOpenAiBrainIntake={() => navigate("/ai-brain?intake=1")}
        onOpenBillingPortal={() => void handleOpenBillingPortal()}
        onOpenTransparencyCenter={() => navigate("/data-transparency")}
        onPanelChange={changePanel}
        onPublicResolve={() => void handlePublicResolve()}
        onRunFactoryReset={() => openConfirmation("factory")}
        onRunSoftReset={() => openConfirmation("cache")}
        onSaveGeminiKey={handleSaveGeminiKey}
        onSetCustomReferralCode={() => {
          const result = setCustomReferralCodeOnce(customReferralCode)
          setBillingStatus(result.ok ? "Referral code set and locked." : result.reason || "Could not set referral code.")
        }}
        onToggleNotifyBilling={() => setNotifyBilling((current) => { const next = !current; localStorage.setItem("vt.settings.billing-alerts", next ? "on" : "off"); return next })}
        onToggleShowKey={() => setShowKey((current) => !current)}
        onTopup={(sku) => void handleTopup(sku)}
        onUpdateGeminiKey={setGeminiKey}
        profileName={profileName}
        readiness={readiness}
        resolveStatus={handleStatus}
        settingsSaveStatus={settingsSaveStatus}
        showInternalOpsLink={showInternalOpsLink}
        showKey={showKey}
      />

      {activePanel === "ai" ? <ChannelContextSettingsSection channelId={activeChannelId} legacySourceChannelIds={[profileHandle]} /> : null}
      {activePanel === "widgets" ? <DashboardWidgetsSettingsSection /> : null}
      {activePanel === "help" ? <SettingsHelpSection onNavigate={navigate} /> : null}
      </SettingsWorkspace>

      {confirmation ? (
        <SettingsConfirmationDialog
          kind={confirmation}
          requiredText={confirmationRequiredText}
          value={confirmationText}
          ready={confirmationReady}
          onChange={setConfirmationText}
          onClose={closeConfirmation}
          onConfirm={() => void runConfirmedAction()}
        />
      ) : null}
    </div>
  )
}

export default Settings
