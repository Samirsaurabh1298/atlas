import { z } from "zod"

export const RawRecommendationSchema = z.object({
  recommendation: z.enum(["Apply", "Skip"]),
  recommendationExplanation: z.object({
    strongestEvidence: z.string().min(1),
    mostImportantGap: z.string().min(1)
  }),
  strengths: z.array(z.string().min(1)).length(3),
  gaps: z
    .array(
      z.object({
        category: z.string().min(1),
        detail: z.string().min(1)
      })
    )
    .length(3),
  applicationEffort: z.object({
    level: z.string().min(1),
    prepTime: z.string().min(1),
    interviewRounds: z.string().min(1)
  }),
  preparationRoadmap: z
    .array(
      z.object({
        action: z.string().min(1),
        hoursEstimate: z.number().min(0)
      })
    )
    .min(2)
    .max(5),
  // Likelihood and its explanation are deterministically computed from the job posting (see
  // packages/ai/src/interview/calculateInterviewTopicLikelihood.ts), not asked of the AI — "how
  // likely is this to come up" is a job-analysis signal, not something worth trusting a guess for.
  interviewTopics: z.array(z.object({ topic: z.string().min(1) })).min(3).max(5)
})

export type RawRecommendation = z.infer<typeof RawRecommendationSchema>
