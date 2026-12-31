import { canBrainUseCapability, type BrainUserControls } from "./BrainUserControls"
import { collectProducerEvidence, type EvidenceProducerInputs } from "./EvidenceProducerRegistry"
import { formatEvidenceRecordForPrompt, type EvidenceRecord } from "./EvidenceRecord"

/**
 * Producer inputs the broker may receive. analytics-canon and creator-confirmed are excluded
 * on purpose: they already reach the prompt through their own graded sections, and merging
 * them here would break the fingerprint parity between CHANNEL EVIDENCE and its grade.
 */
export type BrainProducerEvidenceInputs = Omit<EvidenceProducerInputs, "analyticsBundle" | "creatorContext">

export const PRODUCER_EVIDENCE_HEADING = "PRODUCER EVIDENCE (RECORDED STATE; NOT AUDIENCE PERFORMANCE)"
export const MAX_PRODUCER_EVIDENCE_CHARACTERS = 3000

const PRODUCER_EVIDENCE_POLICY =
 "Producer evidence policy: these records describe recorded plans, imported YouTube channel/video/playlist metadata, workflow outcomes, publish transactions, metadata changes and Vault assets. Imported public counters are Data API snapshots, not a substitute for YouTube Analytics API metrics. MISSING means unknown, not zero. Browser-local records are not server-verified."

export interface ProducerEvidenceSection {
 text: string
 records: EvidenceRecord[]
 omittedSections: string[]
}

const EMPTY: ProducerEvidenceSection = { text: "", records: [], omittedSections: [] }

/**
 * Gate, collect and render producer evidence for one prompt. Fails closed: no channel scope,
 * no records. Each owner is gated by its Brain control, so a disabled control removes that
 * owner's records before they are collected. Nothing is stored or cached here.
 */
export const resolveProducerEvidenceSection = (input: {
 controls: BrainUserControls
 channelId?: string | null
 projectId?: string | null
 userText?: string
 inputs?: BrainProducerEvidenceInputs | null
 maximumCharacters?: number
}): ProducerEvidenceSection => {
 const inputs = input.inputs
 if (!inputs) return EMPTY
 const channelId = String(input.channelId || "").trim()
 if (!channelId) return { ...EMPTY, omittedSections: ["producer_evidence_unscoped"] }

 const controls = input.controls
 const allowed = {
  project: canBrainUseCapability(controls, "projects"),
  outcomes: controls.enabled && controls.personalization,
  publishing: canBrainUseCapability(controls, "publisher"),
  vault: canBrainUseCapability(controls, "vault"),
  "youtube-read": canBrainUseCapability(controls, "analytics"),
 }
 const omitted = new Set<string>()
 const gate = <T,>(owner: keyof typeof allowed, value: T | null | undefined): T | null => {
  if (value === null || value === undefined) return null
  if (allowed[owner]) return value
  omitted.add(`producer_evidence_${owner}_disabled`)
  return null
 }

 const collected = collectProducerEvidence({
  project: gate("project", inputs.project),
  outcomes: gate("outcomes", inputs.outcomes),
  publishing: gate("publishing", inputs.publishing),
  metadataChanges: gate("publishing", inputs.metadataChanges),
  vault: gate("vault", inputs.vault),
  youtubeRead: gate("youtube-read", inputs.youtubeRead),
 }, { channelId, projectId: String(input.projectId || "").trim() || null })

 const records = collected.filter((record) => record.channelId === channelId)
 if (records.length !== collected.length) omitted.add("producer_evidence_channel_mismatch")
 const queryTerms = new Set(String(input.userText || "").toLocaleLowerCase().replace(/[^a-z0-9]+/g, " ").split(/\s+/).filter((term) => term.length > 2))
 const rankedRecords = records.map((record, index) => {
  const field = String(record.metric || "").toLocaleLowerCase()
  const value = String(record.value ?? "").toLocaleLowerCase()
  const score = [...queryTerms].reduce((total, term) => total + (field.includes(term) ? 3 : 0) + (value.includes(term) ? 1 : 0), 0)
  return { record, index, score }
 }).sort((left, right) => right.score - left.score || left.index - right.index)

 const maximumCharacters = input.maximumCharacters ?? MAX_PRODUCER_EVIDENCE_CHARACTERS
 const selected: string[] = []
 const rendered: EvidenceRecord[] = []
 let characters = 0
 for (const { record } of rankedRecords) {
  const line = formatEvidenceRecordForPrompt(record)
  const nextCharacters = characters + (selected.length ? 1 : 0) + line.length
  // Skip oversized records rather than clipping a provenance line in half.
  if (nextCharacters > maximumCharacters) continue
  selected.push(line)
  rendered.push(record)
  characters = nextCharacters
 }
 if (records.length > 0 && selected.length === 0) omitted.add("producer_evidence_does_not_fit")

 return {
  text: selected.length ? [...selected, PRODUCER_EVIDENCE_POLICY].join("\n") : "",
  records: rendered,
  omittedSections: Array.from(omitted),
 }
}
