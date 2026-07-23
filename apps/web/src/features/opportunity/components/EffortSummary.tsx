import { Clock, Gauge, Users } from "lucide-react"

interface EffortSummaryProps {
  preparationEffort: string
  prepTime: string
  interviewRounds: string
}

export function EffortSummary({ preparationEffort, prepTime, interviewRounds }: EffortSummaryProps) {
  const metrics = [
    { Icon: Gauge, label: `${preparationEffort} Effort`, sublabel: "Preparation level" },
    { Icon: Clock, label: prepTime, sublabel: "Estimated time" },
    { Icon: Users, label: interviewRounds, sublabel: "Interview rounds" }
  ]

  return (
    <ul className="flex flex-wrap justify-center gap-6 sm:justify-start">
      {metrics.map(({ Icon, label, sublabel }) => (
        <li key={label} className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-neutral-200 dark:border-neutral-700">
            <Icon className="h-4 w-4 text-indigo-500" aria-hidden="true" />
          </span>
          <span className="flex flex-col text-left">
            <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-50">{label}</span>
            <span className="text-xs text-neutral-400">{sublabel}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
