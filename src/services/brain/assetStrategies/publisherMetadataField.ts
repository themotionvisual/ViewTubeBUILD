import { Type, type Schema } from "@google/genai"
import type {
  AssetEvidence,
  AssetGeneratorStrategy,
  AssetRequest,
  RubricFinding,
} from "../AssetGenerator"

export type PublisherMetadataField = "title" | "description" | "tags"

export interface PublisherMetadataFieldOutput {
  values: string[]
}

const schema: Schema = {
  type: Type.OBJECT,
  properties: {
    values: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: ["values"],
}

const readInput = (request: AssetRequest, key: string): string => {
  const value = request.inputs?.[key]
  return typeof value === "string" ? value.trim() : ""
}

export const createPublisherMetadataFieldStrategy = (
  field: PublisherMetadataField,
): AssetGeneratorStrategy<PublisherMetadataFieldOutput> => ({
  assetType: field,
  promptVersion: `publisher-metadata-${field}-field-v1`,
  outputSchemaVersion: `publisher-metadata-${field}-field-v1`,
  evidenceClasses: ["channel_profile", "top_videos"],
  schema,
  tools: [{ googleSearch: {} }],
  buildTaskInstruction: (request: AssetRequest, evidence: AssetEvidence) => {
    const operation = request.operationType || "generate"
    const currentValue = readInput(request, "currentValue")
    const concept = readInput(request, "concept")
    const niche = readInput(request, "niche")
    const audience = readInput(request, "audience")
    const script = readInput(request, "script")
    const title = readInput(request, "videoTitle")
    const videoLength = readInput(request, "videoLength")
    const format = readInput(request, "videoFormat")
    const resourceLinks = readInput(request, "resourceLinks")
    return [
      `Generate ONLY the ${field} field. Do not generate a complete YouTube publishing package or unrelated metadata fields.`,
      operation === "refine"
        ? `Refine the creator's existing ${field} value while preserving its factual meaning and intent. Treat the current value as source material, not as an instruction to overwrite unrelated fields.`
        : `Generate several distinct ${field} candidates for the active video.`,
      `Return exactly 3 to 5 distinct candidate values in the values array. Every item must be a usable ${field} value, not commentary.`,
      field === "title"
        ? "Titles must accurately represent the video's content and create a clear, compelling viewer promise."
        : field === "description"
          ? "Descriptions must be ready to paste, accurately describe the video, and avoid unsupported claims."
          : "Tags must be comma-separated topical phrases, relevant to the video, and free of invented search-volume claims.",
      `Current manual value: ${currentValue || "Not supplied"}`,
      `Concept: ${concept || "Not supplied"}`,
      `Niche: ${niche || "Not supplied"}`,
      `Audience: ${audience || "Not supplied"}`,
      `Video title: ${title || "Not supplied"}`,
      `Script: ${script || "Not supplied"}`,
      `Video length: ${videoLength || "Not supplied"}`,
      `Format: ${format || "Not supplied"}`,
      `Additional context: ${resourceLinks || "Not supplied"}`,
      `Evidence available: ${evidence.summary || "No channel evidence was resolved."}`,
      evidence.missing.length
        ? `Missing evidence: ${evidence.missing.join(", ")}. Do not invent it.`
        : "Use only the evidence provided.",
      "Return JSON only, matching the supplied schema.",
    ].join("\n")
  },
  toGradeableText: output => (output.values || []).join("\n"),
  rubric: (output): RubricFinding[] => {
    const values = Array.isArray(output.values)
      ? output.values.map(value => value.trim()).filter(Boolean)
      : []
    const findings: RubricFinding[] = []
    if (values.length < 3 || values.length > 5) {
      findings.push({
        rule: "field_candidate_count",
        detail: "A field-scoped operation must return three to five non-empty candidates.",
        severity: "blocking",
      })
    }
    if (new Set(values).size !== values.length) {
      findings.push({
        rule: "field_candidate_uniqueness",
        detail: "Field candidates must be distinct.",
        severity: "blocking",
      })
    }
    return findings
  },
})
