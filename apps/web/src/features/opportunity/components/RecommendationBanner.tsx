import type { OverallFit, Recommendation } from "@atlas/shared"
import { CircleCheckBig, CircleX, Sparkle } from "lucide-react"
import { cn } from "@atlas/ui"
import { ConfidenceBadge } from "./ConfidenceBadge"
import { FitBadge } from "./FitBadge"

interface RecommendationBannerProps {
  recommendation: Recommendation
  company: string
  jobTitle: string
  overallFit: OverallFit
}

const FIT_HEADLINE_LABELS: Record<OverallFit, string> = {
  strong: "Strong match",
  good: "Good match",
  moderate: "Moderate match",
  weak: "Weak match"
}

const FIT_BADGE_STYLES: Record<OverallFit, string> = {
  strong: "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300",
  good: "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300",
  moderate: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  weak: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300"
}

export function RecommendationBanner({ recommendation, company, jobTitle, overallFit }: RecommendationBannerProps) {
  const isApply = recommendation.value === "apply"

  return (
    <section
      aria-labelledby="recommendation-heading"
      className="grid grid-cols-1 items-center gap-6 sm:grid-cols-[auto_1fr]"
    >
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="relative">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-950">
            <span
              className={cn(
                "flex h-11 w-11 items-center justify-center rounded-full",
                isApply ? "bg-indigo-600" : "bg-red-500"
              )}
            >
              {isApply ? (
                <CircleCheckBig className="h-5 w-5 text-white" aria-hidden="true" />
              ) : (
                <CircleX className="h-5 w-5 text-white" aria-hidden="true" />
              )}
            </span>
          </span>
          <Sparkle className="absolute -right-1 -top-1 h-4 w-4 fill-pink-400 text-pink-400" aria-hidden="true" />
          <Sparkle className="absolute -left-2 bottom-0 h-3 w-3 fill-indigo-300 text-indigo-300" aria-hidden="true" />
        </div>

        <h2 id="recommendation-heading" className="text-4xl font-bold tracking-tight">
          {isApply ? "Apply" : "Skip"}
        </h2>

        <div className="flex flex-col items-center gap-0.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{jobTitle}</p>
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">{company}</p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            <ConfidenceBadge confidence={recommendation.confidence} />
          </span>
          <span
            className={cn(
              "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
              FIT_BADGE_STYLES[overallFit]
            )}
          >
            <FitBadge fit={overallFit} />
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-2 text-center sm:text-left">
        <p className="text-lg">
          <span className="font-semibold text-indigo-600 dark:text-indigo-400">{FIT_HEADLINE_LABELS[overallFit]}</span>{" "}
          <span className="font-semibold text-neutral-900 dark:text-neutral-50">for your background</span>
        </p>
        <p className="text-base text-neutral-600 dark:text-neutral-300">{recommendation.reasoning}</p>
      </div>
    </section>
  )
}
