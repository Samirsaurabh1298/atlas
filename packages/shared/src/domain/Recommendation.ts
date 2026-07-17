import { z } from "zod"

export const RecommendationSchema = z.enum(["apply", "skip"])
export type RecommendationValue = z.infer<typeof RecommendationSchema>

export const ConfidenceSchema = z.enum(["high", "medium", "low"])
export type ConfidenceValue = z.infer<typeof ConfidenceSchema>

export interface Recommendation {
  value: RecommendationValue
  confidence: ConfidenceValue
  reasoning: string
}
