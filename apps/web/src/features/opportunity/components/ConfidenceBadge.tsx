import type { ConfidenceValue } from "@atlas/shared"

const CONFIDENCE_LABELS: Record<ConfidenceValue, string> = {
  high: "High Confidence",
  medium: "Medium Confidence",
  low: "Low Confidence"
}

export function ConfidenceBadge({ confidence }: { confidence: ConfidenceValue }) {
  return <span>{CONFIDENCE_LABELS[confidence]}</span>
}
