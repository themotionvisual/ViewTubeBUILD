import { useMemo } from "react"
import { useAccountStatus } from "../services/auth-canon/useAccountStatus"
import {
  readBetaModeConfig,
  resolveBetaAccess,
  type BetaAccessDecision,
  type BetaModeConfig,
} from "./betaMode"

export interface BetaSession {
  config: BetaModeConfig
  decision: BetaAccessDecision
  betaActive: boolean
}

/**
 * The beta identity. A YouTube channel id is the only stable, server-verified
 * subject the browser already holds; an email typed into a form is not proof of
 * anything, so it is deliberately not used as the allowlist key.
 */
export const betaSubjectFromAccount = (
  account: { channelId?: string | null } | null | undefined,
): string | null => {
  const channelId = String(account?.channelId ?? "").trim()
  return channelId.length > 0 ? channelId : null
}

export const useBetaMode = (): BetaSession => {
  const account = useAccountStatus()
  const subject = betaSubjectFromAccount(account)
  return useMemo(() => {
    const config = readBetaModeConfig()
    const decision = resolveBetaAccess(config, subject)
    return { config, decision, betaActive: decision.active }
  }, [subject])
}
