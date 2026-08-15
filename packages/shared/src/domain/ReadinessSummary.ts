import type { ConfidenceValue } from "./Recommendation"

export interface ReadinessSummary {
  currentReadiness: ConfidenceValue
  potentialReadiness: ConfidenceValue
  explanation: string
}
