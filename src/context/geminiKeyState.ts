/**
 * Gemini API key status for the Settings AI panel (task 20).
 *
 * Pure state logic, not wired to GeminiKeyContext yet. It maps the outcomes the
 * context already produces to seven named states so the UI can show more than a
 * single error string. Behavior matches the context today:
 *   - a rejected key is not saved, so any previously stored key stays;
 *   - any other validation failure saves the key and reports it as degraded;
 *   - a result that arrives when no check is running is ignored.
 */

export type GeminiKeyState = "empty" | "saved" | "validating" | "verified" | "degraded" | "invalid" | "revoked"

export type GeminiKeyFailureClass =
  | "credential_rejected"
  | "permission_denied"
  | "rate_limited"
  | "provider_unavailable"
  | "unknown"

export interface GeminiKeyStatus {
  state: GeminiKeyState
  hasStoredKey: boolean
}

export type GeminiKeyEvent =
  | { type: "key_submitted" }
  | { type: "validation_passed" }
  | { type: "validation_failed"; failureClass: GeminiKeyFailureClass }
  | { type: "provider_revoked" }
  | { type: "key_cleared" }

export type GeminiKeyAction = "add" | "test" | "rotate" | "disconnect"
export type GeminiKeyTone = "neutral" | "info" | "success" | "warning" | "danger"

export interface GeminiKeyView {
  state: GeminiKeyState
  label: string
  tone: GeminiKeyTone
  message: string
  actions: GeminiKeyAction[]
}

export const GEMINI_KEY_STATES: readonly GeminiKeyState[] = [
  "empty", "saved", "validating", "verified", "degraded", "invalid", "revoked",
]

export const initialGeminiKeyStatus = (hasStoredKey: boolean): GeminiKeyStatus => ({
  state: hasStoredKey ? "saved" : "empty",
  hasStoredKey,
})

export const nextGeminiKeyStatus = (status: GeminiKeyStatus, event: GeminiKeyEvent): GeminiKeyStatus => {
  switch (event.type) {
    case "key_submitted":
      return status.state === "validating" ? status : { state: "validating", hasStoredKey: status.hasStoredKey }
    case "validation_passed":
      return status.state === "validating" ? { state: "verified", hasStoredKey: true } : status
    case "validation_failed":
      if (status.state !== "validating") return status
      return event.failureClass === "credential_rejected"
        ? { state: "invalid", hasStoredKey: status.hasStoredKey }
        : { state: "degraded", hasStoredKey: true }
    case "provider_revoked":
      return status.hasStoredKey && status.state !== "validating" ? { state: "revoked", hasStoredKey: true } : status
    case "key_cleared":
      return { state: "empty", hasStoredKey: false }
    default:
      return status
  }
}

const VIEWS: Record<GeminiKeyState, Omit<GeminiKeyView, "state" | "actions">> = {
  empty: { label: "Not connected", tone: "neutral", message: "Add a Gemini API key to use your own key, or use ViewTube credits." },
  saved: { label: "Saved", tone: "info", message: "A key is saved in this browser. Test it to confirm Google accepts it." },
  validating: { label: "Checking", tone: "info", message: "Checking the key with Google." },
  verified: { label: "Verified", tone: "success", message: "Google accepted this key." },
  degraded: { label: "Saved, not confirmed", tone: "warning", message: "The key is saved, but Google could not confirm it right now. Test it again later." },
  invalid: { label: "Rejected", tone: "danger", message: "Google rejected this key. Check it and try again." },
  revoked: { label: "No longer works", tone: "danger", message: "Google stopped accepting this key. Replace it or disconnect it." },
}

export const describeGeminiKeyStatus = (status: GeminiKeyStatus): GeminiKeyView => {
  const base = VIEWS[status.state]
  const actions: GeminiKeyAction[] = []
  if (status.state !== "validating") {
    if (status.hasStoredKey) actions.push("test", "rotate", "disconnect")
    else actions.push("add")
  }
  return { state: status.state, label: base.label, tone: base.tone, message: base.message, actions }
}
