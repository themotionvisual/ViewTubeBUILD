import { geminiProviderFailureNoticeFor } from "../services/geminiProviderErrors"

export const resolveBrainSendCatch = (input: {
  generationSucceeded: boolean
  error: unknown
}): { persistFallback: boolean; providerFailureNotice?: string } => {
  if (input.generationSucceeded) {
    return { persistFallback: false }
  }
  const providerFailureNotice = geminiProviderFailureNoticeFor(input.error)
  return providerFailureNotice
    ? { persistFallback: true, providerFailureNotice }
    : { persistFallback: true }
}
