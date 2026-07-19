import type { OpportunityAnalysis } from "@atlas/shared"
import { RecommendationBanner } from "./RecommendationBanner"
import { EffortSummary } from "./EffortSummary"
import { StrengthsAndGaps } from "./StrengthsAndGaps"
import { NextBestAction } from "./NextBestAction"

export function OpportunityAnalysisView({ analysis }: { analysis: OpportunityAnalysis }) {
  return (
    <article className="flex flex-col gap-6 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8 dark:border-neutral-800 dark:bg-neutral-900">
      <RecommendationBanner
        recommendation={analysis.recommendation}
        company={analysis.company.name}
        jobTitle={analysis.job.title}
        overallFit={analysis.overallFit}
      />

      <p className="mx-auto max-w-lg text-center text-base text-indigo-900 dark:text-indigo-200">
        {analysis.recommendation.reasoning}
      </p>

      <div className="border-t border-neutral-200 dark:border-neutral-800" />

      <p className="text-center text-xs text-neutral-400">
        Recommendation generated from your resume and this job description.
      </p>

      <div className="border-t border-neutral-200 dark:border-neutral-800" />

      <EffortSummary
        preparationEffort={analysis.preparationEffort}
        prepTime={analysis.prepTime}
        interviewRounds={analysis.interviewRounds}
      />

      <div className="border-t border-neutral-200 dark:border-neutral-800" />

      <StrengthsAndGaps strengths={analysis.strengths} gaps={analysis.missingSkills} />

      <NextBestAction action={analysis.nextBestAction} />
    </article>
  )
}
