import type { OverallFit, Recommendation, RecommendationValue } from "@atlas/shared"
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

const FIT_LABELS: Record<OverallFit, string> = {
  strong: "Strong Match",
  good: "Good Match",
  moderate: "Moderate Match",
  weak: "Weak Match"
}

const FIT_BADGE_STYLES: Record<OverallFit, string> = {
  strong: "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300",
  good: "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300",
  moderate: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  weak: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300"
}

// The one nuanced sentence between the binary Apply/Skip verdict and the free-text reasoning — a
// pure lookup over two already-deterministic signals (the verdict itself, and the calculated
// match tier), never a new judgment call and never AI-generated.
const RECOMMENDATION_PHRASES: Record<RecommendationValue, Record<OverallFit, string>> = {
  apply: {
    strong: "Strongly consider applying",
    good: "Worth applying",
    moderate: "Worth applying — with preparation",
    weak: "Consider applying, but expect a stretch"
  },
  skip: {
    strong: "Reconsider before ruling this out",
    good: "Probably not worth pursuing right now",
    moderate: "Probably not worth the preparation",
    weak: "Not recommended for this role"
  }
}

export function RecommendationBanner({ recommendation, company, jobTitle, overallFit }: RecommendationBannerProps) {
  const isApply = recommendation.value === "apply"

  return (
    <section
      aria-labelledby="recommendation-heading"
      className="grid grid-cols-1 items-center gap-8 sm:grid-cols-[auto_1fr]"
    >
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="relative">
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-950/60">
            <span
              className={cn(
                "flex h-14 w-14 items-center justify-center rounded-full shadow-lg",
                isApply ? "bg-indigo-600 shadow-indigo-600/25" : "bg-red-500 shadow-red-500/25"
              )}
            >
              {isApply ? (
                <CircleCheckBig className="h-7 w-7 text-white" aria-hidden="true" />
              ) : (
                <CircleX className="h-7 w-7 text-white" aria-hidden="true" />
              )}
            </span>
          </span>
          <Sparkle className="absolute -right-1.5 -top-1.5 h-4 w-4 fill-pink-400 text-pink-400" aria-hidden="true" />
          <Sparkle className="absolute -left-2.5 bottom-1 h-3 w-3 fill-indigo-300 text-indigo-300" aria-hidden="true" />
        </div>

        <h2 id="recommendation-heading" className="text-5xl font-bold tracking-tighter text-neutral-900 dark:text-neutral-50">
          {isApply ? "Apply" : "Skip"}
        </h2>

        <div className="flex flex-col items-center gap-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{jobTitle}</p>
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">{company}</p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-[13px] font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            <ConfidenceBadge confidence={recommendation.confidence} />
          </span>
          <span
            className={cn(
              "inline-flex items-center rounded-full px-3 py-1 text-[13px] font-medium",
              FIT_BADGE_STYLES[overallFit]
            )}
          >
            <FitBadge fit={overallFit} />
          </span>
        </div>
      </div>

      {/* Match level -> application recommendation -> reason, in that priority order. */}
      <div className="flex flex-col gap-1.5 text-center sm:text-left">
        <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">{FIT_LABELS[overallFit]}</p>
        <p className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">
          {RECOMMENDATION_PHRASES[recommendation.value][overallFit]}
        </p>
        <p className="text-base leading-relaxed text-neutral-600 dark:text-neutral-300">{recommendation.reasoning}</p>
      </div>
    </section>
  )
}
