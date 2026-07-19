import type { OpportunityAnalysis } from "@atlas/shared"
import { Clock, TriangleAlert } from "lucide-react"
import { RecommendationBanner } from "./RecommendationBanner"
import { NextBestAction } from "./NextBestAction"

export function OpportunityAnalysisView({ analysis }: { analysis: OpportunityAnalysis }) {
  return (
    <article className="flex flex-col">
      <div className="border-b border-neutral-200 pb-6 dark:border-neutral-800">
        <RecommendationBanner
          recommendation={analysis.recommendation}
          company={analysis.company.name}
          jobTitle={analysis.job.title}
          overallFit={analysis.overallFit}
        />
      </div>

      <section
        aria-labelledby="why-heading"
        className="flex flex-col gap-2 border-b border-neutral-200 py-6 dark:border-neutral-800"
      >
        <h2 id="why-heading" className="text-lg font-semibold tracking-tight">
          Why We Recommend This
        </h2>
        <p className="text-base text-neutral-900 dark:text-neutral-50">{analysis.recommendation.reasoning}</p>
      </section>

      <section
        aria-labelledby="effort-heading"
        className="flex flex-col gap-2 border-b border-neutral-200 py-6 dark:border-neutral-800"
      >
        <h2 id="effort-heading" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <Clock className="h-4 w-4 shrink-0 text-neutral-400" aria-hidden="true" />
          Estimated Application Effort
        </h2>
        <p className="text-base text-neutral-900 dark:text-neutral-50">{analysis.estimatedEffort}</p>
      </section>

      <section
        aria-labelledby="strengths-heading"
        className="flex flex-col gap-2 border-b border-neutral-200 py-6 dark:border-neutral-800"
      >
        <h2 id="strengths-heading" className="text-lg font-semibold tracking-tight">
          Strengths
        </h2>
        <ul className="list-inside list-disc text-base text-neutral-900 dark:text-neutral-50">
          {analysis.strengths.map((strength) => (
            <li key={strength}>{strength}</li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="missing-skills-heading"
        className="flex flex-col gap-2 border-b border-neutral-200 py-6 dark:border-neutral-800"
      >
        <h2 id="missing-skills-heading" className="text-lg font-semibold tracking-tight">
          Missing Skills
        </h2>
        <ul className="flex flex-col gap-1.5 text-base text-neutral-900 dark:text-neutral-50">
          {analysis.missingSkills.map((skill) => (
            <li key={skill} className="flex items-center gap-2">
              <TriangleAlert className="h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
              {skill}
            </li>
          ))}
        </ul>
      </section>

      <div className="pt-6">
        <NextBestAction action={analysis.nextBestAction} />
      </div>
    </article>
  )
}
