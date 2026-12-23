import { MAXIMUM_EXEMPLARS, type StyleDescriptor, type StyleProfile } from "./StyleProfile"

export type StyleDnaFieldKey = "voice" | "pacing" | "structure" | "openingPattern" | "closingPattern" | "productionQuality"

export interface StyleDnaField {
 key: StyleDnaFieldKey
 label: string
 value: string
 filled: boolean
}

export interface StyleDnaView {
 profileId: string
 scopeLabel: string
 sourceLabel: string
 confidence: StyleProfile["confidence"]
 fields: StyleDnaField[]
 vocabulary: StyleDescriptor["vocabulary"]
 /** Plain-language facts measured from the examples; not opinions. */
 measuredTraits: string[]
 exemplarCount: number
 exemplarCap: number
 completenessPercent: number
 contradictions: string[]
 notes: string[]
}

const FIELD_LABELS: Array<[StyleDnaFieldKey, string]> = [
 ["voice", "Voice"],
 ["pacing", "Pacing"],
 ["structure", "Structure"],
 ["openingPattern", "How videos open"],
 ["closingPattern", "How videos close"],
 ["productionQuality", "Production bar"],
]

const SOURCE_LABELS: Record<StyleProfile["source"], string> = {
 creator_authored: "Written by you",
 extracted_from_published: "Proposed from your published work",
 hybrid: "Proposed, then edited by you",
}

const scopeLabel = (profile: StyleProfile): string =>
 profile.scope === "channel" ? "Whole channel" : profile.scope === "series" ? "Series" : `Format: ${profile.assetType ?? "unspecified"}`

const measuredTraits = (profile: StyleProfile): string[] => {
 const f = profile.features
 const traits: string[] = []
 if (f.meanSentenceLength > 0) traits.push(`Sentences average ${Math.round(f.meanSentenceLength)} words`)
 if (f.emojiDensity > 0.5) traits.push("Uses emoji")
 if (f.exclamationRate > 0.25) traits.push("Uses exclamation marks")
 if (f.secondPersonRate > 2) traits.push("Addresses the viewer directly")
 if (f.contractionRate > 2) traits.push("Conversational register")
 if (f.allCapsRate > 1) traits.push("Capitalizes for emphasis")
 return traits
}

/**
 * Read-only view of a style profile for the Style DNA page. Edits still go
 * through updateStyleDescriptor and setStyleExemplars; this stores nothing.
 */
export const buildStyleDnaView = (profile: StyleProfile): StyleDnaView => {
 const fields = FIELD_LABELS.map(([key, label]) => ({ key, label, value: profile.descriptor[key], filled: profile.descriptor[key].trim().length > 0 }))
 const vocabularyFilled = profile.descriptor.vocabulary.prefer.length + profile.descriptor.vocabulary.avoid.length > 0
 const filledCount = fields.filter((field) => field.filled).length + (vocabularyFilled ? 1 : 0)
 const total = fields.length + 1
 const exemplarCount = profile.exemplars.length

 const notes: string[] = []
 if (!fields[0].filled) notes.push("Voice summary is empty; the Brain has measurements but no stated voice.")
 if (profile.source === "extracted_from_published") notes.push("Proposed from published work; not yet confirmed by you.")
 if (exemplarCount === 0) notes.push("No examples; style fidelity is not scored.")
 else if (exemplarCount < 2) notes.push("Fewer than 2 examples; style scoring is weak.")
 if (profile.contradictions.length) notes.push("New evidence disagrees with part of this profile.")

 return {
  profileId: profile.id,
  scopeLabel: scopeLabel(profile),
  sourceLabel: SOURCE_LABELS[profile.source],
  confidence: profile.confidence,
  fields,
  vocabulary: { prefer: [...profile.descriptor.vocabulary.prefer], avoid: [...profile.descriptor.vocabulary.avoid] },
  measuredTraits: measuredTraits(profile),
  exemplarCount,
  exemplarCap: MAXIMUM_EXEMPLARS,
  completenessPercent: Math.round((filledCount / total) * 100),
  contradictions: [...profile.contradictions],
  notes,
 }
}
