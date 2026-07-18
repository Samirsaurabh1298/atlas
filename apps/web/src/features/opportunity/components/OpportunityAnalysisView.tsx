import type { OpportunityAnalysis } from "@atlas/shared"
import { RecommendationBanner } from "./RecommendationBanner"
import { FitBadge } from "./FitBadge"
import { NextBestAction } from "./NextBestAction"

export function OpportunityAnalysisView({ analysis }: { analysis: OpportunityAnalysis }) {
  return (
    <article className="flex flex-col">
      <div className="border-b border-neutral-200 pb-6 dark:border-neutral-800">
        <RecommendationBanner recommendation={analysis.recommendation} />
      </div>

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
        <ul className="list-inside list-disc text-base text-neutral-900 dark:text-neutral-50">
          {analysis.missingSkills.map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="company-heading"
        className="flex flex-col gap-3 border-b border-neutral-200 py-6 dark:border-neutral-800"
      >
        <h2 id="company-heading" className="text-lg font-semibold tracking-tight">
          Company &amp; Job Title
        </h2>
        <p className="text-base text-neutral-900 dark:text-neutral-50">
          {analysis.company.name} — {analysis.job.title}
        </p>
        <FitBadge fit={analysis.overallFit} />
      </section>

      <section
        aria-labelledby="effort-heading"
        className="flex flex-col gap-2 border-b border-neutral-200 py-6 dark:border-neutral-800"
      >
        <h2 id="effort-heading" className="text-lg font-semibold tracking-tight">
          Estimated Application Effort
        </h2>
        <p className="text-base text-neutral-900 dark:text-neutral-50">{analysis.estimatedEffort}</p>
      </section>

      <div className="pt-6">
        <NextBestAction action={analysis.nextBestAction} />
      </div>
    </article>
  )
}
