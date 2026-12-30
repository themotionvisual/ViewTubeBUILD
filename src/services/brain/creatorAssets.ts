/**
 * Governed entry points for creator assets.
 *
 * This is what feature code calls. It hides the strategy/runner/evidence wiring so a widget
 * or controller does not have to know the generation architecture, and — more importantly —
 * so it cannot accidentally bypass it.
 *
 * Evidence assembly here is deliberately thin: it uses the channel context a caller already
 * holds. It is a placeholder for the Evidence Planner, which will resolve typed dataset
 * requests through `analytics-canon`. Passing through this seam now means that upgrade
 * changes one function rather than every call site.
 */

import {
 EMPTY_ASSET_EVIDENCE,
 generateAsset,
 type AssetEvidence,
 type AssetRecord,
 type AssetOperationType,
 type AssetRequestScope,
} from "./AssetGenerator"
import { geminiAssetModelRunner } from "./assetModelRunner"
import { pinnedCommentStrategy, type PinnedCommentDraft } from "./assetStrategies/commentReply"
import { videoPublisherSeoStrategy } from "./assetStrategies/videoPublisherSeo"
import {
 createPublisherMetadataFieldStrategy,
 type PublisherMetadataField,
 type PublisherMetadataFieldOutput,
} from "./assetStrategies/publisherMetadataField"
import { tagSuggestionsStrategy, type TagSuggestion } from "./assetStrategies/tagSuggestions"
import { educationalTimestampStrategy } from "./assetStrategies/educationalTimestamps"
import { findVideoPackageByProject } from "../video-package/VideoPackageRepository"
import { getContentBuild } from "../asset-engine/ContentBuildRepository"
import { assertContentBuildCapability } from "../asset-engine/ContentBuildCapabilities"
import type { SeoResult } from "../../types"
import {
 communityPostStrategy,
 communitySinglePostStrategy,
 type CommunityPostPlan,
 type CommunitySinglePost,
} from "./assetStrategies/communityPost"

export interface CreatorChannelContext {
 channelId: string
 channelName?: string
 recentVideoTitles?: string[]
 subscriberCount?: number
}

/**
 * Build evidence from the caller's channel context.
 *
 * `payload` is what numeric claims are checked against, so only facts that genuinely came
 * from the channel belong in it. Anything the caller could not supply is listed in
 * `missing`, which reaches the prompt so the model can name the gap instead of inventing
 * around it.
 */
export const buildChannelAssetEvidence = (
 context: CreatorChannelContext,
 requested: string[],
): AssetEvidence => {
 const titles = (context.recentVideoTitles || []).filter(Boolean).slice(0, 8)
 const payload: Record<string, unknown> = {
  channel: {
   ...(context.channelName ? { label: context.channelName } : {}),
   ...(typeof context.subscriberCount === "number" ? { subscribers: context.subscriberCount } : {}),
  },
  recentVideoTitles: titles,
 }

 const summary = [
  context.channelName ? `Channel: ${context.channelName}` : "",
  typeof context.subscriberCount === "number"
   ? `Subscribers: ${context.subscriberCount.toLocaleString()}`
   : "",
  titles.length ? `Recent videos:\n${titles.map((title) => `- ${title}`).join("\n")}` : "",
 ].filter(Boolean).join("\n")

 const provided = new Set<string>()
 if (context.channelName || typeof context.subscriberCount === "number") provided.add("channel_profile")
 if (titles.length) provided.add("top_videos")

 return {
  requested,
  refs: titles.length ? [`context:recent_videos:${titles.length}`] : [],
  missing: requested.filter((entry) => !provided.has(entry)),
  payload,
  summary,
 }
}

export interface CommunityPostDraftResult {
 /** The post copy, ready for the creator to review and edit. */
 body: string
 pollOptions?: string[]
 record: AssetRecord<CommunitySinglePost>
}

/**
 * Draft one community post under the full contract set.
 *
 * Replaces a bare `refineCommunityPost` call that returned an unchecked string. The creator
 * still receives the draft even when a gate fails — they are the review step for a post they
 * have not published — but the failure is now recorded on the asset and its trace instead of
 * being invisible.
 */
export const generateCommunityPostDraft = async (input: {
 context: CreatorChannelContext
 /** What the creator typed, or the existing draft when refining. */
 instruction: string
 postType?: string
 /** Format, linked video and poll context the caller already renders. */
 mediaContext?: string
 mediaAttachments?: string[]
 projectId?: string
}): Promise<CommunityPostDraftResult> => {
 const evidence = buildChannelAssetEvidence(
  input.context,
  communitySinglePostStrategy.evidenceClasses,
 )

 const result = await generateAsset<CommunitySinglePost>({
  request: {
   channelId: input.context.channelId,
   assetType: "community_post",
   instruction: input.instruction,
   ...(input.projectId ? { projectId: input.projectId } : {}),
   inputs: {
    postType: input.postType || "text",
    ...(input.mediaContext ? { mediaContext: input.mediaContext } : {}),
   },
  },
  strategy: communitySinglePostStrategy,
  evidence,
  runner: geminiAssetModelRunner,
  ...(input.mediaAttachments?.length
   ? { mediaAttachments: input.mediaAttachments }
   : {}),
 })

 if (result.record.status === "failed") {
  throw new Error("ViewTube could not generate this post. Try again.")
 }

 return {
  body: result.record.output?.body || "",
  ...(result.record.output?.pollOptions ? { pollOptions: result.record.output.pollOptions } : {}),
  record: result.record,
 }
}

/** Draft a multi-day community plan. */
export const generateCommunityPostPlan = async (input: {
 context: CreatorChannelContext
 instruction: string
 days?: number
 schedule?: string
 projectId?: string
}): Promise<AssetRecord<CommunityPostPlan>> => {
 const evidence = buildChannelAssetEvidence(
  input.context,
  communityPostStrategy.evidenceClasses,
 ) || EMPTY_ASSET_EVIDENCE

 const result = await generateAsset<CommunityPostPlan>({
  request: {
   channelId: input.context.channelId,
   assetType: "community_post",
   instruction: input.instruction,
   ...(input.projectId ? { projectId: input.projectId } : {}),
   inputs: {
    ...(input.days ? { days: input.days } : {}),
    ...(input.schedule ? { schedule: input.schedule } : {}),
   },
  },
  strategy: communityPostStrategy,
  evidence,
  runner: geminiAssetModelRunner,
 })

 return result.record
}


/**
 * Draft a pinned comment through the governed creator-asset pipeline.
 * The selected video and operation identity travel with the trace and prompt receipt;
 * the widget never talks to the Gemini SDK directly.
 */
export const generatePinnedCommentDraft = async (input: {
 context: CreatorChannelContext
 videoId: string
 videoTitle: string
 publishedAt?: string
 projectId?: string
}): Promise<{ body: string; record: AssetRecord<PinnedCommentDraft> }> => {
 const videoId = input.videoId.trim()
 const videoTitle = input.videoTitle.trim()
 if (!input.context.channelId.trim() || !videoId || !videoTitle) {
  throw new Error("A connected channel and selected video are required to draft a pinned comment.")
 }
 const operationId = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
  ? `pinned-comment:${crypto.randomUUID()}`
  : `pinned-comment:${Date.now()}:${Math.random().toString(36).slice(2)}`
 const evidence = buildChannelAssetEvidence({
  ...input.context,
  recentVideoTitles: [videoTitle, ...(input.context.recentVideoTitles || [])],
 }, pinnedCommentStrategy.evidenceClasses)
 const result = await generateAsset<PinnedCommentDraft>({
  request: {
   channelId: input.context.channelId,
   assetType: "comment_reply",
   operationId,
   workflowId: `workflow:pinned-comment:${input.context.channelId}:${videoId}`,
   instruction: "Draft one concise pinned top-level comment for the selected video.",
   ...(input.projectId ? { projectId: input.projectId } : {}),
   inputs: {
    videoId,
    videoTitle,
    publishedAt: input.publishedAt || "",
   },
  },
  strategy: pinnedCommentStrategy,
  evidence,
  runner: geminiAssetModelRunner,
 })
 if (result.record.status === "failed" || !result.record.output?.body?.trim()) {
  throw new Error("ViewTube could not generate a pinned comment. Try again.")
 }
 return { body: result.record.output.body.trim(), record: result.record }
}


/** A review-gated metadata record may be retained for diagnostics, but must never become a selectable candidate or handoff. */
export const assertMetadataGenerationSelectable = (record: Pick<AssetRecord<SeoResult>, "status" | "rubricFindings">): void => {
 if (record.status === "delivered" || record.status === "delivered_with_warnings") return
 const reasons = (record.rubricFindings || []).map(finding => finding.detail).filter(Boolean)
 const explanation = reasons.length ? ` Reasons: ${reasons.join("; ")}` : ""
 if (record.status === "needs_review") {
  throw new Error(`Metadata generation requires review and cannot be selected or handed off.${explanation}`)
 }
 throw new Error(`Metadata generation failed and cannot be selected or handed off.${explanation}`)
}

export const assertVideoPackageIdentityCurrent = (input: {
 projectId?: string
 contentBuildId?: string
 videoPackageId?: string | null
 videoPackageVersion?: number
 videoPackageContentBuildRevision?: number
 videoId?: string | null
}): void => {
 const hasPackageIdentity = Boolean(input.videoPackageId)
  || input.videoPackageVersion !== undefined
  || input.videoPackageContentBuildRevision !== undefined
 if (!hasPackageIdentity) return
 if (!input.projectId
  || !input.contentBuildId
  || !input.videoPackageId
  || input.videoPackageVersion === undefined
  || input.videoPackageContentBuildRevision === undefined
 ) {
  throw new Error("Metadata generation requires the complete Project, ContentBuild and Video Package identity/revisions.")
 }
 const build = getContentBuild(input.contentBuildId)
 const current = findVideoPackageByProject(input.projectId, input.contentBuildId)
 const currentVideoId = current?.videoId || current?.publishing.publishedVideoId || null
 if (!build
  || build.legacyProjectId !== input.projectId
  || build.revision !== input.videoPackageContentBuildRevision
  || !current
  || current.id !== input.videoPackageId
  || current.projectId !== input.projectId
  || current.contentBuildId !== input.contentBuildId
  || current.version !== input.videoPackageVersion
  || current.contentBuildRevision !== input.videoPackageContentBuildRevision
  || (input.videoId && currentVideoId !== input.videoId)
 ) {
  throw new Error("Metadata generation context is stale: the active Video Package identity or revision changed. Refresh the package and try again.")
 }
}

const assertMetadataGenerationRequestIdentityCurrent = (input: {
 channelId: string
 projectId?: string
 contentBuildId?: string
 contextRevision?: number
 videoPackageId?: string | null
 videoPackageVersion?: number
 videoPackageContentBuildRevision?: number
 videoId?: string | null
}): void => {
 if (input.contentBuildId || input.contextRevision !== undefined) {
  if (!input.contentBuildId || input.contextRevision === undefined) {
   throw new Error("Metadata generation is missing its canonical ContentBuild identity or revision.")
  }
  const build = getContentBuild(input.contentBuildId)
  if (!build) throw new Error("Metadata generation context is stale: the ContentBuild no longer exists.")
  if (build.channelId !== input.channelId) {
   throw new Error("Metadata generation context is stale: the channel identity is missing or changed.")
  }
  if ((input.projectId || build.legacyProjectId) && build.legacyProjectId !== input.projectId) {
   throw new Error("Metadata generation context is stale: the Project identity is missing or changed.")
  }
  if (build.revision !== input.contextRevision) {
   throw new Error(`Metadata generation context is stale: ContentBuild revision changed from ${input.contextRevision} to ${build.revision}.`)
  }
  assertContentBuildCapability(build, "generate")
 }
 assertVideoPackageIdentityCurrent(input)
}

/** Revalidate canonical identity immediately before candidate promotion or handoff. */
export const assertMetadataGenerationContextCurrent = (record: Pick<AssetRecord,
 | "channelId"
 | "projectId"
 | "contentBuildId"
 | "contextRevision"
 | "videoPackageId"
 | "videoPackageVersion"
 | "videoPackageContentBuildRevision"
 | "videoId"
>): void => {
 assertMetadataGenerationRequestIdentityCurrent({
  channelId: record.channelId,
  projectId: record.projectId,
  contentBuildId: record.contentBuildId,
  contextRevision: record.contextRevision,
  videoPackageId: record.videoPackageId,
  videoPackageVersion: record.videoPackageVersion,
  videoPackageContentBuildRevision: record.videoPackageContentBuildRevision,
  videoId: record.videoId,
 })
}

/** Generate the full Video Publisher SEO package through the shared asset governance path. */
export const generateVideoPublisherSeoPackage = async (input: {
 context: CreatorChannelContext
 instruction: string
 inputs: {
  concept: string
  niche: string
  audience?: string
  script: string
  videoLength: string
  channelHandle: string
  resourceLinks?: string
  stats?: string
  videoFormat: "Longform" | "Shorts"
  videoTitle?: string
 }
 projectId?: string
 contentBuildId?: string
 contextRevision?: number
 operationId?: string
 workflowId?: string
 scope?: AssetRequestScope
 operationType?: AssetOperationType
 targetField?: string | null
 videoPackageId?: string | null
 videoPackageVersion?: number
 videoPackageContentBuildRevision?: number
 videoId?: string | null
}): Promise<{ output: SeoResult; record: AssetRecord<SeoResult> }> => {
 if (!input.context.channelId.trim()) {
  throw new Error("Connect a YouTube channel before generating governed publishing metadata.")
 }
 assertMetadataGenerationRequestIdentityCurrent({
  channelId: input.context.channelId,
  ...input,
 })
 const evidence = buildChannelAssetEvidence({
  ...input.context,
  recentVideoTitles: input.inputs.videoTitle
   ? [input.inputs.videoTitle, ...(input.context.recentVideoTitles || [])]
   : input.context.recentVideoTitles,
 }, videoPublisherSeoStrategy.evidenceClasses)
 const result = await generateAsset<SeoResult>({
  request: {
   channelId: input.context.channelId,
   assetType: "title",
   ...(input.scope ? { scope: input.scope } : {}),
   ...(input.operationType ? { operationType: input.operationType } : {}),
   ...(input.targetField !== undefined ? { targetField: input.targetField } : {}),
   ...(input.videoPackageId ? { videoPackageId: input.videoPackageId } : {}),
   ...(input.videoPackageVersion !== undefined ? { videoPackageVersion: input.videoPackageVersion } : {}),
   ...(input.videoPackageContentBuildRevision !== undefined ? { videoPackageContentBuildRevision: input.videoPackageContentBuildRevision } : {}),
   ...(input.videoId ? { videoId: input.videoId } : {}),
   instruction: input.instruction,
   ...(input.projectId ? { projectId: input.projectId } : {}),
   ...(input.contentBuildId ? { contentBuildId: input.contentBuildId } : {}),
   ...(input.contextRevision !== undefined ? { contextRevision: input.contextRevision } : {}),
   ...(input.operationId ? { operationId: input.operationId } : {}),
   ...(input.workflowId ? { workflowId: input.workflowId } : {}),
   inputs: input.inputs,
  },
  strategy: videoPublisherSeoStrategy,
  evidence,
  runner: geminiAssetModelRunner,
 })
 // Enforce review eligibility before returning output to any consumer, so review
 // findings remain visible even when a concurrent context change also occurred.
 assertMetadataGenerationSelectable(result.record)
 assertMetadataGenerationRequestIdentityCurrent({
  channelId: input.context.channelId,
  ...input,
 })
 if (!result.record.output) {
  throw new Error("ViewTube could not produce a valid governed SEO package. Review the generation trace and try again.")
 }
 return {
  output: {
   ...result.record.output,
   id: result.record.id,
   timestamp: Date.parse(result.record.createdAt),
   concept: input.inputs.concept,
   niche: input.inputs.niche,
  },
  record: result.record,
 }
}


/** Generate candidates for exactly one Publisher metadata field through the shared governance path. */
export const generateVideoPublisherSeoField = async (input: {
 context: CreatorChannelContext
 field: PublisherMetadataField
 operationType: AssetOperationType
 currentValue?: string
 instruction?: string
 inputs: {
  concept: string
  niche: string
  audience?: string
  script: string
  videoLength: string
  channelHandle: string
  resourceLinks?: string
  stats?: string
  videoFormat: "Longform" | "Shorts"
  videoTitle?: string
 }
 projectId?: string
 contentBuildId?: string
 contextRevision?: number
 operationId?: string
 workflowId?: string
 videoPackageId?: string | null
 videoPackageVersion?: number
 videoPackageContentBuildRevision?: number
 videoId?: string | null
}): Promise<{ output: PublisherMetadataFieldOutput; record: AssetRecord<PublisherMetadataFieldOutput> }> => {
 if (!input.context.channelId.trim()) {
  throw new Error("Connect a YouTube channel before generating governed publishing metadata.")
 }
 assertMetadataGenerationRequestIdentityCurrent({
  channelId: input.context.channelId,
  ...input,
 })
 const strategy = createPublisherMetadataFieldStrategy(input.field)
 const evidence = buildChannelAssetEvidence(input.context, strategy.evidenceClasses)
 const result = await generateAsset<PublisherMetadataFieldOutput>({
  request: {
   channelId: input.context.channelId,
   assetType: input.field,
   scope: "field",
   operationType: input.operationType,
   targetField: input.field,
   ...(input.videoPackageId ? { videoPackageId: input.videoPackageId } : {}),
   ...(input.videoPackageVersion !== undefined ? { videoPackageVersion: input.videoPackageVersion } : {}),
   ...(input.videoPackageContentBuildRevision !== undefined ? { videoPackageContentBuildRevision: input.videoPackageContentBuildRevision } : {}),
   ...(input.videoId ? { videoId: input.videoId } : {}),
   instruction: input.instruction || `Generate only the ${input.field} field candidates.`,
   ...(input.projectId ? { projectId: input.projectId } : {}),
   ...(input.contentBuildId ? { contentBuildId: input.contentBuildId } : {}),
   ...(input.contextRevision !== undefined ? { contextRevision: input.contextRevision } : {}),
   ...(input.operationId ? { operationId: input.operationId } : {}),
   ...(input.workflowId ? { workflowId: input.workflowId } : {}),
   inputs: { ...input.inputs, currentValue: input.currentValue || "" },
  },
  strategy,
  evidence,
  runner: geminiAssetModelRunner,
 })
 assertMetadataGenerationSelectable(result.record)
 assertMetadataGenerationRequestIdentityCurrent({
  channelId: input.context.channelId,
  ...input,
 })
 if (!result.record.output) {
  throw new Error(`ViewTube could not produce valid ${input.field} candidates. Review the generation trace and try again.`)
 }
 return {
  output: result.record.output,
  record: result.record,
 }
}

/** Generate or assess tags through the shared specialist asset governance path. */
export const generateGovernedTagSuggestions = async (input: {
 context: CreatorChannelContext
 title: string
 description: string
 tags?: string[]
 mode?: "generate" | "analyze"
 projectId?: string
 operationId?: string
 workflowId?: string
}): Promise<{ suggestions: TagSuggestion[]; record: AssetRecord<TagSuggestion[]> }> => {
 if (!input.context.channelId.trim()) {
  throw new Error("A connected or explicitly identified channel is required for governed tag suggestions.")
 }
 const mode = input.mode || "generate"
 const evidence = buildChannelAssetEvidence(input.context, tagSuggestionsStrategy.evidenceClasses)
 const result = await generateAsset<TagSuggestion[]>({
  request: {
   channelId: input.context.channelId,
   assetType: "tags",
   scope: "field",
   ...(mode === "generate" ? { operationType: "generate" as const } : {}),
   targetField: "tags",
   instruction: mode === "analyze"
    ? "Assess the supplied YouTube tags against the supplied video metadata."
    : "Suggest relevant YouTube tags for the supplied video metadata.",
   ...(input.projectId ? { projectId: input.projectId } : {}),
   ...(input.operationId ? { operationId: input.operationId } : {}),
   ...(input.workflowId ? { workflowId: input.workflowId } : {}),
   inputs: { mode, title: input.title, description: input.description, tags: input.tags || [] },
  },
  strategy: tagSuggestionsStrategy,
  evidence,
  runner: geminiAssetModelRunner,
 })
 assertMetadataGenerationSelectable(result.record)
 if (!result.record.output?.length) {
  throw new Error("ViewTube could not produce verified tag suggestions. Review the generation trace and try again.")
 }
 return { suggestions: result.record.output, record: result.record }
}


/** Create educational timestamp questions as explicitly suggested planning markers. */
export const generateGovernedTimestampQuestions = async (input: {
 context: CreatorChannelContext
 title: string
 description: string
 tags?: string[]
 operationId?: string
 workflowId?: string
}): Promise<{ questions: string[]; record: AssetRecord<string[]> }> => {
 if (!input.context.channelId.trim()) {
  throw new Error("A connected or explicitly identified channel is required for timestamp suggestions.")
 }
 const result = await generateAsset<string[]>({
  request: {
   channelId: input.context.channelId,
   assetType: "timestamps",
   instruction: "Prepare five educational timestamp planning questions for the supplied video.",
   ...(input.operationId ? { operationId: input.operationId } : {}),
   ...(input.workflowId ? { workflowId: input.workflowId } : {}),
   inputs: { title: input.title, description: input.description, tags: input.tags || [] },
  },
  strategy: educationalTimestampStrategy,
  evidence: buildChannelAssetEvidence(input.context, educationalTimestampStrategy.evidenceClasses),
  runner: geminiAssetModelRunner,
 })
 if (result.record.status === "failed" || result.record.status === "needs_review" || !result.record.output?.length) {
  throw new Error("ViewTube could not produce verified timestamp planning questions. Review the generation trace and try again.")
 }
 return { questions: result.record.output, record: result.record }
}
