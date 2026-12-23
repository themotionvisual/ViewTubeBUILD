import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import type { BrainTrace } from "../../services/brain/BrainTrace"
import { BrainEvidenceExplorer } from "./BrainEvidenceExplorer"

const record = {
 id: "ev:analytics:views:channel-a:28d",
 owner: "analytics-canon" as const,
 sourceRef: "vt-sync:top-videos",
 sourceSnapshotId: "snapshot-2026-12-20",
 channelId: "channel-a",
 datasetId: "top_videos",
 metric: "views",
 value: 4200,
 unit: "count" as const,
 aggregation: "sum" as const,
 window: { kind: "28d", start: "2026-11-22", end: "2026-12-20" },
 observedAt: "2026-12-20T12:00:00.000Z",
 updatedAt: "2026-12-20T12:05:00.000Z",
 freshness: "fresh" as const,
 epistemicState: "OBSERVED" as const,
 confidence: 1,
 provenance: { evidenceIds: ["dataset:top_videos:snapshot-2026-12-20"], sourceRoute: "/analytics", sourceVersion: "v1" },
 missingness: [],
 limitations: ["Top-video dataset only"],
}

const trace = (overrides: Partial<BrainTrace> = {}): BrainTrace => ({
 id: "trace-channel-a-1",
 channelId: "channel-a",
 kind: "question",
 createdAt: "2026-12-20T12:10:00.000Z",
 status: "complete",
 intent: "Review recent video performance",
 capabilitiesInvoked: ["analytics"],
 evidence: {
  requested: ["analytics-canon"],
  returned: [record.id],
  missing: ["comments"],
  records: [record],
 },
 context: { tokensEstimated: 1200, sectionsIncluded: ["analytics_evidence_records"], sectionsDropped: [] },
 claims: { fabricated: [], unverifiedDerived: [] },
 promptVersions: {},
 grades: {},
 repairAttempts: 0,
 ...overrides,
})

describe("BrainEvidenceExplorer", () => {
 it("shows the exact trace evidence and its provenance", () => {
  const html = renderToStaticMarkup(<BrainEvidenceExplorer activeChannelId="channel-a" traces={[trace()]} />)
  expect(html).toContain("BRAIN EVIDENCE EXPLORER")
  expect(html).toContain("Review recent video performance")
  expect(html).toContain(record.id)
  expect(html).toContain("snapshot-2026-12-20")
  expect(html).toContain("vt-sync:top-videos")
  expect(html).toContain("4200")
  expect(html).toContain("OBSERVED")
  expect(html).toContain("CANONICAL EVIDENCE ASSESSMENT")
  expect(html).toContain("THIN")
  expect(html).toContain("Top-video dataset only")
  expect(html).toContain("comments")
 })

 it("fails closed when no active channel is selected", () => {
  const html = renderToStaticMarkup(<BrainEvidenceExplorer activeChannelId={null} traces={[trace()]} />)
  expect(html).toContain("Select an active Brain channel")
  expect(html).not.toContain(record.id)
 })

 it("does not expose traces or records from another channel", () => {
  const foreign = trace({ id: "trace-channel-b", channelId: "channel-b" })
  const html = renderToStaticMarkup(<BrainEvidenceExplorer activeChannelId="channel-a" traces={[foreign]} />)
  expect(html).not.toContain("trace-channel-b")
  expect(html).not.toContain(record.id)
  expect(html).toContain("No trace evidence is available")
 })

 it("does not label an absent typed receipt complete or assess it as complete", () => {
  const noRecords = trace({ evidence: { requested: ["analytics-canon"], returned: [], missing: ["analytics-canon"] } })
  const html = renderToStaticMarkup(<BrainEvidenceExplorer activeChannelId="channel-a" traces={[noRecords]} />)
  expect(html).toContain("NOT ASSESSED")
  expect(html).toContain("COMPLETE · NO EVIDENCE RECEIPT")
  expect(html).toContain("No typed evidence receipt was captured")
 })

 it("keeps foreign-channel records visible but excludes them from the active-channel assessment", () => {
  const foreignRecord = { ...record, id: "ev-foreign", channelId: "channel-b" }
  const html = renderToStaticMarkup(<BrainEvidenceExplorer activeChannelId="channel-a" traces={[trace({ evidence: { requested: ["analytics-canon"], returned: [foreignRecord.id], missing: [], records: [foreignRecord] } })]} />)
  expect(html).toContain("ev-foreign")
  expect(html).toContain("SCOPE MISMATCH")
  expect(html).toContain("FOREIGN / EXCLUDED")
 })

 it("distinguishes a trace with no captured records from a source with zero records", () => {
  const noRecords = trace({ evidence: { requested: ["analytics-canon"], returned: [], missing: ["analytics-canon"] } })
  const html = renderToStaticMarkup(<BrainEvidenceExplorer activeChannelId="channel-a" traces={[noRecords]} />)
  expect(html).toContain("No typed evidence records were captured in this trace")
  expect(html).toContain("does not mean the source was read successfully and returned zero records")
 })
})
