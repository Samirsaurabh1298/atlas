import type { CompanyResearchBrief } from "@atlas/shared"

export function CompanyResearchView({ companyResearch }: { companyResearch: CompanyResearchBrief | null }) {
  if (!companyResearch) {
    return null
  }

  return (
    <div className="flex flex-col gap-3 text-sm">
      <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">Company Research</h3>
      <p className="text-neutral-900 dark:text-neutral-50">{companyResearch.overview}</p>
      <p className="text-neutral-500 dark:text-neutral-400">{companyResearch.engineeringCulture}</p>
      <p className="text-neutral-500 dark:text-neutral-400">{companyResearch.productsAndFocus}</p>
      {companyResearch.likelyTechStack.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {companyResearch.likelyTechStack.map((tech) => (
            <span
              key={tech}
              className="rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300"
            >
              {tech}
            </span>
          ))}
        </div>
      )}
      <p className="text-neutral-500 dark:text-neutral-400">{companyResearch.whatToExpectInInterviews}</p>
      <p className="text-xs text-neutral-400">Based on general public knowledge, not live news — may not reflect the latest changes.</p>
    </div>
  )
}
