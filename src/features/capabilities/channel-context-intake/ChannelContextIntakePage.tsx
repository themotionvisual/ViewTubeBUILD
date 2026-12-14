/**
 * Channel Context Intake is consolidated into the canonical Brain onboarding
 * and Channel Context Settings surfaces. This registered legacy route remains
 * as a compatibility landing page and deliberately does not call its retired
 * scaffold API.
 */
import React from "react"
import { CapabilityPageShell } from "../shared/CapabilityPageShell"
import { CAPABILITY_BY_SLUG } from "../../capabilities/registry"

const capability = CAPABILITY_BY_SLUG["channel-context-intake"]

export default function ChannelContextIntakePage() {
  return (
    <CapabilityPageShell capability={capability}>
      <section className="flex flex-col gap-3" aria-labelledby="channel-context-intake-title">
        <h2 id="channel-context-intake-title" className="text-base font-semibold">
          Channel Context Settings
        </h2>
        <p className="text-sm">
          Creator and channel context is managed in the canonical AI Brain onboarding
          and Channel Context Settings. This legacy capability no longer loads a
          separate intake API or maintains a parallel profile.
        </p>
        <p className="text-xs opacity-70">
          Open AI Brain onboarding to complete the opening questions, or use
          Settings → Channel Context to review and update the full creator profile.
        </p>
      </section>
    </CapabilityPageShell>
  )
}
