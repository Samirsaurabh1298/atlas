interface EffortSummaryProps {
  preparationEffort: string
  prepTime: string
  interviewRounds: string
}

export function EffortSummary({ preparationEffort, prepTime, interviewRounds }: EffortSummaryProps) {
  const stats = [
    { label: "Preparation Effort", value: preparationEffort },
    { label: "Prep Time", value: prepTime },
    { label: "Interview Rounds", value: interviewRounds }
  ]

  return (
    <dl className="grid grid-cols-3 gap-4">
      {stats.map((stat) => (
        <div key={stat.label} className="flex flex-col gap-1">
          <dt className="text-xs font-semibold uppercase tracking-wide text-indigo-400">{stat.label}</dt>
          <dd className="text-base font-semibold text-neutral-900 dark:text-neutral-50">{stat.value}</dd>
        </div>
      ))}
    </dl>
  )
}
