import type { OverallFit, Recommendation } from "@atlas/shared"
import { CircleCheckBig, CircleX, Gauge } from "lucide-react"
import { cn } from "@atlas/ui"
import { ConfidenceBadge } from "./ConfidenceBadge"
import { FitBadge } from "./FitBadge"

interface RecommendationBannerProps {
  recommendation: Recommendation
  company: string
  jobTitle: string
  overallFit: OverallFit
}

export function RecommendationBanner({ recommendation, company, jobTitle, overallFit }: RecommendationBannerProps) {
  const isApply = recommendation.value === "apply"

  return (
    <section aria-labelledby="recommendation-heading" className="flex flex-col items-center gap-3 text-center">
      <span
        className={cn(
          "flex h-14 w-14 items-center justify-center rounded-full",
          isApply ? "bg-indigo-600" : "bg-neutral-400"
        )}
      >
        {isApply ? (
          <CircleCheckBig className="h-7 w-7 text-white" aria-hidden="true" />
        ) : (
          <CircleX className="h-7 w-7 text-white" aria-hidden="true" />
        )}
      </span>
      <h2 id="recommendation-heading" className="text-4xl font-bold tracking-tight">
        {isApply ? "Apply" : "Skip"}
      </h2>
      <div className="flex flex-col items-center gap-0.5">
        <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{jobTitle}</p>
        <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">{company}</p>
      </div>
      <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
        <Gauge className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <ConfidenceBadge confidence={recommendation.confidence} />
        {" · "}
        <FitBadge fit={overallFit} />
      </span>
    </section>
  )
}
