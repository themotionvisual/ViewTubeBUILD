import type { SeoResult } from "../types"
import {
  addAssetVariant,
  createAssetVariantGroup,
  createVersionedAsset,
  listAssets,
} from "./assetEngine"
import { getContentBuild } from "./asset-engine/ContentBuildRepository"
import { getMetadataCandidateStyles, type MetadataMasterStyle } from "./metadataMaster"

export const PUBLISHER_METADATA_CANDIDATE_FIELDS = ["title", "description", "tags"] as const
export type PublisherMetadataCandidateField = (typeof PUBLISHER_METADATA_CANDIDATE_FIELDS)[number]

export type PublisherMetadataCandidateOperation = "generate" | "refine"

export type PublisherMetadataCandidateScores = {
  generalQuality: number
  youtubePerformancePotential: number
  combined: number
  estimate: true
  evidenceBasis: "heuristic-estimate"
}

export type PublisherMetadataCandidateProvenance = {
  sourceToolId: "video-publisher"
  operation: PublisherMetadataCandidateOperation
  operationId: string | null
  workflowId: string | null
  traceId: string | null
  provider: string | null
  model: string | null
  createdAt: string
}

export type PublisherMetadataCandidate = {
  id: string
  field: PublisherMetadataCandidateField
  value: string
  style: MetadataMasterStyle
  scores: PublisherMetadataCandidateScores
  sourceSetId: string | null
  projectId: string | null
  contentBuildId: string | null
  provenance: PublisherMetadataCandidateProvenance
  assetId: string | null
  versionId: string | null
  variantGroupId: string | null
}

export type PublisherMetadataWorkingInput = {
  field: PublisherMetadataCandidateField
  value: string
}

export const PUBLISHER_FIELD_CANDIDATE_GROUP_LABELS: Record<PublisherMetadataCandidateField, string> = {
  title: "Publisher title field candidates",
  description: "Publisher description field candidates",
  tags: "Publisher tags field candidates",
}

const uuid = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : "vt-candidate-" + Date.now() + "-" + Math.random().toString(36).slice(2)

const clampScore = (value: number) => Math.max(0, Math.min(100, Math.round(value)))

const uniqueTags = (value: string) =>
  [...new Set(value.split(",").map(tag => tag.trim().toLowerCase()).filter(Boolean))]

export const isPublisherMetadataCandidateField = (
  value: unknown,
): value is PublisherMetadataCandidateField =>
  value === "title" || value === "description" || value === "tags"

export const estimatePublisherMetadataCandidateScores = (
  field: PublisherMetadataCandidateField,
  value: string,
): PublisherMetadataCandidateScores => {
  const text = value.trim()
  let generalQuality = 40
  let youtubePerformancePotential = 40

  if (field === "title") {
    const length = text.length
    generalQuality = length >= 24 && length <= 70 ? 88 : length > 0 && length <= 100 ? 70 : length ? 48 : 0
    youtubePerformancePotential = /[0-9?]/.test(text) ? generalQuality + 6 : generalQuality - 4
  } else if (field === "description") {
    generalQuality = text.length >= 120 ? 86 : text.length >= 40 ? 68 : text.length ? 50 : 0
    youtubePerformancePotential = text.length >= 200 ? 80 : generalQuality - 6
  } else {
    const tags = uniqueTags(text)
    const rawCount = text.split(",").map(tag => tag.trim()).filter(Boolean).length
    generalQuality = tags.length >= 5 && tags.length <= 15 ? 84 : tags.length ? 66 : 0
    if (rawCount !== tags.length) generalQuality -= 12
    youtubePerformancePotential = tags.length >= 8 ? 78 : generalQuality - 4
  }

  const scores = {
    generalQuality: clampScore(generalQuality),
    youtubePerformancePotential: clampScore(youtubePerformancePotential),
    combined: 0,
    estimate: true as const,
    evidenceBasis: "heuristic-estimate" as const,
  }
  scores.combined = clampScore((scores.generalQuality + scores.youtubePerformancePotential) / 2)
  return scores
}

const uniqueValues = (values: Array<string | undefined | null>) => {
  const seen = new Set<string>()
  const next: string[] = []
  for (const value of values) {
    const trimmed = (value || "").trim()
    if (!trimmed || seen.has(trimmed)) continue
    seen.add(trimmed)
    next.push(trimmed)
  }
  return next
}

const valuesForField = (result: SeoResult, field: PublisherMetadataCandidateField) => {
  if (field === "title") return uniqueValues(result.titleSets.map(item => item.title))
  if (field === "description") {
    return uniqueValues([result.description, ...result.titleSets.map(item => item.description)])
  }
  return uniqueValues([result.tags, ...result.titleSets.map(item => item.tags)])
}

const createCandidatesFromValues = (input: {
  values: string[]
  field: PublisherMetadataCandidateField
  operation?: PublisherMetadataCandidateOperation
  sourceSetId?: string | null
  projectId?: string | null
  contentBuildId?: string | null
  operationId?: string | null
  workflowId?: string | null
  traceId?: string | null
  provider?: string | null
  model?: string | null
  preferredStyle?: MetadataMasterStyle
  now?: string
}): PublisherMetadataCandidate[] => {
  const styles = getMetadataCandidateStyles(input.preferredStyle || "channel-native")
  const createdAt = input.now || new Date().toISOString()
  return uniqueValues(input.values).map((value, index) => ({
    id: uuid(),
    field: input.field,
    value,
    style: styles[index % styles.length],
    scores: estimatePublisherMetadataCandidateScores(input.field, value),
    sourceSetId: input.sourceSetId || input.operationId || null,
    projectId: input.projectId || null,
    contentBuildId: input.contentBuildId || null,
    provenance: {
      sourceToolId: "video-publisher",
      operation: input.operation || "generate",
      operationId: input.operationId || null,
      workflowId: input.workflowId || null,
      traceId: input.traceId || null,
      provider: input.provider || "creator-asset-generator",
      model: input.model || null,
      createdAt,
    },
    assetId: null,
    versionId: null,
    variantGroupId: null,
  }))
}

export const createPublisherMetadataCandidatesFromValues = (input: {
  values: string[]
  field: PublisherMetadataCandidateField
  operation?: PublisherMetadataCandidateOperation
  sourceSetId?: string | null
  projectId?: string | null
  contentBuildId?: string | null
  operationId?: string | null
  workflowId?: string | null
  traceId?: string | null
  provider?: string | null
  model?: string | null
  preferredStyle?: MetadataMasterStyle
  now?: string
}): PublisherMetadataCandidate[] => createCandidatesFromValues(input)

export const createPublisherMetadataCandidatesFromSeoResult = (input: {
  result: SeoResult
  field: PublisherMetadataCandidateField
  operation?: PublisherMetadataCandidateOperation
  sourceSetId?: string | null
  projectId?: string | null
  contentBuildId?: string | null
  operationId?: string | null
  workflowId?: string | null
  traceId?: string | null
  provider?: string | null
  model?: string | null
  preferredStyle?: MetadataMasterStyle
  now?: string
}): PublisherMetadataCandidate[] => createCandidatesFromValues({
  ...input,
  values: valuesForField(input.result, input.field),
})

export const recordPublisherMetadataCandidates = (
  candidates: PublisherMetadataCandidate[],
): PublisherMetadataCandidate[] => {
  if (!candidates.length) return []
  const contentBuildId = candidates[0]?.contentBuildId
  if (!contentBuildId || !getContentBuild(contentBuildId)) return candidates

  const groups = new Map<PublisherMetadataCandidateField, ReturnType<typeof createAssetVariantGroup>>()
  return candidates.map((candidate, index) => {
    let group = groups.get(candidate.field)
    if (!group) {
      group = createAssetVariantGroup({
        contentBuildId,
        slot: candidate.field,
        label: PUBLISHER_FIELD_CANDIDATE_GROUP_LABELS[candidate.field],
        sourceToolId: "video-publisher",
        metadata: {
          candidateKind: "publisher-metadata-field",
          sourceSetId: candidate.sourceSetId,
          projectId: candidate.projectId,
        },
      })
      groups.set(candidate.field, group)
    }

    const created = createVersionedAsset({
      sourceToolId: "video-publisher",
      sourceKind: "studio-tool",
      payloadKind: "metadata",
      name: `${candidate.field} candidate ${index + 1}`,
      summary: candidate.value,
      kind: "document",
      payload: {
        field: candidate.field,
        value: candidate.value,
        style: candidate.style,
        scores: candidate.scores,
        sourceSetId: candidate.sourceSetId,
        projectId: candidate.projectId,
        contentBuildId: candidate.contentBuildId,
        provenance: candidate.provenance,
      },
      tags: [candidate.field, "candidate", "publishing", "content-build"],
      slot: candidate.field,
      label: `Candidate ${index + 1}`,
      context: {
        contentBuildId,
        projectId: candidate.projectId,
        stage: "metadata",
        operationId: candidate.provenance.operationId,
        workflowId: candidate.provenance.workflowId,
        traceId: candidate.provenance.traceId,
      },
    })

    addAssetVariant({
      contentBuildId,
      groupId: group.id,
      assetId: created.asset.id,
      versionId: created.version?.id || null,
      label: `Candidate ${index + 1}`,
      score: candidate.scores.combined,
      sourceToolId: "video-publisher",
      metadata: {
        candidateId: candidate.id,
        field: candidate.field,
        value: candidate.value,
        style: candidate.style,
        scores: candidate.scores,
        sourceSetId: candidate.sourceSetId,
        projectId: candidate.projectId,
        contentBuildId: candidate.contentBuildId,
        provenance: candidate.provenance,
      },
    })

    return {
      ...candidate,
      assetId: created.asset.id,
      versionId: created.version?.id || null,
      variantGroupId: group.id,
    }
  })
}

const candidateFromMember = (
  field: PublisherMetadataCandidateField,
  contentBuildId: string,
  groupId: string,
  member: {
    assetId: string
    versionId?: string | null
    metadata?: Record<string, unknown>
  },
  assets: Map<string, ReturnType<typeof listAssets>[number]>,
): PublisherMetadataCandidate | null => {
  const metadata = member.metadata || {}
  const assetPayload = assets.get(member.assetId)?.metadata?.payload
  const payload = (metadata.value ? metadata : assetPayload && typeof assetPayload === "object" ? assetPayload : metadata) as Record<string, unknown>
  const value = typeof payload.value === "string" ? payload.value : ""
  if (!value) return null
  const scores = payload.scores && typeof payload.scores === "object"
    ? payload.scores as PublisherMetadataCandidateScores
    : estimatePublisherMetadataCandidateScores(field, value)
  const provenance = payload.provenance && typeof payload.provenance === "object"
    ? payload.provenance as PublisherMetadataCandidateProvenance
    : {
        sourceToolId: "video-publisher" as const,
        operation: "generate" as const,
        operationId: null,
        workflowId: null,
        traceId: null,
        provider: null,
        model: null,
        createdAt: new Date().toISOString(),
      }
  return {
    id: typeof payload.candidateId === "string" ? payload.candidateId : member.assetId,
    field,
    value,
    style: (typeof payload.style === "string" ? payload.style : "channel-native") as MetadataMasterStyle,
    scores: { ...scores, estimate: true, evidenceBasis: "heuristic-estimate" },
    sourceSetId: typeof payload.sourceSetId === "string" ? payload.sourceSetId : null,
    projectId: typeof payload.projectId === "string" ? payload.projectId : null,
    contentBuildId,
    provenance,
    assetId: member.assetId,
    versionId: member.versionId || null,
    variantGroupId: groupId,
  }
}

export const listPublisherMetadataCandidates = (
  contentBuildId: string,
  field?: PublisherMetadataCandidateField,
): PublisherMetadataCandidate[] => {
  const build = getContentBuild(contentBuildId)
  if (!build) return []
  const assets = new Map(listAssets().map(asset => [asset.id, asset]))
  const fields = field ? [field] : [...PUBLISHER_METADATA_CANDIDATE_FIELDS]
  return fields.flatMap(currentField => {
    const group = (build.variantGroups || []).find(candidate =>
      candidate.slot === currentField
      && candidate.label === PUBLISHER_FIELD_CANDIDATE_GROUP_LABELS[currentField],
    )
    if (!group) return []
    return group.members
      .map(member => candidateFromMember(currentField, contentBuildId, group.id, member, assets))
      .filter((candidate): candidate is PublisherMetadataCandidate => Boolean(candidate))
  })
}

/** Apply copies a candidate into working input only. It does not save or publish. */
export const applyPublisherMetadataCandidateToWorkingInput = (
  candidate: PublisherMetadataCandidate,
): PublisherMetadataWorkingInput => ({
  field: candidate.field,
  value: candidate.value,
})

export type PublisherMetadataCompleteSet = {
  id: string
  sourceSetId: string
  rank: number
  title: string
  description: string
  tags: string
  style: MetadataMasterStyle
  scores: PublisherMetadataCandidateScores
  projectId: string | null
  contentBuildId: string | null
  provenance: PublisherMetadataCandidateProvenance
  titleCandidateId: string | null
  descriptionCandidateId: string | null
  tagsCandidateId: string | null
}

export type PublisherMetadataCompleteSetWorkingInputs = {
  title?: string
  description?: string
  tags?: string
}

const averageScore = (values: number[]) =>
  clampScore(values.reduce((sum, value) => sum + value, 0) / Math.max(values.length, 1))

export const estimatePublisherMetadataCompleteSetScores = (
  title: string,
  description: string,
  tags: string,
): PublisherMetadataCandidateScores => {
  const titleScores = estimatePublisherMetadataCandidateScores("title", title)
  const descriptionScores = estimatePublisherMetadataCandidateScores("description", description)
  const tagsScores = estimatePublisherMetadataCandidateScores("tags", tags)
  const generalQuality = averageScore([
    titleScores.generalQuality,
    descriptionScores.generalQuality,
    tagsScores.generalQuality,
  ])
  const youtubePerformancePotential = averageScore([
    titleScores.youtubePerformancePotential,
    descriptionScores.youtubePerformancePotential,
    tagsScores.youtubePerformancePotential,
  ])
  return {
    generalQuality,
    youtubePerformancePotential,
    combined: averageScore([generalQuality, youtubePerformancePotential]),
    estimate: true,
    evidenceBasis: "heuristic-estimate",
  }
}

export const rankPublisherMetadataCompleteSets = (
  sets: PublisherMetadataCompleteSet[],
): PublisherMetadataCompleteSet[] =>
  [...sets]
    .sort((left, right) => right.scores.combined - left.scores.combined || left.title.localeCompare(right.title))
    .map((set, index) => ({ ...set, rank: index + 1 }))

export const createPublisherMetadataCompleteSetsFromSeoResult = (input: {
  result: SeoResult
  sourceSetId?: string | null
  projectId?: string | null
  contentBuildId?: string | null
  operation?: PublisherMetadataCandidateOperation
  operationId?: string | null
  workflowId?: string | null
  traceId?: string | null
  provider?: string | null
  model?: string | null
  preferredStyle?: MetadataMasterStyle
  now?: string
  fieldCandidates?: PublisherMetadataCandidate[]
}): PublisherMetadataCompleteSet[] => {
  const sourceSetId = input.sourceSetId || input.operationId
  if (!sourceSetId) return []
  const styles = getMetadataCandidateStyles(input.preferredStyle || "channel-native")
  const createdAt = input.now || new Date().toISOString()
  const fieldCandidates = input.fieldCandidates || []
  const sets = input.result.titleSets.flatMap((titleSet, index) => {
    const title = (titleSet.title || "").trim()
    const description = (titleSet.description || input.result.description || "").trim()
    const tags = (titleSet.tags || input.result.tags || "").trim()
    if (!title || !description || !tags) return []
    const titleCandidate = fieldCandidates.find(candidate => candidate.field === "title" && candidate.value === title) || null
    const descriptionCandidate = fieldCandidates.find(candidate => candidate.field === "description" && candidate.value === description) || null
    const tagsCandidate = fieldCandidates.find(candidate => candidate.field === "tags" && candidate.value === tags) || null
    return [{
      id: `${sourceSetId}:${index}`,
      sourceSetId,
      rank: index + 1,
      title,
      description,
      tags,
      style: styles[index % styles.length],
      scores: estimatePublisherMetadataCompleteSetScores(title, description, tags),
      projectId: input.projectId || null,
      contentBuildId: input.contentBuildId || null,
      provenance: {
        sourceToolId: "video-publisher" as const,
        operation: input.operation || "generate",
        operationId: input.operationId || null,
        workflowId: input.workflowId || null,
        traceId: input.traceId || null,
        provider: input.provider || "creator-asset-generator",
        model: input.model || null,
        createdAt,
      },
      titleCandidateId: titleCandidate?.id || null,
      descriptionCandidateId: descriptionCandidate?.id || null,
      tagsCandidateId: tagsCandidate?.id || null,
    }]
  })
  return rankPublisherMetadataCompleteSets(sets)
}

export const connectedCompleteSetForCandidate = (
  candidate: PublisherMetadataCandidate,
  sets: PublisherMetadataCompleteSet[],
): PublisherMetadataCompleteSet | null => {
  if (!candidate.sourceSetId) return null
  return sets.find(set =>
    set.sourceSetId === candidate.sourceSetId
    && Boolean(set.title && set.description && set.tags)
    && (
      (candidate.field === "title" && set.title === candidate.value)
      || (candidate.field === "description" && set.description === candidate.value)
      || (candidate.field === "tags" && set.tags === candidate.value)
    ),
  ) || sets.find(set => set.sourceSetId === candidate.sourceSetId && Boolean(set.title && set.description && set.tags)) || null
}

/** Rebuild connected complete sets from persisted field candidates. Does not apply them. */
export const rebuildPublisherMetadataCompleteSets = (
  candidates: PublisherMetadataCandidate[],
): PublisherMetadataCompleteSet[] => {
  const grouped = new Map<string, PublisherMetadataCandidate[]>()
  for (const candidate of candidates) {
    if (!candidate.sourceSetId) continue
    const members = grouped.get(candidate.sourceSetId) || []
    members.push(candidate)
    grouped.set(candidate.sourceSetId, members)
  }
  const sets = [...grouped.entries()].flatMap(([sourceSetId, members]) => {
    const titles = members.filter(member => member.field === "title")
    const descriptions = members.filter(member => member.field === "description")
    const tags = members.filter(member => member.field === "tags")
    return titles.flatMap((title, index) => {
      const description = descriptions[index] || descriptions[0]
      const tagSet = tags[index] || tags[0]
      if (!title.value || !description?.value || !tagSet?.value) return []
      return [{
        id: `${sourceSetId}:${index}`,
        sourceSetId,
        rank: index + 1,
        title: title.value,
        description: description.value,
        tags: tagSet.value,
        style: title.style,
        scores: estimatePublisherMetadataCompleteSetScores(title.value, description.value, tagSet.value),
        projectId: title.projectId,
        contentBuildId: title.contentBuildId,
        provenance: title.provenance,
        titleCandidateId: title.id,
        descriptionCandidateId: description.id,
        tagsCandidateId: tagSet.id,
      }]
    })
  })
  return rankPublisherMetadataCompleteSets(sets)
}

/** Apply All / Select Fields copy chosen values into working inputs only. */
export const applyPublisherMetadataCompleteSetToWorkingInputs = (
  set: PublisherMetadataCompleteSet,
  fields: PublisherMetadataCandidateField[] = [...PUBLISHER_METADATA_CANDIDATE_FIELDS],
): PublisherMetadataCompleteSetWorkingInputs => {
  const next: PublisherMetadataCompleteSetWorkingInputs = {}
  if (fields.includes("title") && set.title) next.title = set.title
  if (fields.includes("description") && set.description) next.description = set.description
  if (fields.includes("tags") && set.tags) next.tags = set.tags
  return next
}
