import type { SalaryReadiness } from "@atlas/shared"
import { cn } from "@atlas/ui"

const ALIGNMENT_LABELS: Record<SalaryReadiness["experienceAlignment"], string> = {
  below: "Below Typical Range",
  aligned: "Aligned",
  above: "Above Typical Range"
}

const ALIGNMENT_STYLES: Record<SalaryReadiness["experienceAlignment"], string> = {
  below: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  aligned: "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300",
  above: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
}

// Never a salary figure or percentage — experience alignment and the job's own stated seniority
// only, plus qualitative negotiation-prep guidance.
export function SalaryReadinessView({ salaryReadiness }: { salaryReadiness: SalaryReadiness }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">Salary Readiness</h3>
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={cn(
            "rounded-full px-3 py-1 text-[13px] font-medium",
            ALIGNMENT_STYLES[salaryReadiness.experienceAlignment]
          )}
        >
          {ALIGNMENT_LABELS[salaryReadiness.experienceAlignment]}
        </span>
        <span className="text-sm text-neutral-500 dark:text-neutral-400">Likely Level: {salaryReadiness.likelyLevel}</span>
      </div>
      <ul className="flex flex-col gap-1 text-sm text-neutral-500 dark:text-neutral-400">
        {salaryReadiness.negotiationPrepNeeded.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  )
}
