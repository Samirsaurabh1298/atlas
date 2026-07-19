import type { OverallFit } from "@atlas/shared"
import { Badge } from "@atlas/ui"

const FIT_LABELS: Record<OverallFit, string> = {
  strong: "Strong Match",
  good: "Good Match",
  moderate: "Moderate Match",
  weak: "Weak Match"
}

export function FitBadge({ fit }: { fit: OverallFit }) {
  return <Badge>{FIT_LABELS[fit]}</Badge>
}
