import { Clock, Gauge, Users } from "lucide-react"

interface EffortSummaryProps {
  preparationEffort: string
  prepTime: string
  interviewRounds: string
}

export function EffortSummary({ preparationEffort, prepTime, interviewRounds }: EffortSummaryProps) {
  const pills = [
    { Icon: Gauge, text: `${preparationEffort} Effort` },
    { Icon: Clock, text: prepTime },
    { Icon: Users, text: interviewRounds }
  ]

  return (
    <ul className="flex flex-wrap justify-center gap-3">
      {pills.map(({ Icon, text }) => (
        <li
          key={text}
          className="flex items-center gap-1.5 rounded-full border border-neutral-200 px-3 py-1.5 text-sm font-medium text-neutral-700 dark:border-neutral-800 dark:text-neutral-300"
        >
          <Icon className="h-4 w-4 shrink-0 text-indigo-500" aria-hidden="true" />
          {text}
        </li>
      ))}
    </ul>
  )
}
