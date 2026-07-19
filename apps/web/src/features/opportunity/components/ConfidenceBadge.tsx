import type { ConfidenceValue } from "@atlas/shared"
import { Badge } from "@atlas/ui"

const CONFIDENCE_LABELS: Record<ConfidenceValue, string> = {
  high: "High Confidence",
  medium: "Medium Confidence",
  low: "Low Confidence"
}

const CONFIDENCE_TONES: Record<ConfidenceValue, string> = {
  high: "border-green-300 text-green-700 dark:border-green-800 dark:text-green-400",
  medium: "border-amber-300 text-amber-700 dark:border-amber-800 dark:text-amber-400",
  low: "border-neutral-300 text-neutral-600 dark:border-neutral-700 dark:text-neutral-400"
}

export function ConfidenceBadge({ confidence }: { confidence: ConfidenceValue }) {
  return <Badge className={CONFIDENCE_TONES[confidence]}>{CONFIDENCE_LABELS[confidence]}</Badge>
}
