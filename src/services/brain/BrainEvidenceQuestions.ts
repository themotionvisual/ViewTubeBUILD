import { AI_BRAIN_INTAKE_QUESTIONS, saveAiBrainContext, type AiBrainContextInput, type AiBrainCreatorProfile } from "../aiBrainContext"
import type { EvidenceOwner } from "./EvidenceRecord"

export type BrainEvidenceQuestionKind = "creator_answer" | "connect_source" | "record_outcome"

export interface BrainEvidenceQuestion {
 id: string
 owner: EvidenceOwner
 kind: BrainEvidenceQuestionKind
 question: string
 rationale: string
 nextStep: string
 /** Set only when kind is creator_answer: the AiBrainCreatorProfile field the answer is stored in. */
 intakeField?: keyof AiBrainCreatorProfile
 priority: number
}

export interface BrainEvidenceQuestionPlan {
 channelId: string
 questions: BrainEvidenceQuestion[]
 blockedOwners: EvidenceOwner[]
 degradedOwners: EvidenceOwner[]
}

/**
 * How each owner's gap is closed. The compiler forces a decision for any new owner rather
 * than letting it default to a question the creator cannot answer in text.
 */
export const OWNER_QUESTION_KIND: Record<EvidenceOwner, BrainEvidenceQuestionKind> = {
 "analytics-canon": "connect_source",
 "youtube-read": "connect_source",
 "comments": "connect_source",
 "transcript": "connect_source",
 "vault": "connect_source",
 "research": "connect_source",
 "experiment": "connect_source",
 "project": "record_outcome",
 "publishing": "record_outcome",
 "outcomes": "record_outcome",
 "creator-confirmed": "creator_answer",
}

/**
 * Plain-language next step per owner. This duplicates the private table in
 * PromptEvidenceReadiness.ts on purpose — that module keeps its map private, and a test
 * compares this table against describeEvidenceGap output so the two cannot drift.
 */
export const OWNER_NEXT_STEP_TEXT: Record<EvidenceOwner, string> = {
 "analytics-canon": "sync channel analytics",
 "creator-confirmed": "complete the channel context questions",
 "project": "select or create a project",
 "outcomes": "record outcomes for published videos",
 "publishing": "publish or approve a package",
 "vault": "add assets to the Vault",
 "experiment": "recorded experiment tracking is not yet implemented",
 "comments": "comment ingestion is not yet connected; the access toggle alone does not load comments",
 "transcript": "transcript acquisition and storage are not yet connected",
 "research": "add research sources",
 "youtube-read": "refresh the imported channel, video and playlist catalog",
}

/** One gap must not flood the creator with intake questions. */
export const MAX_CREATOR_ANSWER_QUESTIONS = 3

const questionText = (nextStep: string): string =>
 `Connect the source I am missing so I can answer with real data: ${nextStep}.`

const outcomeText = (nextStep: string): string =>
 `Record what happened so I can use it next time: ${nextStep}.`

/**
 * Turn evidence gaps into ranked questions. Only blocked and degraded owners produce a
 * question; every question names exactly one owner and one next step, and no question is
 * generated when nothing is missing.
 */
export const planBrainEvidenceQuestions = (input: {
 channelId: string
 readiness: { status: string; missing: EvidenceOwner[]; degraded: EvidenceOwner[] }
 answeredIntakeFields?: readonly (keyof AiBrainCreatorProfile)[]
}): BrainEvidenceQuestionPlan => {
 const blockedOwners = [...input.readiness.missing]
 const degradedOwners = [...input.readiness.degraded]
 const channelId = String(input.channelId || "").trim()
 if (input.readiness.status !== "blocked" && input.readiness.status !== "degraded") {
  return { channelId, questions: [], blockedOwners, degradedOwners }
 }

 const answered = new Set<string>(input.answeredIntakeFields ?? [])
 const ranked = [...blockedOwners, ...degradedOwners]
 const questions: BrainEvidenceQuestion[] = []
 let priority = ranked.length

 for (const owner of ranked) {
  const kind = OWNER_QUESTION_KIND[owner]
  const nextStep = OWNER_NEXT_STEP_TEXT[owner]
  if (kind === "creator_answer") {
   const intake = AI_BRAIN_INTAKE_QUESTIONS
    .filter((entry) => !answered.has(String(entry.id)))
    .slice(0, MAX_CREATOR_ANSWER_QUESTIONS)
   for (const entry of intake) {
    questions.push({
     id: `evidence-question:${channelId}:${owner}:${String(entry.id)}`,
     owner,
     kind,
     question: entry.prompt,
     rationale: entry.label,
     nextStep,
     intakeField: entry.id,
     priority,
    })
    priority -= 1
   }
   continue
  }
  questions.push({
   id: `evidence-question:${channelId}:${owner}`,
   owner,
   kind,
   question: kind === "connect_source" ? questionText(nextStep) : outcomeText(nextStep),
   rationale: `The Brain cannot support this answer without ${owner}.`,
   nextStep,
   priority,
  })
  priority -= 1
 }

 return { channelId, questions, blockedOwners, degradedOwners }
}

/**
 * Store a creator's answer as a creator-confirmed fact. Only an explicit answer to a
 * creator-answer question is written: nothing is inferred, prefilled, or promoted from
 * model output. Connecting a source is not something a text answer can do, so those
 * questions are rejected rather than silently stored as facts.
 *
 * `source` is recorded as "system" because AiBrainContext["source"] admits only wizard,
 * settings_migration, legacy and system, and this write is the application capturing the
 * creator's own words rather than a wizard or migration.
 */
export const captureBrainEvidenceAnswer = (input: {
 channelId: string
 question: BrainEvidenceQuestion
 answer: string
}): { saved: boolean; reason?: string } => {
 const answer = String(input.answer || "").trim()
 if (!answer) return { saved: false, reason: "empty_answer" }
 if (input.question.kind !== "creator_answer") return { saved: false, reason: "not_a_creator_answer" }
 if (!input.question.intakeField) return { saved: false, reason: "not_a_creator_answer" }
 saveAiBrainContext(
  { [input.question.intakeField]: answer, source: "system" } as AiBrainContextInput,
  input.channelId,
 )
 return { saved: true }
}
