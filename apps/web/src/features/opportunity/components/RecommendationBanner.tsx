import type { OverallFit, Recommendation } from "@atlas/shared"
import { CircleCheckBig, CircleX } from "lucide-react"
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
    <section aria-labelledby="recommendation-heading" className="flex flex-col gap-3">
      <h2 id="recommendation-heading" className="flex items-center gap-3 text-4xl font-semibold tracking-tight">
        {isApply ? (
          <CircleCheckBig className="h-9 w-9 text-green-600" aria-hidden="true" />
        ) : (
          <CircleX className="h-9 w-9 text-red-600" aria-hidden="true" />
        )}
        {isApply ? "Apply" : "Skip"}
      </h2>
      <ConfidenceBadge confidence={recommendation.confidence} />
      <p className="text-sm text-neutral-500">
        {company} — {jobTitle}
      </p>
      <FitBadge fit={overallFit} />
    </section>
  )
}
