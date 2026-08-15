import { z } from "zod"
import {
  InterviewQuestionCategorySchema,
  InterviewQuestionDifficultySchema,
  LearningResourceTypeSchema,
  ResourceDifficultySchema
} from "@atlas/shared"

export const RawInterviewQuestionSchema = z.object({
  category: InterviewQuestionCategorySchema,
  question: z.string().min(1),
  difficulty: InterviewQuestionDifficultySchema,
  whyAsked: z.string().min(1),
  whatTheyExpect: z.string().min(1)
})

export const RawLearningResourceSchema = z.object({
  type: LearningResourceTypeSchema,
  title: z.string().min(1),
  estimatedTime: z.string().min(1),
  difficulty: ResourceDifficultySchema,
  whyItMatters: z.string().min(1)
})

export const RawGapLearningResourcesSchema = z.object({
  skill: z.string().min(1),
  // The prompt asks for exactly 4 resources (one per type), but the model doesn't always hit that
  // exactly — truncating an overshoot is safe (it never fabricates), and tolerating an undershoot
  // beats discarding every resource for this skill over being one short.
  resources: z
    .array(RawLearningResourceSchema)
    .min(1)
    .transform((resources) => resources.slice(0, 4))
})

export const RawPrepContentSchema = z.object({
  // Lowered from a min of 10: the model reliably clears 8 across the 5 required categories, but
  // occasionally undershoots 10 — an 8-question bank still meaningfully serves the user, so it's
  // not worth discarding the entire response (interview questions AND learning resources) over it.
  interviewQuestions: z.array(RawInterviewQuestionSchema).min(8).max(20),
  learningResources: z.array(RawGapLearningResourcesSchema)
})

export type RawInterviewQuestion = z.infer<typeof RawInterviewQuestionSchema>
export type RawGapLearningResources = z.infer<typeof RawGapLearningResourcesSchema>
export type RawPrepContent = z.infer<typeof RawPrepContentSchema>
