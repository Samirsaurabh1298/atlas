import type { ConfidenceValue } from "./Recommendation"

export interface ConfidenceFactor {
  factor: string
  weight: number
  score: number
  note: string
}

export interface ConfidenceBreakdown {
  score: number
  band: ConfidenceValue
  explanation: string
  factors: ConfidenceFactor[]
}
