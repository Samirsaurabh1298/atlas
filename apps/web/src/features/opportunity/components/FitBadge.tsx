import type { OverallFit } from "@atlas/shared"

const FIT_LABELS: Record<OverallFit, string> = {
  strong: "Strong Match",
  good: "Good Match",
  moderate: "Moderate Match",
  weak: "Weak Match"
}

export function FitBadge({ fit }: { fit: OverallFit }) {
  return <span>{FIT_LABELS[fit]}</span>
}
