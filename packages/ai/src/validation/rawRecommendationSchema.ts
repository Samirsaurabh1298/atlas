import { z } from "zod"

export const RawRecommendationSchema = z.object({
  recommendation: z.enum(["Apply", "Skip"]),
  confidence: z.number().min(0).max(100),
  summary: z.string().min(1),
  strengths: z.array(z.string()),
  gaps: z.array(
    z.object({
      category: z.string().min(1),
      detail: z.string().min(1)
    })
  ),
  applicationEffort: z.object({
    level: z.string().min(1),
    prepTime: z.string().min(1),
    interviewRounds: z.string().min(1)
  }),
  nextActions: z.array(z.string().min(1)).min(1)
})

export type RawRecommendation = z.infer<typeof RawRecommendationSchema>
