import type { AtsOptimizationReport } from "@atlas/shared"

function KeywordChips({ keywords, emptyLabel }: { keywords: string[]; emptyLabel: string }) {
  if (keywords.length === 0) {
    return <p className="text-sm text-neutral-500 dark:text-neutral-400">{emptyLabel}</p>
  }
  return (
    <div className="flex flex-wrap gap-1.5">
      {keywords.map((keyword) => (
        <span
          key={keyword}
          className="rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
        >
          {keyword}
        </span>
      ))}
    </div>
  )
}

export function AtsOptimizationView({ atsOptimization }: { atsOptimization: AtsOptimizationReport }) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">ATS Keyword Optimization</h3>
      <p className="text-sm text-neutral-500 dark:text-neutral-400">
        {atsOptimization.coverage.matched} of {atsOptimization.coverage.total} required keywords found in your resume.
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">High Priority</h4>
          <KeywordChips keywords={atsOptimization.highPriorityKeywords} emptyLabel="No high-priority keywords missing." />
        </div>
        <div className="flex flex-col gap-1.5">
          <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">Low Priority</h4>
          <KeywordChips keywords={atsOptimization.lowPriorityKeywords} emptyLabel="No low-priority keywords missing." />
        </div>
        <div className="flex flex-col gap-1.5">
          <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">Missing Keywords</h4>
          <KeywordChips keywords={atsOptimization.missingKeywords} emptyLabel="No required keywords are missing." />
        </div>
        <div className="flex flex-col gap-1.5">
          <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">Transferable Keywords</h4>
          <KeywordChips keywords={atsOptimization.transferableKeywords} emptyLabel="No transferable keywords apply here." />
        </div>
      </div>
    </div>
  )
}
