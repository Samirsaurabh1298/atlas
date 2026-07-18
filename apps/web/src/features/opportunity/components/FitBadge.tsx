import type { OverallFit } from "@atlas/shared"

const FIT_LABELS: Record<OverallFit, string> = {
  strong: "Strong Match",
  good: "Good Match",
  moderate: "Moderate Match",
  weak: "Weak Match"
}

export function FitBadge({ fit }: { fit: OverallFit }) {
  return (
    <span className="inline-flex w-fit items-center rounded-full border border-neutral-300 px-3 py-1 text-sm font-medium text-neutral-700 dark:border-neutral-700 dark:text-neutral-300">
      {FIT_LABELS[fit]}
    </span>
  )
}
